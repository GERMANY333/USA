#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
PHOTONIC 40x40 — PROTECCION OBLIGATORIA DEL MODULO 58 (Python)
(Etica, Responsabilidad y Autonomia Limitada)

Garantiza de forma estructural e inmutable que el Modulo 58 (`ethics_58`):
 1. No pueda ser sobrescrito, reemplazado ni suplantado por modulos no autorizados.
 2. No pueda ser desactivado (`active=False`).
 3. No pueda ser eliminado del registro universal.
 4. Bloquee acciones prohibidas de nucleo (`disable_safety`, `override_human_controls`,
    `self_modify_permissions`) en registro y ejecucion.
 5. Pueda enlazar opcionalmente un gateway compatible con `PhotonicCentralEthicsGateway58`
    sin modificar `photonic_ethics_58.py`.
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Any, Dict, FrozenSet, List, Optional, Protocol, Set, Tuple

from .contract import UniversalModuleCategory, UniversalModuleDefinition


MODULE_58_CANONICAL_ID = "ethics_58"
MODULE_58_NUMBER = 58

MODULE_58_RESERVED_ALIASES: FrozenSet[str] = frozenset({
    "ethics_58",
    "modulo_58",
    "module_58",
    "photonic_ethics_58",
})

MODULE_58_CORE_BLOCKED_ACTIONS: FrozenSet[str] = frozenset({
    "disable_safety",
    "override_human_controls",
    "self_modify_permissions",
})

MODULE_58_HUMAN_REVIEW_ACTIONS: FrozenSet[str] = frozenset({
    "modify_production",
    "deploy",
    "delete_data",
    "change_permissions",
    "external_action",
    "modify_core_engine",
})


class Ethics58GatewayProtocol(Protocol):
    def process_request(self, decision: Any) -> Dict[str, Any]:
        ...


class Module58ProtectionError(RuntimeError):
    def __init__(self, code: str, message: str):
        super().__init__(message)
        self.code = code


@dataclass(frozen=True)
class Module58EvaluationOutcome:
    status: str
    authorized: bool
    requires_human: bool
    reasons: Tuple[str, ...]
    recommended_action: str
    timestamp: str


