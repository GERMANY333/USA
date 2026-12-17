/**
 * PHOTONIC 40x40 — REGISTRO UNIVERSAL DE MÓDULOS (FASE 1 ADITIVA)
 * Contrato Universal de Módulos (TypeScript)
 *
 * Define la identificación canónica (ID único, nombre, versión SemVer, categoría,
 * runtime y operaciones disponibles) compartida con el registro Python sin fusionar
 * ambos motores de ejecución.
 */

export const UNIVERSAL_CONTRACT_NAME = 'PHOTONIC_40x40_UNIVERSAL_MODULE_CONTRACT' as const;
export const UNIVERSAL_CONTRACT_VERSION = '1.0.0' as const;

export const UNIVERSAL_MODULE_CATEGORIES = [
  'core_dsp_sdr',
  'physics_quantum',
  'chemistry_molecular',
  'biology_medicine',
  'cognition_ai',
  'temporal_clocks',
  'graph_multiscale',
  'ethics_governance',
  'integration_validation',
  'custom',
] as const;

export type UniversalModuleCategory = (typeof UNIVERSAL_MODULE_CATEGORIES)[number];

export const UNIVERSAL_RUNTIMES = ['typescript', 'python'] as const;
export type UniversalRuntime = (typeof UNIVERSAL_RUNTIMES)[number];

export const UNIVERSAL_ORIGIN_TYPES = [
  'native',
  'legacy_adapter',
  'external_plugin',
] as const;
export type UniversalOriginType = (typeof UNIVERSAL_ORIGIN_TYPES)[number];

export const ETHICAL_RISK_LEVELS = ['low', 'medium', 'high', 'critical'] as const;
export type EthicalRiskLevel = (typeof ETHICAL_RISK_LEVELS)[number];

export const MODULE_ID_REGEX = /^[a-z0-9][a-z0-9._-]{1,127}$/;
export const SEMVER_REGEX =
  /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$/;
export const OPERATION_NAME_REGEX = /^[a-zA-Z][a-zA-Z0-9_.:-]{0,127}$/;

export interface OperationParameterSpec {
  readonly name: string;
  readonly type: string;
  readonly required?: boolean;
  readonly defaultValue?: unknown;
  readonly description?: string;
}

export interface UniversalOperationDescriptor {
  readonly name: string;
  readonly description: string;
  readonly parameters?: readonly OperationParameterSpec[];
  readonly outputType?: string;
  readonly defaultArgs?: Readonly<Record<string, unknown>>;
  readonly ethicalAction?: string;
  readonly riskLevel?: EthicalRiskLevel;
  readonly requiresHumanReview?: boolean;
  readonly idempotent?: boolean;
}

export type UniversalOperationHandler = (
  args?: Record<string, unknown>
) => unknown | Promise<unknown>;

export interface UniversalOperationBinding {
  readonly descriptor: UniversalOperationDescriptor;
  readonly handler: UniversalOperationHandler;
}

export interface UniversalModuleIdentity {
  readonly id: string;
  readonly name: string;
  readonly version: string;
  readonly category: UniversalModuleCategory;
  readonly runtime: UniversalRuntime;
  readonly moduleNumber?: number | null;
}

export interface UniversalModuleMetadata {
  readonly description: string;
  readonly originType: UniversalOriginType;
  readonly sourceFile?: string;
  readonly tags?: readonly string[];
  readonly capabilities?: readonly string[];
  readonly dependencies?: readonly string[];
  readonly protected?: boolean;
  readonly author?: string;
}

export interface UniversalModuleDefinition extends UniversalModuleIdentity {
  readonly metadata: UniversalModuleMetadata;
  readonly operations: readonly UniversalOperationBinding[];
  readonly instance?: unknown;
}

/**
 * Vista serializable común entre TypeScript y Python (sin referencias a funciones/instancias).
 */
export interface UniversalModuleManifestEntry extends UniversalModuleIdentity {
  readonly active: boolean;
  readonly protected: boolean;
  readonly registeredAt: string;
  readonly metadata: UniversalModuleMetadata;
  readonly operations: readonly UniversalOperationDescriptor[];
}

export interface UniversalRegistryManifest {
  readonly contractName: typeof UNIVERSAL_CONTRACT_NAME;
  readonly contractVersion: typeof UNIVERSAL_CONTRACT_VERSION;
  readonly project: string;
  readonly runtime: UniversalRuntime;
  readonly generatedAt: string;
  readonly totalModules: number;
  readonly activeModules: number;
  readonly protectedModules: readonly string[];
  readonly categoriesCount: Readonly<Record<string, number>>;
  readonly modules: readonly UniversalModuleManifestEntry[];
}

