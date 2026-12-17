/**
 * PHOTONIC 40x40 — ADAPTADORES NO INVASIVOS (TypeScript)
 *
 * Permiten incorporar módulos existentes en fases posteriores sin reescribir ni
 * modificar sus archivos fuente (`photonicEngine.ts`, `photonicCentralIntegrationEngine.ts`,
 * `ethics58Engine.ts`, `centralMedicaEngine.ts`, etc.).
 */

import {
  EthicalRiskLevel,
  OperationParameterSpec,
  UniversalModuleCategory,
  UniversalModuleDefinition,
  UniversalOperationBinding,
  UniversalOperationHandler,
} from './contract';
import { Ethics58GatewayLike, MODULE_58_CANONICAL_ID, MODULE_58_NUMBER } from './module58Protection';

export interface LegacyOperationSpec {
  readonly name: string;
  readonly description: string;
  readonly methodName?: string;
  readonly handler?: UniversalOperationHandler;
  readonly parameters?: readonly OperationParameterSpec[];
  readonly outputType?: string;
  readonly defaultArgs?: Readonly<Record<string, unknown>>;
  readonly ethicalAction?: string;
  readonly riskLevel?: EthicalRiskLevel;
  readonly requiresHumanReview?: boolean;
  readonly idempotent?: boolean;
}

export interface LegacyObjectAdapterConfig<TInstance extends object> {
  readonly id: string;
  readonly name: string;
  readonly version: string;
  readonly category: UniversalModuleCategory;
  readonly instance: TInstance;
  readonly description: string;
  readonly operations: readonly LegacyOperationSpec[];
  readonly moduleNumber?: number | null;
  readonly sourceFile?: string;
  readonly tags?: readonly string[];
  readonly capabilities?: readonly string[];
  readonly dependencies?: readonly string[];
}

/**
 * Adapta cualquier instancia o singleton TypeScript existente sin modificar su clase.
 */
export function adaptLegacyObjectModule<TInstance extends object>(
  config: LegacyObjectAdapterConfig<TInstance>
): UniversalModuleDefinition {
  if (!config.instance || typeof config.instance !== 'object') {
    throw new TypeError(`La instancia del módulo legado '${config.id}' debe ser un objeto válido.`);
  }

  const record = config.instance as Record<string, unknown>;
  const bindings: UniversalOperationBinding[] = config.operations.map((spec) => {
    let handler: UniversalOperationHandler;

    if (typeof spec.handler === 'function') {
      handler = spec.handler;
    } else {
      const methodKey = spec.methodName ?? spec.name;
      const candidate = record[methodKey];
      if (typeof candidate !== 'function') {
        throw new Error(
          `El método '${methodKey}' no existe o no es ejecutable en la instancia de '${config.id}'.`
        );
      }
      handler = (args?: Record<string, unknown>) =>
        (candidate as (...params: unknown[]) => unknown).call(
          config.instance,
          args ?? spec.defaultArgs ?? {}
        );
    }

    return {
      descriptor: {
        name: spec.name,
        description: spec.description,
        parameters: spec.parameters,
        outputType: spec.outputType,
        defaultArgs: spec.defaultArgs,
        ethicalAction: spec.ethicalAction,
        riskLevel: spec.riskLevel ?? 'low',
        requiresHumanReview: spec.requiresHumanReview ?? false,
        idempotent: spec.idempotent,
      },
      handler,
    };
  });

  return {
    id: config.id,
    name: config.name,
    version: config.version,
    category: config.category,
    runtime: 'typescript',
    moduleNumber: config.moduleNumber ?? null,
    metadata: {
      description: config.description,
      originType: 'legacy_adapter',
      sourceFile: config.sourceFile,
      tags: config.tags,
      capabilities: config.capabilities,
      dependencies: config.dependencies,
      protected: config.id === MODULE_58_CANONICAL_ID,
    },
    operations: bindings,
    instance: config.instance,
  };
}

/**
 * Forma estructural compatible con `RegisteredComponent` de `photonicCentralIntegrationEngine.ts`
 * sin importar ni acoplarse a ese archivo.
 */
export interface CentralComponentLike {
  readonly name: string;
  readonly instance: unknown;
  readonly operations: Record<string, (kwargs?: Record<string, unknown>) => unknown>;
  readonly description: string;
  readonly active: boolean;
  readonly defaultArgs?: Record<string, Record<string, unknown>>;
}

