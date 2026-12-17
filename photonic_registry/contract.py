#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
PHOTONIC 40x40 — REGISTRO UNIVERSAL DE MODULOS (FASE 1 ADITIVA)
Contrato Universal de Modulos (Python)

Define la identificacion canonica (ID unico, nombre, version SemVer, categoria,
runtime y operaciones disponibles) alineada con `photonic_universal_contract.json`
y con el registro TypeScript sin fusionar ambos motores.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from enum import Enum
from pathlib import Path
import json
import re
from typing import Any, Callable, Dict, Iterable, List, Optional, Tuple


UNIVERSAL_CONTRACT_NAME = "PHOTONIC_40x40_UNIVERSAL_MODULE_CONTRACT"
UNIVERSAL_CONTRACT_VERSION = "1.0.0"

MODULE_ID_REGEX = re.compile(r"^[a-z0-9][a-z0-9._-]{1,127}$")
SEMVER_REGEX = re.compile(
    r"^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)"
    r"(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?"
    r"(?:\+([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$"
)
OPERATION_NAME_REGEX = re.compile(r"^[a-zA-Z][a-zA-Z0-9_.:-]{0,127}$")


class UniversalModuleCategory(str, Enum):
    CORE_DSP_SDR = "core_dsp_sdr"
    PHYSICS_QUANTUM = "physics_quantum"
    CHEMISTRY_MOLECULAR = "chemistry_molecular"
    BIOLOGY_MEDICINE = "biology_medicine"
    COGNITION_AI = "cognition_ai"
    TEMPORAL_CLOCKS = "temporal_clocks"
    GRAPH_MULTISCALE = "graph_multiscale"
    ETHICS_GOVERNANCE = "ethics_governance"
    INTEGRATION_VALIDATION = "integration_validation"
    CUSTOM = "custom"


class UniversalRuntime(str, Enum):
    TYPESCRIPT = "typescript"
    PYTHON = "python"


class UniversalOriginType(str, Enum):
    NATIVE = "native"
    LEGACY_ADAPTER = "legacy_adapter"
    EXTERNAL_PLUGIN = "external_plugin"


