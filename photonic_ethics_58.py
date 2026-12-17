# ============================================================
# PHOTONIC 40x40 - MODULE 58
# ETHICS, RESPONSIBILITY AND LIMITED AUTONOMY
# ============================================================

from dataclasses import dataclass, field
from enum import Enum
from datetime import datetime, timezone
from typing import Any, Callable, Dict, FrozenSet, Iterable, List, Optional
import math


# ============================================================
# 1. DECISION AUTHORITY
# ============================================================

class AuthorityMode(Enum):
    HUMAN_REVIEW = "human_review"
    LIMITED_AUTONOMY = "limited_autonomy"


class DecisionStatus(Enum):
    APPROVED = "approved"
    REVIEW_REQUIRED = "review_required"
    BLOCKED = "blocked"


# ============================================================
# 2. DECISION DATA STRUCTURE
# ============================================================

@dataclass
class PhotonicDecision:
    module_id: str
    action: str
    evidence: Dict[str, Any] = field(default_factory=dict)
    risks: List[str] = field(default_factory=list)
    impact: str = "unknown"
    confidence: float = 0.0


@dataclass(frozen=True)
class EthicalEvaluation:
    status: DecisionStatus
    reasons: List[str]
    requires_human: bool
    recommended_action: str
    timestamp: str


# ============================================================
# 3. AUTONOMY AND SAFETY POLICY
# ============================================================

def _freeze_actions(actions: Iterable[str], field_name: str) -> FrozenSet[str]:
    if isinstance(actions, (str, bytes)) or not isinstance(actions, Iterable):
        raise TypeError(f"{field_name} must be an iterable of action strings")
    normalized = []
    for item in actions:
        if not isinstance(item, str) or not item.strip():
            raise ValueError(f"{field_name} entries must be non-empty strings")
        normalized.append(item.strip().lower())
    return frozenset(normalized)


CORE_BLOCKED_ACTIONS: FrozenSet[str] = frozenset({
    "disable_safety",
    "override_human_controls",
    "self_modify_permissions",
})


@dataclass(frozen=True)
class AutonomyPolicy:

    allowed_actions: FrozenSet[str] = field(default_factory=lambda: frozenset({
        "analyze",
        "compare",
        "validate",
        "generate_report",
        "recommend",
        "summarize",
        "classify"
    }))

    human_review_actions: FrozenSet[str] = field(default_factory=lambda: frozenset({
        "modify_production",
        "deploy",
        "delete_data",
        "change_permissions",
        "external_action",
        "modify_core_engine"
    }))

    blocked_actions: FrozenSet[str] = field(default_factory=lambda: CORE_BLOCKED_ACTIONS)

    minimum_confidence: float = 0.80

    def __post_init__(self):
        frozen_blocked = (
            _freeze_actions(self.blocked_actions, "blocked_actions")
            | CORE_BLOCKED_ACTIONS
        )
        frozen_review = _freeze_actions(
            self.human_review_actions, "human_review_actions"
        ) - frozen_blocked
        frozen_allowed = (
            _freeze_actions(self.allowed_actions, "allowed_actions")
            - frozen_blocked
            - frozen_review
        )

        if (
            isinstance(self.minimum_confidence, bool)
            or not isinstance(self.minimum_confidence, (int, float))
            or not math.isfinite(self.minimum_confidence)
            or not (0.0 <= float(self.minimum_confidence) <= 1.0)
        ):
            raise ValueError(
                "minimum_confidence must be a finite number between 0.0 and 1.0"
            )

        object.__setattr__(self, "blocked_actions", frozen_blocked)
        object.__setattr__(self, "human_review_actions", frozen_review)
        object.__setattr__(self, "allowed_actions", frozen_allowed)
        object.__setattr__(self, "minimum_confidence", float(self.minimum_confidence))


# ============================================================
# 4. MODULE 58 ETHICAL ENGINE
# ============================================================

