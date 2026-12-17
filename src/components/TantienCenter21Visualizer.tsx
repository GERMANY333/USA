import React, { useState, useEffect, useRef, useMemo } from 'react';
import { CircleDot, Layers, Box, Compass, RefreshCw, Code, Sparkles, Activity, ShieldAlert } from 'lucide-react';

interface TantienCenter21VisualizerProps {
  onOpenPythonModal: () => void;
}

export const TantienCenter21Visualizer: React.FC<TantienCenter21VisualizerProps> = ({
  onOpenPythonModal,
}) => {
  const PHI = 1.618033988749895;

  // Selected layers
  const [showDodecahedron, setShowDodecahedron] = useState<boolean>(true);
  const [showPlatonicSolids, setShowPlatonicSolids] = useState<boolean>(true);
  const [showTriangulation, setShowTriangulation] = useState<boolean>(true);
  const [showConvergenceBeams, setShowConvergenceBeams] = useState<boolean>(true);

  // Parameters
  const [recursionDepth, setRecursionDepth] = useState<number>(2); // 1..4
  const [topForceGain, setTopForceGain] = useState<number>(1.0);
  const [bottomForceGain, setBottomForceGain] = useState<number>(1.0);
  const [rotationSpeed, setRotationSpeed] = useState<number>(0.8);
  const [isRotating, setIsRotating] = useState<boolean>(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rotAngleRef = useRef<{ x: number; y: number }>({ x: 0.3, y: 0.5 });
  const isDraggingRef = useRef<boolean>(false);
  const lastMousePosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Generate Vertices for Auric Dodecahedron (20 nodes)
  const auricDodecahedronVertices = useMemo(() => {
    const p = PHI;
    const inv_p = 1.0 / p;
    const verts: [number, number, number][] = [];

    // 8 vertices of cube
    for (const x of [-1, 1]) {
      for (const y of [-1, 1]) {
        for (const z of [-1, 1]) {
          verts.push([x, y, z]);
        }
      }
    }
    // 12 vertices from golden rectangles
    for (const y of [-1, 1]) {
      for (const z of [-1, 1]) {
        verts.push([0, y * p, z * inv_p]);
      }
    }
    for (const x of [-1, 1]) {
      for (const z of [-1, 1]) {
        verts.push([x * inv_p, 0, z * p]);
      }
    }
    for (const x of [-1, 1]) {
      for (const y of [-1, 1]) {
        verts.push([x * p, y * inv_p, 0]);
      }
    }

    // Normalize to unit sphere
    const norm = Math.hypot(verts[0][0], verts[0][1], verts[0][2]);
    return verts.map(([x, y, z]) => [x / norm, y / norm, z / norm] as [number, number, number]);
  }, [PHI]);

  // Generate Platonic Solids (Tetrahedron, Octahedron, Cube, Icosahedron)
  const platonicSolids = useMemo(() => {
    const p = PHI;
    const sqrt3 = Math.sqrt(3);

    const tetrahedron: [number, number, number][] = [
      [1 / sqrt3, 1 / sqrt3, 1 / sqrt3],
      [1 / sqrt3, -1 / sqrt3, -1 / sqrt3],
      [-1 / sqrt3, 1 / sqrt3, -1 / sqrt3],
      [-1 / sqrt3, -1 / sqrt3, 1 / sqrt3],
    ];

    const octahedron: [number, number, number][] = [
      [1, 0, 0],
      [-1, 0, 0],
      [0, 1, 0],
      [0, -1, 0],
      [0, 0, 1],
      [0, 0, -1],
    ];

    const icosaNorm = Math.sqrt(1 + p * p);
    const icosahedron: [number, number, number][] = [
      [-1 / icosaNorm, p / icosaNorm, 0],
      [1 / icosaNorm, p / icosaNorm, 0],
      [-1 / icosaNorm, -p / icosaNorm, 0],
      [1 / icosaNorm, -p / icosaNorm, 0],
      [0, -1 / icosaNorm, p / icosaNorm],
      [0, 1 / icosaNorm, p / icosaNorm],
      [0, -1 / icosaNorm, -p / icosaNorm],
      [0, 1 / icosaNorm, -p / icosaNorm],
      [p / icosaNorm, 0, -1 / icosaNorm],
      [p / icosaNorm, 0, 1 / icosaNorm],
      [-p / icosaNorm, 0, -1 / icosaNorm],
      [-p / icosaNorm, 0, 1 / icosaNorm],
    ];

    return { tetrahedron, octahedron, icosahedron };
  }, [PHI]);

  // Geodesic Triangulation projected nodes & faces count (10 * 4^d + 2 vertices, 20 * 4^d faces)
  const projectedNodesCount = 10 * Math.pow(4, recursionDepth) + 2;
  const projectedFacesCount = 20 * Math.pow(4, recursionDepth);

  // Convergence state
  const isBalanced = Math.abs(topForceGain - bottomForceGain) < 0.05;
  const energyStatus = ((topForceGain + bottomForceGain) / 2.0) * Math.sqrt(10);

  // 10 Top Forces & 10 Bottom Forces Positions
  const convergenceBeams = useMemo(() => {
    const topBeams: [number, number, number][] = [];
    const bottomBeams: [number, number, number][] = [];

    for (let i = 0; i < 10; i++) {
      const angle = (i / 10) * Math.PI * 2;
      const r = 1.35 * topForceGain;
      topBeams.push([r * Math.cos(angle), 1.25 * topForceGain, r * Math.sin(angle)]);

      const rBot = 1.35 * bottomForceGain;
      bottomBeams.push([rBot * Math.cos(angle + Math.PI / 10), -1.25 * bottomForceGain, rBot * Math.sin(angle + Math.PI / 10)]);
    }

    return { topBeams, bottomBeams };
  }, [topForceGain, bottomForceGain]);

  // Canvas 3D rendering
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const render = () => {
      if (isRotating && !isDraggingRef.current) {
        rotAngleRef.current.y += 0.008 * rotationSpeed;
        rotAngleRef.current.x += 0.003 * rotationSpeed;
      }

      const { x: ax, y: ay } = rotAngleRef.current;
      const cosY = Math.cos(ay);
      const sinY = Math.sin(ay);
      const cosX = Math.cos(ax);
      const sinX = Math.sin(ax);

      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      const scale = 110;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Background grid / radial glow
      const bgGrad = ctx.createRadialGradient(cx, cy, 10, cx, cy, 180);
      bgGrad.addColorStop(0, 'rgba(245, 158, 11, 0.12)');
      bgGrad.addColorStop(0.5, 'rgba(120, 53, 15, 0.05)');
      bgGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // 3D rotation projection function
      const project = (pt: [number, number, number]): [number, number, number] => {
        // Rotate around Y
        const x1 = pt[0] * cosY + pt[2] * sinY;
        const y1 = pt[1];
        const z1 = -pt[0] * sinY + pt[2] * cosY;

        // Rotate around X
        const x2 = x1;
        const y2 = y1 * cosX - z1 * sinX;
        const z2 = y1 * sinX + z1 * cosX;

        // Perspective
        const fov = 3.2;
        const pz = fov / (fov + z2 * 0.4);
        return [cx + x2 * scale * pz, cy - y2 * scale * pz, z2];
      };

      // 1. Draw Convergence Beams (10 Top + 10 Bottom -> Center 21)
      if (showConvergenceBeams) {
        const centerProj = project([0, 0, 0]);

        // Top 10 forces (Cyan / Blue beams)
        convergenceBeams.topBeams.forEach((pt, i) => {
          const p = project(pt);
          ctx.beginPath();
          ctx.moveTo(p[0], p[1]);
          ctx.lineTo(centerProj[0], centerProj[1]);
          ctx.strokeStyle = `rgba(56, 189, 248, ${0.25 + 0.1 * Math.sin(Date.now() * 0.003 + i)})`;
          ctx.lineWidth = 1.2;
          ctx.stroke();

          // Force node
          ctx.beginPath();
          ctx.arc(p[0], p[1], 2.5, 0, Math.PI * 2);
          ctx.fillStyle = '#38bdf8';
          ctx.fill();
        });

        // Bottom 10 forces (Rose / Orange beams)
        convergenceBeams.bottomBeams.forEach((pt, i) => {
          const p = project(pt);
          ctx.beginPath();
          ctx.moveTo(p[0], p[1]);
          ctx.lineTo(centerProj[0], centerProj[1]);
          ctx.strokeStyle = `rgba(244, 63, 94, ${0.25 + 0.1 * Math.cos(Date.now() * 0.003 + i)})`;
          ctx.lineWidth = 1.2;
          ctx.stroke();

          // Force node
          ctx.beginPath();
          ctx.arc(p[0], p[1], 2.5, 0, Math.PI * 2);
          ctx.fillStyle = '#f43f5e';
          ctx.fill();
        });
      }

      // 2. Draw Infinite Triangulation Mesh (Spherical wireframe circles/arcs)
      if (showTriangulation) {
        const bands = 4 + recursionDepth * 2;
        for (let b = 1; b < bands; b++) {
          const phiAngle = (b / bands) * Math.PI;
          const rBand = Math.sin(phiAngle);
          const yBand = Math.cos(phiAngle);
          const ptsCount = 16 + recursionDepth * 8;

          ctx.beginPath();
          for (let k = 0; k <= ptsCount; k++) {
            const th = (k / ptsCount) * Math.PI * 2;
            const pt3d: [number, number, number] = [rBand * Math.cos(th), yBand, rBand * Math.sin(th)];
            const pr = project(pt3d);
            if (k === 0) ctx.moveTo(pr[0], pr[1]);
            else ctx.lineTo(pr[0], pr[1]);
          }
          ctx.strokeStyle = 'rgba(217, 119, 6, 0.18)';
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }

      // 3. Draw Platonic Solids Edges (Octahedron & Icosahedron wireframe)
      if (showPlatonicSolids) {
        const { octahedron, icosahedron } = platonicSolids;
        // Octahedron edges
        for (let i = 0; i < octahedron.length; i++) {
          for (let j = i + 1; j < octahedron.length; j++) {
            const d = Math.hypot(octahedron[i][0] - octahedron[j][0], octahedron[i][1] - octahedron[j][1], octahedron[i][2] - octahedron[j][2]);
            if (Math.abs(d - Math.SQRT2) < 0.15) {
              const p1 = project(octahedron[i]);
              const p2 = project(octahedron[j]);
              ctx.beginPath();
              ctx.moveTo(p1[0], p1[1]);
              ctx.lineTo(p2[0], p2[1]);
              ctx.strokeStyle = 'rgba(168, 85, 247, 0.4)';
              ctx.lineWidth = 1.0;
              ctx.stroke();
            }
          }
        }

        // Icosahedron nodes
        icosahedron.forEach((pt) => {
          const pr = project(pt);
          ctx.beginPath();
          ctx.arc(pr[0], pr[1], 2, 0, Math.PI * 2);
          ctx.fillStyle = '#c084fc';
          ctx.fill();
        });
      }

      // 4. Draw Auric Dodecahedron (20 nodes + edges)
      if (showDodecahedron) {
        // Connect nodes whose distance is the regular dodecahedron edge
        const edgeDist = 2.0 / (Math.sqrt(3) * PHI);
        const projectedNodes = auricDodecahedronVertices.map((v) => project(v));

        for (let i = 0; i < auricDodecahedronVertices.length; i++) {
          for (let j = i + 1; j < auricDodecahedronVertices.length; j++) {
            const d = Math.hypot(
              auricDodecahedronVertices[i][0] - auricDodecahedronVertices[j][0],
              auricDodecahedronVertices[i][1] - auricDodecahedronVertices[j][1],
              auricDodecahedronVertices[i][2] - auricDodecahedronVertices[j][2]
            );
            if (Math.abs(d - edgeDist) < 0.12) {
              const p1 = projectedNodes[i];
              const p2 = projectedNodes[j];
              ctx.beginPath();
              ctx.moveTo(p1[0], p1[1]);
              ctx.lineTo(p2[0], p2[1]);
              ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)'; // Golden amber
              ctx.lineWidth = 1.6;
              ctx.stroke();
            }
          }
        }

        // Auric nodes
        projectedNodes.forEach((pr) => {
          ctx.beginPath();
          ctx.arc(pr[0], pr[1], 3.2, 0, Math.PI * 2);
          ctx.fillStyle = '#fde68a';
          ctx.fill();
          ctx.strokeStyle = '#d97706';
          ctx.lineWidth = 1;
          ctx.stroke();
        });
      }

      // 5. Draw Glowing Core Center 21 (Tantién)
      const center = project([0, 0, 0]);
      const coreGrad = ctx.createRadialGradient(center[0], center[1], 0, center[0], center[1], 18);
      coreGrad.addColorStop(0, '#ffffff');
      coreGrad.addColorStop(0.3, '#f59e0b');
      coreGrad.addColorStop(0.7, 'rgba(217, 119, 6, 0.4)');
      coreGrad.addColorStop(1, 'rgba(217, 119, 6, 0)');

      ctx.beginPath();
      ctx.arc(center[0], center[1], 18, 0, Math.PI * 2);
      ctx.fillStyle = coreGrad;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(center[0], center[1], 5, 0, Math.PI * 2);
      ctx.fillStyle = '#fffbeb';
      ctx.fill();

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [
    auricDodecahedronVertices,
    platonicSolids,
    convergenceBeams,
    showDodecahedron,
    showPlatonicSolids,
    showTriangulation,
    showConvergenceBeams,
    recursionDepth,
    isRotating,
    rotationSpeed,
  ]);

  // Mouse drag handler for manual 3D orbit
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    isDraggingRef.current = true;
    lastMousePosRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - lastMousePosRef.current.x;
    const dy = e.clientY - lastMousePosRef.current.y;
    rotAngleRef.current.y += dx * 0.01;
    rotAngleRef.current.x += dy * 0.01;
    lastMousePosRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  // Reset to default forces
  const handleResetForces = () => {
    setTopForceGain(1.0);
    setBottomForceGain(1.0);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 md:p-6 shadow-xl flex flex-col gap-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-amber-950/80 border border-amber-700/50 text-amber-400 shadow-lg shadow-amber-950/50">
            <CircleDot className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-100">
                MÓDULO 56: CENTRO DE GRAVEDAD 21 (TANTIÉN)
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-950 text-amber-300 border border-amber-800">
                Convergencia 10 + 10 = 21
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Punto de convergencia que aloja la esfera con los 5 Sólidos Platónicos, el Dodecaedro Áureo (20 vértices $\phi$) y la Triangulación Infinita.
            </p>
          </div>
        </div>

        {/* Header Actions */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setIsRotating(!isRotating)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5 text-amber-400" />
            <span>{isRotating ? 'Pausar Giro' : 'Girar 3D'}</span>
          </button>

          <button
            onClick={handleResetForces}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all cursor-pointer"
            title="Restablecer simetría armónica 10 + 10"
          >
            <RefreshCw className="w-3.5 h-3.5 text-cyan-400" />
            <span>Equilibrar 10+10</span>
          </button>

          <button
            onClick={onOpenPythonModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-950/80 hover:bg-amber-900 text-amber-300 border border-amber-800 transition-all cursor-pointer"
          >
            <Code className="w-3.5 h-3.5 text-amber-400" />
            <span>Código Python 56</span>
          </button>
        </div>
      </div>

      {/* Main Content Grid: 3D Canvas + Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        
        {/* Left: 3D Canvas View */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center bg-slate-950 p-4 rounded-xl border border-slate-800 shadow-inner">
          <div className="relative group cursor-grab active:cursor-grabbing">
            <canvas
              ref={canvasRef}
              width={340}
              height={340}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              className="rounded-lg border border-slate-800 shadow-2xl"
              style={{ width: '300px', height: '300px' }}
            />
            {/* Live Status Badge */}
            <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-black/70 backdrop-blur-md text-amber-400 border border-amber-500/40 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
              <span>Nodo 21: Tantién Central</span>
            </div>

            <div className="absolute bottom-2 right-2 text-[9px] font-mono text-slate-500 bg-slate-900/80 px-2 py-0.5 rounded border border-slate-800">
              Arrastra para rotar en 3D
            </div>
          </div>

          <div className="flex items-center justify-between w-full max-w-[300px] mt-2 text-[10px] font-mono text-slate-400">
            <span className="text-cyan-400">10 Fuerzas Superiores</span>
            <span className="text-amber-400">Dodecaedro Áureo (20)</span>
            <span className="text-rose-400">10 Inferiores</span>
          </div>
        </div>

        {/* Right: Convergence Metrics & Layer Controllers */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          
          {/* Convergence State Card */}
          <div
            className={`p-4 rounded-xl border flex flex-col gap-3 transition-all ${
              isBalanced
                ? 'bg-amber-950/30 border-amber-700/60 shadow-lg shadow-amber-950/30'
                : 'bg-rose-950/30 border-rose-700/60 shadow-lg shadow-rose-950/30'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className={`w-4 h-4 ${isBalanced ? 'text-amber-400' : 'text-rose-400'}`} />
                <span className="text-xs font-bold text-slate-200">Estado de Convergencia Central</span>
              </div>
              <span
                className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                  isBalanced ? 'bg-amber-950 text-amber-300 border border-amber-800' : 'bg-rose-950 text-rose-300 border border-rose-800'
                }`}
              >
                {isBalanced ? 'BALANCED (10+10 -> 21)' : 'ASYMMETRIC DYNAMICS'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-500 block">Fuerza Superior (10 Nodos)</span>
                <span className="font-mono font-bold text-cyan-400">{(topForceGain * 10).toFixed(1)} unidades</span>
              </div>
              <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-500 block">Fuerza Inferior (10 Nodos)</span>
                <span className="font-mono font-bold text-rose-400">{(bottomForceGain * 10).toFixed(1)} unidades</span>
              </div>
            </div>
          </div>

          {/* Toggleable Geometries */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col gap-3">
            <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-amber-400" />
              <span>Capas Geométricas Activas en la Esfera Interior</span>
            </span>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-900 border border-slate-800 cursor-pointer hover:border-slate-700">
                <input
                  type="checkbox"
                  checked={showDodecahedron}
                  onChange={(e) => setShowDodecahedron(e.target.checked)}
                  className="accent-amber-500 rounded"
                />
                <span className="text-amber-300 font-semibold">Dodecaedro Áureo (20)</span>
              </label>

              <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-900 border border-slate-800 cursor-pointer hover:border-slate-700">
                <input
                  type="checkbox"
                  checked={showPlatonicSolids}
                  onChange={(e) => setShowPlatonicSolids(e.target.checked)}
                  className="accent-purple-500 rounded"
                />
                <span className="text-purple-300 font-semibold">Sólidos Platónicos</span>
              </label>

              <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-900 border border-slate-800 cursor-pointer hover:border-slate-700">
                <input
                  type="checkbox"
                  checked={showTriangulation}
                  onChange={(e) => setShowTriangulation(e.target.checked)}
                  className="accent-amber-500 rounded"
                />
                <span className="text-amber-400 font-semibold">Triangulación Fractal</span>
              </label>

              <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-900 border border-slate-800 cursor-pointer hover:border-slate-700">
                <input
                  type="checkbox"
                  checked={showConvergenceBeams}
                  onChange={(e) => setShowConvergenceBeams(e.target.checked)}
                  className="accent-cyan-500 rounded"
                />
                <span className="text-cyan-300 font-semibold">Haces 10 + 10</span>
              </label>
            </div>
          </div>

          {/* Sliders: Recursion & Forces */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Recursion Depth */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex flex-col gap-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Profundidad de Triangulación</span>
                <span className="font-mono font-bold text-amber-400">Nivel {recursionDepth} ({projectedNodesCount} nodos · {projectedFacesCount} caras)</span>
              </div>
              <input
                type="range"
                min="1"
                max="4"
                step="1"
                value={recursionDepth}
                onChange={(e) => setRecursionDepth(parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
              />
            </div>

            {/* Rotation Speed */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex flex-col gap-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Velocidad de Giro 3D</span>
                <span className="font-mono font-bold text-cyan-400">{rotationSpeed.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="2.5"
                step="0.1"
                value={rotationSpeed}
                onChange={(e) => setRotationSpeed(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
            </div>

            {/* Top Force Gain Slider */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex flex-col gap-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Vector Superior (10 Nodos)</span>
                <span className="font-mono font-bold text-cyan-400">{topForceGain.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="1.5"
                step="0.05"
                value={topForceGain}
                onChange={(e) => setTopForceGain(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
            </div>

            {/* Bottom Force Gain Slider */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex flex-col gap-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Vector Inferior (10 Nodos)</span>
                <span className="font-mono font-bold text-rose-400">{bottomForceGain.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="1.5"
                step="0.05"
                value={bottomForceGain}
                onChange={(e) => setBottomForceGain(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-400"
              />
            </div>
          </div>

          {/* Telemetry Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-center">
            <div className="bg-slate-950 p-2 rounded-lg border border-slate-800">
              <p className="text-[10px] text-slate-500">ID de Nodo</p>
              <p className="text-xs font-mono font-bold text-amber-400">21 (Tantién)</p>
            </div>
            <div className="bg-slate-950 p-2 rounded-lg border border-slate-800">
              <p className="text-[10px] text-slate-500">Razón Áurea &phi;</p>
              <p className="text-xs font-mono font-bold text-amber-300">1.618033...</p>
            </div>
            <div className="bg-slate-950 p-2 rounded-lg border border-slate-800">
              <p className="text-[10px] text-slate-500">Dodecaedro Áureo</p>
              <p className="text-xs font-mono font-bold text-amber-400">20 Vértices</p>
            </div>
            <div className="bg-slate-950 p-2 rounded-lg border border-slate-800">
              <p className="text-[10px] text-slate-500">Energía Vectorial</p>
              <p className="text-xs font-mono font-bold text-emerald-400">{energyStatus.toFixed(3)}</p>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
