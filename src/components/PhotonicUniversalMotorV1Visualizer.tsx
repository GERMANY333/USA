import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileJson,
  History,
  Layers,
  Lock,
  Play,
  Plus,
  Power,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Trash2,
} from 'lucide-react';
import {
  MAX_HISTORY,
  MODULE_58_ID,
  PHOTONIC_NAME,
  PHOTONIC_VERSION,
  PhotonicModuleManifestV1,
  UniversalExecuteResponseV1,
  globalPhotonicUniversalSystemV1,
} from '../engine/photonicUniversalMotorV1Engine';

interface PhotonicUniversalMotorV1VisualizerProps {
  onOpenPythonModal?: () => void;
}

interface QuickRunPreset {
  label: string;
  moduleId: string;
  operation: string;
  payload: Record<string, unknown>;
}

const QUICK_PRESETS: QuickRunPreset[] = [
  {
    label: 'Diagnóstico · photonic_test_001',
    moduleId: 'photonic_test_001',
    operation: 'execute',
    payload: { test: true, source: 'photonic_40x40_ui' },
  },
  {
    label: 'Módulo 58 · ethics_58 (analyze)',
    moduleId: 'ethics_58',
    operation: 'process_request',
    payload: {
      module_id: 'photonic_test_001',
      action: 'analyze',
      confidence: 0.96,
      impact: 'low',
    },
  },
  {
    label: 'Python · sistema_autonomo (M58)',
    moduleId: 'py_ethics_58_autonomous_loop',
    operation: 'sistema_autonomo',
    payload: {
      entrada: 'analyze estabilidad espectral del interferómetro MZI 40x40',
      confidence: 0.92,
    },
  },
  {
    label: 'Python · entropia_shannon',
    moduleId: 'py_entropia_termodinamica',
    operation: 'entropia_shannon',
    payload: {
      probabilidades: [0.5, 0.25, 0.125, 0.125],
    },
  },
  {
    label: 'Python · analizar_articulacion (M57)',
    moduleId: 'py_rap57_castellano',
    operation: 'analizar_articulacion',
    payload: {
      palabra: 'fotonica',
    },
  },
  {
    label: 'TS · Reloj Subatómico (tick)',
    moduleId: 'ts_hybrid_subatomic_clock',
    operation: 'tick',
    payload: { operations: 2 },
  },
  {
    label: 'TS · Enlace Nuclear (H-2 vs He-4)',
    moduleId: 'ts_nuclear_binding',
    operation: 'compare',
    payload: { first_symbol: 'H-2', second_symbol: 'He-4' },
  },
  {
    label: 'TS · Central Médica (mitocondria)',
    moduleId: 'ts_central_medica',
    operation: 'buscar_global',
    payload: { termino: 'mitocondria' },
  },
  {
    label: 'Python · Módulo Fonético 7+5 (fotónica)',
    moduleId: 'py_phonetic_7_5',
    operation: 'analyze_word',
    payload: { word: 'fotónica' },
  },
  {
    label: 'TS · Módulo Fonético 7+5 (inventario)',
    moduleId: 'ts_phonetic_7_5',
    operation: 'inventory',
    payload: {},
  },
  {
    label: 'Python · Articulado Semántico-Filosófico',
    moduleId: 'py_articulated_semantic_philosophical',
    operation: 'process',
    payload: {
      text_or_words: 'vida tiempo luz mente amor armonia etica universo',
    },
  },
  {
    label: 'TS · Articulado Semántico-Filosófico',
    moduleId: 'ts_articulated_semantic_philosophical',
    operation: 'process',
    payload: {
      text: 'vida tiempo luz mente amor armonia etica universo',
    },
  },
];

interface PythonSelfTestResult {
  success: boolean;
  timestamp: string;
  status: Record<string, unknown>;
  exec_test: Record<string, unknown>;
  exec_ethics: Record<string, unknown>;
  protection_checks: Record<string, string | boolean>;
  manifest: Record<string, unknown>;
  audit: unknown[];
}

export const PhotonicUniversalMotorV1Visualizer: React.FC<
  PhotonicUniversalMotorV1VisualizerProps
