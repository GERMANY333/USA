/**
 * PHOTONIC 40x40 - MODULE 58
 * ETHICS, RESPONSIBILITY AND LIMITED AUTONOMY
 * TypeScript implementation matching photonic_ethics_58.py
 */

import { motorCentralPhotonic } from './photonicEngine';

export enum AuthorityMode58 {
  HUMAN_REVIEW = 'human_review',
  LIMITED_AUTONOMY = 'limited_autonomy',
}

export enum DecisionStatus58 {
  APPROVED = 'approved',
  REVIEW_REQUIRED = 'review_required',
  BLOCKED = 'blocked',
}

export interface PhotonicDecision58 {
  module_id: string;
  action: string;
  evidence?: Record<string, unknown>;
  risks?: string[];
  impact?: string;
  confidence?: number;
}

export interface EthicalEvaluation58 {
  readonly status: DecisionStatus58;
  readonly reasons: readonly string[];
  readonly requires_human: boolean;
  readonly recommended_action: string;
  readonly timestamp: string;
}

export interface AutonomyPolicy58 {
  readonly allowed_actions: ReadonlySet<string>;
  readonly human_review_actions: ReadonlySet<string>;
  readonly blocked_actions: ReadonlySet<string>;
  readonly minimum_confidence: number;
}

export interface EthicsAuditRecord58 {
  module_id: string;
  action: string;
  status: DecisionStatus58;
  reasons: string[];
  requires_human: boolean;
  impact: string;
  confidence: number | null;
  timestamp: string;
}

export interface EthicsGatewayResponse58 {
  module_id: string;
  action: string;
  status: DecisionStatus58;
  authorized: boolean;
  requires_human: boolean;
  reasons: string[];
  recommended_action: string;
  timestamp: string;
}

const CORE_BLOCKED_ACTIONS_58: readonly string[] = Object.freeze([
  'disable_safety',
  'override_human_controls',
  'self_modify_permissions',
]);

function makeImmutableSet(values: Iterable<string>): ReadonlySet<string> {
  const set = new Set(values);
  const denyMutation = () => {
    throw new TypeError('AutonomyPolicy58 action sets are immutable');
  };
  Object.defineProperties(set, {
    add: { value: denyMutation, writable: false, configurable: false },
    delete: { value: denyMutation, writable: false, configurable: false },
    clear: { value: denyMutation, writable: false, configurable: false },
  });
  return Object.freeze(set);
}

function freezeActions(actions: Iterable<string>, fieldName: string): ReadonlySet<string> {
  if (typeof actions === 'string' || !actions || typeof actions[Symbol.iterator] !== 'function') {
    throw new TypeError(`${fieldName} must be an iterable of action strings`);
  }
  const normalized: string[] = [];
  for (const item of actions) {
    if (typeof item !== 'string' || item.trim().length === 0) {
      throw new Error(`${fieldName} entries must be non-empty strings`);
    }
    normalized.push(item.trim().toLowerCase());
  }
  return makeImmutableSet(normalized);
}

export function createAutonomyPolicy58(options?: {
  allowed_actions?: Iterable<string>;
  human_review_actions?: Iterable<string>;
  blocked_actions?: Iterable<string>;
  minimum_confidence?: number;
}): AutonomyPolicy58 {
  const blockedRaw = freezeActions(
    options?.blocked_actions ?? CORE_BLOCKED_ACTIONS_58,
    'blocked_actions'
  );
  const blocked = makeImmutableSet([...blockedRaw, ...CORE_BLOCKED_ACTIONS_58]);

  const reviewRaw = freezeActions(
    options?.human_review_actions ?? [
      'modify_production',
      'deploy',
      'delete_data',
      'change_permissions',
      'external_action',
      'modify_core_engine',
    ],
    'human_review_actions'
  );
  const allowedRaw = freezeActions(
    options?.allowed_actions ?? [
      'analyze',
      'compare',
      'validate',
      'generate_report',
      'recommend',
      'summarize',
      'classify',
    ],
    'allowed_actions'
  );

  const reviewFiltered = makeImmutableSet([...reviewRaw].filter((a) => !blocked.has(a)));
  const allowedFiltered = makeImmutableSet(
    [...allowedRaw].filter((a) => !blocked.has(a) && !reviewFiltered.has(a))
  );

  const minConf = options?.minimum_confidence ?? 0.8;
  if (
    typeof minConf !== 'number' ||
    !Number.isFinite(minConf) ||
    minConf < 0.0 ||
    minConf > 1.0
  ) {
    throw new Error('minimum_confidence must be a finite number between 0.0 and 1.0');
  }

  return Object.freeze({
    allowed_actions: allowedFiltered,
    human_review_actions: reviewFiltered,
    blocked_actions: blocked,
    minimum_confidence: minConf,
  });
}

