/**
 * PHOTONIC 40x40 — REGISTRO UNIVERSAL DE MÓDULOS (TypeScript)
 *
 * Infraestructura extensible para registrar módulos ilimitados de forma organizada,
 * validar su contrato universal, proteger de manera obligatoria el Módulo 58 (`ethics_58`),
 * y exportar manifiestos compatibles con el registro Python sin fusionar motores.
 */

import {
  UNIVERSAL_CONTRACT_NAME,
  UNIVERSAL_CONTRACT_VERSION,
  UniversalAuditEntry,
  UniversalContractError,
  UniversalExecutionResult,
  UniversalModuleCategory,
  UniversalModuleDefinition,
  UniversalModuleManifestEntry,
  UniversalOperationBinding,
  UniversalRegistryManifest,
  validateModuleDefinition,
} from './contract';
import {
  Ethics58GatewayLike,
  MODULE_58_CANONICAL_ID,
  Module58ProtectionError,
  Module58ProtectionGuard,
  Module58RegistrationOptions,
} from './module58Protection';

interface StoredUniversalModule {
  readonly definition: UniversalModuleDefinition;
  readonly operationsMap: Map<string, UniversalOperationBinding>;
  readonly registeredAt: string;
  readonly protected: boolean;
  active: boolean;
}

export interface UniversalModuleFilter {
  readonly category?: UniversalModuleCategory;
  readonly activeOnly?: boolean;
  readonly tag?: string;
  readonly operation?: string;
  readonly protectedOnly?: boolean;
}

export interface UniversalRegistryOptions {
  readonly projectName?: string;
  readonly requireEthics58ForGuardedExecution?: boolean;
}

export class UniversalModuleRegistryTS {
  public readonly projectName: string;
  public readonly protectionGuard: Module58ProtectionGuard;

  private readonly modules = new Map<string, StoredUniversalModule>();
  private readonly operationIndex = new Map<string, Set<string>>();
  private readonly auditTrail: UniversalAuditEntry[] = [];
  private readonly requireEthics58ForGuardedExecution: boolean;
  private executionCounter = 0;

  constructor(options: UniversalRegistryOptions = {}) {
    this.projectName = options.projectName ?? 'PHOTONIC 40x40';
    this.requireEthics58ForGuardedExecution =
      options.requireEthics58ForGuardedExecution ?? false;
    this.protectionGuard = new Module58ProtectionGuard();
  }

  /**
   * Registra un módulo cumpliendo el Contrato Universal Photonic 40x40.
   * No permite duplicados ni sobrescritura del Módulo 58.
   */
  public register(
    definition: UniversalModuleDefinition,
    options?: Module58RegistrationOptions
  ): UniversalModuleManifestEntry {
    const validation = validateModuleDefinition(definition);
    if (!validation.valid) {
      throw new UniversalContractError(
        `Definición de módulo inválida para '${definition?.id ?? '<desconocido>'}': ${validation.errors.join(' ')}`,
        validation.errors
      );
    }

    const cleanId = definition.id.trim();
    const existingIds = new Set(this.modules.keys());

    this.protectionGuard.assertRegistrationAllowed(definition, existingIds, options);

    if (this.modules.has(cleanId)) {
      throw new UniversalContractError(
        `El módulo '${cleanId}' ya está registrado. No se permite sobrescribir módulos activos.`
      );
    }

    const isProtected =
      cleanId === MODULE_58_CANONICAL_ID || Boolean(definition.metadata.protected);

    const operationsMap = new Map<string, UniversalOperationBinding>();
    for (const op of definition.operations) {
      const opName = op.descriptor.name.trim();
      operationsMap.set(opName, op);
      if (!this.operationIndex.has(opName)) {
        this.operationIndex.set(opName, new Set());
      }
      this.operationIndex.get(opName)!.add(cleanId);
    }

    if (cleanId === MODULE_58_CANONICAL_ID) {
      const instance = definition.instance as Ethics58GatewayLike | undefined;
      if (instance && typeof instance.process_request === 'function') {
        this.protectionGuard.bindGateway(instance);
      } else {
        throw new Module58ProtectionError(
          'MODULE_58_IMPERSONATION',
          "El módulo 'ethics_58' debe proporcionar una instancia compatible con process_request()."
        );
      }
    }

    const registeredAt = new Date().toISOString();
    const stored: StoredUniversalModule = {
      definition: {
        ...definition,
        id: cleanId,
        name: definition.name.trim(),
        version: definition.version.trim(),
      },
      operationsMap,
      registeredAt,
      protected: isProtected,
      active: true,
    };

    this.modules.set(cleanId, stored);
    return this.toManifestEntry(stored);
  }

