import React, { useMemo, useRef, useState } from 'react';
import {
  FotonicaBiomedica,
  AREAS_FOTONICA_BIOMEDICA,
  CATEGORIAS_FOTONICA_BIOMEDICA,
  AREA_LABELS_FOTONICA_BIOMEDICA,
  CATEGORIA_LABELS_FOTONICA_BIOMEDICA,
  AreaFotonicaBiomedica,
  CategoriaFotonicaBiomedica,
} from '../engine/fotonicaBiomedicaEngine';
import { generateModulo5FotonicaBiomedicaScript } from '../engine/pythonScriptGenerator';
import {
  SunMedium,
  Database,
  PlusCircle,
  Download,
  Copy,
  Check,
  FileJson,
  Terminal,
  BarChart3,
  RotateCcw,
  Filter,
  ShieldCheck,
  Eye,
  Microscope,
} from 'lucide-react';

interface FotonicaBiomedicaVisualizerProps {
  onOpenPythonModal?: () => void;
}

const CATEGORY_BADGE_STYLES: Record<CategoriaFotonicaBiomedica, string> = {
  conocimiento_demostrado: 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40',
  investigacion: 'bg-cyan-950/80 text-cyan-300 border-cyan-500/40',
  hipotesis: 'bg-amber-950/80 text-amber-300 border-amber-500/40',
  resultado_experimental: 'bg-purple-950/80 text-purple-300 border-purple-500/40',
  resultado_clinico: 'bg-teal-950/80 text-teal-300 border-teal-500/40',
  pendiente_de_validacion: 'bg-rose-950/80 text-rose-300 border-rose-500/40',
};

