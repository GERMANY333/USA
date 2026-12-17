import React, { useState, useEffect, useRef } from 'react';
import { ProcessedSignal, PhotonicParams } from '../types';
import { safeCloseAudioContext } from '../engine/audioSynth';
import {
  FRECUENCIA_528_HZ,
  BOMBILLAS_TOTAL,
  VATIOS_POR_BOMBILLA,
  BASE_VATIOS_28,
  RGB_CANALES_COUNT,
  ALFABETO_31_COUNT,
  ALFABETO_31_SIMBOLOS,
  MAPA_RGB_31,
  CONSONANTES_7,
  VOCALES_5,
  COMBINACIONES_35_TOTAL,
  MATRIZ_ARTICULACION_35,
  PALINDROMO_35_SECUENCIA,
  codificarSilaba35,
  estado4x4Rgb,
  pulso4x4Rgb,
  generarRitmo528,
  exportToWav,
} from '../engine/photonicEngine';
import { generatePhotonicRgb31Articulacion7x5Script } from '../engine/pythonScriptGenerator';
import {
  Lightbulb,
  Volume2,
  VolumeX,
  Play,
  Square,
  Download,
  Copy,
  Check,
  RotateCcw,
  Sliders,
  Layers,
  Activity,
  Sparkles,
  Radio,
  FileAudio,
  Code,
  Shield,
  ArrowRight,
  ArrowLeftRight,
  Zap,
} from 'lucide-react';

interface Rgb31Articulacion7x5VisualizerProps {
  signal?: ProcessedSignal;
  params: PhotonicParams;
}

