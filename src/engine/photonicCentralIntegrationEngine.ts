import { motorCentralPhotonic } from './photonicEngine';
import { globalPhotonicNuclear } from './nuclearPhysicsEngine';
import {
  NuclearIsotope,
  VERIFIED_ATOMIC_MASS_CATALOG,
  globalBindingEngine,
} from './nuclearBindingEngine';
import {
  RADIOACTIVE_ISOTOPE_CATALOG,
  RadioactiveIsotope,
  globalDecayEngine,
} from './nuclearDecayEngine';
import {
  GraphStateDiff,
  MultiscaleGraphExport,
  PhotonicMultiscaleEngine,
  Relation,
  Scale,
  globalPhotonicMultiscale,
} from './multiscaleGraphEngine';
import { globalPhotonicChemistry } from './molecularChemistryEngine';
import { globalCentralMedica } from './centralMedicaEngine';
import { globalHybridSubatomicClock } from './hybridSubatomicClockEngine';
import {
  DecisionStatus58,
  EthicsGatewayResponse58,
  PhotonicDecision58,
  globalEthics58,
} from './ethics58Engine';

// ============================================================
// 1. TIPOS Y ESTRUCTURAS DEL MOTOR CENTRAL DE INTEGRACION
// ============================================================

export type OperationFn = (kwargs?: Record<string, unknown>) => unknown;

export interface RegisteredComponent {
  name: string;
  instance: unknown;
  operations: Record<string, OperationFn>;
  description: string;
  active: boolean;
  defaultArgs?: Record<string, Record<string, unknown>>;
}

export interface ExecutionRecord {
  execution_id: number;
  component: string;
  operation: string;
  timestamp: string;
  success: boolean;
  result_type: string;
  error: string;
}

export interface ExecutionResponse {
  success: boolean;
  execution_id: number;
  component: string;
  operation: string;
  result: unknown;
}

export interface ComponentSummary {
  name: string;
  active: boolean;
  description: string;
  operations: string[];
}

export interface SystemReport {
  project: string;
  system_status: string;
  registered_components: number;
  active_components: number;
  total_executions: number;
  successful_executions: number;
  failed_executions: number;
  components: ComponentSummary[];
}

export interface IntegrationCheckItem {
  component: string;
  instance_available: boolean;
  operations_valid: boolean;
  active: boolean;
  status: 'REGISTERED' | 'INVALID';
}

export interface IntegrationCheckResult {
  integration_valid: boolean;
  system_status: string;
  checks: IntegrationCheckItem[];
}

export interface ModificationCapabilityStatus {
  operation: string;
  target: 'node' | 'property' | 'relation' | 'comparison';
  verified: boolean;
  detail: string;
}

export interface ModificationProbeReport {
  timestamp: string;
  original_preserved: boolean;
  original_nodes_count: number;
  original_edges_count: number;
  sandbox_nodes_before: number;
  sandbox_nodes_after: number;
  sandbox_edges_before: number;
  sandbox_edges_after: number;
  before_state: MultiscaleGraphExport;
  after_state: MultiscaleGraphExport;
  diff: GraphStateDiff;
  operations_executed: ExecutionResponse[];
  history_records_added: ExecutionRecord[];
  common_history_verified: boolean;
  errors_captured: Array<{ operation: string; error: string }>;
  capabilities: ModificationCapabilityStatus[];
}

export interface StructureLifecycleTestReport {
  test_name: string;
  timestamp: string;
  created_verified: boolean;
  modified_verified: boolean;
  deleted_verified: boolean;
  common_history_verified: boolean;
  initial_counts: { nodes: number; edges: number };
  final_counts: { nodes: number; edges: number };
  common_history_records_added: number;
  common_history_operations: string[];
  graph_audit_operations: string[];
  common_history_entries: ExecutionRecord[];
}

export interface ValidatedHistoryEntry extends ExecutionRecord {
  valid_history_entry: boolean;
}

export interface IntegrationTestReport {
  test_name: string;
  passed: boolean;
  node_id: string;
  steps: {
    created: boolean;
    modified: boolean;
    deleted: boolean;
    history_entries_valid: boolean;
  };
  node_count_before: number;
  node_count_after: number;
  history_entries_count: number;
  history_entries: ValidatedHistoryEntry[];
}

// ============================================================
// 2. MODULO 5: PHOTONIC CENTRAL INTEGRATION ENGINE
// ============================================================

export class PhotonicCentralIntegrationEngine {
  public readonly project_name: string;
  public readonly components: Map<string, RegisteredComponent> = new Map();
  public readonly history: ExecutionRecord[] = [];
  public execution_counter = 0;
  public system_status: 'INITIALIZED' | 'READY_FOR_TESTING' | 'INCOMPLETE' = 'INITIALIZED';

  private readonly protectedComponents = new Set<string>(['ethics_58']);
  private listeners: Set<() => void> = new Set();

