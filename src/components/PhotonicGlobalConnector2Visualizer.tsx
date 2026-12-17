import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileCode2,
  FileJson,
  FolderSearch,
  GitBranch,
  History,
  Link2,
  Lock,
  Play,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  CONNECTOR_2_OUTPUT_DIR,
  CONNECTOR_2_PROJECT_NAME,
  CONNECTOR_2_PROTECTED_IDS,
  CONNECTOR_2_QUICK_PRESETS,
  CONNECTOR_2_VERSION,
  ConnectionReportItem2,
  Connector2ExecutionResult,
  ConnectorConfig2,
  DiscoveredFile2,
  PhotonicAuditRecord2,
  PhotonicInventory2,
  PhotonicModuleConfig2,
  ProtectionCheckItem2,
  RegistryModuleEntry2,
  fetchConnector2State,
  runConnector2Connect,
  runConnector2Execute,
  runConnector2ProtectionTests,
  runConnector2Scan,
  saveConnector2Config,
} from '../engine/photonicGlobalConnector2Engine';

interface PhotonicGlobalConnector2VisualizerProps {
  onOpenPythonModal?: () => void;
}

type Connector2Tab = 'inventario' | 'conexiones' | 'ejecucion' | 'exportacion';
type ExportArtifactKey =
  | 'photonic_global_registry.json'
  | 'photonic_global_audit.json'
  | 'photonic_inventory.json'
  | 'photonic_connection_report.json'
  | 'photonic_integration_config.json';

export const PhotonicGlobalConnector2Visualizer: React.FC<
  PhotonicGlobalConnector2VisualizerProps
