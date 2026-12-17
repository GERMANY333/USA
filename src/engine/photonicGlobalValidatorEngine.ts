import {
  PhotonicCentralIntegrationEngine,
  centralIntegrationEngine,
} from './photonicCentralIntegrationEngine';
import {
  PhotonicMultiscaleEngine,
  globalPhotonicMultiscale,
} from './multiscaleGraphEngine';
import { motorCentralPhotonic } from './photonicEngine';

// =========================================================
// 1. ESCALAS DEL ECOSISTEMA
// =========================================================

export const REQUIRED_SCALES = [
  'NUCLEAR',
  'ATOMIC',
  'MOLECULAR',
  'CELLULAR',
  'BIOMEDICAL',
] as const;

export type RequiredScale = (typeof REQUIRED_SCALES)[number];

export const DEFAULT_EXPECTED_COMPONENTS = [
  'modulo_1_fisica_nuclear',
  'modulo_2_energia_enlace',
  'modulo_3_desintegracion',
  'modulo_4_grafo_multiescala',
  'quimica_molecular',
  'central_medica',
  'motor_principal_dsp',
] as const;

// =========================================================
// 2. RESULTADO DE CADA COMPROBACION
// =========================================================

export interface ValidationCheck {
  name: string;
  success: boolean;
  message: string;
  details: Record<string, unknown>;
}

export interface GlobalValidationReport {
  project: string;
  module: number;
  validation_time: string;
  status: 'PASSED' | 'NEEDS_REVIEW';
  total_checks: number;
  passed: number;
  failed: number;
  read_only_verified: boolean;
  checks: ValidationCheck[];
}

// =========================================================
// 3. MOTOR DE VALIDACION GLOBAL
// =========================================================

export class PhotonicGlobalValidator {
  public readonly central_engine: PhotonicCentralIntegrationEngine | null;
  public readonly graph_engine: PhotonicMultiscaleEngine | null;
  public readonly expected_components: string[];
  public checks: ValidationCheck[] = [];
  public started_at: string | null = null;

  constructor(
    central_engine: PhotonicCentralIntegrationEngine | null = null,
    graph_engine: PhotonicMultiscaleEngine | null = null,
    expected_components?: string[]
  ) {
    this.central_engine = central_engine;
    this.graph_engine = graph_engine;
    this.expected_components =
      expected_components && expected_components.length > 0
        ? [...expected_components]
        : [...DEFAULT_EXPECTED_COMPONENTS];
  }

  // -----------------------------------------------------
  // REGISTRO DE RESULTADOS
  // -----------------------------------------------------

  private _add_check(
    name: string,
    success: boolean,
    message: string,
    details: Record<string, unknown> = {}
  ): void {
    this.checks.push({
      name,
      success: Boolean(success),
      message,
      details,
    });
  }

  // -----------------------------------------------------
  // 4. COMPROBAR MOTOR CENTRAL
  // -----------------------------------------------------

  validate_central_engine(): void {
    if (!this.central_engine) {
      this._add_check(
        'central_engine',
        false,
        'Motor central no proporcionado.'
      );
      return;
    }

    const components = this.central_engine.components;
    if (!(components instanceof Map)) {
      this._add_check(
        'central_engine',
        false,
        'No se encuentra el registro de componentes.'
      );
      return;
    }

    const registered = Array.from(components.keys());
    const active = Array.from(components.entries())
      .filter(([, comp]) => Boolean(comp.active))
      .map(([name]) => name);

    const missing = this.expected_components.filter(
      (name) => !registered.includes(name)
    );

    this._add_check(
      'central_engine',
      missing.length === 0,
      missing.length === 0
        ? 'Componentes esperados registrados.'
        : 'Faltan componentes esperados.',
      {
        registered,
        active,
        missing,
      }
    );
  }

  // -----------------------------------------------------
  // 5. COMPROBAR OPERACIONES DE LOS MODULOS
  // -----------------------------------------------------

  validate_component_operations(): void {
    if (!this.central_engine) return;

    const components = this.central_engine.components;
    const results: Record<
      string,
      {
        operation_count: number;
        invalid_operations: string[];
        valid: boolean;
      }
    > = {};

    for (const [name, component] of components.entries()) {
      const operations = component.operations ?? {};
      const opEntries = Object.entries(operations);
      const invalid = opEntries
        .filter(([, fn]) => typeof fn !== 'function')
        .map(([opName]) => opName);

      results[name] = {
        operation_count: opEntries.length,
        invalid_operations: invalid,
        valid: invalid.length === 0,
      };
    }

    const allValid = Object.values(results).every((item) => item.valid);

    this._add_check(
      'component_operations',
      allValid,
      'Inspección de operaciones finalizada.',
      results
    );
  }

  // -----------------------------------------------------
  // 6. COMPROBAR LAS CINCO ESCALAS
  // -----------------------------------------------------

  validate_scales(): void {
    if (!this.graph_engine) {
      this._add_check(
        'multiscale',
        false,
        'Motor de grafos no proporcionado.'
      );
      return;
    }

    const nodes = this.graph_engine.nodes;
    if (!(nodes instanceof Map)) {
      this._add_check(
        'multiscale',
        false,
        'No se puede inspeccionar el registro de nodos.'
      );
      return;
    }

    const detected = new Set<string>();
    for (const node of nodes.values()) {
      if (node.scale !== undefined && node.scale !== null) {
        detected.add(String(node.scale).toUpperCase());
      }
    }

    const missing = REQUIRED_SCALES.filter((scale) => !detected.has(scale));

    this._add_check(
      'multiscale',
      missing.length === 0,
      missing.length === 0
        ? 'Las cinco escalas están representadas.'
        : 'Hay escalas sin representar.',
      {
        detected_scales: Array.from(detected).sort(),
        missing_scales: [...missing].sort(),
        required_scales: [...REQUIRED_SCALES].sort(),
      }
    );
  }

