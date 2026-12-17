import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ChevronDown,
  ChevronUp,
  Gauge,
  Pause,
  Pin,
  PinOff,
  Play,
  RotateCcw,
} from 'lucide-react';
import { PhotonicParams } from '../types';
import { runPhotonicPipeline } from '../engine/photonicEngine';
import {
  engineTelemetry,
  EnginePerformanceSnapshot,
} from '../engine/performanceTelemetry';

interface WorkspacePerformanceMonitorProps {
  params: PhotonicParams;
}

interface FpsTelemetryState {
  fps: number;
  frameTimeMs: number;
  avgFps: number;
  minFps: number;
  droppedFrames: number;
  fpsHistory: number[];
}

interface ChromiumMemoryInfo {
  usedJSHeapSize: number;
  jsHeapSizeLimit: number;
}

const MAX_FPS_HISTORY = 36;

function buildSparklinePoints(
  values: number[],
  width: number,
  height: number,
  minBound?: number,
  maxBound?: number
): string {
  if (values.length === 0) return '';
  if (values.length === 1) {
    const y = height / 2;
    return `0,${y.toFixed(1)} ${width},${y.toFixed(1)}`;
  }

  const rawMin = minBound !== undefined ? minBound : Math.min(...values);
  const rawMax = maxBound !== undefined ? maxBound : Math.max(...values);
  const span = Math.max(1e-6, rawMax - rawMin);

  return values
    .map((val, idx) => {
      const x = (idx / (values.length - 1)) * width;
      const clamped = Math.max(rawMin, Math.min(rawMax, val));
      const norm = (clamped - rawMin) / span;
      const y = height - 4 - norm * (height - 8);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

function getPerformanceMemoryMb(): { usedMb: number; limitMb: number } | null {
  if (typeof performance === 'undefined') return null;
  const perfWithMem = performance as Performance & {
    memory?: ChromiumMemoryInfo;
  };
  if (
    perfWithMem.memory &&
    typeof perfWithMem.memory.usedJSHeapSize === 'number' &&
    typeof perfWithMem.memory.jsHeapSizeLimit === 'number'
  ) {
    return {
      usedMb: perfWithMem.memory.usedJSHeapSize / (1024 * 1024),
      limitMb: perfWithMem.memory.jsHeapSizeLimit / (1024 * 1024),
    };
  }
  return null;
}

export const WorkspacePerformanceMonitor: React.FC<
  WorkspacePerformanceMonitorProps
> = ({ params }) => {
  const [isMonitoring, setIsMonitoring] = useState<boolean>(true);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [isPinned, setIsPinned] = useState<boolean>(false);

  const [fpsState, setFpsState] = useState<FpsTelemetryState>({
    fps: 0,
    frameTimeMs: 0,
    avgFps: 0,
    minFps: 0,
    droppedFrames: 0,
    fpsHistory: [],
  });

  const [engineSnap, setEngineSnap] = useState<EnginePerformanceSnapshot>(() =>
    engineTelemetry.getSnapshot()
  );

  const [heapMb, setHeapMb] = useState<{ usedMb: number; limitMb: number } | null>(
    () => getPerformanceMemoryMb()
  );

  // Subscribe to real Photonic Engine pipeline telemetry
  useEffect(() => {
    setEngineSnap(engineTelemetry.getSnapshot());
    return engineTelemetry.subscribe(() => {
      setEngineSnap(engineTelemetry.getSnapshot());
    });
  }, []);

  // Measure real browser render FPS & frame delta using requestAnimationFrame
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isMonitoring) {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }

    let windowStart = performance.now();
    let prevFrame = windowStart;
    let framesInWindow = 0;
    let droppedInSession = 0;
    let totalWindows = 0;
    let sumWindowFps = 0;
    let minWindowFps = Infinity;

    const tick = (now: number) => {
      const frameDelta = now - prevFrame;
      prevFrame = now;
      framesInWindow += 1;

      // Count frames exceeding 33.4ms (<30 FPS threshold) after warm-up
      if (frameDelta > 33.4 && totalWindows > 0) {
        droppedInSession += 1;
      }

      const elapsed = now - windowStart;
      if (elapsed >= 350) {
        const instantFps = Math.round((framesInWindow * 1000) / elapsed);
        const avgFrameMs = elapsed / framesInWindow;

        totalWindows += 1;
        sumWindowFps += instantFps;
        if (instantFps < minWindowFps) {
          minWindowFps = instantFps;
        }

        setFpsState((prev) => {
          const nextHistory = [...prev.fpsHistory, instantFps].slice(
            -MAX_FPS_HISTORY
          );
          return {
            fps: instantFps,
            frameTimeMs: avgFrameMs,
            avgFps: Math.round(sumWindowFps / totalWindows),
            minFps: minWindowFps === Infinity ? instantFps : minWindowFps,
            droppedFrames: droppedInSession,
            fpsHistory: nextHistory,
          };
        });

        setHeapMb(getPerformanceMemoryMb());
        framesInWindow = 0;
        windowStart = now;
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [isMonitoring]);

  const handleBenchmarkPass = () => {
    runPhotonicPipeline(params);
    setEngineSnap(engineTelemetry.getSnapshot());
    setHeapMb(getPerformanceMemoryMb());
  };

  const handleResetMetrics = () => {
    engineTelemetry.reset();
    setEngineSnap(engineTelemetry.getSnapshot());
    setFpsState({
      fps: 0,
      frameTimeMs: 0,
      avgFps: 0,
      minFps: 0,
      droppedFrames: 0,
      fpsHistory: [],
    });
  };

  // Determine explicit text + color state (never hue-only)
  const renderStatus = useMemo(() => {
    if (!isMonitoring) {
      return { glyph: '○', label: 'Pausado', toneClass: 'text-slate-400' };
    }
    if (fpsState.fps === 0) {
      return { glyph: '●', label: 'Midiento', toneClass: 'text-cyan-400' };
    }
    if (fpsState.fps >= 50 && engineSnap.lastLatencyMs < 120) {
      return { glyph: '●', label: 'Nominal', toneClass: 'text-emerald-400' };
    }
    if (fpsState.fps >= 30 && engineSnap.lastLatencyMs < 250) {
      return { glyph: '▲', label: 'Carga media', toneClass: 'text-amber-400' };
    }
    return { glyph: '✖', label: 'Carga alta', toneClass: 'text-rose-400' };
  }, [isMonitoring, fpsState.fps, engineSnap.lastLatencyMs]);

  const fpsPoints = useMemo(
    () => buildSparklinePoints(fpsState.fpsHistory, 180, 40, 0, 120),
    [fpsState.fpsHistory]
  );

  const latencyMax = useMemo(() => {
    if (engineSnap.latencyHistory.length === 0) return 50;
    return Math.max(10, Math.ceil(Math.max(...engineSnap.latencyHistory) * 1.15));
  }, [engineSnap.latencyHistory]);

  const latencyPoints = useMemo(
    () => buildSparklinePoints(engineSnap.latencyHistory, 180, 40, 0, latencyMax),
    [engineSnap.latencyHistory, latencyMax]
  );

  return (
    <div
      className={
        isPinned
          ? 'fixed top-20 right-4 md:right-6 z-30 max-w-[calc(100vw-2rem)]'
          : 'w-full flex justify-end'
      }
    >
      <aside
        aria-label="Monitor de rendimiento y latencia del motor en tiempo real"
        className={`bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100 transition-colors ${
          isPinned ? 'shadow-2xl shadow-slate-950/90' : ''
        } ${isExpanded ? 'w-full lg:w-[540px]' : 'w-full md:w-auto'}`}
      >
        {/* Top Compact Telemetry Strip */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            {/* Monitor Identifier & State */}
            <div className="flex flex-col gap-0.5 pr-1">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-200 whitespace-nowrap">
                <Activity className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span>Rendimiento del Motor</span>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400 whitespace-nowrap">
                <span className={`font-mono font-medium ${renderStatus.toneClass}`}>
                  {renderStatus.glyph} {renderStatus.label === 'Midiento' ? 'Midiendo' : renderStatus.label}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  #{engineSnap.executionCount} pasos
                </span>
              </div>
            </div>

            <div className="hidden sm:block w-px h-8 bg-slate-800" aria-hidden="true" />

            {/* Real-time FPS Readout */}
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-wider text-slate-400">
                Frecuencia Render
              </span>
              <div className="flex items-baseline">
                <span className="text-lg font-mono font-semibold tabular-nums text-slate-100 leading-tight">
                  {fpsState.fps > 0 ? fpsState.fps : '--'}
                </span>
                <span className="text-[11px] uppercase font-mono text-slate-400 ml-1">
                  FPS
                </span>
                <span className="text-[11px] font-mono tabular-nums text-slate-400 ml-2">
                  ({fpsState.frameTimeMs > 0 ? `${fpsState.frameTimeMs.toFixed(1)} ms` : '-- ms'})
                </span>
              </div>
            </div>

            <div className="hidden sm:block w-px h-8 bg-slate-800" aria-hidden="true" />

            {/* Real Engine Latency Readout */}
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-wider text-slate-400">
                Latencia Cómputo
              </span>
              <div className="flex items-baseline">
                <span className="text-lg font-mono font-semibold tabular-nums text-cyan-400 leading-tight">
                  {engineSnap.executionCount > 0
                    ? engineSnap.lastLatencyMs.toFixed(2)
                    : '--'}
                </span>
                <span className="text-[11px] uppercase font-mono text-slate-400 ml-1">
                  ms
                </span>
                <span className="text-[11px] font-mono tabular-nums text-slate-400 ml-2">
                  {engineSnap.executionCount > 0
                    ? `· ${Math.round(engineSnap.lastThroughputKps)} kS/s`
                    : ''}
                </span>
              </div>
            </div>
          </div>

          {/* Interactive Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleBenchmarkPass}
              title="Ejecutar medición real del pipeline fotónico"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Gauge className="w-3.5 h-3.5" />
              <span>Medir</span>
            </button>

            <button
              type="button"
              onClick={() => setIsMonitoring((prev) => !prev)}
              title={isMonitoring ? 'Pausar muestreo FPS' : 'Reanudar muestreo FPS'}
              aria-label={isMonitoring ? 'Pausar muestreo FPS' : 'Reanudar muestreo FPS'}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors cursor-pointer shrink-0"
            >
              {isMonitoring ? (
                <Pause className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <Play className="w-3.5 h-3.5 text-emerald-400" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsPinned((prev) => !prev)}
              title={
                isPinned
                  ? 'Desfijar de la vista flotante'
                  : 'Fijar en la esquina superior derecha al desplazarse'
              }
              aria-label={
                isPinned
                  ? 'Desfijar monitor de rendimiento'
                  : 'Fijar monitor de rendimiento'
              }
              className={`p-1.5 rounded-lg border transition-colors cursor-pointer shrink-0 ${
                isPinned
                  ? 'bg-cyan-950 border-cyan-700 text-cyan-300'
                  : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-300'
              }`}
            >
              {isPinned ? (
                <PinOff className="w-3.5 h-3.5" />
              ) : (
                <Pin className="w-3.5 h-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsExpanded((prev) => !prev)}
              aria-expanded={isExpanded}
              title={isExpanded ? 'Ocultar trazas y estadísticas' : 'Ver trazas y estadísticas'}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>{isExpanded ? 'Compactar' : 'Detalles'}</span>
              {isExpanded ? (
                <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              )}
            </button>
          </div>
        </div>

        {/* Expanded Real-Time Telemetry Drawer */}
        {isExpanded && (
          <div className="border-t border-slate-800 mt-3 pt-3 flex flex-col gap-3">
            {/* Dual Sparkline Traces */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* FPS Sparkline */}
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Historial FPS (0–120)</span>
                  <span className="font-mono tabular-nums text-slate-300">
                    Prom {fpsState.avgFps || '--'} · Mín {fpsState.minFps || '--'}
                  </span>
                </div>
                <div className="bg-slate-950 border border-slate-800 rounded-lg px-2 py-1.5">
                  <svg
                    viewBox="0 0 180 40"
                    className="w-full h-10 overflow-visible"
                    role="img"
                    aria-label="Gráfica temporal de FPS de renderizado"
                  >
                    <line
                      x1="0"
                      y1="20"
                      x2="180"
                      y2="20"
                      stroke="#1e293b"
                      strokeDasharray="3 3"
                      strokeWidth="1"
                    />
                    {fpsPoints && (
                      <polyline
                        fill="none"
                        stroke="#34d399"
                        strokeWidth="1.75"
                        strokeLinejoin="round"
                        strokeLinecap="round"
                        points={fpsPoints}
                      />
                    )}
                  </svg>
                </div>
              </div>

              {/* Engine Computation Latency Sparkline */}
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Latencia Pipeline (ms)</span>
                  <span className="font-mono tabular-nums text-slate-300">
                    P95 {engineSnap.p95LatencyMs.toFixed(2)} ms · Máx{' '}
                    {engineSnap.maxLatencyMs.toFixed(2)} ms
                  </span>
                </div>
                <div className="bg-slate-950 border border-slate-800 rounded-lg px-2 py-1.5">
                  <svg
                    viewBox="0 0 180 40"
                    className="w-full h-10 overflow-visible"
                    role="img"
                    aria-label="Gráfica temporal de latencia del motor fotónico"
                  >
                    <line
                      x1="0"
                      y1="20"
                      x2="180"
                      y2="20"
                      stroke="#1e293b"
                      strokeDasharray="3 3"
                      strokeWidth="1"
                    />
                    {latencyPoints && (
                      <polyline
                        fill="none"
                        stroke="#22d3ee"
                        strokeWidth="1.75"
                        strokeLinejoin="round"
                        strokeLinecap="round"
                        points={latencyPoints}
                      />
                    )}
                  </svg>
                </div>
              </div>
            </div>

            {/* Precision Metrics Summary + Reset */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-2.5 text-[11px] text-slate-400">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono tabular-nums">
                <span>
                  Prom:{' '}
                  <strong className="text-slate-200 font-medium">
                    {engineSnap.avgLatencyMs.toFixed(2)} ms
                  </strong>
                </span>
                <span>
                  Mín:{' '}
                  <strong className="text-slate-200 font-medium">
                    {engineSnap.minLatencyMs.toFixed(2)} ms
                  </strong>
                </span>
                <span>
                  Buffer:{' '}
                  <strong className="text-slate-200 font-medium">
                    {engineSnap.lastNumSamples.toLocaleString('es-ES')} muestras
                  </strong>
                </span>
                <span>
                  Caídas &lt;30 FPS:{' '}
                  <strong className="text-slate-200 font-medium">
                    {fpsState.droppedFrames}
                  </strong>
                </span>
                {heapMb && (
                  <span>
                    JS Heap:{' '}
                    <strong className="text-slate-200 font-medium">
                      {heapMb.usedMb.toFixed(1)} / {heapMb.limitMb.toFixed(0)} MB
                    </strong>
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={handleResetMetrics}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reiniciar métricas</span>
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