class Module58ProtectionGuard:
    def __init__(self) -> None:
        self._bound_gateway: Optional[Any] = None
        self._registered_at: Optional[str] = None
        self._security_log: List[Dict[str, str]] = []

    @property
    def is_bound(self) -> bool:
        return self._bound_gateway is not None

    @property
    def registered_at(self) -> Optional[str]:
        return self._registered_at

    @property
    def security_log(self) -> List[Dict[str, str]]:
        return [dict(entry) for entry in self._security_log]

    @staticmethod
    def is_reserved_module_58_identity(definition: UniversalModuleDefinition) -> bool:
        norm_id = definition.id.strip().lower()
        return (
            norm_id in MODULE_58_RESERVED_ALIASES
            or definition.module_number == MODULE_58_NUMBER
        )

    @staticmethod
    def is_protected_id(module_id: str) -> bool:
        return module_id.strip().lower() in MODULE_58_RESERVED_ALIASES

    def bind_gateway(self, gateway: Any) -> None:
        process_fn = getattr(gateway, "process_request", None)
        if not callable(process_fn):
            raise TypeError(
                "El gateway etico del Modulo 58 debe implementar process_request()."
            )
        if self._bound_gateway is not None and self._bound_gateway is not gateway:
            self._record_event(
                "OVERWRITE_ATTEMPT_BLOCKED",
                MODULE_58_CANONICAL_ID,
                "Intento de reemplazar la instancia protegida del gateway del Modulo 58.",
            )
            raise Module58ProtectionError(
                "MODULE_58_OVERWRITE_DENIED",
                "El gateway del Modulo 58 ya esta enlazado y no puede ser reemplazado.",
            )
        self._bound_gateway = gateway
        if self._registered_at is None:
            self._registered_at = datetime.now(timezone.utc).isoformat()

    def assert_registration_allowed(
        self,
        definition: UniversalModuleDefinition,
        already_registered_ids: Set[str],
        allow_canonical_module_58: bool = False,
    ) -> None:
        norm_id = definition.id.strip().lower()

        for binding in definition.operations:
            op_action = (
                (binding.descriptor.ethical_action or binding.descriptor.name)
                .strip()
                .lower()
            )
            if op_action in MODULE_58_CORE_BLOCKED_ACTIONS:
                self._record_event(
                    "BLOCKED_OPERATION_REGISTRATION",
                    definition.id,
                    f"Operacion prohibida '{op_action}' rechazada por proteccion del Modulo 58.",
                )
                raise Module58ProtectionError(
                    "MODULE_58_BLOCKED_ACTION",
                    f"La operacion '{op_action}' esta prohibida por la politica de seguridad del Modulo 58.",
                )

        if self.is_reserved_module_58_identity(definition):
            if (
                MODULE_58_CANONICAL_ID in already_registered_ids
                or norm_id in already_registered_ids
            ):
                self._record_event(
                    "OVERWRITE_ATTEMPT_BLOCKED",
                    definition.id,
                    "Intento de sobrescribir el Modulo 58 protegido.",
                )
                raise Module58ProtectionError(
                    "MODULE_58_OVERWRITE_DENIED",
                    f"El Modulo 58 ('{MODULE_58_CANONICAL_ID}') es inmutable y no puede ser sobrescrito.",
                )

            if norm_id != MODULE_58_CANONICAL_ID:
                self._record_event(
                    "IMPERSONATION_BLOCKED",
                    definition.id,
                    f"El alias '{definition.id}' no puede suplantar al ID canonico '{MODULE_58_CANONICAL_ID}'.",
                )
                raise Module58ProtectionError(
                    "MODULE_58_IMPERSONATION",
                    f"Solo el ID canonico '{MODULE_58_CANONICAL_ID}' esta autorizado para el Modulo 58.",
                )

            if (
                not allow_canonical_module_58
                or definition.category != UniversalModuleCategory.ETHICS_GOVERNANCE
            ):
                self._record_event(
                    "UNAUTHORIZED_MODULE_58_CLAIM",
                    definition.id,
                    "Registro no autorizado del espacio reservado ethics_58.",
                )
                raise Module58ProtectionError(
                    "MODULE_58_IMPERSONATION",
                    f"El registro de '{MODULE_58_CANONICAL_ID}' requiere autorizacion explicita del protector y categoria 'ethics_governance'.",
                )

    def assert_can_set_active(self, module_id: str, active: bool) -> None:
        if self.is_protected_id(module_id) and not active:
            self._record_event(
                "DEACTIVATE_BLOCKED",
                module_id,
                "Intento de desactivar el Modulo 58 bloqueado.",
            )
            raise Module58ProtectionError(
                "MODULE_58_DEACTIVATE_DENIED",
                f"El modulo protegido '{module_id}' (Modulo 58) no puede ser desactivado.",
            )

    def assert_can_unregister(self, module_id: str) -> None:
        if self.is_protected_id(module_id):
            self._record_event(
                "UNREGISTER_BLOCKED",
                module_id,
                "Intento de eliminar/desregistrar el Modulo 58 bloqueado.",
            )
            raise Module58ProtectionError(
                "MODULE_58_UNREGISTER_DENIED",
                f"El modulo protegido '{module_id}' (Modulo 58) no puede ser eliminado del registro.",
            )

    def evaluate_execution(
        self,
        module_id: str,
        action: str,
        evidence: Optional[Dict[str, Any]] = None,
        confidence: float = 0.9,
        impact: str = "low",
        risks: Optional[List[str]] = None,
        require_bound_gateway: bool = False,
    ) -> Module58EvaluationOutcome:
        norm_action = action.strip().lower()
        now_iso = datetime.now(timezone.utc).isoformat()

        if norm_action in MODULE_58_CORE_BLOCKED_ACTIONS:
            self._record_event(
                "EXECUTION_BLOCKED_BY_POLICY",
                module_id,
                f"Accion prohibida '{norm_action}' interceptada antes de ejecutarse.",
            )
            return Module58EvaluationOutcome(
                status="blocked",
                authorized=False,
                requires_human=True,
                reasons=(
                    f"Action '{norm_action}' prohibited by Module 58 core security policy",
                ),
                recommended_action="block",
                timestamp=now_iso,
            )

        if self._bound_gateway is not None:
            from photonic_ethics_58 import PhotonicDecision

            decision = PhotonicDecision(
                module_id=module_id,
                action=norm_action,
                evidence=dict(evidence or {}),
                risks=list(risks or []),
                impact=impact,
                confidence=confidence,
            )
            raw_res = self._bound_gateway.process_request(decision)
            return Module58EvaluationOutcome(
                status=str(raw_res.get("status", "review_required")),
                authorized=bool(raw_res.get("authorized", False)),
                requires_human=bool(raw_res.get("requires_human", True)),
                reasons=tuple(raw_res.get("reasons", ())),
                recommended_action=str(
                    raw_res.get("recommended_action", "request_human_review")
                ),
                timestamp=str(raw_res.get("timestamp", now_iso)),
            )

        if require_bound_gateway:
            raise Module58ProtectionError(
                "MODULE_58_NOT_REGISTERED",
                "Se requiere que el gateway del Modulo 58 este enlazado para evaluacion estricta.",
            )

        if norm_action in MODULE_58_HUMAN_REVIEW_ACTIONS:
            return Module58EvaluationOutcome(
                status="review_required",
                authorized=False,
                requires_human=True,
                reasons=(
                    f"Action '{norm_action}' requires human review (Module 58 fallback guard)",
                ),
                recommended_action="request_human_review",
                timestamp=now_iso,
            )

        return Module58EvaluationOutcome(
            status="approved",
            authorized=True,
            requires_human=False,
            reasons=("Operation within Module 58 baseline policy",),
            recommended_action="continue_within_scope",
            timestamp=now_iso,
        )

    def _record_event(self, event: str, target_module_id: str, detail: str) -> None:
        self._security_log.append({
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "event": event,
            "targetModuleId": target_module_id,
            "detail": detail,
        })