  // -----------------------------------------------------
  // 7. COMPROBAR INTEGRIDAD DEL GRAFO
  // -----------------------------------------------------

  validate_graph_integrity(): void {
    if (!this.graph_engine) return;

    const nodes = this.graph_engine.nodes;
    const edges = this.graph_engine.edges;

    if (!(nodes instanceof Map) || !(edges instanceof Map)) {
      this._add_check(
        'graph_integrity',
        false,
        'Estructura de nodos o enlaces no reconocida.'
      );
      return;
    }

    const invalidEdges: string[] = [];
    for (const [edgeId, edge] of edges.entries()) {
      if (!nodes.has(edge.source) || !nodes.has(edge.target)) {
        invalidEdges.push(String(edgeId));
      }
    }

    this._add_check(
      'graph_integrity',
      invalidEdges.length === 0,
      invalidEdges.length === 0
        ? 'Todas las relaciones tienen nodos existentes.'
        : 'Se encontraron relaciones inconsistentes.',
      {
        node_count: nodes.size,
        edge_count: edges.size,
        invalid_edges: invalidEdges,
      }
    );
  }

  // -----------------------------------------------------
  // 8. COMPROBAR REGISTROS ENERGETICOS
  // -----------------------------------------------------

  validate_energy_records(): void {
    if (!this.graph_engine) return;

    const nodes = this.graph_engine.nodes;
    let total = 0;
    const incomplete: string[] = [];

    for (const [nodeId, node] of nodes.entries()) {
      const energies = node.energies ?? [];
      for (const energy of energies) {
        total += 1;
        if (!energy.unit || !energy.source || !Number.isFinite(energy.value)) {
          incomplete.push(String(nodeId));
        }
      }
    }

    this._add_check(
      'energy_records',
      incomplete.length === 0,
      incomplete.length === 0
        ? 'Registros energéticos con unidad y fuente.'
        : 'Hay registros energéticos incompletos.',
      {
        total_energy_records: total,
        incomplete_records: incomplete,
      }
    );
  }

  // -----------------------------------------------------
  // 9. COMPROBAR HISTORIAL COMUN
  // -----------------------------------------------------

  validate_history(): void {
    if (!this.central_engine) return;

    const history = this.central_engine.history;
    if (!Array.isArray(history)) {
      this._add_check(
        'common_history',
        false,
        'No se encuentra un historial común válido.'
      );
      return;
    }

    const invalidRecords: number[] = [];
    history.forEach((record, index) => {
      if (
        typeof record.success !== 'boolean' ||
        typeof record.execution_id !== 'number'
      ) {
        invalidRecords.push(index);
      }
    });

    this._add_check(
      'common_history',
      invalidRecords.length === 0,
      invalidRecords.length === 0
        ? 'Historial inspeccionado correctamente.'
        : 'Hay registros incompletos.',
      {
        record_count: history.length,
        invalid_records: invalidRecords,
      }
    );
  }

  // -----------------------------------------------------
  // 10. EJECUTAR VALIDACION GLOBAL
  // -----------------------------------------------------

  run_all(): GlobalValidationReport {
    const graphSnapshotBefore = this.graph_engine
      ? JSON.stringify(this.graph_engine.export_graph())
      : null;

    this.checks = [];
    this.started_at = new Date().toISOString();

    this.validate_central_engine();
    this.validate_component_operations();
    this.validate_scales();
    this.validate_graph_integrity();
    this.validate_energy_records();
    this.validate_history();

    const graphSnapshotAfter = this.graph_engine
      ? JSON.stringify(this.graph_engine.export_graph())
      : null;

    const passed = this.checks.filter((c) => c.success).length;
    const failed = this.checks.length - passed;

    return {
      project: 'PHOTONIC 40x40',
      module: 6,
      validation_time: this.started_at,
      status: failed === 0 && this.checks.length > 0 ? 'PASSED' : 'NEEDS_REVIEW',
      total_checks: this.checks.length,
      passed,
      failed,
      read_only_verified: graphSnapshotBefore === graphSnapshotAfter,
      checks: this.checks.map((c) => ({
        ...c,
        details: JSON.parse(JSON.stringify(c.details)) as Record<string, unknown>,
      })),
    };
  }

  // -----------------------------------------------------
  // 11. EXPORTAR INFORME
  // -----------------------------------------------------

  export_json(): string {
    return JSON.stringify(this.run_all(), null, 4);
  }
}

// =========================================================
// 12. INSTANCIA GLOBAL Y CONEXION AL ECOSISTEMA
// =========================================================

export const globalPhotonicValidator = new PhotonicGlobalValidator(
  centralIntegrationEngine,
  globalPhotonicMultiscale.engine
);

// Registrar Módulo 6 en el Motor Central y en el Bus DSP (solo inspección read-only)
centralIntegrationEngine.register_component(
  'modulo_6_validador_global',
  globalPhotonicValidator,
  {
    run_all: () => globalPhotonicValidator.run_all(),
    export_json: () => globalPhotonicValidator.export_json(),
  },
  'Módulo 6: Validación global del ecosistema (escalas, grafo, energía, operaciones e historial) en modo solo lectura.',
  {
    run_all: {},
    export_json: {},
  }
);

centralIntegrationEngine.integration_check();
motorCentralPhotonic.registrar_modulo('global_validator', globalPhotonicValidator);
