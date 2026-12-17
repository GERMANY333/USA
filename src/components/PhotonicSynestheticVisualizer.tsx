import React, { useState, useEffect, useRef } from 'react';
import { Palette, Volume2, VolumeX, Play, Pause, Download, Code, Waves } from 'lucide-react';
import { safeCloseAudioContext } from '../engine/audioSynth';

interface PhotonicSynestheticVisualizerProps {
  onOpenPythonModal: () => void;
  initialBaseFreq?: number;
}

export const PhotonicSynestheticVisualizer: React.FC<PhotonicSynestheticVisualizerProps> = ({
  onOpenPythonModal,
  initialBaseFreq = 528.0,
}) => {
  const [baseFreq, setBaseFreq] = useState<number>(initialBaseFreq);
  const [maleFreq, setMaleFreq] = useState<number>(120.0);
  const [femaleFreq, setFemaleFreq] = useState<number>(240.0);
  const [animSpeed, setAnimSpeed] = useState<number>(1.0);
  const [isAnimating, setIsAnimating] = useState<boolean>(true);
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [activeVoice, setActiveVoice] = useState<'male' | 'female'>('male');
  const [crossMetric, setCrossMetric] = useState<number>(0.42);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const timeRef = useRef<number>(0);
  const animFrameIdRef = useRef<number | null>(null);

  // Web Audio Context & Nodes refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const carrierGainRef = useRef<GainNode | null>(null);
  const voiceOscRef = useRef<OscillatorNode | null>(null);
  const carrierOscRef = useRef<OscillatorNode | null>(null);
  const voiceIntervalRef = useRef<number | null>(null);

  // Canvas drawing loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const gridSize = 40;
    const cellWidth = canvas.width / gridSize;
    const cellHeight = canvas.height / gridSize;

    let totalDiff = 0;

    const render = () => {
      if (isAnimating) {
        timeRef.current += 0.02 * animSpeed;
      }
      const t = timeRef.current;
      const omega = baseFreq * 0.005;

      totalDiff = 0;

      for (let y = 0; y < gridSize; y++) {
        const Y = (y / gridSize) * 2 * Math.PI;
        for (let x = 0; x < gridSize; x++) {
          const X = (x / gridSize) * 2 * Math.PI;

          // Vector cromático de avance (Fase positiva)
          const colorForward = Math.sin(X + t * omega);

          // Vector cromático de retroceso (Fase negativa)
          const colorBackward = Math.cos(Y - t * omega);

          // Mapeo a espacio RGB sintético por interferencia
          const rNorm = Math.abs(colorForward);
          const gNorm = Math.abs(colorBackward);
          const bNorm = (Math.sin((colorForward + colorBackward) * 0.5) + 1) * 0.5;

          totalDiff += Math.abs(rNorm - gNorm);

          const r = Math.floor(rNorm * 255);
          const g = Math.floor(gNorm * 255);
          const b = Math.floor(bNorm * 255);

          ctx.fillStyle = `rgb(${r},${g},${b})`;
          ctx.fillRect(x * cellWidth, y * cellHeight, cellWidth + 0.5, cellHeight + 0.5);
        }
      }

      setCrossMetric(totalDiff / (gridSize * gridSize));

      animFrameIdRef.current = requestAnimationFrame(render);
    };

    animFrameIdRef.current = requestAnimationFrame(render);

    return () => {
      if (animFrameIdRef.current) {
        cancelAnimationFrame(animFrameIdRef.current);
      }
    };
  }, [baseFreq, animSpeed, isAnimating]);

  // Audio Playback Handler
  const startAudio = () => {
    stopAudio();
    try {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioContextClass();
      audioCtxRef.current = ctx;

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.2, ctx.currentTime);
      masterGain.connect(ctx.destination);

      // Carrier 528 Hz AM modulator
      const carrierOsc = ctx.createOscillator();
      carrierOsc.type = 'sine';
      carrierOsc.frequency.setValueAtTime(baseFreq, ctx.currentTime);

      const carrierGain = ctx.createGain();
      carrierGain.gain.setValueAtTime(0.5, ctx.currentTime);
      carrierOsc.connect(carrierGain.gain);

      // Voice oscillator (switches between male & female)
      const voiceOsc = ctx.createOscillator();
      voiceOsc.type = 'triangle';
      voiceOsc.frequency.setValueAtTime(maleFreq, ctx.currentTime);

      voiceOsc.connect(carrierGain);
      carrierGain.connect(masterGain);

      carrierOsc.start();
      voiceOsc.start();

      carrierOscRef.current = carrierOsc;
      voiceOscRef.current = voiceOsc;
      carrierGainRef.current = carrierGain;

      let currentIsMale = true;
      setActiveVoice('male');

      // Alternate voices every 500ms
      voiceIntervalRef.current = window.setInterval(() => {
        if (!audioCtxRef.current || !voiceOscRef.current) return;
        currentIsMale = !currentIsMale;
        const targetFreq = currentIsMale ? maleFreq : femaleFreq;
        voiceOscRef.current.frequency.setTargetAtTime(targetFreq, audioCtxRef.current.currentTime, 0.04);
        setActiveVoice(currentIsMale ? 'male' : 'female');
      }, 500);

      setIsPlayingAudio(true);
    } catch (e) {
      console.error('Error starting synesthetic audio:', e);
    }
  };

  const stopAudio = () => {
    if (voiceIntervalRef.current) {
      clearInterval(voiceIntervalRef.current);
      voiceIntervalRef.current = null;
    }
    if (voiceOscRef.current) {
      try {
        voiceOscRef.current.stop();
        voiceOscRef.current.disconnect();
      } catch {}
      voiceOscRef.current = null;
    }
    if (carrierOscRef.current) {
      try {
        carrierOscRef.current.stop();
        carrierOscRef.current.disconnect();
      } catch {}
      carrierOscRef.current = null;
    }
    if (audioCtxRef.current) {
      safeCloseAudioContext(audioCtxRef.current);
      audioCtxRef.current = null;
    }
    setIsPlayingAudio(false);
  };

  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, []);

  // Update audio frequency live if params change
  useEffect(() => {
    if (isPlayingAudio && voiceOscRef.current && audioCtxRef.current) {
      const targetFreq = activeVoice === 'male' ? maleFreq : femaleFreq;
      voiceOscRef.current.frequency.setTargetAtTime(targetFreq, audioCtxRef.current.currentTime, 0.05);
    }
    if (isPlayingAudio && carrierOscRef.current && audioCtxRef.current) {
      carrierOscRef.current.frequency.setTargetAtTime(baseFreq, audioCtxRef.current.currentTime, 0.05);
    }
  }, [baseFreq, maleFreq, femaleFreq, activeVoice, isPlayingAudio]);

  // Export Synthetic Audio to Client-side WAV
  const handleExportWav = () => {
    const sampleRate = 44100;
    const durationSec = 2.0;
    const totalSamples = Math.floor(sampleRate * durationSec);
    const half = Math.floor(totalSamples / 2);
    const audioData = new Float32Array(totalSamples);

    for (let i = 0; i < totalSamples; i++) {
      const t = i / sampleRate;
      const carrier = Math.sin(2 * Math.PI * baseFreq * t);
      if (i < half) {
        // Male voice 120 Hz
        const male = Math.sin(2 * Math.PI * maleFreq * t);
        audioData[i] = male * (1.0 + carrier);
      } else {
        // Female voice 240 Hz
        const female = Math.sin(2 * Math.PI * femaleFreq * t);
        audioData[i] = female * (1.0 + carrier);
      }
    }

    // Normalize
    let max = 0;
    for (let i = 0; i < totalSamples; i++) {
      if (Math.abs(audioData[i]) > max) max = Math.abs(audioData[i]);
    }
    if (max > 0) {
      for (let i = 0; i < totalSamples; i++) audioData[i] /= max;
    }

    // WAV header
    const buffer = new ArrayBuffer(44 + totalSamples * 2);
    const view = new DataView(buffer);

    const writeString = (offset: number, string: string) => {
      for (let i = 0; i < string.length; i++) {
        view.setUint8(offset + i, string.charCodeAt(i));
      }
    };

    writeString(0, 'RIFF');
    view.setUint32(4, 36 + totalSamples * 2, true);
    writeString(8, 'WAVE');
    writeString(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); // PCM Mono
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeString(36, 'data');
    view.setUint32(40, totalSamples * 2, true);

    let offset = 44;
    for (let i = 0; i < totalSamples; i++) {
      const s = Math.max(-1, Math.min(1, audioData[i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      offset += 2;
    }

    const blob = new Blob([buffer], { type: 'audio/wav' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sinestesia_voces_${baseFreq}hz.wav`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 md:p-6 shadow-xl flex flex-col gap-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-pink-950/80 border border-pink-700/50 text-pink-400 shadow-lg shadow-pink-950/50">
            <Palette className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-100">
                MÓDULO 55: MOTOR DE SINTONIZACIÓN SINESTÉSICA
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-pink-950 text-pink-300 border border-pink-800">
                Luz Bidireccional & Voces Alternadas
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Campo cromático vectorial en rejilla 40×40 (+t avance, -t retroceso) con alternancia vocal 120 Hz / 240 Hz cruzada a 528 Hz.
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setIsAnimating(!isAnimating)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all cursor-pointer"
          >
            {isAnimating ? <Pause className="w-3.5 h-3.5 text-amber-400" /> : <Play className="w-3.5 h-3.5 text-emerald-400" />}
            <span>{isAnimating ? 'Pausar Luz' : 'Animar Luz'}</span>
          </button>

          <button
            onClick={() => (isPlayingAudio ? stopAudio() : startAudio())}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer border ${
              isPlayingAudio
                ? 'bg-red-950/80 text-red-300 border-red-700 shadow-lg shadow-red-950/50 animate-pulse'
                : 'bg-emerald-900/60 hover:bg-emerald-800 text-emerald-200 border-emerald-600 shadow-md shadow-emerald-950/50'
            }`}
          >
            {isPlayingAudio ? <VolumeX className="w-3.5 h-3.5 text-red-400" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-400" />}
            <span>{isPlayingAudio ? 'Detener Voces' : 'Escuchar Voces (120/240 x 528Hz)'}</span>
          </button>

          <button
            onClick={handleExportWav}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all cursor-pointer"
            title="Exportar archivo WAV sintetizado con la alternancia vocal 120 Hz / 240 Hz a 528 Hz"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>Exportar WAV</span>
          </button>

          <button
            onClick={onOpenPythonModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-pink-950/80 hover:bg-pink-900 text-pink-300 border border-pink-800 transition-all cursor-pointer"
          >
            <Code className="w-3.5 h-3.5 text-pink-400" />
            <span>Código Python 55</span>
          </button>
        </div>
      </div>

      {/* Main Content Grid: Visualizer + Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        
        {/* Left: 40x40 Canvas View */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center bg-slate-950 p-4 rounded-xl border border-slate-800 shadow-inner">
          <div className="relative group">
            <canvas
              ref={canvasRef}
              width={320}
              height={320}
              className="rounded-lg border border-slate-700/80 shadow-2xl image-rendering-pixelated"
              style={{ width: '280px', height: '280px' }}
            />
            {/* Live Indicator overlay */}
            <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-black/70 backdrop-blur-md text-emerald-400 border border-emerald-500/40 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              <span>40×40 RGB Vector</span>
            </div>
          </div>
          <div className="flex items-center justify-between w-full max-w-[280px] mt-2 text-[10px] text-slate-400 font-mono">
            <span>Avance: +t (Rojo)</span>
            <span>Interferencia: (Azul)</span>
            <span>Retroceso: -t (Verde)</span>
          </div>
        </div>

        {/* Right: Dual Acoustic Polarity Gauge & Parameter Controls */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          
          {/* Active Voice Polarity Display */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <Waves className="w-4 h-4 text-purple-400" />
                <span>Dualidad Vocal Intercalada en el Lote (528 Hz AM Carrier)</span>
              </span>
              <span className="text-xs font-mono font-bold text-purple-300">
                Estado: Harmonic alignment active
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {/* Male voice status */}
              <div
                className={`p-3 rounded-lg border transition-all ${
                  isPlayingAudio && activeVoice === 'male'
                    ? 'bg-amber-950/60 border-amber-500 shadow-lg shadow-amber-950/50'
                    : 'bg-slate-900 border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-amber-400">♂ Voz Masculina</span>
                  {isPlayingAudio && activeVoice === 'male' && (
                    <span className="px-1.5 py-0.2 rounded text-[9px] bg-amber-500 text-slate-950 font-bold animate-pulse">
                      ACTIVA
                    </span>
                  )}
                </div>
                <p className="text-xs font-mono text-slate-300">{maleFreq.toFixed(1)} Hz</p>
                <p className="text-[10px] text-slate-400">Rango grave / cálido (Lote 1)</p>
              </div>

              {/* Female voice status */}
              <div
                className={`p-3 rounded-lg border transition-all ${
                  isPlayingAudio && activeVoice === 'female'
                    ? 'bg-pink-950/60 border-pink-500 shadow-lg shadow-pink-950/50'
                    : 'bg-slate-900 border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-pink-400">♀ Voz Femenina</span>
                  {isPlayingAudio && activeVoice === 'female' && (
                    <span className="px-1.5 py-0.2 rounded text-[9px] bg-pink-500 text-slate-950 font-bold animate-pulse">
                      ACTIVA
                    </span>
                  )}
                </div>
                <p className="text-xs font-mono text-slate-300">{femaleFreq.toFixed(1)} Hz</p>
                <p className="text-[10px] text-slate-400">Rango brillante / expansivo (Lote 2)</p>
              </div>
            </div>
          </div>

          {/* Interactive Sliders */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Base Frequency */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex flex-col gap-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Portadora de Sincronización</span>
                <span className="font-mono font-bold text-emerald-400">{baseFreq.toFixed(1)} Hz</span>
              </div>
              <input
                type="range"
                min="400"
                max="650"
                step="1"
                value={baseFreq}
                onChange={(e) => setBaseFreq(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-400"
              />
              <div className="flex justify-between text-[10px] font-mono text-slate-500">
                <span>432 Hz</span>
                <span>528 Hz (Solfeggio)</span>
                <span>639 Hz</span>
              </div>
            </div>

            {/* Animation Speed */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex flex-col gap-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Velocidad del Plano Vectorial</span>
                <span className="font-mono font-bold text-cyan-400">{animSpeed.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min="0.2"
                max="3.0"
                step="0.1"
                value={animSpeed}
                onChange={(e) => setAnimSpeed(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
              <div className="flex justify-between text-[10px] font-mono text-slate-500">
                <span>0.2x Lento</span>
                <span>1.0x Normal</span>
                <span>3.0x Rápido</span>
              </div>
            </div>

            {/* Male Frequency Slider */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex flex-col gap-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Tono Base Masculino</span>
                <span className="font-mono font-bold text-amber-400">{maleFreq.toFixed(1)} Hz</span>
              </div>
              <input
                type="range"
                min="80"
                max="180"
                step="1"
                value={maleFreq}
                onChange={(e) => setMaleFreq(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
              />
            </div>

            {/* Female Frequency Slider */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex flex-col gap-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Tono Base Femenino</span>
                <span className="font-mono font-bold text-pink-400">{femaleFreq.toFixed(1)} Hz</span>
              </div>
              <input
                type="range"
                min="180"
                max="340"
                step="1"
                value={femaleFreq}
                onChange={(e) => setFemaleFreq(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-pink-400"
              />
            </div>
          </div>

          {/* Real-time Telemetry Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-center">
            <div className="bg-slate-950 p-2 rounded-lg border border-slate-800">
              <p className="text-[10px] text-slate-500">Rejilla Cromática</p>
              <p className="text-xs font-mono font-bold text-slate-200">40 × 40 (1.600)</p>
            </div>
            <div className="bg-slate-950 p-2 rounded-lg border border-slate-800">
              <p className="text-[10px] text-slate-500">Formato Matriz</p>
              <p className="text-xs font-mono font-bold text-purple-400">(40, 40, 3) RGB</p>
            </div>
            <div className="bg-slate-950 p-2 rounded-lg border border-slate-800">
              <p className="text-[10px] text-slate-500">Interferencia Cruzada</p>
              <p className="text-xs font-mono font-bold text-emerald-400">{crossMetric.toFixed(4)}</p>
            </div>
            <div className="bg-slate-950 p-2 rounded-lg border border-slate-800">
              <p className="text-[10px] text-slate-500">Audio Lote Rate</p>
              <p className="text-xs font-mono font-bold text-cyan-400">44.1 kHz PCM</p>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