> = () => {
  const system = globalPhotonicUniversalSystemV1;
  const engine = system.central_engine;

  const [revision, setRevision] = useState(0);
  const [activeTab, setActiveTab] = useState<
    'ejecucion' | 'registro_m58' | 'modulos' | 'auditoria'
  >('ejecucion');

  // Execution console state
  const [selectedModuleId, setSelectedModuleId] = useState<string>('photonic_test_001');
  const [selectedOperation, setSelectedOperation] = useState<string>('execute');
  const [payloadText, setPayloadText] = useState<string>(
    JSON.stringify({ test: true, source: 'photonic_40x40_ui' }, null, 2)
  );
  const [isExecuting, setIsExecuting] = useState(false);
  const [execResult, setExecResult] = useState<{
    ok: boolean;
    response?: UniversalExecuteResponseV1;
    error?: string;
    moduleId: string;
    operation: string;
    runtime: string;
  } | null>(null);

  // Real Python backend self-test
  const [isRunningPySelfTest, setIsRunningPySelfTest] = useState(false);
  const [pySelfTestResult, setPySelfTestResult] = useState<PythonSelfTestResult | null>(
    null
  );
  const [pySelfTestError, setPySelfTestError] = useState<string | null>(null);

  // Python module inspection & registration
  const [availablePyFiles, setAvailablePyFiles] = useState<string[]>([]);
  const [pyModulePath, setPyModulePath] = useState<string>('entropia_informacion_termodinamica');
  const [pyInspectedFuncs, setPyInspectedFuncs] = useState<
    Array<{ name: string; args: string[] }>
  >([]);
  const [pySelectedOps, setPySelectedOps] = useState<string[]>([]);
  const [pyRegId, setPyRegId] = useState<string>('py_custom_adapter_01');
  const [pyRegName, setPyRegName] = useState<string>('Adaptador Python Personalizado');
  const [pyRegCategory, setPyRegCategory] = useState<string>('physics_quantum');
  const [isInspectingPy, setIsInspectingPy] = useState(false);

  // TypeScript bridge registration
  const [tsRegId, setTsRegId] = useState<string>('ts_custom_bridge_01');
  const [tsRegName, setTsRegName] = useState<string>('Motor Puente TS Diagnóstico');
  const [tsRegCategory, setTsRegCategory] = useState<string>('diagnostics');

  // Module 58 protection probe output
  const [m58ProbeLog, setM58ProbeLog] = useState<
    Array<{ test: string; blocked: boolean; detail: string; timestamp: string }>
  >([]);

  // Modules filter
  const [runtimeFilter, setRuntimeFilter] = useState<
    'all' | 'python' | 'typescript_bridge' | 'protected'
  >('all');

  // Audit & export view
  const [exportSubTab, setExportSubTab] = useState<'audit' | 'manifest'>('manifest');
  const [copiedExport, setCopiedExport] = useState(false);

  // Action feedback
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    const unsub = engine.subscribe(() => setRevision((r) => r + 1));
    return unsub;
  }, [engine]);

  // Fetch available workspace .py modules on mount
  useEffect(() => {
    let active = true;
    fetch('/api/universal-motor/python-modules')
      .then((res) => res.json())
      .then((data) => {
        if (active && data?.success && Array.isArray(data.modules)) {
          setAvailablePyFiles(data.modules);
        }
      })
      .catch(() => {
        // Offline or unreachable backend; keep empty list gracefully
      });
    return () => {
      active = false;
    };
  }, []);

  // Inspect selected Python file functions when pyModulePath changes
  const inspectPythonFile = async (modPath: string) => {
    if (!modPath) return;
    setIsInspectingPy(true);
    try {
      const res = await fetch(`/api/universal-motor/inspect-python/${encodeURIComponent(modPath)}`);
      const data = await res.json();
      if (data?.success && Array.isArray(data.functions)) {
        setPyInspectedFuncs(data.functions);
        setPySelectedOps(data.functions.slice(0, 3).map((f: { name: string }) => f.name));
      } else {
        setPyInspectedFuncs([]);
        setPySelectedOps([]);
      }
    } catch {
      setPyInspectedFuncs([]);
      setPySelectedOps([]);
    } finally {
      setIsInspectingPy(false);
    }
  };

  useEffect(() => {
    inspectPythonFile(pyModulePath);
  }, [pyModulePath]);

  const statusSnapshot = useMemo(() => {
    void revision;
    return system.status();
  }, [system, revision]);

  const moduleList: PhotonicModuleManifestV1[] = useMemo(() => {
    void revision;
    return system.modules();
  }, [system, revision]);

  const filteredModules = useMemo(() => {
    return moduleList.filter((m) => {
      if (runtimeFilter === 'python') return m.runtime === 'python';
      if (runtimeFilter === 'typescript_bridge') return m.runtime === 'typescript_bridge';
      if (runtimeFilter === 'protected') return m.protected;
      return true;
    });
  }, [moduleList, runtimeFilter]);

  const auditRecords = useMemo(() => {
    void revision;
    return [...system.audit(100)].reverse();
  }, [system, revision]);

  const currentModule = useMemo(() => {
    void revision;
    return system.registry.get(selectedModuleId);
  }, [system, selectedModuleId, revision]);

  const availableOperations = useMemo(() => {
    return currentModule ? Object.keys(currentModule.operations) : [];
  }, [currentModule]);

  const exportedData = useMemo(() => {
    void revision;
    return system.export();
  }, [system, revision]);

  const activeExportJson = useMemo(() => {
    return exportSubTab === 'manifest'
      ? JSON.stringify(exportedData.manifest, null, 4)
      : JSON.stringify(exportedData.audit, null, 4);
  }, [exportedData, exportSubTab]);

  const handleSelectModule = (moduleId: string) => {
    setSelectedModuleId(moduleId);
    const mod = system.registry.get(moduleId);
    if (mod) {
      const ops = Object.keys(mod.operations);
      setSelectedOperation(ops[0] ?? '');
      const matchingPreset = QUICK_PRESETS.find((p) => p.moduleId === moduleId);
      setPayloadText(JSON.stringify(matchingPreset?.payload ?? {}, null, 2));
    }
  };

  const handleExecute = async (
    modOverride?: string,
    opOverride?: string,
    payloadOverride?: Record<string, unknown>
  ) => {
    const targetId = modOverride ?? selectedModuleId;
    const targetOp = opOverride ?? selectedOperation;
    const targetMod = system.registry.get(targetId);

    let parsedPayload: Record<string, unknown> = {};
    if (payloadOverride) {
      parsedPayload = payloadOverride;
    } else {
      try {
        const raw = payloadText.trim();
        parsedPayload = raw ? JSON.parse(raw) : {};
      } catch (err) {
        setExecResult({
          ok: false,
          error: `JSON inválido en payload: ${err instanceof Error ? err.message : String(err)}`,
          moduleId: targetId,
          operation: targetOp,
          runtime: targetMod?.runtime ?? 'unknown',
        });
        return;
      }
    }

    setIsExecuting(true);
    try {
      const response = await system.execute(targetId, targetOp, parsedPayload);
      setExecResult({
        ok: response.success,
        response,
        error: response.error,
        moduleId: targetId,
        operation: targetOp,
        runtime: targetMod?.runtime ?? 'unknown',
      });
    } catch (err) {
      setExecResult({
        ok: false,
        error: err instanceof Error ? err.message : String(err),
        moduleId: targetId,
        operation: targetOp,
        runtime: targetMod?.runtime ?? 'unknown',
      });
    } finally {
      setIsExecuting(false);
    }
  };

  const handleApplyQuickPreset = (preset: QuickRunPreset) => {
    setSelectedModuleId(preset.moduleId);
    setSelectedOperation(preset.operation);
    setPayloadText(JSON.stringify(preset.payload, null, 2));
    void handleExecute(preset.moduleId, preset.operation, preset.payload);
  };

  const handleRunPythonSelfTest = async () => {
    setIsRunningPySelfTest(true);
    setPySelfTestError(null);
    try {
      const res = await fetch('/api/universal-motor/run-python-self-test', {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Fallo al ejecutar photonic_universal_integration_engine.py');
      }
      setPySelfTestResult(data as PythonSelfTestResult);
      setFeedback({
        ok: true,
        text: 'Autotest real ejecutado en Python 3 (photonic_universal_integration_engine.py).',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setPySelfTestError(msg);
      setFeedback({ ok: false, text: msg });
    } finally {
      setIsRunningPySelfTest(false);
    }
  };

  const handleRegisterPythonAdapter = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (pySelectedOps.length === 0) {
        throw new Error('Selecciona al menos una operación Python para adaptar.');
      }
      system.register_python_module({
        module_path: pyModulePath,
        module_id: pyRegId.trim(),
        name: pyRegName.trim(),
        version: '1.0',
        category: pyRegCategory.trim() || 'general',
        operations: pySelectedOps,
      });
      setFeedback({
        ok: true,
        text: `Módulo Python '${pyRegId.trim()}' conectado mediante PythonModuleAdapter sin modificar archivos.`,
      });
      setSelectedModuleId(pyRegId.trim());
      setSelectedOperation(pySelectedOps[0]);
      setPayloadText('{}');
    } catch (err) {
      setFeedback({
        ok: false,
        text: err instanceof Error ? err.message : String(err),
      });
    }
  };

  const handleRegisterTsBridge = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const cleanId = tsRegId.trim();
      system.register_typescript_module({
        module_id: cleanId,
        name: tsRegName.trim() || cleanId,
        version: '1.0',
        category: tsRegCategory.trim() || 'general',
        bridge_operations: {
          execute: (payload) => ({
            status: 'BRIDGE_OPERATIVE',
            module_id: cleanId,
            received_payload: payload,
            timestamp: new Date().toISOString(),
          }),
          ping: () => ({
            alive: true,
            module_id: cleanId,
            runtime: 'typescript_bridge',
          }),
        },
      });
      setFeedback({
        ok: true,
        text: `Módulo TypeScript '${cleanId}' registrado mediante TypeScriptModuleAdapter.`,
      });
    } catch (err) {
      setFeedback({
        ok: false,
        text: err instanceof Error ? err.message : String(err),
      });
    }
  };

  const runModule58ProtectionProbe = (
    kind: 'direct_register' | 'duplicate_58' | 'unregister_58' | 'disable_58'
  ) => {
    const timestamp = new Date().toISOString();
    try {
      if (kind === 'direct_register') {
        system.registry.register({
          module_id: MODULE_58_ID,
          name: 'Suplantación M58',
          version: '1.0',
          category: 'ethics',
          runtime: 'typescript_bridge',
          operations: {},
          protected: false,
          enabled: true,
          metadata: {},
          manifest: () => ({
            module_id: MODULE_58_ID,
            name: 'Suplantación M58',
            version: '1.0',
            category: 'ethics',
            runtime: 'typescript_bridge',
            operations: [],
            protected: false,
            enabled: true,
            metadata: {},
          }),
        });
      } else if (kind === 'duplicate_58') {
        system.register_ethics_58({
          process_request: () => ({ unauthorized: true }),
        });
      } else if (kind === 'unregister_58') {
        engine.unregister_module(MODULE_58_ID);
      } else if (kind === 'disable_58') {
        engine.set_module_enabled(MODULE_58_ID, false);
      }
      setM58ProbeLog((prev) => [
        {
          test: kind,
          blocked: false,
          detail: 'ALERTA: la acción no fue bloqueada.',
          timestamp,
        },
        ...prev,
      ]);
    } catch (err) {
      setM58ProbeLog((prev) => [
        {
          test: kind,
          blocked: true,
          detail: err instanceof Error ? err.message : String(err),
          timestamp,
        },
        ...prev,
      ]);
    }
  };

  const handleToggleEnabled = (mod: PhotonicModuleManifestV1) => {
    try {
      const next = engine.set_module_enabled(mod.module_id, !mod.enabled);
      setFeedback({
        ok: true,
        text: `Módulo '${mod.module_id}' ${next ? 'habilitado' : 'deshabilitado'}.`,
      });
    } catch (err) {
      setFeedback({
        ok: false,
        text: err instanceof Error ? err.message : String(err),
      });
    }
  };

  const handleUnregister = (moduleId: string) => {
    try {
      engine.unregister_module(moduleId);
      setFeedback({
        ok: true,
        text: `Módulo '${moduleId}' eliminado del registro universal.`,
      });
    } catch (err) {
      setFeedback({
        ok: false,
        text: err instanceof Error ? err.message : String(err),
      });
    }
  };

  const handleCopyExport = async () => {
    try {
      await navigator.clipboard.writeText(activeExportJson);
      setCopiedExport(true);
      setTimeout(() => setCopiedExport(false), 1800);
    } catch {
      setFeedback({ ok: false, text: 'No se pudo copiar al portapapeles.' });
    }
  };

  const handleDownloadJson = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <section
      id="photonic-universal-motor-v1"
      className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6"
    >
      {/* Header & Telemetry Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
            <span>{PHOTONIC_NAME}</span>
            <span aria-hidden="true">·</span>
            <span>Versión {PHOTONIC_VERSION}</span>
            <span aria-hidden="true">·</span>
            <span>photonic_universal_integration_engine.py</span>
          </div>
          <h2 className="text-xl font-semibold text-slate-100 tracking-tight">
            Motor Universal de Integración (Python &amp; TypeScript)
          </h2>
          <p className="text-sm text-slate-400 max-w-3xl">
            Orquesta módulos independientes mediante adaptadores sin fusionar motores ni
            modificar archivos existentes, con auditoría continua y protección inmutable del
            Módulo 58.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleRunPythonSelfTest}
            disabled={isRunningPySelfTest}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50"
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>
              {isRunningPySelfTest
                ? 'Ejecutando Python 3...'
                : 'Ejecutar Autotest Python Real'}
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              handleDownloadJson(
                'photonic_universal_manifest.json',
                JSON.stringify(exportedData.manifest, null, 4)
              )
            }
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Exportar Manifiesto</span>
          </button>
        </div>
      </div>

      {/* Quantitative Telemetry Strip (Tabular Numerals, No Pills) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-b border-slate-800 pb-5">
        <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3.5">
          <div className="text-[11px] text-slate-400 font-mono">Estado del Motor</div>
          <div className="mt-1 text-base font-mono font-semibold text-emerald-400 tabular-nums">
            ● {statusSnapshot.engine_status}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-500 font-mono tabular-nums">
            Uptime {statusSnapshot.uptime_seconds.toFixed(2)} s
          </div>
        </div>

        <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3.5">
          <div className="text-[11px] text-slate-400 font-mono">Módulos Registrados</div>
          <div className="mt-1 text-2xl font-mono font-semibold text-slate-100 tabular-nums">
            {statusSnapshot.registered_modules}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-500 font-mono">
            Motores independientes conectados
          </div>
        </div>

        <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3.5">
          <div className="text-[11px] text-slate-400 font-mono">Protección Módulo 58</div>
          <div
            className={`mt-1 text-base font-mono font-semibold ${
              statusSnapshot.module_58_protected ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {statusSnapshot.module_58_protected ? '● INMUTABLE' : '✖ NO PROTEGIDO'}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-500 font-mono">
            ID canónico: {MODULE_58_ID}
          </div>
        </div>

        <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3.5">
          <div className="text-[11px] text-slate-400 font-mono">Registros de Auditoría</div>
          <div className="mt-1 text-2xl font-mono font-semibold text-cyan-300 tabular-nums">
            {exportedData.audit.length}
            <span className="text-xs font-normal text-slate-500 ml-1.5">
              / {MAX_HISTORY}
            </span>
          </div>
          <div className="mt-0.5 text-[11px] text-slate-500 font-mono">
            Historial acotado thread-safe
          </div>
        </div>
      </div>

      {/* Feedback Notification */}
      {feedback && (
        <div
          className={`flex items-center justify-between gap-3 px-4 py-2.5 rounded-lg border text-xs ${
            feedback.ok
              ? 'bg-emerald-950/40 border-emerald-800/60 text-emerald-300'
              : 'bg-rose-950/40 border-rose-800/60 text-rose-300'
          }`}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-slate-400 hover:text-slate-200 cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-950 border border-slate-800 rounded-lg w-fit">
        <button
          type="button"
          onClick={() => setActiveTab('ejecucion')}
          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'ejecucion'
              ? 'bg-slate-800 text-cyan-300'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Play className="w-3.5 h-3.5" />
          <span>Ejecución y Adaptadores</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('registro_m58')}
          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'registro_m58'
              ? 'bg-slate-800 text-cyan-300'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Registrar y Protección M58</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('modulos')}
          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'modulos'
              ? 'bg-slate-800 text-cyan-300'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Módulos ({statusSnapshot.registered_modules})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('auditoria')}
          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'auditoria'
              ? 'bg-slate-800 text-cyan-300'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <History className="w-3.5 h-3.5" />
          <span>Auditoría y Manifiesto</span>
        </button>
      </div>

      {/* TAB 1: EJECUCIÓN Y ADAPTADORES */}
      {activeTab === 'ejecucion' && (
        <div className="space-y-6">
          {/* Quick Presets */}
          <div>
            <div className="text-xs font-medium text-slate-400 mb-2">
              Pruebas rápidas entre motores independientes (Python y TypeScript)
            </div>
            <div className="flex flex-wrap gap-2">
              {QUICK_PRESETS.map((preset) => (
                <button
                  key={`${preset.moduleId}:${preset.operation}`}
                  type="button"
                  onClick={() => handleApplyQuickPreset(preset)}
                  className="px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-cyan-300 border border-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            {/* Left: Execution Controls */}
            <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-4 space-y-4">
              <div className="text-sm font-medium text-slate-200">
                Invocar operación sin fusionar motores
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">
                    Módulo registrado
                  </label>
                  <select
                    value={selectedModuleId}
                    onChange={(e) => handleSelectModule(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-slate-100 focus:outline-none focus:border-cyan-500"
                  >
                    {moduleList.map((m) => (
                      <option key={m.module_id} value={m.module_id}>
                        {m.module_id} ({m.runtime})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1">Operación</label>
                  <select
                    value={selectedOperation}
                    onChange={(e) => setSelectedOperation(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-slate-100 focus:outline-none focus:border-cyan-500"
                  >
                    {availableOperations.map((op) => (
                      <option key={op} value={op}>
                        {op}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Payload JSON
                </label>
                <textarea
                  rows={6}
                  value={payloadText}
                  onChange={(e) => setPayloadText(e.target.value)}
                  spellCheck={false}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-xs font-mono text-slate-100 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="text-xs text-slate-500 font-mono">
                  Runtime:{' '}
                  <span className="text-slate-300">
                    {currentModule?.runtime ?? 'desconocido'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => void handleExecute()}
                  disabled={isExecuting}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>{isExecuting ? 'Ejecutando...' : 'Ejecutar operación'}</span>
                </button>
              </div>
            </div>

            {/* Right: Output Panel */}
            <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-4 flex flex-col">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5 mb-3">
                <span className="text-sm font-medium text-slate-200">
                  Resultado de ejecución
                </span>
                {execResult && (
                  <span
                    className={`text-xs font-mono ${
                      execResult.ok ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {execResult.ok ? '● OK' : '✖ ERROR'} · {execResult.moduleId}.
                    {execResult.operation}
                  </span>
                )}
              </div>

              {execResult ? (
                <pre className="flex-1 overflow-auto max-h-72 text-xs font-mono text-slate-200 bg-slate-900/80 border border-slate-800 rounded-lg p-3 whitespace-pre-wrap">
                  {JSON.stringify(
                    execResult.response ?? { error: execResult.error },
                    null,
                    2
                  )}
                </pre>
              ) : (
                <div className="flex-1 flex items-center justify-center text-xs text-slate-500 py-12">
                  Selecciona un módulo y ejecuta una operación para inspeccionar su
                  respuesta sin alterar los demás motores.
                </div>
              )}
            </div>
          </div>

          {/* Real Python Self-Test Output */}
          {(pySelfTestResult || pySelfTestError) && (
            <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="text-sm font-medium text-slate-200">
                  Ejecución real en servidor: photonic_universal_integration_engine.py
                </div>
                {pySelfTestResult && (
                  <span className="text-xs font-mono text-emerald-400">
                    ● Python 3 Verificado · {pySelfTestResult.timestamp}
                  </span>
                )}
              </div>
              {pySelfTestError ? (
                <div className="text-xs font-mono text-rose-400">{pySelfTestError}</div>
              ) : (
                <pre className="overflow-auto max-h-80 text-xs font-mono text-slate-200 bg-slate-900 border border-slate-800 rounded-lg p-3">
                  {JSON.stringify(pySelfTestResult, null, 2)}
                </pre>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: REGISTRAR MÓDULO & PROTECCIÓN M58 */}
      {activeTab === 'registro_m58' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Python Adapter Form */}
          <form
            onSubmit={handleRegisterPythonAdapter}
            className="bg-slate-950/60 border border-slate-800 rounded-lg p-4 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-slate-200">
                  Conectar módulo Python (PythonModuleAdapter)
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Inspecciona un archivo .py del proyecto y adapta sus funciones sin
                  modificarlo.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Archivo Python (module_path)
                </label>
                <select
                  value={pyModulePath}
                  onChange={(e) => setPyModulePath(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-slate-100"
                >
                  {availablePyFiles.length === 0 ? (
                    <option value={pyModulePath}>{pyModulePath}</option>
                  ) : (
                    availablePyFiles.map((mod) => (
                      <option key={mod} value={mod}>
                        {mod}.py
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Categoría</label>
                <input
                  type="text"
                  value={pyRegCategory}
                  onChange={(e) => setPyRegCategory(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  ID de módulo (module_id)
                </label>
                <input
                  type="text"
                  value={pyRegId}
                  onChange={(e) => setPyRegId(e.target.value)}
                  required
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Nombre</label>
                <input
                  type="text"
                  value={pyRegName}
                  onChange={(e) => setPyRegName(e.target.value)}
                  required
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-slate-100"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs text-slate-400">
                  Operaciones detectadas en {pyModulePath}.py
                </span>
                <button
                  type="button"
                  onClick={() => inspectPythonFile(pyModulePath)}
                  className="inline-flex items-center gap-1 text-xs text-cyan-400 hover:text-cyan-300 cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>{isInspectingPy ? 'Inspeccionando...' : 'Re-inspeccionar'}</span>
                </button>
              </div>

              {pyInspectedFuncs.length > 0 ? (
                <div className="max-h-36 overflow-auto border border-slate-800 rounded-lg bg-slate-900 p-2 space-y-1">
                  {pyInspectedFuncs.map((fn) => {
                    const checked = pySelectedOps.includes(fn.name);
                    return (
                      <label
                        key={fn.name}
                        className="flex items-center gap-2 text-xs font-mono text-slate-300 px-2 py-1 rounded hover:bg-slate-800/60 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(ev) => {
                            if (ev.target.checked) {
                              setPySelectedOps((prev) => [...prev, fn.name]);
                            } else {
                              setPySelectedOps((prev) =>
                                prev.filter((item) => item !== fn.name)
                              );
                            }
                          }}
                        />
                        <span className="text-cyan-300">{fn.name}</span>
                        <span className="text-slate-500">({fn.args.join(', ')})</span>
                      </label>
                    );
                  })}
                </div>
              ) : (
                <div className="text-xs text-slate-500 border border-slate-800 rounded-lg p-3 bg-slate-900">
                  Este archivo expone clases en lugar de funciones de nivel superior.
                  Elige un módulo con funciones (por ejemplo,
                  entropia_informacion_termodinamica, photonic_ethics_58 o
                  photonic_rap57_castellano).
                </div>
              )}
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Registrar Adaptador Python</span>
            </button>
          </form>

          {/* Right Column: TypeScript Bridge & Module 58 Protection Verification */}
          <div className="space-y-6">
            <form
              onSubmit={handleRegisterTsBridge}
              className="bg-slate-950/60 border border-slate-800 rounded-lg p-4 space-y-3"
            >
              <h3 className="text-sm font-semibold text-slate-200">
                Conectar puente TypeScript (TypeScriptModuleAdapter)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">ID</label>
                  <input
                    type="text"
                    value={tsRegId}
                    onChange={(e) => setTsRegId(e.target.value)}
                    required
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Nombre</label>
                  <input
                    type="text"
                    value={tsRegName}
                    onChange={(e) => setTsRegName(e.target.value)}
                    required
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Categoría</label>
                  <input
                    type="text"
                    value={tsRegCategory}
                    onChange={(e) => setTsRegCategory(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-slate-100"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Registrar Puente TS</span>
              </button>
            </form>

            {/* Module 58 Protection Verification */}
            <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Lock className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-sm font-semibold text-slate-200">
                    Pruebas de protección permanente del Módulo 58
                  </h3>
                </div>
                <span className="text-xs font-mono text-emerald-400">
                  IMMUTABLE_REGISTRATION
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Verifica en vivo que ninguna operación pueda sobrescribir, deshabilitar o
                eliminar <span className="font-mono text-slate-200">ethics_58</span>.
              </p>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => runModule58ProtectionProbe('direct_register')}
                  className="px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 cursor-pointer"
                >
                  Probar register(&quot;ethics_58&quot;)
                </button>
                <button
                  type="button"
                  onClick={() => runModule58ProtectionProbe('duplicate_58')}
                  className="px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 cursor-pointer"
                >
                  Probar duplicar M58
                </button>
                <button
                  type="button"
                  onClick={() => runModule58ProtectionProbe('unregister_58')}
                  className="px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 cursor-pointer"
                >
                  Probar unregister(&quot;ethics_58&quot;)
                </button>
                <button
                  type="button"
                  onClick={() => runModule58ProtectionProbe('disable_58')}
                  className="px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 cursor-pointer"
                >
                  Probar deshabilitar M58
                </button>
              </div>

              {m58ProbeLog.length > 0 && (
                <div className="max-h-40 overflow-auto space-y-1.5 pt-1">
                  {m58ProbeLog.map((entry, idx) => (
                    <div
                      key={`${entry.timestamp}-${idx}`}
                      className="flex items-start justify-between gap-2 text-xs font-mono bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5"
                    >
                      <span
                        className={
                          entry.blocked ? 'text-emerald-400' : 'text-rose-400'
                        }
                      >
                        {entry.blocked ? '● BLOQUEADO' : '✖ VULNERABLE'} · {entry.detail}
                      </span>
                      <span className="text-slate-500 shrink-0">
                        {entry.timestamp.slice(11, 19)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: REGISTRO DE MÓDULOS */}
      {activeTab === 'modulos' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 bg-slate-950 border border-slate-800 rounded-lg">
              {(
                [
                  { id: 'all', label: 'Todos' },
                  { id: 'python', label: 'Python' },
                  { id: 'typescript_bridge', label: 'TypeScript Bridge' },
                  { id: 'protected', label: 'Protegidos' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setRuntimeFilter(f.id)}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    runtimeFilter === f.id
                      ? 'bg-slate-800 text-cyan-300'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <div className="text-xs font-mono text-slate-400 tabular-nums">
              Mostrando {filteredModules.length} de {moduleList.length} módulos
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-800 rounded-lg">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-950 text-slate-400 border-b border-slate-800 font-mono">
                  <th className="py-2.5 px-3 font-medium">module_id</th>
                  <th className="py-2.5 px-3 font-medium">Nombre</th>
                  <th className="py-2.5 px-3 font-medium">Categoría</th>
                  <th className="py-2.5 px-3 font-medium">Runtime</th>
                  <th className="py-2.5 px-3 font-medium">Operaciones</th>
                  <th className="py-2.5 px-3 font-medium">Estado</th>
                  <th className="py-2.5 px-3 font-medium text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {filteredModules.map((mod) => (
                  <tr key={mod.module_id} className="hover:bg-slate-800/30">
                    <td className="py-2.5 px-3 font-mono text-cyan-300 whitespace-nowrap">
                      {mod.module_id}
                    </td>
                    <td className="py-2.5 px-3 text-slate-200">{mod.name}</td>
                    <td className="py-2.5 px-3 font-mono text-slate-400">
                      {mod.category}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-300 whitespace-nowrap">
                      {mod.runtime}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-400">
                      {mod.operations.join(', ')}
                    </td>
                    <td className="py-2.5 px-3 font-mono whitespace-nowrap">
                      {mod.protected ? (
                        <span className="text-emerald-400">● PROTEGIDO</span>
                      ) : mod.enabled ? (
                        <span className="text-slate-300">● ACTIVO</span>
                      ) : (
                        <span className="text-amber-400">▲ DESHABILITADO</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right whitespace-nowrap space-x-2">
                      <button
                        type="button"
                        onClick={() => {
                          handleSelectModule(mod.module_id);
                          setActiveTab('ejecucion');
                        }}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                        title="Ejecutar módulo"
                      >
                        <Play className="w-3 h-3" />
                        <span>Probar</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleEnabled(mod)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                        title={
                          mod.protected
                            ? 'Bloqueado por protección Módulo 58'
                            : mod.enabled
                            ? 'Deshabilitar'
                            : 'Habilitar'
                        }
                      >
                        {mod.protected ? (
                          <ShieldAlert className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <Power className="w-3 h-3" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleUnregister(mod.module_id)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-800 hover:bg-rose-900/60 text-slate-300 hover:text-rose-300 cursor-pointer"
                        title={
                          mod.protected
                            ? 'Protegido: no se permite eliminar'
                            : 'Eliminar del registro'
                        }
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: AUDITORÍA Y MANIFIESTO */}
      {activeTab === 'auditoria' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Audit Feed */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-200">
                Historial de Auditoría (PhotonicAudit)
              </span>
              <span className="text-xs font-mono text-slate-400 tabular-nums">
                {auditRecords.length} eventos recientes
              </span>
            </div>

            <div className="max-h-96 overflow-auto space-y-1.5">
              {auditRecords.map((rec, idx) => (
                <div
                  key={`${rec.iso_timestamp}-${idx}`}
                  className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={
                        rec.status === 'OK' ? 'text-emerald-400' : 'text-rose-400'
                      }
                    >
                      {rec.status === 'OK' ? '● OK' : '✖ ERROR'} · {rec.event}
                    </span>
                    <span className="text-slate-500 tabular-nums">
                      {rec.iso_timestamp.slice(11, 23)}
                    </span>
                  </div>
                  {(rec.module_id || rec.operation) && (
                    <div className="text-slate-300">
                      {rec.module_id ?? '-'}
                      {rec.operation ? ` → ${rec.operation}` : ''}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Manifest / Audit JSON Export */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg">
                <button
                  type="button"
                  onClick={() => setExportSubTab('manifest')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-mono cursor-pointer ${
                    exportSubTab === 'manifest'
                      ? 'bg-slate-800 text-cyan-300'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <FileJson className="w-3 h-3" />
                  <span>photonic_universal_manifest.json</span>
                </button>
                <button
                  type="button"
                  onClick={() => setExportSubTab('audit')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-mono cursor-pointer ${
                    exportSubTab === 'audit'
                      ? 'bg-slate-800 text-cyan-300'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <FileJson className="w-3 h-3" />
                  <span>photonic_audit.json</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyExport}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                >
                  {copiedExport ? (
                    <Check className="w-3 h-3 text-emerald-400" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                  <span>{copiedExport ? 'Copiado' : 'Copiar'}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleDownloadJson(
                      exportSubTab === 'manifest'
                        ? 'photonic_universal_manifest.json'
                        : 'photonic_audit.json',
                      activeExportJson
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs bg-cyan-600 hover:bg-cyan-500 text-white cursor-pointer"
                >
                  <Download className="w-3 h-3" />
                  <span>Descargar</span>
                </button>
              </div>
            </div>

            <pre className="overflow-auto max-h-96 text-xs font-mono text-slate-200 bg-slate-900 border border-slate-800 rounded-lg p-3">
              {activeExportJson}
            </pre>
          </div>
        </div>
      )}
    </section>
  );
};
