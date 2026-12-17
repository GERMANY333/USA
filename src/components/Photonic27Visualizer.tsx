import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Photonic27,
  Photonic27Resultado,
  CentroGravedad27,
} from '../engine/photonic27SubjetividadPoderEngine';
import { generateModulo27SubjetividadPoderScript } from '../engine/pythonScriptGenerator';
import {
  Scale,
  User,
  Zap,
  Download,
  Copy,
  Check,
  FileCode,
  Terminal,
  Sliders,
  Compass,
  Shield,
  Sparkles,
} from 'lucide-react';

interface Photonic27VisualizerProps {
  onOpenPythonModal?: () => void;
}

export const Photonic27Visualizer: React.FC<Photonic27VisualizerProps> = ({
  onOpenPythonModal,
}) => {
  const modeloRef = useRef<Photonic27 | null>(null);
  if (!modeloRef.current) {
    modeloRef.current = new Photonic27();
  }
  const modelo = modeloRef.current;

  const [subjetividad, setSubjetividad] = useState<number>(0.75);
  const [poder, setPoder] = useState<number>(0.45);
  const [copiedPy, setCopiedPy] = useState<boolean>(false);
  const [copiedJson, setCopiedJson] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'evaluador' | 'centros26' | 'consola'>('evaluador');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const evaluacion = useMemo(() => {
    const res: Photonic27Resultado = modelo.evaluar(subjetividad, poder);
    const diferencia = Number(Math.abs(res.subjetividad - res.poder).toFixed(4));
    return {
      resultado: res,
      diferencia,
      centros: [...modelo.centros] as CentroGravedad27[],
      visualizacionTexto: modelo.formatVisualizacion(),
      jsonTexto: modelo.toJsonExport(),
    };
  }, [subjetividad, poder, modelo]);

  // Draw 26 Gravity Centers + Dimension 27 Orbital Coupling Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || activeTab !== 'evaluador') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const radius = Math.min(w, h) * 0.37;

    ctx.clearRect(0, 0, w, h);

    // Ambient radial halo proportional to equilibrium
    const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, radius * 1.15);
    grad.addColorStop(0, `rgba(168, 85, 247, ${0.15 + evaluacion.resultado.equilibrio * 0.25})`);
    grad.addColorStop(0.5, `rgba(20, 184, 166, ${0.08 + evaluacion.resultado.subjetividad * 0.14})`);
    grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Outer orbital ring
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();

    // Draw 26 centers + radial filaments to Dimension 27 core
    evaluacion.centros.forEach((c, idx) => {
      const angle = (idx / 26) * Math.PI * 2 - Math.PI / 2;
      const nx = cx + Math.cos(angle) * radius;
      const ny = cy + Math.sin(angle) * radius;

      // Connecting filament to central Dimension 27
      ctx.strokeStyle = `rgba(192, 132, 252, ${0.15 + c.valor * 0.55})`;
      ctx.lineWidth = 0.8 + c.valor * 1.4;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(nx, ny);
      ctx.stroke();

      // Node dot
      ctx.fillStyle = idx < 13 ? '#2dd4bf' : '#f472b6';
      ctx.beginPath();
      ctx.arc(nx, ny, 3.2 + c.valor * 2.8, 0, Math.PI * 2);
      ctx.fill();

      // Label every 2nd or cardinal node to avoid clutter
      if (idx % 2 === 0) {
        const lx = cx + Math.cos(angle) * (radius + 15);
        const ly = cy + Math.sin(angle) * (radius + 15);
        ctx.fillStyle = 'rgba(203, 213, 225, 0.78)';
        ctx.font = '9px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`C${String(c.centro).padStart(2, '0')}`, lx, ly);
      }
    });

    // Central Dimension 27 Ring (Subjetividad vs Poder)
    const d27Radius = 22 + evaluacion.resultado.equilibrio * 12;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.strokeStyle = evaluacion.resultado.equilibrio >= 0.7 ? '#34d399' : evaluacion.resultado.equilibrio >= 0.4 ? '#fbbf24' : '#f43f5e';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, d27Radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('DIM 27', cx, cy - 6);
    ctx.fillStyle = '#c084fc';
    ctx.font = '10px monospace';
    ctx.fillText(`Eq ${(evaluacion.resultado.equilibrio * 100).toFixed(0)}%`, cx, cy + 8);
  }, [evaluacion, activeTab]);

  const handleDownloadJson = () => {
    const blob = new Blob([evaluacion.jsonTexto], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'photonic27.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopyJson = () => {
    navigator.clipboard.writeText(evaluacion.jsonTexto);
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 2000);
  };

  const handleCopyPy = () => {
    navigator.clipboard.writeText(generateModulo27SubjetividadPoderScript());
    setCopiedPy(true);
    setTimeout(() => setCopiedPy(false), 2000);
  };

  const handleDownloadPy = () => {
    const code = generateModulo27SubjetividadPoderScript();
    const blob = new Blob([code], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'modulo_27_subjetividad_y_poder.py';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const estadoEquilibrioLabel = useMemo(() => {
    const eq = evaluacion.resultado.equilibrio;
    if (eq >= 0.85) return { label: 'Coherencia Simétrica Alta', color: 'text-emerald-300 bg-emerald-950/60 border-emerald-600/60' };
    if (eq >= 0.55) return { label: 'Tensión Relacional Moderada', color: 'text-amber-300 bg-amber-950/60 border-amber-600/60' };
    return { label: 'Asimetría Marcada (Condicionamiento)', color: 'text-rose-300 bg-rose-950/60 border-rose-600/60' };
  }, [evaluacion.resultado.equilibrio]);

  return (
    <section
      id="photonic-27-subjetividad-poder"
      className="bg-slate-900/95 border border-fuchsia-500/40 rounded-2xl p-5 md:p-6 shadow-2xl relative overflow-hidden backdrop-blur-md space-y-5"
    >
      {/* Ambient glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-fuchsia-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-teal-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4 relative z-10">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-fuchsia-950 via-purple-950 to-slate-900 border border-fuchsia-600/50 text-fuchsia-300 shadow-inner">
            <Scale className="w-5 h-5 text-fuchsia-400" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base md:text-lg font-bold text-white">
                PHOTONIC 40x40 — MÓDULO 27: SUBJETIVIDAD Y PODER
              </h2>
              <span className="px-2 py-0.5 text-[10px] font-mono font-bold rounded-full bg-fuchsia-950 text-fuchsia-300 border border-fuchsia-600/50">
                Dimensión 27 • 26 Centros de Gravedad
              </span>
              <span className={`px-2 py-0.5 text-[10px] font-mono font-bold rounded-full border ${estadoEquilibrioLabel.color}`}>
                {estadoEquilibrioLabel.label}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Evaluación normalizada de la experiencia individual (Subjetividad) frente a la capacidad de condicionar la realidad experimentada por otra persona (Poder).
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={handleDownloadJson}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-fuchsia-600 hover:bg-fuchsia-500 text-white shadow-md shadow-fuchsia-950 transition-all cursor-pointer"
            title="Descargar resultado en formato photonic27.json"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Guardar photonic27.json</span>
          </button>

          <button
            type="button"
            onClick={handleCopyPy}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer"
          >
            {copiedPy ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-fuchsia-400" />}
            <span>{copiedPy ? 'Copiado' : 'Copiar .py'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPy}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-teal-500/10 hover:bg-teal-500/20 text-teal-300 border border-teal-500/30 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>modulo_27.py</span>
          </button>

          {onOpenPythonModal && (
            <button
              type="button"
              onClick={onOpenPythonModal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors cursor-pointer"
            >
              <FileCode className="w-3.5 h-3.5 text-cyan-400" />
              <span>Compendio</span>
            </button>
          )}
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2 relative z-10 overflow-x-auto text-xs">
        <button
          type="button"
          onClick={() => setActiveTab('evaluador')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'evaluador'
              ? 'bg-fuchsia-600/20 text-fuchsia-300 border border-fuchsia-500/40'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <Sliders className="w-3.5 h-3.5 text-fuchsia-400" />
          <span>Evaluador Dimensión 27 & Órbita 26D</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('centros26')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'centros26'
              ? 'bg-teal-600/20 text-teal-300 border border-teal-500/40'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <Compass className="w-3.5 h-3.5 text-teal-400" />
          <span>Estructura: 26 Centros de Gravedad</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('consola')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'consola'
              ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/40'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <Terminal className="w-3.5 h-3.5 text-indigo-400" />
          <span>Salida visualizar() & JSON</span>
        </button>
      </div>

      {/* TAB 1: Evaluador Interactivo & Diagrama Orbital */}
      {activeTab === 'evaluador' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 relative z-10">
          {/* Controls & KPIs */}
          <div className="lg:col-span-6 space-y-4">
            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-4">
              {/* Subjetividad Slider */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label className="font-bold text-teal-300 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-teal-400" />
                    Subjetividad Individual (0 a 1):
                  </label>
                  <span className="font-mono font-bold text-sm text-teal-200 bg-teal-950/60 px-2 py-0.5 rounded border border-teal-800">
                    {subjetividad.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={subjetividad}
                  onChange={(e) => setSubjetividad(parseFloat(e.target.value))}
                  className="w-full accent-teal-400 cursor-pointer"
                />
                <p className="text-[11px] text-slate-400">
                  Representa la experiencia individual autónoma dentro del campo perceptivo.
                </p>
              </div>

              {/* Poder Slider */}
              <div className="space-y-1.5 pt-2 border-t border-slate-800/80">
                <div className="flex items-center justify-between text-xs">
                  <label className="font-bold text-fuchsia-300 flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-fuchsia-400" />
                    Influencia / Poder sobre otra persona (0 a 1):
                  </label>
                  <span className="font-mono font-bold text-sm text-fuchsia-200 bg-fuchsia-950/60 px-2 py-0.5 rounded border border-fuchsia-800">
                    {poder.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={poder}
                  onChange={(e) => setPoder(parseFloat(e.target.value))}
                  className="w-full accent-fuchsia-400 cursor-pointer"
                />
                <p className="text-[11px] text-slate-400">
                  Representa la capacidad de condicionar la realidad experimentada por otra persona.
                </p>
              </div>

              {/* Quick Presets */}
              <div className="pt-3 border-t border-slate-800 space-y-2">
                <span className="text-[10px] font-mono uppercase text-slate-400 block">
                  Escenarios de Prueba Rápida:
                </span>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => { setSubjetividad(0.80); setPoder(0.80); }}
                    className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-left transition-colors cursor-pointer"
                  >
                    <strong className="text-emerald-300 block font-mono">Equilibrio Simétrico</strong>
                    <span className="text-[10px] text-slate-400">S=0.80 / P=0.80 (Eq 1.00)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setSubjetividad(0.30); setPoder(0.90); }}
                    className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-left transition-colors cursor-pointer"
                  >
                    <strong className="text-rose-300 block font-mono">Asimetría de Poder</strong>
                    <span className="text-[10px] text-slate-400">S=0.30 / P=0.90 (Eq 0.40)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setSubjetividad(0.85); setPoder(0.25); }}
                    className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-left transition-colors cursor-pointer"
                  >
                    <strong className="text-cyan-300 block font-mono">Autonomía Subjetiva</strong>
                    <span className="text-[10px] text-slate-400">S=0.85 / P=0.25 (Eq 0.40)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setSubjetividad(0.0); setPoder(0.0); }}
                    className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-left transition-colors cursor-pointer"
                  >
                    <strong className="text-slate-300 block font-mono">Reposo Cero</strong>
                    <span className="text-[10px] text-slate-400">S=0.00 / P=0.00 (Eq 1.00)</span>
                  </button>
                </div>
              </div>
            </div>

            {/* 4 KPI Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase font-mono block">Centros</span>
                <span className="text-lg font-mono font-bold text-slate-100">{evaluacion.resultado.centros}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase font-mono block">Dimensión</span>
                <span className="text-lg font-mono font-bold text-fuchsia-300">{evaluacion.resultado.dimension}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase font-mono block">|S - P| Diferencia</span>
                <span className="text-lg font-mono font-bold text-amber-300">{evaluacion.diferencia.toFixed(2)}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-emerald-800/50">
                <span className="text-[10px] text-emerald-400 uppercase font-mono block">Equilibrio</span>
                <span className="text-lg font-mono font-bold text-emerald-300">{evaluacion.resultado.equilibrio.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Canvas Orbital Coupling Diagram */}
          <div className="lg:col-span-6 p-4 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col items-center justify-between">
            <div className="w-full flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-fuchsia-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-fuchsia-400" />
                Topología Radial: 26 Centros ➔ Dimensión 27
              </span>
              <span className="text-[10px] font-mono text-slate-400">equilibrio = 1 - |subjetividad - poder|</span>
            </div>

            <canvas
              ref={canvasRef}
              width={360}
              height={290}
              className="max-w-full rounded-lg"
            />

            <div className="w-full flex items-center justify-between text-[10px] text-slate-400 font-mono pt-2 border-t border-slate-800/80">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-teal-400" /> Centros 01–13
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-pink-400" /> Centros 14–26
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-purple-400" /> Núcleo Dim 27
              </span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: 26 Centros de Gravedad */}
      {activeTab === 'centros26' && (
        <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3 relative z-10">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-teal-300">
              Estructura Base: 26 Centros de Gravedad Acoplados
            </h3>
            <span className="text-[10px] font-mono text-slate-400">self.centros (26 nodos)</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-7 gap-2">
            {evaluacion.centros.map((c) => (
              <div
                key={c.centro}
                className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex flex-col gap-1"
              >
                <div className="flex items-center justify-between text-[10px] font-mono">
                  <span className="text-teal-300 font-bold">Centro {String(c.centro).padStart(2, '0')}</span>
                  <Zap className="w-3 h-3 text-fuchsia-400 opacity-75" />
                </div>
                <div className="text-xs font-mono font-bold text-slate-100">{c.valor.toFixed(4)}</div>
                <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-teal-400 to-fuchsia-400"
                    style={{ width: `${Math.min(100, c.valor * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: Consola visualizar() & photonic27.json */}
      {activeTab === 'consola' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 relative z-10">
          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col gap-2">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-xs font-mono font-bold text-indigo-300">modelo.visualizar()</span>
              <span className="text-[10px] font-mono text-slate-400">Salida Consola Python</span>
            </div>
            <pre className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-[11px] font-mono text-slate-200 max-h-72 overflow-y-auto leading-relaxed">
              {evaluacion.visualizacionTexto}
            </pre>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col gap-2">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-xs font-mono font-bold text-fuchsia-300">photonic27.json</span>
              <button
                type="button"
                onClick={handleCopyJson}
                className="flex items-center gap-1 px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10px] font-mono border border-slate-700 cursor-pointer"
              >
                {copiedJson ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copiedJson ? 'Copiado' : 'Copiar JSON'}</span>
              </button>
            </div>
            <pre className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-[11px] font-mono text-fuchsia-200 max-h-72 overflow-y-auto leading-relaxed">
              {evaluacion.jsonTexto}
            </pre>
          </div>
        </div>
      )}
    </section>
  );
};
