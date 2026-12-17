import React, { useEffect, useMemo, useState } from 'react';
import {
  DECAY_MODES,
  DECAY_MODE_LABELS,
  DecayMode,
  DecayResult,
  LN_2,
  RADIOACTIVE_ISOTOPE_CATALOG,
  RadioactiveIsotope,
  TimeUnit,
  formatDurationCompact,
  globalDecayEngine,
  globalPhotonicDecay,
  unitToSeconds,
} from '../engine/nuclearDecayEngine';
import { globalPhotonicNuclear } from '../engine/nuclearPhysicsEngine';
import { globalBindingEngine, inferIsotopeSymbol } from '../engine/nuclearBindingEngine';
import { motorCentralPhotonic } from '../engine/photonicEngine';
import { generateNuclearDecayEngineScript } from '../engine/pythonScriptGenerator';
import {
  Activity,
  Calculator,
  Check,
  Clock,
  Copy,
  Download,
  FileJson,
  Info,
  PlugZap,
  Radiation,
  Send,
  TrendingDown,
} from 'lucide-react';

interface NuclearDecayVisualizerProps {
  onOpenPythonModal?: () => void;
}

type ElapsedInputMode = 'half_lives' | TimeUnit;

const HALF_LIFE_UNIT_LABELS: Record<TimeUnit, string> = {
  seconds: 'segundos',
  minutes: 'minutos',
  hours: 'horas',
  days: 'días',
  years: 'años',
};