export const Rgb31Articulacion7x5Visualizer: React.FC<Rgb31Articulacion7x5VisualizerProps> = ({
  params,
}) => {
  // Playback state
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [tempoBpm, setTempoBpm] = useState<number>(120); // 120 bpm = 2 beats/sec
  const [isAudioActive, setIsAudioActive] = useState<boolean>(false);
  const [hasCopiedPython, setHasCopiedPython] = useState<boolean>(false);

  // Selected state for inspection
  const [selectedSimbolo, setSelectedSimbolo] = useState<string>('A');
  const [selectedSilaba, setSelectedSilaba] = useState<string>('BA');
  const [customInput, setCustomInput] = useState<string>('DA');

  // Audio Context Ref
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  const totalPalindromo = PALINDROMO_35_SECUENCIA.length; // 69
  const currentSilaba = PALINDROMO_35_SECUENCIA[stepIndex % totalPalindromo];
  const isVuelta = stepIndex % totalPalindromo >= 35;
  const currentSilabaInfo = codificarSilaba35(currentSilaba);

  // 4x4 state and 4/4 rhythm pulse
  const info4x4 = estado4x4Rgb(stepIndex);
  const currentPulso = pulso4x4Rgb(stepIndex);
  const pulsoAmplitud = 1.0 - 0.12 * currentPulso;

  // Animation Loop for Stepping
  useEffect(() => {
    if (!isPlaying) return;
    const intervalMs = (60 / tempoBpm) * 500; // sub-pulse step
    const timer = setInterval(() => {
      setStepIndex((prev) => (prev + 1) % totalPalindromo);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [isPlaying, tempoBpm, totalPalindromo]);

  // Web Audio Synth for 528 Hz carrier with 4/4 rhythmic envelope modulation
  useEffect(() => {
    if (!isAudioActive) return;

    let ctx: AudioContext | null = null;
    let osc: OscillatorNode | null = null;
    let gain: GainNode | null = null;

    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      osc = ctx.createOscillator();
      gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(FRECUENCIA_528_HZ, ctx.currentTime);

      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.08 * pulsoAmplitud, ctx.currentTime + 0.05);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();

      oscRef.current = osc;
      gainRef.current = gain;
    } catch {
      safeCloseAudioContext(ctx);
      ctx = null;
      osc = null;
      gain = null;
    }

    return () => {
      if (!ctx) return;
      const localCtx = ctx;
      const localOsc = osc;
      const localGain = gain;

      try {
        if (localGain && localCtx.state !== 'closed') {
          localGain.gain.setTargetAtTime(0.0001, localCtx.currentTime, 0.03);
        }
      } catch {
        // ignore
      }

      window.setTimeout(() => {
        if (localOsc) {
          try {
            localOsc.stop();
            localOsc.disconnect();
          } catch {
            // ignore
          }
        }
        safeCloseAudioContext(localCtx);
        if (audioCtxRef.current === localCtx) audioCtxRef.current = null;
        if (oscRef.current === localOsc) oscRef.current = null;
        if (gainRef.current === localGain) gainRef.current = null;
      }, 50);
    };
  }, [isAudioActive]);

  // Modulate Web Audio gain when pulse changes
  useEffect(() => {
    if (isAudioActive && gainRef.current && audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
      const targetGain = 0.09 * pulsoAmplitud;
      gainRef.current.gain.setTargetAtTime(targetGain, audioCtxRef.current.currentTime, 0.02);
    }
  }, [stepIndex, pulsoAmplitud, isAudioActive]);

  // Generate and Download WAV File
  const handleDownloadWav = () => {
    const rawBuffer = generarRitmo528(4.0, FRECUENCIA_528_HZ, 44100);
    const wavArrayBuffer = exportToWav(rawBuffer, 44100);
    const blob = new Blob([wavArrayBuffer], { type: 'audio/wav' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'photonic_528_4x4_31_35.wav';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Copy Python Script
  const handleCopyPython = () => {
    const script = generatePhotonicRgb31Articulacion7x5Script(params);
    navigator.clipboard.writeText(script);
    setHasCopiedPython(true);
    setTimeout(() => setHasCopiedPython(false), 2000);
  };

  // Download Python Script
  const handleDownloadPython = () => {
    const script = generatePhotonicRgb31Articulacion7x5Script(params);
    const blob = new Blob([script], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'photonic_rgb31_articulacion_7x5_528hz.py';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Safe syllable decoding for inspector
  let customSyllableInfo: ReturnType<typeof codificarSilaba35> | null = null;
  try {
    if (customInput.trim().length === 2) {
      customSyllableInfo = codificarSilaba35(customInput.trim());
    }
  } catch {
    customSyllableInfo = null;
  }

  return (
    <div id="photonic-rgb31-articulacion-module" className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 space-y-6 shadow-xl">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-gradient-to-br from-yellow-500/20 to-emerald-500/20 border border-yellow-500/40 rounded-xl text-yellow-400">
            <Lightbulb className="w-6 h-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold text-white tracking-wide">
                PHOTONIC 40×40 — MÓDULO RGB 31 + ARTICULACIÓN 7×5
              </h2>
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono border border-emerald-500/30">
                528 Hz • 4×4 • 4/4
              </span>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-yellow-500/20 text-yellow-300 font-mono border border-yellow-500/30">
                28 W + RGB = 31
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              4 bombillas × 7 W simbólicos (28 W) + 3 canales RGB = 31 unidades • 7 consonantes × 5 vocales = 35 combinaciones • Sincronizado a ciclo 4×4 y portadora 528 Hz
            </p>
          </div>
        </div>

        {/* Global Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
              isPlaying
                ? 'bg-amber-600 text-white border-amber-500 shadow-md shadow-amber-900/30'
                : 'bg-emerald-600 text-white border-emerald-500 hover:bg-emerald-500'
            }`}
          >
            {isPlaying ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? 'Pausar Reloj' : 'Iniciar Reloj'}</span>
          </button>

          <button
            onClick={() => setIsAudioActive(!isAudioActive)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
              isAudioActive
                ? 'bg-cyan-600 text-white border-cyan-500 shadow-md shadow-cyan-900/30'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
            }`}
          >
            {isAudioActive ? <Volume2 className="w-3.5 h-3.5 text-cyan-200 animate-pulse" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>{isAudioActive ? 'Audio 528 Hz Activo' : 'Sonar 528 Hz'}</span>
          </button>

          <button
            onClick={handleDownloadWav}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 text-emerald-300 border border-emerald-700/60 hover:bg-emerald-950/40 transition-all cursor-pointer"
            title="Genera y descarga un archivo WAV mono a 44100 Hz con la portadora 528 Hz y envolvente 4/4"
          >
            <FileAudio className="w-3.5 h-3.5 text-emerald-400" />
            <span>Descargar WAV</span>
          </button>

          <button
            onClick={handleCopyPython}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700 transition-all cursor-pointer"
            title="Copiar script de Python"
          >
            {hasCopiedPython ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{hasCopiedPython ? 'Copiado' : 'Python'}</span>
          </button>

          <button
            onClick={handleDownloadPython}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700 transition-all cursor-pointer"
            title="Descargar script .py"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Synchronized Metrics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-2.5 space-y-0.5">
          <span className="text-[10px] uppercase text-slate-500 font-mono tracking-wider">Paso Palíndromo</span>
          <div className="text-base font-bold font-mono text-emerald-300 flex items-center gap-1.5">
            <span>{stepIndex + 1}</span>
            <span className="text-xs text-slate-500 font-normal">/ {totalPalindromo}</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded font-sans font-semibold ${isVuelta ? 'bg-purple-900/60 text-purple-300' : 'bg-emerald-900/60 text-emerald-300'}`}>
              {isVuelta ? 'Vuelta ↺' : 'Ida ↻'}
            </span>
          </div>
        </div>

        <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-2.5 space-y-0.5">
          <span className="text-[10px] uppercase text-slate-500 font-mono tracking-wider">Sílaba Actual</span>
          <div className="text-base font-bold font-mono text-yellow-300 flex items-center gap-1.5">
            <span>{currentSilaba}</span>
            <span className="text-xs text-slate-500 font-normal">(#{currentSilabaInfo.indice35})</span>
          </div>
        </div>

        <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-2.5 space-y-0.5">
          <span className="text-[10px] uppercase text-slate-500 font-mono tracking-wider">Estado 4×4</span>
          <div className="text-base font-bold font-mono text-cyan-300 flex items-center gap-1.5">
            <span>F{info4x4.fila}, C{info4x4.columna}</span>
            <span className="text-xs text-slate-500 font-normal">[{info4x4.indice}]</span>
          </div>
        </div>

        <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-2.5 space-y-0.5">
          <span className="text-[10px] uppercase text-slate-500 font-mono tracking-wider">Compás 4/4</span>
          <div className="text-base font-bold font-mono text-amber-300 flex items-center gap-1.5">
            <span>Pulso {currentPulso + 1}/4</span>
            <span className="text-xs text-slate-500 font-normal">({pulsoAmplitud.toFixed(2)})</span>
          </div>
        </div>

        <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-2.5 space-y-0.5">
          <span className="text-[10px] uppercase text-slate-500 font-mono tracking-wider">Portadora</span>
          <div className="text-base font-bold font-mono text-teal-300">
            528.0 <span className="text-xs text-slate-500 font-normal">Hz</span>
          </div>
        </div>

        <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-2.5 space-y-0.5">
          <span className="text-[10px] uppercase text-slate-500 font-mono tracking-wider">Tempo / BPM</span>
          <div className="flex items-center gap-2">
            <span className="text-base font-bold font-mono text-slate-200">{tempoBpm}</span>
            <input
              type="range"
              min={60}
              max={240}
              value={tempoBpm}
              onChange={(e) => setTempoBpm(parseInt(e.target.value))}
              className="w-16 h-1 bg-slate-800 rounded accent-emerald-500 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Main Grid: 31 Symbolic Units (28W + RGB) */}
      <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-2">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-yellow-400" />
            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
              1. ALFABETO EXPERIMENTAL DE 31 UNIDADES (4 BOMBILLAS × 7 W = 28 W + 3 CANALES RGB)
            </h3>
          </div>
          <span className="text-[11px] text-slate-400 font-mono">
            Símbolo seleccionado: <strong className="text-yellow-300 font-bold">{selectedSimbolo}</strong> ({MAPA_RGB_31[selectedSimbolo]?.tipo === 'W' ? `Bombilla ${MAPA_RGB_31[selectedSimbolo]?.bombilla} • ${MAPA_RGB_31[selectedSimbolo]?.vatios}W` : `Canal ${MAPA_RGB_31[selectedSimbolo]?.canal}`})
          </span>
        </div>

        {/* 4 Bombillas × 7 W Container */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {[1, 2, 3, 4].map((b) => {
            const simbolosBombilla = ALFABETO_31_SIMBOLOS.slice((b - 1) * 7, b * 7);
            return (
              <div key={b} className="bg-slate-900/80 border border-slate-800 rounded-lg p-2.5 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono text-amber-400/90 border-b border-slate-800/60 pb-1">
                  <span className="flex items-center gap-1 font-semibold">
                    <Lightbulb className="w-3.5 h-3.5 text-yellow-400" />
                    Bombilla #{b}
                  </span>
                  <span className="text-[10px] text-slate-500">7 W (1W..7W)</span>
                </div>

                <div className="grid grid-cols-7 gap-1 text-center">
                  {simbolosBombilla.map((sim, idx) => {
                    const nivelVatio = idx + 1;
                    const isSelected = selectedSimbolo === sim;
                    const isPartOfActiveSyllable = currentSilaba.includes(sim);

                    return (
                      <button
                        key={sim}
                        onClick={() => setSelectedSimbolo(sim)}
                        className={`py-1.5 px-0.5 rounded transition-all cursor-pointer flex flex-col items-center justify-center border ${
                          isSelected
                            ? 'bg-amber-500 text-slate-950 font-bold border-yellow-300 shadow-md shadow-yellow-500/30'
                            : isPartOfActiveSyllable
                            ? 'bg-yellow-500/20 border-yellow-500/60 text-yellow-300 font-bold animate-pulse'
                            : 'bg-slate-950/60 hover:bg-slate-800 text-slate-300 border-slate-800/70'
                        }`}
                        title={`Símbolo ${sim} - Bombilla ${b}, ${nivelVatio}W (Índice ${(b - 1) * 7 + idx})`}
                      >
                        <span className="text-xs font-bold">{sim}</span>
                        <span className="text-[8px] font-mono text-slate-500 opacity-80">{nivelVatio}W</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* 3 Canales RGB Container */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-2.5 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-slate-300 border-b border-slate-800/60 pb-1">
            <span className="flex items-center gap-1.5 font-semibold text-cyan-300">
              <Layers className="w-3.5 h-3.5 text-cyan-400" />
              Canales RGB Simbólicos (+3 Símbolos de Puntuación Experimental = 31 Total)
            </span>
            <span className="text-[10px] text-slate-500">Valor Unitario = 1</span>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[
              { canal: 'R', simbolo: '.', nombre: 'Pausa', colorClass: 'border-rose-500/50 text-rose-400 bg-rose-950/30 hover:bg-rose-900/40', activeClass: 'bg-rose-600 text-white border-rose-400' },
              { canal: 'G', simbolo: ',', nombre: 'Separación', colorClass: 'border-emerald-500/50 text-emerald-400 bg-emerald-950/30 hover:bg-emerald-900/40', activeClass: 'bg-emerald-600 text-white border-emerald-400' },
              { canal: 'B', simbolo: '·', nombre: 'Articulación', colorClass: 'border-sky-500/50 text-sky-400 bg-sky-950/30 hover:bg-sky-900/40', activeClass: 'bg-sky-600 text-white border-sky-400' },
            ].map((c) => {
              const isSelected = selectedSimbolo === c.simbolo;
              return (
                <button
                  key={c.canal}
                  onClick={() => setSelectedSimbolo(c.simbolo)}
                  className={`p-2 rounded-lg border flex items-center justify-between transition-all cursor-pointer ${
                    isSelected ? c.activeClass : c.colorClass
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-base font-bold font-mono">{c.simbolo}</span>
                    <span className="text-xs font-sans font-medium">{c.nombre}</span>
                  </div>
                  <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-slate-900/80 border border-slate-700">
                    Canal {c.canal}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Matrix 7×5 = 35 Articulation States */}
      <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-2">
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-emerald-400" />
            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
              2. MATRIZ DE ARTICULACIÓN 7×5 (7 CONSONANTES × 5 VOCALES = 35 COMBINACIONES)
            </h3>
          </div>
          <span className="text-[11px] text-slate-400 font-mono">
            Sílaba seleccionada: <strong className="text-emerald-400 font-bold">{selectedSilaba}</strong>
          </span>
        </div>

        {/* 7x5 Interactive Grid */}
        <div className="overflow-x-auto">
          <table className="w-full text-center border-collapse">
            <thead>
              <tr className="border-b border-slate-800">
                <th className="p-2 text-xs font-mono text-slate-500 uppercase">Cons \ Voc</th>
                {VOCALES_5.map((vocal) => (
                  <th key={vocal} className="p-2 text-xs font-bold font-mono text-cyan-300">
                    {vocal}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {CONSONANTES_7.map((consonante, filaIdx) => (
                <tr key={consonante} className="border-b border-slate-900 hover:bg-slate-900/30">
                  <td className="p-2 text-xs font-bold font-mono text-yellow-400 border-r border-slate-800/60">
                    {consonante}
                  </td>
                  {VOCALES_5.map((vocal, colIdx) => {
                    const silaba = consonante + vocal;
                    const indice35 = filaIdx * 5 + colIdx;
                    const isActive = currentSilaba === silaba;
                    const isSelected = selectedSilaba === silaba;

                    return (
                      <td key={vocal} className="p-1">
                        <button
                          onClick={() => {
                            setSelectedSilaba(silaba);
                            setCustomInput(silaba);
                          }}
                          className={`w-full py-2 px-1 rounded-md text-xs font-mono font-bold transition-all cursor-pointer border ${
                            isActive
                              ? 'bg-emerald-500 text-slate-950 border-emerald-300 shadow-md shadow-emerald-500/40 scale-105'
                              : isSelected
                              ? 'bg-cyan-600 text-white border-cyan-400 shadow-sm'
                              : 'bg-slate-900/70 hover:bg-slate-800 text-slate-300 border-slate-800/80'
                          }`}
                          title={`Sílaba ${silaba} (Fila ${filaIdx}, Columna ${colIdx}, Estado #${indice35})`}
                        >
                          <div>{silaba}</div>
                          <div className="text-[9px] font-normal opacity-70">#{indice35}</div>
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Palindrome 35 Track (69 States: 35 Out + 34 Back) */}
      <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-2">
          <div className="flex items-center gap-2">
            <ArrowLeftRight className="w-4 h-4 text-purple-400" />
            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
              3. PISTA DEL PALÍNDROMO 35 (69 ESTADOS: 35 IDA + 34 VUELTA EN ESPEJO)
            </h3>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono">
            <span className="text-slate-400">Paso actual:</span>
            <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-emerald-300 font-bold">
              {stepIndex + 1} / 69
            </span>
          </div>
        </div>

        {/* Scrollable Palindrome Sequence Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-2 px-1 scrollbar-thin">
          {PALINDROMO_35_SECUENCIA.map((silaba, pIdx) => {
            const isCurrent = (stepIndex % totalPalindromo) === pIdx;
            const isVueltaItem = pIdx >= 35;

            return (
              <button
                key={pIdx}
                onClick={() => {
                  setStepIndex(pIdx);
                  setSelectedSilaba(silaba);
                }}
                className={`shrink-0 px-2 py-1.5 rounded text-xs font-mono font-semibold transition-all border cursor-pointer ${
                  isCurrent
                    ? 'bg-yellow-400 text-slate-950 font-bold border-yellow-200 scale-110 shadow-md shadow-yellow-500/40 z-10'
                    : isVueltaItem
                    ? 'bg-purple-950/40 border-purple-900/60 text-purple-300 hover:bg-purple-900/40'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800'
                }`}
                title={`Paso ${pIdx + 1}: ${silaba} (${isVueltaItem ? 'Vuelta' : 'Ida'})`}
              >
                <div>{silaba}</div>
                <div className="text-[8px] opacity-70">#{pIdx + 1}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4x4 Grid & 4/4 Beat Rhythm Synchronizer */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* 4x4 (16 states) visual matrix */}
        <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
            <span className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-cyan-400" />
              Ciclo 4×4 (16 Estados del Frame)
            </span>
            <span className="text-[11px] font-mono text-cyan-300">
              Estado #{info4x4.indice}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {Array.from({ length: 16 }).map((_, idx) => {
              const fila = Math.floor(idx / 4);
              const col = idx % 4;
              const isCurrent = info4x4.indice === idx;

              return (
                <div
                  key={idx}
                  className={`p-2.5 rounded-lg border text-center font-mono transition-all ${
                    isCurrent
                      ? 'bg-cyan-500 text-slate-950 border-cyan-300 font-bold shadow-md shadow-cyan-500/40 scale-105'
                      : 'bg-slate-900/80 border-slate-800 text-slate-400'
                  }`}
                >
                  <div className="text-xs">[{fila},{col}]</div>
                  <div className="text-[10px] opacity-70">#{idx}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 4/4 Beat Rhythm Envelope (1.0 - 0.12 * p) */}
        <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
            <span className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-amber-400" />
              Compás 4/4 y Envolvente Rítmica
            </span>
            <span className="text-[11px] font-mono text-amber-300">
              Pulso {currentPulso + 1}/4
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {[0, 1, 2, 3].map((p) => {
              const amp = 1.0 - 0.12 * p;
              const isCurrent = currentPulso === p;

              return (
                <div
                  key={p}
                  className={`p-2.5 rounded-lg border text-center font-mono transition-all flex flex-col justify-between ${
                    isCurrent
                      ? 'bg-amber-500 text-slate-950 border-amber-300 font-bold shadow-md shadow-amber-500/40 scale-105'
                      : 'bg-slate-900/80 border-slate-800 text-slate-400'
                  }`}
                >
                  <div className="text-xs">Pulso {p + 1}</div>
                  <div className="my-2 h-12 flex items-end justify-center">
                    <div
                      className={`w-4 rounded-t transition-all ${isCurrent ? 'bg-slate-950' : 'bg-amber-400/50'}`}
                      style={{ height: `${amp * 100}%` }}
                    />
                  </div>
                  <div className="text-[10px] opacity-80">{amp.toFixed(2)}x</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Interactive Symbol / Syllable Inspector */}
      <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
          <span className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
            <Code className="w-3.5 h-3.5 text-yellow-400" />
            Decodificador Simbólico y Articulatorio en Vivo
          </span>
          <span className="text-[11px] text-slate-500">Funciones: codificar_simbolo() y codificar_silaba()</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
          {/* Symbol decoder display */}
          <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-lg space-y-2">
            <span className="text-[11px] text-slate-400 block font-sans font-semibold">Decodificación Símbolo 31:</span>
            {MAPA_RGB_31[selectedSimbolo] ? (
              <div className="space-y-1">
                <div>Símbolo: <strong className="text-yellow-300 text-sm">'{selectedSimbolo}'</strong></div>
                <div>Índice: <strong className="text-white">{MAPA_RGB_31[selectedSimbolo].indice}</strong> / 31</div>
                <div>Tipo: <strong className="text-emerald-400">{MAPA_RGB_31[selectedSimbolo].tipo}</strong></div>
                {MAPA_RGB_31[selectedSimbolo].tipo === 'W' ? (
                  <>
                    <div>Bombilla: <strong className="text-amber-300">#{MAPA_RGB_31[selectedSimbolo].bombilla}</strong></div>
                    <div>Vatios: <strong className="text-cyan-300">{MAPA_RGB_31[selectedSimbolo].vatios} W</strong></div>
                  </>
                ) : (
                  <>
                    <div>Canal RGB: <strong className="text-rose-400">{MAPA_RGB_31[selectedSimbolo].canal}</strong></div>
                    <div>Valor: <strong className="text-cyan-300">{MAPA_RGB_31[selectedSimbolo].valor}</strong></div>
                  </>
                )}
              </div>
            ) : (
              <div className="text-rose-400">Símbolo no encontrado</div>
            )}
          </div>

          {/* Syllable decoder display with custom input */}
          <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-lg space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-400 font-sans font-semibold">Decodificación Sílaba 35:</span>
              <input
                type="text"
                maxLength={2}
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value.toUpperCase())}
                placeholder="Ej. MA"
                className="w-16 px-2 py-0.5 rounded bg-slate-950 border border-slate-700 text-yellow-300 font-mono text-center font-bold uppercase"
              />
            </div>

            {customSyllableInfo ? (
              <div className="space-y-1">
                <div>Sílaba: <strong className="text-emerald-400 text-sm">{customSyllableInfo.silaba}</strong></div>
                <div>Consonante: <strong className="text-yellow-300">{customSyllableInfo.consonante}</strong> (Fila {customSyllableInfo.fila})</div>
                <div>Vocal: <strong className="text-cyan-300">{customSyllableInfo.vocal}</strong> (Columna {customSyllableInfo.columna})</div>
                <div>Índice 35: <strong className="text-white">#{customSyllableInfo.indice35}</strong> (0..34)</div>
              </div>
            ) : (
              <div className="text-slate-500 italic">
                Introduce una sílaba válida (Consonantes: B, C, D, F, G, M, N | Vocales: A, E, I, O, U)
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Model Integrity & Mathematical Note */}
      <div className="p-3.5 bg-slate-950/70 border border-slate-800/80 rounded-lg flex items-start gap-2.5 text-xs text-slate-400">
        <Shield className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
        <div>
          <strong className="text-slate-200">Arquitectura del Módulo:</strong> Este bloque experimental opera como un modelo sonoro/simbólico desacoplado. Mantiene intacta la portadora de <span className="text-teal-300 font-mono">528 Hz</span>, el reloj <span className="text-cyan-300 font-mono">4×4 (16 estados)</span> y el compás <span className="text-amber-300 font-mono">4/4</span>. Sus 31 símbolos (28 W + 3 RGB) y 35 articulaciones (7×5) se integran directamente como una capa ortogonal sin perturbar los 26 centros ni el núcleo $16\times 16 \to 4\times 64$.
        </div>
      </div>
    </div>
  );
};
