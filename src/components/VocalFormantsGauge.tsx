import React, { useState, useEffect, useRef } from 'react';
import { ProcessedSignal, PhotonicParams } from '../types';
import { Activity, Volume2, Sparkles, Sliders, Play, Square, Radio } from 'lucide-react';
import { globalAudioSynth } from '../engine/audioSynth';

interface VocalFormantsGaugeProps {
  signal: ProcessedSignal;
  params?: PhotonicParams;
}

export const VocalFormantsGauge: React.FC<VocalFormantsGaugeProps> = ({ signal, params }) => {
  const [selectedVoice, setSelectedVoice] = useState<'masculina' | 'femenina'>('masculina');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playProgress, setPlayProgress] = useState<number>(0);
  const animFrameRef = useRef<number | null>(null);
  const playStartTimeRef = useRef<number>(0);
  const playDurationRef = useRef<number>(4.0);

  // Formants definition from backend (700Hz, 1200Hz, 2500Hz)
  const FORMANT_SPECS = [
    {
      id: 'F1',
      name: 'Primer Formante (F1)',
      freq: 700,
      nominalAmp: 1.0,
      vowelRole: 'Apertura vocal / Boca (700 Hz)',
      color: '#38bdf8', // sky-400
      glowColor: 'rgba(56, 189, 248, 0.4)',
      bgLight: 'bg-sky-950/60',
      borderClass: 'border-sky-500/40',
      textClass: 'text-sky-300',
    },
    {
      id: 'F2',
      name: 'Segundo Formante (F2)',
      freq: 1200,
      nominalAmp: 0.45,
      vowelRole: 'Resonancia lingual / Faringe (1200 Hz)',
      color: '#c084fc', // purple-400
      glowColor: 'rgba(192, 132, 252, 0.4)',
      bgLight: 'bg-purple-950/60',
      borderClass: 'border-purple-500/40',
      textClass: 'text-purple-300',
    },
    {
      id: 'F3',
      name: 'Tercer Formante (F3)',
      freq: 2500,
      nominalAmp: 0.20,
      vowelRole: 'Timbre & Brillo vocal (2500 Hz)',
      color: '#f43f5e', // rose-500
      glowColor: 'rgba(244, 63, 94, 0.4)',
      bgLight: 'bg-rose-950/60',
      borderClass: 'border-rose-500/40',
      textClass: 'text-rose-300',
    },
  ];

  const voiceData = signal.periodicSystem25?.voiceMatrices40x40;
  const fParam = signal.periodicSystem25?.fRatio ?? (64 / 169); // ~0.378698

  // Active matrix selection: masculine vs feminine 40x40 matrix
  const activeMatrix: number[][] | undefined =
    selectedVoice === 'masculina'
      ? voiceData?.matrixMasculina ?? signal.matrix40x40
      : voiceData?.matrixFemenina ?? signal.matrix40x40;

  const activeSequence: Float32Array | undefined =
    selectedVoice === 'masculina'
      ? voiceData?.seqMasculina
      : voiceData?.seqFemenina;

  const fundamentalF0 =
    selectedVoice === 'masculina'
      ? voiceData?.f0Masculino ?? 125.0
      : voiceData?.f0Femenino ?? 220.0;

  const voiceBrillo =
    selectedVoice === 'masculina'
      ? voiceData?.brilloMasculino ?? 0.75
      : voiceData?.brilloFemenino ?? 0.55;

  // Compute 40x40 Matrix Global Metrics
  let matrixSum = 0;
  let matrixMax = -Infinity;
  let matrixMin = Infinity;
  let nodeCount = 0;

  if (activeMatrix && activeMatrix.length > 0) {
    for (let r = 0; r < activeMatrix.length; r++) {
      const row = activeMatrix[r];
      for (let c = 0; c < row.length; c++) {
        const val = row[c];
        matrixSum += val;
        if (val > matrixMax) matrixMax = val;
        if (val < matrixMin) matrixMin = val;
        nodeCount++;
      }
    }
  }

  const matrixMean = nodeCount > 0 ? matrixSum / nodeCount : 0.5;
  const matrixDynamicRange = matrixMax > matrixMin ? matrixMax - matrixMin : 1.0;

  // Real-time instantaneous matrix control value along the palindromic 1600-node sequence
  let instantControlVal = matrixMean;
  let instantNodeIdx = 0;

  if (activeSequence && activeSequence.length > 0) {
    const seqLen = activeSequence.length;
    // Map current progress or continuous time to sequence
    const normalizedPos = isPlaying ? playProgress : 0.5; // at rest, sample mid-point (node 800)
    const floatIdx = normalizedPos * (seqLen - 1);
    instantNodeIdx = Math.round(floatIdx);
    const idx0 = Math.floor(floatIdx);
    const idx1 = Math.min(seqLen - 1, idx0 + 1);
    const frac = floatIdx - idx0;
    instantControlVal = activeSequence[idx0] * (1 - frac) + activeSequence[idx1] * frac;
  }

  // Parameter F modulation scaling: (fParam / 0.3787)
  const fCouplingFactor = fParam / 0.378698224852071;

  // Real-time instantaneous F0: f0 * (0.92 + 0.16 * control * (1.0 + (fParam - 0.3787)))
  const instantF0Mod = fundamentalF0 * (0.92 + 0.16 * instantControlVal * (1.0 + (fParam - 0.378698)));

  // Compute gauge metrics for each formant
  const formantMetrics = FORMANT_SPECS.map((spec) => {
    // Formula in backend: sampleVoz += 0.04 * f.amp * formateWave * control * (fParamRatio / 0.3787)
    // Instantaneous activation relative to the 40x40 matrix control:
    const baseActivation = spec.nominalAmp * instantControlVal * fCouplingFactor;
    // Normalized intensity percentage (0 to 100%)
    const intensityPct = Math.min(100, Math.max(0, (baseActivation / 1.0) * 100));
    // Dynamic dB level relative to nominal amplitude
    const dbLevel = 20 * Math.log10(Math.max(1e-4, baseActivation));
    // Physical bandwidth estimate
    const bandwidthHz = Math.round(spec.freq * 0.08 * (1.0 + (1.0 - voiceBrillo) * 0.5));

    return {
      ...spec,
      baseActivation,
      intensityPct,
      dbLevel,
      bandwidthHz,
    };
  });

  // Total vocal tract resonance index
  const totalFormantPower = formantMetrics.reduce((acc, m) => acc + m.baseActivation, 0);
  const resonanceScorePct = Math.min(100, (totalFormantPower / (1.0 + 0.45 + 0.20)) * 100);

  // Animation frame loop for playback progress tracking
  useEffect(() => {
    if (!isPlaying) {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
      return;
    }

    const duration = voiceData?.durationSec ?? 4.0;
    playDurationRef.current = duration;
    playStartTimeRef.current = performance.now();

    const tick = () => {
      const elapsedSec = (performance.now() - playStartTimeRef.current) / 1000;
      const progress = Math.min(1.0, elapsedSec / duration);
      setPlayProgress(progress);

      if (progress < 1.0) {
        animFrameRef.current = requestAnimationFrame(tick);
      } else {
        setIsPlaying(false);
        setPlayProgress(0);
      }
    };

    animFrameRef.current = requestAnimationFrame(tick);

    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
    };
  }, [isPlaying, voiceData?.durationSec]);

  const handleTogglePlay = () => {
    if (isPlaying) {
      globalAudioSynth.stop();
      setIsPlaying(false);
      setPlayProgress(0);
    } else {
      const audioBuf =
        selectedVoice === 'masculina'
          ? voiceData?.audioMasculino
          : voiceData?.audioFemenino;
      if (!audioBuf) return;

      setIsPlaying(true);
      setPlayProgress(0);
      globalAudioSynth.playBuffer(audioBuf, 44100, 0.75, false, () => {
        setIsPlaying(false);
        setPlayProgress(0);
      });
    }
  };

  return (
    <div
      id="vocal-formants-gauge-panel"
      className="bg-slate-900/90 backdrop-blur-sm border border-slate-800 rounded-xl p-4 shadow-xl flex flex-col gap-4"
    >
      {/* Header with Title and Mode Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-sky-950/80 border border-sky-600/40 text-sky-400 shadow-[0_0_12px_rgba(56,189,248,0.2)]">
            <Activity className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider flex items-center gap-2">
              <span>Vocal Formants Real-Time Gauge</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-700/60 font-mono">
                700 / 1200 / 2500 Hz
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              Mapeo de activación armónica relativa a la matriz 40×40 y acoplamiento con F = 64/169
            </p>
          </div>
        </div>

        {/* Voice Selector & Playback Trigger */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs font-mono">
            <button
              type="button"
              onClick={() => {
                if (isPlaying) {
                  globalAudioSynth.stop();
                  setIsPlaying(false);
                }
                setSelectedVoice('masculina');
              }}
              className={`px-2.5 py-1 rounded-md font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                selectedVoice === 'masculina'
                  ? 'bg-blue-950 text-blue-300 border border-blue-600 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Volume2 className="w-3.5 h-3.5 text-blue-400" />
              <span>Voz Masc (125 Hz)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (isPlaying) {
                  globalAudioSynth.stop();
                  setIsPlaying(false);
                }
                setSelectedVoice('femenina');
              }}
              className={`px-2.5 py-1 rounded-md font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                selectedVoice === 'femenina'
                  ? 'bg-pink-950 text-pink-300 border border-pink-600 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Volume2 className="w-3.5 h-3.5 text-pink-400" />
              <span>Voz Fem (220 Hz)</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleTogglePlay}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
              isPlaying
                ? 'bg-rose-600 text-white border-rose-400 shadow-lg shadow-rose-900/40 animate-pulse'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500 shadow-sm'
            }`}
          >
            {isPlaying ? <Square className="w-3.5 h-3.5 fill-white" /> : <Play className="w-3.5 h-3.5 fill-white" />}
            <span>{isPlaying ? 'Detener' : 'Audición'}</span>
          </button>
        </div>
      </div>

      {/* Playback Sequence Timeline Indicator */}
      <div className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800/80 flex flex-col gap-1.5 font-mono text-xs">
        <div className="flex items-center justify-between text-slate-400 text-[11px]">
          <div className="flex items-center gap-2">
            <Sparkles className="w-3 h-3 text-cyan-400" />
            <span>
              Nodo Activo de la Matriz 40×40:{' '}
              <strong className="text-cyan-300 font-bold">#{instantNodeIdx + 1} / 1600</strong>
            </span>
          </div>
          <div>
            Control Instantáneo:{' '}
            <strong className="text-emerald-400">{instantControlVal.toFixed(4)}</strong>
          </div>
          <div>
            F0 Modulada:{' '}
            <strong className="text-purple-300">{instantF0Mod.toFixed(1)} Hz</strong>
          </div>
        </div>

        {/* Timeline Bar with Palindromic Markers */}
        <div className="relative w-full h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
          <div
            className="absolute top-0 left-0 h-full bg-gradient-to-r from-sky-500 via-purple-500 to-rose-500 transition-all duration-75"
            style={{ width: `${(isPlaying ? playProgress : 0.5) * 100}%` }}
          />
          {/* Palindrome Center Marker (Nodal Symmetry D) */}
          <div
            className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-amber-400/80"
            title="Centro de Simetría Palindrómica (Nodo 800)"
          />
        </div>
        <div className="flex justify-between text-[9px] text-slate-500 font-mono">
          <span>A (Inicio 0s)</span>
          <span>B</span>
          <span className="text-amber-400">C ↔ D (Vértice Simétrico)</span>
          <span>C</span>
          <span>A (Cierre)</span>
        </div>
      </div>

      {/* 3 Main Formant Gauges Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {formantMetrics.map((formant) => (
          <div
            key={formant.id}
            id={`formant-gauge-card-${formant.id.toLowerCase()}`}
            className={`p-3.5 rounded-xl border ${formant.borderClass} ${formant.bgLight} flex flex-col gap-3 relative overflow-hidden transition-all duration-200 hover:border-slate-700 shadow-md`}
          >
            {/* Top Info */}
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  {formant.id} • {formant.freq} Hz
                </span>
                <span className={`text-xs font-bold ${formant.textClass}`}>
                  {formant.name}
                </span>
              </div>
              <div className="text-right">
                <span
                  className="text-base font-mono font-extrabold"
                  style={{ color: formant.color }}
                >
                  {formant.intensityPct.toFixed(1)}%
                </span>
                <span className="text-[10px] text-slate-500 block font-mono">
                  {formant.dbLevel.toFixed(1)} dB
                </span>
              </div>
            </div>

            {/* Gauge Radial / Bar Meter */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>Activación Resonante</span>
                <span>Amp Nominal: {formant.nominalAmp.toFixed(2)}</span>
              </div>

              {/* Progress Bar Gauge with Visual Intensity Glow */}
              <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden p-0.5 border border-slate-800">
                <div
                  className="h-full rounded-full transition-all duration-100"
                  style={{
                    width: `${formant.intensityPct}%`,
                    backgroundColor: formant.color,
                    boxShadow: `0 0 10px ${formant.glowColor}`,
                  }}
                />
              </div>
            </div>

            {/* Vocal Role & Acoustic Parameters */}
            <div className="bg-slate-950/80 p-2 rounded-lg border border-slate-800/80 text-[10px] flex flex-col gap-1">
              <div className="text-slate-300 flex items-center justify-between">
                <span>Función Vocal:</span>
                <span className="font-medium text-slate-200">{formant.vowelRole}</span>
              </div>
              <div className="text-slate-400 flex items-center justify-between font-mono">
                <span>Ancho de Banda:</span>
                <span className="text-slate-300">~{formant.bandwidthHz} Hz</span>
              </div>
              <div className="text-slate-400 flex items-center justify-between font-mono">
                <span>Magnitud Instantánea:</span>
                <span className="text-cyan-400">{formant.baseActivation.toFixed(4)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Summary Footer: Coupling to Parameter F and 40x40 Matrix Metrics */}
      <div className="bg-slate-950/80 border border-slate-800/80 rounded-lg p-3 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
        <div className="flex flex-col">
          <span className="text-[10px] text-slate-500 uppercase">Resonancia Tracto Vocal</span>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="text-sm font-bold text-cyan-300">{resonanceScorePct.toFixed(1)}%</span>
            <span className="text-[10px] text-slate-400">Total Σ</span>
          </div>
        </div>

        <div className="flex flex-col">
          <span className="text-[10px] text-slate-500 uppercase">Parámetro F Acoplado</span>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="text-sm font-bold text-fuchsia-300">{fParam.toFixed(6)}</span>
            <span className="text-[10px] text-slate-400">(64/169)</span>
          </div>
        </div>

        <div className="flex flex-col">
          <span className="text-[10px] text-slate-500 uppercase">Matriz 40×40 Media</span>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="text-sm font-bold text-emerald-300">{matrixMean.toFixed(4)}</span>
            <span className="text-[10px] text-slate-400">N=1600</span>
          </div>
        </div>

        <div className="flex flex-col">
          <span className="text-[10px] text-slate-500 uppercase">Brillo Armónico</span>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="text-sm font-bold text-amber-300">{voiceBrillo.toFixed(2)}</span>
            <span className="text-[10px] text-slate-400">12 Armónicos</span>
          </div>
        </div>
      </div>
    </div>
  );
};
