#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Pruebas unitarias de Fase 1 (aditiva) para el Registro Universal Photonic 40x40 (Python).
Verifica contrato comun, registro ilimitado, adaptadores y proteccion obligatoria del Modulo 58.
"""

import json
import types
import unittest

from photonic_ethics_58 import PhotonicCentralEthicsGateway58
from photonic_registry import (
    MODULE_58_CANONICAL_ID,
    LegacyPythonOperationSpec,
    Module58ProtectionError,
    UniversalContractError,
    UniversalModuleCategory,
    UniversalModuleDefinition,
    UniversalModuleMetadata,
    UniversalOperationBinding,
    UniversalOperationDescriptor,
    UniversalRuntime,
    adapt_central_component,
    adapt_ethics_58_gateway,
    adapt_legacy_instance,
    adapt_python_module,
    create_universal_registry_py,
    load_shared_contract_spec,
)


class _DummyLegacyEngine:
    def compute(self, x: int = 2) -> int:
        return x * 40


class _DummyCentralComponent:
    def __init__(self):
        self.name = "dummy_component"
        self.instance = _DummyLegacyEngine()
        self.operations = {"compute": lambda x=2: self.instance.compute(x)}
        self.description = "Componente simulado de prueba"
        self.active = True


class TestUniversalRegistryPhase1(unittest.TestCase):
    def test_shared_json_contract_parity(self):
        spec = load_shared_contract_spec()
        self.assertEqual(spec["contract_name"], "PHOTONIC_40x40_UNIVERSAL_MODULE_CONTRACT")
        self.assertEqual(spec["contract_version"], "1.0.0")
        self.assertEqual(
            set(spec["categories"]),
            {c.value for c in UniversalModuleCategory},
        )
        self.assertEqual(set(spec["runtimes"]), {r.value for r in UniversalRuntime})
        self.assertEqual(spec["module_58_protection"]["canonical_id"], MODULE_58_CANONICAL_ID)

    def test_unlimited_registration_and_lookup(self):
        reg = create_universal_registry_py()
        for idx in range(1, 25):
            defn = UniversalModuleDefinition(
                id=f"synthetic.module_{idx}",
                name=f"Modulo Sintetico {idx}",
                version="1.0.0",
                category=UniversalModuleCategory.CUSTOM,
                metadata=UniversalModuleMetadata(
                    description=f"Modulo sintetico {idx} para pruebas de escala.",
                    tags=("synthetic", f"batch_{idx % 3}"),
                ),
                operations=(
                    UniversalOperationBinding(
                        descriptor=UniversalOperationDescriptor(
                            name="ping",
                            description="Retorna confirmacion del modulo.",
                            ethical_action="analyze",
                        ),
                        handler=lambda n=idx: {"pong": n},
                    ),
                ),
            )
            reg.register(defn)

        self.assertEqual(len(reg.list()), 24)
        self.assertEqual(len(reg.find_by_operation("ping")), 24)
        res = reg.execute("synthetic.module_7", "ping")
        self.assertTrue(res["success"])
        self.assertEqual(res["result"], {"pong": 7})

    def test_invalid_contract_rejected(self):
        reg = create_universal_registry_py()
        bad_defn = UniversalModuleDefinition(
            id="INVALID ID!",
            name="",
            version="not-semver",
            category=UniversalModuleCategory.CUSTOM,
            metadata=UniversalModuleMetadata(description="Bad"),
            operations=(),
        )
        with self.assertRaises(UniversalContractError):
            reg.register(bad_defn)

    def test_module_58_mandatory_protection(self):
        reg = create_universal_registry_py(require_ethics_58_for_guarded_execution=True)

        # 1. Rechazar suplantacion por alias o numero 58 sin autorizacion
        fake_58 = UniversalModuleDefinition(
            id="modulo_58",
            name="Fake 58",
            version="1.0.0",
            category=UniversalModuleCategory.ETHICS_GOVERNANCE,
            module_number=58,
            metadata=UniversalModuleMetadata(description="Intento de suplantacion"),
            operations=(
                UniversalOperationBinding(
                    descriptor=UniversalOperationDescriptor(
                        name="analyze",
                        description="Operacion dummy",
                    ),
                    handler=lambda: True,
                ),
            ),
        )
        with self.assertRaises(Module58ProtectionError) as ctx_imp:
            reg.register(fake_58)
        self.assertEqual(ctx_imp.exception.code, "MODULE_58_IMPERSONATION")

        # 2. Registrar gateway canonico real del Modulo 58 mediante adaptador
        gateway = PhotonicCentralEthicsGateway58()
        mod58_def = adapt_ethics_58_gateway(gateway)
        entry = reg.register_protected_module_58(mod58_def)
        self.assertTrue(entry["protected"])
        self.assertEqual(entry["id"], "ethics_58")

        # 3. Prohibido sobrescribir, desactivar o eliminar
        with self.assertRaises(Module58ProtectionError) as ctx_over:
            reg.register_protected_module_58(mod58_def)
        self.assertEqual(ctx_over.exception.code, "MODULE_58_OVERWRITE_DENIED")

        with self.assertRaises(Module58ProtectionError) as ctx_deact:
            reg.set_active("ethics_58", False)
        self.assertEqual(ctx_deact.exception.code, "MODULE_58_DEACTIVATE_DENIED")

        with self.assertRaises(Module58ProtectionError) as ctx_del:
            reg.unregister("ethics_58")
        self.assertEqual(ctx_del.exception.code, "MODULE_58_UNREGISTER_DENIED")

        # 4. Bloqueo de acciones nucleo prohibidas incluso en otros modulos
        unsafe_mod = UniversalModuleDefinition(
            id="unsafe.probe",
            name="Probe Inseguro",
            version="1.0.0",
            category=UniversalModuleCategory.CUSTOM,
            metadata=UniversalModuleMetadata(description="Prueba de bloqueo"),
            operations=(
                UniversalOperationBinding(
                    descriptor=UniversalOperationDescriptor(
                        name="disable_safety",
                        description="Intento prohibido",
                    ),
                    handler=lambda: "never",
                ),
            ),
        )
        with self.assertRaises(Module58ProtectionError) as ctx_blk:
            reg.register(unsafe_mod)
        self.assertEqual(ctx_blk.exception.code, "MODULE_58_BLOCKED_ACTION")

    def test_non_invasive_adapters_and_manifest_export(self):
        reg = create_universal_registry_py()
        reg.register_protected_module_58(
            adapt_ethics_58_gateway(PhotonicCentralEthicsGateway58())
        )

        legacy = _DummyLegacyEngine()
        reg.register(
            adapt_legacy_instance(
                module_id="legacy.dummy",
                name="Legacy Dummy Adapter",
                version="1.2.0",
                category=UniversalModuleCategory.PHYSICS_QUANTUM,
                instance=legacy,
                description="Adaptador no invasivo de instancia Python.",
                operations=[
                    LegacyPythonOperationSpec(
                        name="compute",
                        description="Multiplica por 40 sin modificar la clase original.",
                        ethical_action="analyze",
                    )
                ],
                tags=["legacy", "adapter"],
            )
        )

        comp = _DummyCentralComponent()
        reg.register(
            adapt_central_component(
                comp,
                module_id="central.dummy",
                display_name="Central Component Dummy",
                version="1.0.0",
                category=UniversalModuleCategory.INTEGRATION_VALIDATION,
            )
        )

        fake_py_mod = types.SimpleNamespace(
            __file__="virtual_mod.py",
            echo=lambda msg="ok": {"echo": msg},
        )
        reg.register(
            adapt_python_module(
                module_id="py.namespace.dummy",
                name="Python Namespace Dummy",
                version="1.0.0",
                category=UniversalModuleCategory.CUSTOM,
                py_module=fake_py_mod,
                description="Adaptador de espacio de nombres Python.",
                operations=[
                    LegacyPythonOperationSpec(
                        name="echo",
                        description="Eco de prueba.",
                        ethical_action="analyze",
                    )
                ],
            )
        )

        res = reg.execute("legacy.dummy", "compute", guard_with_ethics_58=True, x=3)
        self.assertTrue(res["success"])
        self.assertEqual(res["result"], 120)
        self.assertEqual(res["ethicsStatus"], "approved")

        manifest = json.loads(reg.export_manifest_json())
        self.assertEqual(manifest["runtime"], "python")
        self.assertEqual(manifest["totalModules"], 4)
        self.assertIn("ethics_58", manifest["protectedModules"])


if __name__ == "__main__":
    unittest.main()
