#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
=========================================================
PHOTONIC 40x40
MODULO 6 - VALIDACION GLOBAL DEL ECOSISTEMA
=========================================================

Funciones:
1. Comprobar los modulos registrados.
2. Verificar las cinco escalas.
3. Inspeccionar nodos y relaciones.
4. Revisar registros energeticos.
5. Comprobar el historial comun.
6. Revisar la integracion del motor central.
7. Detectar inconsistencias.
8. Generar un informe JSON.

IMPORTANTE:
Este modulo inspecciona y valida estructuras existentes.
No modifica los datos originales.
No sustituye los motores cientificos.
"""

from dataclasses import dataclass, asdict
from datetime import datetime, timezone
from typing import Any
import json


# =========================================================
# 1. ESCALAS DEL ECOSISTEMA
# =========================================================

REQUIRED_SCALES = {
    "NUCLEAR",
    "ATOMIC",
    "MOLECULAR",
    "CELLULAR",
    "BIOMEDICAL"
}


# =========================================================
# 2. RESULTADO DE CADA COMPROBACION
# =========================================================

@dataclass
class ValidationCheck:

    name: str
    success: bool
    message: str
    details: dict


# =========================================================
# 3. MOTOR DE VALIDACION GLOBAL
# =========================================================

class PhotonicGlobalValidator:

    def __init__(
        self,
        central_engine=None,
        graph_engine=None,
        expected_components=None
    ):

        self.central_engine = central_engine
        self.graph_engine = graph_engine

        self.expected_components = (
            expected_components
            or ["module_1", "module_2", "module_3",
                "module_4", "module_5"]
        )

        self.checks = []
        self.started_at = None

    # -----------------------------------------------------
    # REGISTRO DE RESULTADOS
    # -----------------------------------------------------

    def _add_check(
        self,
        name,
        success,
        message,
        details=None
    ):

        self.checks.append(
            ValidationCheck(
                name=name,
                success=bool(success),
                message=message,
                details=details or {}
            )
        )

    # -----------------------------------------------------
    # 4. COMPROBAR MOTOR CENTRAL
    # -----------------------------------------------------

    def validate_central_engine(self):

        if self.central_engine is None:

            self._add_check(
                "central_engine",
                False,
                "Motor central no proporcionado."
            )

            return

        components = getattr(
            self.central_engine,
            "components",
            None
        )

        if not isinstance(components, dict):

            self._add_check(
                "central_engine",
                False,
                "No se encuentra el registro de componentes."
            )

            return

        registered = list(components.keys())

        active = [
            name
            for name, component in components.items()
            if getattr(component, "active", False)
        ]

        missing = [
            name
            for name in self.expected_components
            if name not in registered
        ]

        self._add_check(
            "central_engine",
            len(missing) == 0,
            (
                "Componentes esperados registrados."
                if not missing
                else "Faltan componentes esperados."
            ),
            {
                "registered": registered,
                "active": active,
                "missing": missing
            }
        )

    # -----------------------------------------------------
    # 5. COMPROBAR OPERACIONES DE LOS MODULOS
    # -----------------------------------------------------

    def validate_component_operations(self):

        if self.central_engine is None:
            return

        components = getattr(
            self.central_engine,
            "components",
            {}
        )

        results = {}

        for name, component in components.items():

            operations = getattr(
                component,
                "operations",
                {}
            )

            invalid = [
                operation_name
                for operation_name, function
                in operations.items()
                if not callable(function)
            ]

            results[name] = {
                "operation_count": len(operations),
                "invalid_operations": invalid,
                "valid": len(invalid) == 0
            }

        all_valid = all(
            item["valid"]
            for item in results.values()
        )

        self._add_check(
            "component_operations",
            all_valid,
            "Inspeccion de operaciones finalizada.",
            results
        )

    # -----------------------------------------------------
    # 6. COMPROBAR LAS CINCO ESCALAS
    # -----------------------------------------------------

    def validate_scales(self):

        if self.graph_engine is None:

            self._add_check(
                "multiscale",
                False,
                "Motor de grafos no proporcionado."
            )

            return

        nodes = getattr(
            self.graph_engine,
            "nodes",
            None
        )

        if not isinstance(nodes, dict):

            self._add_check(
                "multiscale",
                False,
                "No se puede inspeccionar el registro de nodos."
            )

            return

        detected = set()

        for node in nodes.values():

            scale = getattr(node, "scale", None)

            if scale is None and isinstance(node, dict):
                scale = node.get("scale")

            if hasattr(scale, "value"):
                scale = scale.value

            if scale is not None:
                detected.add(str(scale).upper())

        missing = sorted(
            REQUIRED_SCALES - detected
        )

        self._add_check(
            "multiscale",
            len(missing) == 0,
            (
                "Las cinco escalas estan representadas."
                if not missing
                else "Hay escalas sin representar."
            ),
            {
                "detected_scales": sorted(detected),
                "missing_scales": missing,
                "required_scales": sorted(REQUIRED_SCALES)
            }
        )

    # -----------------------------------------------------
    # 7. COMPROBAR INTEGRIDAD DEL GRAFO
    # -----------------------------------------------------

    def validate_graph_integrity(self):

        if self.graph_engine is None:
            return

        nodes = getattr(
            self.graph_engine,
            "nodes",
            None
        )

        edges = getattr(
            self.graph_engine,
            "edges",
            None
        )

        if not isinstance(nodes, dict) or not isinstance(edges, dict):

            self._add_check(
                "graph_integrity",
                False,
                "Estructura de nodos o enlaces no reconocida."
            )

            return

        invalid_edges = []

        for edge_id, edge in edges.items():

            source = getattr(edge, "source", None)
            target = getattr(edge, "target", None)

            if isinstance(edge, dict):
                source = edge.get("source", source)
                target = edge.get("target", target)

            if source not in nodes or target not in nodes:

                invalid_edges.append(str(edge_id))

        self._add_check(
            "graph_integrity",
            len(invalid_edges) == 0,
            (
                "Todas las relaciones tienen nodos existentes."
                if not invalid_edges
                else "Se encontraron relaciones inconsistentes."
            ),
            {
                "node_count": len(nodes),
                "edge_count": len(edges),
                "invalid_edges": invalid_edges
            }
        )

    # -----------------------------------------------------
    # 8. COMPROBAR REGISTROS ENERGETICOS
    # -----------------------------------------------------

    def validate_energy_records(self):

        if self.graph_engine is None:
            return

        nodes = getattr(
            self.graph_engine,
            "nodes",
            {}
        )

        total = 0
        incomplete = []

        for node_id, node in nodes.items():

            energies = getattr(
                node,
                "energies",
                []
            )

            if isinstance(node, dict):
                energies = node.get("energies", energies)

            for energy in energies:

                total += 1

                unit = getattr(energy, "unit", None)
                source = getattr(energy, "source", None)

                if isinstance(energy, dict):
                    unit = energy.get("unit", unit)
                    source = energy.get("source", source)

                if not unit or not source:

                    incomplete.append(str(node_id))

        self._add_check(
            "energy_records",
            len(incomplete) == 0,
            (
                "Registros energeticos con unidad y fuente."
                if not incomplete
                else "Hay registros energeticos incompletos."
            ),
            {
                "total_energy_records": total,
                "incomplete_records": incomplete
            }
        )

    # -----------------------------------------------------
    # 9. COMPROBAR HISTORIAL COMUN
    # -----------------------------------------------------

    def validate_history(self):

        if self.central_engine is None:
            return

        history = getattr(
            self.central_engine,
            "history",
            None
        )

        if not isinstance(history, list):

            self._add_check(
                "common_history",
                False,
                "No se encuentra un historial comun valido."
            )

            return

        invalid_records = []

        for index, record in enumerate(history):

            if isinstance(record, dict):

                success = record.get("success")
                execution_id = record.get("execution_id")

            else:

                success = getattr(record, "success", None)
                execution_id = getattr(
                    record,
                    "execution_id",
                    None
                )

            if success is None:
                invalid_records.append(index)

        self._add_check(
            "common_history",
            len(invalid_records) == 0,
            (
                "Historial inspeccionado correctamente."
                if not invalid_records
                else "Hay registros incompletos."
            ),
            {
                "record_count": len(history),
                "invalid_records": invalid_records
            }
        )

    # -----------------------------------------------------
    # 10. EJECUTAR VALIDACION GLOBAL
    # -----------------------------------------------------

    def run_all(self):

        self.checks = []

        self.started_at = datetime.now(
            timezone.utc
        ).isoformat()

        self.validate_central_engine()
        self.validate_component_operations()
        self.validate_scales()
        self.validate_graph_integrity()
        self.validate_energy_records()
        self.validate_history()

        passed = sum(
            1 for check in self.checks
            if check.success
        )

        failed = len(self.checks) - passed

        return {
            "project": "PHOTONIC 40x40",
            "module": 6,
            "validation_time": self.started_at,
            "status": (
                "PASSED"
                if failed == 0 and self.checks
                else "NEEDS_REVIEW"
            ),
            "total_checks": len(self.checks),
            "passed": passed,
            "failed": failed,
            "checks": [
                asdict(check)
                for check in self.checks
            ]
        }

    # -----------------------------------------------------
    # 11. EXPORTAR INFORME
    # -----------------------------------------------------

    def export_json(self):

        report = self.run_all()

        return json.dumps(
            report,
            indent=4,
            ensure_ascii=False,
            default=str
        )

    def save_report(
        self,
        filename="photonic_global_validation.json"
    ):

        report = self.export_json()

        with open(filename, "w", encoding="utf-8") as file:
            file.write(report)

        return filename


# =========================================================
# 12. EJECUCION
# =========================================================

if __name__ == "__main__":

    print("PHOTONIC 40x40")
    print("MODULO 6 - VALIDACION GLOBAL")

    print(
        "Este archivo necesita recibir las instancias "
        "reales de los motores para realizar la validacion."
    )

    print(
        "No se inventan resultados ni se modifican "
        "los datos originales."
    )
