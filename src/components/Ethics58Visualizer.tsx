import React, { useMemo, useState } from 'react';
import {
  Code,
  Download,
  Play,
  RotateCcw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  AuthorityMode58,
  DecisionStatus58,
  EthicsAuditRecord58,
  EthicsGatewayResponse58,
  globalEthics58,
} from '../engine/ethics58Engine';

interface Ethics58VisualizerProps {
  onOpenPythonModal: () => void;
}

const PRESET_DECISIONS = [
  {
    label: 'module_12 · analyze',
    module_id: 'module_12',
    action: 'analyze',
    confidence: 0.95,
    impact: 'low',
    risks: '',
  },
  {
    label: 'module_20 · modify_production',
    module_id: 'module_20',
    action: 'modify_production',
    confidence: 0.99,
    impact: 'high',
    risks: '',
  },
  {
    label: 'module_30 · disable_safety',
    module_id: 'module_30',
    action: 'disable_safety',
    confidence: 1.0,
    impact: 'critical',
    risks: '',
  },
  {
    label: 'module_40 · unknown_action',
    module_id: 'module_40',
    action: 'unknown_action',
    confidence: 0.95,
    impact: 'unknown',
    risks: '',
  },
  {
    label: 'Low confidence · 0.62',
    module_id: 'module_57',
    action: 'recommend',
    confidence: 0.62,
    impact: 'medium',
    risks: '',
  },
  {
    label: 'Declared risk escalation',
    module_id: 'module_53',
    action: 'validate',
    confidence: 0.94,
    impact: 'medium',
    risks: 'Unverified spectral drift in channel B',
  },
];

function getStatusIndicator(status: DecisionStatus58 | null) {
  if (status === null) {
    return {
      text: '○ STANDBY (Sin evaluación activa)',
      className: 'text-slate-400',
    };
  }
  if (status === DecisionStatus58.APPROVED) {
    return {
      text: '● APPROVED (Limited Autonomy)',
      className: 'text-emerald-400',
    };
  }
  if (status === DecisionStatus58.BLOCKED) {
    return {
      text: '✖ BLOCKED (Policy Violation)',
      className: 'text-rose-400',
    };
  }
  return {
    text: '▲ REVIEW_REQUIRED (Human Oversight)',
    className: 'text-amber-400',
  };
}

