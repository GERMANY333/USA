import React, { useEffect, useMemo, useState } from 'react';
import {
  ExecutionResponse,
  IntegrationTestReport,
  ModificationProbeReport,
  StructureLifecycleTestReport,
  centralIntegrationEngine,
} from '../engine/photonicCentralIntegrationEngine';
import { globalPhotonicMultiscale } from '../engine/multiscaleGraphEngine';
import { motorCentralPhotonic } from '../engine/photonicEngine';
import { generatePhotonicCentralIntegrationScript } from '../engine/pythonScriptGenerator';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Cpu,
  Download,
  FileJson,
  FlaskConical,
  History,
  Network,
  Play,
  Plus,
  Power,
  Send,
  ShieldCheck,
  Terminal,
  Trash2,
} from 'lucide-react';

interface PhotonicCentralIntegrationVisualizerProps {
  onOpenPythonModal?: () => void;
}

interface QuickPreset {
  label: string;
  component: string;
  operation: string;
  kwargs: Record<string, unknown>;
}

const QUICK_PRESETS: QuickPreset[] = [
  {
    label: 'M1 · Reporte C-14',
    component: 'modulo_1_fisica_nuclear',
    operation: 'nuclear_report',
    kwargs: { isotope_name: 'Carbono-14' },
  },
  {
    label: 'M2 · B-11 vs U-235',
    component: 'modulo_2_energia_enlace',
    operation: 'compare',
    kwargs: { first_symbol: 'B-11', second_symbol: 'U-235' },
  },
  {
    label: 'M3 · Decay C-14 (2 T½)',
    component: 'modulo_3_desintegracion',
    operation: 'simulate_preset',
    kwargs: { symbol: 'C-14', initial_atoms: 1000000000000, half_lives: 2 },
  },
  {
    label: 'M4 · RNA vs Cellular',
    component: 'modulo_4_grafo_multiescala',
    operation: 'compare_by_name',
    kwargs: { first_name: 'RNA nucleotide', second_name: 'Cellular RNA' },
  },
  {
    label: 'Química · CH₄ + O₂',
    component: 'quimica_molecular',
    operation: 'evaluate_reaction',
    kwargs: { reaction_id: 'COMBUSTION_METANO' },
  },
  {
    label: 'Médica · Mitocondria',
    component: 'central_medica',
    operation: 'buscar_global',
    kwargs: { termino: 'mitocondria' },
  },
  {
    label: 'Bus DSP · Eventos',
    component: 'motor_principal_dsp',
    operation: 'listar_eventos',
    kwargs: {},
  },
  {
    label: 'Reloj Híbrido · Tick',
    component: 'hybrid_subatomic_clock',
    operation: 'tick',
    kwargs: { operations: 1 },
  },
  {
    label: 'Reloj Híbrido · Audit',
    component: 'hybrid_subatomic_clock',
    operation: 'audit',
    kwargs: {},
  },
  {
    label: 'M58 · Ethics Analyze',
    component: 'ethics_58',
    operation: 'process_request',
    kwargs: {
      module_id: 'modulo_1_fisica_nuclear',
      action: 'analyze',
      confidence: 0.95,
      impact: 'low',
    },
  },
];

export const PhotonicCentralIntegrationVisualizer: React.FC<
  PhotonicCentralIntegrationVisualizerProps