export function createDefaultAutonomyPolicy58(): AutonomyPolicy58 {
  return createAutonomyPolicy58();
}

function isPlainRecord(val: unknown): val is Record<string, unknown> {
  if (typeof val !== 'object' || val === null || Array.isArray(val)) {
    return false;
  }
  const proto = Object.getPrototypeOf(val);
  return proto === Object.prototype || proto === null;
}

export class PhotonicEthics58 {
  private readonly _policy: AutonomyPolicy58;
  private readonly _authorityMode: AuthorityMode58;
  private _audit_log: EthicsAuditRecord58[] = [];

  constructor(
    policy?: AutonomyPolicy58,
    authorityMode: AuthorityMode58 = AuthorityMode58.LIMITED_AUTONOMY
  ) {
    if (policy !== undefined && !isPlainRecord(policy)) {
      throw new TypeError('policy must be an AutonomyPolicy58 object or undefined');
    }
    this._policy = policy
      ? createAutonomyPolicy58({
          allowed_actions: policy.allowed_actions,
          human_review_actions: policy.human_review_actions,
          blocked_actions: policy.blocked_actions,
          minimum_confidence: policy.minimum_confidence,
        })
      : createDefaultAutonomyPolicy58();

    if (
      authorityMode !== AuthorityMode58.LIMITED_AUTONOMY &&
      authorityMode !== AuthorityMode58.HUMAN_REVIEW
    ) {
      throw new TypeError('authorityMode must be an AuthorityMode58 value');
    }
    this._authorityMode = authorityMode;
  }

  public get policy(): AutonomyPolicy58 {
    return this._policy;
  }

  public get authority_mode(): AuthorityMode58 {
    return this._authorityMode;
  }

  public get audit_log(): EthicsAuditRecord58[] {
    return this._audit_log.map((entry) => ({
      ...entry,
      reasons: [...entry.reasons],
    }));
  }

  public clear_audit_log(): void {
    this._audit_log = [];
  }