class EthicalRiskLevel(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


@dataclass(frozen=True)
class OperationParameterSpec:
    name: str
    type: str
    required: bool = False
    default_value: Any = None
    description: str = ""

    def to_dict(self) -> Dict[str, Any]:
        return {
            "name": self.name,
            "type": self.type,
            "required": self.required,
            "defaultValue": self.default_value,
            "description": self.description,
        }


@dataclass(frozen=True)
class UniversalOperationDescriptor:
    name: str
    description: str
    parameters: Tuple[OperationParameterSpec, ...] = ()
    output_type: Optional[str] = None
    default_args: Optional[Dict[str, Any]] = None
    ethical_action: Optional[str] = None
    risk_level: EthicalRiskLevel = EthicalRiskLevel.LOW
    requires_human_review: bool = False
    idempotent: Optional[bool] = None

    def to_dict(self) -> Dict[str, Any]:
        payload: Dict[str, Any] = {
            "name": self.name,
            "description": self.description,
            "riskLevel": (
                self.risk_level.value
                if isinstance(self.risk_level, EthicalRiskLevel)
                else str(self.risk_level)
            ),
            "requiresHumanReview": self.requires_human_review,
        }
        if self.parameters:
            payload["parameters"] = [p.to_dict() for p in self.parameters]
        if self.output_type is not None:
            payload["outputType"] = self.output_type
        if self.default_args is not None:
            payload["defaultArgs"] = dict(self.default_args)
        if self.ethical_action is not None:
            payload["ethicalAction"] = self.ethical_action
        if self.idempotent is not None:
            payload["idempotent"] = self.idempotent
        return payload


@dataclass(frozen=True)
class UniversalOperationBinding:
    descriptor: UniversalOperationDescriptor
    handler: Callable[..., Any]


@dataclass(frozen=True)
class UniversalModuleMetadata:
    description: str
    origin_type: UniversalOriginType = UniversalOriginType.NATIVE
    source_file: Optional[str] = None
    tags: Tuple[str, ...] = ()
    capabilities: Tuple[str, ...] = ()
    dependencies: Tuple[str, ...] = ()
    protected: bool = False
    author: Optional[str] = None

    def to_dict(self, protected_override: Optional[bool] = None) -> Dict[str, Any]:
        is_protected = (
            self.protected if protected_override is None else bool(protected_override)
        )
        payload: Dict[str, Any] = {
            "description": self.description,
            "originType": (
                self.origin_type.value
                if isinstance(self.origin_type, UniversalOriginType)
                else str(self.origin_type)
            ),
            "protected": is_protected,
            "tags": list(self.tags),
            "capabilities": list(self.capabilities),
            "dependencies": list(self.dependencies),
        }
        if self.source_file is not None:
            payload["sourceFile"] = self.source_file
        if self.author is not None:
            payload["author"] = self.author
        return payload


@dataclass(frozen=True)
class UniversalModuleDefinition:
    id: str
    name: str
    version: str
    category: UniversalModuleCategory
    operations: Tuple[UniversalOperationBinding, ...]
    metadata: UniversalModuleMetadata
    runtime: UniversalRuntime = UniversalRuntime.PYTHON
    module_number: Optional[int] = None
    instance: Any = None


@dataclass(frozen=True)
class ContractValidationResult:
    valid: bool
    errors: Tuple[str, ...] = ()


class UniversalContractError(ValueError):
    def __init__(self, message: str, errors: Iterable[str] = ()):
        super().__init__(message)
        self.errors = tuple(errors)


def load_shared_contract_spec(
    contract_path: Optional[Path] = None,
) -> Dict[str, Any]:
    target = (
        contract_path
        if contract_path is not None
        else Path(__file__).resolve().parent.parent / "photonic_universal_contract.json"
    )
    with target.open("r", encoding="utf-8") as fh:
        return json.load(fh)


def validate_module_id(module_id: Any) -> bool:
    return isinstance(module_id, str) and bool(MODULE_ID_REGEX.match(module_id.strip()))


def validate_semver(version: Any) -> bool:
    return isinstance(version, str) and bool(SEMVER_REGEX.match(version.strip()))


def validate_operation_name(name: Any) -> bool:
    return isinstance(name, str) and bool(OPERATION_NAME_REGEX.match(name.strip()))


def validate_module_definition(
    definition: UniversalModuleDefinition,
) -> ContractValidationResult:
    errors: List[str] = []

    if not isinstance(definition, UniversalModuleDefinition):
        return ContractValidationResult(
            valid=False,
            errors=("La definicion del modulo debe ser una instancia de UniversalModuleDefinition.",),
        )

    if not validate_module_id(definition.id):
        errors.append(
            f"ID invalido '{definition.id}'. Debe cumplir {MODULE_ID_REGEX.pattern}."
        )

    if not isinstance(definition.name, str) or not definition.name.strip():
        errors.append("El campo 'name' es obligatorio y debe ser una cadena no vacia.")

    if not validate_semver(definition.version):
        errors.append(
            f"Version invalida '{definition.version}'. Debe cumplir formato SemVer (ej. 1.0.0)."
        )

    if not isinstance(definition.category, UniversalModuleCategory):
        valid_cats = ", ".join(c.value for c in UniversalModuleCategory)
        errors.append(
            f"Categoria invalida '{definition.category}'. Categorias validas: {valid_cats}."
        )

    if definition.runtime != UniversalRuntime.PYTHON:
        errors.append(
            f"Runtime invalido '{definition.runtime}' para el registro Python (se requiere 'python')."
        )

    if definition.module_number is not None:
        if (
            isinstance(definition.module_number, bool)
            or not isinstance(definition.module_number, int)
            or definition.module_number < 0
        ):
            errors.append("El campo 'module_number' debe ser un entero no negativo o None.")

    if not isinstance(definition.metadata, UniversalModuleMetadata) or not isinstance(
        definition.metadata.description, str
    ):
        errors.append("El campo 'metadata.description' es obligatorio.")
    elif not isinstance(definition.metadata.origin_type, UniversalOriginType):
        errors.append(f"Origen invalido '{definition.metadata.origin_type}'.")

    if not definition.operations:
        errors.append("El modulo debe declarar al menos una operacion en 'operations'.")
    else:
        seen_ops = set()
        for binding in definition.operations:
            if not isinstance(binding, UniversalOperationBinding):
                errors.append(
                    "Cada entrada de operacion debe ser UniversalOperationBinding."
                )
                continue
            desc = binding.descriptor
            op_name = desc.name.strip() if isinstance(desc.name, str) else ""
            if not validate_operation_name(op_name):
                errors.append(f"Nombre de operacion invalido '{desc.name}'.")
            elif op_name in seen_ops:
                errors.append(
                    f"Operacion duplicada '{op_name}' en el modulo '{definition.id}'."
                )
            else:
                seen_ops.add(op_name)

            if not isinstance(desc.description, str) or not desc.description.strip():
                errors.append(
                    f"La operacion '{op_name or '<desconocida>'}' requiere una descripcion."
                )

            if not callable(binding.handler):
                errors.append(
                    f"La operacion '{op_name or '<desconocida>'}' no tiene un handler ejecutable."
                )

    return ContractValidationResult(valid=len(errors) == 0, errors=tuple(errors))
