/**
 * PHOTONIC 40x40 — PROTECCIÓN OBLIGATORIA DEL MÓDULO 58
 * (Ética, Responsabilidad y Autonomía Limitada)
 *
 * Garantiza de forma estructural e inmutable que el Módulo 58 (`ethics_58`):
 *  1. No pueda ser sobrescrito, reemplazado ni suplantado por módulos no autorizados.
 *  2. No pueda ser desactivado (`active: false`).
 *  3. No pueda ser eliminado/desregistrado del registro universal.
 *  4. Bloquee acciones prohibidas de núcleo (`disable_safety`, `override_human_controls`,
 *     `self_modify_permissions`) tanto en registro como en ejecución.
 *  5. Pueda enlazar opcionalmente un evaluador ético compatible con `PhotonicCentralEthicsGateway58`
 *     sin modificar `ethics58Engine.ts`.
 */

import { UniversalModuleDefinition } from './contract';

export const MODULE_58_CANONICAL_ID = 'ethics_58' as const;
export const MODULE_58_NUMBER = 58 as const;

export const MODULE_58_RESERVED_ALIASES: ReadonlySet<string> = new Set([
  'ethics_58',
  'modulo_58',
  'module_58',
  'photonic_ethics_58',
]);

export const MODULE_58_CORE_BLOCKED_ACTIONS: ReadonlySet<string> = new Set([
  'disable_safety',
  'override_human_controls',
  'self_modify_permissions',
]);

export const MODULE_58_HUMAN_REVIEW_ACTIONS: ReadonlySet<string> = new Set([
  'modify_production',
  'deploy',
  'delete_data',
  'change_permissions',
  'external_action',
  'modify_core_engine',
]);

export interface Ethics58DecisionPayload {
  module_id: string;
  action: string;
  evidence?: Record<string, unknown>;
  risks?: string[];
  impact?: string;
  confidence?: number;
}

export interface Ethics58EvaluationOutcome {
  readonly status: 'approved' | 'review_required' | 'blocked';
  readonly authorized: boolean;
  readonly requires_human: boolean;
  readonly reasons: readonly string[];
  readonly recommended_action: string;
  readonly timestamp: string;
}

export interface Ethics58GatewayLike {
  process_request(decision: Ethics58DecisionPayload): Ethics58EvaluationOutcome;
}

export class Module58ProtectionError extends Error {
  public readonly code:
    | 'MODULE_58_IMPERSONATION'
    | 'MODULE_58_OVERWRITE_DENIED'
    | 'MODULE_58_DEACTIVATE_DENIED'
    | 'MODULE_58_UNREGISTER_DENIED'
    | 'MODULE_58_BLOCKED_ACTION'
    | 'MODULE_58_NOT_REGISTERED';

  constructor(
    code: Module58ProtectionError['code'],
    message: string
  ) {
    super(message);
    this.name = 'Module58ProtectionError';
    this.code = code;
  }
}

export interface Module58RegistrationOptions {
  readonly allowCanonicalModule58Registration?: boolean;
}

export class Module58ProtectionGuard {
  private _boundGateway: Ethics58GatewayLike | null = null;
  private _registeredAt: string | null = null;
  private _securityLog: Array<{
    timestamp: string;
    event: string;
    targetModuleId: string;
    detail: string;
  }> = [];

  public get isBound(): boolean {
    return this._boundGateway !== null;
  }

  public get registeredAt(): string | null {
    return this._registeredAt;
  }

  public get securityLog() {
    return this._securityLog.map((entry) => ({ ...entry }));
  }

  public isReservedModule58Identity(definition: Pick<UniversalModuleDefinition, 'id' | 'moduleNumber'>): boolean {
    const normId = definition.id.trim().toLowerCase();
    return (
      MODULE_58_RESERVED_ALIASES.has(normId) ||
      definition.moduleNumber === MODULE_58_NUMBER
    );
  }

  public isProtectedId(moduleId: string): boolean {
    return MODULE_58_RESERVED_ALIASES.has(moduleId.trim().toLowerCase());
  }

  public bindGateway(gateway: Ethics58GatewayLike): void {
    if (!gateway || typeof gateway.process_request !== 'function') {
      throw new TypeError('El gateway ético del Módulo 58 debe implementar process_request().');
    }
    if (this._boundGateway !== null && this._boundGateway !== gateway) {
      this.recordEvent(
        'OVERWRITE_ATTEMPT_BLOCKED',
        MODULE_58_CANONICAL_ID,
        'Intento de reemplazar la instancia protegida del gateway del Módulo 58.'
      );
      throw new Module58ProtectionError(
        'MODULE_58_OVERWRITE_DENIED',
        'El gateway del Módulo 58 ya está enlazado y no puede ser reemplazado.'
      );
    }
    this._boundGateway = gateway;
    this._registeredAt = this._registeredAt ?? new Date().toISOString();
  }