  constructor(project_name = 'PHOTONIC 40x40') {
    this.project_name = project_name;
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(): void {
    this.listeners.forEach((fn) => fn());
  }

  // --------------------------------------------------
  // 1. REGISTRO DE MODULOS
  // --------------------------------------------------

  register_component(
    name: string,
    instance: unknown,
    operations: Record<string, OperationFn>,
    description = '',
    defaultArgs?: Record<string, Record<string, unknown>>
  ): { registered: boolean; component: string; operations: string[] } {
    const cleanName = name.trim();
    if (!cleanName) {
      throw new Error('El módulo necesita un nombre.');
    }
    if (instance === null || instance === undefined) {
      throw new Error('La instancia del módulo no puede ser nula.');
    }
    const opKeys = Object.keys(operations);
    if (opKeys.length === 0) {
      throw new Error('El módulo debe registrar al menos una operación.');
    }
    for (const opName of opKeys) {
      if (typeof operations[opName] !== 'function') {
        throw new TypeError(`La operación '${opName}' no es ejecutable.`);
      }
    }
    if (this.components.has(cleanName)) {
      throw new Error(`El módulo '${cleanName}' ya está registrado.`);
    }

    this.components.set(cleanName, {
      name: cleanName,
      instance,
      operations,
      description,
      active: true,
      defaultArgs,
    });

    this.notify();
    return {
      registered: true,
      component: cleanName,
      operations: opKeys,
    };
  }

  // --------------------------------------------------
  // 2. ACTIVAR Y DESACTIVAR MODULOS
  // --------------------------------------------------

  set_component_status(name: string, active: boolean): { component: string; active: boolean } {
    const component = this.components.get(name);
    if (!component) {
      throw new Error(`Módulo desconocido: ${name}`);
    }
    if (this.protectedComponents.has(name) && !active) {
      this.execution_counter += 1;
      const execution_id = this.execution_counter;
      const timestamp = new Date().toISOString();
      if (this.components.has('ethics_58')) {
        globalEthics58.process_request({
          module_id: 'central_integration_engine',
          action: 'disable_safety',
          evidence: { target_component: name },
          impact: 'critical',
          confidence: 1.0,
        });
      }
      this._record_execution(
        execution_id,
        name,
        'set_component_status(false)',
        timestamp,
        false,
        'ETHICS_BLOCKED',
        `El módulo protegido '${name}' no puede ser desactivado.`
      );
      throw new Error(`El módulo protegido '${name}' no puede ser desactivado.`);
    }
    component.active = Boolean(active);
    this.notify();
    return {
      component: name,
      active: component.active,
    };
  }

  // --------------------------------------------------
  // 3. CONSULTAR MODULOS DISPONIBLES
  // --------------------------------------------------

  list_components(): ComponentSummary[] {
    const result: ComponentSummary[] = [];
    for (const [name, comp] of this.components.entries()) {
      result.push({
        name,
        active: comp.active,
        description: comp.description,
        operations: Object.keys(comp.operations),
      });
    }
    return result;
  }

  // --------------------------------------------------
  // 4. EJECUCION CENTRALIZADA
  // --------------------------------------------------

  execute(
    component_name: string,
    operation_name: string,
    kwargs: Record<string, unknown> = {}
  ): ExecutionResponse {
    this.execution_counter += 1;
    const execution_id = this.execution_counter;
    const timestamp = new Date().toISOString();

    const component = this.components.get(component_name);
    if (!component) {
      this._record_execution(
        execution_id,
        component_name,
        operation_name,
        timestamp,
        false,
        'ERROR',
        'Módulo no registrado.'
      );
      throw new Error(`Módulo no registrado: ${component_name}`);
    }

    if (!component.active) {
      this._record_execution(
        execution_id,
        component_name,
        operation_name,
        timestamp,
        false,
        'ERROR',
        'Módulo desactivado.'
      );
      throw new Error(`El módulo '${component_name}' está desactivado.`);
    }

    const normalizedOp = operation_name.trim().toLowerCase();
    if (
      component_name !== 'ethics_58' &&
      globalEthics58.ethics.policy.blocked_actions.has(normalizedOp)
    ) {
      const ethicalCheck = globalEthics58.process_request({
        module_id: component_name,
        action: normalizedOp,
        evidence: { kwargs },
        impact: 'critical',
        confidence: 1.0,
      });
      this._record_execution(
        execution_id,
        component_name,
        operation_name,
        timestamp,
        false,
        'ETHICS_BLOCKED',
        `ETHICS_58_BLOCKED: ${ethicalCheck.reasons.join('; ')}`
      );
      throw new Error(
        `Operación '${operation_name}' bloqueada por Módulo 58 (${ethicalCheck.reasons.join('; ')}).`
      );
    }

    const fn = component.operations[operation_name];
    if (typeof fn !== 'function') {
      this._record_execution(
        execution_id,
        component_name,
        operation_name,
        timestamp,
        false,
        'ERROR',
        'Operación no disponible.'
      );
      throw new Error(`Operación '${operation_name}' no disponible en '${component_name}'.`);
    }

    try {
      // El cálculo se delega al módulo especializado sin duplicación.
      const result = fn(kwargs);
      const resultType =
        result === null
          ? 'null'
          : Array.isArray(result)
          ? 'list'
          : typeof result === 'object'
          ? 'dict'
          : typeof result;

      this._record_execution(
        execution_id,
        component_name,
        operation_name,
        timestamp,
        true,
        resultType,
        ''
      );

      return {
        success: true,
        execution_id,
        component: component_name,
        operation: operation_name,
        result,
      };
    } catch (err) {
      const msg = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
      this._record_execution(
        execution_id,
        component_name,
        operation_name,
        timestamp,
        false,
        'ERROR',
        msg
      );
      throw err;
    }
  }

  // --------------------------------------------------
  // 5. HISTORIAL COMUN
  // --------------------------------------------------

  private _record_execution(
    execution_id: number,
    component: string,
    operation: string,
    timestamp: string,
    success: boolean,
    result_type: string,
    error = ''
  ): void {
    this.history.push({
      execution_id,
      component,
      operation,
      timestamp,
      success,
      result_type,
      error,
    });
    this.notify();
  }

  get_history(): ExecutionRecord[] {
    return [...this.history];
  }

  clear_history(): void {
    this.history.length = 0;
    this.notify();
  }

  // --------------------------------------------------
  // 5B. PASARELA ETICA (MODULO 58)
  // --------------------------------------------------

  evaluate_ethical_decision(decision: PhotonicDecision58): EthicsGatewayResponse58 {
    const response = this.execute('ethics_58', 'process_request', { decision });
    return response.result as EthicsGatewayResponse58;
  }

  execute_guarded(
    component_name: string,
    operation_name: string,
    decision: PhotonicDecision58,
    kwargs: Record<string, unknown> = {}
  ): {
    ethical_response: EthicsGatewayResponse58;
    executed: boolean;
    execution_response?: ExecutionResponse;
    error?: string;
  } {
    const ethical_response = this.evaluate_ethical_decision(decision);

    if (
      !ethical_response.authorized ||
      ethical_response.status !== DecisionStatus58.APPROVED ||
      ethical_response.requires_human
    ) {
      this.execution_counter += 1;
      const execution_id = this.execution_counter;
      const timestamp = new Date().toISOString();
      const reasonMsg = `ETHICS_58_${ethical_response.status.toUpperCase()}: ${ethical_response.reasons.join('; ')}`;
      this._record_execution(
        execution_id,
        component_name,
        operation_name,
        timestamp,
        false,
        'ETHICS_DENIED',
        reasonMsg
      );
      return {
        ethical_response,
        executed: false,
        error: reasonMsg,
      };
    }

    const execution_response = this.execute(component_name, operation_name, kwargs);
    return {
      ethical_response,
      executed: true,
      execution_response,
    };
  }

  // --------------------------------------------------
  // 6. ESTADO GENERAL DEL ECOSISTEMA
  // --------------------------------------------------

  system_report(): SystemReport {
    const total = this.history.length;
    const successful = this.history.filter((item) => item.success).length;
    const failed = total - successful;
    let activeCount = 0;
    for (const comp of this.components.values()) {
      if (comp.active) activeCount += 1;
    }

    return {
      project: this.project_name,
      system_status: this.system_status,
      registered_components: this.components.size,
      active_components: activeCount,
      total_executions: total,
      successful_executions: successful,
      failed_executions: failed,
      components: this.list_components(),
    };
  }

  // --------------------------------------------------
  // 7. VERIFICACION DE INTEGRACION
  // --------------------------------------------------

  integration_check(): IntegrationCheckResult {
    const checks: IntegrationCheckItem[] = [];
    for (const [name, comp] of this.components.entries()) {
      const opsValid = Object.values(comp.operations).every((fn) => typeof fn === 'function');
      checks.push({
        component: name,
        instance_available: comp.instance !== null && comp.instance !== undefined,
        operations_valid: opsValid,
        active: comp.active,
        status: opsValid ? 'REGISTERED' : 'INVALID',
      });
    }

    const allValid = checks.length > 0 && checks.every((c) => c.status === 'REGISTERED');
    this.system_status = allValid ? 'READY_FOR_TESTING' : 'INCOMPLETE';
    this.notify();

    return {
      integration_valid: allValid,
      system_status: this.system_status,
      checks,
    };
  }

  // --------------------------------------------------
  // 8. EXPORTACION JSON
  // --------------------------------------------------

  export_report(): string {
    const data = {
      system: this.system_report(),
      integration: this.integration_check(),
      history: this.get_history(),
    };
    return JSON.stringify(data, null, 4);
  }

  // --------------------------------------------------
  // 9. PRUEBA NO DESTRUCTIVA DE MODIFICACION DE DATOS
  // --------------------------------------------------

  run_non_destructive_modification_probe(): ModificationProbeReport {
    const originalBeforeJson = JSON.stringify(globalPhotonicMultiscale.engine.export_graph());
    const historyStartCount = this.history.length;
    const executed: ExecutionResponse[] = [];
    const errorsCaptured: Array<{ operation: string; error: string }> = [];

    // 1. Clonar el grafo original en el sandbox para no alterar los datos originales
    executed.push(this.execute('modulo_4_sandbox_prueba', 'reset_sandbox', {}));
    const snapBeforeRes = this.execute('modulo_4_sandbox_prueba', 'snapshot', {});
    const before_state = snapBeforeRes.result as MultiscaleGraphExport;
    executed.push(snapBeforeRes);

    const rnaNode = before_state.nodes.find((n) => n.name === 'RNA nucleotide');
    const cellRnaNode = before_state.nodes.find((n) => n.name === 'Cellular RNA');
    const carbonNode = before_state.nodes.find((n) => n.name === 'Carbon-14');

    if (!rnaNode || !cellRnaNode || !carbonNode) {
      throw new Error('No se encontraron los nodos de ejemplo necesarios para la prueba.');
    }

    const rnaToCellEdge = before_state.edges.find(
      (e) => e.source === rnaNode.node_id && e.target === cellRnaNode.node_id
    );
    const carbonToRnaEdge = before_state.edges.find(
      (e) => e.source === carbonNode.node_id && e.target === rnaNode.node_id
    );

    // 2. Modificar propiedad existente y añadir una temporal para probar eliminación de propiedad
    executed.push(
      this.execute('modulo_4_sandbox_prueba', 'modify_property', {
        node_id: cellRnaNode.node_id,
        property_name: 'molecule_type',
        new_value: 'RNA - sandbox verified v2',
      })
    );
    executed.push(
      this.execute('modulo_4_sandbox_prueba', 'modify_property', {
        node_id: cellRnaNode.node_id,
        property_name: 'temp_probe_flag',
        new_value: true,
      })
    );
    executed.push(
      this.execute('modulo_4_sandbox_prueba', 'remove_property', {
        node_id: cellRnaNode.node_id,
        property_name: 'temp_probe_flag',
      })
    );

    // 3. Modificar metadatos de nodo (modify_node)
    executed.push(
      this.execute('modulo_4_sandbox_prueba', 'modify_node', {
        node_id: rnaNode.node_id,
        category: 'nucleotide_verified',
      })
    );

    // 4. Añadir nuevo nodo y conectar una relación nueva (add_node + add_relation)
    const addNodeRes = this.execute('modulo_4_sandbox_prueba', 'add_node', {
      name: 'miRNA-21 Regulador',
      scale: Scale.MOLECULAR,
      category: 'non_coding_rna',
      properties: { length_nt: 22, role: 'post_transcriptional_silencing' },
    });
    executed.push(addNodeRes);
    const mirnaNodeId = (addNodeRes.result as { node_id: string }).node_id;

    const addRelRes = this.execute('modulo_4_sandbox_prueba', 'add_relation', {
      source_id: mirnaNodeId,
      target_id: cellRnaNode.node_id,
      relation: Relation.REGULATES,
      properties: { mechanism: 'RISC_binding', trial: true },
    });
    executed.push(addRelRes);

    // 5. Modificar relación existente (modify_relation)
    if (rnaToCellEdge) {
      executed.push(
        this.execute('modulo_4_sandbox_prueba', 'modify_relation', {
          edge_id: rnaToCellEdge.edge_id,
          relation: Relation.COMPOSED_OF,
          properties: { bond: 'phosphodiester_3_5', verified_by: 'Module5' },
        })
      );
    }

    // 6. Eliminar relación existente (remove_relation)
    if (carbonToRnaEdge) {
      executed.push(
        this.execute('modulo_4_sandbox_prueba', 'remove_relation', {
          edge_id: carbonToRnaEdge.edge_id,
        })
      );
    }

    // 7. Añadir y eliminar nodo efímero para comprobar remove_node
    const tempNodeRes = this.execute('modulo_4_sandbox_prueba', 'add_node', {
      name: 'Nodo Temporal Prueba',
      scale: Scale.ATOMIC,
      category: 'transient',
      properties: { ephemeral: true },
    });
    executed.push(tempNodeRes);
    const tempNodeId = (tempNodeRes.result as { node_id: string }).node_id;
    executed.push(
      this.execute('modulo_4_sandbox_prueba', 'remove_node', {
        node_id: tempNodeId,
      })
    );

    // 8. Verificar captura de error controlado al modificar una relación inexistente
    try {
      this.execute('modulo_4_sandbox_prueba', 'remove_relation', {
        edge_id: 'edge-inexistente-prueba',
      });
    } catch (err) {
      errorsCaptured.push({
        operation: 'remove_relation(edge-inexistente-prueba)',
        error: err instanceof Error ? err.message : String(err),
      });
    }

    // 9. Guardar copia del estado posterior y generar comparación exacta
    const snapAfterRes = this.execute('modulo_4_sandbox_prueba', 'snapshot', {});
    const after_state = snapAfterRes.result as MultiscaleGraphExport;
    executed.push(snapAfterRes);

    const diffRes = this.execute('modulo_4_sandbox_prueba', 'compare_states', {
      before_state,
      after_state,
    });
    executed.push(diffRes);
    const diff = diffRes.result as GraphStateDiff;

    const originalAfterJson = JSON.stringify(globalPhotonicMultiscale.engine.export_graph());
    const original_preserved = originalBeforeJson === originalAfterJson;
    const history_records_added = this.history.slice(historyStartCount).map((r) => ({ ...r }));

    const capabilities: ModificationCapabilityStatus[] = [
      {
        operation: 'add_node',
        target: 'node',
        verified: diff.nodes_added.some((n) => n.name === 'miRNA-21 Regulador'),
        detail: 'Añadido nodo "miRNA-21 Regulador" en escala molecular',
      },
      {
        operation: 'modify_node',
        target: 'node',
        verified: diff.nodes_modified.some(
          (n) => n.node_id === rnaNode.node_id && Boolean(n.metadata_changes.category)
        ),
        detail: 'Modificada categoría de "RNA nucleotide" → "nucleotide_verified"',
      },
      {
        operation: 'remove_node',
        target: 'node',
        verified: !after_state.nodes.some((n) => n.node_id === tempNodeId),
        detail: 'Creado y eliminado nodo efímero sin residuos en el grafo',
      },
      {
        operation: 'modify_property',
        target: 'property',
        verified: diff.nodes_modified.some(
          (n) =>
            n.node_id === cellRnaNode.node_id &&
            n.property_changes.some(
              (p) => p.property === 'molecule_type' && p.change === 'MODIFIED'
            )
        ),
        detail: 'Modificada propiedad molecule_type en "Cellular RNA"',
      },
      {
        operation: 'remove_property',
        target: 'property',
        verified: after_state.history
          .slice(before_state.history.length)
          .some((h) => h.operation === 'REMOVE_PROPERTY'),
        detail: 'Añadida y eliminada propiedad temporal temp_probe_flag con traza en auditoría',
      },
      {
        operation: 'add_relation',
        target: 'relation',
        verified: diff.relations_added.some((r) => r.source === mirnaNodeId),
        detail: 'Añadida relación miRNA-21 Regulador --regulates--> Cellular RNA',
      },
      {
        operation: 'modify_relation',
        target: 'relation',
        verified: Boolean(
          rnaToCellEdge &&
            diff.relations_modified.some((r) => r.edge_id === rnaToCellEdge.edge_id)
        ),
        detail: 'Modificada relación RNA nucleotide → Cellular RNA (contains → composed_of)',
      },
      {
        operation: 'remove_relation',
        target: 'relation',
        verified: Boolean(
          carbonToRnaEdge &&
            diff.relations_removed.some((r) => r.edge_id === carbonToRnaEdge.edge_id)
        ),
        detail: 'Eliminada relación directa Carbon-14 → RNA nucleotide sin eliminar nodos',
      },
      {
        operation: 'compare_states',
        target: 'comparison',
        verified:
          diff.nodes_added.length > 0 &&
          diff.nodes_modified.length > 0 &&
          diff.relations_added.length > 0 &&
          diff.relations_removed.length > 0,
        detail: 'Comparación exacta entre copia before_state y after_state generada',
      },
    ];

    return {
      timestamp: new Date().toISOString(),
      original_preserved,
      original_nodes_count: globalPhotonicMultiscale.engine.nodes.size,
      original_edges_count: globalPhotonicMultiscale.engine.edges.size,
      sandbox_nodes_before: before_state.nodes.length,
      sandbox_nodes_after: after_state.nodes.length,
      sandbox_edges_before: before_state.edges.length,
      sandbox_edges_after: after_state.edges.length,
      before_state,
      after_state,
      diff,
      operations_executed: executed,
      history_records_added,
      common_history_verified:
        history_records_added.length === executed.length + errorsCaptured.length,
      errors_captured: errorsCaptured,
      capabilities,
    };
  }

  // --------------------------------------------------
  // 10. TEST DE CICLO CREAR -> MODIFICAR -> ELIMINAR
  // --------------------------------------------------

  run_structure_lifecycle_test(): StructureLifecycleTestReport {
    this.execute('modulo_4_sandbox_prueba', 'reset_sandbox', {});
    const snapInitial = this.execute('modulo_4_sandbox_prueba', 'snapshot', {})
      .result as MultiscaleGraphExport;
    const initialNodes = snapInitial.nodes.length;
    const initialEdges = snapInitial.edges.length;
    const initialGraphHistoryLen = snapInitial.history.length;
    const historyStartCount = this.history.length;

    // 1. CREACION
    const nodeARes = this.execute('modulo_4_sandbox_prueba', 'add_node', {
      name: 'Estructura Prueba ATP',
      scale: Scale.MOLECULAR,
      category: 'cofactor',
      properties: { formula: 'C10H16N5O13P3', estado: 'inicial' },
    });
    const nodeAId = (nodeARes.result as { node_id: string }).node_id;

    const nodeBRes = this.execute('modulo_4_sandbox_prueba', 'add_node', {
      name: 'Enzima Quinasa Prueba',
      scale: Scale.CELLULAR,
      category: 'enzyme',
      properties: { activa: true },
    });
    const nodeBId = (nodeBRes.result as { node_id: string }).node_id;

    const edgeRes = this.execute('modulo_4_sandbox_prueba', 'add_relation', {
      source_id: nodeAId,
      target_id: nodeBId,
      relation: Relation.INTERACTS_WITH,
      properties: { fase: 'creacion' },
    });
    const edgeId = (edgeRes.result as { edge_id: string }).edge_id;

    const snapCreated = this.execute('modulo_4_sandbox_prueba', 'snapshot', {})
      .result as MultiscaleGraphExport;
    const created_verified =
      snapCreated.nodes.some((n) => n.node_id === nodeAId) &&
      snapCreated.nodes.some((n) => n.node_id === nodeBId) &&
      snapCreated.edges.some((e) => e.edge_id === edgeId);

    // 2. MODIFICACION
    this.execute('modulo_4_sandbox_prueba', 'modify_property', {
      node_id: nodeAId,
      property_name: 'estado',
      new_value: 'modificada',
    });
    this.execute('modulo_4_sandbox_prueba', 'modify_node', {
      node_id: nodeAId,
      category: 'cofactor_verificado',
    });
    this.execute('modulo_4_sandbox_prueba', 'modify_relation', {
      edge_id: edgeId,
      relation: Relation.REGULATES,
      properties: { fase: 'modificacion', afinidad: 'alta' },
    });

    const snapModified = this.execute('modulo_4_sandbox_prueba', 'snapshot', {})
      .result as MultiscaleGraphExport;
    const modifiedNodeA = snapModified.nodes.find((n) => n.node_id === nodeAId);
    const modifiedEdge = snapModified.edges.find((e) => e.edge_id === edgeId);
    const modified_verified =
      modifiedNodeA?.properties?.estado === 'modificada' &&
      modifiedNodeA?.category === 'cofactor_verificado' &&
      modifiedEdge?.relation === Relation.REGULATES;

    // 3. ELIMINACION
    this.execute('modulo_4_sandbox_prueba', 'remove_relation', {
      edge_id: edgeId,
    });
    this.execute('modulo_4_sandbox_prueba', 'remove_node', {
      node_id: nodeAId,
    });
    this.execute('modulo_4_sandbox_prueba', 'remove_node', {
      node_id: nodeBId,
    });

    const snapFinal = this.execute('modulo_4_sandbox_prueba', 'snapshot', {})
      .result as MultiscaleGraphExport;
    const deleted_verified =
      !snapFinal.nodes.some((n) => n.node_id === nodeAId) &&
      !snapFinal.nodes.some((n) => n.node_id === nodeBId) &&
      !snapFinal.edges.some((e) => e.edge_id === edgeId) &&
      snapFinal.nodes.length === initialNodes &&
      snapFinal.edges.length === initialEdges;

    // 4. VERIFICACION DEL HISTORIAL COMUN
    const common_history_entries = this.history
      .slice(historyStartCount)
      .map((r) => ({ ...r }));
    const common_history_operations = common_history_entries.map(
      (r) => r.operation
    );
    const requiredOps = [
      'add_node',
      'add_node',
      'add_relation',
      'modify_property',
      'modify_node',
      'modify_relation',
      'remove_relation',
      'remove_node',
      'remove_node',
    ];
    const common_history_verified =
      requiredOps.every((op) => common_history_operations.includes(op)) &&
      common_history_entries.every((r) => r.success);

    const graph_audit_operations = snapFinal.history
      .slice(initialGraphHistoryLen)
      .map((h) => h.operation);

    return {
      test_name: 'PhotonicCentralEngine Structure Lifecycle Test',
      timestamp: new Date().toISOString(),
      created_verified,
      modified_verified,
      deleted_verified,
      common_history_verified,
      initial_counts: { nodes: initialNodes, edges: initialEdges },
      final_counts: {
        nodes: snapFinal.nodes.length,
        edges: snapFinal.edges.length,
      },
      common_history_records_added: common_history_entries.length,
      common_history_operations,
      graph_audit_operations,
      common_history_entries,
    };
  }

  // --------------------------------------------------
  // 11. METODO run_integration_test (NODO: CREAR -> MODIFICAR -> ELIMINAR)
  // --------------------------------------------------

  run_integration_test(
    graph_component_name = 'modulo_4_sandbox_prueba'
  ): IntegrationTestReport {
    if (graph_component_name === 'modulo_4_sandbox_prueba') {
      sandboxMultiscaleEngine = globalPhotonicMultiscale.engine.clone_engine();
    }

    const snapInitial = this.execute(graph_component_name, 'export_graph', {})
      .result as MultiscaleGraphExport;
    const node_count_before = snapInitial.nodes.length;
    const historyStartIndex = this.history.length;

    // Paso 1: Creación del nodo
    const createRes = this.execute(graph_component_name, 'add_node', {
      name: 'Nodo Integracion M5',
      scale: Scale.MOLECULAR,
      category: 'integration_probe',
      properties: { estado: 'creado', iteracion: 1 },
    });
    const node_id = (createRes.result as { node_id: string }).node_id;

    const snapCreated = this.execute(graph_component_name, 'export_graph', {})
      .result as MultiscaleGraphExport;
    const createdNode = snapCreated.nodes.find((n) => n.node_id === node_id);
    const created =
      Boolean(createdNode) && createdNode?.properties?.estado === 'creado';

    // Paso 2: Modificación del nodo
    this.execute(graph_component_name, 'modify_property', {
      node_id,
      property_name: 'estado',
      new_value: 'modificado',
    });
    this.execute(graph_component_name, 'modify_node', {
      node_id,
      category: 'integration_probe_updated',
    });

    const snapModified = this.execute(graph_component_name, 'export_graph', {})
      .result as MultiscaleGraphExport;
    const modifiedNode = snapModified.nodes.find((n) => n.node_id === node_id);
    const modified =
      Boolean(modifiedNode) &&
      modifiedNode?.properties?.estado === 'modificado' &&
      modifiedNode?.category === 'integration_probe_updated';

    // Paso 3: Eliminación del nodo
    this.execute(graph_component_name, 'remove_node', { node_id });

    const snapFinal = this.execute(graph_component_name, 'export_graph', {})
      .result as MultiscaleGraphExport;
    const node_count_after = snapFinal.nodes.length;
    const deleted =
      !snapFinal.nodes.some((n) => n.node_id === node_id) &&
      node_count_after === node_count_before;

    // Paso 4: Validar que cada paso generó una entrada válida en this.history
    const generatedRecords = this.history.slice(historyStartIndex);
    const expectedMutationOps = [
      'add_node',
      'export_graph',
      'modify_property',
      'modify_node',
      'export_graph',
      'remove_node',
      'export_graph',
    ];

    let previousId = 0;
    const history_entries: ValidatedHistoryEntry[] = generatedRecords.map(
      (rec, idx) => {
        const idValid =
          typeof rec.execution_id === 'number' && rec.execution_id > previousId;
        previousId = rec.execution_id;
        const compValid = rec.component === graph_component_name;
        const opValid = rec.operation === expectedMutationOps[idx];
        const tsValid =
          typeof rec.timestamp === 'string' &&
          !Number.isNaN(Date.parse(rec.timestamp));
        const statusValid = rec.success === true && rec.error === '';
        const typeValid =
          typeof rec.result_type === 'string' && rec.result_type.length > 0;

        return {
          ...rec,
          valid_history_entry:
            idValid && compValid && opValid && tsValid && statusValid && typeValid,
        };
      }
    );

    const history_entries_valid =
      history_entries.length === expectedMutationOps.length &&
      history_entries.every((e) => e.valid_history_entry);

    return {
      test_name: 'PhotonicCentralEngine.run_integration_test',
      passed: created && modified && deleted && history_entries_valid,
      node_id,
      steps: {
        created,
        modified,
        deleted,
        history_entries_valid,
      },
      node_count_before,
      node_count_after,
      history_entries_count: history_entries.length,
      history_entries,
    };
  }
}

// ============================================================
// 3. INSTANCIA CENTRAL CON REGISTRO DE MOTORES PHOTONIC 40x40
// ============================================================

export const centralIntegrationEngine = new PhotonicCentralIntegrationEngine('PHOTONIC 40x40');

// Módulo 1: Física Nuclear
centralIntegrationEngine.register_component(
  'modulo_1_fisica_nuclear',
  globalPhotonicNuclear.nuclear,
  {
    nuclear_report: (kw = {}) =>
      globalPhotonicNuclear.nuclear.nuclear_report(String(kw.isotope_name ?? 'Carbono-14')),
    evaluate_reaction: (kw = {}) =>
      globalPhotonicNuclear.nuclear.evaluate_reaction(String(kw.reaction_id ?? 'BETA_C14')),
    list_isotopes: () =>
      globalPhotonicNuclear.nuclear.isotopes.list().map((sp) => ({
        name: sp.name,
        mass_number: sp.mass_number,
        atomic_number: sp.atomic_number,
        half_life: sp.half_life,
      })),
  },
  'Módulo 1: Especies nucleares, conservación A/Z y evaluación de reacciones.',
  {
    nuclear_report: { isotope_name: 'Carbono-14' },
    evaluate_reaction: { reaction_id: 'BETA_C14' },
    list_isotopes: {},
  }
);

// Módulo 2: Energía de Enlace Nuclear
centralIntegrationEngine.register_component(
  'modulo_2_energia_enlace',
  globalBindingEngine,
  {
    calculate_verified: (kw = {}) => {
      const sym = String(kw.symbol ?? 'He-4');
      const ref = VERIFIED_ATOMIC_MASS_CATALOG.find((r) => r.symbol === sym);
      if (!ref) {
        throw new Error(`Símbolo '${sym}' no encontrado en el catálogo AME2020.`);
      }
      return globalBindingEngine.calculate(
        new NuclearIsotope(
          ref.name,
          ref.symbol,
          ref.mass_number,
          ref.atomic_number,
          ref.atomic_mass_u
        )
      );
    },
    compare: (kw = {}) =>
      globalBindingEngine.compareDetailed(
        String(kw.first_symbol ?? 'H-2'),
        String(kw.second_symbol ?? 'He-4')
      ),
    compare_many: (kw = {}) => {
      const syms = Array.isArray(kw.symbols)
        ? (kw.symbols as string[])
        : ['H-2', 'He-4', 'C-12', 'Fe-56', 'Ni-62', 'U-235'];
      return globalBindingEngine.compareMany(syms);
    },
    report: () => globalBindingEngine.report(),
  },
  'Módulo 2: Defecto de masa Δm, energía de enlace (MeV/nucleón) y comparación isotópica.',
  {
    calculate_verified: { symbol: 'He-4' },
    compare: { first_symbol: 'H-2', second_symbol: 'He-4' },
    compare_many: { symbols: ['H-2', 'He-4', 'C-12', 'Fe-56', 'Ni-62', 'U-235'] },
    report: {},
  }
);

// Módulo 3: Desintegración Radiactiva y Semividas
centralIntegrationEngine.register_component(
  'modulo_3_desintegracion',
  globalDecayEngine,
  {
    simulate_preset: (kw = {}) => {
      const sym = String(kw.symbol ?? 'C-14');
      const preset = RADIOACTIVE_ISOTOPE_CATALOG.find((p) => p.symbol === sym);
      if (!preset) {
        throw new Error(`Radioisótopo '${sym}' no encontrado en el catálogo.`);
      }
      const iso = new RadioactiveIsotope(
        preset.name,
        preset.symbol,
        preset.mass_number,
        preset.atomic_number,
        preset.half_life_seconds,
        preset.decay_mode
      );
      const n0 = Number(kw.initial_atoms ?? 1_000_000_000_000);
      const halfLives = Number(kw.half_lives ?? 2.0);
      return globalDecayEngine.simulate(iso, n0, halfLives * iso.half_life_seconds);
    },
    report: () => globalDecayEngine.report(),
  },
  'Módulo 3: Constante λ, ley exponencial N(t), actividad en Bq y núcleo hijo.',
  {
    simulate_preset: { symbol: 'C-14', initial_atoms: 1000000000000, half_lives: 2 },
    report: {},
  }
);

// Helper para construir operaciones de grafo sobre una instancia de PhotonicMultiscaleEngine
function buildMultiscaleGraphOperations(getEngine: () => PhotonicMultiscaleEngine) {
  return {
    export_graph: () => getEngine().export_graph(),
    get_related: (kw: Record<string, unknown> = {}) => {
      const eng = getEngine();
      const firstId = Array.from(eng.nodes.keys())[0];
      return eng.get_related(String(kw.node_id ?? firstId));
    },
    compare_by_name: (kw: Record<string, unknown> = {}) => {
      const eng = getEngine();
      const firstName = String(kw.first_name ?? 'RNA nucleotide');
      const secondName = String(kw.second_name ?? 'Cellular RNA');
      const nodes = Array.from(eng.nodes.values());
      const n1 = nodes.find((n) => n.name === firstName);
      const n2 = nodes.find((n) => n.name === secondName);
      if (!n1 || !n2) {
        throw new Error(`Nodos no encontrados: '${firstName}' / '${secondName}'.`);
      }
      return eng.compare_nodes(n1.node_id, n2.node_id);
    },
    add_node: (kw: Record<string, unknown> = {}) => {
      const eng = getEngine();
      const nodeId = eng.add_node(
        String(kw.name ?? 'Estructura Prueba'),
        (kw.scale as Scale) ?? Scale.MOLECULAR,
        String(kw.category ?? 'structure'),
        (kw.properties as Record<string, unknown>) ?? {}
      );
      return { node_id: nodeId, node: eng.nodes.get(nodeId) };
    },
    modify_node: (kw: Record<string, unknown> = {}) => {
      const eng = getEngine();
      const nodeId = String(kw.node_id ?? Array.from(eng.nodes.keys())[0] ?? '');
      return eng.modify_node(nodeId, {
        name: kw.name !== undefined ? String(kw.name) : undefined,
        scale: kw.scale !== undefined ? (kw.scale as Scale) : undefined,
        category: kw.category !== undefined ? String(kw.category) : undefined,
        properties:
          kw.properties !== undefined
            ? (kw.properties as Record<string, unknown>)
            : undefined,
      });
    },
    remove_node: (kw: Record<string, unknown> = {}) => {
      const eng = getEngine();
      const nodeId = String(kw.node_id ?? '');
      eng.remove_node(nodeId);
      return { removed: true, node_id: nodeId };
    },
    modify_property: (kw: Record<string, unknown> = {}) => {
      const eng = getEngine();
      const firstId = Array.from(eng.nodes.keys())[0] ?? '';
      const nodeId = String(kw.node_id ?? firstId);
      const propName = String(kw.property_name ?? 'status');
      eng.modify_property(nodeId, propName, kw.new_value ?? 'verified_by_module5');
      return { node_id: nodeId, properties: eng.nodes.get(nodeId)?.properties };
    },
    remove_property: (kw: Record<string, unknown> = {}) => {
      const eng = getEngine();
      const nodeId = String(kw.node_id ?? '');
      const propName = String(kw.property_name ?? '');
      eng.remove_property(nodeId, propName);
      return { node_id: nodeId, properties: eng.nodes.get(nodeId)?.properties };
    },
    add_relation: (kw: Record<string, unknown> = {}) => {
      const eng = getEngine();
      const keys = Array.from(eng.nodes.keys());
      const sourceId = String(kw.source_id ?? keys[0] ?? '');
      const targetId = String(kw.target_id ?? keys[1] ?? '');
      const relation = (kw.relation as Relation) ?? Relation.INTERACTS_WITH;
      const edgeId = eng.add_relation(
        sourceId,
        targetId,
        relation,
        (kw.properties as Record<string, unknown>) ?? {}
      );
      return { edge_id: edgeId, edge: eng.edges.get(edgeId) };
    },
    modify_relation: (kw: Record<string, unknown> = {}) => {
      const eng = getEngine();
      const firstEdgeId = Array.from(eng.edges.keys())[0] ?? '';
      const edgeId = String(kw.edge_id ?? firstEdgeId);
      return eng.modify_relation(edgeId, {
        relation: kw.relation !== undefined ? (kw.relation as Relation) : undefined,
        source: kw.source_id !== undefined ? String(kw.source_id) : undefined,
        target: kw.target_id !== undefined ? String(kw.target_id) : undefined,
        properties:
          kw.properties !== undefined
            ? (kw.properties as Record<string, unknown>)
            : undefined,
      });
    },
    remove_relation: (kw: Record<string, unknown> = {}) => {
      const eng = getEngine();
      const edgeId = String(kw.edge_id ?? '');
      return { removed: eng.remove_relation(edgeId) };
    },
    compare_states: (kw: Record<string, unknown> = {}) => {
      const before = kw.before_state as MultiscaleGraphExport;
      const after = kw.after_state as MultiscaleGraphExport;
      if (!before || !after) {
        throw new Error('Se requieren before_state y after_state para comparar.');
      }
      return PhotonicMultiscaleEngine.compare_graph_states(before, after);
    },
  };
}

// Módulo 4: Grafo Multiescala y Energía (en vivo)
centralIntegrationEngine.register_component(
  'modulo_4_grafo_multiescala',
  globalPhotonicMultiscale.engine,
  buildMultiscaleGraphOperations(() => globalPhotonicMultiscale.engine),
  'Módulo 4: Grafo multiescala (Nuclear → Biomédica), energía, modificación de nodos/propiedades/relaciones y auditoría.',
  {
    export_graph: {},
    compare_by_name: { first_name: 'RNA nucleotide', second_name: 'Cellular RNA' },
    get_related: {},
    add_node: {
      name: 'ATP Biomolecular',
      scale: 'molecular',
      category: 'cofactor',
      properties: { formula: 'C10H16N5O13P3' },
    },
    modify_node: { category: 'biomolecule_verified' },
    modify_property: { property_name: 'molecule_type', new_value: 'RNA - modified via Module 5' },
    remove_property: { property_name: 'temp_flag' },
    add_relation: { relation: 'interacts_with', properties: { source: 'Module 5' } },
    modify_relation: { relation: 'regulates', properties: { verified: true } },
    remove_relation: { edge_id: '' },
    remove_node: { node_id: '' },
    compare_states: {},
  }
);

// Sandbox no destructivo del Módulo 4 para pruebas aisladas sin alterar los datos originales
let sandboxMultiscaleEngine = globalPhotonicMultiscale.engine.clone_engine();

centralIntegrationEngine.register_component(
  'modulo_4_sandbox_prueba',
  sandboxMultiscaleEngine,
  {
    reset_sandbox: () => {
      sandboxMultiscaleEngine = globalPhotonicMultiscale.engine.clone_engine();
      return {
        reset: true,
        nodes: sandboxMultiscaleEngine.nodes.size,
        edges: sandboxMultiscaleEngine.edges.size,
      };
    },
    snapshot: () => sandboxMultiscaleEngine.export_graph(),
    ...buildMultiscaleGraphOperations(() => sandboxMultiscaleEngine),
  },
  'Copia aislada (sandbox) del Módulo 4 para probar modificaciones sin alterar los datos originales.',
  {
    reset_sandbox: {},
    snapshot: {},
    export_graph: {},
  }
);

// Química Molecular
centralIntegrationEngine.register_component(
  'quimica_molecular',
  globalPhotonicChemistry.chemistry,
  {
    list_molecules: () =>
      Array.from(globalPhotonicChemistry.chemistry.molecules.values()).map((mol) => ({
        name: mol.name,
        formula: mol.formula(),
        atoms: mol.atoms.length,
        bonds: mol.bonds.length,
        charge: mol.total_charge(),
      })),
    evaluate_reaction: (kw = {}) =>
      globalPhotonicChemistry.chemistry.evaluate_reaction(
        String(kw.reaction_id ?? 'COMBUSTION_METANO')
      ),
  },
  'Motor Central de Química Molecular: moléculas, valencias y conservación atómica.',
  {
    list_molecules: {},
    evaluate_reaction: { reaction_id: 'COMBUSTION_METANO' },
  }
);

// Central Médica Photonic 40x40
centralIntegrationEngine.register_component(
  'central_medica',
  globalCentralMedica,
  {
    buscar_global: (kw = {}) =>
      globalCentralMedica.buscarConocimiento(String(kw.termino ?? 'mitocondria')),
    resumen_general: () => ({
      totales: globalCentralMedica.getTotalesGenerales(),
      modulos: globalCentralMedica.listarModulos(),
    }),
  },
  'Central Médica Integrada (Módulos 1–5): medicina predictiva, regenerativa, longevidad e IA.',
  {
    buscar_global: { termino: 'mitocondria' },
    resumen_general: {},
  }
);

// Motor Principal Photonic 40x40 (DSP / Bus de Eventos)
centralIntegrationEngine.register_component(
  'motor_principal_dsp',
  motorCentralPhotonic,
  {
    listar_modulos_registrados: () => motorCentralPhotonic.listar_modulos_registrados(),
    listar_eventos: () => motorCentralPhotonic.listar_eventos(),
  },
  'Motor Principal Photonic 40x40: registro de módulos y bus de eventos DSP/SDR.',
  {
    listar_modulos_registrados: {},
    listar_eventos: {},
  }
);

// Reloj Híbrido Subatómico (perf_counter + ciclos computacionales + auditoría UTC)
centralIntegrationEngine.register_component(
  'hybrid_subatomic_clock',
  globalHybridSubatomicClock,
  {
    tick: (kw = {}) =>
      globalHybridSubatomicClock.tick(Number(kw.operations ?? 1)),
    run_batch: (kw = {}) =>
      globalHybridSubatomicClock.runBatch(
        Number(kw.ticks ?? 10),
        Number(kw.operations ?? 1)
      ),
    audit: () => globalHybridSubatomicClock.audit(),
    get_records: (kw = {}) =>
      globalHybridSubatomicClock.getRecords(Number(kw.limit ?? 10)),
    reset: () => globalHybridSubatomicClock.reset(),
  },
  'Reloj Híbrido Subatómico: medición física perf_counter, ciclos discretos y auditoría temporal UTC.',
  {
    tick: { operations: 1 },
    run_batch: { ticks: 10, operations: 1 },
    audit: {},
    get_records: { limit: 10 },
    reset: {},
  }
);

// Módulo 58: Ética, Responsabilidad y Autonomía Limitada
centralIntegrationEngine.register_component(
  'ethics_58',
  globalEthics58,
  {
    process_request: (kw = {}) => {
      const isPlainObj = typeof kw === 'object' && kw !== null && !Array.isArray(kw);
      const payload =
        isPlainObj && 'decision' in kw
          ? (kw.decision as PhotonicDecision58)
          : (kw as unknown as PhotonicDecision58);
      return globalEthics58.process_request(payload);
    },
    get_audit_log: () => globalEthics58.get_audit_log(),
    get_policy: () => ({
      authority_mode: globalEthics58.ethics.authority_mode,
      minimum_confidence: globalEthics58.ethics.policy.minimum_confidence,
      allowed_actions: Array.from(globalEthics58.ethics.policy.allowed_actions),
      human_review_actions: Array.from(
        globalEthics58.ethics.policy.human_review_actions
      ),
      blocked_actions: Array.from(globalEthics58.ethics.policy.blocked_actions),
    }),
    run_self_test: () => globalEthics58.runDefaultTestSuite(),
  },
  'Módulo 58: Ética, responsabilidad, supervisión humana y autonomía limitada (PhotonicCentralEthicsGateway58).',
  {
    process_request: {
      module_id: 'modulo_1_fisica_nuclear',
      action: 'analyze',
      confidence: 0.95,
      impact: 'low',
    },
    get_audit_log: {},
    get_policy: {},
    run_self_test: {},
  }
);

// Verificación inicial y registro en el bus central
centralIntegrationEngine.integration_check();
motorCentralPhotonic.registrar_modulo('central_integration_hub', centralIntegrationEngine);