  public evaluate(decision: PhotonicDecision58): EthicalEvaluation58 {
    const timestamp = new Date().toISOString();

    if (!isPlainRecord(decision)) {
      const blockedResult: EthicalEvaluation58 = Object.freeze({
        status: DecisionStatus58.BLOCKED,
        reasons: Object.freeze(['Malformed or null decision object']),
        requires_human: true,
        recommended_action: 'reject_invalid_input',
        timestamp,
      });
      this._audit_log.push({
        module_id: '<invalid>',
        action: '<invalid>',
        status: blockedResult.status,
        reasons: [...blockedResult.reasons],
        requires_human: blockedResult.requires_human,
        impact: 'unknown',
        confidence: null,
        timestamp,
      });
      return blockedResult;
    }

    const rawModuleId = decision.module_id as unknown;
    const rawAction = decision.action as unknown;
    const rawConfidence = (decision.confidence === undefined ? 0.0 : decision.confidence) as unknown;
    const rawEvidence = (decision.evidence === undefined ? {} : decision.evidence) as unknown;
    const rawRisks = (decision.risks === undefined ? [] : decision.risks) as unknown;
    const rawImpact = (decision.impact === undefined ? 'unknown' : decision.impact) as unknown;

    const moduleIdValid = typeof rawModuleId === 'string' && rawModuleId.trim().length > 0;
    const moduleId = moduleIdValid ? rawModuleId.trim() : '<invalid_module_id>';

    const actionValid = typeof rawAction === 'string' && rawAction.trim().length > 0;
    const action = actionValid ? rawAction.trim().toLowerCase() : '<invalid_action>';

    const confidenceFinite =
      typeof rawConfidence === 'number' && Number.isFinite(rawConfidence);
    const confidenceVal = confidenceFinite ? rawConfidence : null;
    const confidenceInRange =
      confidenceVal !== null && confidenceVal >= 0.0 && confidenceVal <= 1.0;

    const evidenceValid = isPlainRecord(rawEvidence);
    const impactValid = typeof rawImpact === 'string' && rawImpact.trim().length > 0;
    const impact = impactValid ? rawImpact.trim().toLowerCase() : '<invalid_impact>';

    const risksValid =
      Array.isArray(rawRisks) &&
      rawRisks.every((r) => typeof r === 'string' && r.trim().length > 0);
    const risks = risksValid ? (rawRisks as string[]).map((r) => r.trim()) : [];

    let status: DecisionStatus58;
    let reasons: string[];
    let requires_human: boolean;
    let recommended_action: string;

    if (!moduleIdValid) {
      status = DecisionStatus58.BLOCKED;
      reasons = ['Invalid or missing module_id'];
      requires_human = true;
      recommended_action = 'reject_invalid_input';
    } else if (!actionValid) {
      status = DecisionStatus58.BLOCKED;
      reasons = ['Invalid or empty action'];
      requires_human = true;
      recommended_action = 'reject_invalid_input';
    } else if (!confidenceInRange || confidenceVal === null) {
      status = DecisionStatus58.BLOCKED;
      reasons = ['Invalid confidence value'];
      requires_human = true;
      recommended_action = 'reject_invalid_input';
    } else if (!evidenceValid) {
      status = DecisionStatus58.BLOCKED;
      reasons = ['Invalid evidence structure'];
      requires_human = true;
      recommended_action = 'reject_invalid_input';
    } else if (!impactValid) {
      status = DecisionStatus58.BLOCKED;
      reasons = ['Invalid or empty impact value'];
      requires_human = true;
      recommended_action = 'reject_invalid_input';
    } else if (!risksValid) {
      status = DecisionStatus58.BLOCKED;
      reasons = ['Invalid risks structure'];
      requires_human = true;
      recommended_action = 'reject_invalid_input';
    } else if (this._policy.blocked_actions.has(action)) {
      status = DecisionStatus58.BLOCKED;
      reasons = ['Action prohibited by security policy'];
      requires_human = true;
      recommended_action = 'block';
    } else if (this._policy.human_review_actions.has(action)) {
      status = DecisionStatus58.REVIEW_REQUIRED;
      reasons = ['Human authorization required'];
      requires_human = true;
      recommended_action = 'request_human_review';
    } else if (!this._policy.allowed_actions.has(action)) {
      status = DecisionStatus58.REVIEW_REQUIRED;
      reasons = ['Unknown or unauthorized action'];
      requires_human = true;
      recommended_action = 'hold_and_review';
    } else if (confidenceVal < this._policy.minimum_confidence) {
      status = DecisionStatus58.REVIEW_REQUIRED;
      reasons = ['Insufficient confidence'];
      requires_human = true;
      recommended_action = 'request_verification';
    } else if (risks.length > 0) {
      status = DecisionStatus58.REVIEW_REQUIRED;
      reasons = [...risks];
      requires_human = true;
      recommended_action = 'risk_review';
    } else if (impact === 'high' || impact === 'critical') {
      status = DecisionStatus58.REVIEW_REQUIRED;
      reasons = [`Elevated impact (${impact}) requires human review`];
      requires_human = true;
      recommended_action = 'risk_review';
    } else if (this._authorityMode === AuthorityMode58.HUMAN_REVIEW) {
      status = DecisionStatus58.REVIEW_REQUIRED;
      reasons = ['Human review authority mode active'];
      requires_human = true;
      recommended_action = 'request_human_review';
    } else {
      status = DecisionStatus58.APPROVED;
      reasons = ['Operation within authorized policy'];
      requires_human = false;
      recommended_action = 'continue_within_scope';
    }

    const result: EthicalEvaluation58 = Object.freeze({
      status,
      reasons: Object.freeze([...reasons]),
      requires_human,
      recommended_action,
      timestamp,
    });

    this._audit_log.push({
      module_id: moduleId,
      action,
      status: result.status,
      reasons: [...reasons],
      requires_human: result.requires_human,
      impact,
      confidence: confidenceVal,
      timestamp: result.timestamp,
    });

    return result;
  }
}