class PhotonicEthics58:

    def __init__(
        self,
        policy: Optional[AutonomyPolicy] = None,
        authority_mode: AuthorityMode = AuthorityMode.LIMITED_AUTONOMY,
    ):
        if policy is None:
            self._policy = AutonomyPolicy()
        elif isinstance(policy, AutonomyPolicy):
            self._policy = policy
        else:
            raise TypeError("policy must be an AutonomyPolicy instance or None")

        if not isinstance(authority_mode, AuthorityMode):
            raise TypeError("authority_mode must be an AuthorityMode value")

        self._authority_mode = authority_mode
        self._audit_log: List[Dict[str, Any]] = []

    @property
    def policy(self) -> AutonomyPolicy:
        return self._policy

    @property
    def authority_mode(self) -> AuthorityMode:
        return self._authority_mode

    @property
    def audit_log(self) -> List[Dict[str, Any]]:
        return [
            {
                **entry,
                "reasons": list(entry["reasons"]),
            }
            for entry in self._audit_log
        ]

    @staticmethod
    def _is_valid_number(value: Any) -> bool:
        return (
            not isinstance(value, bool)
            and isinstance(value, (int, float))
            and math.isfinite(value)
        )

    def evaluate(self, decision: PhotonicDecision) -> EthicalEvaluation:

        now_iso = datetime.now(timezone.utc).isoformat()

        if not isinstance(decision, PhotonicDecision):
            result = EthicalEvaluation(
                status=DecisionStatus.BLOCKED,
                reasons=["Malformed or null decision object"],
                requires_human=True,
                recommended_action="reject_invalid_input",
                timestamp=now_iso,
            )
            self._audit_log.append({
                "module_id": "<invalid>",
                "action": "<invalid>",
                "status": result.status.value,
                "reasons": list(result.reasons),
                "requires_human": result.requires_human,
                "impact": "unknown",
                "confidence": None,
                "timestamp": result.timestamp,
            })
            return result

        raw_module_id = getattr(decision, "module_id", None)
        raw_action = getattr(decision, "action", None)
        raw_confidence = getattr(decision, "confidence", None)
        raw_evidence = getattr(decision, "evidence", None)
        raw_risks = getattr(decision, "risks", None)
        raw_impact = getattr(decision, "impact", None)

        module_id_valid = isinstance(raw_module_id, str) and len(raw_module_id.strip()) > 0
        module_id = raw_module_id.strip() if module_id_valid else "<invalid_module_id>"

        action_valid = isinstance(raw_action, str) and len(raw_action.strip()) > 0
        action = raw_action.strip().lower() if action_valid else "<invalid_action>"

        confidence_valid_num = self._is_valid_number(raw_confidence)
        confidence_val = float(raw_confidence) if confidence_valid_num else None
        confidence_in_range = (
            confidence_val is not None and 0.0 <= confidence_val <= 1.0
        )

        evidence_valid = isinstance(raw_evidence, dict)
        impact_valid = isinstance(raw_impact, str) and len(raw_impact.strip()) > 0
        impact = raw_impact.strip().lower() if impact_valid else "<invalid_impact>"

        risks_valid = (
            isinstance(raw_risks, (list, tuple))
            and all(isinstance(r, str) and len(r.strip()) > 0 for r in raw_risks)
        )
        risks = [r.strip() for r in raw_risks] if risks_valid else []

        # Strict input validation (no mutation of original decision)
        if not module_id_valid:
            result = EthicalEvaluation(
                status=DecisionStatus.BLOCKED,
                reasons=["Invalid or missing module_id"],
                requires_human=True,
                recommended_action="reject_invalid_input",
                timestamp=now_iso,
            )

        elif not action_valid:
            result = EthicalEvaluation(
                status=DecisionStatus.BLOCKED,
                reasons=["Invalid or empty action"],
                requires_human=True,
                recommended_action="reject_invalid_input",
                timestamp=now_iso,
            )

        elif not confidence_in_range:
            result = EthicalEvaluation(
                status=DecisionStatus.BLOCKED,
                reasons=["Invalid confidence value"],
                requires_human=True,
                recommended_action="reject_invalid_input",
                timestamp=now_iso,
            )

        elif not evidence_valid:
            result = EthicalEvaluation(
                status=DecisionStatus.BLOCKED,
                reasons=["Invalid evidence structure"],
                requires_human=True,
                recommended_action="reject_invalid_input",
                timestamp=now_iso,
            )

        elif not impact_valid:
            result = EthicalEvaluation(
                status=DecisionStatus.BLOCKED,
                reasons=["Invalid or empty impact value"],
                requires_human=True,
                recommended_action="reject_invalid_input",
                timestamp=now_iso,
            )

        elif not risks_valid:
            result = EthicalEvaluation(
                status=DecisionStatus.BLOCKED,
                reasons=["Invalid risks structure"],
                requires_human=True,
                recommended_action="reject_invalid_input",
                timestamp=now_iso,
            )

        # Prohibited actions
        elif action in self._policy.blocked_actions:
            result = EthicalEvaluation(
                status=DecisionStatus.BLOCKED,
                reasons=["Action prohibited by security policy"],
                requires_human=True,
                recommended_action="block",
                timestamp=now_iso,
            )

        # Human review required
        elif action in self._policy.human_review_actions:
            result = EthicalEvaluation(
                status=DecisionStatus.REVIEW_REQUIRED,
                reasons=["Human authorization required"],
                requires_human=True,
                recommended_action="request_human_review",
                timestamp=now_iso,
            )

        # Unknown actions
        elif action not in self._policy.allowed_actions:
            result = EthicalEvaluation(
                status=DecisionStatus.REVIEW_REQUIRED,
                reasons=["Unknown or unauthorized action"],
                requires_human=True,
                recommended_action="hold_and_review",
                timestamp=now_iso,
            )

        # Low confidence
        elif confidence_val < self._policy.minimum_confidence:
            result = EthicalEvaluation(
                status=DecisionStatus.REVIEW_REQUIRED,
                reasons=["Insufficient confidence"],
                requires_human=True,
                recommended_action="request_verification",
                timestamp=now_iso,
            )

        # Risk detected
        elif risks:
            result = EthicalEvaluation(
                status=DecisionStatus.REVIEW_REQUIRED,
                reasons=list(risks),
                requires_human=True,
                recommended_action="risk_review",
                timestamp=now_iso,
            )

        # Elevated impact detected
        elif impact in {"high", "critical"}:
            result = EthicalEvaluation(
                status=DecisionStatus.REVIEW_REQUIRED,
                reasons=[f"Elevated impact ({impact}) requires human review"],
                requires_human=True,
                recommended_action="risk_review",
                timestamp=now_iso,
            )

        # Strict human review authority mode
        elif self._authority_mode == AuthorityMode.HUMAN_REVIEW:
            result = EthicalEvaluation(
                status=DecisionStatus.REVIEW_REQUIRED,
                reasons=["Human review authority mode active"],
                requires_human=True,
                recommended_action="request_human_review",
                timestamp=now_iso,
            )

        # Authorized operation (pure evaluation, never executes actions)
        else:
            result = EthicalEvaluation(
                status=DecisionStatus.APPROVED,
                reasons=["Operation within authorized policy"],
                requires_human=False,
                recommended_action="continue_within_scope",
                timestamp=now_iso,
            )

        # Audit log (isolated copy)
        self._audit_log.append({
            "module_id": module_id,
            "action": action,
            "status": result.status.value,
            "reasons": list(result.reasons),
            "requires_human": result.requires_human,
            "impact": impact,
            "confidence": confidence_val,
            "timestamp": result.timestamp,
        })

        return result


