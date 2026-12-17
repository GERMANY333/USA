import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  globalSistema33Resonancia,
  Resultado33Resonancia,
  NodoResonancia,
} from '../engine/sistema33ResonanciaEngine';
import { generateSistema33ResonanciaScript } from '../engine/pythonScriptGenerator';
import { safeCloseAudioContext } from '../engine/audioSynth';
import {
  Binary,
  Atom,
  Radio,
  Sliders,
  Sparkles,
  Download,
  FileCode,
  Check,
  Play,
  Square,
  Shield,
  Zap,
  Info,
  Layers,
  Activity,
  Compass,
} from 'lucide-react';

interface Sistema33ResonanciaVisualizerProps {
  onOpenPythonModal?: () => void;
}

export const Sistema33ResonanciaVisualizer: React.FC<Sistema33ResonanciaVisualizerProps> = ({
  onOpenPythonModal,
}) => {
  // Registro de 7 bits: [b0, b1, b2, CENTRO, b4, b5, b6]
  // Inicializado con Trama B canónica (Par Neutro C: [1, 0, 1, 1, 1, 0, 0])
  const [trama, setTrama] = useState<number[]>([1, 0, 1, 1, 1, 0, 0]);
  const [vistaNodo, setVistaNodo] = useState<'todos' | 'energia' | 'gravedad'>('todos');
  const [copiedPython, setCopiedPython] = useState<boolean>(false);

  // Audio sintetizado Web Audio
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscNodesRef = useRef<OscillatorNode[]>([]);
  const gainNodeRef = useRef<GainNode | null>(null);

  // Canvas Esfera de Bloch
  const blochCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Calcular resultado en tiempo real
  const resultado: Resultado33Resonancia = useMemo(() => {
    return globalSistema33Resonancia.procesarByte7Bits(trama);
  }, [trama]);

  // Toggle de un bit individual
  const toggleBit = (index: number) => {
    setTrama((prev) => {
      const next = [...prev];
      next[index] = next[index] === 1 ? 0 : 1;
      return next;
    });
  };

  // Cargar presets de tramas
  const cargarPreset = (nombre: 'tramaA' | 'tramaB' | 'cero' | 'uno' | 'hadamard') => {
    if (nombre === 'tramaA') {
      setTrama([1, 0, 1, 0, 1, 1, 0]); // Centro = 0
    } else if (nombre === 'tramaB') {
      setTrama([1, 0, 1, 1, 1, 0, 0]); // Par Neutro C
    } else if (nombre === 'cero') {
      setTrama([0, 0, 0, 0, 0, 0, 0]); // Estado |0>
    } else if (nombre === 'uno') {
      setTrama([1, 1, 1, 1, 1, 1, 1]); // Estado |1>
    } else if (nombre === 'hadamard') {
      setTrama([1, 1, 1, 1, 1, 0, 0]); // Peso 31 aprox, superposición equilibrada
    }
  };

  // Detener audio al desmontar
  useEffect(() => {
    return () => {
      detenerAudio();
      safeCloseAudioContext(audioCtxRef.current);
      audioCtxRef.current = null;
    };
  }, []);

  const detenerAudio = () => {
    oscNodesRef.current.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // Ignorar
      }
    });
    oscNodesRef.current = [];
    if (gainNodeRef.current) {
      try {
        gainNodeRef.current.disconnect();
      } catch {
        // Ignorar
      }
      gainNodeRef.current = null;
    }
    setIsPlayingAudio(false);
  };

  const reproducirResonancia33 = () => {
    if (isPlayingAudio) {
      detenerAudio();
      return;
    }

    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
      audioCtxRef.current = new AudioContextClass();
    } else if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }

    const ctx = audioCtxRef.current;
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.15, ctx.currentTime);
    masterGain.connect(ctx.destination);
    gainNodeRef.current = masterGain;

    // Sintetizar armónicos basados en la energía media (Solfeggio) y la gravedad (528 Hz)
    const freqSolfeggio = resultado.resumenResonancia.energiaMedia7.magnitud;
    const freqGravedad = resultado.resumenResonancia.gravedadMedia26.magnitud;

    // Oscilador 1: Frecuencia Solfeggio fundamental
    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(Math.max(80, Math.min(2000, freqSolfeggio)), ctx.currentTime);

    // Oscilador 2: Frecuencia Gravedad 26D
    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(Math.max(80, Math.min(2000, freqGravedad)), ctx.currentTime);

    // Oscilador 3: 528 Hz puro modulado por el bit central
    const osc3 = ctx.createOscillator();
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(528, ctx.currentTime);

    // Modulación por paridad
    const gain1 = ctx.createGain();
    const gain2 = ctx.createGain();
    const gain3 = ctx.createGain();

    gain1.gain.value = resultado.probabilidadEstado0 * 0.4;
    gain2.gain.value = resultado.probabilidadEstado1 * 0.4;
    gain3.gain.value = resultado.estadoCNeutroActivo ? 0.5 : 0.2;

    osc1.connect(gain1);
    osc2.connect(gain2);
    osc3.connect(gain3);

    gain1.connect(masterGain);
    gain2.connect(masterGain);
    gain3.connect(masterGain);

    osc1.start();
    osc2.start();
    osc3.start();

    oscNodesRef.current = [osc1, osc2, osc3];
    setIsPlayingAudio(true);
  };

  // Renderizado interactivo de la Esfera de Bloch en Canvas
  useEffect(() => {
    const canvas = blochCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const cx = width / 2;
    const cy = height / 2;
    const radius = Math.min(width, height) * 0.38;

    ctx.clearRect(0, 0, width, height);

    // Fondo oscuro
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, width, height);

    // Círculo base de la esfera (Proyección ortográfica)
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();

    // Elipse ecuatorial (Plano XY)
    ctx.strokeStyle = '#334155';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.ellipse(cx, cy, radius, radius * 0.35, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Eje vertical Z (|0> polo norte, |1> polo sur)
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx, cy - radius - 15);
    ctx.lineTo(cx, cy + radius + 15);
    ctx.stroke();

    // Eje horizontal X
    ctx.strokeStyle = '#334155';
    ctx.beginPath();
    ctx.moveTo(cx - radius - 15, cy);
    ctx.lineTo(cx + radius + 15, cy);
    ctx.stroke();

    // Etiquetas de los polos
    ctx.font = 'bold 11px Consolas, monospace';
    ctx.fillStyle = '#38bdf8';
    ctx.textAlign = 'center';
    ctx.fillText('|0⟩', cx, cy - radius - 20);
    ctx.fillStyle = '#a855f7';
    ctx.fillText('|1⟩', cx, cy + radius + 26);

    // Calcular coordenadas del vector de estado en la esfera
    // theta: rotación desde polo norte Z (0 a pi)
    // phi: 0 o pi
    const theta = resultado.thetaRad;
    const phi = resultado.phiRad;

    // Coordenadas 3D de la esfera de Bloch:
    // x = sin(theta) * cos(phi)
    // y = sin(theta) * sin(phi)
    // z = cos(theta)
    const bx = Math.sin(theta) * Math.cos(phi);
    const by = Math.sin(theta) * Math.sin(phi);
    const bz = Math.cos(theta);

    // Proyección 2D (con ligera inclinación de perspectiva 20 grados):
    const projX = cx + bx * radius;
    const projY = cy - bz * radius + by * (radius * 0.35);

    // Línea de proyección en el plano ecuatorial
    ctx.strokeStyle = 'rgba(99, 102, 241, 0.3)';
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 2]);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(projX, cy + by * (radius * 0.35));
    ctx.lineTo(projX, projY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Vector de estado |psi> (Flecha de color)
    ctx.strokeStyle = resultado.estadoCNeutroActivo ? '#10b981' : '#6366f1';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(projX, projY);
    ctx.stroke();

    // Punto del estado |psi>
    ctx.fillStyle = resultado.estadoCNeutroActivo ? '#34d399' : '#818cf8';
    ctx.beginPath();
    ctx.arc(projX, projY, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Halo luminoso si el estado C neutro está activo
    if (resultado.estadoCNeutroActivo) {
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.4)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(projX, projY, 12, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Texto |psi>
    ctx.font = 'bold 12px Consolas, monospace';
    ctx.fillStyle = resultado.estadoCNeutroActivo ? '#34d399' : '#c7d2fe';
    ctx.fillText('|ψ⟩', projX + 14, projY - 6);

    // Info de ángulo theta en canvas
    ctx.font = '10px Consolas, monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'left';
    ctx.fillText(`θ = ${resultado.thetaDeg.toFixed(1)}°`, 12, 20);
    ctx.fillText(`φ = ${resultado.phiRad === 0 ? '0' : 'π'} rad`, 12, 34);
    ctx.fillText(`Peso = ${resultado.pesoEncriptacion} / 63`, 12, 48);
  }, [resultado]);

  const handleDownloadPython = () => {
    const code = generateSistema33ResonanciaScript();
    const blob = new Blob([code], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sistema33_resonancia.py';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopyPython = () => {
    const code = generateSistema33ResonanciaScript();
    navigator.clipboard.writeText(code);
    setCopiedPython(true);
    setTimeout(() => setCopiedPython(false), 2000);
  };

  return (
    <div
      id="sistema33-resonancia-visualizer-container"
      className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-slate-100 shadow-2xl space-y-6"
    >
      {/* Encabezado */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400">
              <Binary className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg md:text-xl font-bold tracking-tight text-indigo-300 flex items-center gap-2">
                <span>Sistema 33 Resonancia & Qubit 7-Bit</span>
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-indigo-950 text-indigo-400 border border-indigo-800">
                  26 Gravedad + 7 Energía
                </span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5 font-mono">
                Codificación 7 bits [b0..b2, CENTRO, b4..b6] • Esfera de Bloch • Par Neutro 'C' (Dos unos = 0 sin colapso)
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={reproducirResonancia33}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
              isPlayingAudio
                ? 'bg-rose-600 text-white animate-pulse'
                : 'bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30'
            }`}
          >
            {isPlayingAudio ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlayingAudio ? 'Detener Audio' : 'Sintetizar Resonancia'}</span>
          </button>

          <button
            onClick={handleCopyPython}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
            title="Copiar código fuente Python"
          >
            {copiedPython ? <Check className="w-3.5 h-3.5 text-indigo-400" /> : <FileCode className="w-3.5 h-3.5 text-indigo-400" />}
            <span>{copiedPython ? '¡Copiado!' : 'Copiar Python'}</span>
          </button>

          <button
            onClick={handleDownloadPython}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 transition-colors"
            title="Descargar archivo Python independiente"
          >
            <Download className="w-3.5 h-3.5" />
            <span>sistema33_resonancia.py</span>
          </button>

          {onOpenPythonModal && (
            <button
              onClick={onOpenPythonModal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
            >
              <span>Ver en Modal</span>
            </button>
          )}
        </div>
      </div>

      {/* Registro de 7 Bits Interactivo */}
      <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-indigo-400" />
            <h3 className="text-xs font-mono font-bold uppercase text-slate-200 tracking-wider">
              Registro de Trama de 7 Bits [b0, b1, b2, CENTRO, b4, b5, b6]
            </h3>
          </div>
          <span className="text-[11px] font-mono text-slate-400">
            Haz clic sobre cualquier bit para conmutarlo (0 ↔ 1)
          </span>
        </div>

        {/* Los 7 bits interactivos */}
        <div className="grid grid-cols-7 gap-2 md:gap-3 max-w-2xl mx-auto py-2">
          {trama.map((bit, idx) => {
            const isCentro = idx === 3;
            const perimIdx = idx < 3 ? idx : idx - 1;
            const pesoBit = isCentro ? null : Math.pow(2, perimIdx);

            return (
              <button
                key={idx}
                onClick={() => toggleBit(idx)}
                className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all cursor-pointer select-none active:scale-95 ${
                  isCentro
                    ? bit === 1
                      ? 'bg-amber-500/20 border-amber-400 text-amber-300 ring-2 ring-amber-400/40 shadow-lg shadow-amber-950'
                      : 'bg-slate-900 border-amber-600/50 text-slate-400 hover:border-amber-400'
                    : bit === 1
                    ? 'bg-indigo-600/30 border-indigo-400 text-indigo-200 shadow-md shadow-indigo-950'
                    : 'bg-slate-900 border-slate-800 text-slate-500 hover:border-slate-700'
                }`}
              >
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  {isCentro ? 'CENTRO' : `b${idx}`}
                </span>
                <span
                  className={`text-2xl font-bold font-mono my-1 ${
                    isCentro
                      ? bit === 1
                        ? 'text-amber-300'
                        : 'text-slate-500'
                      : bit === 1
                      ? 'text-indigo-300'
                      : 'text-slate-500'
                  }`}
                >
                  {bit}
                </span>
                <span className="text-[9px] font-mono text-slate-400">
                  {isCentro ? 'Bit Cifrado' : `2^${perimIdx}=${pesoBit}`}
                </span>
              </button>
            );
          })}
        </div>

        {/* Presets Rápidos */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs font-mono">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-slate-400">Tramas Canónicas:</span>
            <button
              onClick={() => cargarPreset('tramaA')}
              className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
            >
              Trama A [1,0,1,0,1,1,0]
            </button>
            <button
              onClick={() => cargarPreset('tramaB')}
              className="px-2.5 py-1 rounded bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-300 border border-emerald-800 transition-colors font-bold"
            >
              Trama B (Par Neutro C) [1,0,1,1,1,0,0]
            </button>
            <button
              onClick={() => cargarPreset('hadamard')}
              className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
            >
              Hadamard Equilibrado
            </button>
            <button
              onClick={() => cargarPreset('cero')}
              className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 border border-slate-700 transition-colors"
            >
              Todo 0 (|0⟩)
            </button>
            <button
              onClick={() => cargarPreset('uno')}
              className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 border border-slate-700 transition-colors"
            >
              Todo 1 (|1⟩)
            </button>
          </div>

          <div className="text-[11px] text-slate-400 font-mono">
            Peso Perímetro: <strong className="text-indigo-400">{resultado.pesoEncriptacion}</strong> / 63 • Paridad: <strong className="text-indigo-400">{resultado.paridadLados}</strong>
          </div>
        </div>
      </div>

      {/* Indicador de Estado Neutro 'C' & Qubit Cuántico */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        
        {/* Esfera de Bloch */}
        <div className="md:col-span-5 bg-slate-950/90 border border-slate-800 rounded-xl p-4 flex flex-col items-center">
          <div className="w-full flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-indigo-400" />
              <h3 className="text-xs font-mono font-bold uppercase text-slate-200">
                Esfera de Bloch (|ψ⟩)
              </h3>
            </div>
            <span className="text-[10px] font-mono text-slate-400">
              Rotación θ por Peso de 6 Bits
            </span>
          </div>

          <canvas
            ref={blochCanvasRef}
            width={280}
            height={260}
            className="w-full max-w-[280px] h-[260px] rounded-lg bg-[#090d16] border border-slate-800/80 shadow-inner"
          />

          <div className="w-full grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-slate-800 text-center font-mono">
            <div className="bg-slate-900 border border-slate-800/80 rounded-lg p-2">
              <span className="text-[10px] text-slate-400 block uppercase">P(|0⟩)</span>
              <span className="text-sm font-bold text-sky-400">
                {(resultado.probabilidadEstado0 * 100).toFixed(1)}%
              </span>
            </div>
            <div className="bg-slate-900 border border-slate-800/80 rounded-lg p-2">
              <span className="text-[10px] text-slate-400 block uppercase">P(|1⟩)</span>
              <span className="text-sm font-bold text-purple-400">
                {(resultado.probabilidadEstado1 * 100).toFixed(1)}%
              </span>
            </div>
          </div>
        </div>

        {/* Panel de Métricas Cuánticas y Estado C Neutro */}
        <div className="md:col-span-7 space-y-4">
          
          {/* Tarjeta del Estado Neutro C */}
          <div
            className={`p-4 rounded-xl border transition-all ${
              resultado.estadoCNeutroActivo
                ? 'bg-emerald-950/40 border-emerald-500/50 shadow-lg shadow-emerald-950'
                : 'bg-slate-950/60 border-slate-800'
            }`}
          >
            <div className="flex items-start gap-3">
              <div
                className={`p-2 rounded-xl border mt-0.5 ${
                  resultado.estadoCNeutroActivo
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                    : 'bg-slate-900 border-slate-800 text-slate-500'
                }`}
              >
                <Shield className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300">
                    Estado Neutro 'C' (Par Cero No Colapsado)
                  </span>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                      resultado.estadoCNeutroActivo
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'bg-slate-800 text-slate-400 border border-slate-700'
                    }`}
                  >
                    {resultado.estadoCNeutroActivo ? 'ACTIVO (PAR C)' : 'INACTIVO'}
                  </span>
                </div>
                <p
                  className={`text-sm font-semibold leading-snug ${
                    resultado.estadoCNeutroActivo ? 'text-emerald-200' : 'text-slate-400'
                  }`}
                >
                  {resultado.estadoCNeutroActivo
                    ? '«Dos unos que equivalen a 0 sin colapso»'
                    : 'Condición: bit central = 1 Y paridad del perímetro = 0'}
                </p>
                <p className="text-[11px] text-slate-400 leading-relaxed font-mono">
                  {resultado.estadoCNeutroActivo
                    ? 'El bit central está en 1 y la paridad de contención del perímetro es simétrica (paridad 0). Se neutralizan sin pérdida de información cuántica.'
                    : `Estado actual: bit_centro = ${resultado.bitCentro}, paridad_perimetro = ${resultado.paridadLados}.`}
                </p>
              </div>
            </div>
          </div>

          {/* Ecuación Cuántica Braket */}
          <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-4 font-mono space-y-2">
            <span className="text-[11px] uppercase tracking-wider text-slate-400 block font-bold">
              Función de Onda del Qubit |ψ⟩
            </span>
            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800/80 text-sm text-indigo-300 leading-relaxed overflow-x-auto">
              <code>
                |ψ⟩ = {resultado.alpha.toFixed(3)} |0⟩ + ({resultado.betaReal.toFixed(3)}
                {resultado.betaImag !== 0 && ` ${resultado.betaImag >= 0 ? '+' : '-'} ${Math.abs(resultado.betaImag).toFixed(3)}i`}
                ) |1⟩
              </code>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs text-slate-400 pt-1">
              <div>
                <span className="block text-[10px] uppercase">Amplitud α:</span>
                <span className="text-slate-200 font-bold">{resultado.alpha.toFixed(4)}</span>
              </div>
              <div>
                <span className="block text-[10px] uppercase">Amplitud β:</span>
                <span className="text-slate-200 font-bold">
                  {resultado.betaReal.toFixed(4)}
                  {resultado.betaImag !== 0 ? ` + ${resultado.betaImag.toFixed(4)}i` : ''}
                </span>
              </div>
              <div>
                <span className="block text-[10px] uppercase">Rotación θ:</span>
                <span className="text-slate-200 font-bold">{resultado.thetaDeg.toFixed(2)}° ({resultado.thetaRad.toFixed(3)} rad)</span>
              </div>
            </div>
          </div>

          {/* Resumen de Resonancia en los 33 Nodos */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono">
            <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-3.5 space-y-1">
              <span className="text-[10px] uppercase tracking-wider text-amber-400 font-bold block">
                7 Centros Energéticos (Solfeggio)
              </span>
              <span className="text-base font-bold text-slate-100">
                {resultado.resumenResonancia.energiaMedia7.magnitud.toFixed(2)} Hz
              </span>
              <span className="text-[11px] text-slate-400 block">
                Real: {resultado.resumenResonancia.energiaMedia7.real.toFixed(1)} • Imag: {resultado.resumenResonancia.energiaMedia7.imag.toFixed(1)}
              </span>
            </div>

            <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-3.5 space-y-1">
              <span className="text-[10px] uppercase tracking-wider text-purple-400 font-bold block">
                26 Centros Gravedad (26D)
              </span>
              <span className="text-base font-bold text-slate-100">
                {resultado.resumenResonancia.gravedadMedia26.magnitud.toFixed(2)} Hz
              </span>
              <span className="text-[11px] text-slate-400 block">
                Real: {resultado.resumenResonancia.gravedadMedia26.real.toFixed(1)} • Imag: {resultado.resumenResonancia.gravedadMedia26.imag.toFixed(1)}
              </span>
            </div>
          </div>

        </div>
      </div>

      {/* Matriz Topológica de los 33 Nodos (Visualización Detallada) */}
      <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-400" />
            <h3 className="text-xs font-mono font-bold uppercase text-slate-200 tracking-wider">
              Topología de Resonancia de los 33 Nodos: exp(i·θ) · Matriz_Nodos
            </h3>
          </div>

          {/* Filtro de Nodos */}
          <div className="flex items-center gap-1.5 bg-slate-900 p-1 rounded-lg border border-slate-800 text-xs font-mono">
            <button
              onClick={() => setVistaNodo('todos')}
              className={`px-2.5 py-1 rounded transition-colors ${
                vistaNodo === 'todos' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Todos (33)
            </button>
            <button
              onClick={() => setVistaNodo('energia')}
              className={`px-2.5 py-1 rounded transition-colors ${
                vistaNodo === 'energia' ? 'bg-amber-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              7 Energéticos
            </button>
            <button
              onClick={() => setVistaNodo('gravedad')}
              className={`px-2.5 py-1 rounded transition-colors ${
                vistaNodo === 'gravedad' ? 'bg-purple-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              26 Gravitatorios
            </button>
          </div>
        </div>

        {/* Rejilla de Nodos */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 max-h-96 overflow-y-auto pr-1">
          {resultado.nodos
            .filter((nodo) => {
              if (vistaNodo === 'energia') return nodo.tipo === 'energia';
              if (vistaNodo === 'gravedad') return nodo.tipo === 'gravedad';
              return true;
            })
            .map((nodo) => {
              const isEnergia = nodo.tipo === 'energia';
              return (
                <div
                  key={nodo.id}
                  className={`p-2.5 rounded-lg border font-mono text-xs space-y-1 transition-all ${
                    isEnergia
                      ? 'bg-amber-950/20 border-amber-600/40 text-amber-200'
                      : 'bg-purple-950/20 border-purple-800/40 text-purple-200'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-bold opacity-75">#{nodo.id + 1}</span>
                    <span
                      className={`px-1.5 py-0.2 rounded text-[9px] ${
                        isEnergia
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-purple-500/20 text-purple-300'
                      }`}
                    >
                      {isEnergia ? 'Energía' : '26D'}
                    </span>
                  </div>
                  <span className="font-bold block truncate" title={nodo.nombre}>
                    {nodo.nombre}
                  </span>
                  <div className="text-[11px] font-bold text-slate-100">
                    {nodo.frecuenciaBaseHz.toFixed(1)} Hz
                  </div>
                  <div className="text-[10px] text-slate-400 pt-0.5 border-t border-slate-800/80">
                    Re: {nodo.amplitudComplejaReal.toFixed(1)} <br />
                    Im: {nodo.amplitudComplejaImag.toFixed(1)}
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      {/* Nota Técnica Explicativa */}
      <div className="p-4 bg-slate-950/40 border border-slate-800/80 rounded-xl text-xs font-mono text-slate-400 space-y-2">
        <div className="flex items-center gap-1.5 text-indigo-300 font-semibold">
          <Info className="w-4 h-4" />
          <span>Fundamento del Sistema 33 Resonancia & Qubit 7-Bit:</span>
        </div>
        <p className="leading-relaxed pl-5">
          1. <strong className="text-slate-300">33 Nodos Totales:</strong> 7 Centros de Energía armónicos (escala Solfeggio 396–963 Hz) + 26 Centros de Gravedad (tensión métrica en torno al eje 528 Hz: fj = 528 · (1 + (j - 13)/26)).
        </p>
        <p className="leading-relaxed pl-5">
          2. <strong className="text-slate-300">Encriptación de 7 Bits:</strong> Los 6 bits exteriores [b0, b1, b2, b4, b5, b6] contienen al bit central b3. Su peso decimal (0 a 63) rota el ángulo polar θ de la esfera de Bloch, mientras que su paridad determina la fase φ (0 o π rad).
        </p>
        <p className="leading-relaxed pl-5">
          3. <strong className="text-slate-300">Par Neutro 'C':</strong> Si el bit central es 1 y la paridad perimetral es simétrica (paridad = 0), los 1s se equilibran formando un cero no colapsado en la matriz de fase compleja exp(i·θ) · F33.
        </p>
      </div>
    </div>
  );
};