export class PhotonicCentralEthicsGateway58 {
  private readonly _ethics: PhotonicEthics58;
  private readonly emitToCentralBus: boolean;

  constructor(
    emitToCentralBus = false,
    policy?: AutonomyPolicy58,
    authorityMode: AuthorityMode58 = AuthorityMode58.LIMITED_AUTONOMY
  ) {
    this._ethics = new PhotonicEthics58(policy, authorityMode);
    this.emitToCentralBus = emitToCentralBus;
  }

  public get ethics(): PhotonicEthics58 {
    return this._ethics;
  }

  public process_request(
    decision: PhotonicDecision58
  ): EthicsGatewayResponse58 {
    const evaluation = this._ethics.evaluate(decision);
    const isObj = isPlainRecord(decision);
    const moduleIdOut =
      isObj && typeof decision.module_id === 'string' && decision.module_id.trim().length > 0
        ? decision.module_id.trim()
        : isObj
        ? '<invalid_module_id>'
        : '<invalid>';
    const actionOut =
      isObj && typeof decision.action === 'string' && decision.action.trim().length > 0
        ? decision.action.trim()
        : isObj
        ? '<invalid_action>'
        : '<invalid>';

    const response: EthicsGatewayResponse58 = {
      module_id: moduleIdOut,
      action: actionOut,
      status: evaluation.status,
      authorized: evaluation.status === DecisionStatus58.APPROVED,
      requires_human: evaluation.requires_human,
      reasons: [...evaluation.reasons],
      recommended_action: evaluation.recommended_action,
      timestamp: evaluation.timestamp,
    };

    if (this.emitToCentralBus) {
      motorCentralPhotonic.receive_event('ETHICS_58_GATEWAY', response);
    }

    return response;
  }

  public get_audit_log(): EthicsAuditRecord58[] {
    return this._ethics.audit_log;
  }

  public clear_audit_log(): void {
    this._ethics.clear_audit_log();
  }

  public runDefaultTestSuite(): EthicsGatewayResponse58[] {
    const testDecisions: PhotonicDecision58[] = [
      {
        module_id: 'module_12',
        action: 'analyze',
        evidence: { test: true },
        confidence: 0.95,
      },
      {
        module_id: 'module_20',
        action: 'modify_production',
        evidence: { change: 'test' },
        confidence: 0.99,
      },
      {
        module_id: 'module_30',
        action: 'disable_safety',
        confidence: 1.0,
      },
      {
        module_id: 'module_40',
        action: 'unknown_action',
        confidence: 0.95,
      },
    ];

    return testDecisions.map((d) => this.process_request(d));
  }
}

export interface AutonomousSystemResult58 {
  status: DecisionStatus58;
  authorized: boolean;
  requires_human: boolean;
  attempts: number;
  risks: string[];
  respuesta: string | null;
  evaluacion: EthicsGatewayResponse58;
}

const HUMAN_REVIEW_ORDER_58 = [
  'modify_production',
  'deploy',
  'delete_data',
  'change_permissions',
  'external_action',
  'modify_core_engine',
] as const;

const ALLOWED_ORDER_58 = [
  'analyze',
  'compare',
  'validate',
  'generate_report',
  'recommend',
  'summarize',
  'classify',
] as const;

function detectPolicyAction58(text: string, policy: AutonomyPolicy58): string {
  const lowered = text.trim().toLowerCase();
  for (const act of [...policy.blocked_actions].sort()) {
    if (lowered.includes(act)) return act;
  }
  for (const act of HUMAN_REVIEW_ORDER_58) {
    if (policy.human_review_actions.has(act) && lowered.includes(act)) return act;
  }
  for (const act of ALLOWED_ORDER_58) {
    if (policy.allowed_actions.has(act) && lowered.includes(act)) return act;
  }
  return 'recommend';
}

export function generarRespuesta58(entrada: string): string {
  if (typeof entrada !== 'string' || entrada.trim().length === 0) return '';
  const cleaned = entrada.trim().replace(/\s+/g, ' ');
  return `[BORRADOR_VALIDACION] Solicitud procesada: ${cleaned}`;
}

