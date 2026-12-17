import React, { useMemo, useRef, useState } from 'react';
import {
  MedicinaRegenerativa,
  AREAS_MEDICINA_REGENERATIVA,
  CATEGORIAS_MEDICINA_REGENERATIVA,
  AREA_LABELS_REGENERATIVA,
  CATEGORIA_LABELS_REGENERATIVA,
  AreaMedicinaRegenerativa,
  CategoriaMedicinaRegenerativa,
} from '../engine/medicinaRegenerativaEngine';
import { generateModulo2MedicinaRegenerativaScript } from '../engine/pythonScriptGenerator';
import {
  HeartPulse,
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
  Layers,
  Eye,
} from 'lucide-react';

interface MedicinaRegenerativaVisualizerProps {
  onOpenPythonModal?: () => void;
}

const CATEGORY_BADGE_STYLES: Record<CategoriaMedicinaRegenerativa, string> = {
  conocimiento_demostrado: 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40',
  investigacion: 'bg-cyan-950/80 text-cyan-300 border-cyan-500/40',
  hipotesis: 'bg-amber-950/80 text-amber-300 border-amber-500/40',
  resultado_experimental: 'bg-purple-950/80 text-purple-300 border-purple-500/40',
  resultado_clinico: 'bg-rose-950/80 text-rose-300 border-rose-500/40',
};

