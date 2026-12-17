import React, { useMemo, useRef, useState } from 'react';
import {
  PhotonicMedicalCore,
  InteraccionMedicaGemini,
} from '../engine/photonicMedicalCoreEngine';
import { globalCentralMedica } from '../engine/centralMedicaEngine';
import { generatePhotonicMedicalCoreScript } from '../engine/pythonScriptGenerator';
import {
  Sparkles,
  Send,
  History,
  Database,
  Download,
  Copy,
  Check,
  FileJson,
  Eye,
  Loader2,
  ShieldCheck,
  Layers,
} from 'lucide-react';

interface PhotonicMedicalCoreVisualizerProps {
  onOpenPythonModal?: () => void;
}

const SAMPLE_MEDICAL_QUERIES = [
  '¿Qué relación existe entre estrés oxidativo mitocondrial y envejecimiento saludable?',
  '¿Cómo se complementan la biofotónica y los láseres médicos con la medicina regenerativa?',
  '¿Qué papel cumple la farmacogenómica y la predicción de riesgos en medicina personalizada?',
  '¿Cómo detecta contradicciones científicas y valida hipótesis la inteligencia artificial científica?',
];

export const PhotonicMedicalCoreVisualizer: React.FC<PhotonicMedicalCoreVisualizerProps> = ({
  onOpenPythonModal,
}) => {
  const coreRef = useRef<PhotonicMedicalCore | null>(null);
  if (!coreRef.current) {
    coreRef.current = new PhotonicMedicalCore(globalCentralMedica);
  }
  const core = coreRef.current;

  const [consulta, setConsulta] = useState<string>(SAMPLE_MEDICAL_QUERIES[0]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [activeInteraccion, setActiveInteraccion] = useState<InteraccionMedicaGemini | null>(null);
  const [historialTick, setHistorialTick] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<'respuesta' | 'contexto' | 'historial'>('respuesta');
  const [copiedPy, setCopiedPy] = useState<boolean>(false);
  const [exportedJson, setExportedJson] = useState<boolean>(false);

  const modulosConectados = useMemo(() => core.listarModulos(), [core]);

  const contextoPreview = useMemo(
    () => core.prepararContexto(consulta),
    [core, consulta]
  );

  const totalRegistrosContexto = useMemo(
    () =>
      Object.values(contextoPreview.modulos_medicos).reduce<number>(
        (acc, list) => acc + (Array.isArray(list) ? list.length : 0),
        0
      ),
    [contextoPreview]
  );

  const historialActual = useMemo(() => {
    void historialTick;
    return [...core.historial];
  }, [core, historialTick]);

  const handleConsultar = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const { interaccion } = await core.consultarGemini(consulta);
      setActiveInteraccion(interaccion);
      setHistorialTick((v) => v + 1);
      setActiveTab('respuesta');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Error al ejecutar consultar_gemini()'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopyPython = async () => {
    await navigator.clipboard.writeText(generatePhotonicMedicalCoreScript());
    setCopiedPy(true);
    setTimeout(() => setCopiedPy(false), 2000);
  };

  const handleDownloadPython = () => {
    const code = generatePhotonicMedicalCoreScript();
    const blob = new Blob([code], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'photonic_medical_core.py';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportJson = () => {
    const blob = new Blob([core.toJsonExport()], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `photonic_medical_core_${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setExportedJson(true);
    setTimeout(() => setExportedJson(false), 2500);
  };

  return (
    <div
      id="photonic-medical-core-visualizer-container"
      className="bg-slate-900 border border-purple-800/60 rounded-2xl p-6 text-slate-100 shadow-2xl space-y-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-400">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg md:text-xl font-bold tracking-tight text-purple-300 flex flex-wrap items-center gap-2">
              <span>Integración Médica con Gemini — PhotonicMedicalCore</span>
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-purple-950 text-purple-300 border border-purple-800">
                Medical Core 1.0 • 5 Módulos • gemini-4-hydrogen
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Orquesta los 5 módulos médicos (`preparar_contexto`), reutiliza el cliente Gemini del servidor (`/api/medical/consultar-gemini`) y distingue evidencia científica, hipótesis e información no confirmada.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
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
            {copiedPy ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-purple-400" />}
            <span>{copiedPy ? '¡Copiado!' : 'Copiar Python'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPython}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 border border-purple-500/30 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>photonic_medical_core.py</span>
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
          <span className="text-[10px] text-slate-400 block uppercase">Módulos Conectados</span>
          <span className="text-purple-300 font-bold text-base">{modulosConectados.length}</span>
          <span className="text-[10px] text-slate-400 block mt-0.5">listar_modulos()</span>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
          <span className="text-[10px] text-slate-400 block uppercase">Contexto Recopilado</span>
          <span className="text-cyan-300 font-bold text-base">{totalRegistrosContexto} reg.</span>
          <span className="text-[10px] text-slate-400 block mt-0.5">
            En {Object.keys(contextoPreview.modulos_medicos).length} módulo(s)
          </span>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
          <span className="text-[10px] text-slate-400 block uppercase">Interacciones</span>
          <span className="text-emerald-300 font-bold text-base">{historialActual.length}</span>
          <span className="text-[10px] text-slate-400 block mt-0.5">self.historial</span>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
          <span className="text-[10px] text-slate-400 block uppercase">Motor IA Principal</span>
          <span className="text-amber-300 font-bold text-sm block mt-0.5">gemini-4-hydrogen</span>
          <span className="text-[10px] text-slate-400 block mt-0.5">Reutiliza cliente servidor</span>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Query Form */}
        <form
          onSubmit={handleConsultar}
          className="lg:col-span-5 bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-3 text-xs font-mono"
        >
          <div className="text-purple-300 font-bold uppercase flex items-center gap-1.5 border-b border-slate-800 pb-2">
            <ShieldCheck className="w-4 h-4 text-purple-400" />
            <span>Consulta Epistemológica (`consultar_gemini`)</span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {SAMPLE_MEDICAL_QUERIES.map((q, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setConsulta(q)}
                className={`text-left text-[10px] px-2 py-1 rounded border transition-colors cursor-pointer ${
                  consulta === q
                    ? 'bg-purple-500/20 text-purple-200 border-purple-500/50'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                }`}
              >
                Ejemplo {idx + 1}
              </button>
            ))}
          </div>

          <div>
            <label className="text-[10px] text-slate-400 block mb-1">
              Consulta científica o biomédica:
            </label>
            <textarea
              rows={4}
              value={consulta}
              onChange={(e) => setConsulta(e.target.value)}
              placeholder="Escribe tu consulta para cruzar los 5 módulos médicos con Gemini..."
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-purple-500"
            />
          </div>

          <div className="p-2.5 rounded-lg bg-slate-900/70 border border-slate-800 text-[10px] text-slate-400 space-y-1">
            <div className="text-slate-300 font-bold flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-cyan-400" />
              <span>Módulos incluidos en `contexto`:</span>
            </div>
            <div className="flex flex-wrap gap-1">
              {modulosConectados.map((m) => {
                const count = contextoPreview.modulos_medicos[m]?.length ?? 0;
                return (
                  <span
                    key={m}
                    className={`px-1.5 py-0.5 rounded border ${
                      count > 0
                        ? 'bg-cyan-950/60 text-cyan-300 border-cyan-500/40'
                        : 'bg-slate-950 text-slate-500 border-slate-800'
                    }`}
                  >
                    {m}: {count}
                  </span>
                );
              })}
            </div>
          </div>

          {error && (
            <div className="p-2.5 rounded-lg bg-rose-950/60 border border-rose-500/40 text-rose-300 text-[11px]">
              Error: {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !consulta.trim()}
            className="w-full py-2.5 rounded-lg bg-purple-500 hover:bg-purple-400 text-slate-950 font-bold text-xs transition-colors cursor-pointer disabled:opacity-60 flex items-center justify-center gap-1.5"
          >
            {loading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Consultando Gemini con contexto médico...</span>
              </>
            ) : (
              <>
                <Send className="w-3.5 h-3.5" />
                <span>Ejecutar consultar_gemini(consulta)</span>
              </>
            )}
          </button>
        </form>

        {/* Right Column: Response, Context Preview, History */}
        <div className="lg:col-span-7 bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-4 flex flex-col">
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-3">
            <button
              type="button"
              onClick={() => setActiveTab('respuesta')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono cursor-pointer transition-colors ${
                activeTab === 'respuesta'
                  ? 'bg-purple-500/20 text-purple-300 border border-purple-500/50 font-bold'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Respuesta Gemini</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('contexto')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono cursor-pointer transition-colors ${
                activeTab === 'contexto'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 font-bold'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span>preparar_contexto() ({totalRegistrosContexto})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('historial')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono cursor-pointer transition-colors ${
                activeTab === 'historial'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50 font-bold'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>Historial ({historialActual.length})</span>
            </button>
          </div>

          {activeTab === 'respuesta' && (
            <div className="flex-1 min-h-[280px] max-h-[420px] overflow-y-auto pr-1">
              {activeInteraccion ? (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-slate-400 bg-slate-900/80 border border-slate-800 rounded-lg px-3 py-1.5">
                    <span>
                      Modelo: <strong className="text-purple-300">{activeInteraccion.modelo}</strong> • Contexto:{' '}
                      <strong className="text-cyan-300">{activeInteraccion.totalRegistrosContexto} registros</strong>
                    </span>
                    <span>{activeInteraccion.fecha}</span>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 text-xs text-slate-200 leading-relaxed whitespace-pre-wrap">
                    {activeInteraccion.respuesta}
                  </div>
                </div>
              ) : (
                <div className="p-8 rounded-xl bg-slate-900/50 border border-slate-800 text-center text-xs font-mono text-slate-400 space-y-2">
                  <Sparkles className="w-6 h-6 text-purple-400 mx-auto" />
                  <p>
                    Pulsa <strong>Ejecutar consultar_gemini(consulta)</strong> para analizar la consulta usando el contexto compilado de los 5 módulos médicos.
                  </p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'contexto' && (
            <pre className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-[11px] font-mono text-cyan-300 max-h-[420px] overflow-y-auto leading-relaxed whitespace-pre-wrap">
              {JSON.stringify(contextoPreview, null, 2)}
            </pre>
          )}

          {activeTab === 'historial' && (
            <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
              {historialActual.length === 0 ? (
                <div className="p-6 rounded-xl bg-slate-900/50 border border-slate-800 text-center text-xs font-mono text-slate-400">
                  Aún no hay interacciones registradas en `self.historial`.
                </div>
              ) : (
                historialActual.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-slate-400">
                      <span className="text-purple-300 font-bold">{item.modelo}</span>
                      <span>{item.fecha}</span>
                    </div>
                    <div className="text-xs font-bold text-slate-100">{item.consulta}</div>
                    <div className="text-xs text-slate-300 whitespace-pre-wrap leading-relaxed line-clamp-6">
                      {item.respuesta}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