export const FotonicaBiomedicaVisualizer: React.FC<FotonicaBiomedicaVisualizerProps> = ({
  onOpenPythonModal,
}) => {
  const engineRef = useRef<FotonicaBiomedica | null>(null);
  if (!engineRef.current) {
    engineRef.current = new FotonicaBiomedica(true);
  }
  const engine = engineRef.current;

  const [versionTick, setVersionTick] = useState<number>(0);
  const [selectedArea, setSelectedArea] = useState<AreaFotonicaBiomedica | 'all'>('all');
  const [selectedCategoria, setSelectedCategoria] = useState<CategoriaFotonicaBiomedica | 'all'>('all');
  const [activeTab, setActiveTab] = useState<'base' | 'resumen' | 'consola'>('base');

  // Form fields
  const [formArea, setFormArea] = useState<AreaFotonicaBiomedica>('biofotonica');
  const [formCategoria, setFormCategoria] = useState<CategoriaFotonicaBiomedica>('investigacion');
  const [formTema, setFormTema] = useState<string>('');
  const [formDescripcion, setFormDescripcion] = useState<string>('');
  const [formFuente, setFormFuente] = useState<string>('');
  const [formNivelEvidencia, setFormNivelEvidencia] = useState<string>('');

  const [formError, setFormError] = useState<string | null>(null);
  const [copiedPy, setCopiedPy] = useState<boolean>(false);
  const [exportedJson, setExportedJson] = useState<boolean>(false);

  const snapshot = useMemo(() => {
    void versionTick;
    const todos = engine.consultarConocimientos();
    const filtradosPorArea =
      selectedArea === 'all' ? todos : engine.consultarConocimientos(selectedArea);
    const registros =
      selectedCategoria === 'all'
        ? filtradosPorArea
        : filtradosPorArea.filter((r) => r.categoria === selectedCategoria);

    const resumenPorArea = engine.getResumenPorArea();
    const demostradosCount = todos.filter(
      (r) => r.categoria === 'conocimiento_demostrado' || r.categoria === 'resultado_clinico'
    ).length;
    const investigacionCount = todos.filter(
      (r) =>
        r.categoria === 'investigacion' ||
        r.categoria === 'hipotesis' ||
        r.categoria === 'pendiente_de_validacion'
    ).length;

    return {
      todos,
      registros,
      resumenPorArea,
      demostradosCount,
      investigacionCount,
      consolaTexto: `${engine.formatMostrarResumen()}\n\nBASE DE CONOCIMIENTO:${engine.formatMostrarTodo()}`,
      jsonTexto: engine.toJsonExport(),
    };
  }, [engine, selectedArea, selectedCategoria, versionTick]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    try {
      engine.agregarConocimiento({
        area: formArea,
        tema: formTema,
        descripcion: formDescripcion,
        categoria: formCategoria,
        fuente: formFuente || undefined,
        nivel_evidencia: formNivelEvidencia || undefined,
      });
      setFormTema('');
      setFormDescripcion('');
      setFormFuente('');
      setFormNivelEvidencia('');
      setVersionTick((v) => v + 1);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Error al registrar conocimiento');
    }
  };

  const handleResetSeed = () => {
    engine.cargarConocimientosIniciales();
    setSelectedArea('all');
    setSelectedCategoria('all');
    setFormError(null);
    setVersionTick((v) => v + 1);
  };

  const handleCopyPython = async () => {
    await navigator.clipboard.writeText(generateModulo5FotonicaBiomedicaScript());
    setCopiedPy(true);
    setTimeout(() => setCopiedPy(false), 2000);
  };

  const handleDownloadPython = () => {
    const code = generateModulo5FotonicaBiomedicaScript();
    const blob = new Blob([code], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'modulo_5_fotonica_biomedica.py';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportJson = () => {
    const blob = new Blob([snapshot.jsonTexto], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fotonica_biomedica_v1_${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setExportedJson(true);
    setTimeout(() => setExportedJson(false), 2500);
  };

  return (
    <div
      id="fotonica-biomedica-visualizer-container"
      className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-slate-100 shadow-2xl space-y-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-sky-500/10 border border-sky-500/30 text-sky-400">
            <SunMedium className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg md:text-xl font-bold tracking-tight text-sky-300 flex flex-wrap items-center gap-2">
              <span>Módulo 5: Fotónica Biomédica</span>
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-sky-950 text-sky-300 border border-sky-800">
                v1.0 • 7 Áreas • 6 Categorías
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Biofotónica, microscopía óptica avanzada, láseres médicos, biosensores ópticos, diagnóstico luminoso, espectroscopía e interacción luz-tejidos.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={handleResetSeed}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors cursor-pointer"
            title="Restaurar los 7 registros iniciales del módulo"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
            <span>Restaurar Base</span>
          </button>

          <button
            type="button"
            onClick={handleExportJson}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono border transition-colors cursor-pointer ${
              exportedJson
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                : 'bg-emerald-950/70 hover:bg-emerald-900/80 text-emerald-300 border-emerald-700/60'
            }`}
          >
            {exportedJson ? <Check className="w-3.5 h-3.5" /> : <FileJson className="w-3.5 h-3.5" />}
            <span>{exportedJson ? '¡JSON Exportado!' : 'Exportar JSON'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyPython}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer"
          >
            {copiedPy ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-sky-400" />}
            <span>{copiedPy ? '¡Copiado!' : 'Copiar Python'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPython}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-sky-500/10 hover:bg-sky-500/20 text-sky-300 border border-sky-500/30 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>modulo_5.py</span>
          </button>

          {onOpenPythonModal && (
            <button
              type="button"
              onClick={onOpenPythonModal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 text-slate-400" />
              <span>Modal</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs font-mono">
        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
          <span className="text-[10px] text-slate-400 block uppercase">Total Registros</span>
          <span className="text-sky-300 font-bold text-base">{snapshot.todos.length}</span>
          <span className="text-[10px] text-slate-400 block mt-0.5">Trazabilidad UUIDv4</span>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
          <span className="text-[10px] text-slate-400 block uppercase">Áreas Fotónicas</span>
          <span className="text-cyan-300 font-bold text-base">{AREAS_FOTONICA_BIOMEDICA.length}</span>
          <span className="text-[10px] text-slate-400 block mt-0.5">Óptica &amp; Biofotónica</span>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
          <span className="text-[10px] text-slate-400 block uppercase">Establecido / Clínico</span>
          <span className="text-emerald-300 font-bold text-base">{snapshot.demostradosCount}</span>
          <span className="text-[10px] text-slate-400 block mt-0.5">Evidencia sólida</span>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
          <span className="text-[10px] text-slate-400 block uppercase">Investigación &amp; Validación</span>
          <span className="text-amber-300 font-bold text-base">{snapshot.investigacionCount}</span>
          <span className="text-[10px] text-slate-400 block mt-0.5">En desarrollo experimental</span>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: agregar_conocimiento() */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-4 bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-3 text-xs font-mono"
        >
          <div className="border-b border-slate-800 pb-2">
            <span className="text-sky-300 font-bold uppercase flex items-center gap-1.5">
              <PlusCircle className="w-4 h-4 text-sky-400" />
              <span>Registrar Conocimiento Óptico</span>
            </span>
          </div>

          <div>
            <label className="text-[10px] text-slate-400 block mb-1">Área de investigación:</label>
            <select
              value={formArea}
              onChange={(e) => setFormArea(e.target.value as AreaFotonicaBiomedica)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
            >
              {AREAS_FOTONICA_BIOMEDICA.map((area) => (
                <option key={area} value={area}>
                  {AREA_LABELS_FOTONICA_BIOMEDICA[area]} ({area})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[10px] text-slate-400 block mb-1">Categoría científica:</label>
            <select
              value={formCategoria}
              onChange={(e) => setFormCategoria(e.target.value as CategoriaFotonicaBiomedica)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
            >
              {CATEGORIAS_FOTONICA_BIOMEDICA.map((cat) => (
                <option key={cat} value={cat}>
                  {CATEGORIA_LABELS_FOTONICA_BIOMEDICA[cat]} ({cat})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[10px] text-slate-400 block mb-1">Tema:</label>
            <input
              type="text"
              value={formTema}
              onChange={(e) => setFormTema(e.target.value)}
              placeholder="Ej: Espectroscopía Raman tisular a 785 nm"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
            />
          </div>

          <div>
            <label className="text-[10px] text-slate-400 block mb-1">Descripción:</label>
            <textarea
              rows={3}
              value={formDescripcion}
              onChange={(e) => setFormDescripcion(e.target.value)}
              placeholder="Descripción física, óptica o clínica..."
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] text-slate-400 block mb-1">Fuente:</label>
              <input
                type="text"
                value={formFuente}
                onChange={(e) => setFormFuente(e.target.value)}
                placeholder="Pendiente de documentar"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 block mb-1">Nivel de Evidencia:</label>
              <input
                type="text"
                value={formNivelEvidencia}
                onChange={(e) => setFormNivelEvidencia(e.target.value)}
                placeholder="No evaluado"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          {formError && (
            <div className="p-2 rounded-lg bg-rose-950/60 border border-rose-500/40 text-rose-300 text-[11px]">
              ValueError: {formError}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Ejecutar agregar_conocimiento()</span>
          </button>
        </form>

        {/* Right Column */}
        <div className="lg:col-span-8 bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-4 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setActiveTab('base')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono cursor-pointer transition-colors ${
                  activeTab === 'base'
                    ? 'bg-sky-500/20 text-sky-300 border border-sky-500/50 font-bold'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                <Database className="w-3.5 h-3.5" />
                <span>Base de Conocimiento ({snapshot.registros.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('resumen')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono cursor-pointer transition-colors ${
                  activeTab === 'resumen'
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 font-bold'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                <span>Resumen por Área</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('consola')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono cursor-pointer transition-colors ${
                  activeTab === 'consola'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50 font-bold'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                <Terminal className="w-3.5 h-3.5" />
                <span>Consola Python</span>
              </button>
            </div>
          </div>

          {activeTab === 'base' && (
            <>
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono">
                  <span className="text-slate-400 flex items-center gap-1 mr-1">
                    <Filter className="w-3 h-3 text-sky-400" />
                    Área:
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedArea('all')}
                    className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${
                      selectedArea === 'all'
                        ? 'bg-sky-500/25 text-sky-300 border border-sky-500/50 font-bold'
                        : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
                    }`}
                  >
                    Todas ({snapshot.todos.length})
                  </button>
                  {AREAS_FOTONICA_BIOMEDICA.map((area) => (
                    <button
                      key={area}
                      type="button"
                      onClick={() => setSelectedArea(area)}
                      className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${
                        selectedArea === area
                          ? 'bg-sky-500/25 text-sky-300 border border-sky-500/50 font-bold'
                          : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
                      }`}
                    >
                      {AREA_LABELS_FOTONICA_BIOMEDICA[area]} ({snapshot.resumenPorArea[area]})
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono">
                  <span className="text-slate-400 flex items-center gap-1 mr-1">
                    <ShieldCheck className="w-3 h-3 text-cyan-400" />
                    Categoría:
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedCategoria('all')}
                    className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${
                      selectedCategoria === 'all'
                        ? 'bg-cyan-500/25 text-cyan-300 border border-cyan-500/50 font-bold'
                        : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
                    }`}
                  >
                    Todas
                  </button>
                  {CATEGORIAS_FOTONICA_BIOMEDICA.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategoria(cat)}
                      className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${
                        selectedCategoria === cat
                          ? 'bg-cyan-500/25 text-cyan-300 border border-cyan-500/50 font-bold'
                          : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
                      }`}
                    >
                      {CATEGORIA_LABELS_FOTONICA_BIOMEDICA[cat]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                {snapshot.registros.length === 0 ? (
                  <div className="p-6 rounded-xl bg-slate-900/50 border border-slate-800 text-center text-xs font-mono text-slate-400">
                    No hay registros para el filtro seleccionado.
                  </div>
                ) : (
                  snapshot.registros.map((reg) => (
                    <div
                      key={reg.id}
                      className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 hover:border-sky-500/40 transition-colors space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Microscope className="w-4 h-4 text-sky-400 shrink-0" />
                          <h3 className="text-sm font-bold text-slate-100">{reg.tema}</h3>
                        </div>
                        <div className="flex items-center gap-1.5 flex-wrap text-[10px] font-mono">
                          <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                            {AREA_LABELS_FOTONICA_BIOMEDICA[reg.area]}
                          </span>
                          <span className={`px-2 py-0.5 rounded border ${CATEGORY_BADGE_STYLES[reg.categoria]}`}>
                            {CATEGORIA_LABELS_FOTONICA_BIOMEDICA[reg.categoria]}
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">
                        {reg.descripcion}
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-800/80 text-[10px] font-mono text-slate-400">
                        <span>
                          Fuente: <strong className="text-slate-300">{reg.fuente}</strong> • Evidencia:{' '}
                          <strong className="text-sky-300">{reg.nivel_evidencia}</strong>
                        </span>
                        <span className="text-slate-500">
                          {reg.fecha} • {reg.id.slice(0, 8)}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          )}

          {activeTab === 'resumen' && (
            <div className="space-y-3">
              <div className="text-xs font-mono text-slate-400">
                Distribución cuantitativa de registros por área de fotónica biomédica (`mostrar_resumen()`):
              </div>
              <div className="space-y-2.5">
                {AREAS_FOTONICA_BIOMEDICA.map((area) => {
                  const count = snapshot.resumenPorArea[area];
                  const pct = snapshot.todos.length > 0 ? (count / snapshot.todos.length) * 100 : 0;
                  return (
                    <div key={area} className="space-y-1 text-xs font-mono">
                      <div className="flex justify-between">
                        <span className="text-slate-200">
                          {AREA_LABELS_FOTONICA_BIOMEDICA[area]}{' '}
                          <span className="text-slate-500">({area})</span>
                        </span>
                        <span className="text-sky-300 font-bold">
                          {count} ({pct.toFixed(1)}%)
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-900 border border-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-sky-500 to-cyan-400 transition-all duration-300"
                          style={{ width: `${Math.max(count > 0 ? 8 : 0, pct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'consola' && (
            <pre className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-[11px] font-mono text-emerald-300 max-h-[420px] overflow-y-auto leading-relaxed whitespace-pre-wrap">
              {snapshot.consolaTexto}
            </pre>
          )}
        </div>
      </div>
    </div>
  );
};
