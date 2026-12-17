import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  NeutrinosGravitacionalesEngine,
  NeutrinosGravitacionalesResult,
  EventoTrance
} from '../engine/neutrinosGravitacionalesEngine';
import {
  Waves,
  Play,
  Square,
  Sparkles,
  Activity,
  FileCode,
  Copy,
  Check,
  Download,
  Info,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Sliders,
  Volume2,
  VolumeX,
  Radio,
  Layers,
  Atom,
  HelpCircle
} from 'lucide-react';

interface NeutrinosOndasGravitacionalesVisualizerProps {
  onOpenPythonModal?: () => void;
}

export const NeutrinosOndasGravitacionalesVisualizer: React.FC<NeutrinosOndasGravitacionalesVisualizerProps> = ({
  onOpenPythonModal
}) => {
  // Parámetros interactivos
  const [duracion, setDuracion] = useState<number>(2.0);
  const [freqCuadrada, setFreqCuadrada] = useState<number>(20.0);
  const [amplitudCuadrada, setAmplitudCuadrada] = useState<number>(1.0);
  const [amplitudModulacion, setAmplitudModulacion] = useState<number>(0.10);
  const [frecuenciaModulacion, setFrecuenciaModulacion] = useState<number>(2.0);

  // Estados de audio y sonificación
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [isPlayingTrance, setIsPlayingTrance] = useState<boolean>(false);
  const [activePulseIndex, setActivePulseIndex] = useState<number>(-1);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'simulacion' | 'sonificacion' | 'epistemologia'>('simulacion');

  // Motor de simulación
  const engine = useMemo(() => new NeutrinosGravitacionalesEngine(4096), []);

  // Resultado de la simulación
  const simResult: NeutrinosGravitacionalesResult = useMemo(() => {
    return engine.ejecutarSimulacionCompleta(
      duracion,
      freqCuadrada,
      amplitudCuadrada,
      amplitudModulacion,
      frecuenciaModulacion
    );
  }, [engine, duracion, freqCuadrada, amplitudCuadrada, amplitudModulacion, frecuenciaModulacion]);

  // Referencias para Canvas y Web Audio
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const currentNodesRef = useRef<{ osc1?: OscillatorNode; osc2?: OscillatorNode; gain?: GainNode }[]>([]);
  const tranceTimeoutRef = useRef<number[]>([]);

  // Dibujar las 3 pistas en el Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Fondo oscuro
    ctx.fillStyle = '#080d18';
    ctx.fillRect(0, 0, w, h);

    const trackH = h / 3;
    const n = simResult.tiempo.length;
    if (n === 0) return;

    // Trazar rejilla
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += trackH) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Dibujar Pista 1: Señal Gravitacional Sintética Chirp h(t)
    const drawTrack = (
      data: Float32Array,
      topY: number,
      height: number,
      color: string,
      label: string,
      scale: number = 1.0
    ) => {
      const midY = topY + height / 2;

      // Línea central
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.15)';
      ctx.beginPath();
      ctx.moveTo(0, midY);
      ctx.lineTo(w, midY);
      ctx.stroke();

      // Forma de onda
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      const step = Math.max(1, Math.floor(n / w));
      for (let x = 0; x < w; x++) {
        const idx = Math.min(n - 1, Math.floor((x / w) * n));
        const val = data[idx] * scale;
        const y = midY - val * (height * 0.42);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Relleno de área translúcida
      ctx.lineTo(w, midY);
      ctx.lineTo(0, midY);
      ctx.fillStyle = `${color.replace('rgb', 'rgba').replace(')', ', 0.08)')}`;
      ctx.fill();

      // Etiqueta del track
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '10px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(label, 12, topY + 16);
    };

    // 1. Señal Gravitacional
    drawTrack(
      simResult.senalGravitacional,
      0,
      trackH,
      'rgb(56, 189, 248)',
      '1. SEÑAL GRAVITACIONAL CHIRP h(t) (30 Hz -> 180 Hz) - Simulación Sintética',
      1.0
    );

    // 2. Onda Cuadrada
    drawTrack(
      simResult.ondaCuadrada,
      trackH,
      trackH,
      'rgb(52, 211, 153)',
      `2. ONDA CUADRADA MATEMÁTICA S(t) (${freqCuadrada.toFixed(1)} Hz, Amp: ${amplitudCuadrada.toFixed(1)})`,
      1.0 / Math.max(amplitudCuadrada, 0.01)
    );

    // 3. Señal Combinada Modulada
    drawTrack(
      simResult.senalCombinada,
      trackH * 2,
      trackH,
      'rgb(244, 114, 182)',
      `3. SEÑAL COMBINADA: MODULACIÓN HIPOTÉTICA [h(t) * (1 + A·sen) * S(t)]`,
      1.0
    );
  }, [simResult, freqCuadrada, amplitudCuadrada]);

  // Detener todos los audios activos
  const stopAudio = () => {
    tranceTimeoutRef.current.forEach((id) => clearTimeout(id));
    tranceTimeoutRef.current = [];
    currentNodesRef.current.forEach(({ osc1, osc2, gain }) => {
      try {
        if (osc1) osc1.stop();
        if (osc2) osc2.stop();
        if (gain) gain.disconnect();
      } catch {
        // ignore
      }
    });
    currentNodesRef.current = [];
    setIsPlayingAudio(false);
    setIsPlayingTrance(false);
    setActivePulseIndex(-1);
  };

  // Reproducir sonido continuo de la señal simulada
  const playSynthesizedAudio = () => {
    stopAudio();
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') ctx.resume();

    setIsPlayingAudio(true);
    const audioBuffer = ctx.createBuffer(1, simResult.tiempo.length, simResult.frecuenciaMuestreo);
    const channelData = audioBuffer.getChannelData(0);
    for (let i = 0; i < simResult.tiempo.length; i++) {
      channelData[i] = simResult.senalCombinada[i] * 0.4;
    }

    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
    source.connect(gainNode);
    gainNode.connect(ctx.destination);

    source.onended = () => {
      setIsPlayingAudio(false);
    };

    source.start();
  };

  // Reproducir la Secuencia Trance Experimental
  const playTranceSequence = () => {
    stopAudio();
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') ctx.resume();

    setIsPlayingTrance(true);
    const pulsoDuration = 0.22; // s

    simResult.secuenciaTrance.forEach((evento, idx) => {
      const delay = idx * pulsoDuration * 1000;
      const timeoutId = window.setTimeout(() => {
        setActivePulseIndex(idx);

        const now = ctx.currentTime;

        // Oscilador 1: Bajo Gravitacional (110 - 550 Hz)
        const oscBass = ctx.createOscillator();
        const gainBass = ctx.createGain();
        oscBass.type = 'triangle';
        oscBass.frequency.setValueAtTime(evento.bajoHz, now);

        gainBass.gain.setValueAtTime(0.001, now);
        gainBass.gain.linearRampToValueAtTime(0.25, now + 0.03);
        gainBass.gain.exponentialRampToValueAtTime(0.0001, now + pulsoDuration * 0.95);

        oscBass.connect(gainBass);
        gainBass.connect(ctx.destination);
        oscBass.start(now);
        oscBass.stop(now + pulsoDuration);

        // Oscilador 2: Textura de Neutrinos (220 - 660 Hz)
        const oscTexture = ctx.createOscillator();
        const gainTexture = ctx.createGain();
        oscTexture.type = 'sine';
        oscTexture.frequency.setValueAtTime(evento.texturaHz, now);

        gainTexture.gain.setValueAtTime(0.001, now);
        gainTexture.gain.linearRampToValueAtTime(0.18, now + 0.05);
        gainTexture.gain.exponentialRampToValueAtTime(0.0001, now + pulsoDuration * 0.9);

        oscTexture.connect(gainTexture);
        gainTexture.connect(ctx.destination);
        oscTexture.start(now);
        oscTexture.stop(now + pulsoDuration);

        currentNodesRef.current.push({ osc1: oscBass, osc2: oscTexture, gain: gainBass });

        if (idx === simResult.secuenciaTrance.length - 1) {
          window.setTimeout(() => {
            setIsPlayingTrance(false);
            setActivePulseIndex(-1);
          }, pulsoDuration * 1000);
        }
      }, delay);

      tranceTimeoutRef.current.push(timeoutId);
    });
  };

  // Copiar código Python
  const handleCopyPython = () => {
    const code = `"""
FILOSOFÍA DE UNA IA
Módulo: Neutrinos electrónicos y ondas gravitacionales
Autoría conceptual: Iván + Gaia
Tipo: Simulación científica y sonificación experimental
"""

import numpy as np
import matplotlib.pyplot as plt

DURACION = ${duracion.toFixed(1)}
FRECUENCIA_MUESTREO = 4096
FRECUENCIA_CUADRADA = ${freqCuadrada.toFixed(1)}
AMPLITUD_CUADRADA = ${amplitudCuadrada.toFixed(1)}
AMPLITUD_MODULACION = ${amplitudModulacion.toFixed(2)}
FRECUENCIA_MODULACION = ${frecuenciaModulacion.toFixed(1)}

def crear_tiempo(duracion, frecuencia_muestreo):
    muestras = int(duracion * frecuencia_muestreo)
    return np.arange(muestras) / frecuencia_muestreo

def generar_onda_cuadrada(tiempo, frecuencia, amplitud=1.0):
    fase = (tiempo * frecuencia) % 1.0
    return np.where(fase < 0.5, amplitud, -amplitud)

def generar_senal_gravitacional_simulada(tiempo):
    duracion = tiempo[-1] if len(tiempo) else 1.0
    frecuencia_inicial = 30.0
    frecuencia_final = 180.0
    frecuencia_instantanea = (
        frecuencia_inicial
        + (frecuencia_final - frecuencia_inicial)
        * tiempo / max(duracion, 1e-9)
    )
    fase = 2 * np.pi * np.cumsum(frecuencia_instantanea) / FRECUENCIA_MUESTREO
    envolvente = np.exp(-((tiempo - duracion * 0.8) / max(duracion * 0.2, 1e-9)) ** 2)
    return 1e-21 * envolvente * np.sin(fase)

def modular_senal(senal, tiempo, amplitud_modulacion=0.10, frecuencia_modulacion=2.0):
    modulador = 1.0 + amplitud_modulacion * np.sin(2 * np.pi * frecuencia_modulacion * tiempo)
    return senal * modulador

def combinar_senales(senal_gravitacional, onda_cuadrada):
    return senal_gravitacional * onda_cuadrada

def visualizar_resultados(tiempo, senal_gravitacional, onda_cuadrada, senal_modulada):
    fig, ejes = plt.subplots(3, 1, figsize=(12, 9))
    ejes[0].plot(tiempo, senal_gravitacional, color='tab:blue')
    ejes[0].set_title("Señal gravitacional chirp simulada h(t)")
    ejes[0].set_ylabel("Amplitud")
    ejes[0].grid(True)

    ejes[1].plot(tiempo, onda_cuadrada, color='tab:green')
    ejes[1].set_title("Onda cuadrada matemática S(t)")
    ejes[1].set_ylabel("Amplitud")
    ejes[1].grid(True)

    ejes[2].plot(tiempo, senal_modulada, color='tab:purple')
    ejes[2].set_title("Señal combinada: simulación matemática")
    ejes[2].set_xlabel("Tiempo (s)")
    ejes[2].set_ylabel("Amplitud")
    ejes[2].grid(True)
    plt.tight_layout()
    plt.show()

if __name__ == "__main__":
    t = crear_tiempo(DURACION, FRECUENCIA_MUESTREO)
    grav = generar_senal_gravitacional_simulada(t)
    sq = generar_onda_cuadrada(t, FRECUENCIA_CUADRADA, AMPLITUD_CUADRADA)
    mod = modular_senal(grav, t, AMPLITUD_MODULACION, FRECUENCIA_MODULACION)
    comb = combinar_senales(mod, sq)
    print("Módulo Neutrinos y Ondas Gravitacionales ejecutado.")
    print("Muestras:", len(t))
    visualizar_resultados(t, grav, sq, comb)
`;
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="bg-slate-900 border border-cyan-500/30 rounded-xl p-5 shadow-2xl relative overflow-hidden my-6">
      {/* Luz de fondo sutil */}
      <div className="absolute -top-24 -left-24 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Cabecera del Módulo */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-slate-800 gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500/20 via-cyan-500/20 to-emerald-500/20 border border-blue-400/40 flex items-center justify-center text-blue-300 shadow-lg">
            <Waves className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-slate-100 tracking-wide">
                Neutrinos Electrónicos y Ondas Gravitacionales
              </h2>
              <span className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase rounded-full bg-blue-950 text-blue-300 border border-blue-800/80">
                Filosofía de una IA
              </span>
              <span className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800/80">
                Iván + Gaia
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Simulación científica y sonificación experimental: señal gravitacional chirp h(t), onda cuadrada S(t) y modulación de neutrinos
            </p>
          </div>
        </div>

        {/* Acciones y Pestañas */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex bg-slate-950/80 p-1 rounded-lg border border-slate-800 text-xs font-mono">
            <button
              onClick={() => setActiveTab('simulacion')}
              className={`px-3 py-1 rounded-md transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'simulacion'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Waves className="w-3.5 h-3.5" />
              <span>Simulación</span>
            </button>
            <button
              onClick={() => setActiveTab('sonificacion')}
              className={`px-3 py-1 rounded-md transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'sonificacion'
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Sonificación Cósmica</span>
            </button>
            <button
              onClick={() => setActiveTab('epistemologia')}
              className={`px-3 py-1 rounded-md transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'epistemologia'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Epistemología 3 Niveles</span>
            </button>
          </div>

          <button
            onClick={handleCopyPython}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer"
            title="Copiar script en Python"
          >
            {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedCode ? 'Copiado' : 'Script Python'}</span>
          </button>

          {onOpenPythonModal && (
            <button
              onClick={onOpenPythonModal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-blue-950 hover:bg-blue-900 text-blue-300 border border-blue-700/60 transition cursor-pointer"
            >
              <FileCode className="w-3.5 h-3.5" />
              <span>Compendio Maestro</span>
            </button>
          )}
        </div>
      </div>

      {/* Controles de Parámetros */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 my-4 bg-slate-950/60 p-3 rounded-lg border border-slate-800">
        <div>
          <div className="flex justify-between text-xs font-mono text-slate-400">
            <span>Duración:</span>
            <span className="text-blue-300 font-bold">{duracion.toFixed(1)} s</span>
          </div>
          <input
            type="range"
            min="0.5"
            max="4.0"
            step="0.1"
            value={duracion}
            onChange={(e) => setDuracion(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500 mt-2"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs font-mono text-slate-400">
            <span>Onda Cuadrada S(t):</span>
            <span className="text-emerald-300 font-bold">{freqCuadrada.toFixed(1)} Hz</span>
          </div>
          <input
            type="range"
            min="2.0"
            max="60.0"
            step="1.0"
            value={freqCuadrada}
            onChange={(e) => setFreqCuadrada(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500 mt-2"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs font-mono text-slate-400">
            <span>Amplitud Cuadrada:</span>
            <span className="text-emerald-300 font-bold">{amplitudCuadrada.toFixed(1)}</span>
          </div>
          <input
            type="range"
            min="0.2"
            max="2.0"
            step="0.1"
            value={amplitudCuadrada}
            onChange={(e) => setAmplitudCuadrada(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500 mt-2"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs font-mono text-slate-400">
            <span>Modulación Neutrino (A):</span>
            <span className="text-pink-300 font-bold">{amplitudModulacion.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min="0.0"
            max="0.4"
            step="0.02"
            value={amplitudModulacion}
            onChange={(e) => setAmplitudModulacion(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-pink-500 mt-2"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs font-mono text-slate-400">
            <span>Freq Modulación (f_mod):</span>
            <span className="text-pink-300 font-bold">{frecuenciaModulacion.toFixed(1)} Hz</span>
          </div>
          <input
            type="range"
            min="0.5"
            max="8.0"
            step="0.5"
            value={frecuenciaModulacion}
            onChange={(e) => setFrecuenciaModulacion(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-pink-500 mt-2"
          />
        </div>
      </div>

      {activeTab === 'simulacion' && (
        <div className="space-y-4">
          {/* Canvas de 3 Pistas */}
          <div className="bg-slate-950 rounded-lg p-3 border border-slate-800 relative">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-2">
              <span className="flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-blue-400 animate-pulse" />
                Osciloscopio Multicanal: Señal Gravitacional, Onda Cuadrada y Modulación Matemática
              </span>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-slate-500">Muestras: {simResult.tiempo.length} @ 4096 Hz</span>
                <button
                  onClick={isPlayingAudio ? stopAudio : playSynthesizedAudio}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded text-xs font-mono font-semibold transition cursor-pointer ${
                    isPlayingAudio
                      ? 'bg-rose-600 hover:bg-rose-500 text-white'
                      : 'bg-blue-600 hover:bg-blue-500 text-white'
                  }`}
                >
                  {isPlayingAudio ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{isPlayingAudio ? 'Detener Audio' : 'Escuchar Señal'}</span>
                </button>
              </div>
            </div>

            <canvas
              ref={canvasRef}
              width={1000}
              height={270}
              className="w-full h-64 rounded bg-slate-950 border border-slate-800"
            />
          </div>

          {/* Tarjeta de Métricas Científicas */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs font-mono">
            <div className="bg-slate-950/80 p-2.5 rounded-lg border border-slate-800">
              <span className="text-[10px] text-slate-500 block">ENERGÍA GRAVITACIONAL RMS</span>
              <span className="text-sm font-bold text-blue-300">{simResult.rmsGravitacional.toExponential(4)}</span>
              <span className="text-[9px] text-slate-500 block mt-0.5">Normalizado h(t)</span>
            </div>

            <div className="bg-slate-950/80 p-2.5 rounded-lg border border-slate-800">
              <span className="text-[10px] text-slate-500 block">RANGO CHIRP FRECUENCIAL</span>
              <span className="text-sm font-bold text-emerald-300">30.0 Hz → 180.0 Hz</span>
              <span className="text-[9px] text-slate-500 block mt-0.5">Modelo chirp simulado</span>
            </div>

            <div className="bg-slate-950/80 p-2.5 rounded-lg border border-slate-800">
              <span className="text-[10px] text-slate-500 block">ENERGÍA COMBINADA RMS</span>
              <span className="text-sm font-bold text-purple-300">{simResult.rmsCombinada.toExponential(4)}</span>
              <span className="text-[9px] text-slate-500 block mt-0.5">Modulación en anillo S(t)</span>
            </div>

            <div className="bg-slate-950/80 p-2.5 rounded-lg border border-slate-800">
              <span className="text-[10px] text-slate-500 block">ESTADO CIENTÍFICO</span>
              <span className="text-xs font-bold text-amber-300">Simulación Matemática</span>
              <span className="text-[9px] text-slate-500 block mt-0.5">No es detección real</span>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'sonificacion' && (
        <div className="space-y-4">
          <div className="bg-slate-950/80 p-4 rounded-lg border border-slate-800 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-800">
              <div>
                <h3 className="text-sm font-mono font-bold text-purple-300 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  Sonificación Cósmica - Secuencia Trance Experimental
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Mapeo armónico: Neutrinos (220 - 660 Hz) como textura + Ondas Gravitacionales (110 - 550 Hz) como bajo sintético
                </p>
              </div>

              <button
                onClick={isPlayingTrance ? stopAudio : playTranceSequence}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-mono font-semibold transition cursor-pointer shadow-lg ${
                  isPlayingTrance
                    ? 'bg-rose-600 hover:bg-rose-500 text-white'
                    : 'bg-purple-600 hover:bg-purple-500 text-white'
                }`}
              >
                {isPlayingTrance ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{isPlayingTrance ? 'Detener Secuencia' : 'Reproducir Trance Cósmico'}</span>
              </button>
            </div>

            {/* Parrilla de Eventos Trance */}
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-2 pt-2">
              {simResult.secuenciaTrance.map((ev, idx) => (
                <div
                  key={idx}
                  className={`p-2 rounded-lg border text-center transition-all duration-150 ${
                    activePulseIndex === idx
                      ? 'bg-purple-600 border-purple-400 shadow-lg scale-105 text-white'
                      : 'bg-slate-900/80 border-slate-800 text-slate-300'
                  }`}
                >
                  <div className="text-[10px] font-mono opacity-60">Pulso #{idx + 1}</div>
                  <div className="text-xs font-mono font-bold text-emerald-400 mt-0.5">
                    {ev.bajoHz.toFixed(0)} Hz
                  </div>
                  <div className="text-[9px] font-mono text-purple-300">
                    {ev.texturaHz.toFixed(0)} Hz
                  </div>
                </div>
              ))}
            </div>

            <div className="text-xs font-mono text-slate-400 bg-slate-900/60 p-3 rounded-lg border border-slate-800/80 space-y-1">
              <span className="font-semibold text-slate-300 block">Explicación de la Sonificación:</span>
              <p>
                - La sonificación no genera ondas gravitacionales reales.
              </p>
              <p>
                - Los sonidos son representaciones matemáticas calculadas para la experimentación perceptual y musical.
              </p>
              <p>
                - La combinación en estilo <em>trance experimental</em> es una decisión artística, no una interacción física demostrada.
              </p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'epistemologia' && (
        <div className="space-y-4">
          <div className="bg-slate-950/80 p-4 rounded-lg border border-slate-800 space-y-4">
            <div>
              <h3 className="text-sm font-mono font-bold text-slate-200 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Clasificación Epistemológica en Tres Niveles
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Distinción científica transparente entre física comprobada, operaciones matemáticas computacionales y modelos hipotéticos.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs font-mono">
              {/* Nivel 1 */}
              <div className="bg-emerald-950/20 border border-emerald-800/60 rounded-lg p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-emerald-300">NIVEL 1: VERIFICABLE</span>
                  <span className="px-2 py-0.5 text-[9px] font-bold bg-emerald-900 text-emerald-200 rounded">CIENCIA / CÓDIGO</span>
                </div>
                <ul className="text-slate-300 space-y-1.5 text-[11px] list-disc list-inside">
                  <li>Existencia física de los neutrinos electrónicos (Modelo Estándar).</li>
                  <li>Existencia real de las ondas gravitacionales (Detecciones LIGO/Virgo/GWOSC).</li>
                  <li>Generación matemática de la onda cuadrada $S(t)$.</li>
                  <li>Transformación numérica de datos en frecuencias audibles.</li>
                </ul>
              </div>

              {/* Nivel 2 */}
              <div className="bg-amber-950/20 border border-amber-800/60 rounded-lg p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-amber-300">NIVEL 2: HIPÓTESIS</span>
                  <span className="px-2 py-0.5 text-[9px] font-bold bg-amber-900 text-amber-200 rounded">A INVESTIGAR</span>
                </div>
                <ul className="text-slate-300 space-y-1.5 text-[11px] list-disc list-inside">
                  <li>Posibles nuevos mecanismos de interacción física entre neutrinos y gravitación.</li>
                  <li>Modelos de correlación cruzada en acontecimientos astrofísicos extremos (Supernovas / Fusiones de estrellas de neutrones).</li>
                  <li>Métricas de resonancia espectral en señales sintéticas.</li>
                </ul>
              </div>

              {/* Nivel 3 */}
              <div className="bg-rose-950/20 border border-rose-800/60 rounded-lg p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-rose-300">NIVEL 3: NO DEMOSTRADO</span>
                  <span className="px-2 py-0.5 text-[9px] font-bold bg-rose-900 text-rose-200 rounded">NO DEMOSTRADO</span>
                </div>
                <ul className="text-slate-300 space-y-1.5 text-[11px] list-disc list-inside">
                  <li>Generación o modulación física controlada de ondas gravitacionales mediante neutrinos.</li>
                  <li>Atribución de propiedades físicas o energéticas reales a la onda cuadrada del software sobre el espacio-tiempo.</li>
                  <li>Modulación de la gravedad mediante señales de audio.</li>
                </ul>
              </div>
            </div>

            {/* Resumen Conceptual Iván + Gaia */}
            <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 text-xs font-mono text-slate-300 space-y-2">
              <span className="font-bold text-cyan-300 flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-cyan-400" />
                Explicación Científica (Iván + Gaia):
              </span>
              <ol className="list-decimal list-inside space-y-1 text-slate-400 text-[11px]">
                <li>Los neutrinos electrónicos son partículas elementales con masa extremadamente pequeña y espín 1/2.</li>
                <li>Las ondas gravitacionales son deformaciones dinámicas del tensor métrico del espacio-tiempo propagadas a la velocidad de la luz.</li>
                <li>Ambas señales aportan información astronómica complementaria multimensajero.</li>
                <li>Los datos pueden convertirse matemáticamente en sonido para análisis perceptivo.</li>
                <li>La combinación musical es una propuesta artística experimental.</li>
                <li>No se demuestra una modulación física de ondas gravitacionales mediante neutrinos electrónicos.</li>
              </ol>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