export function adaptCentralIntegrationComponent(
  component: CentralComponentLike,
  identity: {
    readonly id?: string;
    readonly displayName: string;
    readonly version: string;
    readonly category: UniversalModuleCategory;
    readonly moduleNumber?: number | null;
    readonly sourceFile?: string;
    readonly tags?: readonly string[];
  }
): UniversalModuleDefinition {
  const id = (identity.id ?? component.name).trim();
  const bindings: UniversalOperationBinding[] = Object.entries(component.operations).map(
    ([opName, fn]) => ({
      descriptor: {
        name: opName,
        description: `Operación adaptada '${opName}' del componente '${component.name}'.`,
        defaultArgs: component.defaultArgs?.[opName],
        riskLevel: 'low',
        requiresHumanReview: false,
      },
      handler: (args?: Record<string, unknown>) =>
        fn(args ?? component.defaultArgs?.[opName] ?? {}),
    })
  );

  return {
    id,
    name: identity.displayName,
    version: identity.version,
    category: identity.category,
    runtime: 'typescript',
    moduleNumber: identity.moduleNumber ?? null,
    metadata: {
      description: component.description || `Componente legado adaptado: ${component.name}`,
      originType: 'legacy_adapter',
      sourceFile: identity.sourceFile,
      tags: identity.tags,
      protected: id === MODULE_58_CANONICAL_ID,
    },
    operations: bindings,
    instance: component.instance,
  };
}

/**
 * Adapta módulos basados en funciones puras (como `photonicEngine.ts` o `audioConverter432Engine.ts`)
 * sin encapsular ni reescribir sus funciones originales.
 */
export function adaptPureFunctionModule(config: {
  readonly id: string;
  readonly name: string;
  readonly version: string;
  readonly category: UniversalModuleCategory;
  readonly description: string;
  readonly functions: Readonly<
    Record<
      string,
      {
        readonly description: string;
        readonly fn: UniversalOperationHandler;
        readonly parameters?: readonly OperationParameterSpec[];
        readonly outputType?: string;
        readonly ethicalAction?: string;
      }
    >
  >;
  readonly moduleNumber?: number | null;
  readonly sourceFile?: string;
  readonly tags?: readonly string[];
}): UniversalModuleDefinition {
  const bindings: UniversalOperationBinding[] = Object.entries(config.functions).map(
    ([opName, entry]) => ({
      descriptor: {
        name: opName,
        description: entry.description,
        parameters: entry.parameters,
        outputType: entry.outputType,
        ethicalAction: entry.ethicalAction,
        riskLevel: 'low',
        requiresHumanReview: false,
      },
      handler: entry.fn,
    })
  );

  return {
    id: config.id,
    name: config.name,
    version: config.version,
    category: config.category,
    runtime: 'typescript',
    moduleNumber: config.moduleNumber ?? null,
    metadata: {
      description: config.description,
      originType: 'legacy_adapter',
      sourceFile: config.sourceFile,
      tags: config.tags,
      protected: false,
    },
    operations: bindings,
  };
}

/**
 * Adaptador específico y seguro para incorporar el Módulo 58 (`PhotonicCentralEthicsGateway58`)
 * al slot protegido `'ethics_58'`.
 */
export function adaptEthics58Gateway(
  gateway: Ethics58GatewayLike & {
    get_audit_log?: () => unknown[];
    runDefaultTestSuite?: () => unknown[];
  },
  options?: {
    readonly version?: string;
    readonly sourceFile?: string;
  }
): UniversalModuleDefinition {
  const operations: UniversalOperationBinding[] = [
    {
      descriptor: {
        name: 'process_request',
        description: 'Evalúa éticamente una decisión de módulo bajo la política de autonomía limitada.',
        ethicalAction: 'validate',
        riskLevel: 'low',
        requiresHumanReview: false,
        idempotent: false,
      },
      handler: (args = {}) => {
        const decision = ('decision' in args ? args.decision : args) as Parameters<
          Ethics58GatewayLike['process_request']
        >[0];
        return gateway.process_request(decision);
      },
    },
  ];

  if (typeof gateway.get_audit_log === 'function') {
    operations.push({
      descriptor: {
        name: 'get_audit_log',
        description: 'Retorna el historial de auditoría ética del Módulo 58.',
        ethicalAction: 'analyze',
        riskLevel: 'low',
        requiresHumanReview: false,
        idempotent: true,
      },
      handler: () => gateway.get_audit_log!(),
    });
  }

  if (typeof gateway.runDefaultTestSuite === 'function') {
    operations.push({
      descriptor: {
        name: 'run_self_test',
        description: 'Ejecuta la suite de autoverificación ética del Módulo 58.',
        ethicalAction: 'validate',
        riskLevel: 'low',
        requiresHumanReview: false,
        idempotent: true,
      },
      handler: () => gateway.runDefaultTestSuite!(),
    });
  }

  return {
    id: MODULE_58_CANONICAL_ID,
    name: 'Módulo 58: Ética, Responsabilidad y Autonomía Limitada',
    version: options?.version ?? '1.0.0',
    category: 'ethics_governance',
    runtime: 'typescript',
    moduleNumber: MODULE_58_NUMBER,
    metadata: {
      description:
        'Pasarela ética central obligatoria (PhotonicCentralEthicsGateway58) con supervisión humana y bloqueo de acciones prohibidas.',
      originType: 'legacy_adapter',
      sourceFile: options?.sourceFile ?? 'src/engine/ethics58Engine.ts',
      tags: ['ethics', 'module_58', 'governance', 'safety', 'protected'],
      capabilities: ['ethical_evaluation', 'human_review_gating', 'audit_trail'],
      protected: true,
    },
    operations,
    instance: gateway,
  };
}
