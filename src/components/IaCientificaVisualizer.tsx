import React, { useMemo, useRef, useState } from 'react';
import {
  InteligenciaArtificialCientifica,
  AREAS_IA_CIENTIFICA,
  CATEGORIAS_IA_CIENTIFICA,
  AREA_LABELS_IA_CIENTIFICA,
  CATEGORIA_LABELS_IA_CIENTIFICA,
  AreaIaCientifica,
  CategoriaIaCientifica,
} from '../engine/iaCientificaEngine';
import { generateModulo4IaCientificaScript } from '../engine/pythonScriptGenerator';
import {
  BrainCircuit,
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
  FlaskConical,
  AlertTriangle,
  Lightbulb,
  Eye,
} from 'lucide-react';

interface IaCientificaVisualizerProps {
  onOpenPythonModal?: () => void;
}

type RegistrationMode = 'general' | 'hipotesis' | 'contradiccion' | 'resultado';

const CATEGORY_BADGE_STYLES: Record<CategoriaIaCientifica, string> = {
  conocimiento_demostrado: 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40',
  investigacion: 'bg-cyan-950/80 text-cyan-300 border-cyan-500/40',
  hipotesis: 'bg-amber-950/80 text-amber-300 border-amber-500/40',
  resultado_experimental: 'bg-purple-950/80 text-purple-300 border-purple-500/40',
  resultado_clinico: 'bg-teal-950/80 text-teal-300 border-teal-500/40',
  pendiente_de_validacion: 'bg-rose-950/80 text-rose-300 border-rose-500/40',
};

