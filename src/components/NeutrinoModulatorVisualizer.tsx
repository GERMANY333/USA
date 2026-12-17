import React, { useState, useEffect, useRef } from 'react';
import { PhotonicParams } from '../types';
import { Orbit, Activity, Radio, Sparkles, Sliders, Shield, Info, RefreshCw, Zap, Cpu } from 'lucide-react';

interface NeutrinoModulatorVisualizerProps {
  params: PhotonicParams;
  onUpdateParams?: (newParams: Partial<PhotonicParams>) => void;
}

export interface NeutrinoFlavorData {
  key: 'nu_e' | 'nu_mu' | 'nu_tau';
  name: string;
  description: string;
  phaseRad: number;
  phaseDeg: number;
  color: string;
  harmonyMultiplier: number;
}

export const NEUTRINO_FLAVORS: NeutrinoFlavorData[] = [
  {
    key: 'nu_e',
    name: 'Neutrino Electrónico (νe)',
    description: 'Fase inicial 0.0 rad. Modulación de baja energía en onda cuadrada 1.',
    phaseRad: 0.0,
    phaseDeg: 0,
    color: '#00e5ff',
    harmonyMultiplier: 1.0,
  },
  {
    key: 'nu_mu',
    name: 'Neutrino Muónico (νμ)',
    description: 'Fase 2π/3 (~2.094 rad / 120°). Modulación en onda cuadrada 2.',
    phaseRad: (2 * Math.PI) / 3,
    phaseDeg: 120,
    color: '#10b981',
    harmonyMultiplier: 2.0,
  },
  {
    key: 'nu_tau',
    name: 'Neutrino Tauónico (ντ)',
    description: 'Fase 4π/3 (~4.188 rad / 240°). Modulación en armónica cuadrática 3.',
    phaseRad: (4 * Math.PI) / 3,
    phaseDeg: 240,
    color: '#ec4899',
    harmonyMultiplier: 3.0,
  },
];