export const NuclearDecayVisualizer: React.FC<NuclearDecayVisualizerProps> = ({
  onOpenPythonModal,
}) => {
  const engine = globalDecayEngine;
  const decayInterface = globalPhotonicDecay;
  const module1Engine = globalPhotonicNuclear.nuclear;
  const module2Engine = globalBindingEngine;

  const [tick, setTick] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<'simulador' | 'serie' | 'puente' | 'informe'>(
    'simulador'
  );

  // Isotope & simulation form state (default: C-14, 2 half-lives, N0 = 1e12)
  const [isoName, setIsoName] = useState<string>('Carbono-14');
  const [isoSymbol, setIsoSymbol] = useState<string>('C-14');
  const [isoA, setIsoA] = useState<number>(14);
  const [isoZ, setIsoZ] = useState<number>(6);
  const [halfLifeValue, setHalfLifeValue] = useState<number>(5730.0);
  const [halfLifeUnit, setHalfLifeUnit] = useState<TimeUnit>('years');
  const [decayMode, setDecayMode] = useState<DecayMode>('BETA_MINUS');
  const [initialAtoms, setInitialAtoms] = useState<number>(1_000_000_000_000);
  const [elapsedValue, setElapsedValue] = useState<number>(2.0);
  const [elapsedMode, setElapsedMode] = useState<ElapsedInputMode>('half_lives');

  // Series configuration
  const [seriesMaxHalfLives, setSeriesMaxHalfLives] = useState<number>(5);
  const [seriesStepHalfLives, setSeriesStepHalfLives] = useState<number>(0.5);

  // Feedback & JSON copy
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [copiedJson, setCopiedJson] = useState<boolean>(false);

  useEffect(() => {
    const unsubDecay = engine.subscribe(() => setTick((t) => t + 1));
    const unsubMod1 = module1Engine.subscribe(() => setTick((t) => t + 1));
    const unsubMod2 = module2Engine.subscribe(() => setTick((t) => t + 1));
    return () => {
      unsubDecay();
      unsubMod1();
      unsubMod2();
    };
  }, [engine, module1Engine, module2Engine]);

  const currentHalfLifeSeconds = useMemo(
    () => unitToSeconds(Number(halfLifeValue) || 0, halfLifeUnit),
    [halfLifeValue, halfLifeUnit]
  );

  const currentElapsedSeconds = useMemo(() => {
    const val = Number(elapsedValue) || 0;
    if (elapsedMode === 'half_lives') {
      return val * currentHalfLifeSeconds;
    }
    return unitToSeconds(val, elapsedMode);
  }, [elapsedValue, elapsedMode, currentHalfLifeSeconds]);

  // Live preview calculation (without polluting history until user submits or records)
  const liveAnalysis: { result: DecayResult | null; error: string | null } = useMemo(() => {
    try {
      const iso = new RadioactiveIsotope(
        isoName.trim() || 'Isótopo',
        isoSymbol.trim() || inferIsotopeSymbol(isoName, isoZ, isoA),
        Number(isoA),
        Number(isoZ),
        currentHalfLifeSeconds,
        decayMode
      );
      const res = engine.simulate(
        iso,
        Number(initialAtoms),
        currentElapsedSeconds,
        undefined,
        false
      );
      return { result: res, error: null };
    } catch (err) {
      return {
        result: null,
        error: err instanceof Error ? err.message : 'Parámetros inválidos.',
      };
    }
  }, [
    engine,
    isoName,
    isoSymbol,
    isoA,
    isoZ,
    currentHalfLifeSeconds,
    decayMode,
    initialAtoms,
    currentElapsedSeconds,
  ]);

  const timeSeriesData: DecayResult[] = useMemo(() => {
    if (liveAnalysis.error) return [];
    try {
      const iso = new RadioactiveIsotope(
        isoName.trim() || 'Isótopo',
        isoSymbol.trim() || inferIsotopeSymbol(isoName, isoZ, isoA),
        Number(isoA),
        Number(isoZ),
        currentHalfLifeSeconds,
        decayMode
      );
      const times: number[] = [];
      const maxHl = Math.max(1, seriesMaxHalfLives);
      const step = Math.max(0.25, seriesStepHalfLives);
      for (let hl = 0; hl <= maxHl + 1e-9; hl += step) {
        times.push(hl * currentHalfLifeSeconds);
      }
      return engine.time_series(iso, Number(initialAtoms), times, false);
    } catch {
      return [];
    }
  }, [
    engine,
    isoName,
    isoSymbol,
    isoA,
    isoZ,
    currentHalfLifeSeconds,
    decayMode,
    initialAtoms,
    seriesMaxHalfLives,
    seriesStepHalfLives,
    liveAnalysis.error,
  ]);

  const historyList = useMemo(() => {
    void tick;
    return Array.from(engine.history.entries());
  }, [engine, tick]);

  const module1Isotopes = useMemo(() => {
    void tick;
    return module1Engine.isotopes.list();
  }, [module1Engine, tick]);

  // Lookup Module 2 binding energies for current parent and daughter
  const module2Comparison = useMemo(() => {
    void tick;
    if (!liveAnalysis.result) return null;
    const parentSym = liveAnalysis.result.isotope;
    const daughterSym = liveAnalysis.result.daughter_symbol;
    const parentBE = module2Engine.results.get(parentSym) ?? null;
    const daughterBE = module2Engine.results.get(daughterSym) ?? null;
    return { parentSym, daughterSym, parentBE, daughterBE };
  }, [module2Engine, liveAnalysis.result, tick]);

  const handleLoadPreset = (symbol: string) => {
    const preset = RADIOACTIVE_ISOTOPE_CATALOG.find((p) => p.symbol === symbol);
    if (!preset) return;
    setIsoName(preset.name);
    setIsoSymbol(preset.symbol);
    setIsoA(preset.mass_number);
    setIsoZ(preset.atomic_number);
    setHalfLifeValue(preset.half_life_value);
    setHalfLifeUnit(preset.half_life_unit);
    setDecayMode(preset.decay_mode);
    setElapsedMode('half_lives');
    setElapsedValue(2.0);
    setFeedback({
      ok: true,
      text: `Cargado ${preset.name} (${preset.symbol}): t½ = ${preset.half_life_value} ${HALF_LIFE_UNIT_LABELS[preset.half_life_unit]} · ${preset.notes}`,
    });
  };

  const handleSimulateAndRecord = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const iso = new RadioactiveIsotope(
        isoName.trim() || 'Isótopo',
        isoSymbol.trim() || inferIsotopeSymbol(isoName, isoZ, isoA),
        Number(isoA),
        Number(isoZ),
        currentHalfLifeSeconds,
        decayMode
      );
      const res = engine.simulate(iso, Number(initialAtoms), currentElapsedSeconds);
      setFeedback({
        ok: true,
        text: `Simulación registrada (${res.isotope}): ${res.remaining_percentage.toFixed(2)}% restante tras ${res.elapsed_half_lives.toFixed(2)} semividas · Hijo A=${res.daughter_mass_number}, Z=${res.daughter_atomic_number}.`,
      });
    } catch (err) {
      setFeedback({
        ok: false,
        text: err instanceof Error ? err.message : 'Error en la simulación de desintegración.',
      });
    }
  };

  const handleRecordTimeSeries = () => {
    try {
      const iso = new RadioactiveIsotope(
        isoName.trim() || 'Isótopo',
        isoSymbol.trim() || inferIsotopeSymbol(isoName, isoZ, isoA),
        Number(isoA),
        Number(isoZ),
        currentHalfLifeSeconds,
        decayMode
      );
      const times: number[] = [];
      const maxHl = Math.max(1, seriesMaxHalfLives);
      const step = Math.max(0.25, seriesStepHalfLives);
      for (let hl = 0; hl <= maxHl + 1e-9; hl += step) {
        times.push(hl * currentHalfLifeSeconds);
      }
      const res = engine.time_series(iso, Number(initialAtoms), times, true);
      setFeedback({
        ok: true,
        text: `Serie temporal registrada para ${iso.symbol}: ${res.length} puntos almacenados en el historial JSON.`,
      });
    } catch (err) {
      setFeedback({
        ok: false,
        text: err instanceof Error ? err.message : 'No se pudo generar la serie temporal.',
      });
    }
  };

  const handlePublishToCentral = () => {
    try {
      const iso = new RadioactiveIsotope(
        isoName.trim() || 'Isótopo',
        isoSymbol.trim() || inferIsotopeSymbol(isoName, isoZ, isoA),
        Number(isoA),
        Number(isoZ),
        currentHalfLifeSeconds,
        decayMode
      );
      const event = decayInterface.analyze(iso, Number(initialAtoms), currentElapsedSeconds);
      setFeedback({
        ok: true,
        text: `Evento ${event.module} (${event.event}) publicado en ${motorCentralPhotonic.nombre}.`,
      });
    } catch (err) {
      setFeedback({
        ok: false,
        text: err instanceof Error ? err.message : 'Error al publicar evento NUCLEAR_DECAY.',
      });
    }
  };

  const handleLoadFromModule1 = (m1Name: string) => {
    const sp = module1Engine.isotopes.get(m1Name);
    if (!sp || sp.atomic_number === null) return;
    const sym = inferIsotopeSymbol(sp.name, sp.atomic_number, sp.mass_number);
    const catalogMatch = RADIOACTIVE_ISOTOPE_CATALOG.find(
      (c) => c.atomic_number === sp.atomic_number && c.mass_number === sp.mass_number
    );
    if (catalogMatch) {
      handleLoadPreset(catalogMatch.symbol);
      setActiveTab('simulador');
      return;
    }
    setIsoName(sp.name);
    setIsoSymbol(sym);
    setIsoA(sp.mass_number);
    setIsoZ(sp.atomic_number);
    setHalfLifeValue(10.0);
    setHalfLifeUnit('years');
    setActiveTab('simulador');
    setFeedback({
      ok: true,
      text: `Especie ${sp.name} (${sym}) cargada desde Módulo 1. Ajusta su semivida verificada y modo de desintegración.`,
    });
  };

  const jsonReport = useMemo(() => {
    void tick;
    return engine.export_json();
  }, [engine, tick]);

  const handleCopyJson = () => {
    navigator.clipboard.writeText(jsonReport);
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 1800);
  };

  const handleDownloadJson = () => {
    const blob = new Blob([jsonReport], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'photonic_nuclear_decay.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadPy = () => {
    const code = generateNuclearDecayEngineScript();
    const blob = new Blob([code], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nuclear_decay_engine.py';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Exponential decay SVG geometry
  const svgW = 640;
  const svgH = 260;
  const pad = { top: 22, right: 24, bottom: 38, left: 52 };
  const plotW = svgW - pad.left - pad.right;
  const plotH = svgH - pad.top - pad.bottom;

  const currentHL = liveAnalysis.result?.elapsed_half_lives ?? 2.0;
  const maxHalfLivesPlot = Math.max(5, Math.ceil(currentHL + 0.5));

  const mapX = (hl: number) => pad.left + (Math.min(maxHalfLivesPlot, Math.max(0, hl)) / maxHalfLivesPlot) * plotW;
  const mapY = (pct: number) => pad.top + plotH - (Math.min(100, Math.max(0, pct)) / 100) * plotH;

  const decayCurvePoints = useMemo(() => {
    const pts: string[] = [];
    const samples = 60;
    for (let i = 0; i <= samples; i++) {
      const hl = (i / samples) * maxHalfLivesPlot;
      const pct = 100.0 * Math.pow(0.5, hl);
      pts.push(`${mapX(hl).toFixed(1)},${mapY(pct).toFixed(1)}`);
    }
    return pts.join(' ');
  }, [maxHalfLivesPlot]);

  const activePointX = mapX(currentHL);
  const activePointY = mapY(liveAnalysis.result?.remaining_percentage ?? 25.0);

  return (
    <section
      id="nuclear-decay-visualizer"
      className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-slate-100 space-y-5"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-rose-400 shrink-0">
            <Radiation className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg md:text-xl font-bold tracking-tight text-slate-100">
              Módulo 3: Desintegración Radiactiva y Semividas
            </h2>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mt-1 font-mono tabular-nums">
              <span>NuclearDecayEngine</span>
              <span aria-hidden="true">·</span>
              <span>N(t) = N₀·e^(−λt)</span>
              <span aria-hidden="true">·</span>
              <span>λ = ln(2)/t½ (ln 2 = {LN_2.toFixed(6)})</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handlePublishToCentral}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-rose-500/15 hover:bg-rose-500/25 text-rose-200 border border-rose-500/40 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Send className="w-3.5 h-3.5 text-rose-400" />
            <span>Publicar NUCLEAR_DECAY</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadPy}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-700 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>Descargar .py</span>
          </button>
          {onOpenPythonModal && (
            <button
              type="button"
              onClick={onOpenPythonModal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-950 hover:bg-slate-800 text-cyan-300 border border-slate-700 cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Ver Compendio Python</span>
            </button>
          )}
        </div>
      </div>

      {/* 4-Column Telemetry Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 font-mono tabular-nums">
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">
            Constante λ ({liveAnalysis.result?.isotope ?? isoSymbol})
          </div>
          <div className="text-2xl font-bold text-amber-300 mt-1">
            {liveAnalysis.result ? liveAnalysis.result.decay_constant_per_second.toExponential(4) : '—'}
            <span className="text-xs text-slate-400 ml-1">s⁻¹</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            t½ = {formatDurationCompact(currentHalfLifeSeconds)}
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">
            Núcleos Restantes N(t)
          </div>
          <div className="text-2xl font-bold text-cyan-300 mt-1">
            {liveAnalysis.result ? `${liveAnalysis.result.remaining_percentage.toFixed(2)}%` : '—'}
            <span className="text-xs text-slate-400 ml-1">
              ({liveAnalysis.result ? liveAnalysis.result.elapsed_half_lives.toFixed(2) : '0.00'} t½)
            </span>
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            {liveAnalysis.result ? `${liveAnalysis.result.remaining_atoms.toExponential(3)} átomos` : '—'}
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">
            Actividad Final A(t)
          </div>
          <div className="text-2xl font-bold text-rose-300 mt-1">
            {liveAnalysis.result ? liveAnalysis.result.final_activity_bq.toExponential(3) : '—'}
            <span className="text-xs text-slate-400 ml-1">Bq</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            Inicial A₀: {liveAnalysis.result ? liveAnalysis.result.initial_activity_bq.toExponential(3) : '—'} Bq
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">
            Núcleo Hijo Esperado
          </div>
          <div className="text-2xl font-bold text-emerald-300 mt-1">
            {liveAnalysis.result ? liveAnalysis.result.daughter_symbol : '—'}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            {liveAnalysis.result
              ? `A=${liveAnalysis.result.daughter_mass_number}, Z=${liveAnalysis.result.daughter_atomic_number} · ${liveAnalysis.result.decay_mode}`
              : '—'}
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-950 border border-slate-800 rounded-lg w-fit font-mono text-xs">
        <button
          type="button"
          onClick={() => setActiveTab('simulador')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'simulador'
              ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/40 font-semibold'
              : 'text-slate-400 hover:text-slate-200 border border-transparent'
          }`}
        >
          <TrendingDown className="w-3.5 h-3.5" />
          <span>Simulador y Curva N(t)</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('serie')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'serie'
              ? 'bg-amber-500/20 text-amber-200 border border-amber-500/40 font-semibold'
              : 'text-slate-400 hover:text-slate-200 border border-transparent'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>Evolución Temporal</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('puente')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'puente'
              ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/40 font-semibold'
              : 'text-slate-400 hover:text-slate-200 border border-transparent'
          }`}
        >
          <PlugZap className="w-3.5 h-3.5" />
          <span>Puente Módulos 1 y 2</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('informe')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'informe'
              ? 'bg-slate-800 text-slate-100 border border-slate-700 font-semibold'
              : 'text-slate-400 hover:text-slate-200 border border-transparent'
          }`}
        >
          <FileJson className="w-3.5 h-3.5" />
          <span>Informe JSON ({historyList.length})</span>
        </button>
      </div>

      {liveAnalysis.error && (
        <div className="px-3.5 py-2.5 rounded-lg border bg-rose-950/40 border-rose-500/40 text-rose-200 text-xs font-mono">
          ✖ {liveAnalysis.error}
        </div>
      )}

      {feedback && (
        <div
          className={`px-3.5 py-2.5 rounded-lg border text-xs font-mono ${
            feedback.ok
              ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
              : 'bg-rose-950/40 border-rose-500/40 text-rose-200'
          }`}
        >
          {feedback.ok ? '✓ ' : '✖ '}
          {feedback.text}
        </div>
      )}

      {/* TAB 1: DECAY SIMULATOR & EXPONENTIAL CURVE */}
      {activeTab === 'simulador' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Exponential Curve + Scrubber (7 cols) */}
          <div className="lg:col-span-7 bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between space-y-4 font-mono text-xs tabular-nums">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-bold text-cyan-300 flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5" />
                  <span>Curva Estadística de Desintegración N(t) / N₀</span>
                </div>
                <div className="text-[11px] text-slate-400">
                  {isoSymbol}: {DECAY_MODE_LABELS[decayMode]}
                </div>
              </div>

              <svg
                viewBox={`0 0 ${svgW} ${svgH}`}
                className="w-full h-auto bg-slate-900/60 border border-slate-800 rounded-lg"
                role="img"
                aria-label="Curva exponencial de desintegración radiactiva"
              >
                {/* Horizontal % grid lines */}
                {[0, 12.5, 25, 50, 75, 100].map((pct) => {
                  const y = mapY(pct);
                  return (
                    <g key={pct}>
                      <line
                        x1={pad.left}
                        y1={y}
                        x2={svgW - pad.right}
                        y2={y}
                        stroke="#1e293b"
                        strokeDasharray="3 3"
                      />
                      <text
                        x={pad.left - 8}
                        y={y + 4}
                        textAnchor="end"
                        fill="#94a3b8"
                        fontSize="10"
                        fontFamily="monospace"
                      >
                        {pct}%
                      </text>
                    </g>
                  );
                })}

                {/* Vertical half-life grid lines */}
                {Array.from({ length: maxHalfLivesPlot + 1 }, (_, hl) => hl).map((hl) => {
                  const x = mapX(hl);
                  return (
                    <g key={hl}>
                      <line
                        x1={x}
                        y1={pad.top}
                        x2={x}
                        y2={svgH - pad.bottom}
                        stroke="#1e293b"
                        strokeDasharray="2 4"
                      />
                      <text
                        x={x}
                        y={svgH - pad.bottom + 14}
                        textAnchor="middle"
                        fill="#94a3b8"
                        fontSize="10"
                        fontFamily="monospace"
                      >
                        {hl}t½
                      </text>
                    </g>
                  );
                })}

                {/* Axis labels */}
                <text
                  x={14}
                  y={svgH / 2}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="10"
                  fontFamily="monospace"
                  transform={`rotate(-90 14 ${svgH / 2})`}
                >
                  Núcleos restantes (%)
                </text>
                <text
                  x={svgW / 2}
                  y={svgH - 6}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  Tiempo transcurrido en semividas (t / t½)
                </text>

                {/* Exponential curve */}
                <polyline
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="2.4"
                  points={decayCurvePoints}
                />

                {/* Reference integer half-life dots */}
                {Array.from({ length: maxHalfLivesPlot }, (_, i) => i + 1).map((hl) => {
                  const pct = 100.0 * Math.pow(0.5, hl);
                  return (
                    <circle
                      key={`ref-${hl}`}
                      cx={mapX(hl)}
                      cy={mapY(pct)}
                      r={3.2}
                      fill="#64748b"
                      stroke="#0f172a"
                      strokeWidth="1"
                    />
                  );
                })}

                {/* Simulated active crosshair & marker */}
                {liveAnalysis.result && (
                  <g>
                    <line
                      x1={activePointX}
                      y1={pad.top}
                      x2={activePointX}
                      y2={svgH - pad.bottom}
                      stroke="#f43f5e"
                      strokeWidth="1.2"
                      strokeDasharray="4 3"
                    />
                    <line
                      x1={pad.left}
                      y1={activePointY}
                      x2={svgW - pad.right}
                      y2={activePointY}
                      stroke="#f43f5e"
                      strokeWidth="1.2"
                      strokeDasharray="4 3"
                    />
                    <circle
                      cx={activePointX}
                      cy={activePointY}
                      r={6}
                      fill="#f43f5e"
                      stroke="#0f172a"
                      strokeWidth="2"
                    />
                    <text
                      x={Math.min(svgW - pad.right - 65, activePointX + 10)}
                      y={Math.max(pad.top + 14, activePointY - 10)}
                      fill="#fda4af"
                      fontSize="10.5"
                      fontWeight="700"
                      fontFamily="monospace"
                    >
                      {liveAnalysis.result.remaining_percentage.toFixed(2)}% ({currentHL.toFixed(2)}t½)
                    </text>
                  </g>
                )}
              </svg>

              {/* Interactive Half-life Scrubber */}
              <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-300 font-semibold">
                    Explorador rápido en semividas (t / t½)
                  </span>
                  <span className="text-rose-300 font-bold">
                    {currentHL.toFixed(2)} t½ ({formatDurationCompact(currentElapsedSeconds)})
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={6}
                  step={0.1}
                  value={Math.min(6, currentHL)}
                  onChange={(e) => {
                    setElapsedMode('half_lives');
                    setElapsedValue(Number(e.target.value));
                  }}
                  aria-label="Deslizador de semividas transcurridas"
                  className="w-full accent-rose-400 cursor-pointer"
                />
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {[0.5, 1, 2, 3, 4, 5].map((hlPreset) => (
                    <button
                      key={hlPreset}
                      type="button"
                      onClick={() => {
                        setElapsedMode('half_lives');
                        setElapsedValue(hlPreset);
                      }}
                      className={`px-2 py-1 rounded border text-[11px] cursor-pointer whitespace-nowrap shrink-0 ${
                        elapsedMode === 'half_lives' && Math.abs(elapsedValue - hlPreset) < 1e-6
                          ? 'bg-rose-500/20 border-rose-500/50 text-rose-200 font-semibold'
                          : 'bg-slate-950 border-slate-700 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {hlPreset} t½ ({(100 * Math.pow(0.5, hlPreset)).toFixed(2)}%)
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Detailed numerical readout */}
            {liveAnalysis.result && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-800">
                <div>
                  <div className="text-slate-400 text-[11px]">Inicial N₀</div>
                  <div className="text-sm font-bold text-slate-100 mt-0.5">
                    {liveAnalysis.result.initial_atoms.toExponential(3)}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400 text-[11px]">Restantes N(t)</div>
                  <div className="text-sm font-bold text-cyan-300 mt-0.5">
                    {liveAnalysis.result.remaining_atoms.toExponential(3)}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400 text-[11px]">Desintegrados</div>
                  <div className="text-sm font-bold text-amber-300 mt-0.5">
                    {liveAnalysis.result.decayed_atoms.toExponential(3)}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400 text-[11px]">Tiempo (años)</div>
                  <div className="text-sm font-bold text-slate-100 mt-0.5">
                    {liveAnalysis.result.elapsed_years >= 1e5
                      ? liveAnalysis.result.elapsed_years.toExponential(3)
                      : liveAnalysis.result.elapsed_years.toFixed(4)}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Control Form (5 cols) */}
          <div className="lg:col-span-5 bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between space-y-4 font-mono text-xs tabular-nums">
            <form onSubmit={handleSimulateAndRecord} className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="font-bold text-rose-300 flex items-center gap-1.5">
                  <Calculator className="w-3.5 h-3.5" />
                  <span>Parámetros de Desintegración</span>
                </span>
                <span className="text-[11px] text-slate-400">4 modos válidos</span>
              </div>

              <div>
                <div className="text-[11px] text-slate-400 mb-1">
                  Cargar radioisótopo verificado
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {RADIOACTIVE_ISOTOPE_CATALOG.map((preset) => (
                    <button
                      key={preset.symbol}
                      type="button"
                      onClick={() => handleLoadPreset(preset.symbol)}
                      className={`px-2 py-1 rounded border text-[11px] cursor-pointer whitespace-nowrap shrink-0 ${
                        isoSymbol === preset.symbol
                          ? 'bg-rose-500/20 border-rose-500/50 text-rose-200 font-semibold'
                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {preset.symbol}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="decay-name" className="block text-[11px] text-slate-400 mb-1">
                    Nombre
                  </label>
                  <input
                    id="decay-name"
                    type="text"
                    value={isoName}
                    onChange={(e) => setIsoName(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-slate-100"
                  />
                </div>
                <div>
                  <label htmlFor="decay-symbol" className="block text-[11px] text-slate-400 mb-1">
                    Símbolo
                  </label>
                  <input
                    id="decay-symbol"
                    type="text"
                    value={isoSymbol}
                    onChange={(e) => setIsoSymbol(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label htmlFor="decay-a" className="block text-[11px] text-slate-400 mb-1">
                    Másico (A)
                  </label>
                  <input
                    id="decay-a"
                    type="number"
                    min={1}
                    value={isoA}
                    onChange={(e) => setIsoA(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-slate-100"
                  />
                </div>
                <div>
                  <label htmlFor="decay-z" className="block text-[11px] text-slate-400 mb-1">
                    Atómico (Z)
                  </label>
                  <input
                    id="decay-z"
                    type="number"
                    min={0}
                    value={isoZ}
                    onChange={(e) => setIsoZ(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-slate-100"
                  />
                </div>
                <div>
                  <label htmlFor="decay-mode" className="block text-[11px] text-slate-400 mb-1">
                    Modo
                  </label>
                  <select
                    id="decay-mode"
                    value={decayMode}
                    onChange={(e) => setDecayMode(e.target.value as DecayMode)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-md px-2 py-1.5 text-slate-100"
                  >
                    {DECAY_MODES.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="decay-hl-val" className="block text-[11px] text-slate-400 mb-1">
                    Semivida (t½)
                  </label>
                  <input
                    id="decay-hl-val"
                    type="number"
                    step="any"
                    min={0}
                    value={halfLifeValue}
                    onChange={(e) => setHalfLifeValue(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-slate-100"
                  />
                </div>
                <div>
                  <label htmlFor="decay-hl-unit" className="block text-[11px] text-slate-400 mb-1">
                    Unidad t½
                  </label>
                  <select
                    id="decay-hl-unit"
                    value={halfLifeUnit}
                    onChange={(e) => setHalfLifeUnit(e.target.value as TimeUnit)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-slate-100"
                  >
                    {(Object.keys(HALF_LIFE_UNIT_LABELS) as TimeUnit[]).map((u) => (
                      <option key={u} value={u}>
                        {HALF_LIFE_UNIT_LABELS[u]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="decay-n0" className="block text-[11px] text-slate-400 mb-1">
                  Núcleos Iniciales (N₀)
                </label>
                <input
                  id="decay-n0"
                  type="number"
                  step="any"
                  min={0}
                  value={initialAtoms}
                  onChange={(e) => setInitialAtoms(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="decay-elapsed-val" className="block text-[11px] text-slate-400 mb-1">
                    Tiempo Transcurrido
                  </label>
                  <input
                    id="decay-elapsed-val"
                    type="number"
                    step="any"
                    min={0}
                    value={elapsedValue}
                    onChange={(e) => setElapsedValue(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-slate-100"
                  />
                </div>
                <div>
                  <label htmlFor="decay-elapsed-unit" className="block text-[11px] text-slate-400 mb-1">
                    Unidad Tiempo
                  </label>
                  <select
                    id="decay-elapsed-unit"
                    value={elapsedMode}
                    onChange={(e) => setElapsedMode(e.target.value as ElapsedInputMode)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-slate-100"
                  >
                    <option value="half_lives">semividas (t½)</option>
                    {(Object.keys(HALF_LIFE_UNIT_LABELS) as TimeUnit[]).map((u) => (
                      <option key={u} value={u}>
                        {HALF_LIFE_UNIT_LABELS[u]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2 px-4 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/50 text-rose-200 font-semibold cursor-pointer"
              >
                Simular y Registrar en Historial
              </button>
            </form>

            <div className="text-[11px] text-slate-400 pt-2 border-t border-slate-800 flex items-start gap-2">
              <Info className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
              <span>
                Modelo estadístico macroscópico: calcula poblaciones esperadas y actividad en Bq, sin predecir el instante cuántico individual de un núcleo aislado.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: TIME SERIES */}
      {activeTab === 'serie' && (
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-4 font-mono text-xs tabular-nums">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-800 pb-3">
            <div>
              <div className="text-sm font-bold text-amber-300">
                Evolución Temporal — engine.time_series({isoSymbol})
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                Progresión exponencial desde t = 0 hasta {seriesMaxHalfLives} semividas en pasos de {seriesStepHalfLives} t½.
              </div>
            </div>

            <div className="flex flex-wrap items-end gap-2.5">
              <div>
                <label htmlFor="series-max-hl" className="block text-[11px] text-slate-400 mb-1">
                  Horizonte (t½)
                </label>
                <select
                  id="series-max-hl"
                  value={seriesMaxHalfLives}
                  onChange={(e) => setSeriesMaxHalfLives(Number(e.target.value))}
                  className="bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-slate-100"
                >
                  {[3, 5, 8, 10].map((val) => (
                    <option key={val} value={val}>
                      {val} semividas
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="series-step-hl" className="block text-[11px] text-slate-400 mb-1">
                  Paso (t½)
                </label>
                <select
                  id="series-step-hl"
                  value={seriesStepHalfLives}
                  onChange={(e) => setSeriesStepHalfLives(Number(e.target.value))}
                  className="bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-slate-100"
                >
                  {[0.25, 0.5, 1.0].map((val) => (
                    <option key={val} value={val}>
                      {val} t½
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={handleRecordTimeSeries}
                className="px-3.5 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/50 text-amber-200 font-semibold cursor-pointer whitespace-nowrap shrink-0"
              >
                Registrar Serie en Historial
              </button>
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-800 rounded-lg">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-900 text-slate-400 text-[11px]">
                <tr>
                  <th className="py-2 px-3">Paso</th>
                  <th className="py-2 px-3">Semividas</th>
                  <th className="py-2 px-3">Tiempo</th>
                  <th className="py-2 px-3">Restantes N(t)</th>
                  <th className="py-2 px-3">Desintegrados</th>
                  <th className="py-2 px-3">% Restante</th>
                  <th className="py-2 px-3">Actividad Final (Bq)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-[11px]">
                {timeSeriesData.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-900/60">
                    <td className="py-2 px-3 text-slate-400">#{idx + 1}</td>
                    <td className="py-2 px-3 font-bold text-amber-300">
                      {row.elapsed_half_lives.toFixed(2)} t½
                    </td>
                    <td className="py-2 px-3 text-slate-300">
                      {formatDurationCompact(row.elapsed_seconds)}
                    </td>
                    <td className="py-2 px-3 text-cyan-300">{row.remaining_atoms.toExponential(4)}</td>
                    <td className="py-2 px-3 text-slate-300">{row.decayed_atoms.toExponential(4)}</td>
                    <td className="py-2 px-3 font-bold text-emerald-300">
                      {row.remaining_percentage.toFixed(2)}%
                    </td>
                    <td className="py-2 px-3 text-rose-300">
                      {row.final_activity_bq.toExponential(4)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: BRIDGE WITH MODULE 1 & MODULE 2 */}
      {activeTab === 'puente' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 font-mono text-xs tabular-nums">
          {/* Module 1 Species Bridge (6 cols) */}
          <div className="lg:col-span-6 bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="border-b border-slate-800 pb-2">
              <div className="font-bold text-emerald-300">
                Puente con Módulo 1 (Motor de Física Nuclear)
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                Selecciona cualquier isótopo del Módulo 1 para simular su evolución temporal en el Módulo 3.
              </div>
            </div>

            <div className="space-y-2 max-h-72 overflow-y-auto">
              {module1Isotopes.map((sp) => {
                const sym =
                  sp.atomic_number !== null
                    ? inferIsotopeSymbol(sp.name, sp.atomic_number, sp.mass_number)
                    : sp.name;
                return (
                  <div
                    key={sp.name}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-slate-900 border border-slate-800"
                  >
                    <div>
                      <div className="font-bold text-slate-100">
                        {sp.name} ({sym})
                      </div>
                      <div className="text-[11px] text-slate-400">
                        A={sp.mass_number} · Z={sp.atomic_number} · Semivida: {sp.half_life ?? 'No especificada'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleLoadFromModule1(sp.name)}
                      className="px-2.5 py-1.5 rounded bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-200 text-[11px] cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Cargar en Módulo 3
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Module 2 Binding Energy Bridge (6 cols) */}
          <div className="lg:col-span-6 bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="border-b border-slate-800 pb-2">
              <div className="font-bold text-cyan-300">
                Puente con Módulo 2 (Energía de Enlace Padre → Hijo)
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                Contrasta la estabilidad energética (E_B / A) entre el núcleo padre y su núcleo hijo.
              </div>
            </div>

            {module2Comparison ? (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-1">
                    <div className="text-[11px] text-slate-400">Núcleo Padre</div>
                    <div className="text-sm font-bold text-rose-300">
                      {module2Comparison.parentSym} (A={isoA}, Z={isoZ})
                    </div>
                    <div className="text-[11px] text-slate-200">
                      E_B / A:{' '}
                      {module2Comparison.parentBE
                        ? `${module2Comparison.parentBE.binding_energy_per_nucleon_mev.toFixed(4)} MeV`
                        : 'No calculado en Módulo 2'}
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-1">
                    <div className="text-[11px] text-slate-400">Núcleo Hijo ({decayMode})</div>
                    <div className="text-sm font-bold text-emerald-300">
                      {module2Comparison.daughterSym} (A={liveAnalysis.result?.daughter_mass_number}, Z={liveAnalysis.result?.daughter_atomic_number})
                    </div>
                    <div className="text-[11px] text-slate-200">
                      E_B / A:{' '}
                      {module2Comparison.daughterBE
                        ? `${module2Comparison.daughterBE.binding_energy_per_nucleon_mev.toFixed(4)} MeV`
                        : 'No calculado en Módulo 2'}
                    </div>
                  </div>
                </div>

                {module2Comparison.parentBE && module2Comparison.daughterBE ? (
                  <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-[11px] text-slate-300 space-y-1">
                    <div className="font-bold text-amber-300">
                      Variación energética de cohesión (Hijo − Padre):{' '}
                      {(
                        module2Comparison.daughterBE.binding_energy_per_nucleon_mev -
                        module2Comparison.parentBE.binding_energy_per_nucleon_mev
                      ).toFixed(4)}{' '}
                      MeV/nucleón
                    </div>
                    <div className="text-slate-400">
                      La desintegración radiactiva conserva el número másico total cuando aplica (β⁻, β⁺, CE) o reduce A en 4 y Z en 2 (α).
                    </div>
                  </div>
                ) : (
                  <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-[11px] text-slate-400">
                    Para contrastar Δ(E_B/A), calcula tanto {module2Comparison.parentSym} como {module2Comparison.daughterSym} con sus masas atómicas verificadas en el Módulo 2.
                  </div>
                )}
              </div>
            ) : (
              <div className="text-slate-400">Ajusta parámetros válidos en el simulador para ver el puente padre-hijo.</div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: JSON REPORT & HISTORY */}
      {activeTab === 'informe' && (
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3 font-mono text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold text-slate-200">
              engine.export_json() — Historial de Desintegraciones ({historyList.length})
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyJson}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 cursor-pointer whitespace-nowrap shrink-0"
              >
                {copiedJson ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Copiar JSON</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleDownloadJson}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-amber-300 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Descargar .json</span>
              </button>
              <button
                type="button"
                onClick={() => engine.clear_history()}
                className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-rose-300 cursor-pointer whitespace-nowrap shrink-0"
              >
                Limpiar Historial
              </button>
            </div>
          </div>

          <pre className="max-h-72 overflow-y-auto p-3 rounded-lg bg-slate-900 border border-slate-800 text-[11px] text-slate-300 leading-relaxed">
            {jsonReport}
          </pre>
        </div>
      )}
    </section>
  );
};