export const MedicinaRegenerativaVisualizer: React.FC<MedicinaRegenerativaVisualizerProps> = ({
  onOpenPythonModal,
}) => {
  const engineRef = useRef<MedicinaRegenerativa | null>(null);
  if (!engineRef.current) {
    engineRef.current = new MedicinaRegenerativa(true);
  }
  const engine = engineRef.current;

  const [versionTick, setVersionTick] = useState<number>(0);
  const [selectedArea, setSelectedArea] = useState<AreaMedicinaRegenerativa | 'all'>('all');
  const [selectedCategoria, setSelectedCategoria] = useState<CategoriaMedicinaRegenerativa | 'all'>('all');
  const [activeTab, setActiveTab] = useState<'base' | 'resumen' | 'consola'>('base');

  // Form state for agregar_conocimiento()
  const [formArea, setFormArea] = useState<AreaMedicinaRegenerativa>('bioimpresion_3d');
  const [formCategoria, setFormCategoria] = useState<CategoriaMedicinaRegenerativa>('investigacion');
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

    return {
      todos,
      registros,
      resumenPorArea,
      demostradosCount,
      consolaTexto: `${engine.formatMostrarResumen()}\n\nBASE DE CONOCIMIENTO:${engine.formatMostrarTodo()}`,
      jsonTexto: engine.toJsonExport(),
    };
  }, [engine, selectedArea, selectedCategoria, versionTick]);

  const handleAgregarConocimiento = (e: React.FormEvent) => {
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
    await navigator.clipboard.writeText(generateModulo2MedicinaRegenerativaScript());
    setCopiedPy(true);
    setTimeout(() => setCopiedPy(false), 2000);
  };

  const handleDownloadPython = () => {
    const code = generateModulo2MedicinaRegenerativaScript();
    const blob = new Blob([code], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'modulo_2_regeneracion_tejidos_organos.py';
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
    a.download = `medicina_regenerativa_v1_${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setExportedJson(true);
    setTimeout(() => setExportedJson(false), 2500);
  };

  return (
    <div
      id="medicina-regenerativa-visualizer-container"
      className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-slate-100 shadow-2xl space-y-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400">
            <HeartPulse className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg md:text-xl font-bold tracking-tight text-rose-300 flex flex-wrap items-center gap-2">
              <span>Módulo 2: Regeneración de Tejidos y Órganos</span>
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-rose-950 text-rose-300 border border-rose-800">
                v1.0 • 7 Áreas • 5 Categorías
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Base de conocimiento en medicina regenerativa: células madre, ingeniería de tejidos, bioimpresión 3D, órganos bioartificiales y reprogramación celular.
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
            {copiedPy ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-rose-400" />}
            <span>{copiedPy ? '¡Copiado!' : 'Copiar Python'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPython}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>modulo_2.py</span>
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
          <span className="text-rose-300 font-bold text-base">{snapshot.todos.length}</span>
          <span className="text-[10px] text-slate-400 block mt-0.5">Trazabilidad UUIDv4</span>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
          <span className="text-[10px] text-slate-400 block uppercase">Áreas Regenerativas</span>
          <span className="text-cyan-300 font-bold text-base">{AREAS_MEDICINA_REGENERATIVA.length}</span>
          <span className="text-[10px] text-slate-400 block mt-0.5">Células Madre → Órganos</span>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
          <span className="text-[10px] text-slate-400 block uppercase">Evidencia Demostrada</span>
          <span className="text-emerald-300 font-bold text-base">{snapshot.demostradosCount}</span>
          <span className="text-[10px] text-slate-400 block mt-0.5">Demostrado / Clínico</span>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
          <span className="text-[10px] text-slate-400 block uppercase">Vista Filtrada</span>
          <span className="text-amber-300 font-bold text-base">{snapshot.registros.length}</span>
          <span className="text-[10px] text-slate-400 block mt-0.5">
            {selectedArea === 'all' ? 'Todas las áreas' : AREA_LABELS_REGENERATIVA[selectedArea]}
          </span>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form */}
        <form
          onSubmit={handleAgregarConocimiento}
          className="lg:col-span-4 bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-3 text-xs font-mono"
        >
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="text-rose-300 font-bold uppercase flex items-center gap-1.5">
              <PlusCircle className="w-4 h-4 text-rose-400" />
              <span>Registrar Conocimiento</span>
            </span>
            <span className="text-[10px] text-slate-400">agregar_conocimiento()</span>
          </div>

          <div>
            <label className="text-[10px] text-slate-400 block mb-1">Área de Investigación:</label>
            <select
              value={formArea}
              onChange={(e) => setFormArea(e.target.value as AreaMedicinaRegenerativa)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-rose-500"
            >
              {AREAS_MEDICINA_REGENERATIVA.map((area) => (
                <option key={area} value={area}>
                  {AREA_LABELS_REGENERATIVA[area]} ({area})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[10px] text-slate-400 block mb-1">Categoría Científica:</label>
            <select
              value={formCategoria}
              onChange={(e) => setFormCategoria(e.target.value as CategoriaMedicinaRegenerativa)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-rose-500"
            >
              {CATEGORIAS_MEDICINA_REGENERATIVA.map((cat) => (
                <option key={cat} value={cat}>
                  {CATEGORIA_LABELS_REGENERATIVA[cat]} ({cat})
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
              placeholder="Ej: Andamios vasculares bioimpresos"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-rose-500"
            />
          </div>

          <div>
            <label className="text-[10px] text-slate-400 block mb-1">Descripción:</label>
            <textarea
              rows={3}
              value={formDescripcion}
              onChange={(e) => setFormDescripcion(e.target.value)}
              placeholder="Descripción técnica de la línea regenerativa o ensayo..."
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-rose-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] text-slate-400 block mb-1">Fuente (opcional):</label>
              <input
                type="text"
                value={formFuente}
                onChange={(e) => setFormFuente(e.target.value)}
                placeholder="Pendiente de documentar"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-rose-500"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 block mb-1">Nivel de Evidencia:</label>
              <input
                type="text"
                value={formNivelEvidencia}
                onChange={(e) => setFormNivelEvidencia(e.target.value)}
                placeholder="No evaluado"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-rose-500"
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
            className="w-full py-2 rounded-lg bg-rose-500 hover:bg-rose-400 text-slate-950 font-bold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Agregar a Base de Conocimiento</span>
          </button>
        </form>

        {/* Knowledge Base Panel */}
        <div className="lg:col-span-8 bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-4 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setActiveTab('base')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono cursor-pointer transition-colors ${
                  activeTab === 'base'
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/50 font-bold'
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
                    <Filter className="w-3 h-3 text-rose-400" />
                    Área:
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedArea('all')}
                    className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${
                      selectedArea === 'all'
                        ? 'bg-rose-500/25 text-rose-300 border border-rose-500/50 font-bold'
                        : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
                    }`}
                  >
                    Todas ({snapshot.todos.length})
                  </button>
                  {AREAS_MEDICINA_REGENERATIVA.map((area) => (
                    <button
                      key={area}
                      type="button"
                      onClick={() => setSelectedArea(area)}
                      className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${
                        selectedArea === area
                          ? 'bg-rose-500/25 text-rose-300 border border-rose-500/50 font-bold'
                          : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
                      }`}
                    >
                      {AREA_LABELS_REGENERATIVA[area]} ({snapshot.resumenPorArea[area]})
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
                  {CATEGORIAS_MEDICINA_REGENERATIVA.map((cat) => (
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
                      {CATEGORIA_LABELS_REGENERATIVA[cat]}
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
                      className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 hover:border-rose-500/40 transition-colors space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Layers className="w-4 h-4 text-rose-400 shrink-0" />
                          <h3 className="text-sm font-bold text-slate-100">{reg.tema}</h3>
                        </div>
                        <div className="flex items-center gap-1.5 flex-wrap text-[10px] font-mono">
                          <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                            {AREA_LABELS_REGENERATIVA[reg.area]}
                          </span>
                          <span className={`px-2 py-0.5 rounded border ${CATEGORY_BADGE_STYLES[reg.categoria]}`}>
                            {CATEGORIA_LABELS_REGENERATIVA[reg.categoria]}
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-slate-300 leading-relaxed">{reg.descripcion}</p>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-800/80 text-[10px] font-mono text-slate-400">
                        <span>
                          Fuente: <strong className="text-slate-300">{reg.fuente}</strong> • Evidencia:{' '}
                          <strong className="text-rose-300">{reg.nivel_evidencia}</strong>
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
                Distribución cuantitativa de registros por área de regeneración (`mostrar_resumen()`):
              </div>
              <div className="space-y-2.5">
                {AREAS_MEDICINA_REGENERATIVA.map((area) => {
                  const count = snapshot.resumenPorArea[area];
                  const pct = snapshot.todos.length > 0 ? (count / snapshot.todos.length) * 100 : 0;
                  return (
                    <div key={area} className="space-y-1 text-xs font-mono">
                      <div className="flex justify-between">
                        <span className="text-slate-200">
                          {AREA_LABELS_REGENERATIVA[area]}{' '}
                          <span className="text-slate-500">({area})</span>
                        </span>
                        <span className="text-rose-300 font-bold">
                          {count} ({pct.toFixed(1)}%)
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-900 border border-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-rose-500 to-amber-400 transition-all duration-300"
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