export const NeutrinoModulatorVisualizer: React.FC<NeutrinoModulatorVisualizerProps> = ({
  params,
  onUpdateParams,
}) => {
  const [bufferSize, setBufferSize] = useState<1024 | 4096 | 16384 | 65536>(
    params.neutrinoBufferSize ?? 4096
  );
  const [activeFlavor, setActiveFlavor] = useState<'all' | 'nu_e' | 'nu_mu' | 'nu_tau'>(
    params.neutrinoActiveFlavor ?? 'all'
  );

  const [seq1, setSeq1] = useState<number[]>(params.neutrinoSeq1 ?? [1, 2, 3, 4, 5]);
  const [seq2, setSeq2] = useState<number[]>(
    params.neutrinoSeq2 ?? [1, 2, 2, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 5]
  );
  const [fractalLevel, setFractalLevel] = useState<number>(params.neutrinoFractalLevel ?? 4);
  const [useK3Matrix, setUseK3Matrix] = useState<boolean>(params.neutrinoK3MatrixEnabled ?? true);
  const [unifiedMode, setUnifiedMode] = useState<boolean>(params.neutrinoUnifiedOutputMode ?? true);

  const [selectedFlavorInfo, setSelectedFlavorInfo] = useState<NeutrinoFlavorData>(NEUTRINO_FLAVORS[0]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Sierpinski Fractal Projection Envelope function
  const computeFractalEnvelope = (t: number, level: number): number => {
    let env = 1.0;
    for (let n = 1; n <= level; n++) {
      env += (1 / Math.pow(2, n)) * Math.cos(2 * Math.PI * Math.pow(3, n) * t);
    }
    return env;
  };

  // Helper to expand numerical sequence over buffer size
  const expandSequence = (sequence: number[], numSamples: number): Float32Array => {
    const result = new Float32Array(numSamples);
    const len = sequence.length;
    for (let i = 0; i < numSamples; i++) {
      result[i] = sequence[i % len];
    }
    return result;
  };

  // Helper square wave generator: sign(sin(2*PI*freqPattern*t))
  const generateSquareWave = (pattern: Float32Array, numSamples: number): Float32Array => {
    const squareWave = new Float32Array(numSamples);
    for (let i = 0; i < numSamples; i++) {
      const t = i / numSamples;
      const freq = pattern[i];
      const val = Math.sin(2 * Math.PI * freq * t);
      squareWave[i] = val >= 0 ? 1.0 : -1.0;
    }
    return squareWave;
  };

  const handleBufferSizeToggle = (size: 1024 | 4096 | 16384 | 65536) => {
    setBufferSize(size);
    if (onUpdateParams) {
      onUpdateParams({ neutrinoBufferSize: size });
    }
  };

  const handleFlavorToggle = (flavor: 'all' | 'nu_e' | 'nu_mu' | 'nu_tau') => {
    setActiveFlavor(flavor);
    if (flavor !== 'all') {
      const found = NEUTRINO_FLAVORS.find((f) => f.key === flavor);
      if (found) setSelectedFlavorInfo(found);
    }
    if (onUpdateParams) {
      onUpdateParams({ neutrinoActiveFlavor: flavor });
    }
  };

  // Sync / Inject Neutrino Gravitational Frequencies to SDR Main Engine
  const handleInjectToSdrEngine = () => {
    if (onUpdateParams) {
      onUpdateParams({
        freqA: 528.0,
        freqB: 528.0 * (seq1[0] / seq1[1]),
        waveTypeA: 'square',
        waveTypeB: 'square',
        neutrinoBufferSize: bufferSize,
        neutrinoActiveFlavor: activeFlavor,
      });
    }
  };

  // Real-time Waveform Canvas Renderer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let timeStep = 0;

    const render = () => {
      timeStep += 0.02;
      const w = canvas.width;
      const h = canvas.height;

      ctx.clearRect(0, 0, w, h);

      // Background grid
      ctx.strokeStyle = 'rgba(30, 41, 59, 0.4)';
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += 30) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // 3 Sub-plot channels layout
      const channelH = h / 3;

      const pat1 = expandSequence(seq1, bufferSize);
      const pat2 = expandSequence(seq2, bufferSize);
      const pat3 = new Float32Array(bufferSize);
      for (let i = 0; i < bufferSize; i++) {
        pat3[i] = pat1[i] + pat2[i];
      }

      const wave1 = generateSquareWave(pat1, bufferSize);
      const wave2 = generateSquareWave(pat2, bufferSize);
      const wave3 = generateSquareWave(pat3, bufferSize);

      const rawWaves = [wave1, wave2, wave3];
      const waves = [new Float32Array(bufferSize), new Float32Array(bufferSize), new Float32Array(bufferSize)];

      if (useK3Matrix) {
        // K3 matrix cross-coupling: [0, 1, 1; 1, 0, 1; 1, 1, 0] * rawWaves
        for (let i = 0; i < bufferSize; i++) {
          waves[0][i] = rawWaves[1][i] + rawWaves[2][i];
          waves[1][i] = rawWaves[0][i] + rawWaves[2][i];
          waves[2][i] = rawWaves[0][i] + rawWaves[1][i];
        }
      } else {
        for (let idx = 0; idx < 3; idx++) {
          waves[idx].set(rawWaves[idx]);
        }
      }

      if (unifiedMode) {
        // --- MODALIDAD UNIFICADA COLAPSO 3-EN-1 ---
        const yZero = h / 2;
        const amplitudeMax = h * 0.42;

        const unifiedSignal = new Float32Array(bufferSize);
        let maxAbs = 1e-6;

        for (let i = 0; i < bufferSize; i++) {
          const t = i / bufferSize;
          const modFractal = computeFractalEnvelope(t, fractalLevel);
          let sumVal = 0;
          NEUTRINO_FLAVORS.forEach((flavor, idx) => {
            const varSabor = Math.sin(2 * Math.PI * (idx + 1) * t + flavor.phaseRad + timeStep) * modFractal;
            sumVal += waves[idx][i] * varSabor;
          });
          unifiedSignal[i] = sumVal;
          if (Math.abs(sumVal) > maxAbs) maxAbs = Math.abs(sumVal);
        }

        // Normalize
        for (let i = 0; i < bufferSize; i++) {
          unifiedSignal[i] /= maxAbs;
        }

        // Zero Line
        ctx.strokeStyle = 'rgba(16, 185, 129, 0.3)';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(0, yZero);
        ctx.lineTo(w, yZero);
        ctx.stroke();
        ctx.setLineDash([]);

        // Label
        ctx.font = 'bold 11px Inter, monospace';
        ctx.fillStyle = '#10b981';
        ctx.fillText(
          `SEÑAL UNIFICADA FRACTAL K3 | Colapso 3 en 1 | Sierpinski Nivel ${fractalLevel}`,
          12,
          20
        );

        // Draw Unified Waveform
        const grad = ctx.createLinearGradient(0, 0, w, 0);
        grad.addColorStop(0, '#00e5ff');
        grad.addColorStop(0.5, '#10b981');
        grad.addColorStop(1, '#ec4899');

        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.5;
        ctx.shadowColor = '#10b981';
        ctx.shadowBlur = 10;
        ctx.beginPath();

        const step = Math.max(1, Math.floor(bufferSize / w));
        for (let i = 0; i < bufferSize; i += step) {
          const val = unifiedSignal[i];
          const px = (i / bufferSize) * w;
          const py = yZero - val * amplitudeMax;

          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Animated Quantum Neutrino Pulse along Unified Signal
        const pIdx = Math.floor((timeStep * 120) % bufferSize);
        const pxPulse = (pIdx / bufferSize) * w;
        const pyPulse = yZero - unifiedSignal[pIdx] * amplitudeMax;

        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = '#00e5ff';
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(pxPulse, pyPulse, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

      } else {
        // --- MODALIDAD SUB-PLOTS INDIVIDUALES (3 CANALES) ---
        const channelH = h / 3;

        NEUTRINO_FLAVORS.forEach((flavor, idx) => {
          if (activeFlavor !== 'all' && activeFlavor !== flavor.key) return;

          const yZero = channelH * idx + channelH / 2;

          // Zero reference line
          ctx.strokeStyle = 'rgba(71, 85, 105, 0.4)';
          ctx.lineWidth = 1;
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.moveTo(0, yZero);
          ctx.lineTo(w, yZero);
          ctx.stroke();
          ctx.setLineDash([]);

          // Label
          ctx.font = 'bold 10px Inter, monospace';
          ctx.fillStyle = flavor.color;
          ctx.fillText(
            `${flavor.name} | K3: ${useK3Matrix ? 'ON' : 'OFF'} | Fase: ${flavor.phaseDeg}°`,
            12,
            channelH * idx + 16
          );

          // Draw Modulated Gravitational Waveform
          const sqWave = waves[idx];
          const amplitudeMax = channelH * 0.38;

          ctx.strokeStyle = flavor.color;
          ctx.lineWidth = 2;
          ctx.shadowColor = flavor.color;
          ctx.shadowBlur = 6;
          ctx.beginPath();

          const step = Math.max(1, Math.floor(bufferSize / w));

          for (let i = 0; i < bufferSize; i += step) {
            const t = i / bufferSize;
            const env = Math.cos(2 * Math.PI * (idx + 1) * t + flavor.phaseRad + timeStep);
            const fractalEnv = computeFractalEnvelope(t, fractalLevel);
            const val = sqWave[i] * env * fractalEnv;

            const px = (i / bufferSize) * w;
            const py = yZero - val * amplitudeMax;

            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }

          ctx.stroke();
          ctx.shadowBlur = 0;

          // Animated Neutrino Quantum Particle pulse
          const pIdx = Math.floor(((timeStep * 80 + idx * 300) % bufferSize));
          const pxPulse = (pIdx / bufferSize) * w;
          const tPulse = pIdx / bufferSize;
          const envPulse = Math.cos(2 * Math.PI * (idx + 1) * tPulse + flavor.phaseRad + timeStep);
          const pyPulse = yZero - sqWave[pIdx] * envPulse * computeFractalEnvelope(tPulse, fractalLevel) * amplitudeMax;

          ctx.fillStyle = '#ffffff';
          ctx.shadowColor = flavor.color;
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(pxPulse, pyPulse, 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        });
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => cancelAnimationFrame(animId);
  }, [bufferSize, activeFlavor, seq1, seq2]);

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 md:p-6 backdrop-blur-md shadow-2xl flex flex-col gap-5">
      
      {/* Header Title & Buffer Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-emerald-950 border border-emerald-800 text-emerald-400">
            <Orbit className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              Modulador Gravitacional de Neutrinos (3 Sabores: νe, νμ, ντ)
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-emerald-300 border border-slate-700 font-mono">
                {bufferSize} Muestras
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Modulación de ondas cuadradas por secuencias [1..5] & piramidal [1,2,2,3,3,3,4,4,4,4,5,5,5,5,5] con escala x4.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Buffer Size Selector (Factor 4 Scale) */}
          <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg p-0.5 font-mono text-xs">
            {([1024, 4096, 16384, 65536] as const).map((sz) => (
              <button
                key={sz}
                onClick={() => handleBufferSizeToggle(sz)}
                className={`px-2 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                  bufferSize === sz
                    ? 'bg-emerald-600 text-white shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {sz >= 1000 ? `${sz / 1024}k` : sz}
              </button>
            ))}
          </div>

          <button
            onClick={handleInjectToSdrEngine}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-all shadow-md shadow-emerald-950 cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Sincronizar Onda Con Motor SDR</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Controls & Sequence Inspector + Canvas Visualizer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Telemetry & Neutrino Flavor Selector (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-4 font-mono">
          
          {/* Flavor Filter Toggle Buttons */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex flex-col gap-2">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              Seleccionar Sabor de Neutrino
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => handleFlavorToggle('all')}
                className={`px-2.5 py-1.5 rounded text-xs font-semibold transition-all cursor-pointer text-left border ${
                  activeFlavor === 'all'
                    ? 'bg-slate-800 text-white border-slate-600'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-800'
                }`}
              >
                🌐 Todos los Sabores
              </button>
              {NEUTRINO_FLAVORS.map((f) => (
                <button
                  key={f.key}
                  onClick={() => handleFlavorToggle(f.key)}
                  className={`px-2.5 py-1.5 rounded text-xs font-semibold transition-all cursor-pointer text-left border truncate ${
                    activeFlavor === f.key
                      ? 'bg-slate-800 text-white border-slate-600'
                      : 'bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-800'
                  }`}
                  style={{
                    borderColor: activeFlavor === f.key ? f.color : undefined,
                    color: activeFlavor === f.key ? f.color : undefined,
                  }}
                >
                  {f.name.split(' ')[0]} {f.name.split(' ')[1]}
                </button>
              ))}
            </div>
          </div>

          {/* Active Flavor Information Card */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-emerald-400" />
                Propiedades del Neutrino Activo
              </span>
              <span
                className="text-xs px-2 py-0.5 rounded font-bold"
                style={{ backgroundColor: `${selectedFlavorInfo.color}22`, color: selectedFlavorInfo.color }}
              >
                {selectedFlavorInfo.key.toUpperCase()}
              </span>
            </div>

            <h3 className="text-sm font-bold text-slate-100">{selectedFlavorInfo.name}</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">{selectedFlavorInfo.description}</p>

            {/* Metrics */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-slate-900 border border-slate-800 rounded p-2">
                <div className="text-slate-500 text-[10px]">Desfase Angular</div>
                <div className="font-semibold text-emerald-400">{selectedFlavorInfo.phaseDeg}° ({selectedFlavorInfo.phaseRad.toFixed(2)} rad)</div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded p-2">
                <div className="text-slate-500 text-[10px]">Multiplicador Armónico</div>
                <div className="font-semibold text-cyan-400">{selectedFlavorInfo.harmonyMultiplier}.0x</div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded p-2">
                <div className="text-slate-500 text-[10px]">Longitud de Buffer</div>
                <div className="font-semibold text-yellow-400">{bufferSize} Muestras</div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded p-2">
                <div className="text-slate-500 text-[10px]">Tipo de Generación</div>
                <div className="font-semibold text-pink-400">Fractal K3 (DSP)</div>
              </div>
            </div>
          </div>

          {/* Triángulo Fractal & Operador K3 Controls */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-3">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                Triángulo Fractal & Matriz K3
              </span>
              <span className="text-[10px] text-emerald-400 font-mono">K3² = K3</span>
            </span>

            <div className="flex flex-col gap-2.5 text-xs">
              {/* Toggle K3 Matrix & Unified Mode */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    const next = !useK3Matrix;
                    setUseK3Matrix(next);
                    if (onUpdateParams) onUpdateParams({ neutrinoK3MatrixEnabled: next });
                  }}
                  className={`px-2.5 py-2 rounded-lg font-bold border transition-all cursor-pointer flex items-center justify-between ${
                    useK3Matrix
                      ? 'bg-emerald-950/80 border-emerald-600 text-emerald-300 shadow-sm shadow-emerald-950'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span>Matriz K3</span>
                  <span className="text-[10px] font-mono opacity-80">{useK3Matrix ? 'ACTIVA' : 'OFF'}</span>
                </button>

                <button
                  onClick={() => {
                    const next = !unifiedMode;
                    setUnifiedMode(next);
                    if (onUpdateParams) onUpdateParams({ neutrinoUnifiedOutputMode: next });
                  }}
                  className={`px-2.5 py-2 rounded-lg font-bold border transition-all cursor-pointer flex items-center justify-between ${
                    unifiedMode
                      ? 'bg-cyan-950/80 border-cyan-600 text-cyan-300 shadow-sm shadow-cyan-950'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span>Colapso 3-en-1</span>
                  <span className="text-[10px] font-mono opacity-80">{unifiedMode ? 'UNIFICADO' : 'SEPARADO'}</span>
                </button>
              </div>

              {/* Fractal Depth Level Slider */}
              <div className="bg-slate-900 border border-slate-800 rounded-lg p-2.5 flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-slate-300">
                  <span className="font-semibold">Nivel Fractal (Sierpinski):</span>
                  <span className="font-mono text-emerald-400 font-bold">Nivel {fractalLevel}</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={5}
                  step={1}
                  value={fractalLevel}
                  onChange={(e) => {
                    const level = parseInt(e.target.value, 10);
                    setFractalLevel(level);
                    if (onUpdateParams) onUpdateParams({ neutrinoFractalLevel: level });
                  }}
                  className="w-full accent-emerald-500 bg-slate-800 rounded h-1.5 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                  <span>1 (Base)</span>
                  <span>3 (Medio)</span>
                  <span>5 (Alta Complejidad)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Sequence Inspector Display */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-3">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
              <span>Secuencias de Modulación DSP</span>
              <span className="text-[10px] text-emerald-400">scipy.signal.square</span>
            </span>

            <div className="space-y-2 text-xs">
              <div>
                <span className="text-cyan-400 font-bold">Secuencia 1 [1..5]:</span>
                <div className="bg-slate-900 border border-slate-800 rounded p-1.5 text-slate-300 text-[11px] overflow-x-auto whitespace-nowrap mt-1">
                  [{seq1.join(', ')}]
                </div>
              </div>

              <div>
                <span className="text-emerald-400 font-bold">Secuencia 2 (Repetitiva):</span>
                <div className="bg-slate-900 border border-slate-800 rounded p-1.5 text-slate-300 text-[11px] overflow-x-auto whitespace-nowrap mt-1">
                  [{seq2.join(', ')}]
                </div>
              </div>

              <div>
                <span className="text-pink-400 font-bold">Combinación Armónica (Seq 1 + Seq 2):</span>
                <div className="bg-slate-900 border border-slate-800 rounded p-1.5 text-slate-300 text-[11px] overflow-x-auto whitespace-nowrap mt-1">
                  [{seq1.map((v, i) => v + (seq2[i] || 0)).join(', ')}, ...]
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Right Interactive Waveform Canvas (7 cols) */}
        <div className="lg:col-span-7 bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-3">
          
          <div className="flex items-center justify-between font-mono">
            <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-emerald-400" />
              Osciloscopio de Ondas Cuadradas Moduladas por Neutrinos
            </span>
            <span className="text-[11px] text-slate-500">
              Puntos: {bufferSize} | Envolvente: Cos(2π * i * t + Phase)
            </span>
          </div>

          <canvas
            ref={canvasRef}
            width={600}
            height={360}
            className="w-full h-[360px] rounded bg-slate-950 border border-slate-900"
          />

          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 px-1">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 inline-block"></span> νe Electrónico (0°)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block"></span> νμ Muónico (120°)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-pink-500 inline-block"></span> ντ Tauónico (240°)
            </span>
          </div>

        </div>

      </div>

    </div>
  );
};
