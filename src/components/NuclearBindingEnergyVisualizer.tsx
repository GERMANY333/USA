import React, { useEffect, useMemo, useState } from 'react';
import {
  ATOMIC_MASS_UNIT_MEV,
  BindingEnergyResult,
  DetailedBindingComparisonResult,
  HYDROGEN_ATOM_MASS_U,
  MultiIsotopeComparisonResult,
  NEUTRON_MASS_U,
  NuclearIsotope,
  VERIFIED_ATOMIC_MASS_CATALOG,
  globalBindingEngine,
  globalPhotonicBinding,
  inferIsotopeSymbol,
  lookupVerifiedAtomicMass,
} from '../engine/nuclearBindingEngine';
import { globalPhotonicNuclear } from '../engine/nuclearPhysicsEngine';
import { motorCentralPhotonic } from '../engine/photonicEngine';
import { generateNuclearBindingEnergyScript } from '../engine/pythonScriptGenerator';
import {
  Atom,
  Scale,
  Calculator,
  PlugZap,
  FileJson,
  Download,
  Copy,
  Check,
  Send,
  TrendingUp,
  Info,
  ArrowLeftRight,
} from 'lucide-react';

interface NuclearBindingEnergyVisualizerProps {
  onOpenPythonModal?: () => void;
}

const COMPARISON_PRESETS: Array<{ label: string; s1: string; s2: string }> = [
  { label: 'H-2 vs He-4 (Fusión)', s1: 'H-2', s2: 'He-4' },
  { label: 'C-12 vs C-14 (Z=6)', s1: 'C-12', s2: 'C-14' },
  { label: 'Fe-56 vs Ni-62 (Pico)', s1: 'Fe-56', s2: 'Ni-62' },
  { label: 'U-235 vs U-238 (Z=92)', s1: 'U-235', s2: 'U-238' },
  { label: 'H-2 vs U-235 (Extremos)', s1: 'H-2', s2: 'U-235' },
];

const KEY_MULTI_SYMBOLS = ['H-2', 'He-4', 'C-12', 'O-16', 'Fe-56', 'Ni-62', 'U-235', 'U-238'];

