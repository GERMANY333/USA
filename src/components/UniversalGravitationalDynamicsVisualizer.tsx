import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Play,
  Pause,
  Plus,
  Trash2,
  RefreshCw,
  Code,
  Orbit,
} from 'lucide-react';
import {
  DEFAULT_GRAVITATIONAL_REGIONS,
  UniversalGravitationalDynamicsEngine,
  type GravitationalRegionPreset,
  type GravitationalRegionResult,
} from '../engine/universalGravitationalDynamicsEngine';

interface UniversalGravitationalDynamicsVisualizerProps {
  onOpenPythonModal: () => void;
}

export const UniversalGravitationalDynamicsVisualizer: React.FC<
  UniversalGravitationalDynamicsVisualizerProps
> = ({ onOpenPythonModal }) => {
  const [presets, setPresets] = useState<GravitationalRegionPreset[]>(
    DEFAULT_GRAVITATIONAL_REGIONS.slice(0, 2)
  );
  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [regionA, setRegionA] = useState<string>('Earth_Surface');
  const [regionB, setRegionB] = useState<string>('Earth_Orbit');
  const [hoveredRegion, setHoveredRegion] = useState<string | null>(null);

  // Custom region builder state
  const [newName, setNewName] = useState<string>('');
  const [newMassKg, setNewMassKg] = useState<string>('5.9722e24');
  const [newDistanceM, setNewDistanceM] = useState<string>('2.656e7');
  const [formError, setFormError] = useState<string | null>(null);

  const engine = useMemo(
    () => new UniversalGravitationalDynamicsEngine(presets),
    [presets]
  );

  const engineRef = useRef<UniversalGravitationalDynamicsEngine>(engine);
  engineRef.current = engine;

  const [telemetry, setTelemetry] = useState<
    Record<string, GravitationalRegionResult>
  >(() => engine.update());

  useEffect(() => {
    setTelemetry(engine.update());
    const names = engine.listRegionNames();
    if (!names.includes(regionA) && names[0]) setRegionA(names[0]);
    if (!names.includes(regionB) && (names[1] ?? names[0])) {
      setRegionB(names[1] ?? names[0]);
    }
  }, [engine, regionA, regionB]);

  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setTelemetry(engineRef.current.update());
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning, engine]);

  const comparison = useMemo(() => {
    const names = engine.listRegionNames();
    if (!names.includes(regionA) || !names.includes(regionB)) return null;
    return engine.compareRegions(regionA, regionB);
  }, [engine, regionA, regionB]);

  const handleAddRegion = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const trimmed = newName.trim().replace(/\s+/g, '_');
    const mass = Number(newMassKg);
    const dist = Number(newDistanceM);

    if (!trimmed) {
      setFormError('Introduce un identificador válido para la región.');
      return;
    }
    if (!Number.isFinite(mass) || mass <= 0 || !Number.isFinite(dist) || dist <= 0) {
      setFormError('La masa (kg) y la distancia (m) deben ser valores positivos finitos.');
      return;
    }
    if (presets.some((p) => p.name === trimmed)) {
      setFormError(`La región "${trimmed}" ya existe.`);
      return;
    }

    setPresets((prev) => [
      ...prev,
      {
        name: trimmed,
        label: `${trimmed} (${mass.toExponential(2)} kg @ ${dist.toExponential(2)} m)`,
        masses: [{ massKg: mass, distanceM: dist }],
      },
    ]);
    setNewName('');
  };

  const handleAddQuickPreset = (preset: GravitationalRegionPreset) => {
    setFormError(null);
    if (presets.some((p) => p.name === preset.name)) return;
    setPresets((prev) => [...prev, preset]);
  };

  const handleRemoveRegion = (name: string) => {
    if (presets.length <= 1) return;
    setPresets((prev) => prev.filter((p) => p.name !== name));
  };

  const handleRestoreDefaults = () => {
    setFormError(null);
    setPresets(DEFAULT_GRAVITATIONAL_REGIONS.slice(0, 2));
    setRegionA('Earth_Surface');
    setRegionB('Earth_Orbit');
  };

  // Chart scaling for |timeShiftFraction| in parts-per-billion (10^-9)
  const regionEntries = Object.entries(telemetry) as [
    string,
    GravitationalRegionResult
  ][];
  const maxShiftPpb = Math.max(
    ...regionEntries.map(([, v]) => Math.abs(v.timeShiftFraction) * 1e9),
    1e-3
  );

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2.5">
            <Orbit className="w-5 h-5 text-amber-400 shrink-0" />
            <h2 className="text-lg font-semibold text-slate-100 tracking-tight">
              Dinámica Gravitacional Universal (Módulo 2)
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span>Potencial Φ = −G·M / r</span>
            <span aria-hidden="true">·</span>
            <span>Factor temporal de campo débil: 1 + Φ / c²</span>
            <span aria-hidden="true">·</span>
            <span
              className={`font-mono ${
                isRunning ? 'text-emerald-400' : 'text-amber-400'
              }`}
            >
              {isRunning ? '● Muestreo activo (1 Hz)' : '○ En pausa'}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsRunning((prev) => !prev)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {isRunning ? (
              <Pause className="w-3.5 h-3.5 text-amber-400" />
            ) : (
              <Play className="w-3.5 h-3.5 text-emerald-400" />
            )}
            <span>{isRunning ? 'Pausar muestreo' : 'Reanudar muestreo'}</span>
          </button>

          <button
            type="button"
            onClick={handleRestoreDefaults}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5 text-slate-400" />
            <span>Restablecer regiones</span>
          </button>

          <button
            type="button"
            onClick={onOpenPythonModal}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-amber-950 hover:bg-amber-900 text-amber-200 border border-amber-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Code className="w-3.5 h-3.5 text-amber-400" />
            <span>Ver script Python</span>
          </button>
        </div>
      </div>

      {/* Main Split Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Calibration & Region Builder */}
        <div className="lg:col-span-4 bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-5">
          {/* Comparator Selectors */}
          <div className="flex flex-col gap-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Comparador Relativista de Regiones
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1 text-xs">
                <span className="text-slate-400">Región A</span>
                <select
                  value={regionA}
                  onChange={(e) => setRegionA(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-2 text-slate-100 font-mono text-xs focus:outline-none focus:border-cyan-500"
                >
                  {presets.map((p) => (
                    <option key={p.name} value={p.name}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1 text-xs">
                <span className="text-slate-400">Región B</span>
                <select
                  value={regionB}
                  onChange={(e) => setRegionB(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-2 text-slate-100 font-mono text-xs focus:outline-none focus:border-amber-500"
                >
                  {presets.map((p) => (
                    <option key={p.name} value={p.name}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Quick presets */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {DEFAULT_GRAVITATIONAL_REGIONS.slice(2).map((preset) => {
                const exists = presets.some((p) => p.name === preset.name);
                return (
                  <button
                    key={preset.name}
                    type="button"
                    disabled={exists}
                    onClick={() => handleAddQuickPreset(preset)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-mono border transition-colors whitespace-nowrap ${
                      exists
                        ? 'bg-slate-900 text-slate-500 border-slate-800 cursor-default'
                        : 'bg-slate-900 hover:bg-slate-800 text-cyan-300 border-slate-700 cursor-pointer'
                    }`}
                  >
                    + {preset.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom Source Form */}
          <form
            onSubmit={handleAddRegion}
            className="pt-4 border-t border-slate-800 flex flex-col gap-3"
          >
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Agregar Región Gravitacional
            </h3>

            <input
              type="text"
              placeholder="Ej: Jupiter_CloudTop"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 font-mono focus:outline-none focus:border-cyan-500"
            />

            <div className="grid grid-cols-2 gap-2">
              <label className="flex flex-col gap-1 text-[11px] text-slate-400">
                <span>Masa (kg)</span>
                <input
                  type="text"
                  value={newMassKg}
                  onChange={(e) => setNewMassKg(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 font-mono tabular-nums focus:outline-none focus:border-cyan-500"
                />
              </label>

              <label className="flex flex-col gap-1 text-[11px] text-slate-400">
                <span>Distancia r (m)</span>
                <input
                  type="text"
                  value={newDistanceM}
                  onChange={(e) => setNewDistanceM(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 font-mono tabular-nums focus:outline-none focus:border-cyan-500"
                />
              </label>
            </div>

            {formError && (
              <p className="text-xs text-rose-400" role="alert">
                {formError}
              </p>
            )}

            <button
              type="submit"
              className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-cyan-400" />
              <span>Añadir región</span>
            </button>
          </form>
        </div>

        {/* Right Viewport: Potential Well Chart + Precision Table */}
        <div className="lg:col-span-8 bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-slate-200">
              Desplazamiento temporal relativo |Φ / c²| por región [ppb]
            </span>
            <span className="font-mono text-[11px] text-slate-400">
              G = 6.67430×10⁻¹¹ m³·kg⁻¹·s⁻² · c = 299 792 458 m/s
            </span>
          </div>

          {/* Horizontal Precision Bar Telemetry */}
          <div className="flex flex-col gap-2.5 py-1">
            {regionEntries.map(([name, val]) => {
              const ppb = Math.abs(val.timeShiftFraction) * 1e9;
              const pct = Math.min(100, Math.max(2, (ppb / maxShiftPpb) * 100));
              const isSelected = name === regionA || name === regionB;
              const isHovered = hoveredRegion === name;

              return (
                <div
                  key={name}
                  onMouseEnter={() => setHoveredRegion(name)}
                  onMouseLeave={() => setHoveredRegion(null)}
                  className="flex flex-col gap-1"
                >
                  <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                    <span
                      className={
                        isSelected || isHovered
                          ? 'text-cyan-300 font-semibold'
                          : 'text-slate-300'
                      }
                    >
                      {name}
                    </span>
                    <span className="text-slate-400">
                      -{ppb.toFixed(6)} ppb ({val.potentialM2S2.toExponential(4)} m²/s²)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-900 border border-slate-800 rounded-sm overflow-hidden">
                    <div
                      className={`h-full transition-all duration-200 ${
                        name === regionA
                          ? 'bg-cyan-500'
                          : name === regionB
                          ? 'bg-amber-500'
                          : 'bg-slate-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Precision Region Table */}
          <div className="overflow-x-auto border-t border-slate-800 pt-3">
            <table className="w-full text-left text-xs font-mono tabular-nums">
              <thead>
                <tr className="text-[11px] uppercase text-slate-500 border-b border-slate-800">
                  <th className="py-2 pr-3 font-medium">Región</th>
                  <th className="py-2 pr-3 font-medium">Potencial (m²/s²)</th>
                  <th className="py-2 pr-3 font-medium">Factor Temporal</th>
                  <th className="py-2 pr-3 font-medium">Tiempo Local (Δt)</th>
                  <th className="py-2 text-right font-medium">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {regionEntries.map(([name, val]) => (
                  <tr key={name} className="text-slate-200">
                    <td className="py-2 pr-3 font-semibold text-slate-100">
                      {name}
                    </td>
                    <td className="py-2 pr-3 text-amber-300">
                      {val.potentialM2S2.toExponential(4)}
                    </td>
                    <td className="py-2 pr-3 text-cyan-300">
                      {val.timeFactor.toFixed(15)}
                    </td>
                    <td className="py-2 pr-3 text-slate-300">
                      {val.estimatedLocalTimeS.toFixed(6)} s
                    </td>
                    <td className="py-2 text-right">
                      <button
                        type="button"
                        disabled={presets.length <= 1}
                        onClick={() => handleRemoveRegion(name)}
                        aria-label={`Eliminar ${name}`}
                        className="inline-flex items-center justify-center p-1.5 rounded text-slate-400 hover:text-rose-400 disabled:opacity-30 cursor-pointer disabled:cursor-default"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Bottom Comparison Telemetry Strip */}
      {comparison && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
            <span className="text-xs uppercase tracking-wider text-slate-400 block">
              Factor {comparison.regionA}
            </span>
            <div className="mt-1 text-base font-mono tabular-nums font-semibold text-cyan-300">
              {comparison.factorA.toFixed(15)}
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
            <span className="text-xs uppercase tracking-wider text-slate-400 block">
              Factor {comparison.regionB}
            </span>
            <div className="mt-1 text-base font-mono tabular-nums font-semibold text-amber-300">
              {comparison.factorB.toFixed(15)}
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
            <span className="text-xs uppercase tracking-wider text-slate-400 block">
              Diferencia Relativa (A − B)
            </span>
            <div className="mt-1 text-base font-mono tabular-nums font-semibold text-slate-100">
              {comparison.relativeDifference.toExponential(6)}
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
            <span className="text-xs uppercase tracking-wider text-slate-400 block">
              Deriva Relativa Diaria
            </span>
            <div className="mt-1 flex items-baseline">
              <span className="text-base font-mono tabular-nums font-semibold text-emerald-400">
                {comparison.driftMicrosecondsPerDay.toFixed(3)}
              </span>
              <span className="text-xs uppercase font-mono text-slate-400 ml-1.5">
                µs/día
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