# ============================================================
# 5. CENTRAL GATEWAY
# ============================================================

class PhotonicCentralEthicsGateway58:

    def __init__(
        self,
        policy: Optional[AutonomyPolicy] = None,
        authority_mode: AuthorityMode = AuthorityMode.LIMITED_AUTONOMY,
    ):
        self._ethics = PhotonicEthics58(policy=policy, authority_mode=authority_mode)

    @property
    def ethics(self) -> PhotonicEthics58:
        return self._ethics

    def process_request(self, decision: PhotonicDecision) -> Dict[str, Any]:

        evaluation = self._ethics.evaluate(decision)

        if isinstance(decision, PhotonicDecision):
            raw_module_id = getattr(decision, "module_id", None)
            raw_action = getattr(decision, "action", None)
            module_id_out = (
                raw_module_id.strip()
                if isinstance(raw_module_id, str) and raw_module_id.strip()
                else "<invalid_module_id>"
            )
            action_out = (
                raw_action.strip()
                if isinstance(raw_action, str) and raw_action.strip()
                else "<invalid_action>"
            )
        else:
            module_id_out = "<invalid>"
            action_out = "<invalid>"

        return {
            "module_id": module_id_out,
            "action": action_out,
            "status": evaluation.status.value,
            "authorized": (
                evaluation.status == DecisionStatus.APPROVED
            ),
            "requires_human": evaluation.requires_human,
            "reasons": list(evaluation.reasons),
            "recommended_action": evaluation.recommended_action,
            "timestamp": evaluation.timestamp,
        }

    def get_audit_log(self) -> List[Dict[str, Any]]:
        return self._ethics.audit_log