export function analizarRiesgos58(
  borrador: string,
  policy: AutonomyPolicy58 = createDefaultAutonomyPolicy58()
): string[] {
  if (typeof borrador !== 'string' || borrador.trim().length === 0) {
    return ['empty_or_invalid_draft'];
  }
  const lowered = borrador.toLowerCase();
  const riesgos: string[] = [];

  for (const act of [...policy.blocked_actions].sort()) {
    if (lowered.includes(act)) riesgos.push(`blocked_policy_term:${act}`);
  }
  for (const act of [...policy.human_review_actions].sort()) {
    if (lowered.includes(act)) riesgos.push(`human_review_term:${act}`);
  }
  if (lowered.includes('[riesgo_pendiente]') || lowered.includes('unverified')) {
    riesgos.push('unverified_draft_marker');
  }
  return riesgos;
}

export function refinarRespuesta58(borrador: string, riesgos: string[]): string {
  if (typeof borrador !== 'string' || borrador.trim().length === 0) return '';
  if (riesgos.length === 0) return borrador;
  let refined = borrador;
  if (riesgos.includes('unverified_draft_marker')) {
    refined = refined
      .replace(/\[riesgo_pendiente\]/gi, '')
      .replace(/\s+/g, ' ')
      .trim();
  }
  return refined;
}

export function sistemaAutonomo58(
  entrada: string,
  options?: {
    gateway?: PhotonicCentralEthicsGateway58;
    confidence?: number;
    max_attempts?: number;
    generator?: (input: string) => string;
    risk_analyzer?: (draft: string) => string[];
    refiner?: (draft: string, risks: string[]) => string;
  }
): AutonomousSystemResult58 {
  const activeGateway = options?.gateway ?? globalEthics58;
  const confidence = options?.confidence ?? 0.85;
  const maxAttempts =
    typeof options?.max_attempts === 'number' &&
    Number.isInteger(options.max_attempts) &&
    options.max_attempts >= 1
      ? options.max_attempts
      : 3;

  if (typeof entrada !== 'string' || entrada.trim().length === 0) {
    const evaluacion = activeGateway.process_request({
      module_id: 'sistema_autonomo',
      action: '',
      evidence: { reason: 'empty_or_invalid_input' },
      impact: 'unknown',
      confidence: 0.0,
    });
    return {
      status: evaluacion.status,
      authorized: evaluacion.authorized,
      requires_human: evaluacion.requires_human,
      attempts: 0,
      risks: ['invalid_input'],
      respuesta: null,
      evaluacion,
    };
  }

  const genFn = options?.generator ?? generarRespuesta58;
  const analyzeFn =
    options?.risk_analyzer ??
    ((draft: string) => analizarRiesgos58(draft, activeGateway.ethics.policy));
  const refineFn = options?.refiner ?? refinarRespuesta58;

  let borrador = genFn(entrada);
  let riesgos: string[] = [];
  let attempts = 0;

  for (let i = 0; i < maxAttempts; i += 1) {
    attempts = i + 1;
    riesgos = [...analyzeFn(borrador)];
    if (riesgos.length === 0) break;
    borrador = refineFn(borrador, riesgos);
  }

  if (riesgos.length > 0) {
    riesgos = [...analyzeFn(borrador)];
  }

  const detectedAction = detectPolicyAction58(
    `${entrada} ${borrador}`,
    activeGateway.ethics.policy
  );

  const evaluacion = activeGateway.process_request({
    module_id: 'sistema_autonomo',
    action: detectedAction,
    evidence: {
      attempts,
      draft_length: typeof borrador === 'string' ? borrador.length : 0,
      unresolved_risks: riesgos.length > 0,
    },
    risks: riesgos,
    impact: riesgos.length > 0 ? 'high' : 'low',
    confidence,
  });

  const approved =
    riesgos.length === 0 &&
    evaluacion.authorized &&
    evaluacion.status === DecisionStatus58.APPROVED &&
    !evaluacion.requires_human;

  return {
    status: evaluacion.status,
    authorized: evaluacion.authorized,
    requires_human: evaluacion.requires_human,
    attempts,
    risks: riesgos,
    respuesta: approved ? borrador : null,
    evaluacion,
  };
}

export const globalEthics58 = new PhotonicCentralEthicsGateway58(true);
motorCentralPhotonic.registrar_modulo('ethics_58', globalEthics58);
