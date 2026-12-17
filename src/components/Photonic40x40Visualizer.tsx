import React, { useState, useEffect, useRef } from 'react';
import { ProcessedSignal, PhotonicParams } from '../types';
import { Atom, Play, Square, RefreshCw, Volume2, VolumeX, Eye, Info, Sparkles, Layers, Compass } from 'lucide-react';
import { safeCloseAudioContext } from '../engine/audioSynth';

interface Photonic40x40VisualizerProps {
  signal: ProcessedSignal;
  params?: PhotonicParams;
}

// Rotations in 3D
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

// 5 Platonic Solids Vertices & Edges/Faces
const PHI = (1 + Math.sqrt(5)) / 2;
const INV_PHI = 1 / PHI;

function getTetrahedron(): { vertices: [number, number, number][]; edges: [number, number][]; faces: [number, number, number][] } {
  const raw: [number, number, number][] = [
    [1, 1, 1],
    [1, -1, -1],
    [-1, 1, -1],
    [-1, -1, 1],
  ];
  return {
    vertices: raw,
    edges: [[0, 1], [0, 2], [0, 3], [1, 2], [2, 3], [3, 1]],
    faces: [[0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3]],
  };
}

function getCube(): { vertices: [number, number, number][]; edges: [number, number][] } {
  const vertices: [number, number, number][] = [];
  for (const x of [-1, 1]) {
    for (const y of [-1, 1]) {
      for (const z of [-1, 1]) {
        vertices.push([x, y, z]);
      }
    }
  }
  const edges: [number, number][] = [];
  for (let i = 0; i < 8; i++) {
    for (let j = i + 1; j < 8; j++) {
      let diff = 0;
      if (vertices[i][0] !== vertices[j][0]) diff++;
      if (vertices[i][1] !== vertices[j][1]) diff++;
      if (vertices[i][2] !== vertices[j][2]) diff++;
      if (diff === 1) edges.push([i, j]);
    }
  }
  return { vertices, edges };
}

function getOctahedron(): { vertices: [number, number, number][]; edges: [number, number][] } {
  const vertices: [number, number, number][] = [
    [1, 0, 0], [-1, 0, 0],
    [0, 1, 0], [0, -1, 0],
    [0, 0, 1], [0, 0, -1],
  ];
  const edges: [number, number][] = [];
  for (let i = 0; i < vertices.length; i++) {
    for (let j = i + 1; j < vertices.length; j++) {
      const d2 =
        Math.pow(vertices[i][0] - vertices[j][0], 2) +
        Math.pow(vertices[i][1] - vertices[j][1], 2) +
        Math.pow(vertices[i][2] - vertices[j][2], 2);
      if (Math.abs(d2 - 2) < 1e-4) edges.push([i, j]);
    }
  }
  return { vertices, edges };
}

function getIcosahedron(): { vertices: [number, number, number][]; edges: [number, number][] } {
  const vertices: [number, number, number][] = [];
  for (const a of [-1, 1]) {
    for (const b of [-PHI, PHI]) {
      vertices.push([0, a, b]);
      vertices.push([a, b, 0]);
      vertices.push([b, 0, a]);
    }
  }
  const edges: [number, number][] = [];
  for (let i = 0; i < vertices.length; i++) {
    for (let j = i + 1; j < vertices.length; j++) {
      const d2 =
        Math.pow(vertices[i][0] - vertices[j][0], 2) +
        Math.pow(vertices[i][1] - vertices[j][1], 2) +
        Math.pow(vertices[i][2] - vertices[j][2], 2);
      if (Math.abs(d2 - 4) < 1e-3) edges.push([i, j]);
    }
  }
  return { vertices, edges };
}

function getDodecahedron(): { vertices: [number, number, number][]; edges: [number, number][] } {
  const vertices: [number, number, number][] = [];
  // Cube vertices
  for (const a of [-1, 1]) {
    for (const b of [-1, 1]) {
      for (const c of [-1, 1]) {
        vertices.push([a, b, c]);
      }
    }
  }
  // Rectangles
  for (const a of [-INV_PHI, INV_PHI]) {
    for (const b of [-PHI, PHI]) {
      vertices.push([0, a, b]);
      vertices.push([a, b, 0]);
      vertices.push([b, 0, a]);
    }
  }
  const edges: [number, number][] = [];
  const edgeLen2 = Math.pow(2 / PHI, 2);
  for (let i = 0; i < vertices.length; i++) {
    for (let j = i + 1; j < vertices.length; j++) {
      const d2 =
        Math.pow(vertices[i][0] - vertices[j][0], 2) +
        Math.pow(vertices[i][1] - vertices[j][1], 2) +
        Math.pow(vertices[i][2] - vertices[j][2], 2);
      if (Math.abs(d2 - edgeLen2) < 0.05) edges.push([i, j]);
    }
  }
  return { vertices, edges };
}

