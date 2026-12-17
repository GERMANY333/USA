import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  GoldenConcentricFractal4x4,
  GoldenFractalConfig,
  FractalStepResult,
  Matrix4x4Complex,
} from '../engine/goldenConcentricFractalEngine';
import { generateGoldenConcentricFractalScript } from '../engine/pythonScriptGenerator';
import {
  Disc,
  Play,
  Pause,
  RotateCw,
  RefreshCw,
  Copy,
  Check,
  FileCode,
  Sliders,
  Sparkles,
  Layers,
  Activity,
  Maximize2,
  Info,
  Compass,
} from 'lucide-react';

interface GoldenConcentricFractalVisualizerProps {
  onOpenPythonModal?: () => void;
}

export const GoldenConcentricFractalVisualizer: React.FC<GoldenConcentricFractalVisualizerProps> = ({
  onOpenPythonModal,
}) => {
  // Configuración del sistema fractal concéntrico
  const [diameterInner, setDiameterInner] = useState<number>(1.5);
  const [diameterOuter, setDiameterOuter] = useState<number>(2.5);
  const [baseReference, setBaseReference] = useState<number>(1.0);
  const [iterations, setIterations] = useState<number>(4);
  const [seedType, setSeedType] = useState<GoldenFractalConfig['seedType']>('identity');
  
  // Vista e inspección
  const [selectedStepIndex, setSelectedStepIndex] = useState<number>(0);
  const [matrixDisplayMode, setMatrixDisplayMode] = useState<'magnitude' | 'phase' | 'real' | 'imag'>('magnitude');
  const [viewTarget, setViewTarget] = useState<'transformed' | 'operator'>('transformed');
  const [hoveredCell, setHoveredCell] = useState<{ r: number; c: number } | null>(null);

  // Animación interactiva
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Instancia del motor
  const fractalEngine = useMemo(() => {
    return new GoldenConcentricFractal4x4(diameterInner, diameterOuter, baseReference);
  }, [diameterInner, diameterOuter, baseReference]);

  // Semilla y evolución fractal
  const seedMatrix = useMemo(() => {
    return fractalEngine.getSeedMatrix(seedType, 0.528);
  }, [fractalEngine, seedType]);

  const fractalSteps = useMemo<FractalStepResult[]>(() => {
    return fractalEngine.generateFractalStep(seedMatrix, iterations);
  }, [fractalEngine, seedMatrix, iterations]);

  // Asegurar que selectedStepIndex sea válido
  const activeStep = fractalSteps[Math.min(selectedStepIndex, fractalSteps.length - 1)] || fractalSteps[0];

  // Métricas derivadas
  const radiusInner = diameterInner / 2.0;
  const radiusOuter = diameterOuter / 2.0;
  const ratioFactor = diameterOuter / diameterInner;
  const scaleMultiplier = baseReference + (diameterInner / diameterOuter);

  // Animación del bucle de pasos
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setSelectedStepIndex((prev) => (prev + 1) % iterations);
    }, 1200);
    return () => clearInterval(interval);
  }, [isPlaying, iterations]);

  // Renderizado dinámico en Canvas de las circunferencias concéntricas y trayectorias áureas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const cx = width / 2;
    const cy = height / 2;

    // Escala gráfica para que la circunferencia exterior quepa cómodamente
    const maxRadius = Math.max(radiusOuter, 1.5);
    const pxPerUnit = (Math.min(width, height) * 0.38) / maxRadius;

    // Limpiar fondo
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, width, height);

    // Rejilla de fondo polar
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    for (let r = 0.5; r <= maxRadius * 1.2; r += 0.5) {
      ctx.beginPath();
      ctx.arc(cx, cy, r * pxPerUnit, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Ejes ortogonales
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(width, cy);
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, height);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Circunferencia Interior (D = 1.5, R = 0.75)
    const pxRadiusIn = radiusInner * pxPerUnit;
    ctx.beginPath();
    ctx.arc(cx, cy, pxRadiusIn, 0, Math.PI * 2);
    ctx.strokeStyle = '#06b6d4'; // Cyan
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = 'rgba(6, 182, 212, 0.08)';
    ctx.fill();

    // Circunferencia Exterior (D = 2.5, R = 1.25)
    const pxRadiusOut = radiusOuter * pxPerUnit;
    ctx.beginPath();
    ctx.arc(cx, cy, pxRadiusOut, 0, Math.PI * 2);
    ctx.strokeStyle = '#f59e0b'; // Amber / Golden
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = 'rgba(245, 158, 11, 0.06)';
    ctx.fill();

    // Dibujar trayectorias armónicas de todos los pasos
    fractalSteps.forEach((step, idx) => {
      const isSelected = idx === selectedStepIndex;
      const angle = step.angleRad;
      const phiMod = step.phiModulationRad;

      // Vector de rotación del paso en el círculo exterior
      const xAngle = cx + Math.cos(angle) * pxRadiusOut;
      const yAngle = cy + Math.sin(angle) * pxRadiusOut;

      // Vector modulado por phi
      const xPhi = cx + Math.cos(phiMod) * pxRadiusIn;
      const yPhi = cy + Math.sin(phiMod) * pxRadiusIn;

      // Línea armónica conectora entre círculos concéntricos
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(xAngle, yAngle);
      ctx.strokeStyle = isSelected ? '#fbbf24' : 'rgba(251, 191, 36, 0.3)';
      ctx.lineWidth = isSelected ? 2.5 : 1;
      ctx.stroke();

      // Enlace áureo entre exterior e interior
      ctx.beginPath();
      ctx.moveTo(xAngle, yAngle);
      ctx.lineTo(xPhi, yPhi);
      ctx.strokeStyle = isSelected ? '#38bdf8' : 'rgba(56, 189, 248, 0.25)';
      ctx.setLineDash([3, 3]);
      ctx.lineWidth = isSelected ? 2 : 1;
      ctx.stroke();
      ctx.setLineDash([]);

      // Nodo sobre el perímetro exterior
      ctx.beginPath();
      ctx.arc(xAngle, yAngle, isSelected ? 7 : 4, 0, Math.PI * 2);
      ctx.fillStyle = isSelected ? '#f59e0b' : '#d97706';
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = isSelected ? 2 : 1;
      ctx.stroke();

      // Nodo sobre el perímetro interior
      ctx.beginPath();
      ctx.arc(xPhi, yPhi, isSelected ? 6 : 3, 0, Math.PI * 2);
      ctx.fillStyle = isSelected ? '#06b6d4' : '#0284c7';
      ctx.fill();

      // Etiqueta del paso
      ctx.fillStyle = isSelected ? '#fef08a' : '#94a3b8';
      ctx.font = isSelected ? 'bold 12px monospace' : '10px monospace';
      ctx.fillText(`P${idx + 1}`, xAngle + 8, yAngle + 4);
    });

    // Centro del vórtice concéntrico (el "uno" de fondo)
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#10b981'; // Emerald
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Etiquetas de radios
    ctx.fillStyle = '#06b6d4';
    ctx.font = '10px sans-serif';
    ctx.fillText(`r_in = ${radiusInner.toFixed(2)}`, cx + 6, cy - pxRadiusIn - 6);

    ctx.fillStyle = '#f59e0b';
    ctx.font = '10px sans-serif';
    ctx.fillText(`r_out = ${radiusOuter.toFixed(2)}`, cx + 6, cy - pxRadiusOut - 6);
  }, [radiusInner, radiusOuter, fractalSteps, selectedStepIndex]);

  const handleCopyCode = () => {
    const code = generateGoldenConcentricFractalScript();
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleResetCanonical = () => {
    setDiameterInner(1.5);
    setDiameterOuter(2.5);
    setBaseReference(1.0);
    setIterations(4);
    setSeedType('identity');
    setSelectedStepIndex(0);
    setIsPlaying(false);
  };

  // Matriz activa para inspeccionar (Transformada o el Operador R)
  const currentMatrix: Matrix4x4Complex =
    viewTarget === 'transformed'
      ? activeStep.transformedGrid
      : activeStep.rotationOperator;

  // Función para obtener el valor numérico según el modo de display
  const getCellValue = (val: { real: number; imag: number; magnitude: number; phaseRad: number }) => {
    switch (matrixDisplayMode) {
      case 'magnitude':
        return val.magnitude;
      case 'phase':
        return (val.phaseRad * 180) / Math.PI;
      case 'real':
        return val.real;
      case 'imag':
        return val.imag;
    }
  };

  // Formato de texto para el modo
  const formatCellText = (val: { real: number; imag: number; magnitude: number; phaseRad: number }) => {
    switch (matrixDisplayMode) {
      case 'magnitude':
        return val.magnitude.toFixed(3);
      case 'phase':
        return `${((val.phaseRad * 180) / Math.PI).toFixed(1)}°`;
      case 'real':
        return val.real.toFixed(3);
      case 'imag':
        return `${val.imag.toFixed(3)}j`;
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden mb-6">
      {/* Header */}
      <div className="p-5 border-b border-slate-800 bg-gradient-to-r from-amber-950/30 via-slate-900 to-cyan-950/30 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shadow-inner">
            <Disc className="w-5 h-5 animate-spin-slow" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                Sistema Fractal Áureo Concéntrico 4x4
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/20">
                Módulo 40
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                Ratio 2.5 / 1.5 = 1.666...
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Circunferencias concéntricas ($D_1=1.5, D_2=2.5$), referencia base $1.0$, modulación áurea $\phi$ y rotación matricial cuádruple $4\times 4$
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleCopyCode}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition cursor-pointer"
            title="Copiar script en Python"
          >
            {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
            <span>{copiedCode ? 'Copiado' : 'Copiar Python'}</span>
          </button>

          {onOpenPythonModal && (
            <button
              onClick={onOpenPythonModal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-600 hover:bg-amber-500 text-slate-950 transition cursor-pointer shadow-lg shadow-amber-950/40"
              title="Abrir en el Visor y Exportador de Scripts Python"
            >
              <FileCode className="w-3.5 h-3.5" />
              <span>Ver Script #40</span>
            </button>
          )}

          <button
            onClick={handleResetCanonical}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition cursor-pointer"
            title="Restablecer valores canónicos (1.5, 2.5, 1.0, 4 iteraciones)"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Control Panel */}
      <div className="p-4 bg-slate-950 border-b border-slate-800 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Diámetro Interior */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-slate-400">Diámetro Interior (D_in):</span>
            <span className="font-mono text-cyan-400 font-bold">{diameterInner.toFixed(2)} (r: {radiusInner.toFixed(3)})</span>
          </div>
          <input
            type="range"
            min="0.5"
            max="3.0"
            step="0.05"
            value={diameterInner}
            onChange={(e) => setDiameterInner(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
          />
        </div>

        {/* Diámetro Exterior */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-slate-400">Diámetro Exterior (D_out):</span>
            <span className="font-mono text-amber-400 font-bold">{diameterOuter.toFixed(2)} (r: {radiusOuter.toFixed(3)})</span>
          </div>
          <input
            type="range"
            min="1.5"
            max="4.5"
            step="0.05"
            value={diameterOuter}
            onChange={(e) => setDiameterOuter(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
          />
        </div>

        {/* Referencia Base */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-slate-400">Referencia Base (Fondo):</span>
            <span className="font-mono text-emerald-400 font-bold">{baseReference.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min="0.2"
            max="2.5"
            step="0.1"
            value={baseReference}
            onChange={(e) => setBaseReference(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
          />
        </div>

        {/* Iteraciones */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-slate-400">Iteraciones Fractales:</span>
            <span className="font-mono text-purple-400 font-bold">{iterations} pasos</span>
          </div>
          <input
            type="range"
            min="1"
            max="8"
            step="1"
            value={iterations}
            onChange={(e) => {
              const val = parseInt(e.target.value, 10);
              setIterations(val);
              if (selectedStepIndex >= val) setSelectedStepIndex(val - 1);
            }}
            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
          />
        </div>

        {/* Semilla Inicial */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-slate-400">Semilla 4x4 Inicial:</span>
          </div>
          <select
            value={seedType}
            onChange={(e) => setSeedType(e.target.value as GoldenFractalConfig['seedType'])}
            className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-amber-500 font-mono"
          >
            <option value="identity">Matriz Identidad I_4 (Canónica)</option>
            <option value="mzi_photonic">Fase Fotónica MZI (528 Hz)</option>
            <option value="golden_diagonal">Diagonal Áurea φ^k</option>
            <option value="hadamard">Hadamard Normalizado (1/2 H_4)</option>
          </select>
        </div>
      </div>

      {/* Main Interactive Work Area: Dual View (Concentric Geometry + 4x4 Matrix Heatmap) */}
      <div className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: Concentric Geometry Radar & Step Navigator (7 cols) */}
        <div className="lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-amber-400" />
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Geometría Concéntrica & Vórtice Áureo
              </h3>
            </div>

            {/* Play/Pause Button */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                  isPlaying
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700'
                }`}
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? 'Pausar Giro' : 'Animar Giro'}</span>
              </button>
            </div>
          </div>

          {/* Canvas */}
          <div className="relative rounded-xl border border-slate-800 bg-[#090d16] overflow-hidden flex items-center justify-center p-2">
            <canvas
              ref={canvasRef}
              width={460}
              height={320}
              className="w-full max-w-[460px] h-auto object-contain"
            />

            {/* Floating Overlay Badge */}
            <div className="absolute top-3 left-3 bg-slate-900/90 backdrop-blur-md border border-slate-700/60 rounded-lg p-2 text-[11px] font-mono space-y-1 text-slate-300 pointer-events-none">
              <div>Ratio: <span className="text-amber-400 font-bold">{ratioFactor.toFixed(4)}</span> (~φ)</div>
              <div>Escala: <span className="text-emerald-400 font-bold">{scaleMultiplier.toFixed(4)}</span></div>
              <div>Paso Activo: <span className="text-cyan-400 font-bold">#{activeStep?.step || 1} / {iterations}</span></div>
            </div>
          </div>

          {/* Step Selector Pills */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-slate-400 font-semibold mr-1">Seleccionar Paso:</span>
            {fractalSteps.map((step, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setSelectedStepIndex(idx);
                  setIsPlaying(false);
                }}
                className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition cursor-pointer ${
                  selectedStepIndex === idx
                    ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-950'
                    : 'bg-slate-800/80 text-slate-400 hover:text-slate-200 hover:bg-slate-700'
                }`}
              >
                Paso {idx + 1}
              </button>
            ))}
          </div>
        </div>

        {/* Right: 4x4 Matrix Heatmap Inspector & Operator (6 cols) */}
        <div className="lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Matriz Cuántica Compleja 4x4
              </h3>
            </div>

            {/* Target View Switcher */}
            <div className="flex items-center bg-slate-950 p-0.5 rounded-lg border border-slate-800 text-xs">
              <button
                onClick={() => setViewTarget('transformed')}
                className={`px-2.5 py-1 rounded-md font-semibold transition cursor-pointer ${
                  viewTarget === 'transformed'
                    ? 'bg-cyan-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                M_{activeStep?.step} Transf.
              </button>
              <button
                onClick={() => setViewTarget('operator')}
                className={`px-2.5 py-1 rounded-md font-semibold transition cursor-pointer ${
                  viewTarget === 'operator'
                    ? 'bg-amber-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Operador R_4x4(φ)
              </button>
            </div>
          </div>

          {/* Mode Selector for Cell Values */}
          <div className="flex items-center justify-between text-xs text-slate-400 bg-slate-950/60 p-2 rounded-lg border border-slate-800">
            <span>Visualizar:</span>
            <div className="flex items-center gap-1">
              {(['magnitude', 'phase', 'real', 'imag'] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setMatrixDisplayMode(mode)}
                  className={`px-2 py-0.5 rounded text-[11px] font-mono transition cursor-pointer capitalize ${
                    matrixDisplayMode === mode
                      ? 'bg-slate-700 text-slate-100 font-bold border border-slate-600'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {mode === 'magnitude' ? '|z| Magnitud' : mode === 'phase' ? '∠ Fase (°)' : mode === 'real' ? 'Re(z)' : 'Im(z)'}
                </button>
              ))}
            </div>
          </div>

          {/* 4x4 Matrix Grid */}
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 shadow-inner">
            <div className="grid grid-cols-4 gap-2">
              {currentMatrix.map((row, rIdx) =>
                row.map((cell, cIdx) => {
                  const val = getCellValue(cell);
                  const isHovered = hoveredCell?.r === rIdx && hoveredCell?.c === cIdx;
                  // Calcular intensidad de color basada en magnitud o modo
                  const intensity = Math.min(Math.abs(val) / 3.0, 1.0);

                  return (
                    <div
                      key={`${rIdx}-${cIdx}`}
                      onMouseEnter={() => setHoveredCell({ r: rIdx, c: cIdx })}
                      onMouseLeave={() => setHoveredCell(null)}
                      className={`relative p-2.5 rounded-lg border transition-all text-center flex flex-col justify-center items-center h-16 cursor-crosshair ${
                        isHovered
                          ? 'border-amber-400 bg-amber-950/40 ring-1 ring-amber-400 shadow-lg shadow-amber-950/50'
                          : rIdx === cIdx
                          ? 'border-cyan-800/60 bg-cyan-950/20'
                          : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
                      }`}
                      style={{
                        backgroundColor: isHovered
                          ? undefined
                          : viewTarget === 'transformed'
                          ? `rgba(6, 182, 212, ${0.05 + intensity * 0.25})`
                          : `rgba(245, 158, 11, ${0.05 + intensity * 0.25})`,
                      }}
                    >
                      <span className="text-[10px] font-mono text-slate-500 absolute top-1 left-1.5">
                        [{rIdx},{cIdx}]
                      </span>
                      <span
                        className={`text-xs font-mono font-bold ${
                          isHovered
                            ? 'text-amber-300'
                            : rIdx === cIdx
                            ? 'text-cyan-300'
                            : 'text-slate-200'
                        }`}
                      >
                        {formatCellText(cell)}
                      </span>
                      <span className="text-[9px] font-mono text-slate-400 mt-0.5 truncate max-w-full">
                        |z|={cell.magnitude.toFixed(2)}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Cell Inspector Tooltip/Bar */}
          <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-800 text-xs font-mono text-slate-300 flex items-center justify-between">
            {hoveredCell ? (
              <>
                <span className="text-amber-400 font-bold">
                  Celda [{hoveredCell.r}, {hoveredCell.c}]:
                </span>
                <span>
                  Re: <strong className="text-slate-100">{currentMatrix[hoveredCell.r][hoveredCell.c].real.toFixed(4)}</strong>
                </span>
                <span>
                  Im: <strong className="text-cyan-300">{currentMatrix[hoveredCell.r][hoveredCell.c].imag.toFixed(4)}j</strong>
                </span>
                <span>
                  |z|: <strong className="text-emerald-400">{currentMatrix[hoveredCell.r][hoveredCell.c].magnitude.toFixed(4)}</strong>
                </span>
                <span>
                  Fase: <strong className="text-purple-300">{((currentMatrix[hoveredCell.r][hoveredCell.c].phaseRad * 180) / Math.PI).toFixed(1)}°</strong>
                </span>
              </>
            ) : (
              <span className="text-slate-500 text-[11px] italic">
                Pasa el cursor sobre cualquier elemento de la matriz 4x4 para inspeccionar sus componentes reales, imaginarios y fasoriales.
              </span>
            )}
          </div>

          {/* Step Metrics Card */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div className="p-2 bg-slate-950/80 rounded-lg border border-slate-800">
              <div className="text-slate-500 text-[10px]">Norma Frobenius:</div>
              <div className="font-mono font-bold text-amber-400 text-sm">{activeStep?.frobeniusNorm.toFixed(4)}</div>
            </div>
            <div className="p-2 bg-slate-950/80 rounded-lg border border-slate-800">
              <div className="text-slate-500 text-[10px]">Traza Real:</div>
              <div className="font-mono font-bold text-cyan-400 text-sm">{activeStep?.traceReal.toFixed(4)}</div>
            </div>
            <div className="p-2 bg-slate-950/80 rounded-lg border border-slate-800">
              <div className="text-slate-500 text-[10px]">Traza Imag:</div>
              <div className="font-mono font-bold text-purple-400 text-sm">{activeStep?.traceImag.toFixed(4)}j</div>
            </div>
            <div className="p-2 bg-slate-950/80 rounded-lg border border-slate-800">
              <div className="text-slate-500 text-[10px]">Ángulo de Giro:</div>
              <div className="font-mono font-bold text-emerald-400 text-sm">{activeStep?.angleDeg.toFixed(1)}°</div>
            </div>
          </div>

        </div>

      </div>

      {/* Step Accumulation Summary Table */}
      <div className="p-5 border-t border-slate-800 bg-slate-950/40">
        <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3 flex items-center gap-2">
          <Activity className="w-4 h-4 text-emerald-400" />
          Tabla de Evolución Fractal por Iteraciones (1 a {iterations})
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 bg-slate-950">
                <th className="py-2 px-3">Paso</th>
                <th className="py-2 px-3">Ángulo θ (rad)</th>
                <th className="py-2 px-3">Ángulo θ (°)</th>
                <th className="py-2 px-3">Modulación φ (rad)</th>
                <th className="py-2 px-3">cos(φ)</th>
                <th className="py-2 px-3">sin(φ)</th>
                <th className="py-2 px-3">Factor Escala</th>
                <th className="py-2 px-3">Norma Frobenius</th>
                <th className="py-2 px-3">Traza Compleja Tr(M)</th>
                <th className="py-2 px-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850">
              {fractalSteps.map((step, idx) => (
                <tr
                  key={idx}
                  className={`hover:bg-slate-800/40 transition ${
                    selectedStepIndex === idx ? 'bg-amber-950/20 text-amber-200' : 'text-slate-300'
                  }`}
                >
                  <td className="py-2 px-3 font-bold text-amber-400">Paso {step.step}</td>
                  <td className="py-2 px-3 text-cyan-300">{step.angleRad.toFixed(4)}</td>
                  <td className="py-2 px-3">{step.angleDeg.toFixed(2)}°</td>
                  <td className="py-2 px-3 text-purple-300">{step.phiModulationRad.toFixed(4)}</td>
                  <td className="py-2 px-3 text-slate-400">{step.cosVal.toFixed(4)}</td>
                  <td className="py-2 px-3 text-slate-400">{step.sinVal.toFixed(4)}</td>
                  <td className="py-2 px-3 text-emerald-300">{step.scaleFactor.toFixed(4)}</td>
                  <td className="py-2 px-3 font-bold text-amber-300">{step.frobeniusNorm.toFixed(4)}</td>
                  <td className="py-2 px-3 text-slate-300">
                    {step.traceReal.toFixed(3)} {step.traceImag >= 0 ? '+' : ''}{step.traceImag.toFixed(3)}j
                  </td>
                  <td className="py-2 px-3 text-right">
                    <button
                      onClick={() => {
                        setSelectedStepIndex(idx);
                        setIsPlaying(false);
                      }}
                      className="px-2 py-0.5 rounded text-[11px] bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer border border-slate-700"
                    >
                      Ver 4x4
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mathematical Principles Accordion / Info Box */}
      <div className="p-4 bg-slate-950 border-t border-slate-800 text-xs text-slate-400 space-y-2">
        <div className="flex items-center gap-2 text-slate-200 font-semibold">
          <Info className="w-4 h-4 text-amber-400" />
          <span>Formulación Matemática del Operador Armónico Concéntrico:</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 font-mono text-[11px] bg-slate-900/60 p-3 rounded-lg border border-slate-800/80">
          <div>
            <div className="text-amber-400 font-bold mb-1">1. Relación Armónica Áurea:</div>
            <div>ratio = D_out / D_in = {diameterOuter} / {diameterInner} = {ratioFactor.toFixed(4)}</div>
            <div>phi_mod = (θ * ratio + base) / r_out</div>
          </div>
          <div>
            <div className="text-cyan-400 font-bold mb-1">2. Operador Rotacional 4x4:</div>
            <div>R = [[c, -s, 0, 0], [s, c, 0, 0],</div>
            <div>&nbsp;&nbsp;&nbsp;&nbsp; [0, 0, c, -s], [0, 0, s, c]]</div>
          </div>
          <div>
            <div className="text-emerald-400 font-bold mb-1">3. Transformación Fractal:</div>
            <div>θ_i = (i + 1) * (r_in * π) / r_out</div>
            <div>M_i = (R · M_{"{i-1}"}) * (base + D_in/D_out)</div>
          </div>
        </div>
      </div>
    </div>
  );
};
