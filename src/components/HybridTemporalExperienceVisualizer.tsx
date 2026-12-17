import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  StepForward,
  RefreshCw,
  Code,
  Activity,
} from 'lucide-react';
import {
  HybridTemporalExperienceEngine,
  type HybridTemporalUpdateResult,
} from '../engine/hybridTemporalExperienceEngine';

interface HybridTemporalExperienceVisualizerProps {
  onOpenPythonModal: () => void;
}

export const HybridTemporalExperienceVisualizer: React.FC<
  HybridTemporalExperienceVisualizerProps
> = ({ onOpenPythonModal }) => {
  const [samplingHz, setSamplingHz] = useState<number>(10);
  const [attention, setAttention] = useState<number>(1.0);
  const [emotionalIntensity, setEmotionalIntensity] = useState<number>(1.0);
  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const engineRef = useRef<HybridTemporalExperienceEngine>(
    new HybridTemporalExperienceEngine(10)
  );

  const [snapshot, setSnapshot] = useState<{
    latest: HybridTemporalUpdateResult;
    history: HybridTemporalUpdateResult[];
  }>(() => {
    const initial = engineRef.current.update(1.0, 1.0);
    return { latest: initial, history: [...engineRef.current.history] };
  });

  const attentionRef = useRef(attention);
  attentionRef.current = attention;
  const emotionalRef = useRef(emotionalIntensity);
  emotionalRef.current = emotionalIntensity;

  useEffect(() => {
    engineRef.current.samplingHz = samplingHz;
  }, [samplingHz]);

  useEffect(() => {
    if (!isRunning) return;
    const intervalMs = Math.max(33, Math.round(1000 / samplingHz));
    const id = window.setInterval(() => {
      const next = engineRef.current.update(
        attentionRef.current,
        emotionalRef.current
      );
      setSnapshot({
        latest: next,
        history: [...engineRef.current.history],
      });
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [isRunning, samplingHz]);

  const handleStep = () => {
    const next = engineRef.current.update(attention, emotionalIntensity);
    setSnapshot({
      latest: next,
      history: [...engineRef.current.history],
    });
  };

  const handleResetHistory = () => {
    engineRef.current.reset();
    const first = engineRef.current.update(attention, emotionalIntensity);
    setSnapshot({
      latest: first,
      history: [...engineRef.current.history],
    });
  };

  const handleRestoreDefaults = () => {
    setSamplingHz(10);
    setAttention(1.0);
    setEmotionalIntensity(1.0);
  };

  const currentFactor = 1.0 + 0.3 * attention + 0.7 * emotionalIntensity;

  // SVG dual-trace chart for physicalInterval vs modeledPerceivedInterval
  const svgW = 640;
  const svgH = 230;
  const padL = 52;
  const padR = 20;
  const padT = 22;
  const padB = 30;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const series = snapshot.history.slice(-60);
  const maxVal = Math.max(
    ...series.map((s) => Math.max(s.modeledPerceivedInterval, s.physicalInterval)),
    0.05
  );

  const buildPolyline = (getter: (item: HybridTemporalUpdateResult) => number) =>
    series
      .map((item, idx) => {
        const x =
          padL +
          (series.length <= 1 ? plotW : (idx / (series.length - 1)) * plotW);
        const y = padT + plotH - (getter(item) / maxVal) * plotH;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

  const physicalPolyline = buildPolyline((i) => i.physicalInterval);
  const modeledPolyline = buildPolyline((i) => i.modeledPerceivedInterval);

  const activeSample =
    hoveredIdx !== null && series[hoveredIdx]
      ? series[hoveredIdx]
      : series[series.length - 1];
  const activeX =
    hoveredIdx !== null && series.length > 1
      ? padL + (hoveredIdx / (series.length - 1)) * plotW
      : padL + plotW;

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (series.length <= 1) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * svgW - padL;
    const clamped = Math.max(0, Math.min(plotW, relX));
    const idx = Math.round((clamped / plotW) * (series.length - 1));
    setHoveredIdx(idx);
  };

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2.5">
            <Activity className="w-5 h-5 text-cyan-400 shrink-0" />
            <h2 className="text-lg font-semibold text-slate-100 tracking-tight">
              Experiencia Temporal Híbrida (Módulo 3)
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span>Modelo matemático experimental: 1 + 0.3·atención + 0.7·intensidad</span>
            <span aria-hidden="true">·</span>
            <span>No mide experiencia subjetiva real</span>
            <span aria-hidden="true">·</span>
            <span
              className={`font-mono ${
                isRunning ? 'text-emerald-400' : 'text-amber-400'
              }`}
            >
              {isRunning ? `● Muestreo ${samplingHz} Hz` : '○ En pausa'}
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
            onClick={handleStep}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <StepForward className="w-3.5 h-3.5 text-cyan-400" />
            <span>Paso único</span>
          </button>

          <button
            type="button"
            onClick={handleResetHistory}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
            <span>Reiniciar</span>
          </button>

          <button
            type="button"
            onClick={handleRestoreDefaults}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5 text-slate-400" />
            <span>Valores base</span>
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

      {/* Main Split Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Calibration Controls */}
        <div className="lg:col-span-4 bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Parámetros del Modelo Temporal
            </h3>

            {/* Sampling Rate */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300">Frecuencia de muestreo</span>
                <span className="font-mono tabular-nums text-cyan-300 font-semibold">
                  {samplingHz} Hz ({(1000 / samplingHz).toFixed(0)} ms)
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={30}
                step={1}
                value={samplingHz}
                onChange={(e) => setSamplingHz(parseInt(e.target.value, 10))}
                aria-label="Frecuencia de muestreo Hz"
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
            </div>

            {/* Attention */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300">Atención (peso 0.3)</span>
                <span className="font-mono tabular-nums text-slate-100 font-semibold">
                  {attention.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={3}
                step={0.05}
                value={attention}
                onChange={(e) => setAttention(parseFloat(e.target.value))}
                aria-label="Factor de atención"
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
            </div>

            {/* Emotional Intensity */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300">Intensidad emocional (peso 0.7)</span>
                <span className="font-mono tabular-nums text-amber-300 font-semibold">
                  {emotionalIntensity.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={3}
                step={0.05}
                value={emotionalIntensity}
                onChange={(e) =>
                  setEmotionalIntensity(parseFloat(e.target.value))
                }
                aria-label="Factor de intensidad emocional"
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
              />
            </div>

            {/* Computed Factor */}
            <div className="pt-3 border-t border-slate-800 flex flex-col gap-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Factor de percepción actual</span>
                <span className="font-mono tabular-nums text-amber-300 font-semibold">
                  {currentFactor.toFixed(3)}x
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Muestras en historial</span>
                <span className="font-mono tabular-nums text-slate-200">
                  {snapshot.history.length}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Tiempo modelado acumulado</span>
                <span className="font-mono tabular-nums text-cyan-300">
                  {snapshot.latest.cumulativePerceivedTime.toFixed(3)} s
                </span>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-slate-500 pt-3 border-t border-slate-800">
            Prototipo matemático experimental de acoplamiento entre reloj físico monotónico y ciclos discretos.
          </p>
        </div>

        {/* Right Dual-Trace Chart Stage */}
        <div className="lg:col-span-8 bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-slate-200">
              Intervalo físico Δt vs. intervalo modelado (últimos 60 ciclos)
            </span>
            <div className="flex items-center gap-4 font-mono text-[11px] text-slate-400">
              <span className="text-cyan-400">— Físico Δt [s]</span>
              <span className="text-amber-400">--- Modelado [s]</span>
            </div>
          </div>

          <div className="relative w-full">
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              onMouseMove={handleMouseMove}
              onMouseLeave={() => setHoveredIdx(null)}
              className="w-full h-auto cursor-crosshair select-none"
              role="img"
              aria-label="Serie temporal de intervalo físico frente a intervalo modelado"
            >
              {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                const y = padT + plotH * (1 - frac);
                const labelVal = (frac * maxVal).toFixed(3);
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
                      {labelVal}
                    </text>
                  </g>
                );
              })}

              <polyline
                fill="none"
                stroke="#06B6D4"
                strokeWidth="2"
                points={physicalPolyline}
              />
              <polyline
                fill="none"
                stroke="#F59E0B"
                strokeWidth="2"
                strokeDasharray="4 3"
                points={modeledPolyline}
              />

              <line
                x1={activeX}
                y1={padT}
                x2={activeX}
                y2={padT + plotH}
                stroke="#475569"
                strokeWidth="1"
                strokeDasharray="2 2"
              />
            </svg>
          </div>

          {activeSample && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-800 text-xs font-mono tabular-nums">
              <div>
                <span className="text-slate-500 block text-[10px]">CICLO INSPECCIONADO</span>
                <span className="text-slate-100">#{activeSample.computationalCycles}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">TIEMPO FÍSICO</span>
                <span className="text-slate-100">
                  {activeSample.physicalTime.toFixed(3)} s
                </span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">INTERVALO Δt</span>
                <span className="text-cyan-300">
                  {activeSample.physicalInterval.toFixed(4)} s
                </span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">PERCEPCIÓN MODELADA</span>
                <span className="text-amber-300">
                  {activeSample.modeledPerceivedInterval.toFixed(4)} s
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Telemetry Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
          <span className="text-xs uppercase tracking-wider text-slate-400 block">
            Tiempo Físico Monotónico
          </span>
          <div className="mt-1 flex items-baseline">
            <span className="text-xl font-mono tabular-nums font-semibold text-cyan-300">
              {snapshot.latest.physicalTime.toFixed(3)}
            </span>
            <span className="text-xs uppercase font-mono text-slate-400 ml-1.5">
              s
            </span>
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
          <span className="text-xs uppercase tracking-wider text-slate-400 block">
            Ciclos Computacionales
          </span>
          <div className="mt-1 text-xl font-mono tabular-nums font-semibold text-slate-100">
            {snapshot.latest.computationalCycles}
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
          <span className="text-xs uppercase tracking-wider text-slate-400 block">
            Factor de Percepción
          </span>
          <div className="mt-1 flex items-baseline">
            <span className="text-xl font-mono tabular-nums font-semibold text-amber-300">
              {snapshot.latest.perceptionFactor.toFixed(3)}
            </span>
            <span className="text-xs uppercase font-mono text-slate-400 ml-1.5">
              ×
            </span>
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
          <span className="text-xs uppercase tracking-wider text-slate-400 block">
            Intervalo Modelado
          </span>
          <div className="mt-1 flex items-baseline">
            <span className="text-xl font-mono tabular-nums font-semibold text-emerald-400">
              {snapshot.latest.modeledPerceivedInterval.toFixed(4)}
            </span>
            <span className="text-xs uppercase font-mono text-slate-400 ml-1.5">
              s
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
