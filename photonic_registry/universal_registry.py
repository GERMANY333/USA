#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
PHOTONIC 40x40 — REGISTRO UNIVERSAL DE MODULOS (Python)

Infraestructura extensible para registrar modulos ilimitados de forma organizada,
validar su contrato universal, proteger de manera obligatoria el Modulo 58 (`ethics_58`),
y exportar manifiestos JSON compatibles con el registro TypeScript sin fusionar motores.
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timezone
import json
from typing import Any, Dict, List, Optional, Set

from .contract import (
    UNIVERSAL_CONTRACT_NAME,
    UNIVERSAL_CONTRACT_VERSION,
    UniversalContractError,
    UniversalModuleCategory,
    UniversalModuleDefinition,
    UniversalOperationBinding,
    validate_module_definition,
)
from .module58_protection import (
    MODULE_58_CANONICAL_ID,
    Module58ProtectionError,
    Module58ProtectionGuard,
)


@dataclass
class _StoredUniversalModule:
    definition: UniversalModuleDefinition
    operations_map: Dict[str, UniversalOperationBinding]
    registered_at: str
    protected: bool
    active: bool = True


class UniversalModuleRegistryPy:
    def __init__(
        self,
        project_name: str = "PHOTONIC 40x40",
        require_ethics_58_for_guarded_execution: bool = False,
    ) -> None:
        self.project_name = project_name
        self.require_ethics_58_for_guarded_execution = (
            require_ethics_58_for_guarded_execution
        )
        self.protection_guard = Module58ProtectionGuard()
        self._modules: Dict[str, _StoredUniversalModule] = {}
        self._operation_index: Dict[str, Set[str]] = {}
        self._audit_trail: List[Dict[str, Any]] = []
        self._execution_counter = 0

    def register(
        self,
        definition: UniversalModuleDefinition,
        *,
        allow_canonical_module_58: bool = False,
    ) -> Dict[str, Any]:
        validation = validate_module_definition(definition)
        if not validation.valid:
            raise UniversalContractError(
                f"Definicion de modulo invalida para '{getattr(definition, 'id', '<desconocido>')}': "
                + " ".join(validation.errors),
                validation.errors,
            )

        clean_id = definition.id.strip()
        existing_ids = set(self._modules.keys())

        self.protection_guard.assert_registration_allowed(
            definition,
            existing_ids,
            allow_canonical_module_58=allow_canonical_module_58,
        )

        if clean_id in self._modules:
            raise UniversalContractError(
                f"El modulo '{clean_id}' ya esta registrado. No se permite sobrescribir modulos activos."
            )

        is_protected = (
            clean_id == MODULE_58_CANONICAL_ID
            or bool(definition.metadata.protected)
        )

        if clean_id == MODULE_58_CANONICAL_ID:
            if definition.instance is not None and callable(
                getattr(definition.instance, "process_request", None)
            ):
                self.protection_guard.bind_gateway(definition.instance)
            else:
                raise Module58ProtectionError(
                    "MODULE_58_IMPERSONATION",
                    "El modulo 'ethics_58' debe proporcionar una instancia compatible con process_request().",
                )

        ops_map: Dict[str, UniversalOperationBinding] = {}
        for binding in definition.operations:
            op_name = binding.descriptor.name.strip()
            ops_map[op_name] = binding
            self._operation_index.setdefault(op_name, set()).add(clean_id)

        registered_at = datetime.now(timezone.utc).isoformat()
        stored = _StoredUniversalModule(
            definition=UniversalModuleDefinition(
                id=clean_id,
                name=definition.name.strip(),
                version=definition.version.strip(),
                category=definition.category,
                operations=definition.operations,
                metadata=definition.metadata,
                runtime=definition.runtime,
                module_number=definition.module_number,
                instance=definition.instance,
            ),
            operations_map=ops_map,
            registered_at=registered_at,
            protected=is_protected,
            active=True,
        )

        self._modules[clean_id] = stored
        return self._to_manifest_entry(stored)

    def register_protected_module_58(
        self, definition: UniversalModuleDefinition
    ) -> Dict[str, Any]:
        return self.register(definition, allow_canonical_module_58=True)

    def set_active(self, module_id: str, active: bool) -> Dict[str, Any]:
        clean_id = module_id.strip()
        stored = self._modules.get(clean_id)
        if stored is None:
            raise UniversalContractError(f"Modulo no encontrado: '{clean_id}'.")

        self.protection_guard.assert_can_set_active(clean_id, active)
        stored.active = bool(active)
        return self._to_manifest_entry(stored)

    def unregister(self, module_id: str) -> bool:
        clean_id = module_id.strip()
        self.protection_guard.assert_can_unregister(clean_id)

        stored = self._modules.get(clean_id)
        if stored is None:
            return False

        if stored.protected:
            raise Module58ProtectionError(
                "MODULE_58_UNREGISTER_DENIED",
                f"El modulo protegido '{clean_id}' no puede ser eliminado.",
            )

        for op_name in stored.operations_map:
            holders = self._operation_index.get(op_name)
            if holders is not None:
                holders.discard(clean_id)
                if not holders:
                    self._operation_index.pop(op_name, None)

        del self._modules[clean_id]
        return True

    def has(self, module_id: str) -> bool:
        return module_id.strip() in self._modules

    def get(self, module_id: str) -> Optional[Dict[str, Any]]:
        stored = self._modules.get(module_id.strip())
        return self._to_manifest_entry(stored) if stored is not None else None

    def list(
        self,
        *,
        category: Optional[UniversalModuleCategory] = None,
        active_only: bool = False,
        tag: Optional[str] = None,
        operation: Optional[str] = None,
        protected_only: bool = False,
    ) -> List[Dict[str, Any]]:
        results: List[Dict[str, Any]] = []
        for stored in self._modules.values():
            if category is not None and stored.definition.category != category:
                continue
            if active_only and not stored.active:
                continue
            if protected_only and not stored.protected:
                continue
            if tag is not None and tag not in stored.definition.metadata.tags:
                continue
            if operation is not None and operation not in stored.operations_map:
                continue
            results.append(self._to_manifest_entry(stored))
        return results

    def find_by_operation(self, operation_name: str) -> List[Dict[str, Any]]:
        ids = self._operation_index.get(operation_name.strip(), set())
        return [
            self._to_manifest_entry(self._modules[mid])
            for mid in sorted(ids)
            if mid in self._modules
        ]

    def execute(
        self,
        module_id: str,
        operation_name: str,
        *,
        guard_with_ethics_58: bool = False,
        confidence: float = 0.9,
        impact: Optional[str] = None,
        risks: Optional[List[str]] = None,
        **kwargs: Any,
    ) -> Dict[str, Any]:
        self._execution_counter += 1
        execution_id = self._execution_counter
        timestamp = datetime.now(timezone.utc).isoformat()
        clean_id = module_id.strip()
        clean_op = operation_name.strip()

        stored = self._modules.get(clean_id)
        if stored is None:
            error = f"Modulo no registrado: '{clean_id}'."
            self._record_audit(
                execution_id, clean_id, clean_op, timestamp, False, "ERROR", error, "not_evaluated"
            )
            return {
                "success": False,
                "executionId": execution_id,
                "moduleId": clean_id,
                "moduleVersion": "0.0.0",
                "operation": clean_op,
                "runtime": "python",
                "timestamp": timestamp,
                "error": error,
                "ethicsStatus": "not_evaluated",
            }

        if not stored.active:
            error = f"El modulo '{clean_id}' esta desactivado."
            self._record_audit(
                execution_id, clean_id, clean_op, timestamp, False, "ERROR", error, "not_evaluated"
            )
            return {
                "success": False,
                "executionId": execution_id,
                "moduleId": clean_id,
                "moduleVersion": stored.definition.version,
                "operation": clean_op,
                "runtime": "python",
                "timestamp": timestamp,
                "error": error,
                "ethicsStatus": "not_evaluated",
            }

        binding = stored.operations_map.get(clean_op)
        if binding is None:
            error = f"Operacion '{clean_op}' no disponible en '{clean_id}'."
            self._record_audit(
                execution_id, clean_id, clean_op, timestamp, False, "ERROR", error, "not_evaluated"
            )
            return {
                "success": False,
                "executionId": execution_id,
                "moduleId": clean_id,
                "moduleVersion": stored.definition.version,
                "operation": clean_op,
                "runtime": "python",
                "timestamp": timestamp,
                "error": error,
                "ethicsStatus": "not_evaluated",
            }

        ethics_status = "not_evaluated"
        should_guard = clean_id != MODULE_58_CANONICAL_ID and (
            guard_with_ethics_58
            or self.require_ethics_58_for_guarded_execution
            or binding.descriptor.requires_human_review
        )
        ethical_action = binding.descriptor.ethical_action or clean_op

        if should_guard:
            outcome = self.protection_guard.evaluate_execution(
                clean_id,
                ethical_action,
                evidence={"args": kwargs, "operation": clean_op},
                confidence=confidence,
                impact=impact or binding.descriptor.risk_level.value,
                risks=risks,
                require_bound_gateway=self.require_ethics_58_for_guarded_execution,
            )
            ethics_status = outcome.status
            if not outcome.authorized or outcome.requires_human:
                error = f"ETHICS_58_{outcome.status.upper()}: " + "; ".join(outcome.reasons)
                self._record_audit(
                    execution_id,
                    clean_id,
                    clean_op,
                    timestamp,
                    False,
                    "ETHICS_DENIED",
                    error,
                    ethics_status,
                )
                return {
                    "success": False,
                    "executionId": execution_id,
                    "moduleId": clean_id,
                    "moduleVersion": stored.definition.version,
                    "operation": clean_op,
                    "runtime": "python",
                    "timestamp": timestamp,
                    "error": error,
                    "ethicsStatus": ethics_status,
                }
        else:
            baseline = self.protection_guard.evaluate_execution(
                clean_id,
                ethical_action,
                evidence={"args": kwargs},
            )
            if baseline.status == "blocked":
                error = "ETHICS_58_BLOCKED: " + "; ".join(baseline.reasons)
                self._record_audit(
                    execution_id,
                    clean_id,
                    clean_op,
                    timestamp,
                    False,
                    "ETHICS_BLOCKED",
                    error,
                    "blocked",
                )
                return {
                    "success": False,
                    "executionId": execution_id,
                    "moduleId": clean_id,
                    "moduleVersion": stored.definition.version,
                    "operation": clean_op,
                    "runtime": "python",
                    "timestamp": timestamp,
                    "error": error,
                    "ethicsStatus": "blocked",
                }

        try:
            result = binding.handler(**kwargs)
            self._record_audit(
                execution_id,
                clean_id,
                clean_op,
                timestamp,
                True,
                type(result).__name__,
                "",
                ethics_status,
            )
            return {
                "success": True,
                "executionId": execution_id,
                "moduleId": clean_id,
                "moduleVersion": stored.definition.version,
                "operation": clean_op,
                "runtime": "python",
                "timestamp": timestamp,
                "result": result,
                "ethicsStatus": ethics_status,
            }
        except Exception as exc:
            error_msg = f"{type(exc).__name__}: {exc}"
            self._record_audit(
                execution_id,
                clean_id,
                clean_op,
                timestamp,
                False,
                "ERROR",
                error_msg,
                ethics_status,
            )
            return {
                "success": False,
                "executionId": execution_id,
                "moduleId": clean_id,
                "moduleVersion": stored.definition.version,
                "operation": clean_op,
                "runtime": "python",
                "timestamp": timestamp,
                "error": error_msg,
                "ethicsStatus": ethics_status,
            }

    def get_audit_trail(self) -> List[Dict[str, Any]]:
        return [dict(entry) for entry in self._audit_trail]

    def export_manifest(self) -> Dict[str, Any]:
        entries = self.list()
        categories_count: Dict[str, int] = {}
        protected_modules: List[str] = []
        active_modules = 0

        for entry in entries:
            cat = entry["category"]
            categories_count[cat] = categories_count.get(cat, 0) + 1
            if entry["active"]:
                active_modules += 1
            if entry["protected"]:
                protected_modules.append(entry["id"])

        return {
            "contractName": UNIVERSAL_CONTRACT_NAME,
            "contractVersion": UNIVERSAL_CONTRACT_VERSION,
            "project": self.project_name,
            "runtime": "python",
            "generatedAt": datetime.now(timezone.utc).isoformat(),
            "totalModules": len(entries),
            "activeModules": active_modules,
            "protectedModules": protected_modules,
            "categoriesCount": categories_count,
            "modules": entries,
        }

    def export_manifest_json(self) -> str:
        return json.dumps(self.export_manifest(), indent=2, ensure_ascii=False, default=str)

    @staticmethod
    def _to_manifest_entry(stored: _StoredUniversalModule) -> Dict[str, Any]:
        d = stored.definition
        return {
            "id": d.id,
            "name": d.name,
            "version": d.version,
            "category": d.category.value,
            "runtime": d.runtime.value,
            "moduleNumber": d.module_number,
            "active": stored.active,
            "protected": stored.protected,
            "registeredAt": stored.registered_at,
            "metadata": d.metadata.to_dict(protected_override=stored.protected),
            "operations": [b.descriptor.to_dict() for b in stored.operations_map.values()],
        }

    def _record_audit(
        self,
        execution_id: int,
        module_id: str,
        operation: str,
        timestamp: str,
        success: bool,
        result_type: str,
        error: str,
        ethics_status: str,
    ) -> None:
        self._audit_trail.append({
            "executionId": execution_id,
            "moduleId": module_id,
            "operation": operation,
            "runtime": "python",
            "timestamp": timestamp,
            "success": success,
            "resultType": result_type,
            "error": error,
            "ethicsStatus": ethics_status,
        })


def create_universal_registry_py(
    project_name: str = "PHOTONIC 40x40",
    require_ethics_58_for_guarded_execution: bool = False,
) -> UniversalModuleRegistryPy:
    return UniversalModuleRegistryPy(
        project_name=project_name,
        require_ethics_58_for_guarded_execution=require_ethics_58_for_guarded_execution,
    )


# Instancia aditiva del Registro Universal Python.
# En Fase 1 permanece desacoplada y sin migracion automatica de modulos existentes.
universal_registry_py = UniversalModuleRegistryPy(project_name="PHOTONIC 40x40")