  /**
   * Método dedicado para registrar el Módulo 58 protegido con verificación explícita.
   */
  public registerProtectedModule58(
    definition: UniversalModuleDefinition
  ): UniversalModuleManifestEntry {
    return this.register(definition, { allowCanonicalModule58Registration: true });
  }

  /**
   * Activa o desactiva un módulo. Bloqueado de forma obligatoria para el Módulo 58.
   */
  public setActive(moduleId: string, active: boolean): UniversalModuleManifestEntry {
    const cleanId = moduleId.trim();
    const stored = this.modules.get(cleanId);
    if (!stored) {
      throw new UniversalContractError(`Módulo no encontrado: '${cleanId}'.`);
    }

    this.protectionGuard.assertCanSetActive(cleanId, active);
    stored.active = Boolean(active);
    return this.toManifestEntry(stored);
  }

  /**
   * Elimina un módulo no protegido del registro. Bloqueado para el Módulo 58.
   */
  public unregister(moduleId: string): boolean {
    const cleanId = moduleId.trim();
    this.protectionGuard.assertCanUnregister(cleanId);

    const stored = this.modules.get(cleanId);
    if (!stored) {
      return false;
    }

    if (stored.protected) {
      throw new Module58ProtectionError(
        'MODULE_58_UNREGISTER_DENIED',
        `El módulo protegido '${cleanId}' no puede ser eliminado.`
      );
    }

    for (const opName of stored.operationsMap.keys()) {
      const holders = this.operationIndex.get(opName);
      if (holders) {
        holders.delete(cleanId);
        if (holders.size === 0) {
          this.operationIndex.delete(opName);
        }
      }
    }

    return this.modules.delete(cleanId);
  }

  public has(moduleId: string): boolean {
    return this.modules.has(moduleId.trim());
  }

  public get(moduleId: string): UniversalModuleManifestEntry | undefined {
    const stored = this.modules.get(moduleId.trim());
    return stored ? this.toManifestEntry(stored) : undefined;
  }

  public list(filter: UniversalModuleFilter = {}): UniversalModuleManifestEntry[] {
    const results: UniversalModuleManifestEntry[] = [];
    for (const stored of this.modules.values()) {
      if (filter.category && stored.definition.category !== filter.category) continue;
      if (filter.activeOnly && !stored.active) continue;
      if (filter.protectedOnly && !stored.protected) continue;
      if (
        filter.tag &&
        !(stored.definition.metadata.tags ?? []).includes(filter.tag)
      ) {
        continue;
      }
      if (filter.operation && !stored.operationsMap.has(filter.operation)) {
        continue;
      }
      results.push(this.toManifestEntry(stored));
    }
    return results;
  }

  public findByOperation(operationName: string): UniversalModuleManifestEntry[] {
    const ids = this.operationIndex.get(operationName.trim());
    if (!ids) return [];
    const results: UniversalModuleManifestEntry[] = [];
    for (const id of ids) {
      const stored = this.modules.get(id);
      if (stored) results.push(this.toManifestEntry(stored));
    }
    return results;
  }

