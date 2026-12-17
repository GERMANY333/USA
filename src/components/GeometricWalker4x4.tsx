import React, { useState, useEffect, useRef } from 'react';
import { ProcessedSignal, PhotonicParams } from '../types';
import { Footprints, RotateCw, Play, Square, RefreshCw, Layers, Compass, Move, Info, Eye } from 'lucide-react';

interface GeometricWalker4x4Props {
  signal: ProcessedSignal;
  params?: PhotonicParams;
}

export const GeometricWalker4x4: React.FC<GeometricWalker4x4Props> = ({ signal }) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [currentFrame, setCurrentFrame] = useState<number>(0);
  const [showHistory, setShowHistory] = useState<boolean>(true);
  const [showTurningCircle, setShowTurningCircle] = useState<boolean>(true);
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(1);
  const [activeTrajectory, setActiveTrajectory] = useState<'both' | 'hombre' | 'mujer'>('both');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(performance.now());
  const historyRef = useRef<[number, number][]>([]);

  const demo = signal.demoGeometrica;
  const FRAMES = demo?.framesTotal ?? 240;
  const SEPARACION_PIES = demo?.separacionPies ?? 0.34;
  const centros = demo?.centros ?? [];
  const recorridoPalindromo = demo?.recorridoPalindromo ?? [];
  const recorrido4x4 = demo?.recorrido4x4 ?? [];

  // Reset history on frame reset or pause
  const handleReset = () => {
    setCurrentFrame(0);
    historyRef.current = [];
  };

  // Animation Loop
  useEffect(() => {
    if (!isPlaying) {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
      return;
    }

    const intervalMs = 30 / speedMultiplier;

    const tick = (now: number) => {
      const elapsed = now - lastTimeRef.current;
      if (elapsed >= intervalMs) {
        lastTimeRef.current = now;
        setCurrentFrame((prev) => (prev + 1) % FRAMES);
      }
      animFrameRef.current = requestAnimationFrame(tick);
    };

    animFrameRef.current = requestAnimationFrame(tick);

    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
    };
  }, [isPlaying, FRAMES, speedMultiplier]);

  // Render on Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || centros.length === 0 || recorridoPalindromo.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    // Coordinate mapping: [-3, 3] -> [0, width]
    const scale = width / 6.0;
    const toCanvasX = (x: number) => width / 2 + x * scale;
    const toCanvasY = (y: number) => height / 2 - y * scale; // invert Y for standard math orientation

    // Clear background
    ctx.fillStyle = '#020617'; // slate-950
    ctx.fillRect(0, 0, width, height);

    // 1. Draw 4x4 Grid
    // Lines from -2 to +2
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)'; // slate-400
    ctx.lineWidth = 1;
    for (let i = -2; i <= 2; i++) {
      // Horizontal
      ctx.beginPath();
      ctx.moveTo(toCanvasX(-2), toCanvasY(i));
      ctx.lineTo(toCanvasX(2), toCanvasY(i));
      ctx.stroke();

      // Vertical
      ctx.beginPath();
      ctx.moveTo(toCanvasX(i), toCanvasY(-2));
      ctx.lineTo(toCanvasX(i), toCanvasY(2));
      ctx.stroke();
    }

    // Outer border of 4x4 grid
    ctx.strokeStyle = '#06b6d4'; // cyan-500
    ctx.lineWidth = 2.5;
    ctx.strokeRect(toCanvasX(-2), toCanvasY(2), 4 * scale, 4 * scale);

    // Number each 4x4 cell center
    ctx.font = '10px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let idx = 0; idx < centros.length; idx++) {
      const [cx, cy] = centros[idx];
      const isCurrentOrder = recorrido4x4.indexOf(idx);
      ctx.fillStyle = 'rgba(100, 116, 139, 0.5)';
      ctx.fillText(`${idx + 1}`, toCanvasX(cx), toCanvasY(cy) - 8);

      // Node dot
      ctx.beginPath();
      ctx.arc(toCanvasX(cx), toCanvasY(cy), 2, 0, 2 * Math.PI);
      ctx.fillStyle = 'rgba(148, 163, 184, 0.4)';
      ctx.fill();
    }

    // Origin center (0, 0)
    ctx.beginPath();
    ctx.arc(toCanvasX(0), toCanvasY(0), 4, 0, 2 * Math.PI);
    ctx.fillStyle = '#ffffff';
    ctx.fill();

    // 2. Current Kinematics calculations
    const proporcion = currentFrame / (FRAMES - 1);
    const angulo = proporcion * 2 * Math.PI;

    const indice = Math.min(
      recorridoPalindromo.length - 1,
      Math.floor(proporcion * (recorridoPalindromo.length - 1))
    );
    const celda = recorridoPalindromo[indice];
    const centro = centros[celda] || [0, 0];

    // Direction vector & perpendicular vector
    const dirX = Math.cos(angulo);
    const dirY = Math.sin(angulo);
    const perpX = -Math.sin(angulo);
    const perpY = Math.cos(angulo);

    // Feet coordinates
    const pie1X = centro[0] + perpX * SEPARACION_PIES;
    const pie1Y = centro[1] + perpY * SEPARACION_PIES;
    const pie2X = centro[0] - perpX * SEPARACION_PIES;
    const pie2Y = centro[1] - perpY * SEPARACION_PIES;

    // Body longitudinal axis (length = 0.8)
    const longHalf = 0.4;
    const ext1X = centro[0] - dirX * longHalf;
    const ext1Y = centro[1] - dirY * longHalf;
    const ext2X = centro[0] + dirX * longHalf;
    const ext2Y = centro[1] + dirY * longHalf;

    // Turning radius & turning circle
    const radio = Math.sqrt(centro[0] * centro[0] + centro[1] * centro[1]);

    if (showTurningCircle && radio > 0.01) {
      ctx.save();
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)'; // amber-400
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(toCanvasX(0), toCanvasY(0), radio * scale, 0, 2 * Math.PI);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Trajectory History
    if (showHistory) {
      if (currentFrame === 0) {
        historyRef.current = [[centro[0], centro[1]]];
      } else {
        const last = historyRef.current[historyRef.current.length - 1];
        if (!last || last[0] !== centro[0] || last[1] !== centro[1]) {
          historyRef.current.push([centro[0], centro[1]]);
        }
      }

      if (historyRef.current.length > 1) {
        ctx.strokeStyle = '#10b981'; // emerald-500
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let h = 0; h < historyRef.current.length; h++) {
          const pt = historyRef.current[h];
          const px = toCanvasX(pt[0]);
          const py = toCanvasY(pt[1]);
          if (h === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
    }

    // 4. Partner / Mirror Walker (Trayectoria Mujer con rotación de fase pi = 180°)
    if (activeTrajectory === 'both' || activeTrajectory === 'mujer') {
      const centroFemX = -centro[0];
      const centroFemY = -centro[1];
      const pie1FemX = centroFemX - perpX * SEPARACION_PIES;
      const pie1FemY = centroFemY - perpY * SEPARACION_PIES;
      const pie2FemX = centroFemX + perpX * SEPARACION_PIES;
      const pie2FemY = centroFemY + perpY * SEPARACION_PIES;
      const ext1FemX = centroFemX + dirX * longHalf;
      const ext1FemY = centroFemY + dirY * longHalf;
      const ext2FemX = centroFemX - dirX * longHalf;
      const ext2FemY = centroFemY - dirY * longHalf;

      // Female body axis
      ctx.strokeStyle = 'rgba(236, 72, 153, 0.7)'; // pink-500
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(toCanvasX(ext1FemX), toCanvasY(ext1FemY));
      ctx.lineTo(toCanvasX(ext2FemX), toCanvasY(ext2FemY));
      ctx.stroke();

      // Female feet
      ctx.fillStyle = '#f472b6'; // pink-400
      ctx.beginPath();
      ctx.arc(toCanvasX(pie1FemX), toCanvasY(pie1FemY), 5, 0, 2 * Math.PI);
      ctx.arc(toCanvasX(pie2FemX), toCanvasY(pie2FemY), 5, 0, 2 * Math.PI);
      ctx.fill();
    }

    // 5. Male Walker (Hombre / Principal)
    if (activeTrajectory === 'both' || activeTrajectory === 'hombre') {
      // Body axis
      ctx.strokeStyle = '#c084fc'; // purple-400
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(toCanvasX(ext1X), toCanvasY(ext1Y));
      ctx.lineTo(toCanvasX(ext2X), toCanvasY(ext2Y));
      ctx.stroke();

      // Center of body point
      ctx.beginPath();
      ctx.arc(toCanvasX(centro[0]), toCanvasY(centro[1]), 3, 0, 2 * Math.PI);
      ctx.fillStyle = '#e2e8f0';
      ctx.fill();

      // Left foot (Sky blue)
      ctx.beginPath();
      ctx.arc(toCanvasX(pie1X), toCanvasY(pie1Y), 7, 0, 2 * Math.PI);
      ctx.fillStyle = '#38bdf8'; // sky-400
      ctx.shadowColor = 'rgba(56, 189, 248, 0.6)';
      ctx.shadowBlur = 8;
      ctx.fill();
      ctx.shadowBlur = 0;

      // Right foot (Rose red)
      ctx.beginPath();
      ctx.arc(toCanvasX(pie2X), toCanvasY(pie2Y), 7, 0, 2 * Math.PI);
      ctx.fillStyle = '#f43f5e'; // rose-500
      ctx.shadowColor = 'rgba(244, 63, 94, 0.6)';
      ctx.shadowBlur = 8;
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // Active cell highlight box
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.6)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(toCanvasX(centro[0] - 0.5), toCanvasY(centro[1] + 0.5), scale, scale);

  }, [currentFrame, centros, recorridoPalindromo, recorrido4x4, showHistory, showTurningCircle, activeTrajectory, FRAMES, SEPARACION_PIES]);

  // Computed display status values
  const proporcion = currentFrame / (FRAMES - 1);
  const anguloDeg = proporcion * 360;
  const indice = Math.min(
    recorridoPalindromo.length - 1,
    Math.floor(proporcion * (recorridoPalindromo.length - 1))
  );
  const celdaActual = recorridoPalindromo[indice] !== undefined ? recorridoPalindromo[indice] + 1 : 1;
  const isPalindromicVuelta = indice >= 16;

  return (
    <div
      id="geometric-walker-panel"
      className="bg-slate-900/90 backdrop-blur-sm border border-slate-800 rounded-xl p-4 shadow-xl flex flex-col gap-4"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-sky-950/80 border border-sky-600/40 text-sky-400 shadow-[0_0_12px_rgba(56,189,248,0.25)]">
            <Footprints className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider flex items-center gap-2 flex-wrap">
              <span>Demo Geométrica: 4×4 → Giro 360° → 16×16 → 4×64</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-700/60 font-mono">
                256 Nodos / Boustrophedon
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              Dos puntos de apoyo simulan la cinemática bipedal sobre el retículo palindrómico y rotación axial de 360°
            </p>
          </div>
        </div>

        {/* Play / Pause / Reset & Speed Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setIsPlaying(!isPlaying)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
              isPlaying
                ? 'bg-rose-600 text-white border-rose-400 shadow-sm'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500 shadow-sm'
            }`}
          >
            {isPlaying ? <Square className="w-3.5 h-3.5 fill-white" /> : <Play className="w-3.5 h-3.5 fill-white" />}
            <span>{isPlaying ? 'Pausar' : 'Reanudar'}</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 cursor-pointer"
            title="Reiniciar animación desde el fotograma 0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>

          {/* Speed Selector */}
          <div className="flex items-center bg-slate-950 p-0.5 rounded-lg border border-slate-800 text-xs font-mono">
            {[0.5, 1, 2].map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => setSpeedMultiplier(sp)}
                className={`px-2 py-1 rounded cursor-pointer ${
                  speedMultiplier === sp
                    ? 'bg-cyan-950 text-cyan-300 border border-cyan-700/60 font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {sp}x
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content: Canvas Display + Interactive Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: 2D Canvas Viewport */}
        <div className="lg:col-span-6 flex flex-col items-center gap-2.5">
          <div className="relative w-full max-w-[420px] aspect-square rounded-xl overflow-hidden border border-cyan-900/60 shadow-2xl bg-slate-950">
            <canvas
              ref={canvasRef}
              width={420}
              height={420}
              className="w-full h-full block"
            />
            {/* Top-right overlay legend badge */}
            <div className="absolute top-2.5 right-2.5 flex flex-col gap-1 bg-slate-950/85 backdrop-blur-md px-2.5 py-1.5 rounded-lg border border-slate-800 text-[10px] font-mono">
              <div className="flex items-center gap-1.5 text-sky-400">
                <span className="w-2 h-2 rounded-full bg-sky-400" />
                <span>Pie Izq (L)</span>
              </div>
              <div className="flex items-center gap-1.5 text-rose-400">
                <span className="w-2 h-2 rounded-full bg-rose-400" />
                <span>Pie Der (R)</span>
              </div>
              <div className="flex items-center gap-1.5 text-purple-400">
                <span className="w-3 h-1 bg-purple-400 rounded" />
                <span>Eje Corporal</span>
              </div>
              <div className="flex items-center gap-1.5 text-pink-400">
                <span className="w-2 h-2 rounded-full bg-pink-400" />
                <span>Mujer (Fase π)</span>
              </div>
            </div>

            {/* Bottom-left instant status overlay */}
            <div className="absolute bottom-2.5 left-2.5 bg-slate-950/85 backdrop-blur-md px-2.5 py-1.5 rounded-lg border border-slate-800 text-[10px] font-mono text-slate-300">
              <span className="text-cyan-300 font-bold">Celda {celdaActual}/16</span>
              <span className="mx-1.5 text-slate-600">•</span>
              <span className="text-amber-300">{anguloDeg.toFixed(1)}° Giro</span>
              <span className="mx-1.5 text-slate-600">•</span>
              <span className={isPalindromicVuelta ? 'text-pink-400 font-semibold' : 'text-emerald-400 font-semibold'}>
                {isPalindromicVuelta ? 'Vuelta' : 'Ida'}
              </span>
            </div>
          </div>

          {/* View Toggle Checkboxes */}
          <div className="flex items-center justify-between w-full max-w-[420px] text-xs font-mono text-slate-400 bg-slate-950/60 p-2 rounded-lg border border-slate-800">
            <label className="flex items-center gap-1.5 cursor-pointer hover:text-slate-200">
              <input
                type="checkbox"
                checked={showHistory}
                onChange={(e) => setShowHistory(e.target.checked)}
                className="rounded border-slate-700 bg-slate-900 text-emerald-500"
              />
              <span>Trayectoria</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer hover:text-slate-200">
              <input
                type="checkbox"
                checked={showTurningCircle}
                onChange={(e) => setShowTurningCircle(e.target.checked)}
                className="rounded border-slate-700 bg-slate-900 text-amber-500"
              />
              <span>Círculo Giro</span>
            </label>

            {/* Trajectory mode selector */}
            <div className="flex items-center gap-1">
              <span className="text-slate-500 text-[11px]">Modo:</span>
              <select
                value={activeTrajectory}
                onChange={(e) => setActiveTrajectory(e.target.value as any)}
                className="bg-slate-900 border border-slate-700 text-slate-200 rounded px-1.5 py-0.5 text-[11px]"
              >
                <option value="both">Ambos (Hombre/Mujer)</option>
                <option value="hombre">Solo Hombre</option>
                <option value="mujer">Solo Mujer (Fase 180°)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Right: Structural Matrices & Algebraic Decompositions */}
        <div className="lg:col-span-6 flex flex-col gap-3.5">
          {/* Progress Slider Scrubbing Bar */}
          <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800/80 flex flex-col gap-2 font-mono text-xs">
            <div className="flex justify-between items-center text-slate-300">
              <span className="flex items-center gap-1.5">
                <RotateCw className="w-3.5 h-3.5 text-cyan-400" />
                <span>Progreso Temporal 360°:</span>
              </span>
              <span className="text-cyan-300 font-bold">{(proporcion * 100).toFixed(1)}% ({currentFrame + 1}/{FRAMES})</span>
            </div>
            <input
              type="range"
              min={0}
              max={FRAMES - 1}
              value={currentFrame}
              onChange={(e) => setCurrentFrame(parseInt(e.target.value))}
              className="w-full accent-cyan-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
            />
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>0° (Inicio 4×4)</span>
              <span>180° (Inversión Axial)</span>
              <span>360° (Cierre Periódico)</span>
            </div>
          </div>

          {/* Matrix Hierarchy Grid: 4x4 -> 16x16 -> 4x64 */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs font-mono">
            {/* 4x4 */}
            <div className="bg-slate-950/80 p-2.5 rounded-lg border border-slate-800 flex flex-col justify-between">
              <div>
                <span className="text-slate-400 text-[10px] uppercase">Retículo Base</span>
                <div className="text-cyan-300 font-bold text-sm">4 × 4 = 16</div>
                <div className="text-slate-500 text-[9px] mt-0.5">Espacio nodal bidimensional</div>
              </div>
              <div className="mt-2 text-[10px] text-slate-400 bg-slate-900/80 p-1.5 rounded border border-slate-800">
                Paso bipedal: {SEPARACION_PIES} m
              </div>
            </div>

            {/* 16x16 */}
            <div className="bg-slate-950/80 p-2.5 rounded-lg border border-slate-800 flex flex-col justify-between">
              <div>
                <span className="text-slate-400 text-[10px] uppercase">Bucle Cuadrático</span>
                <div className="text-purple-300 font-bold text-sm">16 × 16 = 256</div>
                <div className="text-slate-500 text-[9px] mt-0.5">Matriz completa de fases</div>
              </div>
              <div className="mt-2 text-[10px] text-purple-400 bg-slate-900/80 p-1.5 rounded border border-slate-800">
                16 filas de 16 estados
              </div>
            </div>

            {/* 4x64 */}
            <div className="bg-slate-950/80 p-2.5 rounded-lg border border-slate-800 flex flex-col justify-between">
              <div>
                <span className="text-slate-400 text-[10px] uppercase">Salida en Bloques</span>
                <div className="text-emerald-300 font-bold text-sm">4 × 64 = 256</div>
                <div className="text-slate-500 text-[9px] mt-0.5">Estructura compás 4/4</div>
              </div>
              <div className="mt-2 text-[10px] text-emerald-400 bg-slate-900/80 p-1.5 rounded border border-slate-800">
                Palíndromo: 127 muestras
              </div>
            </div>
          </div>

          {/* Mathematical & Physical Symmetry Explanation */}
          <div className="bg-slate-950/90 p-3 rounded-lg border border-slate-800 text-[11px] font-mono flex flex-col gap-2">
            <div className="flex items-center gap-1.5 text-slate-300 font-bold border-b border-slate-800/80 pb-1.5">
              <Info className="w-3.5 h-3.5 text-cyan-400" />
              <span>Propiedades Cinemáticas y Simetría Hombre / Mujer</span>
            </div>
            <ul className="list-disc pl-4 space-y-1 text-slate-400 text-[10px] leading-relaxed">
              <li>
                <strong className="text-slate-200">Recorrido Boustrophedon 4×4:</strong> Fila 0 (0→3), Fila 1 (7→4), Fila 2 (8→11), Fila 3 (15→12).
              </li>
              <li>
                <strong className="text-slate-200">Palíndromo Ida y Vuelta:</strong> Los 16 centros se recorren en sentido directo y se reflejan estrictamente de regreso (31 pasos por ciclo completo).
              </li>
              <li>
                <strong className="text-slate-200">Rotación Continua 0° → 360°:</strong> El vector longitudinal del cuerpo rota según $R(\theta)$, orientando perpendicularmente los apoyos bipedales.
              </li>
              <li>
                <strong className="text-slate-200">Inversión de Fase ($\Delta\phi = \pi$):</strong> La trayectoria femenina utiliza idéntica geometría con desfase espacial diametral de $180^\circ$, logrando entrelazamiento armónico.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
