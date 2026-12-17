import React, { useState, useEffect, useRef } from 'react';
import { ProcessedSignal, PhotonicParams } from '../types';
import {
  Volume2,
  VolumeX,
  Upload,
  Download,
  Copy,
  Check,
  Radio,
  Zap,
  Image as ImageIcon,
  Compass,
  User,
  Sliders,
  Sparkles,
  Camera,
} from 'lucide-react';
import {
  CENTROS_27_CATALOGO,
  Centro27Nodo,
  procesarAudioBandasParaCentros27,
  ResonanciaAudio27,
  FRECUENCIA_528_HZ,
} from '../engine/photonicEngine';
import { generateCentros27AudioScript } from '../engine/pythonScriptGenerator';

interface Centros27AudioVisualizerProps {
  signal: ProcessedSignal;
  params?: PhotonicParams;
}

// 27 Centros Canonical Coordinates (Relativas al lienzo W=1536, H=1024)
export const MALE_10_NODES = [
  { id: 0, x: 0.43, y: 0.15, label: 'Cabeza Izq (H)', banda: 'sub_grave' },
  { id: 1, x: 0.57, y: 0.15, label: 'Cabeza Der (H)', banda: 'sub_grave' },
  { id: 2, x: 0.37, y: 0.29, label: 'Hombro Izq (H)', banda: 'grave' },
  { id: 3, x: 0.63, y: 0.29, label: 'Hombro Der (H)', banda: 'grave' },
  { id: 4, x: 0.39, y: 0.43, label: 'Pecho Izq (H)', banda: 'grave' },
  { id: 5, x: 0.61, y: 0.43, label: 'Pecho Der (H)', banda: 'grave' },
  { id: 6, x: 0.43, y: 0.57, label: 'Abdomen Izq (H)', banda: 'medio_bajo' },
  { id: 7, x: 0.57, y: 0.57, label: 'Abdomen Der (H)', banda: 'medio_bajo' },
  { id: 8, x: 0.39, y: 0.78, label: 'Pierna Izq (H)', banda: 'medio' },
  { id: 9, x: 0.61, y: 0.78, label: 'Pierna Der (H)', banda: 'medio' },
];

export const FEMALE_10_NODES = [
  { id: 10, x: 0.44, y: 0.15, label: 'Cabeza Izq (M)', banda: 'medio' },
  { id: 11, x: 0.56, y: 0.15, label: 'Cabeza Der (M)', banda: 'medio' },
  { id: 12, x: 0.35, y: 0.30, label: 'Hombro Izq (M)', banda: 'medio' },
  { id: 13, x: 0.65, y: 0.30, label: 'Hombro Der (M)', banda: 'medio_alto' },
  { id: 14, x: 0.41, y: 0.43, label: 'Pecho Izq (M)', banda: 'medio_alto' },
  { id: 15, x: 0.59, y: 0.43, label: 'Pecho Der (M)', banda: 'medio_alto' },
  { id: 16, x: 0.45, y: 0.57, label: 'Abdomen Izq (M)', banda: 'agudo' },
  { id: 17, x: 0.55, y: 0.57, label: 'Abdomen Der (M)', banda: 'agudo' },
  { id: 18, x: 0.40, y: 0.78, label: 'Pierna Izq (M)', banda: 'agudo' },
  { id: 19, x: 0.60, y: 0.78, label: 'Pierna Der (M)', banda: 'agudo' },
];

export const COMMON_6_NODES = [
  { id: 20, x: 0.30, y: 0.38, label: 'Mano Izquierda', banda: '528hz' },
  { id: 21, x: 0.70, y: 0.38, label: 'Mano Derecha', banda: '528hz' },
  { id: 22, x: 0.34, y: 0.61, label: 'Cadera Izquierda', banda: '528hz' },
  { id: 23, x: 0.66, y: 0.61, label: 'Cadera Derecha', banda: '528hz' },
  { id: 24, x: 0.46, y: 0.91, label: 'Pie Izquierdo', banda: '528hz' },
  { id: 25, x: 0.54, y: 0.91, label: 'Pie Derecho', banda: 'aire' },
];

export const DANTIEN_NODE = { id: 26, x: 0.50, y: 0.52, label: 'Dantien Central', banda: 'rms_global' };

// 3D Matrix and Rotation Helpers
function rotX(p: [number, number, number], a: number): [number, number, number] {
  const c = Math.cos(a), s = Math.sin(a);
  return [p[0], c * p[1] - s * p[2], s * p[1] + c * p[2]];
}

function rotY(p: [number, number, number], a: number): [number, number, number] {
  const c = Math.cos(a), s = Math.sin(a);
  return [c * p[0] + s * p[2], p[1], -s * p[0] + c * p[2]];
}

function rotZ(p: [number, number, number], a: number): [number, number, number] {
  const c = Math.cos(a), s = Math.sin(a);
  return [c * p[0] - s * p[1], s * p[0] + c * p[1], p[2]];
}

function rot3D(p: [number, number, number], ax: number, ay: number, az: number): [number, number, number] {
  return rotZ(rotY(rotX(p, ax), ay), az);
}

