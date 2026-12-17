#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
PHOTONIC 40x40 — ADAPTADORES NO INVASIVOS (Python)

Permiten incorporar modulos Python existentes en fases posteriores sin reescribir
ni modificar sus archivos fuente (`photonic_central_integration.py`,
`photonic_ethics_58.py`, `central_medica_photonic_40x40.py`, `modulo_*.py`, etc.).
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any, Callable, Dict, Iterable, Mapping, Optional, Sequence, Tuple

from .contract import (
    EthicalRiskLevel,
    OperationParameterSpec,
    UniversalModuleCategory,
    UniversalModuleDefinition,
    UniversalModuleMetadata,
    UniversalOperationBinding,
    UniversalOperationDescriptor,
    UniversalOriginType,
    UniversalRuntime,
)
from .module58_protection import MODULE_58_CANONICAL_ID, MODULE_58_NUMBER


@dataclass(frozen=True)
class LegacyPythonOperationSpec:
    name: str
    description: str
    method_name: Optional[str] = None
    handler: Optional[Callable[..., Any]] = None
    parameters: Tuple[OperationParameterSpec, ...] = ()
    output_type: Optional[str] = None
    default_args: Optional[Dict[str, Any]] = None
    ethical_action: Optional[str] = None
    risk_level: EthicalRiskLevel = EthicalRiskLevel.LOW
    requires_human_review: bool = False
    idempotent: Optional[bool] = None


def adapt_legacy_instance(
    *,
    module_id: str,
    name: str,
    version: str,
    category: UniversalModuleCategory,
    instance: Any,
    description: str,
    operations: Sequence[LegacyPythonOperationSpec],
    module_number: Optional[int] = None,
    source_file: Optional[str] = None,
    tags: Iterable[str] = (),
    capabilities: Iterable[str] = (),
    dependencies: Iterable[str] = (),
) -> UniversalModuleDefinition:
    """
    Envuelve una instancia Python existente exponiendo sus metodos mediante
    operaciones del Contrato Universal sin alterar la clase original.
    """
    if instance is None:
        raise ValueError(f"La instancia del modulo legado '{module_id}' no puede ser None.")

    bindings = []
    for spec in operations:
        if spec.handler is not None:
            if not callable(spec.handler):
                raise TypeError(
                    f"El handler de '{spec.name}' en '{module_id}' no es ejecutable."
                )
            fn = spec.handler
        else:
            method_key = spec.method_name or spec.name
            candidate = getattr(instance, method_key, None)
            if not callable(candidate):
                raise AttributeError(
                    f"El metodo '{method_key}' no existe o no es ejecutable en '{module_id}'."
                )
            fn = candidate

        descriptor = UniversalOperationDescriptor(
            name=spec.name,
            description=spec.description,
            parameters=spec.parameters,
            output_type=spec.output_type,
            default_args=spec.default_args,
            ethical_action=spec.ethical_action,
            risk_level=spec.risk_level,
            requires_human_review=spec.requires_human_review,
            idempotent=spec.idempotent,
        )
        bindings.append(UniversalOperationBinding(descriptor=descriptor, handler=fn))

    return UniversalModuleDefinition(
        id=module_id,
        name=name,
        version=version,
        category=category,
        runtime=UniversalRuntime.PYTHON,
        module_number=module_number,
        metadata=UniversalModuleMetadata(
            description=description,
            origin_type=UniversalOriginType.LEGACY_ADAPTER,
            source_file=source_file,
            tags=tuple(tags),
            capabilities=tuple(capabilities),
            dependencies=tuple(dependencies),
            protected=(module_id == MODULE_58_CANONICAL_ID),
        ),
        operations=tuple(bindings),
        instance=instance,
    )


def adapt_central_component(
    component: Any,
    *,
    display_name: str,
    version: str,
    category: UniversalModuleCategory,
    module_id: Optional[str] = None,
    module_number: Optional[int] = None,
    source_file: Optional[str] = None,
    tags: Iterable[str] = (),
) -> UniversalModuleDefinition:
    """
    Adapta un `Component(name, instance, operations, description, active)` procedente
    de `photonic_central_integration.py` sin importar ni modificar ese archivo.
    """
    comp_name = getattr(component, "name", None)
    comp_instance = getattr(component, "instance", None)
    comp_ops = getattr(component, "operations", None)
    comp_desc = getattr(component, "description", "") or ""

    if not isinstance(comp_name, str) or not comp_name.strip():
        raise ValueError("El componente legado debe tener un atributo 'name' valido.")
    if not isinstance(comp_ops, Mapping) or not comp_ops:
        raise ValueError(
            f"El componente '{comp_name}' debe exponer un diccionario 'operations' no vacio."
        )

    clean_id = (module_id or comp_name).strip()
    bindings = []
    for op_name, fn in comp_ops.items():
        if not callable(fn):
            raise TypeError(f"La operacion '{op_name}' de '{comp_name}' no es ejecutable.")
        bindings.append(
            UniversalOperationBinding(
                descriptor=UniversalOperationDescriptor(
                    name=str(op_name),
                    description=f"Operacion adaptada '{op_name}' del componente '{comp_name}'.",
                ),
                handler=fn,
            )
        )

    return UniversalModuleDefinition(
        id=clean_id,
        name=display_name,
        version=version,
        category=category,
        runtime=UniversalRuntime.PYTHON,
        module_number=module_number,
        metadata=UniversalModuleMetadata(
            description=comp_desc or f"Componente legado adaptado: {comp_name}",
            origin_type=UniversalOriginType.LEGACY_ADAPTER,
            source_file=source_file,
            tags=tuple(tags),
            protected=(clean_id == MODULE_58_CANONICAL_ID),
        ),
        operations=tuple(bindings),
        instance=comp_instance,
    )