> = ({ onOpenPythonModal }) => {
  const engine = centralIntegrationEngine;

  const [tick, setTick] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<
    'consola' | 'prueba_modificacion' | 'modulos' | 'historial' | 'informe'
  >('consola');
  const [probeReport, setProbeReport] = useState<ModificationProbeReport | null>(
    null
  );
  const [lifecycleReport, setLifecycleReport] =
    useState<StructureLifecycleTestReport | null>(null);
  const [integrationTestReport, setIntegrationTestReport] =
    useState<IntegrationTestReport | null>(null);
  const [liveSyncCheck, setLiveSyncCheck] = useState<{
    executedAt: string;
    nodeModified: string;
    edgeAddedId: string;
    nodesBefore: number;
    nodesAfter: number;
    edgesBefore: number;
    edgesAfter: number;
  } | null>(null);

  const [selectedComponent, setSelectedComponent] = useState<string>(
    'modulo_2_energia_enlace'
  );
  const [selectedOperation, setSelectedOperation] = useState<string>('compare');
  const [kwargsText, setKwargsText] = useState<string>(
    JSON.stringify({ first_symbol: 'H-2', second_symbol: 'He-4' }, null, 2)
  );

  const [executionOutput, setExecutionOutput] = useState<{
    ok: boolean;
    response?: ExecutionResponse;
    error?: string;
    component: string;
    operation: string;
  } | null>(null);

  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(
    null
  );
  const [copiedJson, setCopiedJson] = useState<boolean>(false);

  // Custom module registration form
  const [newCompName, setNewCompName] = useState<string>('modulo_diagnostico_lab');
  const [newCompDesc, setNewCompDesc] = useState<string>(
    'Adaptador diagnóstico de laboratorio para pruebas en el Motor Central.'
  );
  const [newCompPreset, setNewCompPreset] = useState<
    'diagnostic' | 'photonic_echo'
  >('diagnostic');

  useEffect(() => {
    const unsub = engine.subscribe(() => setTick((t) => t + 1));
    return unsub;
  }, [engine]);

  const systemReport = useMemo(() => {
    void tick;
    return engine.system_report();
  }, [engine, tick]);

  const integrationCheck = useMemo(() => {
    void tick;
    const checks = Array.from(engine.components.entries()).map(([name, comp]) => {
      const opsValid = Object.values(comp.operations).every(
        (fn) => typeof fn === 'function'
      );
      return {
        component: name,
        instance_available: comp.instance !== null && comp.instance !== undefined,
        operations_valid: opsValid,
        active: comp.active,
        status: (opsValid ? 'REGISTERED' : 'INVALID') as 'REGISTERED' | 'INVALID',
      };
    });
    const allValid =
      checks.length > 0 && checks.every((c) => c.status === 'REGISTERED');
    return {
      integration_valid: allValid,
      system_status: engine.system_status,
      checks,
    };
  }, [engine, tick]);

  const historyList = useMemo(() => {
    void tick;
    return [...engine.get_history()].reverse();
  }, [engine, tick]);

  const reportJson = useMemo(() => {
    void tick;
    const data = {
      system: engine.system_report(),
      integration: {
        integration_valid: integrationCheck.integration_valid,
        system_status: engine.system_status,
        checks: integrationCheck.checks,
      },
      history: engine.get_history(),
    };
    return JSON.stringify(data, null, 4);
  }, [engine, integrationCheck, tick]);

  const currentCompRecord = useMemo(() => {
    void tick;
    return engine.components.get(selectedComponent);
  }, [engine, selectedComponent, tick]);

  const availableOperations = useMemo(() => {
    return currentCompRecord ? Object.keys(currentCompRecord.operations) : [];
  }, [currentCompRecord]);

  const handleSelectComponent = (compName: string) => {
    setSelectedComponent(compName);
    const comp = engine.components.get(compName);
    if (comp) {
      const ops = Object.keys(comp.operations);
      const firstOp = ops[0] ?? '';
      setSelectedOperation(firstOp);
      const defArgs = comp.defaultArgs?.[firstOp] ?? {};
      setKwargsText(JSON.stringify(defArgs, null, 2));
    }
  };

  const handleSelectOperation = (opName: string) => {
    setSelectedOperation(opName);
    const comp = engine.components.get(selectedComponent);
    const defArgs = comp?.defaultArgs?.[opName] ?? {};
    setKwargsText(JSON.stringify(defArgs, null, 2));
  };

  const handleExecute = (
    compOverride?: string,
    opOverride?: string,
    kwargsOverride?: Record<string, unknown>
  ) => {
    const targetComp = compOverride ?? selectedComponent;
    const targetOp = opOverride ?? selectedOperation;

    let parsedKwargs: Record<string, unknown> = {};
    if (kwargsOverride !== undefined) {
      parsedKwargs = kwargsOverride;
      setSelectedComponent(targetComp);
      setSelectedOperation(targetOp);
      setKwargsText(JSON.stringify(kwargsOverride, null, 2));
    } else {
      const trimmed = kwargsText.trim();
      if (trimmed) {
        try {
          const parsed = JSON.parse(trimmed);
          if (
            typeof parsed !== 'object' ||
            parsed === null ||
            Array.isArray(parsed)
          ) {
            setFeedback({
              ok: false,
              text: 'Los parámetros (kwargs) deben ser un objeto JSON válido.',
            });
            return;
          }
          parsedKwargs = parsed as Record<string, unknown>;
        } catch (err) {
          setFeedback({
            ok: false,
            text: `JSON inválido en kwargs: ${err instanceof Error ? err.message : String(err)}`,
          });
          return;
        }
      }
    }

    try {
      const response = engine.execute(targetComp, targetOp, parsedKwargs);
      setExecutionOutput({
        ok: true,
        response,
        component: targetComp,
        operation: targetOp,
      });
      setFeedback({
        ok: true,
        text: `Ejecución #${response.execution_id} completada: ${targetComp}.${targetOp}()`,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setExecutionOutput({
        ok: false,
        error: message,
        component: targetComp,
        operation: targetOp,
      });
      setFeedback({
        ok: false,
        text: `Error registrado en historial común: ${message}`,
      });
    }
  };

  const handleTestControlledError = () => {
    try {
      engine.execute(selectedComponent, 'operacion_inexistente_demo', {});
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setExecutionOutput({
        ok: false,
        error: message,
        component: selectedComponent,
        operation: 'operacion_inexistente_demo',
      });
      setFeedback({
        ok: false,
        text: `Error controlado capturado en ExecutionRecord: ${message}`,
      });
    }
  };

  const handleRunIntegrationCheck = () => {
    const res = engine.integration_check();
    setFeedback({
      ok: res.integration_valid,
      text: `Verificación de integración: ${res.system_status} (${res.checks.length} módulos comprobados).`,
    });
  };

  const handleRunNonDestructiveProbe = () => {
    try {
      const report = engine.run_non_destructive_modification_probe();
      setProbeReport(report);
      setActiveTab('prueba_modificacion');
      setFeedback({
        ok: report.original_preserved && report.common_history_verified,
        text: `Prueba no destructiva completada: ${report.capabilities.filter((c) => c.verified).length}/${report.capabilities.length} capacidades verificadas · Datos originales intactos: ${report.original_preserved ? 'SÍ' : 'NO'}.`,
      });
    } catch (err) {
      setFeedback({
        ok: false,
        text: err instanceof Error ? err.message : String(err),
      });
    }
  };

  const handleRunLifecycleTest = () => {
    try {
      const res = engine.run_structure_lifecycle_test();
      setLifecycleReport(res);
      setActiveTab('prueba_modificacion');
      setFeedback({
        ok:
          res.created_verified &&
          res.modified_verified &&
          res.deleted_verified &&
          res.common_history_verified,
        text: `Test Ciclo Crear→Modificar→Eliminar: creación=${res.created_verified ? 'OK' : 'ERR'}, modificación=${res.modified_verified ? 'OK' : 'ERR'}, eliminación=${res.deleted_verified ? 'OK' : 'ERR'}, historial común=${res.common_history_records_added} registros.`,
      });
    } catch (err) {
      setFeedback({
        ok: false,
        text: err instanceof Error ? err.message : String(err),
      });
    }
  };

  const handleRunIntegrationTest = () => {
    try {
      const res = engine.run_integration_test();
      setIntegrationTestReport(res);
      setActiveTab('prueba_modificacion');
      setFeedback({
        ok: res.passed,
        text: `run_integration_test(): ${res.passed ? 'APROBADO' : 'FALLIDO'} · Nodo ${res.node_id.slice(0, 8)}… (${res.node_count_before}→${res.node_count_after}) · ${res.history_entries_count} entradas válidas en history.`,
      });
    } catch (err) {
      setFeedback({
        ok: false,
        text: err instanceof Error ? err.message : String(err),
      });
    }
  };

  const handleRunLiveVisualizerSyncTest = () => {
    try {
      const nodesBefore = globalPhotonicMultiscale.engine.nodes.size;
      const edgesBefore = globalPhotonicMultiscale.engine.edges.size;

      const cellNode = Array.from(globalPhotonicMultiscale.engine.nodes.values()).find(
        (n) => n.name === 'Cellular RNA'
      );
      const geneNode = Array.from(globalPhotonicMultiscale.engine.nodes.values()).find(
        (n) => n.name === 'Gene expression'
      );

      if (!cellNode || !geneNode) {
        throw new Error('No se encontraron los nodos base en el grafo en vivo.');
      }

      const modTime = new Date().toISOString().slice(11, 19);
      engine.execute('modulo_4_grafo_multiescala', 'modify_property', {
        node_id: cellNode.node_id,
        property_name: 'module5_live_sync',
        new_value: `VERIFIED_${modTime}`,
      });

      const relRes = engine.execute('modulo_4_grafo_multiescala', 'add_relation', {
        source_id: cellNode.node_id,
        target_id: geneNode.node_id,
        relation: 'regulates',
        properties: { triggered_by: 'Module5_Live_Test', time: modTime },
      });
      const addedEdgeId = (relRes.result as { edge_id: string }).edge_id;

      setLiveSyncCheck({
        executedAt: modTime,
        nodeModified: cellNode.name,
        edgeAddedId: addedEdgeId,
        nodesBefore,
        nodesAfter: globalPhotonicMultiscale.engine.nodes.size,
        edgesBefore,
        edgesAfter: globalPhotonicMultiscale.engine.edges.size,
      });

      setFeedback({
        ok: true,
        text: `Modificación en vivo ejecutada desde Módulo 5 sobre '${cellNode.name}' (+1 enlace regulates). Verifica la actualización inmediata arriba en el Visualizador Multiescala.`,
      });
    } catch (err) {
      setFeedback({
        ok: false,
        text: err instanceof Error ? err.message : String(err),
      });
    }
  };

  const handleToggleComponent = (name: string, currentActive: boolean) => {
    try {
      const res = engine.set_component_status(name, !currentActive);
      setFeedback({
        ok: true,
        text: `Módulo '${res.component}' marcado como ${res.active ? 'ACTIVO' : 'INACTIVO'}.`,
      });
    } catch (err) {
      setFeedback({
        ok: false,
        text: err instanceof Error ? err.message : String(err),
      });
    }
  };

  const handleRegisterCustomComponent = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const ops =
        newCompPreset === 'diagnostic'
          ? {
              ping: (kw: Record<string, unknown> = {}) => ({
                status: 'OK',
                project: engine.project_name,
                echo: kw.signal ?? '40x40-COHERENT',
                timestamp: new Date().toISOString(),
              }),
              telemetry: () => ({
                registered_components: engine.components.size,
                system_status: engine.system_status,
                total_executions: engine.history.length,
              }),
            }
          : {
              echo: (kw: Record<string, unknown> = {}) => ({
                channel: kw.channel ?? 'PHOTONIC_528HZ',
                payload: kw.payload ?? { amplitude: 1.0, phase_rad: 0.0 },
              }),
            };

      const defaultArgs =
        newCompPreset === 'diagnostic'
          ? {
              ping: { signal: '40x40-COHERENT' },
              telemetry: {},
            }
          : {
              echo: { channel: 'PHOTONIC_528HZ', payload: { amplitude: 1.0 } },
            };

      const reg = engine.register_component(
        newCompName,
        { kind: newCompPreset, created_at: new Date().toISOString() },
        ops,
        newCompDesc,
        defaultArgs
      );
      engine.integration_check();
      setFeedback({
        ok: true,
        text: `Módulo '${reg.component}' registrado con operaciones: ${reg.operations.join(', ')}.`,
      });
    } catch (err) {
      setFeedback({
        ok: false,
        text: err instanceof Error ? err.message : String(err),
      });
    }
  };

  const handlePublishToDspBus = () => {
    const report = engine.system_report();
    motorCentralPhotonic.receive_event('CENTRAL_INTEGRATION', {
      project: report.project,
      system_status: report.system_status,
      registered_components: report.registered_components,
      active_components: report.active_components,
      total_executions: report.total_executions,
      timestamp: new Date().toISOString(),
    });
    setFeedback({
      ok: true,
      text: `Estado del Motor Central publicado en el bus DSP ('CENTRAL_INTEGRATION'): ${report.registered_components} módulos, ${report.total_executions} ejecuciones.`,
    });
  };

  const handleDownloadPy = () => {
    const code = generatePhotonicCentralIntegrationScript();
    const blob = new Blob([code], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'photonic_central_integration.py';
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
    a.download = 'photonic_central_report.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const lastRecord =
    historyList.length > 0 ? historyList[0] : null;

  return (
    <section
      id="photonic-central-integration-visualizer"
      className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-slate-100 space-y-5"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-cyan-400 shrink-0">
            <Network className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg md:text-xl font-bold tracking-tight text-slate-100">
              Módulo 5: Motor Central de Integración (PhotonicCentralEngine)
            </h2>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mt-1 font-mono tabular-nums">
              <span>Orquestación Central</span>
              <span aria-hidden="true">·</span>
              <span>Registro de Motores Especializados</span>
              <span aria-hidden="true">·</span>
              <span>Historial Común de Ejecución</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRunIntegrationCheck}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 border border-emerald-500/40 cursor-pointer whitespace-nowrap shrink-0"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Verificar Integración</span>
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
            Estado del Sistema
          </div>
          <div
            className={`text-lg font-bold mt-1 ${
              systemReport.system_status === 'READY_FOR_TESTING'
                ? 'text-emerald-300'
                : 'text-amber-300'
            }`}
          >
            {systemReport.system_status}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            Proyecto: {systemReport.project}
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">
            Módulos Registrados
          </div>
          <div className="text-2xl font-bold text-cyan-300 mt-1">
            {systemReport.active_components}
            <span className="text-sm text-slate-400 ml-1">
              / {systemReport.registered_components}
            </span>
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            Activos en el bus central
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">
            Ejecuciones Centrales
          </div>
          <div className="text-2xl font-bold text-slate-100 mt-1">
            {systemReport.total_executions}
            <span className="text-xs text-slate-400 ml-2">
              ({systemReport.successful_executions} OK ·{' '}
              {systemReport.failed_executions} ERR)
            </span>
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            Sin duplicación de cálculos
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">
            Última Operación
          </div>
          <div className="text-sm font-bold text-amber-300 mt-1.5 truncate">
            {lastRecord
              ? `#${lastRecord.execution_id} ${lastRecord.component}.${lastRecord.operation}`
              : 'En espera'}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {lastRecord
              ? lastRecord.success
                ? `Resultado: ${lastRecord.result_type}`
                : `Error: ${lastRecord.error}`
              : 'Seleccione una operación'}
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-950 border border-slate-800 rounded-lg w-fit font-mono text-xs">
        <button
          type="button"
          onClick={() => setActiveTab('consola')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'consola'
              ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/40 font-semibold'
              : 'text-slate-400 hover:text-slate-200 border border-transparent'
          }`}
        >
          <Terminal className="w-3.5 h-3.5" />
          <span>Consola Central (execute)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('prueba_modificacion')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'prueba_modificacion'
              ? 'bg-violet-500/20 text-violet-200 border border-violet-500/40 font-semibold'
              : 'text-slate-400 hover:text-slate-200 border border-transparent'
          }`}
        >
          <FlaskConical className="w-3.5 h-3.5" />
          <span>Prueba de Modificación</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('modulos')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'modulos'
              ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/40 font-semibold'
              : 'text-slate-400 hover:text-slate-200 border border-transparent'
          }`}
        >
          <Cpu className="w-3.5 h-3.5" />
          <span>Módulos y Verificación ({systemReport.registered_components})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('historial')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'historial'
              ? 'bg-amber-500/20 text-amber-200 border border-amber-500/40 font-semibold'
              : 'text-slate-400 hover:text-slate-200 border border-transparent'
          }`}
        >
          <History className="w-3.5 h-3.5" />
          <span>Historial Común ({historyList.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('informe')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'informe'
              ? 'bg-slate-800 text-slate-100 border border-slate-700 font-semibold'
              : 'text-slate-400 hover:text-slate-200 border border-transparent'
          }`}
        >
          <FileJson className="w-3.5 h-3.5" />
          <span>Informe JSON</span>
        </button>
      </div>

      {feedback && (
        <div
          className={`flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl border text-xs font-mono ${
            feedback.ok
              ? 'bg-emerald-950/50 border-emerald-700/60 text-emerald-200'
              : 'bg-rose-950/50 border-rose-700/60 text-rose-200'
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
            className="text-slate-400 hover:text-slate-200 cursor-pointer whitespace-nowrap shrink-0"
          >
            Cerrar
          </button>
        </div>
      )}

      {/* TAB 1: CONSOLA CENTRAL */}
      {activeTab === 'consola' && (
        <div className="space-y-4">
          {/* Quick Presets */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
                Orquestación rápida entre módulos especializados
              </span>
              <button
                type="button"
                onClick={handleTestControlledError}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-mono bg-rose-500/15 hover:bg-rose-500/25 text-rose-200 border border-rose-500/40 cursor-pointer whitespace-nowrap shrink-0"
              >
                <AlertTriangle className="w-3 h-3 text-rose-400" />
                <span>Simular Error Controlado</span>
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {QUICK_PRESETS.map((preset) => (
                <button
                  key={`${preset.component}.${preset.operation}`}
                  type="button"
                  onClick={() =>
                    handleExecute(
                      preset.component,
                      preset.operation,
                      preset.kwargs
                    )
                  }
                  className="px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-900 hover:bg-slate-800 text-cyan-200 border border-slate-700 cursor-pointer whitespace-nowrap shrink-0"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Execution Form & Output */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-5 bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                  Componente Registrado
                </label>
                <select
                  value={selectedComponent}
                  onChange={(e) => handleSelectComponent(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-slate-100 focus:outline-none focus:border-cyan-500"
                >
                  {systemReport.components.map((comp) => (
                    <option key={comp.name} value={comp.name}>
                      {comp.name} ({comp.active ? 'ACTIVO' : 'INACTIVO'})
                    </option>
                  ))}
                </select>
                {currentCompRecord && (
                  <p className="text-[11px] text-slate-400 mt-1.5">
                    {currentCompRecord.description}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                  Operación Delegada
                </label>
                <select
                  value={selectedOperation}
                  onChange={(e) => handleSelectOperation(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-slate-100 focus:outline-none focus:border-cyan-500"
                >
                  {availableOperations.map((op) => (
                    <option key={op} value={op}>
                      {op}()
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                  Argumentos JSON (**kwargs)
                </label>
                <textarea
                  value={kwargsText}
                  onChange={(e) => setKwargsText(e.target.value)}
                  rows={5}
                  spellCheck={false}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-xs font-mono text-cyan-200 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <button
                type="button"
                onClick={() => handleExecute()}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-mono font-semibold bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-100 border border-cyan-500/50 cursor-pointer whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5 text-cyan-300" />
                <span>Ejecutar Operación Central</span>
              </button>
            </div>

            <div className="lg:col-span-7 bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5 mb-3">
                <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
                  Resultado Delegado del Motor Especializado
                </span>
                {executionOutput && (
                  <span
                    className={`px-2 py-0.5 rounded text-[11px] font-mono border ${
                      executionOutput.ok
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                        : 'bg-rose-500/15 text-rose-300 border-rose-500/40'
                    }`}
                  >
                    {executionOutput.ok
                      ? `OK · EXEC #${executionOutput.response?.execution_id}`
                      : 'ERROR CAPTURADO'}
                  </span>
                )}
              </div>

              {!executionOutput ? (
                <div className="flex-1 flex items-center justify-center text-xs font-mono text-slate-500 py-12 text-center">
                  Ejecute una operación desde la consola o use los accesos rápidos para
                  inspeccionar el resultado devuelto por el módulo correspondiente.
                </div>
              ) : executionOutput.ok ? (
                <pre className="flex-1 max-h-[340px] overflow-auto bg-slate-900 border border-slate-800 rounded-lg p-3 text-xs font-mono text-slate-200 leading-relaxed">
                  {JSON.stringify(executionOutput.response, null, 2)}
                </pre>
              ) : (
                <div className="flex-1 bg-rose-950/30 border border-rose-800/60 rounded-lg p-4 text-xs font-mono text-rose-200 space-y-2">
                  <div className="font-bold">
                    Fallo en {executionOutput.component}.{executionOutput.operation}()
                  </div>
                  <div>{executionOutput.error}</div>
                  <div className="text-[11px] text-rose-300/80">
                    El incidente ha quedado registrado en el historial común del Motor Central.
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PRUEBA DE MODIFICACION NO DESTRUCTIVA Y EN VIVO */}
      {activeTab === 'prueba_modificacion' && (
        <div className="space-y-4 font-mono text-xs tabular-nums">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-sm font-bold text-violet-300">
                Auditoría Real de Modificación de Nodos, Propiedades y Relaciones
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5 font-sans">
                Clona la estructura de ejemplo en un sandbox aislado, guarda copia anterior y posterior, compara cada cambio y comprueba el historial común sin alterar los datos originales.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleRunIntegrationTest}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-amber-500/20 hover:bg-amber-500/30 text-amber-100 border border-amber-500/50 cursor-pointer whitespace-nowrap shrink-0"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-amber-300" />
                <span>Ejecutar run_integration_test()</span>
              </button>
              <button
                type="button"
                onClick={handleRunLifecycleTest}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-100 border border-cyan-500/50 cursor-pointer whitespace-nowrap shrink-0"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-cyan-300" />
                <span>Test Crear → Modificar → Eliminar</span>
              </button>
              <button
                type="button"
                onClick={handleRunNonDestructiveProbe}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-violet-500/20 hover:bg-violet-500/30 text-violet-100 border border-violet-500/50 cursor-pointer whitespace-nowrap shrink-0"
              >
                <FlaskConical className="w-3.5 h-3.5 text-violet-300" />
                <span>Ejecutar Prueba No Destructiva (Sandbox)</span>
              </button>
              <button
                type="button"
                onClick={handleRunLiveVisualizerSyncTest}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-100 border border-emerald-500/50 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Play className="w-3.5 h-3.5 text-emerald-300" />
                <span>Probar Reflejo en Vivo (Grafo M4)</span>
              </button>
            </div>
          </div>

          {integrationTestReport && (
            <div className="bg-slate-950 border border-amber-700/60 rounded-xl p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-amber-300">
                  {integrationTestReport.test_name}() —{' '}
                  {integrationTestReport.passed ? 'PASSED' : 'FAILED'}
                </span>
                <span className="text-[11px] text-slate-400">
                  Nodo prueba: {integrationTestReport.node_id.slice(0, 8)}… · Conteo nodos:{' '}
                  {integrationTestReport.node_count_before} → {integrationTestReport.node_count_after}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                <div className="p-2 rounded bg-slate-900 border border-slate-800">
                  <span className="text-slate-400">Creación: </span>
                  <span className={integrationTestReport.steps.created ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
                    {integrationTestReport.steps.created ? 'OK' : 'ERR'}
                  </span>
                </div>
                <div className="p-2 rounded bg-slate-900 border border-slate-800">
                  <span className="text-slate-400">Modificación: </span>
                  <span className={integrationTestReport.steps.modified ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
                    {integrationTestReport.steps.modified ? 'OK' : 'ERR'}
                  </span>
                </div>
                <div className="p-2 rounded bg-slate-900 border border-slate-800">
                  <span className="text-slate-400">Eliminación: </span>
                  <span className={integrationTestReport.steps.deleted ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
                    {integrationTestReport.steps.deleted ? 'OK' : 'ERR'}
                  </span>
                </div>
                <div className="p-2 rounded bg-slate-900 border border-slate-800">
                  <span className="text-slate-400">Entradas history: </span>
                  <span className={integrationTestReport.steps.history_entries_valid ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
                    {integrationTestReport.history_entries_count} válidas
                  </span>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-[11px]">
                  <thead className="border-b border-slate-800 text-slate-400">
                    <tr>
                      <th className="py-1.5 pr-3">Exec ID</th>
                      <th className="py-1.5 pr-3">Operación</th>
                      <th className="py-1.5 pr-3">Tipo</th>
                      <th className="py-1.5 pr-3">Entrada Válida</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {integrationTestReport.history_entries.map((entry) => (
                      <tr key={entry.execution_id}>
                        <td className="py-1.5 pr-3 text-slate-300">#{entry.execution_id}</td>
                        <td className="py-1.5 pr-3 text-cyan-300">{entry.operation}</td>
                        <td className="py-1.5 pr-3 text-slate-400">{entry.result_type}</td>
                        <td className="py-1.5 pr-3">
                          <span className={entry.valid_history_entry ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
                            {entry.valid_history_entry ? 'VALID' : 'INVALID'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {lifecycleReport && (
            <div className="bg-slate-950 border border-cyan-800/60 rounded-xl p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-cyan-300">
                  {lifecycleReport.test_name}
                </span>
                <span className="text-[11px] text-slate-400">
                  Nodos: {lifecycleReport.initial_counts.nodes} → {lifecycleReport.final_counts.nodes} · Enlaces: {lifecycleReport.initial_counts.edges} → {lifecycleReport.final_counts.edges}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                <div className="p-2 rounded bg-slate-900 border border-slate-800">
                  <span className="text-slate-400">Creación: </span>
                  <span className={lifecycleReport.created_verified ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
                    {lifecycleReport.created_verified ? 'VERIFICADA' : 'FALLO'}
                  </span>
                </div>
                <div className="p-2 rounded bg-slate-900 border border-slate-800">
                  <span className="text-slate-400">Modificación: </span>
                  <span className={lifecycleReport.modified_verified ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
                    {lifecycleReport.modified_verified ? 'VERIFICADA' : 'FALLO'}
                  </span>
                </div>
                <div className="p-2 rounded bg-slate-900 border border-slate-800">
                  <span className="text-slate-400">Eliminación: </span>
                  <span className={lifecycleReport.deleted_verified ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
                    {lifecycleReport.deleted_verified ? 'VERIFICADA' : 'FALLO'}
                  </span>
                </div>
                <div className="p-2 rounded bg-slate-900 border border-slate-800">
                  <span className="text-slate-400">Historial Común: </span>
                  <span className={lifecycleReport.common_history_verified ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
                    {lifecycleReport.common_history_records_added} registros
                  </span>
                </div>
              </div>
              <div className="text-[11px] text-slate-300">
                Operaciones registradas en historial común:{' '}
                <span className="text-cyan-200">
                  {lifecycleReport.common_history_operations.join(' → ')}
                </span>
              </div>
            </div>
          )}

          {liveSyncCheck && (
            <div className="bg-emerald-950/30 border border-emerald-700/60 rounded-xl p-4 space-y-1.5">
              <div className="font-bold text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>Sincronización en vivo verificada ({liveSyncCheck.executedAt})</span>
              </div>
              <div className="text-[11px] text-slate-300">
                Propiedad <span className="text-cyan-300">module5_live_sync</span> escrita en{' '}
                <span className="text-slate-100 font-semibold">{liveSyncCheck.nodeModified}</span>{' '}
                y relación <span className="text-amber-300">regulates</span> creada (
                {liveSyncCheck.edgeAddedId.slice(0, 8)}…). Enlaces en el visualizador M4:{' '}
                <span className="text-slate-400">{liveSyncCheck.edgesBefore}</span> →{' '}
                <span className="text-emerald-300 font-bold">{liveSyncCheck.edgesAfter}</span>.
              </div>
            </div>
          )}

          {!probeReport ? (
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-8 text-center text-slate-400">
              Pulsa <span className="text-violet-300 font-semibold">Ejecutar Prueba No Destructiva (Sandbox)</span> para ejecutar el ciclo completo de modificación (nodos, propiedades y relaciones), guardar copias anterior/posterior y verificar el historial común.
            </div>
          ) : (
            <div className="space-y-4">
              {/* Integrity & Metrics Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
                  <div className="text-[11px] uppercase text-slate-400">
                    Datos Originales Intactos
                  </div>
                  <div
                    className={`text-lg font-bold mt-1 ${
                      probeReport.original_preserved ? 'text-emerald-300' : 'text-rose-300'
                    }`}
                  >
                    {probeReport.original_preserved ? 'PRESERVADOS (100%)' : 'ALTERADOS'}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Original: {probeReport.original_nodes_count} nodos · {probeReport.original_edges_count} enlaces
                  </div>
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
                  <div className="text-[11px] uppercase text-slate-400">
                    Sandbox (Antes → Después)
                  </div>
                  <div className="text-lg font-bold text-cyan-300 mt-1">
                    {probeReport.sandbox_nodes_before}→{probeReport.sandbox_nodes_after} Nodos ·{' '}
                    {probeReport.sandbox_edges_before}→{probeReport.sandbox_edges_after} Enlaces
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    +1 nodo neto · +1 / -1 / ~1 enlaces
                  </div>
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
                  <div className="text-[11px] uppercase text-slate-400">
                    Historial Común
                  </div>
                  <div
                    className={`text-lg font-bold mt-1 ${
                      probeReport.common_history_verified ? 'text-emerald-300' : 'text-amber-300'
                    }`}
                  >
                    {probeReport.history_records_added.length} Registros
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {probeReport.operations_executed.length} OK · {probeReport.errors_captured.length} Error controlado
                  </div>
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
                  <div className="text-[11px] uppercase text-slate-400">
                    Auditoría Interna Grafo
                  </div>
                  <div className="text-lg font-bold text-amber-300 mt-1">
                    +{probeReport.diff.history_delta.new_operations.length} Eventos
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {probeReport.diff.history_delta.before_count} → {probeReport.diff.history_delta.after_count} modificaciones
                  </div>
                </div>
              </div>

              {/* Capabilities Checklist */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2.5">
                <div className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
                  Funciones de Modificación Comprobadas (reutilizando Módulo 4)
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  {probeReport.capabilities.map((cap) => (
                    <div
                      key={cap.operation}
                      className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-cyan-300">{cap.operation}()</span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] border ${
                            cap.verified
                              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                              : 'bg-rose-500/15 text-rose-300 border-rose-500/40'
                          }`}
                        >
                          {cap.verified ? 'VERIFICADA' : 'FALLIDA'}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 font-sans">{cap.detail}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Exact Diff: Properties & Relations Changed */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2.5">
                  <div className="text-xs uppercase tracking-wider text-amber-300 font-semibold">
                    Comparación Exacta: Nodos y Propiedades Cambiadas
                  </div>
                  <div className="space-y-2">
                    {probeReport.diff.nodes_added.map((node) => (
                      <div
                        key={node.node_id}
                        className="p-2.5 rounded-lg bg-emerald-950/30 border border-emerald-800/50 text-[11px]"
                      >
                        <div className="font-bold text-emerald-300">
                          [+ NODO AÑADIDO] {node.name} ({node.scale} · {node.category})
                        </div>
                        <div className="text-slate-300 mt-1">
                          Propiedades: {JSON.stringify(node.properties)}
                        </div>
                      </div>
                    ))}
                    {probeReport.diff.nodes_modified.map((nm) => (
                      <div
                        key={nm.node_id}
                        className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px] space-y-1"
                      >
                        <div className="font-bold text-cyan-300">[~ NODO MODIFICADO] {nm.name}</div>
                        {(
                          Object.entries(nm.metadata_changes) as Array<
                            [string, { before: unknown; after: unknown }]
                          >
                        ).map(([field, vals]) => (
                          <div key={field} className="text-slate-300 flex items-center gap-1.5 flex-wrap">
                            <span className="text-slate-400">{field}:</span>
                            <span className="text-rose-300">{String(vals.before)}</span>
                            <ArrowRight className="w-3 h-3 text-slate-500" />
                            <span className="text-emerald-300">{String(vals.after)}</span>
                          </div>
                        ))}
                        {nm.property_changes.map((pc) => (
                          <div key={pc.property} className="text-slate-300 flex items-center gap-1.5 flex-wrap">
                            <span className="text-amber-300">prop.{pc.property} ({pc.change}):</span>
                            <span className="text-rose-300">{JSON.stringify(pc.before)}</span>
                            <ArrowRight className="w-3 h-3 text-slate-500" />
                            <span className="text-emerald-300">{JSON.stringify(pc.after)}</span>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2.5">
                  <div className="text-xs uppercase tracking-wider text-cyan-300 font-semibold">
                    Comparación Exacta: Relaciones Añadidas, Modificadas y Eliminadas
                  </div>
                  <div className="space-y-2">
                    {probeReport.diff.relations_added.map((rel) => (
                      <div
                        key={rel.edge_id}
                        className="p-2.5 rounded-lg bg-emerald-950/30 border border-emerald-800/50 text-[11px]"
                      >
                        <div className="font-bold text-emerald-300">
                          [+ RELACIÓN AÑADIDA] {rel.source_name} —[{rel.relation}]→ {rel.target_name}
                        </div>
                        <div className="text-slate-300 mt-0.5">
                          Propiedades: {JSON.stringify(rel.properties)}
                        </div>
                      </div>
                    ))}
                    {probeReport.diff.relations_modified.map((rm) => (
                      <div
                        key={rm.edge_id}
                        className="p-2.5 rounded-lg bg-amber-950/25 border border-amber-700/50 text-[11px] space-y-1"
                      >
                        <div className="font-bold text-amber-300">
                          [~ RELACIÓN MODIFICADA] {rm.before.source_name} → {rm.before.target_name}
                        </div>
                        <div className="text-slate-300 flex items-center gap-1.5 flex-wrap">
                          <span className="text-rose-300">{rm.before.relation}</span>
                          <ArrowRight className="w-3 h-3 text-slate-500" />
                          <span className="text-emerald-300">{rm.after.relation}</span>
                          <span className="text-slate-400">
                            (campos: {rm.changed_fields.join(', ')})
                          </span>
                        </div>
                        <div className="text-slate-400">
                          Props: {JSON.stringify(rm.before.properties)} → {JSON.stringify(rm.after.properties)}
                        </div>
                      </div>
                    ))}
                    {probeReport.diff.relations_removed.map((rel) => (
                      <div
                        key={rel.edge_id}
                        className="p-2.5 rounded-lg bg-rose-950/30 border border-rose-800/50 text-[11px]"
                      >
                        <div className="font-bold text-rose-300">
                          [- RELACIÓN ELIMINADA] {rel.source_name} —[{rel.relation}]→ {rel.target_name}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Before / After Snapshots Side-by-Side */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                  <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                    Copia Estado Anterior (before_state)
                  </div>
                  <pre className="max-h-56 overflow-auto bg-slate-900 border border-slate-800 rounded-lg p-3 text-[11px] text-slate-300">
                    {JSON.stringify(
                      {
                        nodes: probeReport.before_state.nodes.map((n) => ({
                          name: n.name,
                          category: n.category,
                          properties: n.properties,
                        })),
                        edges: probeReport.before_state.edges.map((e) => ({
                          edge_id: e.edge_id.slice(0, 8),
                          relation: e.relation,
                          properties: e.properties,
                        })),
                      },
                      null,
                      2
                    )}
                  </pre>
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                  <div className="text-[11px] uppercase tracking-wider text-emerald-300 font-semibold">
                    Copia Estado Posterior (after_state)
                  </div>
                  <pre className="max-h-56 overflow-auto bg-slate-900 border border-slate-800 rounded-lg p-3 text-[11px] text-slate-200">
                    {JSON.stringify(
                      {
                        nodes: probeReport.after_state.nodes.map((n) => ({
                          name: n.name,
                          category: n.category,
                          properties: n.properties,
                        })),
                        edges: probeReport.after_state.edges.map((e) => ({
                          edge_id: e.edge_id.slice(0, 8),
                          relation: e.relation,
                          properties: e.properties,
                        })),
                      },
                      null,
                      2
                    )}
                  </pre>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: MODULOS Y VERIFICACION */}
      {activeTab === 'modulos' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-8 space-y-2.5">
            {systemReport.components.map((comp) => {
              const check = integrationCheck.checks.find(
                (c) => c.component === comp.name
              );
              return (
                <div
                  key={comp.name}
                  className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold font-mono text-slate-100">
                        {comp.name}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-mono border ${
                          comp.active
                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                            : 'bg-slate-800 text-slate-400 border-slate-700'
                        }`}
                      >
                        {comp.active ? 'ACTIVO' : 'INACTIVO'}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-mono border ${
                          check?.status === 'REGISTERED'
                            ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40'
                            : 'bg-rose-500/15 text-rose-300 border-rose-500/40'
                        }`}
                      >
                        {check?.status ?? 'REGISTERED'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">{comp.description}</p>
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {comp.operations.map((op) => (
                        <button
                          key={op}
                          type="button"
                          onClick={() => {
                            handleSelectComponent(comp.name);
                            handleSelectOperation(op);
                            setActiveTab('consola');
                          }}
                          className="px-2 py-0.5 rounded text-[11px] font-mono bg-slate-900 hover:bg-slate-800 text-cyan-200 border border-slate-700 cursor-pointer"
                        >
                          {op}()
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleComponent(comp.name, comp.active)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono border cursor-pointer whitespace-nowrap shrink-0 ${
                      comp.active
                        ? 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 border-amber-500/40'
                        : 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 border-emerald-500/40'
                    }`}
                  >
                    <Power className="w-3.5 h-3.5" />
                    <span>{comp.active ? 'Desactivar' : 'Activar'}</span>
                  </button>
                </div>
              );
            })}
          </div>

          <form
            onSubmit={handleRegisterCustomComponent}
            className="lg:col-span-4 bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3 h-fit"
          >
            <div className="flex items-center gap-2 border-b border-slate-800 pb-2.5">
              <Plus className="w-4 h-4 text-emerald-400" />
              <h3 className="text-xs font-mono uppercase tracking-wider text-slate-200 font-semibold">
                Registrar Nuevo Módulo
              </h3>
            </div>

            <div>
              <label className="block text-[11px] font-mono text-slate-400 mb-1">
                Nombre del Componente
              </label>
              <input
                type="text"
                value={newCompName}
                onChange={(e) => setNewCompName(e.target.value)}
                required
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs font-mono text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono text-slate-400 mb-1">
                Descripción
              </label>
              <textarea
                value={newCompDesc}
                onChange={(e) => setNewCompDesc(e.target.value)}
                rows={3}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs font-mono text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono text-slate-400 mb-1">
                Adaptador de Operaciones
              </label>
              <select
                value={newCompPreset}
                onChange={(e) =>
                  setNewCompPreset(e.target.value as 'diagnostic' | 'photonic_echo')
                }
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs font-mono text-slate-100 focus:outline-none focus:border-emerald-500"
              >
                <option value="diagnostic">Diagnóstico (ping, telemetry)</option>
                <option value="photonic_echo">Eco Fotónico (echo)</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-mono font-semibold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-100 border border-emerald-500/40 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Registrar Módulo (register_component)</span>
            </button>
          </form>
        </div>
      )}

      {/* TAB 3: HISTORIAL COMUN */}
      {activeTab === 'historial' && (
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
              Registro Centralizado de Ejecuciones y Errores
            </span>
            <button
              type="button"
              onClick={() => engine.clear_history()}
              disabled={historyList.length === 0}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-slate-300 border border-slate-700 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5 text-rose-400" />
              <span>Limpiar Historial</span>
            </button>
          </div>

          {historyList.length === 0 ? (
            <div className="text-xs font-mono text-slate-500 py-8 text-center">
              El historial común está vacío. Ejecute cualquier operación desde la Consola Central.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse font-mono text-xs tabular-nums">
                <thead>
                  <tr className="border-b border-slate-800 text-[11px] uppercase text-slate-400">
                    <th className="py-2 pr-3">ID</th>
                    <th className="py-2 pr-3">Componente</th>
                    <th className="py-2 pr-3">Operación</th>
                    <th className="py-2 pr-3">Tipo</th>
                    <th className="py-2 pr-3">Estado / Error</th>
                    <th className="py-2">Timestamp (UTC)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {historyList.map((rec) => (
                    <tr key={rec.execution_id} className="hover:bg-slate-900/60">
                      <td className="py-2 pr-3 text-slate-300">
                        #{rec.execution_id}
                      </td>
                      <td className="py-2 pr-3 text-cyan-300">{rec.component}</td>
                      <td className="py-2 pr-3 text-slate-100">{rec.operation}</td>
                      <td className="py-2 pr-3 text-slate-400">
                        {rec.result_type}
                      </td>
                      <td className="py-2 pr-3">
                        {rec.success ? (
                          <span className="px-2 py-0.5 rounded text-[11px] bg-emerald-500/15 text-emerald-300 border border-emerald-500/40">
                            SUCCESS
                          </span>
                        ) : (
                          <span className="text-rose-300">
                            ERROR: {rec.error}
                          </span>
                        )}
                      </td>
                      <td className="py-2 text-slate-400 whitespace-nowrap">
                        {rec.timestamp}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: INFORME JSON */}
      {activeTab === 'informe' && (
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
              Exportación JSON Unificada (export_report)
            </span>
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
          <pre className="max-h-[400px] overflow-auto bg-slate-900 border border-slate-800 rounded-lg p-3 text-xs font-mono text-slate-200 leading-relaxed">
            {reportJson}
          </pre>
        </div>
      )}
    </section>
  );
};
