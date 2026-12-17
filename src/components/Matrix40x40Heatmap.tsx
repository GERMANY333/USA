import React, { useRef, useEffect, useState } from 'react';
import { ProcessedSignal } from '../types';
import { SIMBOLOS_25, exportToWav } from '../engine/photonicEngine';
import { globalAudioSynth } from '../engine/audioSynth';
import { Grid, Eye, Activity, ShieldCheck, Zap, Sparkles, Sliders, Lock, Unlock, Dna, Brain, Layers, Play, Square, Volume2, Download, Radio } from 'lucide-react';

interface Matrix40x40HeatmapProps {
  signal: ProcessedSignal;
}

export const Matrix40x40Heatmap: React.FC<Matrix40x40HeatmapProps> = ({ signal }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hoverInfo, setHoverInfo] = useState<{ r: number; c: number; val: number; mirrorVal: number } | null>(null);
  const [isLocked, setIsLocked] = useState<boolean>(false);
  const [lockedMin, setLockedMin] = useState<number>(0);
  const [lockedMax, setLockedMax] = useState<number>(1.0);
  const [instantMin, setInstantMin] = useState<number>(0);
  const [instantMax, setInstantMax] = useState<number>(1.0);
  const [viewMode, setViewMode] = useState<'photonic' | 'optogenetic' | 'techno_a' | 'techno_b' | 'voice_masc' | 'voice_fem'>('photonic');
  const [playingTrack, setPlayingTrack] = useState<'a' | 'b' | null>(null);
  const [playingVoice, setPlayingVoice] = useState<'masculina' | 'femenina' | null>(null);

  const techno = signal.minimalTechnoSdr;
  const voiceData = signal.periodicSystem25?.voiceMatrices40x40;

  const matrix =
    viewMode === 'optogenetic' && signal.optogeneticMetrics?.isomerizationMatrix
      ? signal.optogeneticMetrics.isomerizationMatrix
      : viewMode === 'techno_a' && techno?.sample40x40A
      ? techno.sample40x40A
      : viewMode === 'techno_b' && techno?.sample40x40B
      ? techno.sample40x40B
      : viewMode === 'voice_masc' && voiceData?.matrixMasculina
      ? voiceData.matrixMasculina
      : viewMode === 'voice_fem' && voiceData?.matrixFemenina
      ? voiceData.matrixFemenina
      : signal.matrix40x40;

  const opto = signal.optogeneticMetrics;

  const handleTogglePlayVoice = (voice: 'masculina' | 'femenina') => {
    if (playingVoice === voice) {
      globalAudioSynth.stop();
      setPlayingVoice(null);
    } else {
      const sig = voice === 'masculina' ? voiceData?.audioMasculino : voiceData?.audioFemenino;
      if (!sig) return;
      globalAudioSynth.playBuffer(sig, 44100, 0.75, false, () => setPlayingVoice(null));
      setPlayingVoice(voice);
    }
  };

  const handleDownloadVoiceWav = (voice: 'masculina' | 'femenina') => {
    const sig = voice === 'masculina' ? voiceData?.audioMasculino : voiceData?.audioFemenino;
    if (!sig) return;
    const wavBuffer = exportToWav(sig, 44100);
    const blob = new Blob([wavBuffer], { type: 'audio/wav' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `palindromo_40x40_${voice}.wav`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleTogglePlayTechno = (track: 'a' | 'b') => {
    if (playingTrack === track) {
      globalAudioSynth.stop();
      setPlayingTrack(null);
    } else {
      const sig = track === 'a' ? techno?.signalA : techno?.signalB;
      if (!sig) return;
      globalAudioSynth.playBuffer(sig, 44100, 0.7, true, () => setPlayingTrack(null));
      setPlayingTrack(track);
    }
  };

  const handleDownloadTechnoWav = (track: 'a' | 'b') => {
    const sig = track === 'a' ? techno?.signalA : techno?.signalB;
    if (!sig) return;
    const wavBuffer = exportToWav(sig, 44100);
    const blob = new Blob([wavBuffer], { type: 'audio/wav' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `minimal_techno_sdr_signal_${track}.wav`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !matrix) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 40;
    const cellSize = canvas.width / size;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Calculate instantaneous maximum and minimum intensity from current signal matrix
    let maxV = -Infinity;
    let minV = Infinity;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const v = matrix[r]?.[c] ?? 0;
        if (v > maxV) maxV = v;
        if (v < minV) minV = v;
      }
    }
    if (minV === Infinity) minV = 0;
    if (maxV === -Infinity) maxV = 1.0;
    setInstantMin(minV);
    setInstantMax(maxV > 0 ? maxV : 1.0);

    // Normalization thresholds: either frozen locked bounds or instantaneous dynamic bounds
    const effectiveMin = isLocked ? lockedMin : minV;
    const effectiveMax = isLocked ? lockedMax : (maxV > minV ? maxV : minV + 1.0);
    const range = Math.max(0.0001, effectiveMax - effectiveMin);

    // Draw Heatmap Cells
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const rawVal = matrix[r]?.[c] ?? 0;
        // Clamp normalized value between 0 and 1 using frozen or dynamic thresholds
        const val = Math.min(1.0, Math.max(0.0, (rawVal - effectiveMin) / range));

        // Palindromic color map: cyan to purple to yellow/red
        const hue = (1 - val) * 240; // 240 (blue) to 0 (red)
        const light = 15 + val * 55;
        ctx.fillStyle = `hsl(${hue}, 85%, ${light}%)`;
        ctx.fillRect(c * cellSize, r * cellSize, cellSize, cellSize);
      }
    }

    // Grid lines every 10 cells
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= size; i += 10) {
      const pos = i * cellSize;
      ctx.beginPath();
      ctx.moveTo(pos, 0);
      ctx.lineTo(pos, canvas.height);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, pos);
      ctx.lineTo(canvas.width, pos);
      ctx.stroke();
    }

    // Palindromic Symmetry Axes (Center lines)
    ctx.strokeStyle = '#38bdf8'; // Cyan center cross
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);

    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, canvas.height / 2);
    ctx.lineTo(canvas.width, canvas.height / 2);
    ctx.stroke();

    ctx.setLineDash([]);
  }, [matrix, isLocked, lockedMin, lockedMax]);

  // Toggle or freeze current min/max thresholds
  const handleToggleLockScale = () => {
    if (!isLocked) {
      // Freezing current instantaneous min and max
      setLockedMin(instantMin);
      setLockedMax(instantMax > instantMin ? instantMax : instantMin + 1.0);
      setIsLocked(true);
    } else {
      // Unfreezing back to live auto-scaling
      setIsLocked(false);
    }
  };

  // Handle Mouse Hover
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || !matrix) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const cellSize = rect.width / 40;
    const c = Math.min(39, Math.max(0, Math.floor(x / cellSize)));
    const r = Math.min(39, Math.max(0, Math.floor(y / cellSize)));

    const mirrorR = 39 - r;
    const mirrorC = 39 - c;

    const val = matrix[r]?.[c] ?? 0;
    const mirrorVal = matrix[mirrorR]?.[mirrorC] ?? 0;

    setHoverInfo({ r, c, val, mirrorVal });
  };

  const handleMouseLeave = () => {
    setHoverInfo(null);
  };

  // Calculate Palindromic Symmetry Purity Score
  let symmetryDiff = 0;
  let count = 0;
  for (let r = 0; r < 40; r++) {
    for (let c = 0; c < 40; c++) {
      const v1 = matrix[r]?.[c] ?? 0;
      const v2 = matrix[39 - r]?.[39 - c] ?? 0;
      symmetryDiff += Math.abs(v1 - v2);
      count++;
    }
  }
  const purity = Math.max(0, 100 - (symmetryDiff / count) * 100);

  const effectiveMin = isLocked ? lockedMin : instantMin;
  const effectiveMax = isLocked ? lockedMax : instantMax;
  const effectiveRange = Math.max(0.0001, effectiveMax - effectiveMin);

  return (
    <div id="matrix-40x40-container" className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg flex flex-col gap-3">
      {/* Header with Title and Badges */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-2 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          {viewMode === 'optogenetic' ? (
            <Brain className="w-4 h-4 text-emerald-400 animate-pulse" />
          ) : (
            <Grid className="w-4 h-4 text-emerald-400" />
          )}
          <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
            {viewMode === 'optogenetic'
              ? 'Optogenetic Synapse 40x40 Grid'
              : viewMode === 'techno_a'
              ? 'Minimal Techno SDR 40x40 (Sampler A)'
              : viewMode === 'techno_b'
              ? 'Minimal Techno SDR 40x40 (Sampler B)'
              : viewMode === 'voice_masc'
              ? 'Matriz 40x40 Masculina (Palíndromo f0=125Hz)'
              : viewMode === 'voice_fem'
              ? 'Matriz 40x40 Femenina (Invertida f0=220Hz)'
              : 'Palindromic 40x40 Matrix Heatmap'}
          </h2>
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Mode Toggle: Photonic vs Optogenetic vs Techno A/B vs Voice Masc/Fem */}
          <div className="flex items-center bg-slate-950 p-0.5 rounded-lg border border-slate-800 text-[11px] font-mono flex-wrap gap-0.5">
            <button
              type="button"
              onClick={() => setViewMode('photonic')}
              className={`px-2 py-0.5 rounded-md font-semibold transition-all ${
                viewMode === 'photonic'
                  ? 'bg-cyan-950 text-cyan-300 border border-cyan-700/80 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Fotónico
            </button>
            <button
              type="button"
              onClick={() => setViewMode('optogenetic')}
              className={`px-2 py-0.5 rounded-md font-semibold transition-all flex items-center gap-1 ${
                viewMode === 'optogenetic'
                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/80 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Dna className="w-3 h-3 text-emerald-400" />
              <span>Sinapsis</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('techno_a')}
              className={`px-2 py-0.5 rounded-md font-semibold transition-all flex items-center gap-1 ${
                viewMode === 'techno_a'
                  ? 'bg-purple-950 text-purple-300 border border-purple-700/80 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Sampler 40x40 A del Experimento Minimal Techno"
            >
              <Radio className="w-3 h-3 text-purple-400" />
              <span>Techno A</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('techno_b')}
              className={`px-2 py-0.5 rounded-md font-semibold transition-all flex items-center gap-1 ${
                viewMode === 'techno_b'
                  ? 'bg-amber-950 text-amber-300 border border-amber-700/80 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Sampler 40x40 B del Experimento Minimal Techno"
            >
              <Radio className="w-3 h-3 text-amber-400" />
              <span>Techno B</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('voice_masc')}
              className={`px-2 py-0.5 rounded-md font-semibold transition-all flex items-center gap-1 ${
                viewMode === 'voice_masc'
                  ? 'bg-blue-950 text-blue-300 border border-blue-700/80 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Matriz 40x40 Masculina (1,2,3,4,3,2,1 con desplazamiento por fila)"
            >
              <Sparkles className="w-3 h-3 text-blue-400" />
              <span>Voz Masc</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('voice_fem')}
              className={`px-2 py-0.5 rounded-md font-semibold transition-all flex items-center gap-1 ${
                viewMode === 'voice_fem'
                  ? 'bg-pink-950 text-pink-300 border border-pink-700/80 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Matriz 40x40 Femenina (Inversión espacial vertical y horizontal)"
            >
              <Sparkles className="w-3 h-3 text-pink-400" />
              <span>Voz Fem</span>
            </button>
          </div>

          {/* Lock Scale Button */}
          <button
            id="toggle-matrix-lock-scale-btn"
            type="button"
            onClick={handleToggleLockScale}
            title={
              isLocked
                ? `Scale Locked [${lockedMin.toFixed(3)} → ${lockedMax.toFixed(3)}]. Click to unlock and resume dynamic auto-scaling.`
                : 'Click to Lock Scale: freezes the current min/max normalization thresholds across system states to eliminate visual jitter.'
            }
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-all border ${
              isLocked
                ? 'bg-amber-950/90 text-amber-300 border-amber-500 shadow-[0_0_12px_rgba(245,158,11,0.3)] hover:bg-amber-900/90'
                : 'bg-slate-800/90 text-slate-300 border-slate-700 hover:text-white hover:border-slate-500 hover:bg-slate-700/80'
            }`}
          >
            {isLocked ? (
              <>
                <Lock className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                <span>Locked</span>
              </>
            ) : (
              <>
                <Unlock className="w-3.5 h-3.5 text-slate-400" />
                <span>Lock</span>
              </>
            )}
          </button>

          {/* Symmetry Score Badge */}
          <div className="flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-950/80 border border-emerald-800 text-[11px] font-mono text-emerald-300">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Sym: {purity.toFixed(1)}%</span>
          </div>
        </div>
      </div>

      {/* Auto-Scale & Frozen Range Indicator Bar */}
      <div className="flex items-center justify-between text-xs px-2.5 py-1.5 rounded-lg bg-slate-950/80 border border-slate-800/80 font-mono text-slate-300 gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <Activity className="w-3.5 h-3.5 text-cyan-400" />
          <span className="text-slate-400">Live Peak:</span>
          <span className="text-cyan-300 font-bold">{instantMax.toFixed(4)}</span>
          <span className="text-slate-600">|</span>
          <span className="text-slate-400">Live Min:</span>
          <span className="text-slate-300">{instantMin.toFixed(4)}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-slate-400">Thresholds:</span>
          <span
            className={`px-2 py-0.5 rounded text-[11px] font-bold flex items-center gap-1 ${
              isLocked
                ? 'bg-amber-950/90 text-amber-300 border border-amber-700/80 shadow-[0_0_8px_rgba(245,158,11,0.2)]'
                : 'bg-cyan-950 text-cyan-300 border border-cyan-800'
            }`}
          >
            {isLocked ? <Lock className="w-3 h-3 text-amber-400" /> : <Sparkles className="w-3 h-3 text-cyan-400" />}
            {isLocked
              ? `Frozen [${lockedMin.toFixed(4)} → ${lockedMax.toFixed(4)}]`
              : `Auto [${instantMin.toFixed(4)} → ${instantMax.toFixed(4)}]`}
          </span>
          {isLocked && (
            <button
              type="button"
              onClick={() => {
                setLockedMin(instantMin);
                setLockedMax(instantMax > instantMin ? instantMax : instantMin + 1.0);
              }}
              className="px-1.5 py-0.5 bg-slate-800 hover:bg-slate-700 text-amber-300 rounded text-[10px] font-mono border border-slate-700"
              title="Re-snap frozen thresholds to current live min/max"
            >
              Re-snap
            </button>
          )}
        </div>
      </div>

      {/* Canvas Grid */}
      <div className={`relative aspect-square w-full max-w-[340px] mx-auto rounded-xl overflow-hidden border bg-slate-950 shadow-inner transition-colors ${
        isLocked ? 'border-amber-700/60 shadow-[0_0_15px_rgba(245,158,11,0.15)]' : 'border-slate-800'
      }`}>
        <canvas
          ref={canvasRef}
          width={340}
          height={340}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className="w-full h-full cursor-crosshair block"
        />
        {isLocked && (
          <div className="absolute top-2 right-2 px-2 py-0.5 rounded bg-amber-950/85 border border-amber-600/70 text-amber-300 font-mono text-[10px] flex items-center gap-1 backdrop-blur-sm shadow-md pointer-events-none">
            <Lock className="w-2.5 h-2.5 text-amber-400" />
            <span>FROZEN</span>
          </div>
        )}
      </div>

      {/* Color Scale Gradient Bar */}
      <div className="flex flex-col gap-1 px-1">
        <div className="h-2 w-full rounded-full bg-gradient-to-r from-[hsl(240,85%,20%)] via-[hsl(120,85%,40%)] via-[hsl(60,85%,55%)] to-[hsl(0,85%,70%)] border border-slate-800" />
        <div className="flex justify-between text-[10px] font-mono text-slate-400">
          <span>{effectiveMin.toFixed(3)} (Min)</span>
          <span className={isLocked ? 'text-amber-400 font-semibold' : 'text-slate-500'}>
            {isLocked ? 'Scale Frozen (Anti-Jitter)' : 'Dynamic Auto-Scale'}
          </span>
          <span>{effectiveMax.toFixed(3)} (Max)</span>
        </div>
      </div>

      {/* Hover Info Box */}
      <div className="min-h-[42px] bg-slate-950 p-2 rounded-lg border border-slate-800 text-xs font-mono text-slate-300 flex items-center justify-between flex-wrap gap-2">
        {hoverInfo ? (
          <>
            <div className="flex items-center gap-2 flex-wrap">
              <div>
                <span className="text-cyan-400 font-bold">Cell [{hoverInfo.r}, {hoverInfo.c}]</span>: {hoverInfo.val.toFixed(4)}
                <span className="text-slate-500 text-[11px] ml-1.5">
                  ({(((hoverInfo.val - effectiveMin) / effectiveRange) * 100).toFixed(1)}% norm)
                </span>
              </div>
              <div className="flex items-center gap-1.5 bg-slate-900 px-2 py-0.5 rounded border border-slate-800 text-[11px]">
                <span className="text-slate-400">Nodo {hoverInfo.r * 40 + hoverInfo.c}</span>
                <span className="text-slate-600">|</span>
                <span className="text-slate-400">Ciclo {Math.floor((hoverInfo.r * 40 + hoverInfo.c) / 25) + 1}/64</span>
                <span className="text-slate-600">|</span>
                <span className={`font-bold px-1 rounded ${((hoverInfo.r * 40 + hoverInfo.c) % 25) === 14 ? 'bg-amber-950 text-amber-300 border border-amber-600' : 'text-cyan-300'}`}>
                  {SIMBOLOS_25[(hoverInfo.r * 40 + hoverInfo.c) % 25]}
                  {((hoverInfo.r * 40 + hoverInfo.c) % 25) === 14 ? ' ★ (ο = 15)' : ''}
                </span>
              </div>
            </div>
            <div className="text-slate-400">
              Mirror [{39 - hoverInfo.r}, {39 - hoverInfo.c}]: <span className="text-purple-300">{hoverInfo.mirrorVal.toFixed(4)}</span>
            </div>
          </>
        ) : (
          <div className="text-slate-500 text-center w-full">
            {viewMode === 'optogenetic'
              ? 'Pasa el cursor sobre la matriz para inspeccionar el estado de isomerización cis/trans (1600 nodos & 64 ciclos de 25 símbolos)'
              : 'Hover over matrix cells to inspect palindromic symmetry pairs and 25-symbol periodic mapping'}
          </div>
        )}
      </div>

      {/* Optogenetic Intelligence Metrics Panel with Base 42 & Axiom 14 */}
      {opto && (
        <div className="bg-slate-950/90 border border-emerald-900/60 rounded-xl p-3 flex flex-col gap-2.5 font-mono text-xs">
          <div className="flex items-center justify-between border-b border-emerald-900/40 pb-2 flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <span className="text-emerald-400 font-bold flex items-center gap-1.5 text-[11px] uppercase tracking-wider">
                <Brain className="w-3.5 h-3.5 text-emerald-400" />
                <span>Inteligencia Fotogenética 40x40 (Axioma 14 & Base 42)</span>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] bg-slate-900 border border-slate-700 text-amber-300">
                π(B42): {opto.piAxiomBase42?.toFixed(4) || '3.3333'}
              </span>
              <div className="flex items-center gap-1 bg-emerald-950 px-2.5 py-0.5 rounded text-emerald-300 font-bold border border-emerald-700 shadow-[0_0_10px_rgba(16,185,129,0.2)]">
                <span>IQ_φ: {opto.photogeneticIq.toFixed(2)} / 100</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
            <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-800">
              <div className="text-slate-400 text-[10px]">Entropía Espacial (H_img)</div>
              <div className="text-cyan-300 font-semibold">{opto.imageEntropy.toFixed(3)}</div>
            </div>
            <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-800">
              <div className="text-slate-400 text-[10px]">Isomerización cis (η_iso)</div>
              <div className="text-emerald-300 font-semibold">{(opto.isomerizationEfficiency * 100).toFixed(1)}%</div>
            </div>
            <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-800">
              <div className="text-slate-400 text-[10px]">Coherencia Cuántica (C_q)</div>
              <div className="text-purple-300 font-semibold">{(opto.quantumCoherence * 100).toFixed(1)}%</div>
            </div>
            <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-800">
              <div className="text-slate-400 text-[10px]">Resonancia Cruzada (R_c)</div>
              <div className="text-amber-300 font-semibold">{opto.crossModalResonance.toFixed(3)}</div>
            </div>
          </div>

          {/* Axioms Sub-strip */}
          <div className="flex items-center justify-between text-[10px] text-slate-400 bg-slate-900/50 px-2.5 py-1.5 rounded-lg border border-slate-800/80 flex-wrap gap-2">
            <span>Axioma 14: <strong className="text-slate-200">14.0</strong> (14+14+14 = 42)</span>
            <span>Base: <strong className="text-slate-200">42.0</strong></span>
            <span>π Axiom: <strong className="text-cyan-300">3 + 14/42</strong></span>
            <span>F(25): <strong className="text-amber-300">64/169 [ο = 15]</strong></span>
            <span>Período: <strong className="text-purple-300">15/(25-1) = 5/8</strong></span>
            <span>Suma B10: <strong className="text-emerald-300">15 + 9 = 24</strong></span>
            <span>Resta B25: <strong className="text-cyan-300">25 - 1 = 24</strong></span>
            <span>φ Exactitud: <strong className="text-pink-300">φ² = φ + 1</strong></span>
            <span>Sampler: <strong className="text-cyan-300">Dual 40x40 (Llave / Formato Reversible)</strong></span>
            <span>Audio: <strong className="text-emerald-300">Palíndromo PCM 16b</strong></span>
            <span>Red: <strong className="text-slate-200">40x40 (64×25=1600)</strong></span>
          </div>
        </div>
      )}

      {/* Minimal Techno + SDR Panel */}
      {techno && (
        <div className="bg-slate-950/95 border border-purple-900/60 rounded-xl p-3 flex flex-col gap-2.5 font-mono text-xs">
          <div className="flex items-center justify-between border-b border-purple-900/40 pb-2 flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Radio className="w-3.5 h-3.5 text-purple-400" />
              <span className="text-purple-300 font-bold uppercase tracking-wider text-[11px]">
                Experimento Minimal Techno + SDR (4x64 Palíndromo 528 Hz)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] bg-slate-900 border border-slate-700 text-emerald-300 font-bold">
                A Palindrómica: {techno.isPalindromicA ? 'SÍ (100%)' : 'NO'}
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] bg-slate-900 border border-slate-700 text-amber-300 font-bold">
                B Palindrómica: {techno.isPalindromicB ? 'SÍ (100%)' : 'NO'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
            <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-800">
              <div className="text-slate-400 text-[10px]">Estructura</div>
              <div className="text-purple-300 font-semibold">4 bloques × 64 unidades</div>
              <div className="text-slate-500 text-[9px]">4 grupos de 16 (4/4)</div>
            </div>
            <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-800">
              <div className="text-slate-400 text-[10px]">Ventana Temporal</div>
              <div className="text-cyan-300 font-semibold">{techno.window40} muestras / pulso</div>
              <div className="text-slate-500 text-[9px]">Envolvente Hanning</div>
            </div>
            <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-800">
              <div className="text-slate-400 text-[10px]">Portadora Audio</div>
              <div className="text-emerald-300 font-semibold">{techno.carrierFreqHz} Hz (Solfeggio)</div>
              <div className="text-slate-500 text-[9px]">Pulsos modulados 4/4</div>
            </div>
            <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-800">
              <div className="text-slate-400 text-[10px]">Patrón Base</div>
              <div className="text-amber-300 font-semibold">[{techno.palindrome.join(', ')}]</div>
              <div className="text-slate-500 text-[9px]">Envolvente temporal cíclica</div>
            </div>
          </div>

          {/* Audio Playback and Export Actions for Minimal Techno */}
          <div className="flex items-center justify-between bg-slate-900/60 p-2 rounded-lg border border-slate-800 flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-purple-400" />
              <span className="text-slate-300 text-[11px] font-semibold">Monitor de Audio Palindrómico:</span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {/* Play Track A */}
              <button
                type="button"
                onClick={() => handleTogglePlayTechno('a')}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold border transition-all cursor-pointer ${
                  playingTrack === 'a'
                    ? 'bg-purple-600 text-white border-purple-400 shadow-lg shadow-purple-900 animate-pulse'
                    : 'bg-slate-800 hover:bg-slate-700 text-purple-300 border-purple-700/50'
                }`}
              >
                {playingTrack === 'a' ? <Square className="w-3 h-3 fill-white" /> : <Play className="w-3 h-3 fill-purple-300" />}
                <span>{playingTrack === 'a' ? 'Detener A' : 'Reproducir A'}</span>
              </button>

              {/* Download WAV Track A */}
              <button
                type="button"
                onClick={() => handleDownloadTechnoWav('a')}
                className="flex items-center gap-1 px-2 py-1 rounded text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 cursor-pointer"
                title="Descargar Señal A como archivo WAV PCM 16-bit"
              >
                <Download className="w-3 h-3 text-purple-400" />
                <span>WAV A</span>
              </button>

              {/* Play Track B */}
              <button
                type="button"
                onClick={() => handleTogglePlayTechno('b')}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold border transition-all cursor-pointer ${
                  playingTrack === 'b'
                    ? 'bg-amber-600 text-white border-amber-400 shadow-lg shadow-amber-900 animate-pulse'
                    : 'bg-slate-800 hover:bg-slate-700 text-amber-300 border-amber-700/50'
                }`}
              >
                {playingTrack === 'b' ? <Square className="w-3 h-3 fill-white" /> : <Play className="w-3 h-3 fill-amber-300" />}
                <span>{playingTrack === 'b' ? 'Detener B (90°)' : 'Reproducir B (90°)'}</span>
              </button>

              {/* Download WAV Track B */}
              <button
                type="button"
                onClick={() => handleDownloadTechnoWav('b')}
                className="flex items-center gap-1 px-2 py-1 rounded text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 cursor-pointer"
                title="Descargar Señal B como archivo WAV PCM 16-bit"
              >
                <Download className="w-3 h-3 text-amber-400" />
                <span>WAV B</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sistema de 25 Símbolos & Dos Matrices 40x40 (Voz Masculina y Femenina con F) */}
      {signal.periodicSystem25 && voiceData && (
        <div className="bg-slate-950/95 border border-cyan-900/60 rounded-xl p-3.5 flex flex-col gap-3 font-mono text-xs">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-cyan-900/40 pb-2 flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
              <span className="text-cyan-300 font-bold uppercase tracking-wider text-xs">
                Sistema de 25 Símbolos & Dos Matrices 40×40 (Voces Palindrómicas)
              </span>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2 py-0.5 rounded text-[10px] bg-slate-900 border border-slate-700 text-cyan-300 font-bold">
                Símbolo 15: &apos;{signal.periodicSystem25.symbol15}&apos; = {signal.periodicSystem25.valor15}
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] bg-slate-900 border border-slate-700 text-fuchsia-300 font-bold">
                F = 64/169 ≈ {signal.periodicSystem25.fRatio.toFixed(6)}
              </span>
            </div>
          </div>

          {/* PARTE 1: Sistema Periódico de 25 Símbolos */}
          <div className="flex flex-col gap-2 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80">
            <div className="text-[11px] font-bold text-slate-300 uppercase tracking-wider text-cyan-400/90">
              Parte 1 — 25 Símbolos Indivisibles y 1,15 Periódico en Base 25
            </div>
            
            {/* Grid of 25 symbols */}
            <div className="flex flex-wrap gap-1 items-center">
              {signal.periodicSystem25.symbols25.map((sym, idx) => (
                <span
                  key={idx}
                  className={`px-1.5 py-0.5 rounded text-[11px] font-semibold border ${
                    idx === 14
                      ? 'bg-cyan-950 text-cyan-300 border-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.4)]'
                      : 'bg-slate-950 text-slate-400 border-slate-800'
                  }`}
                  title={`Posición ${idx + 1} (Índice ${idx}) = Símbolo '${sym}'`}
                >
                  {sym}
                </span>
              ))}
            </div>

            {/* Calculations & Representations */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] mt-1">
              <div className="bg-slate-950/80 p-2 rounded border border-slate-800">
                <div className="text-slate-400 text-[10px]">1,15 Periódico (Base 25)</div>
                <div className="text-cyan-300 font-bold">1 + 15/(25-1) = 13/8</div>
                <div className="text-slate-500 text-[9px]">Decimal: 1.625</div>
                <div className="text-emerald-400 text-[10px] font-mono mt-0.5">
                  Base 25: {signal.periodicSystem25.base25PeriodicoStr || '1,(ο)'}
                </div>
              </div>

              <div className="bg-slate-950/80 p-2 rounded border border-slate-800">
                <div className="text-slate-400 text-[10px]">Cuadrado: (13/8)²</div>
                <div className="text-purple-300 font-bold">169 / 64</div>
                <div className="text-slate-500 text-[9px]">Decimal: 2.640625</div>
                <div className="text-purple-400 text-[10px] font-mono mt-0.5">
                  Base 25: {signal.periodicSystem25.base25CuadradoStr || '2,(οξ...)'}
                </div>
              </div>

              <div className="bg-slate-950/80 p-2 rounded border border-slate-800">
                <div className="text-slate-400 text-[10px]">Inversa Cuadrado (Parámetro F)</div>
                <div className="text-amber-300 font-bold">1 / (169/64) = 64/169</div>
                <div className="text-slate-500 text-[9px]">Acople Sampler: ~0.378698</div>
                <div className="text-emerald-400 text-[9px]">Modulación en tiempo real</div>
              </div>
            </div>
          </div>

          {/* PARTE 2: Dos Matrices 40x40 y Síntesis de Voz */}
          <div className="flex flex-col gap-2.5 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="text-[11px] font-bold text-slate-300 uppercase tracking-wider text-pink-400/90">
                Parte 2 — Dos Matrices 40×40 (1600 Nodos) &amp; Síntesis Pseudo-Vocal
              </div>
              <span className="text-[10px] text-slate-400">
                Patrón: [1, 2, 3, 4, 3, 2, 1] | Recorrido Boustrophedon
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
              {/* Voz Masculina */}
              <div className="bg-slate-950/90 p-2.5 rounded-lg border border-blue-900/50 flex flex-col justify-between gap-2">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-blue-300 font-bold flex items-center gap-1.5">
                      <span>Voz Masculina (Matriz 40×40 Directa)</span>
                    </span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] bg-blue-950 text-blue-300 border border-blue-800">
                      f0 = 125 Hz
                    </span>
                  </div>
                  <div className="text-slate-400 text-[10px] mt-1">
                    Brillo: 0.75 | 12 armónicos | Formantes [700, 1200, 2500] Hz
                  </div>
                  <div className="text-slate-500 text-[9px]">
                    Simetría temporal estricta A → B → C → D → C → B → A
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1 border-t border-slate-800/80">
                  <button
                    type="button"
                    onClick={() => handleTogglePlayVoice('masculina')}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded text-xs font-semibold border transition-all cursor-pointer ${
                      playingVoice === 'masculina'
                        ? 'bg-blue-600 text-white border-blue-400 shadow-md shadow-blue-900 animate-pulse'
                        : 'bg-slate-800 hover:bg-slate-700 text-blue-300 border-blue-700/50'
                    }`}
                  >
                    {playingVoice === 'masculina' ? <Square className="w-3 h-3 fill-white" /> : <Play className="w-3 h-3 fill-blue-300" />}
                    <span>{playingVoice === 'masculina' ? 'Detener Voz' : 'Reproducir Voz'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDownloadVoiceWav('masculina')}
                    className="flex items-center gap-1 py-1.5 px-2.5 rounded text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 cursor-pointer"
                    title="Descargar palindromo_40x40_masculino.wav"
                  >
                    <Download className="w-3.5 h-3.5 text-blue-400" />
                    <span>WAV</span>
                  </button>
                </div>
              </div>

              {/* Voz Femenina */}
              <div className="bg-slate-950/90 p-2.5 rounded-lg border border-pink-900/50 flex flex-col justify-between gap-2">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-pink-300 font-bold flex items-center gap-1.5">
                      <span>Voz Femenina (Matriz Invertida V/H)</span>
                    </span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] bg-pink-950 text-pink-300 border border-pink-800">
                      f0 = 220 Hz
                    </span>
                  </div>
                  <div className="text-slate-400 text-[10px] mt-1">
                    Brillo: 0.55 | 12 armónicos | Inversión geométrica y temporal
                  </div>
                  <div className="text-slate-500 text-[9px]">
                    Modulada por el parámetro F = 64/169 acoplado al sampler
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1 border-t border-slate-800/80">
                  <button
                    type="button"
                    onClick={() => handleTogglePlayVoice('femenina')}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded text-xs font-semibold border transition-all cursor-pointer ${
                      playingVoice === 'femenina'
                        ? 'bg-pink-600 text-white border-pink-400 shadow-md shadow-pink-900 animate-pulse'
                        : 'bg-slate-800 hover:bg-slate-700 text-pink-300 border-pink-700/50'
                    }`}
                  >
                    {playingVoice === 'femenina' ? <Square className="w-3 h-3 fill-white" /> : <Play className="w-3 h-3 fill-pink-300" />}
                    <span>{playingVoice === 'femenina' ? 'Detener Voz' : 'Reproducir Voz'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDownloadVoiceWav('femenina')}
                    className="flex items-center gap-1 py-1.5 px-2.5 rounded text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 cursor-pointer"
                    title="Descargar palindromo_40x40_femenino.wav"
                  >
                    <Download className="w-3.5 h-3.5 text-pink-400" />
                    <span>WAV</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