> = () => {
  const [activeTab, setActiveTab] = useState<Connector2Tab>('inventario');
  const [isLoadingState, setIsLoadingState] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isSavingConfig, setIsSavingConfig] = useState(false);
  const [isExecuting, setIsExecuting] = useState(false);
  const [isTestingProtection, setIsTestingProtection] = useState(false);

  const [configExists, setConfigExists] = useState(false);
  const [config, setConfig] = useState<ConnectorConfig2 | null>(null);
  const [inventory, setInventory] = useState<PhotonicInventory2 | null>(null);
  const [connectionReport, setConnectionReport] = useState<ConnectionReportItem2[] | null>(
    null
  );
  const [registry, setRegistry] = useState<Record<string, RegistryModuleEntry2> | null>(
    null
  );
  const [audit, setAudit] = useState<PhotonicAuditRecord2[] | null>(null);

  // Inventory filters
  const [searchTerm, setSearchTerm] = useState('');
  const [runtimeFilter, setRuntimeFilter] = useState<
    'all' | 'python' | 'typescript' | 'javascript'
  >('all');
  const [selectedDiscoveredFile, setSelectedDiscoveredFile] =
    useState<DiscoveredFile2 | null>(null);

  // Add custom module form
  const [newModId, setNewModId] = useState('');
  const [newModName, setNewModName] = useState('');
  const [newModRuntime, setNewModRuntime] = useState<'python' | 'typescript'>('python');
  const [newModFile, setNewModFile] = useState('');
  const [newModOps, setNewModOps] = useState('execute');
  const [newModDeps, setNewModDeps] = useState('');

  // Execution console state
  const [selectedModuleId, setSelectedModuleId] = useState('ethics_58');
  const [selectedOperation, setSelectedOperation] = useState('process_request');
  const [payloadText, setPayloadText] = useState(
    JSON.stringify(
      {
        module_id: 'connector_2_probe',
        action: 'analyze',
        confidence: 0.96,
        impact: 'low',
      },
      null,
      2
    )
  );
  const [execOutput, setExecOutput] = useState<Connector2ExecutionResult | null>(null);
  const [protectionChecks, setProtectionChecks] = useState<ProtectionCheckItem2[] | null>(
    null
  );

  // Export tab state
  const [selectedArtifact, setSelectedArtifact] = useState<ExportArtifactKey>(
    'photonic_global_registry.json'
  );
  const [copiedJson, setCopiedJson] = useState(false);

  // Feedback banner
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const loadInitialState = async () => {
    setIsLoadingState(true);
    try {
      const state = await fetchConnector2State();
      setConfigExists(state.configExists);
      setConfig(state.config);
      setInventory(state.inventory);
      setConnectionReport(state.connectionReport);
      setRegistry(state.registry);
      setAudit(state.audit);
    } catch {
      // Backend might still be starting
    } finally {
      setIsLoadingState(false);
    }
  };

  useEffect(() => {
    void loadInitialState();
  }, []);

  const runtimeCounts = useMemo(() => {
    const files = inventory?.files ?? [];
    return {
      total: files.length,
      python: files.filter((f) => f.runtime === 'python').length,
      typescript: files.filter((f) => f.runtime === 'typescript').length,
      javascript: files.filter((f) => f.runtime === 'javascript').length,
    };
  }, [inventory]);

  const filteredFiles = useMemo(() => {
    const files = inventory?.files ?? [];
    const q = searchTerm.trim().toLowerCase();
    return files.filter((f) => {
      if (runtimeFilter !== 'all' && f.runtime !== runtimeFilter) return false;
      if (!q) return true;
      const matchPath = f.path.toLowerCase().includes(q);
      const matchFunc = f.inspection?.functions?.some((fn) =>
        fn.toLowerCase().includes(q)
      );
      const matchClass = f.inspection?.classes?.some((cl) =>
        cl.toLowerCase().includes(q)
      );
      return matchPath || Boolean(matchFunc) || Boolean(matchClass);
    });
  }, [inventory, searchTerm, runtimeFilter]);

  const connectedModuleIds = useMemo(() => {
    if (!registry) return [];
    return Object.keys(registry);
  }, [registry]);

  const selectedRegistryEntry = useMemo(() => {
    if (!registry || !selectedModuleId) return null;
    return registry[selectedModuleId] ?? null;
  }, [registry, selectedModuleId]);

  useEffect(() => {
    if (
      selectedRegistryEntry &&
      selectedRegistryEntry.operations.length > 0 &&
      !selectedRegistryEntry.operations.includes(selectedOperation)
    ) {
      setSelectedOperation(selectedRegistryEntry.operations[0]);
    }
  }, [selectedRegistryEntry, selectedOperation]);

  const connectedCount = useMemo(() => {
    if (!registry) return 0;
    return (Object.values(registry) as RegistryModuleEntry2[]).filter(
      (m) => m.status === 'CONNECTED'
    ).length;
  }, [registry]);

  const module58Protected = useMemo(() => {
    if (!registry || !registry['ethics_58']) return null;
    return registry['ethics_58'].protected;
  }, [registry]);

  const handleScan = async () => {
    setIsScanning(true);
    setFeedback(null);
    try {
      const data = await runConnector2Scan();
      setConfigExists(data.configExists);
      setConfig(data.config);
      setInventory(data.inventory);
      setAudit(data.audit);
      setFeedback({
        ok: true,
        text: `Escaneo completado: ${data.inventory.discovered_files} archivos descubiertos e inspeccionados en Python 3.`,
      });
    } catch (err) {
      setFeedback({
        ok: false,
        text: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setIsScanning(false);
    }
  };

  const handleApplyRecommendedConfig = async () => {
    setIsSavingConfig(true);
    setFeedback(null);
    try {
      const data = await saveConnector2Config({ preset: 'recommended' });
      setConfig(data.config);
      setConfigExists(true);
      setFeedback({
        ok: true,
        text: `Configuración recomendada guardada en photonic_integration_config.json (${data.config.modules.length} módulos). Ejecuta Conectar Módulos (--connect).`,
      });
    } catch (err) {
      setFeedback({
        ok: false,
        text: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setIsSavingConfig(false);
    }
  };

  const handleConnectAll = async () => {
    setIsConnecting(true);
    setFeedback(null);
    try {
      const data = await runConnector2Connect();
      setConfig(data.config);
      setConfigExists(true);
      setInventory(data.inventory);
      setConnectionReport(data.connectionReport);
      setRegistry(data.registry);
      setAudit(data.audit);
      const okCount = data.connectionReport.filter((r) => r.status === 'CONNECTED').length;
      const errCount = data.connectionReport.filter((r) => r.status === 'ERROR').length;
      setFeedback({
        ok: errCount === 0,
        text:
          data.connectionReport.length === 0
            ? 'No hay módulos configurados en photonic_integration_config.json. Carga la configuración recomendada o agrega módulos.'
            : `Conexión finalizada: ${okCount} conectados, ${errCount} con error. Exportado en ${data.exportInfo.output}.`,
      });
      const firstId = Object.keys(data.registry)[0];
      if (firstId && !data.registry[selectedModuleId]) {
        setSelectedModuleId(firstId);
      }
    } catch (err) {
      setFeedback({
        ok: false,
        text: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setIsConnecting(false);
    }
  };

  const handleAddModuleToConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = newModId.trim();
    const file = newModFile.trim();
    if (!id || !file) {
      setFeedback({
        ok: false,
        text: 'Debes indicar module_id y ruta de archivo para registrar el módulo.',
      });
      return;
    }

    const currentModules = config?.modules ?? [];
    if (currentModules.some((m) => m.module_id === id)) {
      setFeedback({
        ok: false,
        text: `Ya existe un módulo configurado con ID '${id}'.`,
      });
      return;
    }

    const ops = newModOps
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const deps = newModDeps
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const newEntry: PhotonicModuleConfig2 = {
      module_id: id,
      name: newModName.trim() || id,
      runtime: newModRuntime,
      file,
      operations: ops.length > 0 ? ops : ['execute'],
      dependencies: deps,
      ...(newModRuntime === 'typescript'
        ? {
            command: ['./node_modules/.bin/tsx', 'photonic_ts_bridge.ts'],
            timeout: 30,
          }
        : {}),
    };

    setIsSavingConfig(true);
    setFeedback(null);
    try {
      const nextConfig: ConnectorConfig2 = {
        modules: [...currentModules, newEntry],
        typescript_bridges: config?.typescript_bridges ?? {},
      };
      const saved = await saveConnector2Config(nextConfig);
      setConfig(saved.config);
      setConfigExists(true);
      setNewModId('');
      setNewModName('');
      setNewModFile('');
      setNewModDeps('');
      setFeedback({
        ok: true,
        text: `Módulo '${id}' agregado a photonic_integration_config.json. Ejecuta Conectar Módulos (--connect) para activarlo.`,
      });
    } catch (err) {
      setFeedback({
        ok: false,
        text: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setIsSavingConfig(false);
    }
  };

  const handleRemoveConfigModule = async (moduleId: string) => {
    if (!config) return;
    setIsSavingConfig(true);
    setFeedback(null);
    try {
      const nextConfig: ConnectorConfig2 = {
        modules: config.modules.filter((m) => m.module_id !== moduleId),
        typescript_bridges: config.typescript_bridges ?? {},
      };
      const saved = await saveConnector2Config(nextConfig);
      setConfig(saved.config);
      setFeedback({
        ok: true,
        text: `Módulo '${moduleId}' removido de photonic_integration_config.json.`,
      });
    } catch (err) {
      setFeedback({
        ok: false,
        text: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setIsSavingConfig(false);
    }
  };

  const handlePrefillFromInventory = (file: DiscoveredFile2) => {
    const cleanStem = file.path
      .replace(/^.*[\\/]/, '')
      .replace(/\.[^.]+$/, '')
      .replace(/[^a-zA-Z0-9_]/g, '_');

    setNewModId(
      file.runtime === 'python' ? `py_${cleanStem}` : `ts_${cleanStem}`
    );
    setNewModName(cleanStem);
    setNewModRuntime(file.runtime === 'python' ? 'python' : 'typescript');
    setNewModFile(file.path);
    if (file.runtime === 'python' && file.inspection?.functions?.length) {
      const preferred = file.inspection.functions.includes('execute')
        ? ['execute']
        : file.inspection.functions.filter((f) => !f.startsWith('_')).slice(0, 3);
      setNewModOps(preferred.length > 0 ? preferred.join(', ') : 'execute');
    } else {
      setNewModOps('execute');
    }
    setActiveTab('conexiones');
  };

  const handleExecuteModule = async () => {
    setIsExecuting(true);
    setFeedback(null);
    try {
      let parsedPayload: Record<string, unknown> = {};
      if (payloadText.trim()) {
        const parsed = JSON.parse(payloadText);
        if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
          throw new Error('El payload debe ser un objeto JSON.');
        }
        parsedPayload = parsed as Record<string, unknown>;
      }
      const data = await runConnector2Execute(
        selectedModuleId,
        selectedOperation,
        parsedPayload
      );
      setExecOutput(data.execution);
      setConnectionReport(data.connectionReport);
      setRegistry(data.registry);
      setAudit(data.audit);
      setFeedback({
        ok: data.execution.success,
        text: data.execution.success
          ? `Ejecución completada: ${selectedModuleId}.${selectedOperation}()`
          : `Error en ejecución: ${data.execution.error || 'Fallo desconocido'}`,
      });
    } catch (err) {
      setFeedback({
        ok: false,
        text: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setIsExecuting(false);
    }
  };

  const handleRunProtectionTests = async () => {
    setIsTestingProtection(true);
    setFeedback(null);
    try {
      const data = await runConnector2ProtectionTests();
      setProtectionChecks(data.checks);
      setFeedback({
        ok: data.allPassed,
        text: data.allPassed
          ? 'Todas las verificaciones de protección del Módulo 58 y adaptadores pasaron correctamente.'
          : 'Algunas verificaciones de protección fallaron.',
      });
    } catch (err) {
      setFeedback({
        ok: false,
        text: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setIsTestingProtection(false);
    }
  };

  const activeExportData = useMemo(() => {
    switch (selectedArtifact) {
      case 'photonic_inventory.json':
        return inventory ?? { info: 'Ejecuta Escanear Proyecto primero.' };
      case 'photonic_connection_report.json':
        return connectionReport ?? { info: 'Ejecuta Conectar Módulos (--connect) primero.' };
      case 'photonic_global_registry.json':
        return registry ?? { info: 'Ejecuta Conectar Módulos (--connect) primero.' };
      case 'photonic_global_audit.json':
        return audit ?? [];
      case 'photonic_integration_config.json':
        return config ?? { modules: [], typescript_bridges: {} };
    }
  }, [selectedArtifact, inventory, connectionReport, registry, audit, config]);

  const activeExportJson = useMemo(
    () => JSON.stringify(activeExportData, null, 4),
    [activeExportData]
  );

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(activeExportJson);
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 1800);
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
      id="photonic-global-connector-2"
      className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
            <span>{CONNECTOR_2_PROJECT_NAME}</span>
            <span aria-hidden="true">·</span>
            <span>UNIVERSAL GLOBAL CONNECTOR {CONNECTOR_2_VERSION}</span>
            <span aria-hidden="true">·</span>
            <span>photonic_global_connector.py</span>
          </div>
          <h2 className="text-xl font-semibold text-slate-100 tracking-tight">
            Conector Global Universal 2.0 (Descubrimiento, Adaptadores &amp; Registro Central)
          </h2>
          <p className="text-sm text-slate-400 max-w-3xl">
            Descubre archivos Python y TypeScript mediante AST y SHA-256, conecta motores
            independientes con control de dependencias, protege el Módulo 58 (
            <span className="font-mono text-slate-300">ethics_58</span>) y exporta reportes en{' '}
            <span className="font-mono text-slate-300">{CONNECTOR_2_OUTPUT_DIR}/</span> sin
            sobrescribir motores originales.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleScan}
            disabled={isScanning}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50"
          >
            <FolderSearch className="w-3.5 h-3.5" />
            <span>{isScanning ? 'Escaneando...' : 'Escanear Proyecto'}</span>
          </button>

          <button
            type="button"
            onClick={handleConnectAll}
            disabled={isConnecting}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50"
          >
            <Link2 className="w-3.5 h-3.5" />
            <span>{isConnecting ? 'Conectando...' : 'Conectar Módulos (--connect)'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleDownloadJson(selectedArtifact, activeExportJson)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Exportar JSON</span>
          </button>
        </div>
      </div>

      {/* Telemetry Strip (Tabular Numerals, Zero Pills) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-b border-slate-800 pb-5">
        <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3.5">
          <div className="text-[11px] text-slate-400 font-mono">Archivos Descubiertos</div>
          <div className="mt-1 text-2xl font-mono font-semibold text-slate-100 tabular-nums">
            {runtimeCounts.total}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-500 font-mono tabular-nums">
            {runtimeCounts.python} .py · {runtimeCounts.typescript} .ts/.tsx ·{' '}
            {runtimeCounts.javascript} .js
          </div>
        </div>

        <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3.5">
          <div className="text-[11px] text-slate-400 font-mono">Motores Conectados</div>
          <div className="mt-1 text-2xl font-mono font-semibold text-emerald-400 tabular-nums">
            {connectedCount}
            <span className="text-xs font-normal text-slate-500 ml-1.5">
              / {config?.modules.length ?? 0} config
            </span>
          </div>
          <div className="mt-0.5 text-[11px] text-slate-500 font-mono">
            {configExists ? 'Configuración activa' : 'Sin configuración inicial'}
          </div>
        </div>

        <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3.5">
          <div className="text-[11px] text-slate-400 font-mono">Protección Módulo 58</div>
          <div
            className={`mt-1 text-base font-mono font-semibold ${
              module58Protected === true
                ? 'text-emerald-400'
                : module58Protected === false
                ? 'text-rose-400'
                : 'text-amber-300'
            }`}
          >
            {module58Protected === true
              ? '● PROTEGIDO'
              : module58Protected === false
              ? '✖ DESPROTEGIDO'
              : '○ EN ESPERA'}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-500 font-mono">
            PROTECTED_IDS: {CONNECTOR_2_PROTECTED_IDS.join(', ')}
          </div>
        </div>

        <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3.5">
          <div className="text-[11px] text-slate-400 font-mono">Registros de Auditoría</div>
          <div className="mt-1 text-2xl font-mono font-semibold text-cyan-300 tabular-nums">
            {audit?.length ?? 0}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-500 font-mono">
            {isLoadingState ? 'Sincronizando...' : `${CONNECTOR_2_OUTPUT_DIR}/`}
          </div>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`flex items-start justify-between gap-3 px-4 py-3 rounded-lg border text-xs ${
            feedback.ok
              ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-200'
              : 'bg-rose-950/40 border-rose-500/30 text-rose-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.ok ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-slate-400 hover:text-slate-200 font-mono cursor-pointer"
          >
            cerrar
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
        {[
          {
            id: 'inventario' as const,
            label: 'Inventario y Descubrimiento',
            icon: FolderSearch,
          },
          {
            id: 'conexiones' as const,
            label: 'Configuración y Conexiones',
            icon: GitBranch,
          },
          {
            id: 'ejecucion' as const,
            label: 'Ejecución y Protección M58',
            icon: Play,
          },
          {
            id: 'exportacion' as const,
            label: 'Auditoría y Exportación JSON',
            icon: FileJson,
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-slate-800 text-cyan-300 border border-cyan-500/40'
                  : 'bg-slate-950/50 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: INVENTARIO Y DESCUBRIMIENTO */}
      {activeTab === 'inventario' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar por ruta, clase o función AST..."
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(['all', 'python', 'typescript', 'javascript'] as const).map((rt) => (
                <button
                  key={rt}
                  type="button"
                  onClick={() => setRuntimeFilter(rt)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono cursor-pointer border ${
                    runtimeFilter === rt
                      ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {rt === 'all' ? 'Todos' : rt}
                </button>
              ))}
            </div>
          </div>

          {!inventory ? (
            <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-8 text-center space-y-3">
              <FolderSearch className="w-8 h-8 text-cyan-400 mx-auto" />
              <div className="text-sm font-medium text-slate-200">
                Aún no se ha ejecutado el descubrimiento de archivos
              </div>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Pulsa <span className="text-cyan-300 font-semibold">Escanear Proyecto</span> para
                indexar los archivos Python, TypeScript y JavaScript del repositorio sin
                importar ni modificar los motores originales.
              </p>
              <button
                type="button"
                onClick={handleScan}
                disabled={isScanning}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Ejecutar PhotonicDiscovery.discover()</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* File List */}
              <div className="lg:col-span-2 bg-slate-950/60 border border-slate-800 rounded-lg overflow-hidden">
                <div className="px-4 py-2.5 border-b border-slate-800 flex items-center justify-between text-xs font-mono text-slate-400">
                  <span>Archivos descubiertos ({filteredFiles.length})</span>
                  <span>SHA-256 + AST</span>
                </div>
                <div className="max-h-96 overflow-y-auto divide-y divide-slate-800/70">
                  {filteredFiles.map((file) => {
                    const isSelected = selectedDiscoveredFile?.path === file.path;
                    return (
                      <div
                        key={file.path}
                        onClick={() => setSelectedDiscoveredFile(file)}
                        className={`px-4 py-2.5 flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-slate-800/70'
                            : 'hover:bg-slate-900/80'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <FileCode2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                            <span className="text-xs font-mono text-slate-200 truncate">
                              {file.path}
                            </span>
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-3 text-[11px] font-mono text-slate-500">
                            <span
                              className={
                                file.runtime === 'python'
                                  ? 'text-amber-300'
                                  : file.runtime === 'typescript'
                                  ? 'text-cyan-300'
                                  : 'text-slate-400'
                              }
                            >
                              {file.runtime}
                            </span>
                            <span className="tabular-nums">
                              {(file.size / 1024).toFixed(1)} KB
                            </span>
                            <span>sha256:{file.sha256.slice(0, 10)}</span>
                            {file.inspection && (
                              <span
                                className={
                                  file.inspection.valid_syntax
                                    ? 'text-emerald-400'
                                    : 'text-rose-400'
                                }
                              >
                                {file.inspection.valid_syntax
                                  ? `AST OK (${file.inspection.classes?.length ?? 0}C/${file.inspection.functions?.length ?? 0}F)`
                                  : 'Error Sintaxis'}
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePrefillFromInventory(file);
                          }}
                          className="px-2.5 py-1 rounded text-[11px] font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 shrink-0 cursor-pointer"
                        >
                          + Conectar
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* AST & File Inspector */}
              <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-4 space-y-3">
                <div className="text-xs font-mono font-semibold text-slate-200 border-b border-slate-800 pb-2">
                  Inspector de Archivo y AST
                </div>
                {selectedDiscoveredFile ? (
                  <div className="space-y-3 text-xs">
                    <div>
                      <div className="text-[11px] text-slate-500 font-mono">Ruta</div>
                      <div className="font-mono text-cyan-300 break-all">
                        {selectedDiscoveredFile.path}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <div className="text-[11px] text-slate-500 font-mono">Runtime</div>
                        <div className="font-mono text-slate-200">
                          {selectedDiscoveredFile.runtime}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-slate-500 font-mono">Tamaño</div>
                        <div className="font-mono text-slate-200 tabular-nums">
                          {selectedDiscoveredFile.size} bytes
                        </div>
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-500 font-mono">SHA-256</div>
                      <div className="font-mono text-[11px] text-slate-400 break-all">
                        {selectedDiscoveredFile.sha256}
                      </div>
                    </div>
                    {selectedDiscoveredFile.inspection && (
                      <div className="space-y-2 pt-2 border-t border-slate-800">
                        <div className="text-[11px] text-slate-400 font-mono">
                          Inspección AST Python (
                          {selectedDiscoveredFile.inspection.valid_syntax
                            ? 'Sintaxis Válida'
                            : 'Error'}
                          )
                        </div>
                        {selectedDiscoveredFile.inspection.classes &&
                          selectedDiscoveredFile.inspection.classes.length > 0 && (
                            <div>
                              <div className="text-[11px] text-slate-500 mb-1">Clases:</div>
                              <div className="flex flex-wrap gap-1 font-mono text-[11px] text-amber-300">
                                {selectedDiscoveredFile.inspection.classes.map((c) => (
                                  <span
                                    key={c}
                                    className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800"
                                  >
                                    {c}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        {selectedDiscoveredFile.inspection.functions &&
                          selectedDiscoveredFile.inspection.functions.length > 0 && (
                            <div>
                              <div className="text-[11px] text-slate-500 mb-1">
                                Funciones ({selectedDiscoveredFile.inspection.functions.length}):
                              </div>
                              <div className="max-h-36 overflow-y-auto flex flex-wrap gap-1 font-mono text-[11px] text-emerald-300">
                                {selectedDiscoveredFile.inspection.functions.map((fn) => (
                                  <span
                                    key={fn}
                                    className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800"
                                  >
                                    {fn}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-xs text-slate-500 py-8 text-center">
                    Selecciona un archivo de la lista para ver su SHA-256 e inspección AST.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: CONFIGURACIÓN Y CONEXIONES */}
      {activeTab === 'conexiones' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-950/60 border border-slate-800 rounded-lg p-4">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-slate-200">
                Archivo de configuración:{' '}
                <span className="font-mono text-cyan-300">
                  photonic_integration_config.json
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Define los módulos Python y puentes TypeScript que conectará{' '}
                <span className="font-mono">PhotonicGlobalConnector.connect_all()</span>.
              </p>
            </div>
            <button
              type="button"
              onClick={handleApplyRecommendedConfig}
              disabled={isSavingConfig}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 transition-colors cursor-pointer shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Cargar Config Recomendada (Python + TS + M58)</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Configured Modules List & Connection Report */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-slate-950/60 border border-slate-800 rounded-lg overflow-hidden">
                <div className="px-4 py-2.5 border-b border-slate-800 flex items-center justify-between text-xs font-mono text-slate-300">
                  <span>Módulos Configurados ({config?.modules.length ?? 0})</span>
                  <span>Control de Dependencias</span>
                </div>
                {!config || config.modules.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-500">
                    No hay módulos configurados todavía. Usa{' '}
                    <span className="text-amber-300">Cargar Config Recomendada</span> o añade un
                    módulo en el formulario lateral.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-800/80">
                    {config.modules.map((mod) => {
                      const regEntry = registry?.[mod.module_id];
                      const repEntry = connectionReport?.find(
                        (r) => r.module === mod.module_id
                      );
                      const isProtected =
                        CONNECTOR_2_PROTECTED_IDS.includes(
                          mod.module_id as (typeof CONNECTOR_2_PROTECTED_IDS)[number]
                        ) || Boolean(regEntry?.protected);

                      return (
                        <div
                          key={mod.module_id}
                          className="p-3.5 flex items-start justify-between gap-3"
                        >
                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs font-mono font-semibold text-slate-100">
                                {mod.module_id}
                              </span>
                              <span
                                className={`text-[11px] font-mono ${
                                  mod.runtime === 'python'
                                    ? 'text-amber-300'
                                    : 'text-cyan-300'
                                }`}
                              >
                                [{mod.runtime}]
                              </span>
                              {isProtected && (
                                <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-400">
                                  <Lock className="w-3 h-3" />
                                  PROTEGIDO M58
                                </span>
                              )}
                              {repEntry && (
                                <span
                                  className={`text-[11px] font-mono font-semibold ${
                                    repEntry.status === 'CONNECTED'
                                      ? 'text-emerald-400'
                                      : 'text-rose-400'
                                  }`}
                                >
                                  ● {repEntry.status}
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-slate-300">{mod.name || mod.module_id}</div>
                            <div className="text-[11px] font-mono text-slate-500 break-all">
                              Archivo: {mod.file}
                            </div>
                            <div className="flex flex-wrap gap-3 text-[11px] font-mono text-slate-400">
                              <span>
                                Ops: {(mod.operations ?? ['execute']).join(', ')}
                              </span>
                              {mod.dependencies && mod.dependencies.length > 0 && (
                                <span className="text-cyan-400/80">
                                  Deps: {mod.dependencies.join(', ')}
                                </span>
                              )}
                            </div>
                            {repEntry?.error && (
                              <div className="text-[11px] font-mono text-rose-400">
                                Error: {repEntry.error}
                              </div>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveConfigModule(mod.module_id)}
                            disabled={isSavingConfig}
                            title="Quitar de configuración"
                            className="p-1.5 rounded text-slate-500 hover:text-rose-400 hover:bg-slate-900 cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Add Module Form */}
            <form
              onSubmit={handleAddModuleToConfig}
              className="bg-slate-950/60 border border-slate-800 rounded-lg p-4 space-y-3 h-fit"
            >
              <div className="text-xs font-semibold text-slate-200 flex items-center gap-2 border-b border-slate-800 pb-2">
                <Plus className="w-3.5 h-3.5 text-cyan-400" />
                <span>Agregar Módulo al Conector</span>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">
                  module_id
                </label>
                <input
                  type="text"
                  value={newModId}
                  onChange={(e) => setNewModId(e.target.value)}
                  placeholder="ej: py_mi_motor"
                  className="w-full px-3 py-1.5 rounded bg-slate-900 border border-slate-800 text-xs font-mono text-slate-200"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">
                  Nombre descriptivo
                </label>
                <input
                  type="text"
                  value={newModName}
                  onChange={(e) => setNewModName(e.target.value)}
                  placeholder="Motor Fotónico Independiente"
                  className="w-full px-3 py-1.5 rounded bg-slate-900 border border-slate-800 text-xs text-slate-200"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">
                  Runtime (Adaptador)
                </label>
                <select
                  value={newModRuntime}
                  onChange={(e) =>
                    setNewModRuntime(e.target.value as 'python' | 'typescript')
                  }
                  className="w-full px-3 py-1.5 rounded bg-slate-900 border border-slate-800 text-xs font-mono text-slate-200"
                >
                  <option value="python">python (PythonAdapter)</option>
                  <option value="typescript">typescript (TypeScriptAdapter)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">
                  Ruta del archivo (relativa al proyecto)
                </label>
                <input
                  type="text"
                  value={newModFile}
                  onChange={(e) => setNewModFile(e.target.value)}
                  placeholder="photonic_phonetic_7_5.py"
                  className="w-full px-3 py-1.5 rounded bg-slate-900 border border-slate-800 text-xs font-mono text-slate-200"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">
                  Operaciones (separadas por coma)
                </label>
                <input
                  type="text"
                  value={newModOps}
                  onChange={(e) => setNewModOps(e.target.value)}
                  placeholder="execute"
                  className="w-full px-3 py-1.5 rounded bg-slate-900 border border-slate-800 text-xs font-mono text-slate-200"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">
                  Dependencias (opcional, separadas por coma)
                </label>
                <input
                  type="text"
                  value={newModDeps}
                  onChange={(e) => setNewModDeps(e.target.value)}
                  placeholder="ethics_58"
                  className="w-full px-3 py-1.5 rounded bg-slate-900 border border-slate-800 text-xs font-mono text-slate-200"
                />
              </div>

              <button
                type="submit"
                disabled={isSavingConfig}
                className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Guardar en photonic_integration_config.json</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB 3: EJECUCIÓN CONTROLADA Y PROTECCIÓN M58 */}
      {activeTab === 'ejecucion' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Controlled Execution Console */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-4 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <div className="text-xs font-semibold text-slate-200">
                Ejecución Controlada (PhotonicCentralEngine.execute)
              </div>
              <span className="text-[11px] font-mono text-slate-500">
                PythonAdapter + TypeScriptAdapter
              </span>
            </div>

            {/* Quick Presets */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-mono text-slate-400">
                Pruebas Rápidas Multi-Runtime:
              </div>
              <div className="flex flex-wrap gap-1.5">
                {CONNECTOR_2_QUICK_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setSelectedModuleId(preset.moduleId);
                      setSelectedOperation(preset.operation);
                      setPayloadText(JSON.stringify(preset.payload, null, 2));
                    }}
                    className="px-2.5 py-1 rounded text-[11px] font-mono bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">
                  Módulo Conectado
                </label>
                <select
                  value={selectedModuleId}
                  onChange={(e) => setSelectedModuleId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-slate-200"
                >
                  {connectedModuleIds.length === 0 ? (
                    <option value={selectedModuleId}>
                      {selectedModuleId} (ejecuta --connect primero)
                    </option>
                  ) : (
                    connectedModuleIds.map((id) => (
                      <option key={id} value={id}>
                        {id} [{registry?.[id]?.runtime}]
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">
                  Operación
                </label>
                {selectedRegistryEntry && selectedRegistryEntry.operations.length > 0 ? (
                  <select
                    value={selectedOperation}
                    onChange={(e) => setSelectedOperation(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-slate-200"
                  >
                    {selectedRegistryEntry.operations.map((op) => (
                      <option key={op} value={op}>
                        {op}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    value={selectedOperation}
                    onChange={(e) => setSelectedOperation(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-slate-200"
                  />
                )}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-mono text-slate-400 mb-1">
                Payload JSON
              </label>
              <textarea
                rows={5}
                value={payloadText}
                onChange={(e) => setPayloadText(e.target.value)}
                className="w-full p-3 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-cyan-200 focus:outline-none focus:border-cyan-500/50"
              />
            </div>

            <button
              type="button"
              onClick={handleExecuteModule}
              disabled={isExecuting}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 cursor-pointer disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5" />
              <span>
                {isExecuting
                  ? 'Ejecutando en photonic_global_connector.py...'
                  : 'Ejecutar Operación Controlada'}
              </span>
            </button>

            {execOutput && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-mono text-slate-400">
                  Respuesta de PhotonicCentralEngine:
                </div>
                <pre className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-[11px] font-mono text-emerald-300 overflow-x-auto max-h-64">
                  {JSON.stringify(execOutput, null, 2)}
                </pre>
              </div>
            )}
          </div>

          {/* Module 58 Protection & Adapter Guard Verification */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-4 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Protección Especial del Módulo 58 y Adaptadores</span>
              </div>
              <button
                type="button"
                onClick={handleRunProtectionTests}
                disabled={isTestingProtection}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 cursor-pointer disabled:opacity-50"
              >
                {isTestingProtection ? 'Verificando...' : 'Ejecutar Verificación Real'}
              </button>
            </div>

            <p className="text-xs text-slate-400">
              Verifica directamente en Python 3 las garantías de seguridad de{' '}
              <span className="font-mono text-slate-300">photonic_global_connector.py</span>:
              protección automática de <span className="font-mono">ethics_58</span>, rechazo de
              duplicados, bloqueo de ejecución en módulos no conectados y prevención de path
              traversal en <span className="font-mono">PythonAdapter</span>.
            </p>

            {protectionChecks ? (
              <div className="space-y-2.5">
                {protectionChecks.map((chk) => (
                  <div
                    key={chk.id}
                    className={`p-3 rounded-lg border text-xs ${
                      chk.passed
                        ? 'bg-emerald-950/25 border-emerald-500/30'
                        : 'bg-rose-950/25 border-rose-500/30'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-slate-200">{chk.label}</span>
                      <span
                        className={`font-mono font-semibold ${
                          chk.passed ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {chk.passed ? 'PASS' : 'FAIL'}
                      </span>
                    </div>
                    <div className="mt-1 font-mono text-[11px] text-slate-400">
                      {chk.detail}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 text-center text-xs text-slate-500 border border-dashed border-slate-800 rounded-lg">
                Pulsa <span className="text-cyan-300">Ejecutar Verificación Real</span> para
                probar los controles de seguridad de Módulo 58 y adaptadores.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: AUDITORÍA Y EXPORTACIÓN JSON */}
      {activeTab === 'exportacion' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  'photonic_global_registry.json',
                  'photonic_global_audit.json',
                  'photonic_inventory.json',
                  'photonic_connection_report.json',
                  'photonic_integration_config.json',
                ] as const
              ).map((artifact) => (
                <button
                  key={artifact}
                  type="button"
                  onClick={() => setSelectedArtifact(artifact)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono cursor-pointer border ${
                    selectedArtifact === artifact
                      ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {artifact}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyJson}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer"
              >
                {copiedJson ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{copiedJson ? 'Copiado' : 'Copiar JSON'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleDownloadJson(selectedArtifact, activeExportJson)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Descargar</span>
              </button>
            </div>
          </div>

          <div className="bg-slate-950/80 border border-slate-800 rounded-lg overflow-hidden">
            <div className="px-4 py-2 border-b border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span className="flex items-center gap-1.5">
                <History className="w-3.5 h-3.5 text-cyan-400" />
                <span>
                  {selectedArtifact === 'photonic_integration_config.json'
                    ? selectedArtifact
                    : `${CONNECTOR_2_OUTPUT_DIR}/${selectedArtifact}`}
                </span>
              </span>
              <span className="tabular-nums">{activeExportJson.length} chars</span>
            </div>
            <pre className="p-4 text-[11px] font-mono text-slate-300 overflow-auto max-h-96">
              {activeExportJson}
            </pre>
          </div>
        </div>
      )}
    </section>
  );
};