export const Centros27AudioVisualizer: React.FC<Centros27AudioVisualizerProps> = ({
  signal,
  params,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Mode and Display Controls
  const [viewMode, setViewMode] = useState<'humano2D' | 'orbital3D'>('humano2D');
  const [genero, setGenero] = useState<'hombre' | 'mujer'>('hombre');
  const [audioSource, setAudioSource] = useState<'sintetizador528' | 'archivo'>('sintetizador528');
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(true);
  const [sensibilidad, setSensibilidad] = useState<number>(1.5);
  const [selectedNodeId, setSelectedNodeId] = useState<number | null>(26);
  const [hasCopied, setHasCopied] = useState<boolean>(false);
  const [customAudioName, setCustomAudioName] = useState<string | null>(null);
  const [refImageSrc, setRefImageSrc] = useState<string | null>(null);
  const [evolucionOrganica, setEvolucionOrganica] = useState<boolean>(true);
  const refImageElem = useRef<HTMLImageElement | null>(null);

  // 3D Camera Orbit
  const [cameraRot, setCameraRot] = useState<{ azimuth: number; elevation: number }>({
    azimuth: 0.72,
    elevation: 0.32,
  });
  const [zoom, setZoom] = useState<number>(36);
  const isDraggingRef = useRef<boolean>(false);
  const lastMousePosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Web Audio Context & Analyser
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const oscBassRef = useRef<OscillatorNode | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const customAudioBufferRef = useRef<AudioBuffer | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const refImageInputRef = useRef<HTMLInputElement | null>(null);

  // Live Resonance telemetry
  const [resonancia, setResonancia] = useState<ResonanciaAudio27>({
    intensidades: new Array(27).fill(0.4),
    rms: 0.35,
    ritmoPulso: 0.25,
    frecuenciasPromedio: {
      subGrave: 0.2,
      grave: 0.3,
      medioBajo: 0.4,
      medio: 0.5,
      medioAlto: 0.4,
      agudo: 0.3,
      aire: 0.2,
      armonico528: 0.6,
    },
  });

  // Setup Web Audio
  const initAudio = () => {
    if (!audioCtxRef.current) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.8;

      audioCtxRef.current = ctx;
      analyserRef.current = analyser;
    }
  };

  const startSynth = () => {
    initAudio();
    const ctx = audioCtxRef.current!;
    const analyser = analyserRef.current!;

    stopCurrentAudio();

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + 0.1);

    // 528 Hz Carrier
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(FRECUENCIA_528_HZ, ctx.currentTime);

    // Sub-harmonic bass for pulsing rhythm
    const oscBass = ctx.createOscillator();
    oscBass.type = 'sine';
    oscBass.frequency.setValueAtTime(132.0, ctx.currentTime);

    // LFO for 4/4 rhythm
    const lfo = ctx.createOscillator();
    lfo.type = 'sawtooth';
    lfo.frequency.setValueAtTime(2.0, ctx.currentTime);

    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(0.04, ctx.currentTime);
    lfo.connect(lfoGain.gain);

    osc.connect(gain);
    oscBass.connect(gain);
    gain.connect(analyser);
    analyser.connect(ctx.destination);

    osc.start();
    oscBass.start();
    lfo.start();

    oscRef.current = osc;
    oscBassRef.current = oscBass;
  };

  const playCustomBuffer = () => {
    if (!customAudioBufferRef.current) return;
    initAudio();
    const ctx = audioCtxRef.current!;
    const analyser = analyserRef.current!;

    stopCurrentAudio();

    const source = ctx.createBufferSource();
    source.buffer = customAudioBufferRef.current;
    source.loop = true;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.2, ctx.currentTime);

    source.connect(gain);
    gain.connect(analyser);
    analyser.connect(ctx.destination);

    source.start();
    sourceNodeRef.current = source;
  };

  const stopCurrentAudio = () => {
    if (oscRef.current) {
      try {
        oscRef.current.stop();
        oscRef.current.disconnect();
      } catch { /* ignore */ }
      oscRef.current = null;
    }
    if (oscBassRef.current) {
      try {
        oscBassRef.current.stop();
        oscBassRef.current.disconnect();
      } catch { /* ignore */ }
      oscBassRef.current = null;
    }
    if (sourceNodeRef.current) {
      try {
        sourceNodeRef.current.stop();
        sourceNodeRef.current.disconnect();
      } catch { /* ignore */ }
      sourceNodeRef.current = null;
    }
  };

  // File Upload Handlers
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      initAudio();
      const ctx = audioCtxRef.current!;
      const arrayBuffer = await file.arrayBuffer();
      const decodedBuffer = await ctx.decodeAudioData(arrayBuffer);
      customAudioBufferRef.current = decodedBuffer;
      setCustomAudioName(file.name);
      setAudioSource('archivo');
      if (isPlayingAudio) {
        playCustomBuffer();
      }
    } catch (err) {
      console.error('Error al decodificar archivo de audio:', err);
    }
  };

  const handleRefImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.src = url;
    img.onload = () => {
      refImageElem.current = img;
      setRefImageSrc(url);
    };
  };

  // Audio Playback Lifecycle
  useEffect(() => {
    if (isPlayingAudio) {
      if (audioSource === 'sintetizador528') {
        startSynth();
      } else if (audioSource === 'archivo' && customAudioBufferRef.current) {
        playCustomBuffer();
      }
    } else {
      stopCurrentAudio();
    }

    return () => {
      stopCurrentAudio();
    };
  }, [isPlayingAudio, audioSource]);

  // Main Canvas Render Loop
  useEffect(() => {
    let animationFrameId: number;
    let localFrame = 0;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const fftArray = new Uint8Array(256);

    const render = () => {
      localFrame += 1;
      const localTime = localFrame * 0.02;

      // 1. Analyze Audio
      let res: ResonanciaAudio27;
      if (analyserRef.current && isPlayingAudio) {
        analyserRef.current.getByteFrequencyData(fftArray);
        res = procesarAudioBandasParaCentros27(fftArray, audioCtxRef.current?.sampleRate || 44100, genero);
      } else {
        const dummyFft = new Uint8Array(256);
        for (let i = 0; i < 256; i++) {
          const oscVal = Math.sin(localTime * 4 + i * 0.1) * 0.5 + 0.5;
          dummyFft[i] = Math.floor(oscVal * 160);
        }
        res = procesarAudioBandasParaCentros27(dummyFft, 44100, genero);
      }
      setResonancia(res);

      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      const energyVal = Math.min(1.0, res.rms * sensibilidad);
      const centroidVal = Math.min(1.0, res.frecuenciasPromedio.medioAlto * sensibilidad);

      if (viewMode === 'humano2D') {
        // ============================================================
        // MODO 1: VISTA VECTORIAL HUMANA 2D (EXACTO SCRIPT PYTHON)
        // ============================================================

        // 1. Fondo (make_background)
        if (refImageElem.current && refImageElem.current.complete) {
          ctx.save();
          // Draw dimmed and blurred reference image
          ctx.filter = 'blur(3px) brightness(45%)';
          ctx.drawImage(refImageElem.current, 0, 0, W, H);
          ctx.filter = 'none';
          ctx.restore();
        } else {
          // Default atmospheric deep background (5, 8, 18)
          ctx.fillStyle = '#050812';
          ctx.fillRect(0, 0, W, H);

          // Subtle ambient radial glow
          const ambGrad = ctx.createRadialGradient(W * 0.5, H * 0.45, 40, W * 0.5, H * 0.45, W * 0.5);
          ambGrad.addColorStop(0, 'rgba(15, 30, 60, 0.4)');
          ambGrad.addColorStop(1, 'rgba(5, 8, 18, 0.95)');
          ctx.fillStyle = ambGrad;
          ctx.fillRect(0, 0, W, H);
        }

        // 2. Geometría Corporal Humana (body_geometry & draw_human con evolución sonora)
        const subGrave = res.frecuenciasPromedio.subGrave * sensibilidad;
        const grave = res.frecuenciasPromedio.grave * sensibilidad;
        const medio = res.frecuenciasPromedio.medio * sensibilidad;
        const medioAlto = res.frecuenciasPromedio.medioAlto * sensibilidad;
        const agudo = res.frecuenciasPromedio.agudo * sensibilidad;
        const aire = res.frecuenciasPromedio.aire * sensibilidad;
        const hz528 = res.frecuenciasPromedio.armonico528 * sensibilidad;

        const cx = W * 0.50;
        const head_r = W * 0.075;
        const head_cy = H * 0.19;

        // Modulación anatómica sutil guiada por el sonido
        const pechoBreath = evolucionOrganica ? Math.sin(localFrame * 0.12) * (3 + grave * 9) : 0;
        const shoulderDrop = evolucionOrganica ? Math.sin(localFrame * 0.08) * (2 + subGrave * 5) : 0;
        const armSway = evolucionOrganica ? Math.sin(localFrame * 0.14) * (2 + medioAlto * 8) : 0;
        const eyePupil = 3 + (evolucionOrganica ? agudo * 3.5 : 0);
        const eyeGlow = evolucionOrganica ? 0.35 + agudo * 0.65 : 0.8;
        const mouthCurve = head_r * 0.22 + (evolucionOrganica ? medio * 6 : 0);

        const shoulder_y = H * 0.30 + shoulderDrop;
        const hip_y = H * 0.64;

        // Halo detrás de la cabeza (respirando con el aire / agudos > 8 kHz)
        const haloR = head_r * (2.2 + (evolucionOrganica ? aire * 0.45 : 0));
        const haloGrad = ctx.createRadialGradient(cx, head_cy, 10, cx, head_cy, haloR);
        haloGrad.addColorStop(0, `rgba(30, 220, 255, ${0.28 + (evolucionOrganica ? aire * 0.25 : 0)})`);
        haloGrad.addColorStop(0.6, 'rgba(30, 220, 255, 0.08)');
        haloGrad.addColorStop(1, 'rgba(30, 220, 255, 0)');
        ctx.fillStyle = haloGrad;
        ctx.beginPath();
        ctx.arc(cx, head_cy, haloR, 0, Math.PI * 2);
        ctx.fill();

        // Cuello
        const neck_w = head_r * 0.62;
        ctx.fillStyle = 'rgba(38, 45, 62, 0.96)';
        ctx.strokeStyle = 'rgba(100, 220, 255, 0.82)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(
          cx - neck_w / 2,
          head_cy + head_r * 0.78,
          neck_w,
          head_r * 0.57,
          10
        );
        ctx.fill();
        ctx.stroke();

        // Torso (diferenciado por género y expandido con frecuencias graves)
        ctx.fillStyle = 'rgba(25, 31, 47, 0.97)';
        ctx.strokeStyle = 'rgba(90, 220, 255, 0.86)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        if (genero === 'hombre') {
          ctx.moveTo(cx - (head_r * 0.78 + pechoBreath), shoulder_y);
          ctx.lineTo(cx + (head_r * 0.78 + pechoBreath), shoulder_y);
          ctx.lineTo(cx + head_r * 0.55, hip_y);
          ctx.lineTo(cx - head_r * 0.55, hip_y);
        } else {
          ctx.moveTo(cx - (head_r * 0.76 + pechoBreath * 0.8), shoulder_y);
          ctx.lineTo(cx + (head_r * 0.76 + pechoBreath * 0.8), shoulder_y);
          ctx.lineTo(cx + head_r * 0.48, hip_y);
          ctx.lineTo(cx - head_r * 0.48, hip_y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Línea de contorno interior del torso
        ctx.strokeStyle = 'rgba(120, 255, 190, 0.7)';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Brazos (oscilan sutilmente con medios-altos)
        const arm_w = Math.max(16, head_r * 0.26);
        for (const side of [-1, 1]) {
          const sx = cx + side * (head_r * 0.72 + pechoBreath * 0.5);
          const ex = cx + side * (head_r * 1.05 + armSway);

          ctx.strokeStyle = 'rgba(28, 35, 52, 1)';
          ctx.lineWidth = arm_w;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(sx, shoulder_y + 12);
          ctx.lineTo(ex, H * 0.67);
          ctx.stroke();

          ctx.strokeStyle = 'rgba(80, 220, 255, 0.5)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(sx, shoulder_y + 12);
          ctx.lineTo(ex, H * 0.67);
          ctx.stroke();
        }

        // Piernas
        const leg_w = Math.max(26, head_r * 0.40);
        for (const side of [-1, 1]) {
          const sx = cx + side * head_r * 0.30;
          const ex = cx + side * head_r * 0.38;

          ctx.strokeStyle = 'rgba(22, 28, 43, 1)';
          ctx.lineWidth = leg_w;
          ctx.beginPath();
          ctx.moveTo(sx, hip_y);
          ctx.lineTo(ex, H * 0.91);
          ctx.stroke();

          ctx.strokeStyle = 'rgba(100, 255, 190, 0.45)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(sx, hip_y);
          ctx.lineTo(ex, H * 0.91);
          ctx.stroke();
        }

        // Manos y Pies (con pulso 528 Hz en manos)
        for (const side of [-1, 1]) {
          const hx = cx + side * (head_r * 1.05 + armSway);
          const hy = H * 0.69;
          ctx.fillStyle = 'rgba(155, 118, 100, 0.94)';
          ctx.beginPath();
          ctx.ellipse(hx, hy, 14 + (evolucionOrganica ? hz528 * 4 : 0), 16, 0, 0, Math.PI * 2);
          ctx.fill();

          const px = cx + side * head_r * 0.38;
          const py = H * 0.94;
          ctx.fillStyle = 'rgba(28, 33, 45, 1)';
          ctx.beginPath();
          ctx.ellipse(px, py, 26, 10, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        // Cara
        ctx.fillStyle = 'rgba(170, 126, 108, 1)';
        ctx.strokeStyle = 'rgba(120, 230, 255, 0.9)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(cx, head_cy, head_r, head_r * 1.05, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Cabello (pieslice 180° - 360°)
        ctx.fillStyle = 'rgba(20, 22, 29, 1)';
        ctx.beginPath();
        ctx.arc(cx, head_cy - head_r * 0.04, head_r * 1.02, Math.PI, Math.PI * 2);
        ctx.fill();

        // Ojos (reaccionan al brillo de agudos con dilatación fotónica)
        const eye_y = head_cy - head_r * 0.08;
        const eye_dx = head_r * 0.34;
        for (const side of [-1, 1]) {
          const ex = cx + side * eye_dx;
          ctx.fillStyle = '#08121c';
          ctx.beginPath();
          ctx.ellipse(ex, eye_y, 9, 6, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = `rgba(90, 240, 255, ${eyeGlow})`;
          ctx.beginPath();
          ctx.arc(ex, eye_y, eyePupil, 0, Math.PI * 2);
          ctx.fill();
        }

        // Nariz y boca (boca modulada por medios de voz)
        ctx.strokeStyle = 'rgba(95, 70, 68, 0.86)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx, eye_y + 8);
        ctx.lineTo(cx - 3, eye_y + 26);
        ctx.lineTo(cx + 4, eye_y + 30);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(80, 45, 55, 0.9)';
        ctx.beginPath();
        ctx.arc(cx, eye_y + 38, mouthCurve, 0.1 * Math.PI, 0.9 * Math.PI);
        ctx.stroke();

        // Marca frontal (pulsa con armónico 528 Hz)
        ctx.strokeStyle = `rgba(90, 255, 220, ${0.7 + (evolucionOrganica ? hz528 * 0.3 : 0.2)})`;
        ctx.lineWidth = 4 + (evolucionOrganica ? hz528 * 2 : 0);
        ctx.beginPath();
        ctx.arc(cx, head_cy - head_r * 0.25, head_r * 0.3, 1.1 * Math.PI, 1.9 * Math.PI);
        ctx.stroke();

        // 3. Topología de Red y Conexiones (draw_network)
        const all26Nodes = [...MALE_10_NODES, ...FEMALE_10_NODES, ...COMMON_6_NODES];
        const dantienPx = { x: DANTIEN_NODE.x * W, y: DANTIEN_NODE.y * H };

        // Enlace circular entre nodos consecutivos
        ctx.strokeStyle = `rgba(60, 230, 200, ${0.28 + 0.5 * energyVal})`;
        ctx.lineWidth = 1.5 + 4 * energyVal;
        ctx.beginPath();
        all26Nodes.forEach((node, idx) => {
          const nx = node.x * W;
          const ny = node.y * H;
          if (idx === 0) ctx.moveTo(nx, ny);
          else ctx.lineTo(nx, ny);
        });
        ctx.closePath();
        ctx.stroke();

        // Enlaces radiales hacia el Dantien Central
        all26Nodes.forEach((node) => {
          const nx = node.x * W;
          const ny = node.y * H;
          ctx.strokeStyle = `rgba(100, 210, 255, ${0.25 + 0.6 * energyVal})`;
          ctx.lineWidth = 1 + 2 * energyVal;
          ctx.beginPath();
          ctx.moveTo(dantienPx.x, dantienPx.y);
          ctx.lineTo(nx, ny);
          ctx.stroke();
        });

        // Ondas concéntricas pulsantes del Dantien
        const pulse = 1 + 0.75 * energyVal;
        for (let k = 1; k <= 5; k++) {
          const rr = Math.max(10, 24 * k * pulse + 8 * Math.sin(localFrame * 0.15 + k));
          const waveAlpha = Math.max(0.1, 0.45 - k * 0.08);
          ctx.strokeStyle = `rgba(80, 255, 220, ${waveAlpha})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(dantienPx.x, dantienPx.y, rr, 0, Math.PI * 2);
          ctx.stroke();
        }

        // 4. Dibujo de los 26 Nodos Periféricos (glow_node)
        all26Nodes.forEach((node) => {
          const nx = node.x * W;
          const ny = node.y * H;
          const isSelected = selectedNodeId === node.id;

          // Reactividad por nodo
          const nid = node.id;
          const localE = Math.min(1.0, (res.intensidades[nid] || 0.4) * sensibilidad);
          const radius = 12 + 6 * localE;

          // Halo suave
          const halo = ctx.createRadialGradient(nx, ny, 2, nx, ny, radius * 2.5);
          halo.addColorStop(0, `rgba(50, 230, 180, ${0.35 + 0.4 * localE})`);
          halo.addColorStop(0.6, `rgba(50, 230, 180, ${0.1 + 0.15 * localE})`);
          halo.addColorStop(1, 'rgba(50, 230, 180, 0)');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(nx, ny, radius * 2.5, 0, Math.PI * 2);
          ctx.fill();

          // Núcleo
          ctx.fillStyle = 'rgba(25, 70, 65, 0.9)';
          ctx.strokeStyle = 'rgba(80, 255, 190, 0.96)';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(nx, ny, radius * 0.75, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Centro brillante
          ctx.fillStyle = 'rgba(150, 255, 210, 0.85)';
          ctx.beginPath();
          ctx.arc(nx, ny, radius * 0.4, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(nx, ny, 3, 0, Math.PI * 2);
          ctx.fill();

          // Anillo de selección
          if (isSelected) {
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.setLineDash([3, 3]);
            ctx.beginPath();
            ctx.arc(nx, ny, radius * 2.8, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
          }

          // Etiqueta del nodo
          ctx.fillStyle = '#e2e8f0';
          ctx.font = '10px monospace';
          ctx.fillText(`${node.id}:${node.label.split(' ')[0]}`, nx + radius + 3, ny + 3);
        });

        // 5. Nodo Central #27: Dantien
        const dantienRadius = 20 + 12 * energyVal;
        const dantienHalo = ctx.createRadialGradient(
          dantienPx.x,
          dantienPx.y,
          4,
          dantienPx.x,
          dantienPx.y,
          dantienRadius * 2.8
        );
        dantienHalo.addColorStop(0, 'rgba(52, 211, 153, 0.8)');
        dantienHalo.addColorStop(0.5, 'rgba(52, 211, 153, 0.3)');
        dantienHalo.addColorStop(1, 'rgba(52, 211, 153, 0)');
        ctx.fillStyle = dantienHalo;
        ctx.beginPath();
        ctx.arc(dantienPx.x, dantienPx.y, dantienRadius * 2.8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#10b981';
        ctx.strokeStyle = '#6ee7b7';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(dantienPx.x, dantienPx.y, dantienRadius * 0.75, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(dantienPx.x, dantienPx.y, 5, 0, Math.PI * 2);
        ctx.fill();

        if (selectedNodeId === 26) {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.arc(dantienPx.x, dantienPx.y, dantienRadius * 3.0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        ctx.fillStyle = '#34d399';
        ctx.font = 'bold 11px monospace';
        ctx.fillText('26:DANTIEN CENTRAL', dantienPx.x + dantienRadius + 4, dantienPx.y + 4);

        // 6. Cartelas Superiores e Inferiores de Información (matching Python script)
        // Cartela Superior
        ctx.fillStyle = 'rgba(5, 12, 25, 0.85)';
        ctx.strokeStyle = 'rgba(90, 255, 220, 0.85)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(24, 24, 440, 52, 10);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#e6fff5';
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText('27 CENTROS · 26 NODOS + CENTRO PRINCIPAL', 38, 44);

        ctx.fillStyle = '#82e6ff';
        ctx.font = '10px monospace';
        ctx.fillText(`SEÑAL SONORA → PULSO VISUAL · ${genero.toUpperCase()} · RMS ${(energyVal * 100).toFixed(0)}%`, 38, 62);

        // Cartela Leyenda Inferior
        ctx.fillStyle = 'rgba(5, 12, 25, 0.85)';
        ctx.strokeStyle = 'rgba(100, 180, 255, 0.75)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(24, H - 140, 360, 116, 10);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#dcffff';
        ctx.font = '10px sans-serif';
        const legendLines = [
          '• 10 nodos — mapa masculino',
          '• 10 nodos — mapa femenino',
          '• 6 nodos — estructura común',
          '• 1 centro — Dantien / centro principal',
          '• Amplitud y espectro modulan la red',
        ];
        legendLines.forEach((line, j) => {
          ctx.fillText(line, 36, H - 118 + j * 20);
        });

      } else {
        // ============================================================
        // MODO 2: RED 3D ORBITAL INTERACTIVA
        // ============================================================
        const bgGrad = ctx.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, W * 0.6);
        bgGrad.addColorStop(0, '#090f1d');
        bgGrad.addColorStop(0.6, '#040711');
        bgGrad.addColorStop(1, '#020409');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, W, H);

        // 3D Grid
        ctx.strokeStyle = 'rgba(30, 41, 59, 0.25)';
        ctx.lineWidth = 1;
        for (let x = 0; x < W; x += 40) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, H);
          ctx.stroke();
        }
        for (let y = 0; y < H; y += 40) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(W, y);
          ctx.stroke();
        }

        const cx3 = W / 2;
        const cy3 = H / 2 + 10;

        interface ProjectedNode {
          nodo: Centro27Nodo;
          x2d: number;
          y2d: number;
          zDist: number;
          intensidad: number;
        }

        const projectedNodes: ProjectedNode[] = CENTROS_27_CATALOGO.map((nodo, idx) => {
          const rawPos: [number, number, number] = [...nodo.posicion];
          const timeFactor = localTime * (nodo.polaridad || 0.5);

          if (nodo.tipo === 'hombre') {
            rawPos[0] += Math.cos(timeFactor) * 0.08 * (res.frecuenciasPromedio.grave * sensibilidad);
            rawPos[1] += Math.sin(timeFactor) * 0.08 * (res.frecuenciasPromedio.grave * sensibilidad);
          } else if (nodo.tipo === 'mujer') {
            rawPos[0] += Math.sin(timeFactor) * 0.08 * (res.frecuenciasPromedio.medio * sensibilidad);
            rawPos[1] += Math.cos(timeFactor) * 0.08 * (res.frecuenciasPromedio.medio * sensibilidad);
          } else if (nodo.tipo === 'pecho') {
            rawPos[2] += Math.sin(localTime * 3) * 0.05 * (res.frecuenciasPromedio.armonico528 * sensibilidad);
          } else if (nodo.tipo === 'dantien_central') {
            rawPos[2] += Math.sin(localTime * 2) * 0.06 * (res.rms * sensibilidad);
          }

          const rotated = rot3D(rawPos, cameraRot.elevation, cameraRot.azimuth, 0);
          const distance = 8.5;
          const zCam = rotated[2] + distance;
          const scale = (zoom * 22) / Math.max(0.5, zCam);

          const x2d = cx3 + rotated[0] * scale;
          const y2d = cy3 - rotated[1] * scale;
          const intensidad = Math.min(1.0, (res.intensidades[idx] || 0.3) * sensibilidad);

          return { nodo, x2d, y2d, zDist: zCam, intensidad };
        });

        projectedNodes.sort((a, b) => b.zDist - a.zDist);
        const nodeMap = new Map<number, ProjectedNode>();
        projectedNodes.forEach((pn) => nodeMap.set(pn.nodo.id, pn));

        const drawLine3D = (idA: number, idB: number, color: string) => {
          const pA = nodeMap.get(idA);
          const pB = nodeMap.get(idB);
          if (!pA || !pB) return;
          const mod = (pA.intensidad + pB.intensidad) / 2.0;
          ctx.strokeStyle = color;
          ctx.lineWidth = 1 + mod * 3;
          ctx.beginPath();
          ctx.moveTo(pA.x2d, pA.y2d);
          ctx.lineTo(pB.x2d, pB.y2d);
          ctx.stroke();
        };

        // Aristas 3D
        for (let i = 0; i < 9; i++) drawLine3D(i, i + 1, 'rgba(56, 189, 248, 0.5)');
        drawLine3D(9, 0, 'rgba(56, 189, 248, 0.5)');

        for (let i = 0; i < 9; i++) drawLine3D(10 + i, 10 + i + 1, 'rgba(244, 114, 182, 0.5)');
        drawLine3D(19, 10, 'rgba(244, 114, 182, 0.5)');

        // Pecho Tetraedro
        const tetra = [[20, 21], [21, 22], [22, 20], [20, 23], [21, 23], [22, 23], [20, 24], [21, 24], [22, 24], [23, 24]];
        tetra.forEach(([u, v]) => drawLine3D(u, v, 'rgba(251, 191, 36, 0.7)'));

        // Dantiens & Corona
        drawLine3D(26, 0, 'rgba(52, 211, 153, 0.7)');
        drawLine3D(26, 10, 'rgba(52, 211, 153, 0.7)');
        drawLine3D(26, 24, 'rgba(16, 185, 129, 0.85)');
        drawLine3D(24, 25, 'rgba(192, 132, 252, 0.8)');

        // Dibujo de Nodos 3D
        projectedNodes.forEach((pn) => {
          const { nodo, x2d, y2d, intensidad } = pn;
          const isSelected = selectedNodeId === nodo.id;
          const rBase = nodo.tipo === 'dantien_central' ? 10 : 7;
          const rPulse = rBase + intensidad * 8;

          const aura = ctx.createRadialGradient(x2d, y2d, 1, x2d, y2d, rPulse * 2.5);
          aura.addColorStop(0, nodo.colorBaseHex);
          aura.addColorStop(1, 'transparent');
          ctx.fillStyle = aura;
          ctx.beginPath();
          ctx.arc(x2d, y2d, rPulse * 2.5, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = nodo.colorBaseHex;
          ctx.beginPath();
          ctx.arc(x2d, y2d, rPulse, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(x2d, y2d, 3, 0, Math.PI * 2);
          ctx.fill();

          if (isSelected) {
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.setLineDash([3, 3]);
            ctx.beginPath();
            ctx.arc(x2d, y2d, rPulse + 6, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
          }

          ctx.fillStyle = '#e2e8f0';
          ctx.font = '10px monospace';
          ctx.fillText(`${nodo.id}:${nodo.nombre.split('_')[0]}`, x2d + rPulse + 4, y2d + 3);
        });

        // HUD 3D
        ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
        ctx.strokeStyle = 'rgba(51, 65, 85, 0.6)';
        ctx.fillRect(16, 16, 240, 58);
        ctx.strokeRect(16, 16, 240, 58);

        ctx.fillStyle = '#34d399';
        ctx.font = 'bold 11px monospace';
        ctx.fillText('RED 3D ORBITAL (27 CENTROS)', 26, 34);
        ctx.fillStyle = '#94a3b8';
        ctx.font = '10px monospace';
        ctx.fillText(`CÁMARA: Azim ${(cameraRot.azimuth).toFixed(2)} | Elev ${(cameraRot.elevation).toFixed(2)}`, 26, 48);
        ctx.fillText(`RMS AUDIO: ${(res.rms * 100).toFixed(0)}%`, 26, 62);
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [viewMode, genero, cameraRot, zoom, audioSource, sensibilidad, selectedNodeId, isPlayingAudio, refImageSrc, evolucionOrganica]);

  // Mouse handlers for 3D Orbit
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (viewMode !== 'orbital3D') return;
    isDraggingRef.current = true;
    lastMousePosRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDraggingRef.current || viewMode !== 'orbital3D') return;
    const dx = e.clientX - lastMousePosRef.current.x;
    const dy = e.clientY - lastMousePosRef.current.y;
    lastMousePosRef.current = { x: e.clientX, y: e.clientY };

    setCameraRot((prev) => ({
      azimuth: prev.azimuth + dx * 0.008,
      elevation: Math.max(-1.4, Math.min(1.4, prev.elevation + dy * 0.008)),
    }));
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    if (viewMode !== 'orbital3D') return;
    e.preventDefault();
    setZoom((prev) => Math.max(15, Math.min(80, prev - e.deltaY * 0.03)));
  };

  // Click selection
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = (e.clientX - rect.left) * (canvas.width / rect.width);
    const clickY = (e.clientY - rect.top) * (canvas.height / rect.height);

    let closestId: number | null = null;
    let minDist = 35;

    if (viewMode === 'humano2D') {
      const allNodes = [...MALE_10_NODES, ...FEMALE_10_NODES, ...COMMON_6_NODES, DANTIEN_NODE];
      allNodes.forEach((node) => {
        const nx = node.x * canvas.width;
        const ny = node.y * canvas.height;
        const dist = Math.hypot(clickX - nx, clickY - ny);
        if (dist < minDist) {
          minDist = dist;
          closestId = node.id;
        }
      });
    } else {
      CENTROS_27_CATALOGO.forEach((nodo) => {
        const rawPos: [number, number, number] = [...nodo.posicion];
        const rotated = rot3D(rawPos, cameraRot.elevation, cameraRot.azimuth, 0);
        const zCam = rotated[2] + 8.5;
        const scale = (zoom * 22) / Math.max(0.5, zCam);
        const x2d = canvas.width / 2 + rotated[0] * scale;
        const y2d = canvas.height / 2 + 10 - rotated[1] * scale;
        const dist = Math.hypot(clickX - x2d, clickY - y2d);
        if (dist < minDist) {
          minDist = dist;
          closestId = nodo.id;
        }
      });
    }

    if (closestId !== null) {
      setSelectedNodeId(closestId);
    }
  };

  // Download Python Script
  const handleDownloadPythonScript = () => {
    const code = generateCentros27AudioScript(params);
    const blob = new Blob([code], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'centros27_audio.py';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Download High-Res Canvas Render
  const handleDownloadCanvasRender = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `centros27_${genero}_${viewMode}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleCopyCliCommand = (cmd: string) => {
    navigator.clipboard.writeText(cmd);
    setHasCopied(true);
    setTimeout(() => setHasCopied(false), 2000);
  };

  const selectedNode = CENTROS_27_CATALOGO.find((n) => n.id === selectedNodeId) || CENTROS_27_CATALOGO[26];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-2xl space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-emerald-950 border border-emerald-800/60 text-emerald-400">
              <Volume2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
                27 Centros de Gravedad & Visualización Humana Modulada por Sonido
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-900/60 text-emerald-300 border border-emerald-700/50">
                  centros27_audio.py
                </span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                26 Nodos Periféricos (10 Hombre + 10 Mujer + 6 Comunes) + 1 Dantien Central • Mapeo Vectorial y Espectral
              </p>
            </div>
          </div>
        </div>

        {/* Top Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleDownloadCanvasRender}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border border-cyan-700 text-xs font-semibold transition-all cursor-pointer shadow-sm"
            title="Exportar imagen PNG renderizada"
          >
            <Camera className="w-3.5 h-3.5" />
            Exportar PNG
          </button>

          <button
            onClick={handleDownloadPythonScript}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-semibold text-xs transition-all shadow-md cursor-pointer"
            title="Descargar script completo centros27_audio.py"
          >
            <Download className="w-3.5 h-3.5" />
            Descargar centros27_audio.py
          </button>

          <button
            onClick={() => {
              const code = generateCentros27AudioScript(params);
              navigator.clipboard.writeText(code);
              setHasCopied(true);
              setTimeout(() => setHasCopied(false), 2000);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-all cursor-pointer"
          >
            {hasCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {hasCopied ? '¡Copiado!' : 'Copiar Script'}
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Canvas Area (7 Cols) */}
        <div className="lg:col-span-7 flex flex-col space-y-3">
          <div className="relative rounded-xl overflow-hidden border border-slate-800 bg-slate-950 aspect-[3/2] flex items-center justify-center shadow-inner">
            <canvas
              ref={canvasRef}
              width={1536}
              height={1024}
              className={`w-full h-full ${viewMode === 'orbital3D' ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'}`}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onWheel={handleWheel}
              onClick={handleCanvasClick}
            />

            {/* Mode Tag */}
            <div className="absolute top-3 right-3 bg-slate-950/80 backdrop-blur-md px-2.5 py-1 rounded-md border border-slate-800 text-[10px] text-slate-400 pointer-events-none font-mono">
              {viewMode === 'humano2D' ? 'Vista Vectorial Humana 2D' : 'Red 3D Orbital Interactiva'}
            </div>
          </div>

          {/* Quick Toolbar: Mode, Gender, Reference Background, Audio */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-lg bg-slate-950/70 border border-slate-800 text-xs">
            {/* View Mode Toggle */}
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400 font-semibold mr-1">Vista:</span>
              <button
                onClick={() => setViewMode('humano2D')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                  viewMode === 'humano2D'
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-700'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <User className="w-3.5 h-3.5" />
                Humana 2D (Script)
              </button>
              <button
                onClick={() => setViewMode('orbital3D')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                  viewMode === 'orbital3D'
                    ? 'bg-sky-950 text-sky-300 border border-sky-700'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                Orbital 3D
              </button>
            </div>

            {/* Gender Selector */}
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400 font-semibold mr-1">Género:</span>
              <button
                onClick={() => setGenero('hombre')}
                className={`px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                  genero === 'hombre'
                    ? 'bg-sky-950 text-sky-300 border border-sky-700'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Hombre
              </button>
              <button
                onClick={() => setGenero('mujer')}
                className={`px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                  genero === 'mujer'
                    ? 'bg-pink-950 text-pink-300 border border-pink-700'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Mujer
              </button>
            </div>

            {/* Organic Audio Evolution Toggle */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setEvolucionOrganica(!evolucionOrganica)}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                  evolucionOrganica
                    ? 'bg-purple-950 text-purple-300 border border-purple-700'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
                title="Evolución anatómica dinámica: modulación de rostro, ojos, caja torácica, respiración y extremidades por bandas sonoras"
              >
                <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                {evolucionOrganica ? 'Evolución Activa' : 'Cuerpo Estático'}
              </button>
            </div>

            {/* Background Reference Image Button */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => refImageInputRef.current?.click()}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                  refImageSrc ? 'bg-amber-950 text-amber-300 border border-amber-700' : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
                title="Cargar imagen de referencia de fondo"
              >
                <ImageIcon className="w-3.5 h-3.5 text-amber-400" />
                {refImageSrc ? 'Fondo Activo' : 'Cargar Referencia'}
              </button>

              <input
                ref={refImageInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleRefImageUpload}
              />

              {refImageSrc && (
                <button
                  onClick={() => {
                    refImageElem.current = null;
                    setRefImageSrc(null);
                  }}
                  className="text-[10px] text-slate-500 hover:text-rose-400 cursor-pointer underline"
                >
                  Quitar
                </button>
              )}
            </div>

            {/* Audio Toggle */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsPlayingAudio(!isPlayingAudio)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                  isPlayingAudio
                    ? 'bg-emerald-900/60 text-emerald-300 border border-emerald-700'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-300'
                }`}
              >
                {isPlayingAudio ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                {isPlayingAudio ? 'Audio ON' : 'Audio OFF'}
              </button>
            </div>
          </div>
        </div>

        {/* Controls & Spectral Telemetry (5 Cols) */}
        <div className="lg:col-span-5 flex flex-col space-y-4">
          {/* Audio Input Selector & File Uploader */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-3">
            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center justify-between">
              <span>Fuente de Entrada de Audio</span>
              <span className="text-[11px] text-emerald-400 font-mono">
                {audioSource === 'sintetizador528' ? 'Portadora 528 Hz + Pulso 4/4' : customAudioName || 'Audio Externo'}
              </span>
            </h3>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  setAudioSource('sintetizador528');
                  setIsPlayingAudio(true);
                }}
                className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  audioSource === 'sintetizador528'
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                <Radio className="w-3.5 h-3.5 text-emerald-400" />
                Sintetizador 528 Hz
              </button>

              <button
                onClick={() => fileInputRef.current?.click()}
                className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  audioSource === 'archivo'
                    ? 'bg-cyan-950 text-cyan-300 border border-cyan-800'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                <Upload className="w-3.5 h-3.5 text-cyan-400" />
                Cargar Archivo Audio
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*"
              className="hidden"
              onChange={handleFileUpload}
            />

            {/* Sensibilidad Slider */}
            <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
              <span className="text-slate-400">Sensibilidad de Reactividad:</span>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min="0.5"
                  max="3.0"
                  step="0.1"
                  value={sensibilidad}
                  onChange={(e) => setSensibilidad(parseFloat(e.target.value))}
                  className="w-24 accent-emerald-400 cursor-pointer"
                />
                <span className="font-mono text-emerald-300 text-xs w-8 text-right">
                  {sensibilidad.toFixed(1)}x
                </span>
              </div>
            </div>
          </div>

          {/* Equalizer Frequency Bands Monitor */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-3">
            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center justify-between">
              <span>Espectro de Frecuencias (26 Nodos + Dantien)</span>
              <span className="text-[10px] text-slate-400">RMS: {(resonancia.rms * 100).toFixed(0)}%</span>
            </h3>

            <div className="grid grid-cols-4 gap-2">
              {[
                { label: 'Sub-Grave', val: resonancia.frecuenciasPromedio.subGrave, color: 'bg-sky-500' },
                { label: 'Grave', val: resonancia.frecuenciasPromedio.grave, color: 'bg-sky-400' },
                { label: 'Medio-Bajo', val: resonancia.frecuenciasPromedio.medioBajo, color: 'bg-blue-400' },
                { label: 'Medio', val: resonancia.frecuenciasPromedio.medio, color: 'bg-pink-400' },
                { label: 'Medio-Alto', val: resonancia.frecuenciasPromedio.medioAlto, color: 'bg-pink-500' },
                { label: 'Agudo', val: resonancia.frecuenciasPromedio.agudo, color: 'bg-fuchsia-400' },
                { label: 'Aire >8k', val: resonancia.frecuenciasPromedio.aire, color: 'bg-purple-400' },
                { label: '528 Hz', val: resonancia.frecuenciasPromedio.armonico528, color: 'bg-amber-400' },
              ].map((banda, idx) => (
                <div key={idx} className="p-2 rounded bg-slate-900 border border-slate-800/80 flex flex-col space-y-1">
                  <span className="text-[10px] text-slate-400 truncate">{banda.label}</span>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${banda.color} transition-all duration-75`}
                      style={{ width: `${Math.min(100, Math.max(8, banda.val * 100 * sensibilidad))}%` }}
                    />
                  </div>
                  <span className="text-[9px] font-mono text-slate-300 text-right">
                    {(banda.val * 100).toFixed(0)}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Node Inspector Card */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center justify-between">
              <span>Inspector de Nodo Seleccionado</span>
              <span
                className="text-[10px] px-2 py-0.5 rounded font-mono font-semibold"
                style={{ backgroundColor: `${selectedNode.colorBaseHex}33`, color: selectedNode.colorBaseHex }}
              >
                ID #{selectedNode.id}
              </span>
            </h3>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-slate-900/90 p-2 rounded border border-slate-800">
                <span className="text-slate-500 block text-[10px]">Nombre y Tipo:</span>
                <span className="font-semibold text-slate-200">{selectedNode.nombre}</span>
                <span className="text-[10px] text-slate-400 block capitalize">({selectedNode.tipo})</span>
              </div>

              <div className="bg-slate-900/90 p-2 rounded border border-slate-800">
                <span className="text-slate-500 block text-[10px]">Banda de Audio:</span>
                <span className="font-semibold text-emerald-300 uppercase">{selectedNode.bandaAudio}</span>
                <span className="text-[10px] text-slate-400 block">
                  [{selectedNode.frecuenciaRangoHz[0]} - {selectedNode.frecuenciaRangoHz[1]} Hz]
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-300 italic pt-1">{selectedNode.descripcion}</p>
          </div>

          {/* CLI Execution Guide (Matching user request) */}
          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-300 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-yellow-400" />
                Ejecución CLI en Terminal
              </span>
              <span className="text-[10px] text-slate-400 font-mono">pip install pillow numpy librosa soundfile</span>
            </div>

            <div className="space-y-1.5 font-mono text-[11px]">
              <div
                onClick={() =>
                  handleCopyCliCommand(
                    'python centros27_audio.py --audio mi_sonido.wav --genero hombre --salida resultado.png'
                  )
                }
                className="p-2 rounded bg-slate-900 hover:bg-slate-800/90 text-sky-300 border border-slate-800 cursor-pointer transition-all flex items-center justify-between group"
              >
                <span className="truncate">python centros27_audio.py --audio mi_sonido.wav --genero hombre --salida resultado.png</span>
                <Copy className="w-3 h-3 opacity-60 group-hover:opacity-100 flex-shrink-0 ml-2" />
              </div>

              <div
                onClick={() =>
                  handleCopyCliCommand(
                    'python centros27_audio.py --audio mi_sonido.wav --genero mujer --salida resultado.png'
                  )
                }
                className="p-2 rounded bg-slate-900 hover:bg-slate-800/90 text-pink-300 border border-slate-800 cursor-pointer transition-all flex items-center justify-between group"
              >
                <span className="truncate">python centros27_audio.py --audio mi_sonido.wav --genero mujer --salida resultado.png</span>
                <Copy className="w-3 h-3 opacity-60 group-hover:opacity-100 flex-shrink-0 ml-2" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