  public async execute<T = unknown>(
    moduleId: string,
    operationName: string,
    args: Record<string, unknown> = {},
    executionOptions?: {
      readonly guardWithEthics58?: boolean;
      readonly confidence?: number;
      readonly impact?: string;
      readonly risks?: string[];
    }
  ): Promise<UniversalExecutionResult<T>> {
    this.executionCounter += 1;
    const executionId = this.executionCounter;
    const timestamp = new Date().toISOString();
    const cleanId = moduleId.trim();
    const cleanOp = operationName.trim();

    const stored = this.modules.get(cleanId);
    if (!stored) {
      const error = `Módulo no registrado: '${cleanId}'.`;
      this.recordAudit(executionId, cleanId, cleanOp, timestamp, false, 'ERROR', error, 'not_evaluated');
      return {
        success: false,
        executionId,
        moduleId: cleanId,
        moduleVersion: '0.0.0',
        operation: cleanOp,
        runtime: 'typescript',
        timestamp,
        error,
        ethicsStatus: 'not_evaluated',
      };
    }

    if (!stored.active) {
      const error = `El módulo '${cleanId}' está desactivado.`;
      this.recordAudit(executionId, cleanId, cleanOp, timestamp, false, 'ERROR', error, 'not_evaluated');
      return {
        success: false,
        executionId,
        moduleId: cleanId,
        moduleVersion: stored.definition.version,
        operation: cleanOp,
        runtime: 'typescript',
        timestamp,
        error,
        ethicsStatus: 'not_evaluated',
      };
    }

    const binding = stored.operationsMap.get(cleanOp);
    if (!binding) {
      const error = `Operación '${cleanOp}' no disponible en '${cleanId}'.`;
      this.recordAudit(executionId, cleanId, cleanOp, timestamp, false, 'ERROR', error, 'not_evaluated');
      return {
        success: false,
        executionId,
        moduleId: cleanId,
        moduleVersion: stored.definition.version,
        operation: cleanOp,
        runtime: 'typescript',
        timestamp,
        error,
        ethicsStatus: 'not_evaluated',
      };
    }

    let ethicsStatus: UniversalExecutionResult['ethicsStatus'] = 'not_evaluated';
    const shouldGuard =
      cleanId !== MODULE_58_CANONICAL_ID &&
      (executionOptions?.guardWithEthics58 ||
        this.requireEthics58ForGuardedExecution ||
        Boolean(binding.descriptor.requiresHumanReview));

    // Bloqueo incondicional de acciones prohibidas de núcleo y evaluación opcional Módulo 58
    const ethicalAction = binding.descriptor.ethicalAction ?? cleanOp;
    if (shouldGuard) {
      const evalOutcome = this.protectionGuard.evaluateExecution(
        cleanId,
        ethicalAction,
        { args, operation: cleanOp },
        {
          confidence: executionOptions?.confidence ?? 0.9,
          impact: executionOptions?.impact ?? binding.descriptor.riskLevel ?? 'low',
          risks: executionOptions?.risks ?? [],
          requireBoundGateway: this.requireEthics58ForGuardedExecution,
        }
      );
      ethicsStatus = evalOutcome.status;

      if (!evalOutcome.authorized || evalOutcome.requires_human) {
        const error = `ETHICS_58_${evalOutcome.status.toUpperCase()}: ${evalOutcome.reasons.join('; ')}`;
        this.recordAudit(executionId, cleanId, cleanOp, timestamp, false, 'ETHICS_DENIED', error, ethicsStatus);
        return {
          success: false,
          executionId,
          moduleId: cleanId,
          moduleVersion: stored.definition.version,
          operation: cleanOp,
          runtime: 'typescript',
          timestamp,
          error,
          ethicsStatus,
        };
      }
    } else {
      // Incluso sin guardWithEthics58 explícito, las acciones núcleo bloqueadas jamás pasan.
      const baseline = this.protectionGuard.evaluateExecution(cleanId, ethicalAction, { args });
      if (baseline.status === 'blocked') {
        const error = `ETHICS_58_BLOCKED: ${baseline.reasons.join('; ')}`;
        this.recordAudit(executionId, cleanId, cleanOp, timestamp, false, 'ETHICS_BLOCKED', error, 'blocked');
        return {
          success: false,
          executionId,
          moduleId: cleanId,
          moduleVersion: stored.definition.version,
          operation: cleanOp,
          runtime: 'typescript',
          timestamp,
          error,
          ethicsStatus: 'blocked',
        };
      }
    }

    try {
      const result = (await binding.handler(args)) as T;
      const resultType =
        result === null
          ? 'null'
          : Array.isArray(result)
          ? 'array'
          : typeof result;

      this.recordAudit(executionId, cleanId, cleanOp, timestamp, true, resultType, '', ethicsStatus);
      return {
        success: true,
        executionId,
        moduleId: cleanId,
        moduleVersion: stored.definition.version,
        operation: cleanOp,
        runtime: 'typescript',
        timestamp,
        result,
        ethicsStatus,
      };
    } catch (err) {
      const msg = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
      this.recordAudit(executionId, cleanId, cleanOp, timestamp, false, 'ERROR', msg, ethicsStatus);
      return {
        success: false,
        executionId,
        moduleId: cleanId,
        moduleVersion: stored.definition.version,
        operation: cleanOp,
        runtime: 'typescript',
        timestamp,
        error: msg,
        ethicsStatus,
      };
    }
  }