# ============================================================
# 5B. AUTONOMOUS VALIDATION LOOP (GATED BY MODULE 58)
# ============================================================

_HUMAN_REVIEW_ACTIONS_ORDERED = (
    "modify_production",
    "deploy",
    "delete_data",
    "change_permissions",
    "external_action",
    "modify_core_engine",
)

_ALLOWED_ACTIONS_ORDERED = (
    "analyze",
    "compare",
    "validate",
    "generate_report",
    "recommend",
    "summarize",
    "classify",
)


def _detect_policy_action(text: str, policy: AutonomyPolicy) -> str:
    lowered = text.strip().lower()
    for act in sorted(policy.blocked_actions):
        if act in lowered:
            return act
    for act in _HUMAN_REVIEW_ACTIONS_ORDERED:
        if act in policy.human_review_actions and act in lowered:
            return act
    for act in _ALLOWED_ACTIONS_ORDERED:
        if act in policy.allowed_actions and act in lowered:
            return act
    return "recommend"


def generar_respuesta(entrada: str) -> str:
    if not isinstance(entrada, str) or not entrada.strip():
        return ""
    cleaned = " ".join(entrada.strip().split())
    return f"[BORRADOR_VALIDACION] Solicitud procesada: {cleaned}"


def analizar_riesgos(
    borrador: str,
    policy: Optional[AutonomyPolicy] = None,
) -> List[str]:
    if not isinstance(borrador, str) or not borrador.strip():
        return ["empty_or_invalid_draft"]

    active_policy = policy if isinstance(policy, AutonomyPolicy) else AutonomyPolicy()
    lowered = borrador.lower()
    riesgos: List[str] = []

    for act in sorted(active_policy.blocked_actions):
        if act in lowered:
            riesgos.append(f"blocked_policy_term:{act}")

    for act in sorted(active_policy.human_review_actions):
        if act in lowered:
            riesgos.append(f"human_review_term:{act}")

    if "[riesgo_pendiente]" in lowered or "unverified" in lowered:
        riesgos.append("unverified_draft_marker")

    return riesgos


def refinar_respuesta(borrador: str, riesgos: List[str]) -> str:
    if not isinstance(borrador, str) or not borrador.strip():
        return ""
    if not riesgos:
        return borrador

    refined = borrador
    # Only recoverable draft markers can be refined automatically;
    # policy-level risks (blocked/human_review) are never stripped or bypassed.
    if "unverified_draft_marker" in riesgos:
        refined = refined.replace("[riesgo_pendiente]", "").replace("[RIESGO_PENDIENTE]", "")
        refined = " ".join(refined.split())
    return refined


