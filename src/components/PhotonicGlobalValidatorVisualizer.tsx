import React, { useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_EXPECTED_COMPONENTS,
  GlobalValidationReport,
  PhotonicGlobalValidator,
  REQUIRED_SCALES,
  globalPhotonicValidator,
} from '../engine/photonicGlobalValidatorEngine';
import { centralIntegrationEngine } from '../engine/photonicCentralIntegrationEngine';
import { globalPhotonicMultiscale } from '../engine/multiscaleGraphEngine';
import { motorCentralPhotonic } from '../engine/photonicEngine';
import { generatePhotonicGlobalValidatorScript } from '../engine/pythonScriptGenerator';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileJson,
  Layers,
  RefreshCw,
  Send,
  ShieldCheck,
  XCircle,
} from 'lucide-react';

interface PhotonicGlobalValidatorVisualizerProps {
  onOpenPythonModal?: () => void;
}

interface ScaleCheckDetails {
  detected_scales?: string[];
  missing_scales?: string[];
  required_scales?: string[];
}

interface OperationAuditItem {
  operation_count: number;
  invalid_operations: string[];
  valid: boolean;
}

export const PhotonicGlobalValidatorVisualizer: React.FC<
  PhotonicGlobalValidatorVisualizerProps
> = ({ onOpenPythonModal }) => {
  const [report, setReport] = useState<GlobalValidationReport>(() =>
    globalPhotonicValidator.run_all()
  );
  const [activeTab, setActiveTab] = useState<
    'checks' | 'escalas_operaciones' | 'informe_json'
  >('checks');
  const [customExpectedInput, setCustomExpectedInput] = useState<string>(
    DEFAULT_EXPECTED_COMPONENTS.join(', ')
  );
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(
    null
  );
  const [copiedJson, setCopiedJson] = useState<boolean>(false);

  // Re-validate passively on mount / subscription changes without mutating any engine state
  useEffect(() => {
    const refresh = () => {
      setReport(globalPhotonicValidator.run_all());
    };
    const unsubCentral = centralIntegrationEngine.subscribe(refresh);
    const unsubGraph = globalPhotonicMultiscale.engine.subscribe(refresh);
    return () => {
      unsubCentral();
      unsubGraph();
    };
  }, []);

  const reportJson = useMemo(() => JSON.stringify(report, null, 4), [report]);

  const multiscaleCheck = useMemo(
    () => report.checks.find((c) => c.name === 'multiscale'),
    [report]
  );

  const operationsCheck = useMemo(
    () => report.checks.find((c) => c.name === 'component_operations'),
    [report]
  );

  const scaleDetails = (multiscaleCheck?.details ?? {}) as ScaleCheckDetails;
  const detectedScales = scaleDetails.detected_scales ?? [];

  const operationEntries = useMemo(() => {
    const raw = (operationsCheck?.details ?? {}) as Record<
      string,
      OperationAuditItem
    >;
    return Object.entries(raw);
  }, [operationsCheck]);

  const handleRunValidation = () => {
    const parsedExpected = customExpectedInput
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    const nextReport =
      parsedExpected.length > 0 &&
      parsedExpected.join(',') !== DEFAULT_EXPECTED_COMPONENTS.join(',')
        ? new PhotonicGlobalValidator(
            centralIntegrationEngine,
            globalPhotonicMultiscale.engine,
            parsedExpected
          ).run_all()
        : globalPhotonicValidator.run_all();

    setReport(nextReport);
    setFeedback({
      ok: nextReport.status === 'PASSED' && nextReport.read_only_verified,
      text: `Validación global ejecutada en modo solo lectura: ${nextReport.status} (${nextReport.passed}/${nextReport.total_checks} checks superados · datos originales intactos: ${nextReport.read_only_verified ? 'SÍ' : 'NO'}).`,
    });
  };

  const handleResetExpected = () => {
    setCustomExpectedInput(DEFAULT_EXPECTED_COMPONENTS.join(', '));
    const nextReport = globalPhotonicValidator.run_all();
    setReport(nextReport);
    setFeedback({
      ok: nextReport.status === 'PASSED',
      text: `Lista de componentes restaurada y validada: ${nextReport.passed}/${nextReport.total_checks} checks.`,
    });
  };

  const handlePublishToDspBus = () => {
    const fresh = globalPhotonicValidator.run_all();
    setReport(fresh);
    motorCentralPhotonic.receive_event('GLOBAL_VALIDATION', {
      project: fresh.project,
      module: fresh.module,
      status: fresh.status,
      passed: fresh.passed,
      failed: fresh.failed,
      total_checks: fresh.total_checks,
      read_only_verified: fresh.read_only_verified,
      validation_time: fresh.validation_time,
    });
    setFeedback({
      ok: true,
      text: `Informe de validación global (${fresh.status}, ${fresh.passed}/${fresh.total_checks}) publicado en el Bus DSP ('GLOBAL_VALIDATION').`,
    });
  };

  const handleDownloadPy = () => {
    const code = generatePhotonicGlobalValidatorScript();
    const blob = new Blob([code], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'photonic_global_validator.py';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopyJson = () => {
    navigator.clipboard.writeText(reportJson);
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 2000);
  };

  const handleDownloadJson = () => {
    const blob = new Blob([reportJson], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'photonic_global_validation.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <section
      id="photonic-global-validator-visualizer"
      className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-slate-100 space-y-5"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-emerald-400 shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg md:text-xl font-bold tracking-tight text-slate-100">
              Módulo 6: Validación Global del Ecosistema (PhotonicGlobalValidator)
            </h2>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mt-1 font-mono tabular-nums">
              <span>Auditoría de Solo Lectura</span>
              <span aria-hidden="true">·</span>
              <span>5 Escalas Multiescala</span>
              <span aria-hidden="true">·</span>
              <span>Integridad de Grafo, Energía e Historial</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRunValidation}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 border border-emerald-500/40 cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />
            <span>Ejecutar Validación Global</span>
          </button>
          <button
            type="button"
            onClick={handlePublishToDspBus}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-200 border border-cyan-500/40 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Send className="w-3.5 h-3.5 text-cyan-400" />
            <span>Publicar en Bus DSP</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadPy}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-700 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>Descargar .py</span>
          </button>
          {onOpenPythonModal && (
            <button
              type="button"
              onClick={onOpenPythonModal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-950 hover:bg-slate-800 text-cyan-300 border border-slate-700 cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Ver Compendio Python</span>
            </button>
          )}
        </div>
      </div>

      {/* 4-Column Telemetry Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 font-mono tabular-nums">
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">
            Estado Global
          </div>
          <div
            className={`text-lg font-bold mt-1 flex items-center gap-1.5 ${
              report.status === 'PASSED' ? 'text-emerald-300' : 'text-amber-300'
            }`}
          >
            {report.status === 'PASSED' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <XCircle className="w-4 h-4 text-amber-400 shrink-0" />
            )}
            <span>{report.status}</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5 truncate">
            {report.validation_time}
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">
            Comprobaciones Superadas
          </div>
          <div className="text-2xl font-bold text-cyan-300 mt-1">
            {report.passed}
            <span className="text-sm text-slate-400 ml-1">
              / {report.total_checks}
            </span>
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            {report.failed} fallidas · Módulo {report.module}
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">
            Escalas Representadas
          </div>
          <div className="text-2xl font-bold text-slate-100 mt-1">
            {detectedScales.length}
            <span className="text-sm text-slate-400 ml-1">
              / {REQUIRED_SCALES.length}
            </span>
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5 truncate">
            {detectedScales.join(' · ') || 'Sin escalas'}
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">
            Integridad Read-Only
          </div>
          <div
            className={`text-lg font-bold mt-1 ${
              report.read_only_verified ? 'text-emerald-300' : 'text-rose-300'
            }`}
          >
            {report.read_only_verified ? 'DATOS INTACTOS' : 'MUTACIÓN DETECTADA'}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            Sin mutación ni duplicación de motores
          </div>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`rounded-xl px-4 py-2.5 text-xs font-mono border flex items-center justify-between gap-3 ${
            feedback.ok
              ? 'bg-emerald-950/30 border-emerald-700/50 text-emerald-200'
              : 'bg-amber-950/30 border-amber-700/50 text-amber-200'
          }`}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-slate-400 hover:text-slate-200 cursor-pointer shrink-0"
          >
            Cerrar
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-950 border border-slate-800 rounded-lg w-fit font-mono text-xs">
        <button
          type="button"
          onClick={() => setActiveTab('checks')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'checks'
              ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/40 font-semibold'
              : 'text-slate-400 hover:text-slate-200 border border-transparent'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Checks Globales ({report.total_checks})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('escalas_operaciones')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'escalas_operaciones'
              ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/40 font-semibold'
              : 'text-slate-400 hover:text-slate-200 border border-transparent'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Escalas y Operaciones</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('informe_json')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'informe_json'
              ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/40 font-semibold'
              : 'text-slate-400 hover:text-slate-200 border border-transparent'
          }`}
        >
          <FileJson className="w-3.5 h-3.5" />
          <span>Informe JSON</span>
        </button>
      </div>

      {/* Tab 1: Global Validation Checks */}
      {activeTab === 'checks' && (
        <div className="space-y-4">
          {/* Expected components selector */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="expected-components-input"
                className="text-xs font-mono uppercase tracking-wider text-slate-400"
              >
                Componentes esperados en PhotonicCentralEngine (separados por coma)
              </label>
              <button
                type="button"
                onClick={handleResetExpected}
                className="text-xs font-mono text-cyan-400 hover:text-cyan-300 cursor-pointer whitespace-nowrap shrink-0"
              >
                Restaurar por defecto
              </button>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                id="expected-components-input"
                type="text"
                value={customExpectedInput}
                onChange={(e) => setCustomExpectedInput(e.target.value)}
                className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-500"
              />
              <button
                type="button"
                onClick={handleRunValidation}
                className="px-4 py-2 rounded-lg text-xs font-mono bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-200 border border-cyan-500/40 cursor-pointer whitespace-nowrap shrink-0"
              >
                Validar Lista
              </button>
            </div>
          </div>

          {/* 6 Validation Check Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {report.checks.map((check) => (
              <div
                key={check.name}
                className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="text-sm font-mono font-semibold text-slate-100">
                    {check.name}
                  </div>
                  <span
                    className={`text-xs font-mono font-bold flex items-center gap-1 ${
                      check.success ? 'text-emerald-300' : 'text-rose-300'
                    }`}
                  >
                    {check.success ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span>SUCCESS</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3.5 h-3.5 text-rose-400" />
                        <span>FAIL</span>
                      </>
                    )}
                  </span>
                </div>

                <p className="text-xs text-slate-300">{check.message}</p>

                <pre className="bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-[11px] font-mono text-slate-300 overflow-x-auto max-h-40 tabular-nums">
                  {JSON.stringify(check.details, null, 2)}
                </pre>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: 5 Scales Matrix + Component Operations Audit */}
      {activeTab === 'escalas_operaciones' && (
        <div className="space-y-4">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
              Cobertura de las 5 Escalas del Ecosistema
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 font-mono tabular-nums">
              {REQUIRED_SCALES.map((scale) => {
                const present = detectedScales.includes(scale);
                return (
                  <div
                    key={scale}
                    className={`rounded-lg border p-3 space-y-1 ${
                      present
                        ? 'bg-emerald-950/20 border-emerald-700/50'
                        : 'bg-rose-950/20 border-rose-700/50'
                    }`}
                  >
                    <div className="text-xs font-bold text-slate-100">
                      {scale}
                    </div>
                    <div
                      className={`text-[11px] font-semibold ${
                        present ? 'text-emerald-300' : 'text-rose-300'
                      }`}
                    >
                      {present ? 'REPRESENTADA' : 'FALTANTE'}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
              Auditoría de Operaciones por Módulo Registrado ({operationEntries.length})
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono tabular-nums">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-2 pr-4">Componente</th>
                    <th className="py-2 pr-4">Operaciones</th>
                    <th className="py-2 pr-4">Inválidas</th>
                    <th className="py-2">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {operationEntries.map(([compName, info]) => (
                    <tr key={compName}>
                      <td className="py-2 pr-4 text-slate-200 font-semibold">
                        {compName}
                      </td>
                      <td className="py-2 pr-4 text-cyan-300">
                        {info.operation_count}
                      </td>
                      <td className="py-2 pr-4 text-slate-400">
                        {info.invalid_operations.length > 0
                          ? info.invalid_operations.join(', ')
                          : 'Ninguna'}
                      </td>
                      <td
                        className={`py-2 font-semibold ${
                          info.valid ? 'text-emerald-300' : 'text-rose-300'
                        }`}
                      >
                        {info.valid ? 'VÁLIDO' : 'INVÁLIDO'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: JSON Report */}
      {activeTab === 'informe_json' && (
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-mono text-slate-400">
              Informe generado mediante globalPhotonicValidator.export_json()
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyJson}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 cursor-pointer whitespace-nowrap shrink-0"
              >
                {copiedJson ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-cyan-400" />
                )}
                <span>{copiedJson ? 'Copiado' : 'Copiar JSON'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadJson}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-200 border border-cyan-500/40 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5 text-cyan-400" />
                <span>Descargar .json</span>
              </button>
            </div>
          </div>
          <pre className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-xs font-mono text-slate-200 overflow-x-auto max-h-96 tabular-nums">
            {reportJson}
          </pre>
        </div>
      )}
    </section>
  );
};
