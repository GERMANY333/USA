import React, { useState, useEffect, useRef } from 'react';
import { ProcessedSignal, PhotonicParams } from '../types';
import { Atom, Play, Square, RefreshCw, Volume2, VolumeX, Eye, Info, Sparkles, Layers, Download, Check, Compass, Shield, Clock, Zap, Activity, ArrowRight, Gauge, Sliders } from 'lucide-react';
import { generateCentros26FuncionalPythonScript } from '../engine/pythonScriptGenerator';
import { safeCloseAudioContext } from '../engine/audioSynth';
import {
  factorTemporal,
  tiempoSimulado,
  frecuenciaDesdeTiempo,
  tiempoDelFrame,
  indice4x4Temporal,
  FRECUENCIA_TEMPORAL_INICIAL,
  FRECUENCIA_TEMPORAL_FINAL,
  TIEMPO_REFERENCIA_TEMPORAL,
} from '../engine/photonicEngine';

interface Centros26FuncionalVisualizerProps {
  signal: ProcessedSignal;
  params?: PhotonicParams;
}

// 3D rotation utilities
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

export const Centros26FuncionalVisualizer: React.FC<Centros26FuncionalVisualizerProps> = ({
  signal,
  params,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Animation state
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [frame, setFrame] = useState<number>(0);
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(1);
  const [isAudioActive, setIsAudioActive] = useState<boolean>(false);
  const [hasCopied, setHasCopied] = useState<boolean>(false);

  // Temporal Deformation State (351 Hz -> 702 Hz)
  const [frecuenciaTemporal, setFrecuenciaTemporal] = useState<number>(351.0);
  const [modulateSpeedWithFrequency, setModulateSpeedWithFrequency] = useState<boolean>(true);
  const [isAutoSweepFrequency, setIsAutoSweepFrequency] = useState<boolean>(false);
  const [sweepDirection, setSweepDirection] = useState<number>(1);
  const [soundMode, setSoundMode] = useState<'temporalFreq' | 'solfeggio528'>('temporalFreq');

  // Camera Orbit State
  const [cameraRot, setCameraRot] = useState<{ azimuth: number; elevation: number }>({
    azimuth: 0.65,
    elevation: 0.38,
  });
  const [zoom, setZoom] = useState<number>(38);
  const isDraggingRef = useRef<boolean>(false);
  const lastMousePosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Layer Visibility Toggles
  const [showHombre, setShowHombre] = useState<boolean>(true);
  const [showMujer, setShowMujer] = useState<boolean>(true);
  const [showDantiens, setShowDantiens] = useState<boolean>(true);
  const [showPecho, setShowPecho] = useState<boolean>(true);
  const [showExterior, setShowExterior] = useState<boolean>(true);
  const [showConnections, setShowConnections] = useState<boolean>(true);
  const [showOuterWireframe, setShowOuterWireframe] = useState<boolean>(true);
  const [showDantienToChestLines, setShowDantienToChestLines] = useState<boolean>(true);

  // Web Audio Context for pure 528 Hz synthesis
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  const N_HOMBRE = 10;
  const N_MUJER = 10;
  const N_PECHO = 5;
  const N_EXTERIOR = 1;
  const TOTAL = 26;
  const FRECUENCIA = 528.0;
  const FACTOR = -1.0 / 12.0;
  const RADIO_EXTERIOR = 4.8;
  const RADIO_PECHO = 1.8;

  const DANTIEN_HOMBRE: [number, number, number] = [-2.0, 0.0, -0.5];
  const DANTIEN_MUJER: [number, number, number] = [2.0, 0.0, -0.5];

  // Base Body Centers Generation
  const generarCentrosCuerpo = (dantien: [number, number, number], sentido: number): [number, number, number][] => {
    const centros: [number, number, number][] = [];
    for (let i = 0; i < 10; i++) {
      const angulo = sentido * 2.0 * Math.PI * (i / 10.0);
      const nivel = ((i % 3) - 1) * 0.65;
      const radio = 1.0 + 0.1 * i;
      const x = dantien[0] + radio * Math.cos(angulo);
      const y = dantien[1] + radio * Math.sin(angulo);
      const z = dantien[2] + nivel;
      centros.push([x, y, z]);
    }
    return centros;
  };

  const baseHombre = useRef(generarCentrosCuerpo(DANTIEN_HOMBRE, +1)).current;
  const baseMujer = useRef(generarCentrosCuerpo(DANTIEN_MUJER, -1)).current;

  // Chest Tetrahedron: 4 vertices + 1 center in [0, 0, 1.5]
  const centroPecho: [number, number, number] = [0.0, 0.0, 1.5];
  const a = RADIO_PECHO / Math.sqrt(3);
  const basePechoTetraedro = useRef<[number, number, number][]>([
    [centroPecho[0] + a, centroPecho[1] + a, centroPecho[2] + a],
    [centroPecho[0] + a, centroPecho[1] - a, centroPecho[2] - a],
    [centroPecho[0] - a, centroPecho[1] + a, centroPecho[2] - a],
    [centroPecho[0] - a, centroPecho[1] - a, centroPecho[2] + a],
    [centroPecho[0], centroPecho[1], centroPecho[2]], // 5th center: geometric nucleus
  ]).current;

  // Web Audio 528 Hz Setup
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
      const initialFreq = soundMode === 'temporalFreq' ? frecuenciaTemporal : 528.0;
      osc.frequency.setValueAtTime(initialFreq, ctx.currentTime);

      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.3);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();

      oscRef.current = osc;
      gainRef.current = gain;
    } catch (err) {
      console.warn('Web Audio error:', err);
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
          localGain.gain.cancelScheduledValues(localCtx.currentTime);
          localGain.gain.setValueAtTime(Math.max(localGain.gain.value, 0.0001), localCtx.currentTime);
          localGain.gain.exponentialRampToValueAtTime(0.0001, localCtx.currentTime + 0.12);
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
      }, 140);
    };
  }, [isAudioActive]);

  // Update audio pitch dynamically when frequency or mode changes
  useEffect(() => {
    if (audioCtxRef.current && audioCtxRef.current.state !== 'closed' && oscRef.current && isAudioActive) {
      const targetFreq = soundMode === 'temporalFreq' ? frecuenciaTemporal : 528.0;
      oscRef.current.frequency.setTargetAtTime(targetFreq, audioCtxRef.current.currentTime, 0.05);
    }
  }, [frecuenciaTemporal, soundMode, isAudioActive]);

  // Frequency auto sweep (351 Hz <-> 702 Hz)
  useEffect(() => {
    if (!isAutoSweepFrequency || !isPlaying) return;
    const interval = setInterval(() => {
      setFrecuenciaTemporal((prev) => {
        let next = prev + 2.5 * sweepDirection;
        if (next >= FRECUENCIA_TEMPORAL_FINAL) {
          next = FRECUENCIA_TEMPORAL_FINAL;
          setSweepDirection(-1);
        } else if (next <= FRECUENCIA_TEMPORAL_INICIAL) {
          next = FRECUENCIA_TEMPORAL_INICIAL;
          setSweepDirection(1);
        }
        return next;
      });
    }, 40);
    return () => clearInterval(interval);
  }, [isAutoSweepFrequency, isPlaying, sweepDirection]);

  // Temporal Deformation Calculations
  const factorTemp = factorTemporal(frecuenciaTemporal);
  const tSimulado = tiempoSimulado(frecuenciaTemporal);
  const frecInversa = frecuenciaDesdeTiempo(tSimulado);
  const tDelFrame = tiempoDelFrame(frame, frecuenciaTemporal);
  const idxTemporal = indice4x4Temporal(tDelFrame, frecuenciaTemporal);

  // Effective speed: at 351 Hz factor=1.0 (1x speed), at 702 Hz factor=0.5 (2x speed)
  const effectiveSpeedMultiplier = modulateSpeedWithFrequency
    ? speedMultiplier * (1.0 / factorTemp)
    : speedMultiplier;

  // Animation Loop
  useEffect(() => {
    let animId: number;
    const update = () => {
      if (isPlaying) {
        setFrame((prev) => (prev + effectiveSpeedMultiplier) % (16 * 64 * 4));
      }
      animId = requestAnimationFrame(update);
    };
    animId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(animId);
  }, [isPlaying, effectiveSpeedMultiplier]);

  // Current Feedback and 4x4 State
  const pos4x4 = modulateSpeedWithFrequency ? idxTemporal.indice : (Math.floor(frame) % 16);
  const fila4x4 = Math.floor(pos4x4 / 4);
  const col4x4 = pos4x4 % 4;
  const fase4x4 = (2.0 * Math.PI * pos4x4) / 16.0;
  const faseFactor = frame * FACTOR * 0.05;
  const sonidoMod = Math.sin(2.0 * Math.PI * FRECUENCIA * frame * 0.00001);
  const radioExteriorDinamico = RADIO_EXTERIOR * (1.0 + 0.12 * sonidoMod);

  // Mouse Orbit controls
  const handleMouseDown = (e: React.MouseEvent) => {
    isDraggingRef.current = true;
    lastMousePosRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - lastMousePosRef.current.x;
    const dy = e.clientY - lastMousePosRef.current.y;
    lastMousePosRef.current = { x: e.clientX, y: e.clientY };

    setCameraRot((prev) => ({
      azimuth: prev.azimuth - dx * 0.012,
      elevation: Math.max(-1.4, Math.min(1.4, prev.elevation + dy * 0.012)),
    }));
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    setZoom((prev) => Math.max(18, Math.min(85, prev - e.deltaY * 0.04)));
  };

  // 3D Canvas Rendering
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const cx = width / 2;
    const cy = height / 2;

    ctx.clearRect(0, 0, width, height);

    // Deep space gradient
    const bgGrad = ctx.createRadialGradient(cx, cy, 30, cx, cy, width * 0.7);
    bgGrad.addColorStop(0, '#090d16');
    bgGrad.addColorStop(0.6, '#04070d');
    bgGrad.addColorStop(1, '#020306');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Transform body centers relative to dantien
    const transformarCuerpo = (
      puntos: [number, number, number][],
      dantien: [number, number, number],
      angulo: number
    ): [number, number, number][] => {
      return puntos.map((p) => {
        const rel: [number, number, number] = [p[0] - dantien[0], p[1] - dantien[1], p[2] - dantien[2]];
        const rot = rot3D(rel, angulo, angulo * 0.7, angulo * 0.35);
        return [rot[0] + dantien[0], rot[1] + dantien[1], rot[2] + dantien[2]];
      });
    };

    const anguloHombre = frame * 0.035 * FACTOR;
    const anguloMujer = -frame * 0.035 * FACTOR;
    const hombreActual = transformarCuerpo(baseHombre, DANTIEN_HOMBRE, anguloHombre);
    const mujerActual = transformarCuerpo(baseMujer, DANTIEN_MUJER, anguloMujer);

    // Chest transformation relative to center [0, 0, 1.5]
    const pechoActual = basePechoTetraedro.map((p) => {
      const rel: [number, number, number] = [p[0] - centroPecho[0], p[1] - centroPecho[1], p[2] - centroPecho[2]];
      const rot = rot3D(rel, frame * 0.025, frame * 0.018, frame * 0.012);
      return [rot[0] + centroPecho[0], rot[1] + centroPecho[1], rot[2] + centroPecho[2]];
    });

    const exteriorActual: [number, number, number][] = [[0.0, 0.0, 0.0]];

    // Camera 3D projection
    const project3D = (p: [number, number, number]): { x: number; y: number; z: number; visible: boolean } => {
      const cAz = Math.cos(cameraRot.azimuth), sAz = Math.sin(cameraRot.azimuth);
      const x1 = cAz * p[0] - sAz * p[1];
      const y1 = sAz * p[0] + cAz * p[1];
      const z1 = p[2];

      const cEl = Math.cos(cameraRot.elevation), sEl = Math.sin(cameraRot.elevation);
      const y2 = cEl * y1 - sEl * z1;
      const z2 = sEl * y1 + cEl * z1;

      const cameraDist = 18;
      const zCam = z2 + cameraDist;
      if (zCam < 0.2) return { x: 0, y: 0, z: -100, visible: false };

      const fov = (zoom * 14) / zCam;
      return {
        x: cx + x1 * fov,
        y: cy - y2 * fov,
        z: z2,
        visible: true,
      };
    };

    // Draw coordinate reference grid
    ctx.strokeStyle = 'rgba(30, 41, 59, 0.35)';
    ctx.lineWidth = 1;
    for (let gx = -6; gx <= 6; gx += 2) {
      const p1 = project3D([gx, -6, -1.2]);
      const p2 = project3D([gx, 6, -1.2]);
      if (p1.visible && p2.visible) {
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }
    }
    for (let gy = -6; gy <= 6; gy += 2) {
      const p1 = project3D([-6, gy, -1.2]);
      const p2 = project3D([6, gy, -1.2]);
      if (p1.visible && p2.visible) {
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }
    }

    // Outer Perception Sphere Wireframe (Radius 4.8 modulated by 528 Hz)
    if (showOuterWireframe && showExterior) {
      const latSteps = 8;
      const lonSteps = 16;
      ctx.strokeStyle = `rgba(16, 185, 129, ${0.12 + 0.08 * Math.abs(sonidoMod)})`;
      ctx.lineWidth = 0.8;

      for (let i = 0; i <= latSteps; i++) {
        const phi = (Math.PI * i) / latSteps - Math.PI / 2;
        const rLat = radioExteriorDinamico * Math.cos(phi);
        const zLat = radioExteriorDinamico * Math.sin(phi);

        ctx.beginPath();
        let started = false;
        for (let j = 0; j <= lonSteps; j++) {
          const theta = (2 * Math.PI * j) / lonSteps;
          const px = rLat * Math.cos(theta);
          const py = rLat * Math.sin(theta);
          const proj = project3D([px, py, zLat]);
          if (proj.visible) {
            if (!started) {
              ctx.moveTo(proj.x, proj.y);
              started = true;
            } else {
              ctx.lineTo(proj.x, proj.y);
            }
          }
        }
        ctx.stroke();
      }

      for (let j = 0; j < lonSteps; j += 2) {
        const theta = (2 * Math.PI * j) / lonSteps;
        ctx.beginPath();
        let started = false;
        for (let i = 0; i <= latSteps; i++) {
          const phi = (Math.PI * i) / latSteps - Math.PI / 2;
          const px = radioExteriorDinamico * Math.cos(phi) * Math.cos(theta);
          const py = radioExteriorDinamico * Math.cos(phi) * Math.sin(theta);
          const pz = radioExteriorDinamico * Math.sin(phi);
          const proj = project3D([px, py, pz]);
          if (proj.visible) {
            if (!started) {
              ctx.moveTo(proj.x, proj.y);
              started = true;
            } else {
              ctx.lineTo(proj.x, proj.y);
            }
          }
        }
        ctx.stroke();
      }
    }

    // Lines Dantien -> Chest
    if (showDantienToChestLines) {
      const pDantienH = project3D(DANTIEN_HOMBRE);
      const pDantienM = project3D(DANTIEN_MUJER);
      const pChestCenter = project3D(centroPecho);

      if (pDantienH.visible && pChestCenter.visible) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(pDantienH.x, pDantienH.y);
        ctx.lineTo(pChestCenter.x, pChestCenter.y);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      if (pDantienM.visible && pChestCenter.visible) {
        ctx.strokeStyle = 'rgba(236, 72, 153, 0.45)';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(pDantienM.x, pDantienM.y);
        ctx.lineTo(pChestCenter.x, pChestCenter.y);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    // Local connections within Hombre centers (dist < 1.8)
    if (showConnections && showHombre) {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
      ctx.lineWidth = 1;
      for (let i = 0; i < hombreActual.length; i++) {
        for (let j = i + 1; j < hombreActual.length; j++) {
          const dx = hombreActual[i][0] - hombreActual[j][0];
          const dy = hombreActual[i][1] - hombreActual[j][1];
          const dz = hombreActual[i][2] - hombreActual[j][2];
          const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
          if (dist < 1.8) {
            const p1 = project3D(hombreActual[i]);
            const p2 = project3D(hombreActual[j]);
            if (p1.visible && p2.visible) {
              ctx.beginPath();
              ctx.moveTo(p1.x, p1.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.stroke();
            }
          }
        }
      }
    }

    // Local connections within Mujer centers (dist < 1.8)
    if (showConnections && showMujer) {
      ctx.strokeStyle = 'rgba(236, 72, 153, 0.22)';
      ctx.lineWidth = 1;
      for (let i = 0; i < mujerActual.length; i++) {
        for (let j = i + 1; j < mujerActual.length; j++) {
          const dx = mujerActual[i][0] - mujerActual[j][0];
          const dy = mujerActual[i][1] - mujerActual[j][1];
          const dz = mujerActual[i][2] - mujerActual[j][2];
          const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
          if (dist < 1.8) {
            const p1 = project3D(mujerActual[i]);
            const p2 = project3D(mujerActual[j]);
            if (p1.visible && p2.visible) {
              ctx.beginPath();
              ctx.moveTo(p1.x, p1.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.stroke();
            }
          }
        }
      }
    }

    // Chest Tetrahedron Faces and Wireframe (4 vertices + 1 center)
    if (showPecho) {
      const caras = [
        [0, 1, 2],
        [0, 1, 3],
        [0, 2, 3],
        [1, 2, 3],
      ];

      // Draw semi-transparent tetrahedral faces
      caras.forEach((cara) => {
        const p0 = project3D(pechoActual[cara[0]]);
        const p1 = project3D(pechoActual[cara[1]]);
        const p2 = project3D(pechoActual[cara[2]]);

        if (p0.visible && p1.visible && p2.visible) {
          ctx.fillStyle = 'rgba(52, 211, 153, 0.08)';
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.closePath();
          ctx.fill();

          ctx.strokeStyle = 'rgba(52, 211, 153, 0.45)';
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }
      });

      // Internal lines from 4 vertices to the 5th nucleus center
      const pCenter = project3D(pechoActual[4]);
      if (pCenter.visible) {
        ctx.strokeStyle = 'rgba(167, 243, 208, 0.3)';
        ctx.lineWidth = 1;
        for (let v = 0; v < 4; v++) {
          const pv = project3D(pechoActual[v]);
          if (pv.visible) {
            ctx.beginPath();
            ctx.moveTo(pv.x, pv.y);
            ctx.lineTo(pCenter.x, pCenter.y);
            ctx.stroke();
          }
        }
      }
    }

    // Collect all renderable spheres with depth sorting
    interface RenderSphere {
      x: number;
      y: number;
      z: number;
      radius: number;
      color: string;
      glowColor: string;
      label?: string;
      isStar?: boolean;
    }

    const spheresToRender: RenderSphere[] = [];

    // 10 Hombre Centers
    if (showHombre) {
      hombreActual.forEach((p, idx) => {
        const proj = project3D(p);
        if (proj.visible) {
          spheresToRender.push({
            x: proj.x,
            y: proj.y,
            z: proj.z,
            radius: 5.5,
            color: '#38bdf8',
            glowColor: 'rgba(56, 189, 248, 0.4)',
            label: `H${idx + 1}`,
          });
        }
      });
    }

    // 10 Mujer Centers
    if (showMujer) {
      mujerActual.forEach((p, idx) => {
        const proj = project3D(p);
        if (proj.visible) {
          spheresToRender.push({
            x: proj.x,
            y: proj.y,
            z: proj.z,
            radius: 5.5,
            color: '#f43f5e',
            glowColor: 'rgba(244, 63, 94, 0.4)',
            label: `M${idx + 1}`,
          });
        }
      });
    }

    // 2 Dantiens (Memoria & Rotación)
    if (showDantiens) {
      const projDH = project3D(DANTIEN_HOMBRE);
      if (projDH.visible) {
        spheresToRender.push({
          x: projDH.x,
          y: projDH.y,
          z: projDH.z,
          radius: 9.5,
          color: '#fbbf24',
          glowColor: 'rgba(251, 191, 36, 0.65)',
          label: 'D-Hombre',
        });
      }

      const projDM = project3D(DANTIEN_MUJER);
      if (projDM.visible) {
        spheresToRender.push({
          x: projDM.x,
          y: projDM.y,
          z: projDM.z,
          radius: 9.5,
          color: '#c084fc',
          glowColor: 'rgba(192, 132, 252, 0.65)',
          label: 'D-Mujer',
        });
      }
    }

    // 5 Pecho Centers (Tetraedro)
    if (showPecho) {
      pechoActual.forEach((p, idx) => {
        const proj = project3D(p);
        if (proj.visible) {
          const isNucleus = idx === 4;
          spheresToRender.push({
            x: proj.x,
            y: proj.y,
            z: proj.z,
            radius: isNucleus ? 8 : 6,
            color: isNucleus ? '#10b981' : '#34d399',
            glowColor: 'rgba(52, 211, 153, 0.5)',
            label: isNucleus ? 'P-Centro' : `P${idx + 1}`,
          });
        }
      });
    }

    // 1 Exterior Perception Center
    if (showExterior) {
      const projExt = project3D(exteriorActual[0]);
      if (projExt.visible) {
        spheresToRender.push({
          x: projExt.x,
          y: projExt.y,
          z: projExt.z,
          radius: 11 + 3 * Math.abs(sonidoMod),
          color: '#34d399',
          glowColor: 'rgba(16, 185, 129, 0.7)',
          label: 'C26 Percepción',
          isStar: true,
        });
      }
    }

    // Depth Sorting (far to near)
    spheresToRender.sort((a, b) => a.z - b.z);

    // Draw Spheres
    spheresToRender.forEach((s) => {
      // Glow
      const glowRad = s.radius * 2.8;
      const grad = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, glowRad);
      grad.addColorStop(0, s.glowColor);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(s.x, s.y, glowRad, 0, Math.PI * 2);
      ctx.fill();

      // Core
      if (s.isStar) {
        // Draw star marker for Exterior Perception Center
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        const spikes = 6;
        const outerRadius = s.radius * 1.3;
        const innerRadius = s.radius * 0.55;
        for (let i = 0; i < spikes * 2; i++) {
          const r = i % 2 === 0 ? outerRadius : innerRadius;
          const angle = (i * Math.PI) / spikes;
          const sx = s.x + Math.cos(angle) * r;
          const sy = s.y + Math.sin(angle) * r;
          if (i === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      } else {
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Label
      if (s.label) {
        ctx.fillStyle = 'rgba(241, 245, 249, 0.85)';
        ctx.font = '9px monospace';
        ctx.fillText(s.label, s.x + s.radius + 4, s.y + 3);
      }
    });
  }, [
    frame,
    cameraRot,
    zoom,
    showHombre,
    showMujer,
    showDantiens,
    showPecho,
    showExterior,
    showConnections,
    showOuterWireframe,
    showDantienToChestLines,
    sonidoMod,
    radioExteriorDinamico,
    baseHombre,
    baseMujer,
    basePechoTetraedro,
    centroPecho,
  ]);

  const handleDownloadPythonScript = () => {
    const code = generateCentros26FuncionalPythonScript();
    const blob = new Blob([code], { type: 'text/x-python' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'centros_26_funcional_dantien_tetraedro.py';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setHasCopied(true);
    setTimeout(() => setHasCopied(false), 2000);
  };

  return (
    <div id="centros-26-funcional-visualizer" className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400">
            <Eye className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
              <span>PHOTONIC 40x40 — 26 Centros de Gravedad Funcionales</span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono border border-emerald-500/30">
                10H + 10M + 5P + 1Ext = 26
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Dantiens como ejes/memoria | Tetraedro espacial torácico rotativo en cualquier ángulo | Capa 26.ª interfaz persona ↔ exterior (528 Hz)
            </p>
          </div>
        </div>

        {/* Global Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setIsAudioActive(!isAudioActive)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
              isAudioActive
                ? 'bg-emerald-600 text-white border-emerald-500 shadow-lg shadow-emerald-900/30'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
            }`}
          >
            {isAudioActive ? <Volume2 className="w-3.5 h-3.5 animate-pulse" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>{isAudioActive ? '528 Hz Activo' : 'Activar 528 Hz'}</span>
          </button>

          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 text-slate-200 border border-slate-700 hover:bg-slate-700 transition-all cursor-pointer"
          >
            {isPlaying ? <Square className="w-3.5 h-3.5 text-amber-400 fill-amber-400" /> : <Play className="w-3.5 h-3.5 text-emerald-400 fill-emerald-400" />}
            <span>{isPlaying ? 'Pausar' : 'Reanudar'}</span>
          </button>

          <button
            onClick={() => setFrame(0)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700 transition-all cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>

          <button
            onClick={handleDownloadPythonScript}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-emerald-600 to-teal-600 text-white border border-emerald-500 hover:brightness-110 transition-all cursor-pointer shadow-md shadow-emerald-950/40"
          >
            {hasCopied ? <Check className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
            <span>Exportar Python</span>
          </button>
        </div>
      </div>

      {/* Main Interactive Stage & Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left / Center: Interactive 3D Canvas */}
        <div className="lg:col-span-8 flex flex-col space-y-3">
          <div
            className="relative w-full aspect-[16/10] bg-slate-950 rounded-xl border border-slate-800 overflow-hidden cursor-grab active:cursor-grabbing select-none"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onWheel={handleWheel}
          >
            <canvas ref={canvasRef} width={820} height={512} className="w-full h-full object-contain" />

            {/* Overlaid HUD status */}
            <div className="absolute top-3 left-3 bg-slate-900/85 backdrop-blur-md border border-slate-700/60 rounded-lg p-2.5 text-[11px] font-mono space-y-1 text-slate-300 pointer-events-none">
              <div className="flex items-center gap-2 text-emerald-400 font-bold">
                <Compass className="w-3.5 h-3.5" />
                <span>PHOTONIC 40x40 • 26 CENTROS</span>
              </div>
              <div>Frame: <span className="text-white font-bold">{Math.floor(frame)}</span> / {16 * 64 * 4}</div>
              <div>Ciclo 4x4: <span className="text-cyan-300 font-bold">Fila {fila4x4}</span>, <span className="text-cyan-300 font-bold">Col {col4x4}</span> (Índice {pos4x4})</div>
              <div>Fase 4x4: <span className="text-amber-300 font-bold">{(fase4x4 / Math.PI).toFixed(3)}π</span></div>
              <div>Frecuencia: <span className="text-yellow-400 font-bold">{frecuenciaTemporal.toFixed(1)} Hz</span></div>
              <div>Factor Temporal: <span className="text-emerald-300 font-bold">{factorTemp.toFixed(4)}</span> (T_sim = {tSimulado.toFixed(2)}s)</div>
              <div>Pulsación: <span className="text-teal-300 font-bold">{(radioExteriorDinamico).toFixed(2)} r_ext</span> (-1/12)</div>
            </div>

            {/* Orbit Helper */}
            <div className="absolute bottom-3 left-3 text-[10px] text-slate-500 bg-slate-950/70 px-2 py-1 rounded border border-slate-800/80 pointer-events-none">
              Arrastra para rotar la cámara 3D • Rueda para zoom
            </div>

            {/* Speed Multiplier Badge */}
            <div className="absolute top-3 right-3 flex items-center gap-1 bg-slate-900/85 border border-slate-800 rounded-lg p-1">
              {[0.5, 1, 2].map((s) => (
                <button
                  key={s}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSpeedMultiplier(s);
                  }}
                  className={`px-2 py-0.5 rounded text-[10px] font-mono cursor-pointer transition-all ${
                    speedMultiplier === s ? 'bg-emerald-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>
          </div>

          {/* Quick Layer Toggles */}
          <div className="flex flex-wrap items-center gap-2 bg-slate-950/50 p-2.5 rounded-xl border border-slate-800/80 text-xs">
            <span className="text-slate-400 font-semibold flex items-center gap-1 mr-1">
              <Layers className="w-3.5 h-3.5 text-slate-300" /> Capas:
            </span>

            <button
              onClick={() => setShowHombre(!showHombre)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-all cursor-pointer ${
                showHombre ? 'bg-sky-500/20 text-sky-300 border-sky-500/40' : 'bg-slate-800/50 text-slate-500 border-transparent'
              }`}
            >
              10 Hombre (+1)
            </button>

            <button
              onClick={() => setShowMujer(!showMujer)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-all cursor-pointer ${
                showMujer ? 'bg-rose-500/20 text-rose-300 border-rose-500/40' : 'bg-slate-800/50 text-slate-500 border-transparent'
              }`}
            >
              10 Mujer (-1)
            </button>

            <button
              onClick={() => setShowDantiens(!showDantiens)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-all cursor-pointer ${
                showDantiens ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' : 'bg-slate-800/50 text-slate-500 border-transparent'
              }`}
            >
              2 Dantiens (Ejes)
            </button>

            <button
              onClick={() => setShowPecho(!showPecho)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-all cursor-pointer ${
                showPecho ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' : 'bg-slate-800/50 text-slate-500 border-transparent'
              }`}
            >
              5 Pecho (Tetraedro)
            </button>

            <button
              onClick={() => setShowExterior(!showExterior)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-all cursor-pointer ${
                showExterior ? 'bg-teal-500/20 text-teal-300 border-teal-500/40' : 'bg-slate-800/50 text-slate-500 border-transparent'
              }`}
            >
              1 Percepción Exterior
            </button>

            <button
              onClick={() => setShowOuterWireframe(!showOuterWireframe)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-all cursor-pointer ${
                showOuterWireframe ? 'bg-emerald-900/40 text-emerald-200 border-emerald-600/40' : 'bg-slate-800/50 text-slate-500 border-transparent'
              }`}
            >
              Esfera R=4.8
            </button>

            <button
              onClick={() => setShowConnections(!showConnections)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-all cursor-pointer ${
                showConnections ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40' : 'bg-slate-800/50 text-slate-500 border-transparent'
              }`}
            >
              Conexiones &lt; 1.8
            </button>
          </div>
        </div>

        {/* Right Sidebar: Functional Decomposition & 4x4 State Grid */}
        <div className="lg:col-span-4 flex flex-col space-y-4">
          {/* Functional Decomposition Card */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-3">
            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center justify-between">
              <span>Distribución Funcional</span>
              <span className="text-emerald-400 font-mono">26 = 10 + 10 + 5 + 1</span>
            </h3>

            <div className="space-y-2 text-xs">
              <div className="p-2.5 rounded-lg bg-sky-950/30 border border-sky-900/40">
                <div className="flex justify-between font-semibold text-sky-300">
                  <span>Hombre (10 Centros)</span>
                  <span className="font-mono">Giro: +1 • Factor -1/12</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Eje: Dantien [-2.0, 0.0, -0.5]. 2 niveles (3D), radio progresivo 1.0 + 0.10·i.
                </p>
              </div>

              <div className="p-2.5 rounded-lg bg-rose-950/30 border border-rose-900/40">
                <div className="flex justify-between font-semibold text-rose-300">
                  <span>Mujer (10 Centros)</span>
                  <span className="font-mono">Giro: -1 • Sentido Inverso</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Eje: Dantien [2.0, 0.0, -0.5]. Giro en sentido contrario para acoplamiento armónico.
                </p>
              </div>

              <div className="p-2.5 rounded-lg bg-emerald-950/30 border border-emerald-900/40">
                <div className="flex justify-between font-semibold text-emerald-300">
                  <span>Pecho (5 Centros)</span>
                  <span className="font-mono">Tetraedro 4 + 1</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Centro geométrico en [0, 0, 1.5] + 4 vértices (a = 1.8/√3). Permite giro en cualquier dirección espacial.
                </p>
              </div>

              <div className="p-2.5 rounded-lg bg-teal-950/40 border border-teal-800/40">
                <div className="flex justify-between font-semibold text-teal-300">
                  <span>26.º Exterior / Percepción</span>
                  <span className="font-mono">528 Hz • R_ext = 4.8</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  No es un punto arbitrario ni una esfera idéntica a las otras 25: representa la <strong>interfaz persona ↔ exterior/percepción</strong>.
                </p>
              </div>
            </div>
          </div>

          {/* 4x4 State Grid Visualizer */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Matriz 4x4 (16 Estados)</span>
              </h3>
              <span className="text-[11px] font-mono text-cyan-400">
                Fila {fila4x4} • Col {col4x4}
              </span>
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              {Array.from({ length: 16 }).map((_, idx) => {
                const r = Math.floor(idx / 4);
                const c = idx % 4;
                const isActive = idx === pos4x4;
                return (
                  <div
                    key={idx}
                    className={`h-9 rounded-md flex flex-col items-center justify-center font-mono text-[10px] transition-all border ${
                      isActive
                        ? 'bg-emerald-500 text-slate-950 font-bold border-emerald-300 shadow-md shadow-emerald-500/30 scale-105'
                        : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <span>{r},{c}</span>
                    <span className="text-[8px] opacity-75">#{idx}</span>
                  </div>
                );
              })}
            </div>

            <div className="text-[11px] text-slate-400 leading-relaxed pt-1 border-t border-slate-800/80">
              Cada ciclo recorre 16 estados secuenciales que alimentan la fase de giro y modulación armónica a 528 Hz.
            </div>
          </div>
        </div>
      </div>

      {/* SECCIÓN DE DEFORMACIÓN TEMPORAL (351 Hz -> 702 Hz) */}
      <div id="deformacion-temporal-panel" className="bg-slate-950/80 border border-slate-800 rounded-xl p-5 space-y-5">
        {/* Panel Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-amber-500/10 border border-amber-500/30 rounded-lg text-amber-400">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <span>Deformación Temporal del Modelo (351 Hz → 702 Hz)</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-mono border border-amber-500/30">
                  2s ref → 1s simulado
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Transformación temporal matemática dentro de la simulación que modula la velocidad del ciclo 4×4 → 16×16 → 4×64
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-md bg-slate-900 border border-slate-700 text-slate-300 font-mono">
              Factor: <strong className="text-amber-400">{factorTemp.toFixed(4)}</strong>
            </span>
            <span className="px-2.5 py-1 rounded-md bg-slate-900 border border-slate-700 text-slate-300 font-mono">
              T_sim: <strong className="text-emerald-400">{tSimulado.toFixed(3)}s</strong>
            </span>
          </div>
        </div>

        {/* Flujo Unificado / Cadena Visual Interactiva */}
        <div className="bg-slate-900/60 border border-slate-800/90 rounded-lg p-3.5 space-y-2">
          <div className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-cyan-400" />
            <span>Cadena de Acoplamiento y Flujo del Modelo</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono">
            <span className="px-2 py-1 rounded bg-sky-950/60 border border-sky-800 text-sky-300">
              10 Hombre ↻
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
            <span className="px-2 py-1 rounded bg-rose-950/60 border border-rose-800 text-rose-300">
              10 Mujer ↺
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
            <span className="px-2 py-1 rounded bg-amber-950/60 border border-amber-800 text-amber-300">
              Dantiens (Ejes)
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
            <span className="px-2 py-1 rounded bg-emerald-950/80 border border-emerald-500 text-emerald-300 font-bold shadow-sm shadow-emerald-500/20">
              4×4 (Estado #{pos4x4})
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
            <span className="px-2 py-1 rounded bg-yellow-950/80 border border-yellow-500 text-yellow-300 font-bold shadow-sm shadow-yellow-500/20">
              Frecuencia {frecuenciaTemporal.toFixed(0)} Hz
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
            <span className="px-2 py-1 rounded bg-indigo-950/60 border border-indigo-700 text-indigo-300">
              Factor {factorTemp.toFixed(2)}
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
            <span className="px-2 py-1 rounded bg-purple-950/60 border border-purple-800 text-purple-300">
              16×16 Núcleo
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
            <span className="px-2 py-1 rounded bg-teal-950/60 border border-teal-800 text-teal-300">
              4×64 Palíndromo
            </span>
          </div>
        </div>

        {/* Dynamic Metrics Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-slate-900/70 border border-slate-800 p-3 rounded-lg space-y-1">
            <span className="text-[11px] text-slate-400 uppercase tracking-wider block">Frecuencia Moduladora</span>
            <div className="text-lg font-mono font-bold text-yellow-300">
              {frecuenciaTemporal.toFixed(1)} <span className="text-xs font-normal text-slate-400">Hz</span>
            </div>
            <span className="text-[10px] text-slate-500 block">Rango 351 Hz → 702 Hz</span>
          </div>

          <div className="bg-slate-900/70 border border-slate-800 p-3 rounded-lg space-y-1">
            <span className="text-[11px] text-slate-400 uppercase tracking-wider block">Factor Temporal</span>
            <div className="text-lg font-mono font-bold text-amber-300">
              {factorTemp.toFixed(4)}
            </div>
            <span className="text-[10px] text-slate-500 block">f_ini / f (1.000 → 0.500)</span>
          </div>

          <div className="bg-slate-900/70 border border-slate-800 p-3 rounded-lg space-y-1">
            <span className="text-[11px] text-slate-400 uppercase tracking-wider block">Tiempo Simulado</span>
            <div className="text-lg font-mono font-bold text-emerald-300">
              {tSimulado.toFixed(4)} <span className="text-xs font-normal text-slate-400">s</span>
            </div>
            <span className="text-[10px] text-slate-500 block">2.0 s ref × factor</span>
          </div>

          <div className="bg-slate-900/70 border border-slate-800 p-3 rounded-lg space-y-1">
            <span className="text-[11px] text-slate-400 uppercase tracking-wider block">Velocidad del Ciclo</span>
            <div className="text-lg font-mono font-bold text-cyan-300">
              {(1.0 / factorTemp).toFixed(2)}x <span className="text-xs font-normal text-slate-400">relativa</span>
            </div>
            <span className="text-[10px] text-slate-500 block">Fila {fila4x4} • Col {col4x4}</span>
          </div>
        </div>

        {/* Interactive Controls & Presets */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-4 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <label className="text-xs font-semibold text-slate-300 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-emerald-400" />
              <span>Control de Frecuencia (351 Hz ↔ 702 Hz):</span>
              <span className="font-mono text-amber-300 font-bold">{frecuenciaTemporal.toFixed(1)} Hz</span>
            </label>
            <span className="text-[11px] font-mono text-slate-400">
              Inversa: {frecInversa.toFixed(1)} Hz
            </span>
          </div>

          <input
            type="range"
            min={351}
            max={702}
            step={0.5}
            value={frecuenciaTemporal}
            onChange={(e) => {
              setIsAutoSweepFrequency(false);
              setFrecuenciaTemporal(parseFloat(e.target.value));
            }}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
          />

          {/* Quick Frequency Presets */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-400 font-semibold mr-1">Presets:</span>
            {[
              { label: '351 Hz (Base 1.0x | 2.0s)', freq: 351.0, color: 'border-yellow-600/40 text-yellow-300' },
              { label: '432 Hz (Armónico)', freq: 432.0, color: 'border-slate-700 text-slate-300' },
              { label: '528 Hz (Solfeggio)', freq: 528.0, color: 'border-emerald-600/40 text-emerald-300' },
              { label: '600 Hz (Transición)', freq: 600.0, color: 'border-slate-700 text-slate-300' },
              { label: '702 Hz (Doble 2.0x | 1.0s)', freq: 702.0, color: 'border-amber-600/40 text-amber-300' },
            ].map((p) => (
              <button
                key={p.freq}
                onClick={() => {
                  setIsAutoSweepFrequency(false);
                  setFrecuenciaTemporal(p.freq);
                }}
                className={`px-2.5 py-1 rounded-md text-xs font-mono border transition-all cursor-pointer ${
                  Math.abs(frecuenciaTemporal - p.freq) < 1
                    ? 'bg-emerald-600 text-white border-emerald-400 font-bold shadow-sm'
                    : `bg-slate-800/80 hover:bg-slate-700 ${p.color}`
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Switches and Option Toggles */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800/80 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => setIsAutoSweepFrequency(!isAutoSweepFrequency)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold border transition-all cursor-pointer ${
                  isAutoSweepFrequency
                    ? 'bg-amber-600 text-white border-amber-500 shadow-md shadow-amber-900/30'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                }`}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isAutoSweepFrequency ? 'animate-spin' : ''}`} />
                <span>{isAutoSweepFrequency ? 'Barriendo 351 ↔ 702 Hz' : 'Barrer Frecuencia Automático'}</span>
              </button>

              <button
                onClick={() => setModulateSpeedWithFrequency(!modulateSpeedWithFrequency)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold border transition-all cursor-pointer ${
                  modulateSpeedWithFrequency
                    ? 'bg-emerald-600 text-white border-emerald-500 shadow-md shadow-emerald-900/30'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                }`}
              >
                <Gauge className="w-3.5 h-3.5" />
                <span>{modulateSpeedWithFrequency ? 'Velocidad Modulada por Factor' : 'Velocidad Fija (Factor Off)'}</span>
              </button>

              {isAudioActive && (
                <button
                  onClick={() => setSoundMode(soundMode === 'temporalFreq' ? 'solfeggio528' : 'temporalFreq')}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold border bg-slate-800 text-cyan-300 border-cyan-800 hover:bg-slate-700 transition-all cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Audio: {soundMode === 'temporalFreq' ? `Tono ${frecuenciaTemporal.toFixed(0)} Hz` : '528 Hz Fijo'}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Disclaimer / Math Rigor Banner */}
        <div className="p-3 bg-slate-900/50 border border-slate-800/80 rounded-lg flex items-start gap-2.5 text-xs text-slate-400">
          <Shield className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <strong className="text-slate-200">Precisión Matemática:</strong> La transformación temporal del modelo es una formulación matemática aplicada a la velocidad de ciclo de la simulación (<code className="text-amber-300 font-mono">factor = 351.0 / f</code>; <code className="text-emerald-300 font-mono">tiempo_simulado = 2.0 * factor</code>). Modula la tasa de cambio en los 16 estados del 4×4 que alimentan las matrices 16×16 y 4×64, sin alterar la geometría espacial de los 26 centros funcionales ni asumir deformación física del tiempo.
          </div>
        </div>
      </div>
    </div>
  );
};