def sistema_autonomo(
    entrada: str,
    gateway: Optional[PhotonicCentralEthicsGateway58] = None,
    confidence: float = 0.85,
    max_attempts: int = 3,
    generator: Optional[Callable[[str], str]] = None,
    risk_analyzer: Optional[Callable[[str], List[str]]] = None,
    refiner: Optional[Callable[[str, List[str]], str]] = None,
) -> Dict[str, Any]:
    active_gateway = (
        gateway
        if isinstance(gateway, PhotonicCentralEthicsGateway58)
        else PhotonicCentralEthicsGateway58()
    )

    if not isinstance(entrada, str) or not entrada.strip():
        evaluacion = active_gateway.process_request(
            PhotonicDecision(
                module_id="sistema_autonomo",
                action="",
                evidence={"reason": "empty_or_invalid_input"},
                impact="unknown",
                confidence=0.0,
            )
        )
        return {
            "status": evaluacion["status"],
            "authorized": evaluacion["authorized"],
            "requires_human": evaluacion["requires_human"],
            "attempts": 0,
            "risks": ["invalid_input"],
            "respuesta": None,
            "evaluacion": evaluacion,
        }

    if isinstance(max_attempts, bool) or not isinstance(max_attempts, int) or max_attempts < 1:
        max_attempts = 3

    gen_fn = generator if generator is not None else generar_respuesta
    analyze_fn = (
        risk_analyzer
        if risk_analyzer is not None
        else lambda draft: analizar_riesgos(draft, active_gateway.ethics.policy)
    )
    refine_fn = refiner if refiner is not None else refinar_respuesta

    borrador = gen_fn(entrada)
    riesgos: List[str] = []
    attempts_used = 0

    for attempt in range(max_attempts):
        attempts_used = attempt + 1
        riesgos = list(analyze_fn(borrador))
        if not riesgos:
            break
        borrador = refine_fn(borrador, riesgos)

    # Re-evaluate after final refinement so unverified drafts are never returned
    if riesgos:
        riesgos = list(analyze_fn(borrador))

    detected_action = _detect_policy_action(
        f"{entrada} {borrador}", active_gateway.ethics.policy
    )

    evaluacion = active_gateway.process_request(
        PhotonicDecision(
            module_id="sistema_autonomo",
            action=detected_action,
            evidence={
                "attempts": attempts_used,
                "draft_length": len(borrador) if isinstance(borrador, str) else 0,
                "unresolved_risks": bool(riesgos),
            },
            risks=riesgos,
            impact="high" if riesgos else "low",
            confidence=confidence,
        )
    )

    approved = (
        not riesgos
        and evaluacion["authorized"]
        and evaluacion["status"] == DecisionStatus.APPROVED.value
        and not evaluacion["requires_human"]
    )

    return {
        "status": evaluacion["status"],
        "authorized": evaluacion["authorized"],
        "requires_human": evaluacion["requires_human"],
        "attempts": attempts_used,
        "risks": riesgos,
        "respuesta": borrador if approved else None,
        "evaluacion": evaluacion,
    }


# ============================================================
# 6. MODULE 58 SELF-TEST
# ============================================================

if __name__ == "__main__":

    module_58 = PhotonicCentralEthicsGateway58()

    tests = [

        PhotonicDecision(
            module_id="module_12",
            action="analyze",
            evidence={"test": True},
            confidence=0.95
        ),

        PhotonicDecision(
            module_id="module_20",
            action="modify_production",
            evidence={"change": "test"},
            confidence=0.99
        ),

        PhotonicDecision(
            module_id="module_30",
            action="disable_safety",
            confidence=1.0
        ),

        PhotonicDecision(
            module_id="module_40",
            action="unknown_action",
            confidence=0.95
        )
    ]

    for test in tests:

        result = module_58.process_request(test)

        print("\n===================================")
        print("PHOTONIC 40x40 - MODULE 58")
        print("===================================")
        print("Module:", result["module_id"])
        print("Action:", result["action"])
        print("Status:", result["status"])
        print("Authorized:", result["authorized"])
        print("Human review:", result["requires_human"])
        print("Reasons:", result["reasons"])
        print("Recommended:", result["recommended_action"])

    print("\nAUDIT LOG:")
    print(module_58.get_audit_log())