export const IaCientificaVisualizer: React.FC<IaCientificaVisualizerProps> = ({
  onOpenPythonModal,
}) => {
  const engineRef = useRef<InteligenciaArtificialCientifica | null>(null);
  if (!engineRef.current) {
    engineRef.current = new InteligenciaArtificialCientifica(true);
  }
  const engine = engineRef.current;

  const [versionTick, setVersionTick] = useState<number>(0);
  const [selectedArea, setSelectedArea] = useState<AreaIaCientifica | 'all'>('all');
  const [selectedCategoria, setSelectedCategoria] = useState<CategoriaIaCientifica | 'all'>('all');
  const [activeTab, setActiveTab] = useState<'base' | 'resumen' | 'consola'>('base');
  const [regMode, setRegMode] = useState<RegistrationMode>('general');

  // Shared & mode-specific form fields
  const [formArea, setFormArea] = useState<AreaIaCientifica>('analisis_cientifico');
  const [formCategoria, setFormCategoria] = useState<CategoriaIaCientifica>('investigacion');
  const [formTema, setFormTema] = useState<string>('');
  const [formDescripcion, setFormDescripcion] = useState<string>('');
  const [formFuente, setFormFuente] = useState<string>('');
  const [formNivelEvidencia, setFormNivelEvidencia] = useState<string>('');

  // Contradiction-specific fields
  const [afirmacionA, setAfirmacionA] = useState<string>('');
  const [afirmacionB, setAfirmacionB] = useState<string>('');
  const [observacion, setObservacion] = useState<string>('');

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
      (r) => r.categoria === 'conocimiento_demostrado' || r.categoria === 'resultado_experimental'
    ).length;
    const pendientesCount = todos.filter(
      (r) => r.categoria === 'pendiente_de_validacion' || r.categoria === 'hipotesis'
    ).length;

    return {
      todos,
      registros,
      resumenPorArea,
      demostradosCount,
      pendientesCount,
      consolaTexto: `${engine.formatMostrarResumen()}\n\nBASE DE CONOCIMIENTO:${engine.formatMostrarTodo()}`,
      jsonTexto: engine.toJsonExport(),
    };
  }, [engine, selectedArea, selectedCategoria, versionTick]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    try {
      if (regMode === 'general') {
        engine.agregarConocimiento({
          area: formArea,
          tema: formTema,
          descripcion: formDescripcion,
          categoria: formCategoria,
          fuente: formFuente || undefined,
          nivel_evidencia: formNivelEvidencia || undefined,
        });
      } else if (regMode === 'hipotesis') {
        engine.registrarHipotesis(formTema, formDescripcion, formFuente || 'Pendiente');
      } else if (regMode === 'contradiccion') {
        engine.registrarContradiccion(formTema, afirmacionA, afirmacionB, observacion);
      } else {
        engine.registrarResultado(
          formTema,
          formDescripcion,
          formFuente || 'Experimento reproducible',
          formNivelEvidencia || 'Validacion experimental inicial'
        );
      }
      setFormTema('');
      setFormDescripcion('');
      setFormFuente('');
      setFormNivelEvidencia('');
      setAfirmacionA('');
      setAfirmacionB('');
      setObservacion('');
      setVersionTick((v) => v + 1);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Error al registrar informacion');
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
    await navigator.clipboard.writeText(generateModulo4IaCientificaScript());
    setCopiedPy(true);
    setTimeout(() => setCopiedPy(false), 2000);
  };

  const handleDownloadPython = () => {
    const code = generateModulo4IaCientificaScript();
    const blob = new Blob([code], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'modulo_4_inteligencia_artificial_cientifica.py';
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
    a.download = `ia_cientifica_v1_${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setExportedJson(true);
    setTimeout(() => setExportedJson(false), 2500);
  };

  return (
    <div
      id="ia-cientifica-visualizer-container"
      className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-slate-100 shadow-2xl space-y-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400">
            <BrainCircuit className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg md:text-xl font-bold tracking-tight text-indigo-300 flex flex-wrap items-center gap-2">
              <span>Módulo 4: Inteligencia Artificial Científica</span>
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-800">
                v1.0 • 8 Áreas • 6 Categorías
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Metodología científica computacional: análisis bibliográfico, formulación de hipótesis, detección de contradicciones, validación experimental y colaboración multi-modelo.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={handleResetSeed}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors cursor-pointer"
            title="Restaurar los 8 registros iniciales del módulo"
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
            {copiedPy ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-indigo-400" />}
            <span>{copiedPy ? '¡Copiado!' : 'Copiar Python'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPython}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>modulo_4.py</span>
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
          <span className="text-indigo-300 font-bold text-base">{snapshot.todos.length}</span>
          <span className="text-[10px] text-slate-400 block mt-0.5">Base Epistémica UUIDv4</span>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
          <span className="text-[10px] text-slate-400 block uppercase">Áreas Científicas</span>
          <span className="text-cyan-300 font-bold text-base">{AREAS_IA_CIENTIFICA.length}</span>
          <span className="text-[10px] text-slate-400 block mt-0.5">Incluye Multi-IA &amp; Datos</span>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
          <span className="text-[10px] text-slate-400 block uppercase">Validado / Experimental</span>
          <span className="text-emerald-300 font-bold text-base">{snapshot.demostradosCount}</span>
          <span className="text-[10px] text-slate-400 block mt-0.5">Evidencia contrastada</span>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
          <span className="text-[10px] text-slate-400 block uppercase">Hipótesis &amp; Pendientes</span>
          <span className="text-amber-300 font-bold text-base">{snapshot.pendientesCount}</span>
          <span className="text-[10px] text-slate-400 block mt-0.5">Requieren verificación</span>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: 4 Scientific Registration Methods */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-4 bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-3 text-xs font-mono"
        >
          <div className="border-b border-slate-800 pb-2 space-y-2">
            <span className="text-indigo-300 font-bold uppercase flex items-center gap-1.5">
              <PlusCircle className="w-4 h-4 text-indigo-400" />
              <span>Método de Registro Científico</span>
            </span>

            <div className="grid grid-cols-2 gap-1.5 text-[10px]">
              <button
                type="button"
                onClick={() => {
                  setRegMode('general');
                  setFormError(null);
                }}
                className={`px-2 py-1.5 rounded-lg border flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                  regMode === 'general'
                    ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/50 font-bold'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                }`}
              >
                <Database className="w-3 h-3" />
                <span>General</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setRegMode('hipotesis');
                  setFormError(null);
                }}
                className={`px-2 py-1.5 rounded-lg border flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                  regMode === 'hipotesis'
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 font-bold'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                }`}
              >
                <Lightbulb className="w-3 h-3" />
                <span>Hipótesis</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setRegMode('contradiccion');
                  setFormError(null);
                }}
                className={`px-2 py-1.5 rounded-lg border flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                  regMode === 'contradiccion'
                    ? 'bg-rose-500/20 text-rose-300 border-rose-500/50 font-bold'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                }`}
              >
                <AlertTriangle className="w-3 h-3" />
                <span>Contradicción</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setRegMode('resultado');
                  setFormError(null);
                }}
                className={`px-2 py-1.5 rounded-lg border flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                  regMode === 'resultado'
                    ? 'bg-purple-500/20 text-purple-300 border-purple-500/50 font-bold'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                }`}
              >
                <FlaskConical className="w-3 h-3" />
                <span>Resultado Exp.</span>
              </button>
            </div>
          </div>

          {regMode === 'general' && (
            <>
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Área:</label>
                <select
                  value={formArea}
                  onChange={(e) => setFormArea(e.target.value as AreaIaCientifica)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  {AREAS_IA_CIENTIFICA.map((area) => (
                    <option key={area} value={area}>
                      {AREA_LABELS_IA_CIENTIFICA[area]} ({area})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Categoría:</label>
                <select
                  value={formCategoria}
                  onChange={(e) => setFormCategoria(e.target.value as CategoriaIaCientifica)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  {CATEGORIAS_IA_CIENTIFICA.map((cat) => (
                    <option key={cat} value={cat}>
                      {CATEGORIA_LABELS_IA_CIENTIFICA[cat]} ({cat})
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}

          <div>
            <label className="text-[10px] text-slate-400 block mb-1">Tema:</label>
            <input
              type="text"
              value={formTema}
              onChange={(e) => setFormTema(e.target.value)}
              placeholder={
                regMode === 'hipotesis'
                  ? 'Ej: Correlación espectral MZI-mitocondrial'
                  : regMode === 'contradiccion'
                  ? 'Ej: Discrepancia entre estudios A y B'
                  : regMode === 'resultado'
                  ? 'Ej: Ensayo de reproducibilidad cruce-40x40'
                  : 'Ej: Síntesis bibliográfica automatizada'
              }
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            />
          </div>

          {regMode === 'contradiccion' ? (
            <>
              <div>
                <label className="text-[10px] text-rose-300 block mb-1">Afirmación A:</label>
                <input
                  type="text"
                  value={afirmacionA}
                  onChange={(e) => setAfirmacionA(e.target.value)}
                  placeholder="Proposición o resultado del modelo A..."
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-rose-500"
                />
              </div>
              <div>
                <label className="text-[10px] text-rose-300 block mb-1">Afirmación B:</label>
                <input
                  type="text"
                  value={afirmacionB}
                  onChange={(e) => setAfirmacionB(e.target.value)}
                  placeholder="Proposición incompatible del modelo B..."
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-rose-500"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Observación comparativa:</label>
                <textarea
                  rows={2}
                  value={observacion}
                  onChange={(e) => setObservacion(e.target.value)}
                  placeholder="Motivo de la incompatibilidad o condiciones experimentales..."
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-rose-500"
                />
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">
                  {regMode === 'hipotesis' ? 'Hipótesis verificable:' : 'Descripción:'}
                </label>
                <textarea
                  rows={3}
                  value={formDescripcion}
                  onChange={(e) => setFormDescripcion(e.target.value)}
                  placeholder={
                    regMode === 'hipotesis'
                      ? 'Enunciado falsable de la hipótesis...'
                      : 'Descripción técnica o resultado experimental...'
                  }
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">
                    {regMode === 'hipotesis' ? 'Evidencia inicial:' : 'Fuente:'}
                  </label>
                  <input
                    type="text"
                    value={formFuente}
                    onChange={(e) => setFormFuente(e.target.value)}
                    placeholder={regMode === 'hipotesis' ? 'Pendiente' : 'Pendiente de documentar'}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                {regMode !== 'hipotesis' && (
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">Nivel de Evidencia:</label>
                    <input
                      type="text"
                      value={formNivelEvidencia}
                      onChange={(e) => setFormNivelEvidencia(e.target.value)}
                      placeholder="No evaluado"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                )}
              </div>
            </>
          )}

          {formError && (
            <div className="p-2 rounded-lg bg-rose-950/60 border border-rose-500/40 text-rose-300 text-[11px]">
              ValueError: {formError}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-2 rounded-lg bg-indigo-500 hover:bg-indigo-400 text-slate-950 font-bold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>
              {regMode === 'hipotesis'
                ? 'Ejecutar registrar_hipotesis()'
                : regMode === 'contradiccion'
                ? 'Ejecutar registrar_contradiccion()'
                : regMode === 'resultado'
                ? 'Ejecutar registrar_resultado()'
                : 'Ejecutar agregar_conocimiento()'}
            </span>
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
                    ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/50 font-bold'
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
                    <Filter className="w-3 h-3 text-indigo-400" />
                    Área:
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedArea('all')}
                    className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${
                      selectedArea === 'all'
                        ? 'bg-indigo-500/25 text-indigo-300 border border-indigo-500/50 font-bold'
                        : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
                    }`}
                  >
                    Todas ({snapshot.todos.length})
                  </button>
                  {AREAS_IA_CIENTIFICA.map((area) => (
                    <button
                      key={area}
                      type="button"
                      onClick={() => setSelectedArea(area)}
                      className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${
                        selectedArea === area
                          ? 'bg-indigo-500/25 text-indigo-300 border border-indigo-500/50 font-bold'
                          : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
                      }`}
                    >
                      {AREA_LABELS_IA_CIENTIFICA[area]} ({snapshot.resumenPorArea[area]})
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
                  {CATEGORIAS_IA_CIENTIFICA.map((cat) => (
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
                      {CATEGORIA_LABELS_IA_CIENTIFICA[cat]}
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
                      className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 hover:border-indigo-500/40 transition-colors space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <BrainCircuit className="w-4 h-4 text-indigo-400 shrink-0" />
                          <h3 className="text-sm font-bold text-slate-100">{reg.tema}</h3>
                        </div>
                        <div className="flex items-center gap-1.5 flex-wrap text-[10px] font-mono">
                          <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                            {AREA_LABELS_IA_CIENTIFICA[reg.area]}
                          </span>
                          <span className={`px-2 py-0.5 rounded border ${CATEGORY_BADGE_STYLES[reg.categoria]}`}>
                            {CATEGORIA_LABELS_IA_CIENTIFICA[reg.categoria]}
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">
                        {reg.descripcion}
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-800/80 text-[10px] font-mono text-slate-400">
                        <span>
                          Fuente: <strong className="text-slate-300">{reg.fuente}</strong> • Evidencia:{' '}
                          <strong className="text-indigo-300">{reg.nivel_evidencia}</strong>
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
                Distribución cuantitativa de registros por área de investigación científica (`mostrar_resumen()`):
              </div>
              <div className="space-y-2.5">
                {AREAS_IA_CIENTIFICA.map((area) => {
                  const count = snapshot.resumenPorArea[area];
                  const pct = snapshot.todos.length > 0 ? (count / snapshot.todos.length) * 100 : 0;
                  return (
                    <div key={area} className="space-y-1 text-xs font-mono">
                      <div className="flex justify-between">
                        <span className="text-slate-200">
                          {AREA_LABELS_IA_CIENTIFICA[area]}{' '}
                          <span className="text-slate-500">({area})</span>
                        </span>
                        <span className="text-indigo-300 font-bold">
                          {count} ({pct.toFixed(1)}%)
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-900 border border-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all duration-300"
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