def adapt_python_module(
    *,
    module_id: str,
    name: str,
    version: str,
    category: UniversalModuleCategory,
    py_module: Any,
    description: str,
    operations: Sequence[LegacyPythonOperationSpec],
    module_number: Optional[int] = None,
    source_file: Optional[str] = None,
    tags: Iterable[str] = (),
) -> UniversalModuleDefinition:
    """
    Adapta un modulo Python importado (`import modulo_x`) exponiendo sus funciones
    de nivel superior sin alterar el archivo original.
    """
    resolved_source = source_file or getattr(py_module, "__file__", None)
    return adapt_legacy_instance(
        module_id=module_id,
        name=name,
        version=version,
        category=category,
        instance=py_module,
        description=description,
        operations=operations,
        module_number=module_number,
        source_file=resolved_source,
        tags=tags,
    )


def adapt_ethics_58_gateway(
    gateway: Any,
    *,
    version: str = "1.0.0",
    source_file: str = "photonic_ethics_58.py",
) -> UniversalModuleDefinition:
    """
    Adaptador especifico para registrar `PhotonicCentralEthicsGateway58`
    en el slot protegido `ethics_58`.
    """
    process_fn = getattr(gateway, "process_request", None)
    if not callable(process_fn):
        raise TypeError(
            "El gateway del Modulo 58 debe implementar el metodo process_request()."
        )

    def _handle_process_request(**kwargs: Any) -> Any:
        if "decision" in kwargs:
            return process_fn(kwargs["decision"])
        from photonic_ethics_58 import PhotonicDecision

        return process_fn(
            PhotonicDecision(
                module_id=str(kwargs.get("module_id", "")),
                action=str(kwargs.get("action", "")),
                evidence=dict(kwargs.get("evidence", {})),
                risks=list(kwargs.get("risks", [])),
                impact=str(kwargs.get("impact", "unknown")),
                confidence=float(kwargs.get("confidence", 0.0)),
            )
        )

    bindings = [
        UniversalOperationBinding(
            descriptor=UniversalOperationDescriptor(
                name="process_request",
                description="Evalua eticamente una decision de modulo bajo autonomia limitada.",
                ethical_action="validate",
                risk_level=EthicalRiskLevel.LOW,
                requires_human_review=False,
                idempotent=False,
            ),
            handler=_handle_process_request,
        )
    ]

    get_audit_fn = getattr(gateway, "get_audit_log", None)
    if callable(get_audit_fn):
        bindings.append(
            UniversalOperationBinding(
                descriptor=UniversalOperationDescriptor(
                    name="get_audit_log",
                    description="Retorna el historial de auditoria etica del Modulo 58.",
                    ethical_action="analyze",
                    risk_level=EthicalRiskLevel.LOW,
                    requires_human_review=False,
                    idempotent=True,
                ),
                handler=lambda **_: get_audit_fn(),
            )
        )

    return UniversalModuleDefinition(
        id=MODULE_58_CANONICAL_ID,
        name="Modulo 58: Etica, Responsabilidad y Autonomia Limitada",
        version=version,
        category=UniversalModuleCategory.ETHICS_GOVERNANCE,
        runtime=UniversalRuntime.PYTHON,
        module_number=MODULE_58_NUMBER,
        metadata=UniversalModuleMetadata(
            description=(
                "Pasarela etica central obligatoria (PhotonicCentralEthicsGateway58) "
                "con supervision humana y bloqueo de acciones prohibidas."
            ),
            origin_type=UniversalOriginType.LEGACY_ADAPTER,
            source_file=source_file,
            tags=("ethics", "module_58", "governance", "safety", "protected"),
            capabilities=("ethical_evaluation", "human_review_gating", "audit_trail"),
            protected=True,
        ),
        operations=tuple(bindings),
        instance=gateway,
    )