// Normalize vertex array to target radius
function normalizePoly(vertices: [number, number, number][], targetRadius: number): [number, number, number][] {
  let maxNorm = 0;
  for (const v of vertices) {
    const n = Math.hypot(v[0], v[1], v[2]);
    if (n > maxNorm) maxNorm = n;
  }
  if (maxNorm === 0) return vertices;
  const factor = targetRadius / maxNorm;
  return vertices.map((v) => [v[0] * factor, v[1] * factor, v[2] * factor]);
}

export const Photonic40x40Visualizer: React.FC<Photonic40x40VisualizerProps> = ({ signal }) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [frame, setFrame] = useState<number>(0);
  const [showPlatonics, setShowPlatonics] = useState<boolean>(true);
  const [showTriangles, setShowTriangles] = useState<boolean>(true);
  const [showSpheres, setShowSpheres] = useState<boolean>(true);
  const [showAxis, setShowAxis] = useState<boolean>(true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [cameraRot, setCameraRot] = useState<{ x: number; y: number }>({ x: 0.35, y: 0.45 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [lastMouse, setLastMouse] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  const couplingData = signal.centros26Coupling;
  const CUATRO_64 = couplingData?.cuatro64 ?? 256;
  const FACTOR_ANGULAR = couplingData?.factorAngular ?? -1 / 12;
  const FRECUENCIA = couplingData?.frecuenciaHz ?? 528.0;
  const base13 = couplingData?.base13 ?? [];

  const VELOCIDAD = 0.025;
  const RADIO_EXTERIOR = 4.5;
  const RADIO_INTERIOR = 2.2;
  const ACOPLAMIENTO_MAX = 1.0;

  // Web Audio 528 Hz Pure Tone generator
  useEffect(() => {
    if (!soundEnabled) return;

    let ctx: AudioContext | null = null;
    let osc: OscillatorNode | null = null;
    let gain: GainNode | null = null;

    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx = new AudioCtx();
      osc = ctx.createOscillator();
      gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(FRECUENCIA, ctx.currentTime);

      // Soft volume envelope
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.3);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();

      audioCtxRef.current = ctx;
      oscRef.current = osc;
      gainRef.current = gain;
    } catch (err) {
      console.warn('AudioContext failed:', err);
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
          localGain.gain.exponentialRampToValueAtTime(0.0001, localCtx.currentTime + 0.08);
        }
      } catch {
        // Ignore ramp errors if context already closing
      }

      window.setTimeout(() => {
        if (localOsc) {
          try {
            localOsc.stop();
            localOsc.disconnect();
          } catch {
            // Ignore if already stopped
          }
        }
        safeCloseAudioContext(localCtx);
        if (audioCtxRef.current === localCtx) audioCtxRef.current = null;
        if (oscRef.current === localOsc) oscRef.current = null;
        if (gainRef.current === localGain) gainRef.current = null;
      }, 100);
    };
  }, [soundEnabled, FRECUENCIA]);

  // Main animation clock
  useEffect(() => {
    if (!isPlaying) {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      return;
    }

    const tick = () => {
      setFrame((prev) => (prev + 1) % (CUATRO_64 * 3));
      animFrameRef.current = requestAnimationFrame(tick);
    };

    animFrameRef.current = requestAnimationFrame(tick);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isPlaying, CUATRO_64]);

  // Mouse drag handling for orbital 3D camera
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDragging(true);
    setLastMouse({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging) return;
    const dx = e.clientX - lastMouse.x;
    const dy = e.clientY - lastMouse.y;
    setCameraRot((prev) => ({
      x: Math.max(-Math.PI / 2 + 0.1, Math.min(Math.PI / 2 - 0.1, prev.x + dy * 0.008)),
      y: prev.y + dx * 0.008,
    }));
    setLastMouse({ x: e.clientX, y: e.clientY });
  };

  const handleMouseUp = () => setIsDragging(false);

  // Render loop onto Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const cx = width / 2;
    const cy = height / 2;
    const scale = Math.min(width, height) / 16.0;

    ctx.clearRect(0, 0, width, height);

    // Dark backdrop with subtle star/matrix grid glow
    ctx.fillStyle = '#060913';
    ctx.fillRect(0, 0, width, height);

    // Compute Coupling & Body positions according to user python script
    const ciclo = frame % CUATRO_64;
    const xCoupling = ciclo / CUATRO_64;
    const acoplamiento = (0.5 - 0.5 * Math.cos(2 * Math.PI * xCoupling)) * ACOPLAMIENTO_MAX;

    const separacionInicial = 8.0;
    const separacion = separacionInicial * (1.0 - acoplamiento);

    const angulo = frame * VELOCIDAD * FACTOR_ANGULAR;

    // Body A & Body B positions (13 centers each = 26 total)
    const ptsA: [number, number, number][] = base13.map((pt) => {
      const r = rot3D(pt, angulo, angulo * 0.7, angulo * 1.3);
      return [r[0] - separacion / 2, r[1], r[2]];
    });

    const ptsB: [number, number, number][] = base13.map((pt) => {
      const r = rot3D(pt, -angulo * 0.8, angulo * 1.1, -angulo * 0.6);
      return [r[0] + separacion / 2, r[1], r[2]];
    });

    // Centers of each body
    const centroA: [number, number, number] = [
      ptsA.reduce((sum, p) => sum + p[0], 0) / ptsA.length,
      ptsA.reduce((sum, p) => sum + p[1], 0) / ptsA.length,
      ptsA.reduce((sum, p) => sum + p[2], 0) / ptsA.length,
    ];

    const centroB: [number, number, number] = [
      ptsB.reduce((sum, p) => sum + p[0], 0) / ptsB.length,
      ptsB.reduce((sum, p) => sum + p[1], 0) / ptsB.length,
      ptsB.reduce((sum, p) => sum + p[2], 0) / ptsB.length,
    ];

    const centroGlobal: [number, number, number] = [
      (centroA[0] + centroB[0]) / 2,
      (centroA[1] + centroB[1]) / 2,
      (centroA[2] + centroB[2]) / 2,
    ];

    // 3D Camera Projection
    const project = (p: [number, number, number]): { x: number; y: number; z: number } => {
      // Apply camera rotation
      const r1 = rotY(p, cameraRot.y);
      const r2 = rotX(r1, cameraRot.x);

      // Weak perspective
      const distance = 16.0;
      const fov = 1.0 / (1.0 - r2[2] / distance);
      return {
        x: cx + r2[0] * scale * fov,
        y: cy - r2[1] * scale * fov,
        z: r2[2],
      };
    };

    // 1. Draw Concentric Spheres wireframes (Exterior r=4.5, Interior r=2.2)
    if (showSpheres) {
      const drawWireSphere = (radius: number, color: string, alpha: number) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = 0.75;
        ctx.globalAlpha = alpha;

        // Longitude rings
        const rings = 8;
        for (let i = 0; i < rings; i++) {
          const phi = (Math.PI * i) / rings;
          ctx.beginPath();
          const steps = 36;
          for (let s = 0; s <= steps; s++) {
            const theta = (2 * Math.PI * s) / steps;
            const px = radius * Math.sin(phi) * Math.cos(theta) + centroGlobal[0];
            const py = radius * Math.cos(phi) + centroGlobal[1];
            const pz = radius * Math.sin(phi) * Math.sin(theta) + centroGlobal[2];
            const pt = project([px, py, pz]);
            if (s === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          }
          ctx.stroke();
        }

        // Latitude circles
        const lats = [-0.65, 0, 0.65];
        for (const zNorm of lats) {
          const z = radius * zNorm;
          const rRing = Math.sqrt(Math.max(0, radius * radius - z * z));
          ctx.beginPath();
          const steps = 36;
          for (let s = 0; s <= steps; s++) {
            const theta = (2 * Math.PI * s) / steps;
            const px = rRing * Math.cos(theta) + centroGlobal[0];
            const py = rRing * Math.sin(theta) + centroGlobal[1];
            const pz = z + centroGlobal[2];
            const pt = project([px, py, pz]);
            if (s === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          }
          ctx.stroke();
        }
      };

      drawWireSphere(RADIO_EXTERIOR, '#38bdf8', 0.12);
      drawWireSphere(RADIO_INTERIOR, '#a855f7', 0.22);
    }

    // 2. Draw Coupling Axis
    if (showAxis) {
      const projA = project(centroA);
      const projB = project(centroB);
      ctx.globalAlpha = 0.6;
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(projA.x, projA.y);
      ctx.lineTo(projB.x, projB.y);
      ctx.stroke();
      ctx.setLineDash([]);

      // Central midpoint
      const projG = project(centroGlobal);
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(projG.x, projG.y, 4, 0, 2 * Math.PI);
      ctx.fill();
    }

    // 3. Draw Triangles connecting exterior nodes (indices 1, 2, 3, 4 with center 0)
    if (showTriangles) {
      const drawTrianglesForBody = (pts: [number, number, number][], fillStyle: string, strokeStyle: string) => {
        const extIdx = [1, 2, 3, 4];
        for (let i = 0; i < extIdx.length; i++) {
          const p0 = project(pts[0]);
          const p1 = project(pts[extIdx[i]]);
          const p2 = project(pts[extIdx[(i + 1) % extIdx.length]]);

          ctx.fillStyle = fillStyle;
          ctx.strokeStyle = strokeStyle;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      };

      ctx.globalAlpha = 0.18;
      drawTrianglesForBody(ptsA, 'rgba(6, 182, 212, 0.25)', '#06b6d4');
      drawTrianglesForBody(ptsB, 'rgba(236, 72, 153, 0.25)', '#ec4899');
    }

    // 4. Draw Platonic Solids inside both centers
    if (showPlatonics) {
      const platonics = [
        { data: getTetrahedron(), scaleMul: 0.30, color: '#f43f5e' },
        { data: getCube(), scaleMul: 0.335, color: '#06b6d4' },
        { data: getOctahedron(), scaleMul: 0.37, color: '#10b981' },
        { data: getIcosahedron(), scaleMul: 0.405, color: '#a855f7' },
        { data: getDodecahedron(), scaleMul: 0.44, color: '#fbbf24' },
      ];

      const renderSolidsAtCenter = (center: [number, number, number], angMultiplier: number) => {
        platonics.forEach((sol, i) => {
          const r = RADIO_INTERIOR * sol.scaleMul;
          const normVertices = normalizePoly(sol.data.vertices, r);
          const currentAng = frame * VELOCIDAD * angMultiplier * (i + 1);

          // Rotate and translate
          const transformed = normVertices.map((v) => {
            const rot = rot3D(v, currentAng, currentAng * 0.5, currentAng * 0.25);
            return project([rot[0] + center[0], rot[1] + center[1], rot[2] + center[2]]);
          });

          // Draw edges
          ctx.strokeStyle = sol.color;
          ctx.lineWidth = 0.9;
          ctx.globalAlpha = 0.35;
          ctx.beginPath();
          sol.data.edges.forEach(([a, b]) => {
            if (transformed[a] && transformed[b]) {
              ctx.moveTo(transformed[a].x, transformed[a].y);
              ctx.lineTo(transformed[b].x, transformed[b].y);
            }
          });
          ctx.stroke();
        });
      };

      renderSolidsAtCenter(centroA, 1.0);
      renderSolidsAtCenter(centroB, -1.0);
    }

    // 5. Draw 26 Centers of Gravity (13 Body A in Cyan + 13 Body B in Rose/Magenta)
    const drawCenters = (pts: [number, number, number][], color: string, glow: string, label: string) => {
      pts.forEach((p, idx) => {
        const proj = project(p);
        const radius = idx === 0 ? 5.5 : 4.0;

        ctx.globalAlpha = 0.95;
        ctx.fillStyle = color;
        ctx.shadowColor = glow;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, radius, 0, 2 * Math.PI);
        ctx.fill();
        ctx.shadowBlur = 0;

        // Label for center node
        if (idx === 0) {
          ctx.fillStyle = '#ffffff';
          ctx.font = '10px monospace';
          ctx.fillText(label, proj.x + 8, proj.y - 4);
        }
      });
    };

    drawCenters(ptsA, '#38bdf8', '#0284c7', 'C-13 A');
    drawCenters(ptsB, '#f472b6', '#db2777', 'C-13 B');

    // 6. Overlay feedback coordinates
    ctx.globalAlpha = 1.0;
  }, [frame, cameraRot, showPlatonics, showTriangles, showSpheres, showAxis, base13, CUATRO_64, FACTOR_ANGULAR]);

  // Derived metrics
  const ciclo16 = frame % 256;
  const fila16 = Math.floor(ciclo16 / 16);
  const col16 = ciclo16 % 16;
  const ciclo64 = frame % 64;
  const ciclo4 = frame % 4;

  const xCoupling = (frame % CUATRO_64) / CUATRO_64;
  const acoplamientoVal = (0.5 - 0.5 * Math.cos(2 * Math.PI * xCoupling)) * ACOPLAMIENTO_MAX;

  return (
    <div id="photonic-40x40-visualizer" className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-2xl space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-amber-950/60 border border-amber-500/40 flex items-center justify-center shadow-inner">
            <Atom className="w-5 h-5 text-amber-400 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-100 tracking-wide">
                PHOTONIC 40x40 — 26 CENTROS DE GRAVEDAD
              </h3>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30">
                13 + 13 ACOPLAMIENTO
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                BUCLE 16×16 → 4×64
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                528 Hz
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Dos estructuras de 13 centros acoplándose progresivamente con los 5 Sólidos Platónicos anidados, factor angular{' '}
              <span className="font-mono text-amber-300 font-semibold">-1/12</span> y unificación final en 26 centros.
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
              soundEnabled
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30'
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
            }`}
            title="Activar/Desactivar Tono Puro 528 Hz Web Audio"
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-emerald-400" /> : <VolumeX className="w-3.5 h-3.5 text-slate-400" />}
            <span>528 Hz {soundEnabled ? 'ON' : 'OFF'}</span>
          </button>

          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
              isPlaying
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30'
                : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30'
            }`}
          >
            {isPlaying ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? 'Pausa' : 'Iniciar'}</span>
          </button>

          <button
            onClick={() => setFrame(0)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 text-slate-300 hover:text-white border border-slate-700 hover:bg-slate-700/60 transition-all"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reiniciar</span>
          </button>
        </div>
      </div>

      {/* Main Canvas 3D Viewport + Feedback Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Canvas 3D Viewer */}
        <div className="lg:col-span-3 relative rounded-xl overflow-hidden border border-slate-800 bg-slate-950 flex flex-col items-center justify-center">
          <canvas
            ref={canvasRef}
            width={720}
            height={460}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            className="cursor-grab active:cursor-grabbing w-full h-[460px] object-contain"
          />

          {/* Canvas Floating Status Overlay */}
          <div className="absolute top-3 left-3 bg-slate-900/85 backdrop-blur-md border border-slate-800/80 rounded-lg p-2.5 text-[11px] font-mono text-slate-300 shadow-xl space-y-1">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
              <span className="text-cyan-300 font-semibold">Cuerpo A: 13 Centros</span>
              <span className="text-slate-500">|</span>
              <span className="w-2 h-2 rounded-full bg-pink-400" />
              <span className="text-pink-300 font-semibold">Cuerpo B: 13 Centros</span>
            </div>
            <div className="text-slate-400">
              Acoplamiento:{' '}
              <span className="text-amber-400 font-bold">{(acoplamientoVal * 100).toFixed(1)}%</span> (
              {acoplamientoVal.toFixed(3)})
            </div>
            <div className="text-slate-400">
              Evolución Angular:{' '}
              <span className="text-emerald-400 font-bold">{(frame * VELOCIDAD * FACTOR_ANGULAR).toFixed(3)} rad</span> (Factor{' '}
              <span className="text-amber-300">-1/12</span>)
            </div>
            <div className="text-[10px] text-slate-500 italic">
              Arrastra con el ratón para rotar la cámara orbital 3D
            </div>
          </div>

          {/* Toggle Layers Bar */}
          <div className="absolute bottom-3 right-3 flex items-center gap-1.5 bg-slate-900/90 backdrop-blur-md border border-slate-800 px-2.5 py-1.5 rounded-lg text-xs">
            <button
              onClick={() => setShowPlatonics(!showPlatonics)}
              className={`px-2 py-1 rounded text-[11px] font-medium transition-all ${
                showPlatonics ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              5 Platónicos
            </button>
            <button
              onClick={() => setShowTriangles(!showTriangles)}
              className={`px-2 py-1 rounded text-[11px] font-medium transition-all ${
                showTriangles ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              Triángulos
            </button>
            <button
              onClick={() => setShowSpheres(!showSpheres)}
              className={`px-2 py-1 rounded text-[11px] font-medium transition-all ${
                showSpheres ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              Esferas
            </button>
            <button
              onClick={() => setShowAxis(!showAxis)}
              className={`px-2 py-1 rounded text-[11px] font-medium transition-all ${
                showAxis ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              Eje
            </button>
          </div>
        </div>

        {/* Sidebar: Retroalimentación 16x16 -> 4x64 & Sólidos Platónicos */}
        <div className="space-y-3">
          {/* Bucle 16x16 Panel */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-cyan-400" />
                Bucle 16×16 → 4×64
              </span>
              <span className="text-[10px] font-mono text-cyan-400">Frame {frame}</span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="bg-slate-900/90 border border-slate-800/80 p-2 rounded-lg">
                <div className="text-[10px] text-slate-400">Fila 16</div>
                <div className="text-sm font-bold text-slate-200">{fila16} / 15</div>
              </div>
              <div className="bg-slate-900/90 border border-slate-800/80 p-2 rounded-lg">
                <div className="text-[10px] text-slate-400">Columna 16</div>
                <div className="text-sm font-bold text-slate-200">{col16} / 15</div>
              </div>
              <div className="bg-slate-900/90 border border-slate-800/80 p-2 rounded-lg">
                <div className="text-[10px] text-slate-400">Ciclo 64</div>
                <div className="text-sm font-bold text-amber-400">{ciclo64} / 63</div>
              </div>
              <div className="bg-slate-900/90 border border-slate-800/80 p-2 rounded-lg">
                <div className="text-[10px] text-slate-400">Ciclo 4</div>
                <div className="text-sm font-bold text-emerald-400">{ciclo4} / 3</div>
              </div>
            </div>

            {/* Coupling Progress Bar */}
            <div className="space-y-1 pt-1">
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>Acoplamiento Progresivo</span>
                <span>{(acoplamientoVal * 100).toFixed(0)}%</span>
              </div>
              <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                <div
                  className="h-full bg-gradient-to-r from-cyan-500 via-amber-500 to-pink-500 transition-all duration-75"
                  style={{ width: `${acoplamientoVal * 100}%` }}
                />
              </div>
              <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                <span>Separados (13 + 13)</span>
                <span>Unificados (26)</span>
              </div>
            </div>
          </div>

          {/* 5 Sólidos Platónicos Panel */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                Cinco Sólidos Platónicos
              </span>
              <span className="text-[10px] font-mono text-purple-400">Anidados</span>
            </div>

            <div className="space-y-1.5 text-xs font-mono">
              <div className="flex items-center justify-between p-1.5 rounded bg-slate-900/60 border border-slate-800/60">
                <span className="text-rose-400 font-medium">1. Tetraedro</span>
                <span className="text-slate-400 text-[10px]">4V · 4C</span>
              </div>
              <div className="flex items-center justify-between p-1.5 rounded bg-slate-900/60 border border-slate-800/60">
                <span className="text-cyan-400 font-medium">2. Cubo</span>
                <span className="text-slate-400 text-[10px]">8V · 6C</span>
              </div>
              <div className="flex items-center justify-between p-1.5 rounded bg-slate-900/60 border border-slate-800/60">
                <span className="text-emerald-400 font-medium">3. Octaedro</span>
                <span className="text-slate-400 text-[10px]">6V · 8C</span>
              </div>
              <div className="flex items-center justify-between p-1.5 rounded bg-slate-900/60 border border-slate-800/60">
                <span className="text-purple-400 font-medium">4. Icosaedro</span>
                <span className="text-slate-400 text-[10px]">12V · 20C</span>
              </div>
              <div className="flex items-center justify-between p-1.5 rounded bg-slate-900/60 border border-slate-800/60">
                <span className="text-amber-400 font-medium">5. Dodecaedro</span>
                <span className="text-slate-400 text-[10px]">20V · 12C</span>
              </div>
            </div>
          </div>

          {/* Mathematical Card */}
          <div className="bg-amber-950/20 border border-amber-900/40 rounded-xl p-3 text-[11px] text-amber-300/90 font-mono space-y-1">
            <div className="font-semibold text-amber-200">Parámetros Clave:</div>
            <div>• Centros: 26 (13 + 13)</div>
            <div>• Frecuencia: 528 Hz (Solfeggio)</div>
            <div>• Factor de evolución: -1/12</div>
            <div>• Bucle: 16×16 = 256 = 4×64</div>
          </div>
        </div>
      </div>
    </div>
  );
};
