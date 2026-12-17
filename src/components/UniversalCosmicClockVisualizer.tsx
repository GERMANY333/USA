import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Play, Pause, RotateCcw, RefreshCw, Code, Clock } from 'lucide-react';
import {
  DEFAULT_FLRW_PARAMS,
  UniversalCosmicClockEngine,
  type CosmicClockMeasurement,
  type FlrwParameters,
} from '../engine/universalCosmicClockEngine';

interface UniversalCosmicClockVisualizerProps {
  onOpenPythonModal: () => void;
}

export const UniversalCosmicClockVisualizer: React.FC<
  UniversalCosmicClockVisualizerProps
> = ({ onOpenPythonModal }) => {
  const [params, setParams] = useState<FlrwParameters>(DEFAULT_FLRW_PARAMS);
  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const engine = useMemo(
    () => new UniversalCosmicClockEngine(params),
    [params]
  );

  const engineRef = useRef<UniversalCosmicClockEngine>(engine);
  engineRef.current = engine;

  const [measurement, setMeasurement] = useState<CosmicClockMeasurement>(() =>
    engine.measure()
  );

  useEffect(() => {
    setMeasurement(engine.measure());
  }, [engine]);

  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setMeasurement(engineRef.current.measure());
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning, engine]);

  const curvePoints = useMemo(
    () => engine.sampleEvolutionCurve(72),
    [engine]
  );

  const omegaLambda = 1.0 - params.omegaM - params.omegaR;
  const hubbleTimeGyr =
    1.0 / engine.H0 / UniversalCosmicClockEngine.YEAR / 1e9;

  const handleResetCycle = () => {
    engineRef.current.resetTimer();
    setMeasurement(engineRef.current.measure());
  };

  const handleRestoreDefaults = () => {
    setParams(DEFAULT_FLRW_PARAMS);
  };

  // SVG viewport geometry
  const svgW = 640;
  const svgH = 260;
  const padL = 52;
  const padR = 52;
  const padT = 22;
  const padB = 34;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const maxAgeGyr = Math.max(
    curvePoints[curvePoints.length - 1]?.ageBillionYears ?? 14,
    0.1
  );
  const logHValues = curvePoints.map((pt) => Math.log10(Math.max(pt.hubbleRatio, 1)));
  const maxLogH = Math.max(...logHValues, 1);

  const agePolyline = curvePoints
    .map((pt, idx) => {
      const x = padL + (idx / Math.max(curvePoints.length - 1, 1)) * plotW;
      const y = padT + plotH - (pt.ageBillionYears / maxAgeGyr) * plotH;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const hubblePolyline = curvePoints
    .map((pt, idx) => {
      const x = padL + (idx / Math.max(curvePoints.length - 1, 1)) * plotW;
      const logVal = Math.log10(Math.max(pt.hubbleRatio, 1));
      const y = padT + plotH - (logVal / maxLogH) * plotH;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const activePoint =
    hoveredIdx !== null ? curvePoints[hoveredIdx] : curvePoints[curvePoints.length - 1];
  const activeX =
    hoveredIdx !== null
      ? padL + (hoveredIdx / Math.max(curvePoints.length - 1, 1)) * plotW
      : padL + plotW;
  const activeY =
    padT +
    plotH -
    ((activePoint?.ageBillionYears ?? maxAgeGyr) / maxAgeGyr) * plotH;

  const handleSvgMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * svgW - padL;
    const clamped = Math.max(0, Math.min(plotW, relX));
    const idx = Math.round((clamped / plotW) * (curvePoints.length - 1));
    setHoveredIdx(idx);
  };

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col gap-6">
      {/* Top Telemetry Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2.5">
            <Clock className="w-5 h-5 text-cyan-400 shrink-0" />
            <h2 className="text-lg font-semibold text-slate-100 tracking-tight">
              Reloj Cósmico Universal (Modelo FLRW)
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span>Referencia cosmológica FLRW</span>
            <span aria-hidden="true">·</span>
            <span>Integración numérica dt = da / (a·H(a))</span>
            <span aria-hidden="true">·</span>
            <span
              className={`font-mono ${
                isRunning ? 'text-emerald-400' : 'text-amber-400'
              }`}
            >
              {isRunning ? '● En ejecución (1 Hz)' : '○ En pausa'}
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
            <span>{isRunning ? 'Pausar reloj' : 'Reanudar reloj'}</span>
          </button>

          <button
            type="button"
            onClick={handleResetCycle}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5 text-cyan-400" />
            <span>Reiniciar ciclo</span>
          </button>

          <button
            type="button"
            onClick={handleRestoreDefaults}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5 text-slate-400" />
            <span>Valores Planck</span>
          </button>

          <button
            type="button"
            onClick={onOpenPythonModal}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-cyan-950 hover:bg-cyan-900 text-cyan-200 border border-cyan-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Code className="w-3.5 h-3.5 text-cyan-400" />
            <span>Ver script Python</span>
          </button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Control Column */}
        <div className="lg:col-span-4 bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Parámetros Cosmológicos FLRW
            </h3>

            {/* H0 Control */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300">Constante de Hubble (H₀)</span>
                <span className="font-mono tabular-nums text-cyan-300 font-semibold">
                  {params.h0KmSMpc.toFixed(1)} km/s/Mpc
                </span>
              </div>
              <input
                type="range"
                min={55}
                max={80}
                step={0.1}
                value={params.h0KmSMpc}
                onChange={(e) =>
                  setParams((p) => ({
                    ...p,
                    h0KmSMpc: parseFloat(e.target.value),
                  }))
                }
                aria-label="Constante de Hubble H0"
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
            </div>

            {/* Omega_m Control */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300">Densidad de materia (Ωₘ)</span>
                <span className="font-mono tabular-nums text-amber-300 font-semibold">
                  {params.omegaM.toFixed(3)}
                </span>
              </div>
              <input
                type="range"
                min={0.1}
                max={0.6}
                step={0.005}
                value={params.omegaM}
                onChange={(e) =>
                  setParams((p) => ({
                    ...p,
                    omegaM: parseFloat(e.target.value),
                  }))
                }
                aria-label="Densidad de materia Omega_m"
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
              />
            </div>

            {/* Omega_r Control */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300">Densidad de radiación (Ωᵣ)</span>
                <span className="font-mono tabular-nums text-slate-200 font-semibold">
                  {params.omegaR.toFixed(5)}
                </span>
              </div>
              <input
                type="range"
                min={0.00001}
                max={0.001}
                step={0.00001}
                value={params.omegaR}
                onChange={(e) =>
                  setParams((p) => ({
                    ...p,
                    omegaR: parseFloat(e.target.value),
                  }))
                }
                aria-label="Densidad de radiación Omega_r"
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-slate-400"
              />
            </div>

            {/* Derived Flatness Balance */}
            <div className="pt-3 border-t border-slate-800 flex flex-col gap-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Energía oscura (Ω_Λ = 1 - Ωₘ - Ωᵣ)</span>
                <span className="font-mono tabular-nums text-emerald-400 font-semibold">
                  {omegaLambda.toFixed(5)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Tiempo de Hubble (1 / H₀)</span>
                <span className="font-mono tabular-nums text-slate-200">
                  {hubbleTimeGyr.toFixed(3)} Gyr
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Muestreo de integración</span>
                <span className="font-mono tabular-nums text-slate-300">
                  100 000 pasos
                </span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800 text-[11px] font-mono tabular-nums text-slate-400 flex items-center justify-between">
            <span>TIMESTAMP</span>
            <span className="text-slate-300 truncate max-w-[200px]">
              {measurement.timestamp}
            </span>
          </div>
        </div>

        {/* Right Scientific Chart Stage */}
        <div className="lg:col-span-8 bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-slate-200">
              Evolución temporal t(a) y tasa de expansión log₁₀(H(a)/H₀)
            </span>
            <div className="flex items-center gap-4 font-mono text-[11px] text-slate-400">
              <span className="text-cyan-400">— Edad cósmica t(a) [Gyr]</span>
              <span className="text-amber-400">--- Expansión log₁₀(H/H₀)</span>
            </div>
          </div>

          <div className="relative w-full">
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              onMouseMove={handleSvgMouseMove}
              onMouseLeave={() => setHoveredIdx(null)}
              className="w-full h-auto cursor-crosshair select-none"
              role="img"
              aria-label="Gráfica FLRW de edad cósmica y tasa de expansión frente al factor de escala"
            >
              {/* Grid lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                const y = padT + plotH * (1 - frac);
                const valGyr = (frac * maxAgeGyr).toFixed(1);
                return (
                  <g key={frac}>
                    <line
                      x1={padL}
                      y1={y}
                      x2={padL + plotW}
                      y2={y}
                      stroke="#1E293B"
                      strokeWidth="1"
                    />
                    <text
                      x={padL - 8}
                      y={y + 4}
                      textAnchor="end"
                      fill="#94A3B8"
                      fontSize="10"
                      fontFamily="monospace"
                    >
                      {valGyr}
                    </text>
                  </g>
                );
              })}

              {/* Axes labels */}
              <text
                x={padL - 10}
                y={12}
                textAnchor="start"
                fill="#22D3EE"
                fontSize="10"
                fontFamily="monospace"
              >
                t(a) [Gyr]
              </text>
              <text
                x={padL + plotW}
                y={12}
                textAnchor="end"
                fill="#FBBF24"
                fontSize="10"
                fontFamily="monospace"
              >
                log₁₀(H/H₀)
              </text>

              {[0, 0.25, 0.5, 0.75, 1].map((aTick) => {
                const x = padL + aTick * plotW;
                return (
                  <text
                    key={aTick}
                    x={x}
                    y={svgH - 10}
                    textAnchor="middle"
                    fill="#94A3B8"
                    fontSize="10"
                    fontFamily="monospace"
                  >
                    a={aTick.toFixed(2)}
                  </text>
                );
              })}

              {/* Hubble ratio curve (dashed empirical-style secondary axis) */}
              <polyline
                fill="none"
                stroke="#F59E0B"
                strokeWidth="1.75"
                strokeDasharray="4 4"
                points={hubblePolyline}
              />

              {/* Cosmic age t(a) solid curve */}
              <polyline
                fill="none"
                stroke="#06B6D4"
                strokeWidth="2.25"
                points={agePolyline}
              />

              {/* Crosshair */}
              <line
                x1={activeX}
                y1={padT}
                x2={activeX}
                y2={padT + plotH}
                stroke="#475569"
                strokeWidth="1"
                strokeDasharray="2 2"
              />
              <circle cx={activeX} cy={activeY} r="4" fill="#22D3EE" />
            </svg>
          </div>

          {/* Interactive HUD readout */}
          {activePoint && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-800 text-xs font-mono tabular-nums">
              <div>
                <span className="text-slate-500 block text-[10px]">FACTOR DE ESCALA a</span>
                <span className="text-slate-100">{activePoint.a.toFixed(4)}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">CORRIMIENTO AL ROJO z</span>
                <span className="text-slate-100">{activePoint.redshift.toFixed(3)}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">EDAD CÓSMICA t(a)</span>
                <span className="text-cyan-300">
                  {activePoint.ageBillionYears.toFixed(4)} Gyr
                </span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">PARÁMETRO H(a)</span>
                <span className="text-amber-300">
                  {activePoint.hubbleKmSMpc.toFixed(2)} km/s/Mpc
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Precision Telemetry Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
          <span className="text-xs uppercase tracking-wider text-slate-400 block">
            Edad Cósmica Actual
          </span>
          <div className="mt-1 flex items-baseline">
            <span className="text-xl font-mono tabular-nums font-semibold text-cyan-300">
              {measurement.cosmicAgeBillionYears.toFixed(9)}
            </span>
            <span className="text-xs uppercase font-mono text-slate-400 ml-1.5">
              Gyr
            </span>
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
          <span className="text-xs uppercase tracking-wider text-slate-400 block">
            Ciclo &amp; Tiempo Transcurrido
          </span>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-xl font-mono tabular-nums font-semibold text-slate-100">
              #{measurement.cycle}
            </span>
            <span className="text-xs font-mono tabular-nums text-emerald-400">
              {measurement.elapsedSeconds.toFixed(3)} s
            </span>
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
          <span className="text-xs uppercase tracking-wider text-slate-400 block">
            Edad Total en Segundos
          </span>
          <div className="mt-1 flex items-baseline">
            <span className="text-xl font-mono tabular-nums font-semibold text-slate-100">
              {measurement.cosmicAgeSeconds.toExponential(6)}
            </span>
            <span className="text-xs uppercase font-mono text-slate-400 ml-1.5">
              s
            </span>
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
          <span className="text-xs uppercase tracking-wider text-slate-400 block">
            Tasa de Expansión H₀
          </span>
          <div className="mt-1 flex items-baseline">
            <span className="text-xl font-mono tabular-nums font-semibold text-amber-300">
              {measurement.expansionRate.toExponential(4)}
            </span>
            <span className="text-xs uppercase font-mono text-slate-400 ml-1.5">
              s⁻¹
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