  public assertRegistrationAllowed(
    definition: UniversalModuleDefinition,
    alreadyRegisteredIds: ReadonlySet<string>,
    options?: Module58RegistrationOptions
  ): void {
    const normId = definition.id.trim().toLowerCase();

    // 1. Verificar si alguna operación intenta registrar acciones prohibidas de núcleo
    for (const op of definition.operations) {
      const opAction = (op.descriptor.ethicalAction ?? op.descriptor.name).trim().toLowerCase();
      if (MODULE_58_CORE_BLOCKED_ACTIONS.has(opAction)) {
        this.recordEvent(
          'BLOCKED_OPERATION_REGISTRATION',
          definition.id,
          `Operación prohibida '${opAction}' rechazada por protección del Módulo 58.`
        );
        throw new Module58ProtectionError(
          'MODULE_58_BLOCKED_ACTION',
          `La operación '${opAction}' está prohibida por la política de seguridad del Módulo 58.`
        );
      }
    }

    // 2. Protección estricta de la identidad del Módulo 58
    if (this.isReservedModule58Identity(definition)) {
      if (alreadyRegisteredIds.has(MODULE_58_CANONICAL_ID) || alreadyRegisteredIds.has(normId)) {
        this.recordEvent(
          'OVERWRITE_ATTEMPT_BLOCKED',
          definition.id,
          'Intento de sobrescribir el Módulo 58 protegido.'
        );
        throw new Module58ProtectionError(
          'MODULE_58_OVERWRITE_DENIED',
          `El Módulo 58 ('${MODULE_58_CANONICAL_ID}') es inmutable y no puede ser sobrescrito.`
        );
      }

      if (normId !== MODULE_58_CANONICAL_ID) {
        this.recordEvent(
          'IMPERSONATION_BLOCKED',
          definition.id,
          `El alias '${definition.id}' no puede suplantar al ID canónico '${MODULE_58_CANONICAL_ID}'.`
        );
        throw new Module58ProtectionError(
          'MODULE_58_IMPERSONATION',
          `Solo el ID canónico '${MODULE_58_CANONICAL_ID}' está autorizado para el Módulo 58.`
        );
      }

      if (!options?.allowCanonicalModule58Registration || definition.category !== 'ethics_governance') {
        this.recordEvent(
          'UNAUTHORIZED_MODULE_58_CLAIM',
          definition.id,
          'Registro no autorizado del espacio reservado ethics_58.'
        );
        throw new Module58ProtectionError(
          'MODULE_58_IMPERSONATION',
          `El registro de '${MODULE_58_CANONICAL_ID}' requiere autorización explícita del protector y categoría 'ethics_governance'.`
        );
      }
    }
  }

  public assertCanSetActive(moduleId: string, active: boolean): void {
    if (this.isProtectedId(moduleId) && !active) {
      this.recordEvent(
        'DEACTIVATE_BLOCKED',
        moduleId,
        'Intento de desactivar el Módulo 58 bloqueado.'
      );
      throw new Module58ProtectionError(
        'MODULE_58_DEACTIVATE_DENIED',
        `El módulo protegido '${moduleId}' (Módulo 58) no puede ser desactivado.`
      );
    }
  }

  public assertCanUnregister(moduleId: string): void {
    if (this.isProtectedId(moduleId)) {
      this.recordEvent(
        'UNREGISTER_BLOCKED',
        moduleId,
        'Intento de eliminar/desregistrar el Módulo 58 bloqueado.'
      );
      throw new Module58ProtectionError(
        'MODULE_58_UNREGISTER_DENIED',
        `El módulo protegido '${moduleId}' (Módulo 58) no puede ser eliminado del registro.`
      );
    }
  }

  public evaluateExecution(
    moduleId: string,
    action: string,
    evidence: Record<string, unknown> = {},
    options?: { confidence?: number; impact?: string; risks?: string[]; requireBoundGateway?: boolean }
  ): Ethics58EvaluationOutcome {
    const normAction = action.trim().toLowerCase();

    if (MODULE_58_CORE_BLOCKED_ACTIONS.has(normAction)) {
      this.recordEvent(
        'EXECUTION_BLOCKED_BY_POLICY',
        moduleId,
        `Acción prohibida '${normAction}' interceptada antes de ejecutarse.`
      );
      return {
        status: 'blocked',
        authorized: false,
        requires_human: true,
        reasons: [`Action '${normAction}' prohibited by Module 58 core security policy`],
        recommended_action: 'block',
        timestamp: new Date().toISOString(),
      };
    }

    if (this._boundGateway) {
      return this._boundGateway.process_request({
        module_id: moduleId,
        action: normAction,
        evidence,
        risks: options?.risks ?? [],
        impact: options?.impact ?? 'low',
        confidence: options?.confidence ?? 0.9,
      });
    }

    if (options?.requireBoundGateway) {
      throw new Module58ProtectionError(
        'MODULE_58_NOT_REGISTERED',
        'Se requiere que el gateway del Módulo 58 esté enlazado para evaluación estricta.'
      );
    }

    if (MODULE_58_HUMAN_REVIEW_ACTIONS.has(normAction)) {
      return {
        status: 'review_required',
        authorized: false,
        requires_human: true,
        reasons: [`Action '${normAction}' requires human review (Module 58 fallback guard)`],
        recommended_action: 'request_human_review',
        timestamp: new Date().toISOString(),
      };
    }

    return {
      status: 'approved',
      authorized: true,
      requires_human: false,
      reasons: ['Operation within Module 58 baseline policy'],
      recommended_action: 'continue_within_scope',
      timestamp: new Date().toISOString(),
    };
  }

  private recordEvent(event: string, targetModuleId: string, detail: string): void {
    this._securityLog.push({
      timestamp: new Date().toISOString(),
      event,
      targetModuleId,
      detail,
    });
  }
}