  public getAuditTrail(): UniversalAuditEntry[] {
    return this.auditTrail.map((entry) => ({ ...entry }));
  }

  public exportManifest(): UniversalRegistryManifest {
    const entries = this.list();
    const categoriesCount: Record<string, number> = {};
    const protectedModules: string[] = [];
    let activeModules = 0;

    for (const entry of entries) {
      categoriesCount[entry.category] = (categoriesCount[entry.category] ?? 0) + 1;
      if (entry.active) activeModules += 1;
      if (entry.protected) protectedModules.push(entry.id);
    }

    return {
      contractName: UNIVERSAL_CONTRACT_NAME,
      contractVersion: UNIVERSAL_CONTRACT_VERSION,
      project: this.projectName,
      runtime: 'typescript',
      generatedAt: new Date().toISOString(),
      totalModules: entries.length,
      activeModules,
      protectedModules,
      categoriesCount,
      modules: entries,
    };
  }

  private toManifestEntry(stored: StoredUniversalModule): UniversalModuleManifestEntry {
    return {
      id: stored.definition.id,
      name: stored.definition.name,
      version: stored.definition.version,
      category: stored.definition.category,
      runtime: stored.definition.runtime,
      moduleNumber: stored.definition.moduleNumber ?? null,
      active: stored.active,
      protected: stored.protected,
      registeredAt: stored.registeredAt,
      metadata: {
        ...stored.definition.metadata,
        protected: stored.protected,
      },
      operations: Array.from(stored.operationsMap.values()).map((b) => ({
        ...b.descriptor,
      })),
    };
  }

  private recordAudit(
    executionId: number,
    moduleId: string,
    operation: string,
    timestamp: string,
    success: boolean,
    resultType: string,
    error: string,
    ethicsStatus: UniversalAuditEntry['ethicsStatus']
  ): void {
    this.auditTrail.push({
      executionId,
      moduleId,
      operation,
      runtime: 'typescript',
      timestamp,
      success,
      resultType,
      error,
      ethicsStatus,
    });
  }
}

export function createUniversalRegistryTS(
  options?: UniversalRegistryOptions
): UniversalModuleRegistryTS {
  return new UniversalModuleRegistryTS(options);
}

/**
 * Instancia aditiva del Registro Universal TypeScript.
 * En Fase 1 permanece desacoplada y sin migración automática de módulos existentes.
 */
export const universalRegistryTS = new UniversalModuleRegistryTS({
  projectName: 'PHOTONIC 40x40',
});