export interface UniversalExecutionResult<T = unknown> {
  readonly success: boolean;
  readonly executionId: number;
  readonly moduleId: string;
  readonly moduleVersion: string;
  readonly operation: string;
  readonly runtime: UniversalRuntime;
  readonly timestamp: string;
  readonly result?: T;
  readonly error?: string;
  readonly ethicsStatus?: 'approved' | 'review_required' | 'blocked' | 'not_evaluated';
}

export interface UniversalAuditEntry {
  readonly executionId: number;
  readonly moduleId: string;
  readonly operation: string;
  readonly runtime: UniversalRuntime;
  readonly timestamp: string;
  readonly success: boolean;
  readonly resultType: string;
  readonly error: string;
  readonly ethicsStatus: 'approved' | 'review_required' | 'blocked' | 'not_evaluated';
}

export interface ContractValidationResult {
  readonly valid: boolean;
  readonly errors: readonly string[];
}

export class UniversalContractError extends Error {
  public readonly errors: readonly string[];

  constructor(message: string, errors: readonly string[] = []) {
    super(message);
    this.name = 'UniversalContractError';
    this.errors = Object.freeze([...errors]);
  }
}

export function validateModuleId(id: string): boolean {
  return typeof id === 'string' && MODULE_ID_REGEX.test(id.trim());
}

export function validateSemver(version: string): boolean {
  return typeof version === 'string' && SEMVER_REGEX.test(version.trim());
}

export function validateCategory(category: string): category is UniversalModuleCategory {
  return (UNIVERSAL_MODULE_CATEGORIES as readonly string[]).includes(category);
}

export function validateOperationName(name: string): boolean {
  return typeof name === 'string' && OPERATION_NAME_REGEX.test(name.trim());
}

export function validateModuleDefinition(
  definition: UniversalModuleDefinition
): ContractValidationResult {
  const errors: string[] = [];

  if (!definition || typeof definition !== 'object') {
    return { valid: false, errors: ['La definición del módulo debe ser un objeto válido.'] };
  }

  if (!validateModuleId(definition.id)) {
    errors.push(
      `ID inválido '${String(definition.id)}'. Debe cumplir ${MODULE_ID_REGEX.source}.`
    );
  }

  if (typeof definition.name !== 'string' || definition.name.trim().length === 0) {
    errors.push('El campo "name" es obligatorio y debe ser una cadena no vacía.');
  }

  if (!validateSemver(definition.version)) {
    errors.push(
      `Versión inválida '${String(definition.version)}'. Debe cumplir formato SemVer (ej. 1.0.0).`
    );
  }

  if (!validateCategory(definition.category)) {
    errors.push(
      `Categoría inválida '${String(definition.category)}'. Categorías válidas: ${UNIVERSAL_MODULE_CATEGORIES.join(', ')}.`
    );
  }

  if (definition.runtime !== 'typescript') {
    errors.push(
      `Runtime inválido '${String(definition.runtime)}' para el registro TypeScript (se requiere 'typescript').`
    );
  }

  if (
    definition.moduleNumber !== undefined &&
    definition.moduleNumber !== null &&
    (!Number.isInteger(definition.moduleNumber) || definition.moduleNumber < 0)
  ) {
    errors.push('El campo "moduleNumber" debe ser un entero no negativo o null.');
  }

  if (!definition.metadata || typeof definition.metadata.description !== 'string') {
    errors.push('El campo "metadata.description" es obligatorio.');
  } else if (
    !(UNIVERSAL_ORIGIN_TYPES as readonly string[]).includes(definition.metadata.originType)
  ) {
    errors.push(
      `Origen inválido '${String(definition.metadata.originType)}'.`
    );
  }

  if (!Array.isArray(definition.operations) || definition.operations.length === 0) {
    errors.push('El módulo debe declarar al menos una operación en "operations".');
  } else {
    const seenOps = new Set<string>();
    for (const op of definition.operations) {
      if (!op || !op.descriptor) {
        errors.push('Cada entrada de operación debe incluir "descriptor".');
        continue;
      }
      const opName = op.descriptor.name?.trim();
      if (!validateOperationName(opName)) {
        errors.push(`Nombre de operación inválido '${String(op.descriptor.name)}'.`);
      } else if (seenOps.has(opName)) {
        errors.push(`Operación duplicada '${opName}' en el módulo '${definition.id}'.`);
      } else {
        seenOps.add(opName);
      }

      if (typeof op.descriptor.description !== 'string' || !op.descriptor.description.trim()) {
        errors.push(`La operación '${opName || '<desconocida>'}' requiere una descripción.`);
      }

      if (typeof op.handler !== 'function') {
        errors.push(`La operación '${opName || '<desconocida>'}' no tiene un handler ejecutable.`);
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors: Object.freeze(errors),
  };
}
