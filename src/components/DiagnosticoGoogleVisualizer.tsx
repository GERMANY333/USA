import React, { useCallback, useEffect, useState } from 'react';
import { generateDiagnosticoGooglePhotonicScript } from '../engine/pythonScriptGenerator';
import {
  CloudCog,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Download,
  Copy,
  Check,
  FileJson,
  Eye,
  Terminal,
  Server,
} from 'lucide-react';

interface PythonLibCheck {
  libreria: string;
  disponible: boolean;
  estado: string;
}

interface WebRuntimeCheck {
  paquete: string;
  disponible: boolean;
  version: string | null;
  estado: string;
}

interface GoogleEnvDiagnosticResponse {
  timestamp: string;
  pythonVersion: string;
  pythonStdout: string;
  pythonResults: PythonLibCheck[];
  webRuntimeChecks: WebRuntimeCheck[];
}

interface DiagnosticoGoogleVisualizerProps {
  onOpenPythonModal?: () => void;
}

export const DiagnosticoGoogleVisualizer: React.FC<DiagnosticoGoogleVisualizerProps> = ({
  onOpenPythonModal,
}) => {
  const [data, setData] = useState<GoogleEnvDiagnosticResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedPy, setCopiedPy] = useState<boolean>(false);
  const [exportedJson, setExportedJson] = useState<boolean>(false);

  const runDiagnostic = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/diagnostics/google-env');
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const json: GoogleEnvDiagnosticResponse = await response.json();
      setData(json);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo consultar el diagnóstico del entorno'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void runDiagnostic();
  }, [runDiagnostic]);

  const handleCopyPython = async () => {
    await navigator.clipboard.writeText(generateDiagnosticoGooglePhotonicScript());
    setCopiedPy(true);
    setTimeout(() => setCopiedPy(false), 2000);
  };

  const handleDownloadPython = () => {
    const code = generateDiagnosticoGooglePhotonicScript();
    const blob = new Blob([code], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'diagnostico_entorno_google_photonic.py';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportJson = () => {
    if (!data) return;
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `diagnostico_entorno_google_${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setExportedJson(true);
    setTimeout(() => setExportedJson(false), 2500);
  };

  const pythonDisponibles =
    data?.pythonResults.filter((r) => r.disponible).length ?? 0;
  const webDisponibles =
    data?.webRuntimeChecks.filter((r) => r.disponible).length ?? 0;

  return (
    <div
      id="diagnostico-google-visualizer-container"
      className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-slate-100 shadow-2xl space-y-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-400">
            <CloudCog className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg md:text-xl font-bold tracking-tight text-blue-300 flex flex-wrap items-center gap-2">
              <span>Diagnóstico del Entorno Google Photonic 40x40</span>
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-blue-950 text-blue-300 border border-blue-800">
                importlib.util.find_spec • Runtime Real
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Verificación en vivo de librerías Python (`google.cloud.aiplatform`, `google.cloud.bigquery`, `firebase_admin`, `google.genai`) y SDKs activos del entorno Web/Node.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => void runDiagnostic()}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-blue-500 hover:bg-blue-400 text-slate-950 font-bold transition-colors cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? 'Analizando...' : 'Ejecutar Diagnóstico'}</span>
          </button>

          <button
            type="button"
            onClick={handleExportJson}
            disabled={!data}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono border transition-colors cursor-pointer disabled:opacity-50 ${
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
            {copiedPy ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-blue-400" />}
            <span>{copiedPy ? '¡Copiado!' : 'Copiar Python'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPython}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-blue-500/10 hover:bg-blue-500/20 text-blue-300 border border-blue-500/30 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>diagnostico_google.py</span>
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
          <span className="text-[10px] text-slate-400 block uppercase">Python Runtime</span>
          <span className="text-blue-300 font-bold text-base">
            {data?.pythonVersion ?? '...'}
          </span>
          <span className="text-[10px] text-slate-400 block mt-0.5">importlib.util.find_spec</span>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
          <span className="text-[10px] text-slate-400 block uppercase">Librerías Python Google</span>
          <span className="text-amber-300 font-bold text-base">
            {pythonDisponibles} / {data?.pythonResults.length ?? 4}
          </span>
          <span className="text-[10px] text-slate-400 block mt-0.5">Detectadas en contenedor</span>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
          <span className="text-[10px] text-slate-400 block uppercase">SDKs Node / Web Google</span>
          <span className="text-emerald-300 font-bold text-base">
            {webDisponibles} / {data?.webRuntimeChecks.length ?? 4}
          </span>
          <span className="text-[10px] text-slate-400 block mt-0.5">@google/genai &amp; Firebase</span>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
          <span className="text-[10px] text-slate-400 block uppercase">Última Verificación</span>
          <span className="text-slate-200 font-bold text-xs block mt-1">
            {data?.timestamp ? data.timestamp.slice(0, 19).replace('T', ' ') : 'Pendiente'}
          </span>
          <span className="text-[10px] text-slate-400 block mt-0.5">UTC ISO-8601</span>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-300 text-xs font-mono">
          Error ejecutando el diagnóstico: {error}
        </div>
      )}

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Python Libraries Results */}
        <div className="lg:col-span-6 bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-3 text-xs font-mono">
          <div className="text-blue-300 font-bold uppercase flex items-center gap-1.5 border-b border-slate-800 pb-2">
            <Terminal className="w-4 h-4 text-blue-400" />
            <span>Sonda Python (`importlib.util.find_spec`)</span>
          </div>

          <div className="space-y-2">
            {(data?.pythonResults ?? []).map((item) => (
              <div
                key={item.libreria}
                className={`flex items-center justify-between px-3 py-2.5 rounded-lg border ${
                  item.disponible
                    ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                    : 'bg-slate-900/70 border-slate-800 text-slate-300'
                }`}
              >
                <span className="font-bold">{item.libreria}</span>
                <span className="flex items-center gap-1.5 text-[11px]">
                  {item.disponible ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-400" />
                  )}
                  <span className={item.disponible ? 'text-emerald-300 font-bold' : 'text-rose-300'}>
                    {item.estado}
                  </span>
                </span>
              </div>
            ))}
          </div>

          {data?.pythonStdout && (
            <pre className="bg-slate-900 border border-slate-800 rounded-xl p-3 text-[11px] text-emerald-300 whitespace-pre-wrap leading-relaxed">
              {data.pythonStdout}
            </pre>
          )}
        </div>

        {/* Node / Web Runtime Checks */}
        <div className="lg:col-span-6 bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-3 text-xs font-mono">
          <div className="text-emerald-300 font-bold uppercase flex items-center gap-1.5 border-b border-slate-800 pb-2">
            <Server className="w-4 h-4 text-emerald-400" />
            <span>Entorno Web / Node.js Activo</span>
          </div>

          <div className="space-y-2">
            {(data?.webRuntimeChecks ?? []).map((chk) => (
              <div
                key={chk.paquete}
                className={`flex items-center justify-between px-3 py-2.5 rounded-lg border ${
                  chk.disponible
                    ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
                    : 'bg-slate-900/70 border-slate-800 text-slate-300'
                }`}
              >
                <div>
                  <div className="font-bold">{chk.paquete}</div>
                  {chk.version && (
                    <div className="text-[10px] text-slate-400">Versión / Estado: {chk.version}</div>
                  )}
                </div>
                <span className="flex items-center gap-1.5 text-[11px]">
                  {chk.disponible ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-400" />
                  )}
                  <span className={chk.disponible ? 'text-emerald-300 font-bold' : 'text-rose-300'}>
                    {chk.estado}
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