export const NuclearBindingEnergyVisualizer: React.FC<NuclearBindingEnergyVisualizerProps> = ({
  onOpenPythonModal,
}) => {
  const engine = globalBindingEngine;
  const bindingInterface = globalPhotonicBinding;
  const module1Engine = globalPhotonicNuclear.nuclear;

  const [tick, setTick] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<'comparador' | 'curva' | 'modulo1' | 'informe'>(
    'comparador'
  );

  // Calculator form state (default: Helio-4)
  const [formName, setFormName] = useState<string>('Helio-4');
  const [formSymbol, setFormSymbol] = useState<string>('He-4');
  const [formA, setFormA] = useState<number>(4);
  const [formZ, setFormZ] = useState<number>(2);
  const [formMassU, setFormMassU] = useState<number>(4.00260325413);
  const [activeResultSymbol, setActiveResultSymbol] = useState<string>('He-4');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Comparator state
  const [compareSym1, setCompareSym1] = useState<string>('H-2');
  const [compareSym2, setCompareSym2] = useState<string>('He-4');
  const [selectedMultiSymbols, setSelectedMultiSymbols] = useState<string[]>(KEY_MULTI_SYMBOLS);
  const [comparison, setComparison] = useState<DetailedBindingComparisonResult | null>(() => {
    try {
      return engine.compareDetailed('H-2', 'He-4');
    } catch {
      return null;
    }
  });

  // Module 1 connector state
  const [selectedM1Name, setSelectedM1Name] = useState<string>(() => {
    return Array.from(module1Engine.isotopes.isotopes.keys())[0] ?? 'Carbono-14';
  });
  const [m1MassU, setM1MassU] = useState<string>('14.003241989');

  // JSON copy state
  const [copiedJson, setCopiedJson] = useState<boolean>(false);

  useEffect(() => {
    const unsubBinding = engine.subscribe(() => setTick((t) => t + 1));
    const unsubMod1 = module1Engine.subscribe(() => setTick((t) => t + 1));
    return () => {
      unsubBinding();
      unsubMod1();
    };
  }, [engine, module1Engine]);

  const resultsList: BindingEnergyResult[] = useMemo(() => {
    void tick;
    return Array.from(engine.results.values()).sort((a, b) => a.mass_number - b.mass_number);
  }, [engine, tick]);

  const activeResult: BindingEnergyResult | null = useMemo(() => {
    void tick;
    return engine.results.get(activeResultSymbol) ?? resultsList[0] ?? null;
  }, [engine, activeResultSymbol, resultsList, tick]);

  const peakIsotope: BindingEnergyResult | null = useMemo(() => {
    if (resultsList.length === 0) return null;
    return resultsList.reduce((best, cur) =>
      cur.binding_energy_per_nucleon_mev > best.binding_energy_per_nucleon_mev ? cur : best
    );
  }, [resultsList]);

  const multiComparison: MultiIsotopeComparisonResult = useMemo(() => {
    void tick;
    const valid = selectedMultiSymbols.filter((sym) => engine.results.has(sym));
    return engine.compareMany(valid);
  }, [engine, selectedMultiSymbols, tick]);

  const module1Isotopes = useMemo(() => {
    void tick;
    return module1Engine.isotopes.list();
  }, [module1Engine, tick]);

  // Sync verified atomic mass when changing selected Module 1 species
  useEffect(() => {
    const sp = module1Engine.isotopes.get(selectedM1Name);
    if (!sp || sp.atomic_number === null) return;
    const found = lookupVerifiedAtomicMass(sp.atomic_number, sp.mass_number);
    if (found) {
      setM1MassU(String(found.atomic_mass_u));
    }
  }, [selectedM1Name, module1Engine, tick]);

  const handleLoadPreset = (symbol: string) => {
    const ref = VERIFIED_ATOMIC_MASS_CATALOG.find((item) => item.symbol === symbol);
    if (!ref) return;
    setFormName(ref.name);
    setFormSymbol(ref.symbol);
    setFormA(ref.mass_number);
    setFormZ(ref.atomic_number);
    setFormMassU(ref.atomic_mass_u);
    if (engine.results.has(ref.symbol)) {
      setActiveResultSymbol(ref.symbol);
    }
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const iso = new NuclearIsotope(
        formName.trim() || 'Isótopo',
        formSymbol.trim() || inferIsotopeSymbol(formName, formZ, formA),
        Number(formA),
        Number(formZ),
        Number(formMassU)
      );
      const res = engine.calculate(iso);
      setActiveResultSymbol(res.symbol);
      setFeedback({
        ok: true,
        text: `Calculado ${res.symbol}: Δm = ${res.mass_defect_u.toFixed(9)} u · E_B/A = ${res.binding_energy_per_nucleon_mev.toFixed(4)} MeV/nucleón.`,
      });
    } catch (err) {
      setFeedback({
        ok: false,
        text: err instanceof Error ? err.message : 'Error al calcular la energía de enlace.',
      });
    }
  };

  const runComparison = (s1: string, s2: string, announce = true) => {
    try {
      const res = engine.compareDetailed(s1, s2);
      setComparison(res);
      if (announce) {
        setFeedback({ ok: true, text: `${res.resultado} (Δ = ${res.diferencia_mev_por_nucleon.toFixed(4)} MeV/nucleón).` });
      }
    } catch (err) {
      setFeedback({
        ok: false,
        text: err instanceof Error ? err.message : 'Error al comparar isótopos.',
      });
    }
  };

  const handleCompare = () => {
    runComparison(compareSym1, compareSym2, true);
  };

  const handleSelectComparisonPreset = (s1: string, s2: string) => {
    setCompareSym1(s1);
    setCompareSym2(s2);
    runComparison(s1, s2, true);
  };

  const handleSwapComparison = () => {
    const next1 = compareSym2;
    const next2 = compareSym1;
    setCompareSym1(next1);
    setCompareSym2(next2);
    runComparison(next1, next2, false);
  };

  const toggleMultiSymbol = (sym: string) => {
    setSelectedMultiSymbols((prev) => {
      if (prev.includes(sym)) {
        return prev.length <= 2 ? prev : prev.filter((item) => item !== sym);
      }
      return [...prev, sym];
    });
  };

  const handleAnalyzeFromModule1 = () => {
    const sp = module1Engine.isotopes.get(selectedM1Name);
    if (!sp) {
      setFeedback({ ok: false, text: 'Especie no encontrada en el Módulo Nuclear 1.' });
      return;
    }
    const parsedMass = Number(m1MassU);
    if (!Number.isFinite(parsedMass) || parsedMass <= 0) {
      setFeedback({
        ok: false,
        text: 'Introduce una masa atómica verificada válida en unidades u.',
      });
      return;
    }
    try {
      const res = bindingInterface.analyze_species(sp, parsedMass);
      setActiveResultSymbol(res.symbol);
      setFeedback({
        ok: true,
        text: `Módulo 1 → Módulo 2 (${sp.name}): ${res.symbol} analizado con E_B = ${res.binding_energy_mev.toFixed(4)} MeV (${res.binding_energy_per_nucleon_mev.toFixed(4)} MeV/nucleón).`,
      });
    } catch (err) {
      setFeedback({
        ok: false,
        text: err instanceof Error ? err.message : 'Error al analizar la especie del Módulo 1.',
      });
    }
  };

  const handlePublishToCentral = () => {
    const payload = {
      module: 'MODULO_2_NUCLEAR_BINDING_ENERGY',
      active_isotope: activeResult,
      comparison,
      total_isotopes: resultsList.length,
      peak_stability: peakIsotope
        ? {
            symbol: peakIsotope.symbol,
            mev_per_nucleon: peakIsotope.binding_energy_per_nucleon_mev,
          }
        : null,
      timestamp: Date.now() / 1000,
    };
    const res = bindingInterface.publish_event(payload);
    setFeedback({
      ok: res.published,
      text: res.published
        ? `Evento NUCLEAR_BINDING publicado en ${motorCentralPhotonic.nombre} (canal activo).`
        : `No se pudo publicar: ${res.reason ?? 'error desconocido'}`,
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
    a.download = 'photonic_nuclear_binding_energy.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadPy = () => {
    const code = generateNuclearBindingEnergyScript();
    const blob = new Blob([code], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nuclear_binding_energy.py';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Stability Curve SVG geometry (Binding Energy per Nucleon vs Mass Number A)
  const curveSvgWidth = 640;
  const curveSvgHeight = 260;
  const pad = { top: 24, right: 24, bottom: 38, left: 52 };
  const plotW = curveSvgWidth - pad.left - pad.right;
  const plotH = curveSvgHeight - pad.top - pad.bottom;
  const maxA = Math.max(245, ...resultsList.map((r) => r.mass_number + 8));
  const maxEBPerA = 9.5;

  const mapX = (A: number) => pad.left + (Math.log10(A + 1) / Math.log10(maxA + 1)) * plotW;
  const mapY = (ebPerA: number) =>
    pad.top + plotH - (Math.min(maxEBPerA, Math.max(0, ebPerA)) / maxEBPerA) * plotH;

  const polylinePoints = resultsList
    .map((r) => `${mapX(r.mass_number).toFixed(1)},${mapY(r.binding_energy_per_nucleon_mev).toFixed(1)}`)
    .join(' ');

  return (
    <section
      id="nuclear-binding-energy-visualizer"
      className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-slate-100 space-y-5"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-amber-400 shrink-0">
            <Atom className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg md:text-xl font-bold tracking-tight text-slate-100">
              Módulo 2: Energía de Enlace Nuclear y Estabilidad
            </h2>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mt-1 font-mono tabular-nums">
              <span>NuclearBindingEnergyEngine</span>
              <span aria-hidden="true">·</span>
              <span>Masas atómicas verificadas (AME2020)</span>
              <span aria-hidden="true">·</span>
              <span>E = Δm · {ATOMIC_MASS_UNIT_MEV.toFixed(4)} MeV/u</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handlePublishToCentral}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 border border-amber-500/40 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Send className="w-3.5 h-3.5 text-amber-400" />
            <span>Publicar NUCLEAR_BINDING</span>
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
            Isótopos Analizados
          </div>
          <div className="text-2xl font-bold text-slate-100 mt-1">{resultsList.length}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Base verificada en memoria</div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">
            Pico de Estabilidad (E_B/A)
          </div>
          <div className="text-2xl font-bold text-amber-300 mt-1">
            {peakIsotope ? peakIsotope.binding_energy_per_nucleon_mev.toFixed(4) : '0.0000'}
            <span className="text-xs text-slate-400 ml-1">MeV/u</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            {peakIsotope ? `${peakIsotope.isotope_name} (${peakIsotope.symbol})` : '—'}
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">
            Isótopo Activo ({activeResult?.symbol ?? '—'})
          </div>
          <div className="text-2xl font-bold text-cyan-300 mt-1">
            {activeResult ? activeResult.binding_energy_mev.toFixed(2) : '0.00'}
            <span className="text-xs text-slate-400 ml-1">MeV</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            Δm = {activeResult ? activeResult.mass_defect_u.toFixed(6) : '0.000000'} u
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">
            Enlace Módulo 1
          </div>
          <div className="text-2xl font-bold text-emerald-300 mt-1">{module1Isotopes.length}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            Especies disponibles vía PhotonicBindingInterface
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-950 border border-slate-800 rounded-lg w-fit font-mono text-xs">
        <button
          type="button"
          onClick={() => setActiveTab('comparador')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'comparador'
              ? 'bg-amber-500/20 text-amber-200 border border-amber-500/40 font-semibold'
              : 'text-slate-400 hover:text-slate-200 border border-transparent'
          }`}
        >
          <Scale className="w-3.5 h-3.5" />
          <span>Comparador Isotópico</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('curva')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'curva'
              ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/40 font-semibold'
              : 'text-slate-400 hover:text-slate-200 border border-transparent'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5" />
          <span>Calculadora y Curva E_B/A</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('modulo1')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'modulo1'
              ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/40 font-semibold'
              : 'text-slate-400 hover:text-slate-200 border border-transparent'
          }`}
        >
          <PlugZap className="w-3.5 h-3.5" />
          <span>Conexión Módulo 1</span>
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
          <span>Informe JSON</span>
        </button>
      </div>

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

      {/* TAB 1: CALCULATOR & STABILITY CURVE */}
      {activeTab === 'curva' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Stability Curve & Active Metrics (7 cols) */}
          <div className="lg:col-span-7 bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="text-xs font-mono font-bold text-cyan-300">
                  Curva de Energía de Enlace por Nucleón (E_B / A vs. A)
                </div>
                <div className="text-[11px] font-mono text-slate-400 tabular-nums">
                  m(¹H) = {HYDROGEN_ATOM_MASS_U} u · m(n) = {NEUTRON_MASS_U} u
                </div>
              </div>

              <svg
                viewBox={`0 0 ${curveSvgWidth} ${curveSvgHeight}`}
                className="w-full h-auto bg-slate-900/60 border border-slate-800 rounded-lg"
                role="img"
                aria-label="Curva de energía de enlace nuclear por nucleón"
              >
                {/* Horizontal grid lines */}
                {[0, 2, 4, 6, 8, 9].map((val) => {
                  const y = mapY(val);
                  return (
                    <g key={val}>
                      <line
                        x1={pad.left}
                        y1={y}
                        x2={curveSvgWidth - pad.right}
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
                        {val}
                      </text>
                    </g>
                  );
                })}

                {/* Axis labels */}
                <text
                  x={16}
                  y={curveSvgHeight / 2}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="10"
                  fontFamily="monospace"
                  transform={`rotate(-90 16 ${curveSvgHeight / 2})`}
                >
                  MeV / nucleón
                </text>
                <text
                  x={curveSvgWidth / 2}
                  y={curveSvgHeight - 8}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  Número Másico A (escala logarítmica)
                </text>

                {/* Curve path */}
                {resultsList.length > 1 && (
                  <polyline
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="2.2"
                    points={polylinePoints}
                  />
                )}

                {/* Plotted Isotope Points */}
                {resultsList.map((r) => {
                  const cx = mapX(r.mass_number);
                  const cy = mapY(r.binding_energy_per_nucleon_mev);
                  const isActive = activeResult?.symbol === r.symbol;
                  const isPeak = peakIsotope?.symbol === r.symbol;

                  return (
                    <g
                      key={r.symbol}
                      className="cursor-pointer"
                      onClick={() => setActiveResultSymbol(r.symbol)}
                    >
                      {isActive && (
                        <circle
                          cx={cx}
                          cy={cy}
                          r={10}
                          fill="none"
                          stroke="#22d3ee"
                          strokeWidth="1.5"
                          strokeDasharray="3 2"
                        />
                      )}
                      <circle
                        cx={cx}
                        cy={cy}
                        r={isActive ? 5.5 : 4.2}
                        fill={isPeak ? '#fbbf24' : isActive ? '#22d3ee' : '#38bdf8'}
                        stroke="#0f172a"
                        strokeWidth="1.5"
                      />
                      <text
                        x={cx}
                        y={cy - 10}
                        textAnchor="middle"
                        fill={isPeak ? '#fde047' : isActive ? '#a5f3fc' : '#cbd5e1'}
                        fontSize="9.5"
                        fontFamily="monospace"
                        fontWeight={isActive || isPeak ? '700' : '400'}
                      >
                        {r.symbol}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Active Isotope Numerical Breakdown */}
            {activeResult && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-800 font-mono tabular-nums text-xs">
                <div>
                  <div className="text-slate-400">Protones (Z) / Neutrones (N)</div>
                  <div className="text-sm font-bold text-slate-100 mt-0.5">
                    {activeResult.atomic_number} p⁺ / {activeResult.neutron_number} n⁰ (A={activeResult.mass_number})
                  </div>
                </div>
                <div>
                  <div className="text-slate-400">Masa Atómica (u)</div>
                  <div className="text-sm font-bold text-slate-100 mt-0.5">
                    {activeResult.atomic_mass_u.toFixed(9)}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400">Defecto de Masa (Δm)</div>
                  <div className="text-sm font-bold text-amber-300 mt-0.5">
                    {activeResult.mass_defect_u.toFixed(9)} u
                  </div>
                </div>
                <div>
                  <div className="text-slate-400">Enlace / Nucleón</div>
                  <div className="text-sm font-bold text-cyan-300 mt-0.5">
                    {activeResult.binding_energy_per_nucleon_mev.toFixed(4)} MeV
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Isotope Input Form (5 cols) */}
          <div className="lg:col-span-5 bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between space-y-4 font-mono text-xs tabular-nums">
            <form onSubmit={handleCalculate} className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="font-bold text-amber-300 flex items-center gap-1.5">
                  <Calculator className="w-3.5 h-3.5" />
                  <span>Calcular Energía de Enlace</span>
                </span>
                <span className="text-[11px] text-slate-400">Usa masas atómicas (u)</span>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  Cargar referencia verificada (AME2020)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {['H-2', 'He-4', 'C-12', 'C-14', 'Fe-56', 'Ni-62', 'U-235', 'U-238'].map(
                    (sym) => (
                      <button
                        key={sym}
                        type="button"
                        onClick={() => handleLoadPreset(sym)}
                        className={`px-2 py-1 rounded border text-[11px] cursor-pointer whitespace-nowrap shrink-0 ${
                          formSymbol === sym
                            ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-200 font-semibold'
                            : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        {sym}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="be-name" className="block text-[11px] text-slate-400 mb-1">
                    Nombre
                  </label>
                  <input
                    id="be-name"
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-slate-100"
                  />
                </div>
                <div>
                  <label htmlFor="be-symbol" className="block text-[11px] text-slate-400 mb-1">
                    Símbolo
                  </label>
                  <input
                    id="be-symbol"
                    type="text"
                    value={formSymbol}
                    onChange={(e) => setFormSymbol(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="be-mass-num" className="block text-[11px] text-slate-400 mb-1">
                    Número Másico (A)
                  </label>
                  <input
                    id="be-mass-num"
                    type="number"
                    min={1}
                    value={formA}
                    onChange={(e) => setFormA(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-slate-100"
                  />
                </div>
                <div>
                  <label htmlFor="be-atomic-num" className="block text-[11px] text-slate-400 mb-1">
                    Número Atómico (Z)
                  </label>
                  <input
                    id="be-atomic-num"
                    type="number"
                    min={0}
                    value={formZ}
                    onChange={(e) => setFormZ(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="be-atomic-mass" className="block text-[11px] text-slate-400 mb-1">
                  Masa Atómica Verificada (u)
                </label>
                <input
                  id="be-atomic-mass"
                  type="number"
                  step="any"
                  value={formMassU}
                  onChange={(e) => setFormMassU(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-slate-100"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 px-4 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/50 text-cyan-200 font-semibold cursor-pointer"
              >
                Calcular Energía de Enlace
              </button>
            </form>

            <div className="text-[11px] text-slate-400 pt-2 border-t border-slate-800 flex items-start gap-2">
              <Info className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
              <span>
                Fórmula: Δm = Z·m(¹H) + (A − Z)·m(n) − m_atómica(X). Las masas electrónicas quedan compensadas al utilizar átomos neutros de ¹H.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ISOTOPE COMPARATOR (PAIRWISE + MULTI-ISOTOPE RANKING) */}
      {activeTab === 'comparador' && (
        <div className="space-y-5 font-mono text-xs tabular-nums">
          {/* Quick Scientific Comparison Presets */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
              <div>
                <div className="text-sm font-bold text-amber-300">
                  Comparación Directa entre Pares Isotópicos
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Evalúa energía de enlace por nucleón (E_B/A), defecto de masa (Δm), razón N/Z y régimen energético.
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {COMPARISON_PRESETS.map((preset) => {
                  const isSelected = compareSym1 === preset.s1 && compareSym2 === preset.s2;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => handleSelectComparisonPreset(preset.s1, preset.s2)}
                      className={`px-2.5 py-1 rounded-md border text-[11px] cursor-pointer whitespace-nowrap shrink-0 ${
                        isSelected
                          ? 'bg-amber-500/20 border-amber-500/50 text-amber-200 font-semibold'
                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Pair Selector Row */}
            <div className="flex flex-wrap items-end gap-3">
              <div className="flex-1 min-w-[200px]">
                <label htmlFor="comp-iso-1" className="block text-[11px] text-slate-400 mb-1">
                  Isótopo 1
                </label>
                <select
                  id="comp-iso-1"
                  value={compareSym1}
                  onChange={(e) => {
                    const next = e.target.value;
                    setCompareSym1(next);
                    runComparison(next, compareSym2, false);
                  }}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
                >
                  {resultsList.map((r) => (
                    <option key={r.symbol} value={r.symbol}>
                      {r.symbol} — {r.isotope_name} ({r.binding_energy_per_nucleon_mev.toFixed(4)} MeV/u)
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={handleSwapComparison}
                aria-label="Intercambiar isótopos comparados"
                title="Intercambiar isótopos"
                className="px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 cursor-pointer shrink-0"
              >
                <ArrowLeftRight className="w-4 h-4" />
              </button>

              <div className="flex-1 min-w-[200px]">
                <label htmlFor="comp-iso-2" className="block text-[11px] text-slate-400 mb-1">
                  Isótopo 2
                </label>
                <select
                  id="comp-iso-2"
                  value={compareSym2}
                  onChange={(e) => {
                    const next = e.target.value;
                    setCompareSym2(next);
                    runComparison(compareSym1, next, false);
                  }}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
                >
                  {resultsList.map((r) => (
                    <option key={r.symbol} value={r.symbol}>
                      {r.symbol} — {r.isotope_name} ({r.binding_energy_per_nucleon_mev.toFixed(4)} MeV/u)
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={handleCompare}
                className="px-4 py-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/50 text-amber-200 font-semibold cursor-pointer whitespace-nowrap shrink-0"
              >
                Comparar Estabilidad
              </button>
            </div>

            {/* Detailed Pairwise Result */}
            {comparison && (
              <div className="space-y-4 pt-1">
                <div className="p-4 rounded-lg bg-slate-900 border border-slate-800 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
                    <div>
                      <div className="text-sm font-bold text-amber-300">{comparison.resultado}</div>
                      <div className="text-[11px] text-slate-300 mt-0.5">
                        {comparison.resumen_energetico}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[11px] text-slate-400">Diferencia por nucleón</div>
                      <div className="text-base font-bold text-cyan-300">
                        Δ(E_B/A) = {comparison.diferencia_mev_por_nucleon.toFixed(4)} MeV
                      </div>
                    </div>
                  </div>

                  {/* Comparative Side-by-Side Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {[comparison.isotopo_1_data, comparison.isotopo_2_data].map((row) => {
                      const isWinner = comparison.ganador_simbolo === row.symbol;
                      const nzRatio =
                        row.atomic_number > 0
                          ? (row.neutron_number / row.atomic_number).toFixed(3)
                          : '—';
                      const barPct = Math.min(100, (row.binding_energy_per_nucleon_mev / 9.0) * 100);
                      return (
                        <div
                          key={row.symbol}
                          className={`p-3.5 rounded-lg border space-y-2.5 ${
                            isWinner
                              ? 'bg-slate-950 border-cyan-500/50'
                              : 'bg-slate-950 border-slate-800'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-slate-100 text-sm">
                              {row.isotope_name} ({row.symbol})
                            </span>
                            <span className={isWinner ? 'text-cyan-300 font-bold' : 'text-slate-400'}>
                              {isWinner ? 'Mayor E_B/A' : 'Referencia'}
                            </span>
                          </div>

                          <div>
                            <div className="flex items-center justify-between text-[11px] mb-1">
                              <span className="text-slate-400">Energía por nucleón</span>
                              <span className="font-bold text-cyan-300">
                                {row.binding_energy_per_nucleon_mev.toFixed(4)} MeV/nucleón
                              </span>
                            </div>
                            <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                              <div
                                className={`h-full ${isWinner ? 'bg-cyan-400' : 'bg-amber-400/80'}`}
                                style={{ width: `${barPct.toFixed(1)}%` }}
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2 pt-1 text-[11px]">
                            <div>
                              <span className="text-slate-400">Z / N / A: </span>
                              <span className="text-slate-200 font-semibold">
                                {row.atomic_number} / {row.neutron_number} / {row.mass_number}
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-400">Razón N/Z: </span>
                              <span className="text-slate-200 font-semibold">{nzRatio}</span>
                            </div>
                            <div>
                              <span className="text-slate-400">Defecto Δm: </span>
                              <span className="text-amber-300 font-semibold">
                                {row.mass_defect_u.toFixed(7)} u
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-400">E_B total: </span>
                              <span className="text-slate-100 font-semibold">
                                {row.binding_energy_mev.toFixed(3)} MeV
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Delta Summary Strip */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-800 text-[11px]">
                    <div>
                      <div className="text-slate-400">Δ Energía Total (|ΔE_B|)</div>
                      <div className="text-slate-100 font-bold mt-0.5">
                        {comparison.diferencia_eb_total_mev.toFixed(4)} MeV
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-400">Δ Defecto de Masa (|Δm|)</div>
                      <div className="text-amber-300 font-bold mt-0.5">
                        {comparison.diferencia_defecto_masa_u.toFixed(7)} u
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-400">Relación (E₁/A₁) / (E₂/A₂)</div>
                      <div className="text-cyan-300 font-bold mt-0.5">
                        {comparison.ratio_eb_por_nucleon.toFixed(4)}×
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-400">Mismo Elemento (Z₁ = Z₂)</div>
                      <div className="text-slate-100 font-bold mt-0.5">
                        {comparison.mismo_elemento ? 'Sí (isótopos del mismo Z)' : 'No (elementos distintos)'}
                      </div>
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-400 pt-1">
                    Nota científica: {comparison.nota}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Multi-Isotope Comparison Matrix & Bar Ranking */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
              <div>
                <div className="text-sm font-bold text-cyan-300">
                  Comparación Múltiple y Ranking de Estabilidad (E_B / A)
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Líder actual: {multiComparison.pico_estabilidad ?? '—'} · Amplitud comparativa:{' '}
                  {multiComparison.rango_mev_por_nucleon.toFixed(4)} MeV/nucleón
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedMultiSymbols(KEY_MULTI_SYMBOLS)}
                  className="px-2.5 py-1 rounded border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200 text-[11px] cursor-pointer whitespace-nowrap shrink-0"
                >
                  Selección Clave
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedMultiSymbols(resultsList.map((r) => r.symbol))}
                  className="px-2.5 py-1 rounded border border-slate-700 bg-slate-900 hover:bg-slate-800 text-cyan-300 text-[11px] cursor-pointer whitespace-nowrap shrink-0"
                >
                  Seleccionar Todos ({resultsList.length})
                </button>
              </div>
            </div>

            {/* Isotope Toggle Chips */}
            <div className="flex flex-wrap gap-1.5">
              {resultsList.map((r) => {
                const active = selectedMultiSymbols.includes(r.symbol);
                return (
                  <button
                    key={r.symbol}
                    type="button"
                    onClick={() => toggleMultiSymbol(r.symbol)}
                    className={`px-2.5 py-1 rounded-md border text-[11px] cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-200 font-semibold'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {r.symbol}
                  </button>
                );
              })}
            </div>

            {/* Horizontal Bar Chart + Ranked Table */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
              <div className="lg:col-span-5 p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-2">
                <div className="text-[11px] text-slate-400 font-semibold">
                  Barras Comparativas E_B / A (MeV por nucleón)
                </div>
                <div className="space-y-2">
                  {multiComparison.ranking.map((entry) => {
                    const isPeak = entry.posicion === 1;
                    const isPairMember =
                      entry.result.symbol === compareSym1 || entry.result.symbol === compareSym2;
                    return (
                      <div key={entry.result.symbol} className="space-y-1">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-slate-200 font-semibold">
                            #{entry.posicion} {entry.result.symbol}
                            {isPairMember ? ' · En par' : ''}
                          </span>
                          <span className={isPeak ? 'text-amber-300 font-bold' : 'text-cyan-300'}>
                            {entry.result.binding_energy_per_nucleon_mev.toFixed(4)} MeV
                          </span>
                        </div>
                        <div className="w-full h-2 rounded bg-slate-950 overflow-hidden">
                          <div
                            className={`h-full ${
                              isPeak
                                ? 'bg-amber-400'
                                : isPairMember
                                ? 'bg-cyan-400'
                                : 'bg-sky-500/75'
                            }`}
                            style={{ width: `${entry.porcentaje_respecto_lider.toFixed(1)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-7 overflow-x-auto border border-slate-800 rounded-lg bg-slate-900">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-950 text-slate-400 text-[11px]">
                    <tr>
                      <th className="py-2 px-2.5">#</th>
                      <th className="py-2 px-2.5">Símbolo</th>
                      <th className="py-2 px-2.5">Z / N / A</th>
                      <th className="py-2 px-2.5">N/Z</th>
                      <th className="py-2 px-2.5">E_B (MeV)</th>
                      <th className="py-2 px-2.5">E_B/A (MeV)</th>
                      <th className="py-2 px-2.5">Δ vs Líder</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 text-[11px]">
                    {multiComparison.ranking.map((entry) => {
                      const r = entry.result;
                      return (
                        <tr
                          key={r.symbol}
                          onClick={() => {
                            setCompareSym2(r.symbol);
                            runComparison(compareSym1, r.symbol, false);
                          }}
                          title="Clic para comparar contra Isótopo 1"
                          className="cursor-pointer hover:bg-slate-800/60"
                        >
                          <td className="py-2 px-2.5 text-slate-400">{entry.posicion}</td>
                          <td className="py-2 px-2.5 font-bold text-cyan-300">{r.symbol}</td>
                          <td className="py-2 px-2.5 text-slate-300">
                            {r.atomic_number}/{r.neutron_number}/{r.mass_number}
                          </td>
                          <td className="py-2 px-2.5 text-slate-300">
                            {entry.razon_n_z !== null ? entry.razon_n_z.toFixed(2) : '—'}
                          </td>
                          <td className="py-2 px-2.5 text-slate-200">
                            {r.binding_energy_mev.toFixed(2)}
                          </td>
                          <td className="py-2 px-2.5 font-bold text-amber-300">
                            {r.binding_energy_per_nucleon_mev.toFixed(4)}
                          </td>
                          <td className="py-2 px-2.5 text-slate-300">
                            {entry.diferencia_vs_lider_mev === 0
                              ? '0.0000 (Pico)'
                              : `−${entry.diferencia_vs_lider_mev.toFixed(4)}`}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CONNECTION WITH MODULE 1 */}
      {activeTab === 'modulo1' && (
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-4 font-mono text-xs tabular-nums">
          <div className="border-b border-slate-800 pb-2">
            <div className="font-bold text-emerald-300">
              PhotonicBindingInterface → Conexión con Módulo Nuclear 1
            </div>
            <div className="text-slate-400 mt-0.5">
              Selecciona una especie registrada en el Motor de Física Nuclear (Módulo 1) y proporciona su masa atómica verificada en unidades u.
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            <div className="md:col-span-5">
              <label htmlFor="m1-species-select" className="block text-[11px] text-slate-400 mb-1">
                Especie del Módulo Nuclear 1
              </label>
              <select
                id="m1-species-select"
                value={selectedM1Name}
                onChange={(e) => setSelectedM1Name(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
              >
                {module1Isotopes.map((sp) => (
                  <option key={sp.name} value={sp.name}>
                    {sp.name} (A={sp.mass_number}, Z={sp.atomic_number})
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-4">
              <label htmlFor="m1-atomic-mass-input" className="block text-[11px] text-slate-400 mb-1">
                Masa Atómica Verificada (u)
              </label>
              <input
                id="m1-atomic-mass-input"
                type="number"
                step="any"
                value={m1MassU}
                onChange={(e) => setM1MassU(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
              />
            </div>

            <div className="md:col-span-3">
              <button
                type="button"
                onClick={handleAnalyzeFromModule1}
                className="w-full py-2 px-4 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/50 text-emerald-200 font-semibold cursor-pointer whitespace-nowrap"
              >
                Analizar Especie
              </button>
            </div>
          </div>

          {/* Results Table */}
          <div className="overflow-x-auto border border-slate-800 rounded-lg">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-900 text-slate-400 text-[11px] uppercase">
                <tr>
                  <th className="py-2 px-3">Símbolo</th>
                  <th className="py-2 px-3">Isótopo</th>
                  <th className="py-2 px-3">Z / N / A</th>
                  <th className="py-2 px-3">Δm (u)</th>
                  <th className="py-2 px-3">E_B (MeV)</th>
                  <th className="py-2 px-3">E_B / A (MeV)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {resultsList.map((r) => (
                  <tr
                    key={r.symbol}
                    onClick={() => setActiveResultSymbol(r.symbol)}
                    className={`cursor-pointer hover:bg-slate-900/70 ${
                      activeResult?.symbol === r.symbol ? 'bg-cyan-950/30' : ''
                    }`}
                  >
                    <td className="py-2 px-3 font-bold text-cyan-300">{r.symbol}</td>
                    <td className="py-2 px-3 text-slate-200">{r.isotope_name}</td>
                    <td className="py-2 px-3 text-slate-300">
                      {r.atomic_number} / {r.neutron_number} / {r.mass_number}
                    </td>
                    <td className="py-2 px-3 text-amber-300">{r.mass_defect_u.toFixed(7)}</td>
                    <td className="py-2 px-3 text-slate-100">{r.binding_energy_mev.toFixed(4)}</td>
                    <td className="py-2 px-3 font-semibold text-emerald-300">
                      {r.binding_energy_per_nucleon_mev.toFixed(4)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: JSON REPORT */}
      {activeTab === 'informe' && (
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3 font-mono text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold text-slate-200">
              engine.export_json() — Informe Completo de Energía de Enlace
            </span>
            <div className="flex items-center gap-2">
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