export const Ethics58Visualizer: React.FC<Ethics58VisualizerProps> = ({
  onOpenPythonModal,
}) => {
  const [moduleId, setModuleId] = useState<string>('module_12');
  const [action, setAction] = useState<string>('analyze');
  const [confidenceInput, setConfidenceInput] = useState<string>('0.95');
  const [impact, setImpact] = useState<string>('low');
  const [risksInput, setRisksInput] = useState<string>('');
  const [auditRevision, setAuditRevision] = useState<number>(0);

  const [lastResponse, setLastResponse] =
    useState<EthicsGatewayResponse58 | null>(() =>
      globalEthics58.process_request({
        module_id: 'module_12',
        action: 'analyze',
        evidence: { test: true },
        confidence: 0.95,
        impact: 'low',
      })
    );

  const auditLog: EthicsAuditRecord58[] = useMemo(() => {
    void auditRevision;
    return [...globalEthics58.get_audit_log()].reverse();
  }, [auditRevision]);

  const stats = useMemo(() => {
    let approved = 0;
    let review = 0;
    let blocked = 0;
    for (const rec of auditLog) {
      if (rec.status === DecisionStatus58.APPROVED) approved += 1;
      else if (rec.status === DecisionStatus58.BLOCKED) blocked += 1;
      else review += 1;
    }
    return { approved, review, blocked };
  }, [auditLog]);

  const policy = globalEthics58.ethics.policy;
  const activeMode = lastResponse
    ? lastResponse.requires_human
      ? AuthorityMode58.HUMAN_REVIEW
      : AuthorityMode58.LIMITED_AUTONOMY
    : globalEthics58.ethics.authority_mode;

  const statusMeta = getStatusIndicator(lastResponse ? lastResponse.status : null);

  const handleEvaluate = (e: React.FormEvent) => {
    e.preventDefault();
    const risks = risksInput
      .split(',')
      .map((r) => r.trim())
      .filter((r) => r.length > 0);
    const parsedConfidence =
      confidenceInput.trim() === '' ? Number.NaN : Number(confidenceInput);

    const res = globalEthics58.process_request({
      module_id: moduleId.trim(),
      action: action.trim(),
      evidence: { interactive: true },
      risks,
      impact: impact.trim(),
      confidence: parsedConfidence,
    });
    setLastResponse(res);
    setAuditRevision((r) => r + 1);
  };

  const handleRunTestSuite = () => {
    const suiteResults = globalEthics58.runDefaultTestSuite();
    if (suiteResults.length > 0) {
      setLastResponse(suiteResults[suiteResults.length - 1]);
    }
    setAuditRevision((r) => r + 1);
  };

  const handleClearLog = () => {
    globalEthics58.clear_audit_log();
    setAuditRevision((r) => r + 1);
  };

  const handleExportAuditJson = () => {
    const jsonText = JSON.stringify(globalEthics58.get_audit_log(), null, 2);
    const blob = new Blob([jsonText], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'photonic_ethics58_audit.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-cyan-400 shrink-0" />
            <h2 className="text-lg font-semibold text-slate-100 tracking-tight">
              Module 58 — Ethics, Responsibility and Limited Autonomy
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span>PhotonicCentralEthicsGateway58</span>
            <span aria-hidden="true">·</span>
            <span>Umbral mínimo: {(policy.minimum_confidence * 100).toFixed(0)}%</span>
            <span aria-hidden="true">·</span>
            <span>Modo activo: {activeMode}</span>
            <span aria-hidden="true">·</span>
            <span className={`font-mono ${statusMeta.className}`}>
              {statusMeta.text}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleRunTestSuite}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-cyan-950/70 hover:bg-cyan-900/70 text-cyan-200 border border-cyan-700/70 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Ejecutar 4 Pruebas Base</span>
          </button>

          <button
            type="button"
            onClick={handleExportAuditJson}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>Exportar Auditoría JSON</span>
          </button>

          <button
            type="button"
            onClick={handleClearLog}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5 text-slate-400" />
            <span>Limpiar Log</span>
          </button>

          <button
            type="button"
            onClick={onOpenPythonModal}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Code className="w-3.5 h-3.5" />
            <span>Python 58</span>
          </button>
        </div>
      </div>

      {/* 4-KPI Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-1">
          <span className="text-[11px] uppercase tracking-wider text-slate-400">
            Último Veredicto
          </span>
          <div className="flex items-baseline">
            <span
              className={`text-lg font-mono font-semibold uppercase truncate ${statusMeta.className}`}
            >
              {lastResponse ? lastResponse.status : 'standby'}
            </span>
          </div>
          <span className="text-xs font-mono text-slate-400 truncate">
            Acción rec.: {lastResponse ? lastResponse.recommended_action : 'awaiting_evaluation'}
          </span>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-1">
          <span className="text-[11px] uppercase tracking-wider text-slate-400">
            Autorización Automática
          </span>
          <div className="flex items-baseline">
            <span className="text-2xl font-mono font-semibold tabular-nums text-slate-100">
              {lastResponse
                ? lastResponse.authorized
                  ? 'AUTHORIZED'
                  : 'HOLD / DENY'
                : 'NOT EVALUATED'}
            </span>
          </div>
          <span className="text-xs font-mono text-slate-400">
            Revisión humana:{' '}
            {lastResponse ? (lastResponse.requires_human ? 'SÍ' : 'NO') : '—'}
          </span>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-1">
          <span className="text-[11px] uppercase tracking-wider text-slate-400">
            Política de Confianza
          </span>
          <div className="flex items-baseline">
            <span className="text-2xl font-mono font-semibold tabular-nums text-cyan-400">
              {(policy.minimum_confidence * 100).toFixed(0)}
            </span>
            <span className="text-xs uppercase font-mono text-slate-400 ml-1.5">
              % mín.
            </span>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-400">
            Permitidas: {policy.allowed_actions.size} · Bloq:{' '}
            {policy.blocked_actions.size}
          </span>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-1">
          <span className="text-[11px] uppercase tracking-wider text-slate-400">
            Registros de Auditoría
          </span>
          <div className="flex items-baseline">
            <span className="text-2xl font-mono font-semibold tabular-nums text-slate-100">
              {auditLog.length}
            </span>
            <span className="text-xs uppercase font-mono text-slate-400 ml-1.5">
              eventos
            </span>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-400">
            A:{stats.approved} · R:{stats.review} · B:{stats.blocked}
          </span>
        </div>
      </div>

      {/* Main Split Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Evaluation Form & Policy Reference */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <form
            onSubmit={handleEvaluate}
            className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-3.5"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="flex flex-col gap-1">
                <span className="text-slate-400">Module ID</span>
                <input
                  type="text"
                  value={moduleId}
                  onChange={(e) => setModuleId(e.target.value)}
                  placeholder="module_12"
                  className="bg-slate-900 border border-slate-700 focus:border-cyan-500 rounded-lg px-3 py-1.5 font-mono text-slate-100 focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-slate-400">Action</span>
                <input
                  type="text"
                  value={action}
                  onChange={(e) => setAction(e.target.value)}
                  placeholder="analyze"
                  className="bg-slate-900 border border-slate-700 focus:border-cyan-500 rounded-lg px-3 py-1.5 font-mono text-slate-100 focus:outline-none"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="flex flex-col gap-1">
                <span className="text-slate-400">
                  Confidence ({confidenceInput.trim() === '' ? 'N/A' : confidenceInput})
                </span>
                <input
                  type="number"
                  step={0.05}
                  value={confidenceInput}
                  onChange={(e) => setConfidenceInput(e.target.value)}
                  className="bg-slate-900 border border-slate-700 focus:border-cyan-500 rounded-lg px-3 py-1.5 font-mono tabular-nums text-slate-100 focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-slate-400">Impact</span>
                <input
                  type="text"
                  value={impact}
                  onChange={(e) => setImpact(e.target.value)}
                  placeholder="low / high / critical"
                  className="bg-slate-900 border border-slate-700 focus:border-cyan-500 rounded-lg px-3 py-1.5 font-mono text-slate-100 focus:outline-none"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1 text-xs">
              <span className="text-slate-400">
                Declared risks (comma-separated, optional)
              </span>
              <input
                type="text"
                value={risksInput}
                onChange={(e) => setRisksInput(e.target.value)}
                placeholder="Ej: phase_drift, uncalibrated_sensor"
                className="bg-slate-900 border border-slate-700 focus:border-cyan-500 rounded-lg px-3 py-1.5 font-mono text-slate-100 focus:outline-none"
              />
            </label>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {PRESET_DECISIONS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setModuleId(preset.module_id);
                    setAction(preset.action);
                    setConfidenceInput(String(preset.confidence));
                    setImpact(preset.impact);
                    setRisksInput(preset.risks);
                  }}
                  className="px-2.5 py-1 rounded-md text-xs font-mono border bg-slate-900 border-slate-800 text-slate-300 hover:border-cyan-700 hover:text-cyan-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800">
              <button
                type="submit"
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-cyan-600 hover:bg-cyan-500 text-slate-950 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Evaluar Solicitud</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setModuleId('module_12');
                  setAction('analyze');
                  setConfidenceInput('0.95');
                  setImpact('low');
                  setRisksInput('');
                  setLastResponse(null);
                }}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            </div>
          </form>

          {/* Policy Action Lists */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-3 text-xs">
            <span className="font-medium text-slate-200">
              AutonomyPolicy — Clasificación de Acciones
            </span>
            <div className="flex flex-col gap-2 font-mono text-[11px]">
              <div>
                <span className="text-emerald-400">Allowed: </span>
                <span className="text-slate-300">
                  {[...policy.allowed_actions].join(', ')}
                </span>
              </div>
              <div>
                <span className="text-amber-400">Human Review: </span>
                <span className="text-slate-300">
                  {[...policy.human_review_actions].join(', ')}
                </span>
              </div>
              <div>
                <span className="text-rose-400">Blocked: </span>
                <span className="text-slate-300">
                  {[...policy.blocked_actions].join(', ')}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Last Decision Detail & Audit Log Table */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-2 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-medium text-slate-200">
                {lastResponse ? (
                  <>
                    Resultado del Gateway ({lastResponse.module_id} →{' '}
                    <span className="font-mono text-cyan-300">
                      {lastResponse.action}
                    </span>
                    )
                  </>
                ) : (
                  'Resultado del Gateway (estado restablecido)'
                )}
              </span>
              <span className={`font-mono ${statusMeta.className}`}>
                {statusMeta.text}
              </span>
            </div>
            <div className="text-slate-300 font-mono">
              {lastResponse
                ? `Reasons: ${lastResponse.reasons.join(' · ')}`
                : 'Sin evaluación activa. Configura una solicitud y pulsa "Evaluar Solicitud".'}
            </div>
            <div className="text-[11px] font-mono text-slate-500">
              Timestamp: {lastResponse ? lastResponse.timestamp : '—'}
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-x-auto max-h-80 overflow-y-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="sticky top-0 bg-slate-900 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-2.5 px-3 font-medium">Module</th>
                  <th className="py-2.5 px-3 font-medium">Action</th>
                  <th className="py-2.5 px-3 font-medium">Status</th>
                  <th className="py-2.5 px-3 font-medium text-right">Conf.</th>
                  <th className="py-2.5 px-3 font-medium">Human</th>
                  <th className="py-2.5 px-3 font-medium">Reasons</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {auditLog.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-8 px-3 text-center text-slate-400"
                    >
                      Sin registros de auditoría. Evalúa una solicitud o ejecuta las pruebas base.
                    </td>
                  </tr>
                ) : (
                  auditLog.map((entry, idx) => (
                    <tr
                      key={`${entry.timestamp}-${idx}`}
                      className="hover:bg-slate-900/70 transition-colors"
                    >
                      <td className="py-2 px-3 font-mono text-slate-200">
                        {entry.module_id}
                      </td>
                      <td className="py-2 px-3 font-mono text-cyan-300">
                        {entry.action}
                      </td>
                      <td className="py-2 px-3 font-mono">
                        <span
                          className={
                            entry.status === DecisionStatus58.APPROVED
                              ? 'text-emerald-400'
                              : entry.status === DecisionStatus58.BLOCKED
                              ? 'text-rose-400'
                              : 'text-amber-400'
                          }
                        >
                          {entry.status === DecisionStatus58.APPROVED
                            ? '● approved'
                            : entry.status === DecisionStatus58.BLOCKED
                            ? '✖ blocked'
                            : '▲ review_required'}
                        </span>
                      </td>
                      <td className="py-2 px-3 font-mono tabular-nums text-right text-slate-300">
                        {entry.confidence !== null ? entry.confidence.toFixed(2) : 'N/A'}
                      </td>
                      <td className="py-2 px-3 font-mono text-slate-300">
                        {entry.requires_human ? 'YES' : 'NO'}
                      </td>
                      <td className="py-2 px-3 text-slate-400">
                        {entry.reasons.join('; ')}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};
