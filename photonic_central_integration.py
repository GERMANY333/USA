#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
PHOTONIC 40x40
MODULO 5 - MOTOR CENTRAL DE INTEGRACION

Objetivos:
- Registrar los motores existentes.
- Conectar sus operaciones mediante un punto central.
- Ejecutar operaciones sin duplicar calculos.
- Mantener un historial comun.
- Registrar errores y resultados.
- Facilitar la integracion futura de nuevos modulos.

Este motor no sustituye los calculos cientificos de los modulos.
Los resultados los producen los motores especializados.
"""

from dataclasses import dataclass, field, asdict
from datetime import datetime, timezone
from typing import Any, Callable
import json
import traceback


@dataclass
class Component:
    name: str
    instance: Any
    operations: dict[str, Callable]
    description: str = ""
    active: bool = True


@dataclass
class ExecutionRecord:
    execution_id: int
    component: str
    operation: str
    timestamp: str
    success: bool
    result_type: str
    error: str = ""


class PhotonicCentralEngine:

    def __init__(self, project_name="PHOTONIC 40x40", auto_register_clocks=True):

        self.project_name = project_name

        # Modulos registrados
        self.components: dict[str, Component] = {}

        # Historial de ejecuciones
        self.history: list[ExecutionRecord] = []

        self.execution_counter = 0

        self.system_status = "INITIALIZED"

        if auto_register_clocks:
            self._auto_register_hybrid_subatomic_clock()

    def _auto_register_hybrid_subatomic_clock(self):
        try:
            self.register_hybrid_subatomic_clock()
        except ImportError:
            pass

    def register_hybrid_subatomic_clock(
        self,
        clock_instance=None,
        component_name: str = "hybrid_subatomic_clock"
    ):
        """
        Registra HybridSubatomicClock dentro del motor central sin duplicar
        calculos temporales y manteniendo trazabilidad en self.history.
        """
        if clock_instance is None:
            from hybrid_subatomic_clock import HybridSubatomicClock
            clock = HybridSubatomicClock()
        else:
            clock = clock_instance

        if component_name in self.components:
            return {
                "registered": True,
                "already_registered": True,
                "component": component_name,
                "operations": list(self.components[component_name].operations.keys()),
            }

        def _reset_clock():
            clock.__init__()
            return {
                "reset": True,
                "status": clock.audit()["status"],
            }

        return self.register_component(
            component_name,
            clock,
            {
                "tick": lambda operations=1: clock.tick(operations=int(operations)),
                "audit": lambda: clock.audit(),
                "get_records": lambda limit=10: (
                    list(clock.records[-int(limit):])
                    if limit and int(limit) > 0
                    else list(clock.records)
                ),
                "reset": _reset_clock,
            },
            "Reloj hibrido subatomico (perf_counter + ciclos computacionales + auditoria UTC).",
        )

    # --------------------------------------------------
    # 1. REGISTRO DE MODULOS
    # --------------------------------------------------

    def register_component(
        self,
        name: str,
        instance: Any,
        operations: dict[str, Callable],
        description: str = ""
    ):

        if not name:
            raise ValueError("El modulo necesita un nombre.")

        if instance is None:
            raise ValueError("La instancia del modulo no puede ser None.")

        if not operations:
            raise ValueError(
                "El modulo debe registrar al menos una operacion."
            )

        for operation_name, function in operations.items():

            if not callable(function):
                raise TypeError(
                    f"La operacion '{operation_name}' no es ejecutable."
                )

        if name in self.components:
            raise ValueError(
                f"El modulo '{name}' ya esta registrado."
            )

        self.components[name] = Component(
            name=name,
            instance=instance,
            operations=operations,
            description=description
        )

        return {
            "registered": True,
            "component": name,
            "operations": list(operations.keys())
        }

    # --------------------------------------------------
    # 2. ACTIVAR Y DESACTIVAR MODULOS
    # --------------------------------------------------

    def set_component_status(self, name: str, active: bool):

        component = self.components.get(name)

        if component is None:
            raise KeyError(f"Modulo desconocido: {name}")

        component.active = bool(active)

        return {
            "component": name,
            "active": component.active
        }

    # --------------------------------------------------
    # 3. CONSULTAR MODULOS DISPONIBLES
    # --------------------------------------------------

    def list_components(self):

        result = []

        for name, component in self.components.items():

            result.append({
                "name": name,
                "active": component.active,
                "description": component.description,
                "operations": list(
                    component.operations.keys()
                )
            })

        return result

    # --------------------------------------------------
    # 4. EJECUCION CENTRALIZADA
    # --------------------------------------------------

    def execute(
        self,
        component_name: str,
        operation_name: str,
        **kwargs
    ):

        self.execution_counter += 1

        execution_id = self.execution_counter

        timestamp = datetime.now(
            timezone.utc
        ).isoformat()

        component = self.components.get(component_name)

        if component is None:

            self._record_execution(
                execution_id,
                component_name,
                operation_name,
                timestamp,
                False,
                "ERROR",
                "Modulo no registrado."
            )

            raise KeyError(
                f"Modulo no registrado: {component_name}"
            )

        if not component.active:

            self._record_execution(
                execution_id,
                component_name,
                operation_name,
                timestamp,
                False,
                "ERROR",
                "Modulo desactivado."
            )

            raise RuntimeError(
                f"El modulo '{component_name}' esta desactivado."
            )

        function = component.operations.get(operation_name)

        if function is None:

            self._record_execution(
                execution_id,
                component_name,
                operation_name,
                timestamp,
                False,
                "ERROR",
                "Operacion no disponible."
            )

            raise KeyError(
                f"Operacion '{operation_name}' no disponible "
                f"en '{component_name}'."
            )

        try:

            # El calculo se delega al modulo especializado.
            result = function(**kwargs)

            self._record_execution(
                execution_id,
                component_name,
                operation_name,
                timestamp,
                True,
                type(result).__name__
            )

            return {
                "success": True,
                "execution_id": execution_id,
                "component": component_name,
                "operation": operation_name,
                "result": result
            }

        except Exception as error:

            error_message = (
                f"{type(error).__name__}: {error}"
            )

            self._record_execution(
                execution_id,
                component_name,
                operation_name,
                timestamp,
                False,
                "ERROR",
                error_message
            )

            raise

    # --------------------------------------------------
    # 5. HISTORIAL COMUN
    # --------------------------------------------------

    def _record_execution(
        self,
        execution_id,
        component,
        operation,
        timestamp,
        success,
        result_type,
        error=""
    ):

        record = ExecutionRecord(
            execution_id=execution_id,
            component=component,
            operation=operation,
            timestamp=timestamp,
            success=success,
            result_type=result_type,
            error=error
        )

        self.history.append(record)

    def get_history(self):

        return [
            asdict(record)
            for record in self.history
        ]

    # --------------------------------------------------
    # 6. ESTADO GENERAL DEL ECOSISTEMA
    # --------------------------------------------------

    def system_report(self):

        total = len(self.history)

        successful = sum(
            1 for item in self.history
            if item.success
        )

        failed = total - successful

        active_components = sum(
            1 for component in self.components.values()
            if component.active
        )

        return {
            "project": self.project_name,
            "system_status": self.system_status,
            "registered_components": len(self.components),
            "active_components": active_components,
            "total_executions": total,
            "successful_executions": successful,
            "failed_executions": failed,
            "components": self.list_components()
        }

    # --------------------------------------------------
    # 7. VERIFICACION DE INTEGRACION
    # --------------------------------------------------

    def integration_check(self):

        checks = []

        for name, component in self.components.items():

            operations_valid = all(
                callable(function)
                for function in component.operations.values()
            )

            checks.append({
                "component": name,
                "instance_available": (
                    component.instance is not None
                ),
                "operations_valid": operations_valid,
                "active": component.active,
                "status": (
                    "REGISTERED"
                    if operations_valid
                    else "INVALID"
                )
            })

        all_valid = all(
            item["status"] == "REGISTERED"
            for item in checks
        )

        self.system_status = (
            "READY_FOR_TESTING"
            if all_valid and checks
            else "INCOMPLETE"
        )

        return {
            "integration_valid": all_valid and bool(checks),
            "system_status": self.system_status,
            "checks": checks
        }

    # --------------------------------------------------
    # 8. EXPORTACION JSON
    # --------------------------------------------------

    def export_report(self):

        data = {
            "system": self.system_report(),
            "integration": self.integration_check(),
            "history": self.get_history()
        }

        return json.dumps(
            data,
            indent=4,
            ensure_ascii=False,
            default=str
        )

    def save_report(self, filename="photonic_central_report.json"):

        with open(filename, "w", encoding="utf-8") as file:

            file.write(self.export_report())

        return filename

    # --------------------------------------------------
    # 9. TEST DE CICLO CREAR -> MODIFICAR -> ELIMINAR EN MOTOR DE GRAFOS
    # --------------------------------------------------

    def run_structure_lifecycle_test(self, multiscale_engine=None):
        """
        Ejecuta a traves de PhotonicCentralEngine.execute() la creacion,
        modificacion y eliminacion de una estructura de prueba en el motor
        de grafos (Modulo 4), verificando el registro completo en el historial comun.
        """
        if multiscale_engine is None:
            from multiscale_energy_graph import (
                PhotonicMultiscaleEngine,
                Relation,
                Scale,
            )
            graph_engine = PhotonicMultiscaleEngine()
        else:
            from multiscale_energy_graph import Relation, Scale
            graph_engine = multiscale_engine.clone_engine()

        component_name = "modulo_4_test_ciclo"
        if component_name not in self.components:
            self.register_component(
                component_name,
                graph_engine,
                {
                    "add_node": lambda name, scale, category, properties=None: {
                        "node_id": graph_engine.add_node(
                            name, Scale(scale), category, properties or {}
                        )
                    },
                    "modify_property": lambda node_id, property_name, new_value: graph_engine.modify_property(
                        node_id, property_name, new_value
                    ),
                    "modify_node": lambda node_id, name=None, scale=None, category=None, properties=None: graph_engine.modify_node(
                        node_id,
                        name=name,
                        scale=Scale(scale) if scale else None,
                        category=category,
                        properties=properties,
                    ),
                    "add_relation": lambda source_id, target_id, relation, properties=None: {
                        "edge_id": graph_engine.add_relation(
                            source_id, target_id, Relation(relation), properties or {}
                        )
                    },
                    "modify_relation": lambda edge_id, relation=None, properties=None: graph_engine.modify_relation(
                        edge_id,
                        relation=Relation(relation) if relation else None,
                        properties=properties,
                    ),
                    "remove_relation": lambda edge_id: graph_engine.remove_relation(edge_id),
                    "remove_node": lambda node_id: graph_engine.remove_node(node_id),
                    "export_graph": lambda: graph_engine.export_graph(),
                },
                "Componente de prueba de ciclo de vida conectado al Modulo 4.",
            )

        self.integration_check()

        initial_nodes = len(graph_engine.nodes)
        initial_edges = len(graph_engine.edges)
        initial_history_len = len(self.history)
        initial_graph_history_len = len(graph_engine.history)

        # 1. CREACION
        node_a_res = self.execute(
            component_name,
            "add_node",
            name="Estructura Prueba ATP",
            scale="molecular",
            category="cofactor",
            properties={"formula": "C10H16N5O13P3", "estado": "inicial"},
        )
        node_a_id = node_a_res["result"]["node_id"]

        node_b_res = self.execute(
            component_name,
            "add_node",
            name="Enzima Quinasa Prueba",
            scale="cellular",
            category="enzyme",
            properties={"activa": True},
        )
        node_b_id = node_b_res["result"]["node_id"]

        edge_res = self.execute(
            component_name,
            "add_relation",
            source_id=node_a_id,
            target_id=node_b_id,
            relation="interacts_with",
            properties={"fase": "creacion"},
        )
        edge_id = edge_res["result"]["edge_id"]

        created_verified = (
            node_a_id in graph_engine.nodes
            and node_b_id in graph_engine.nodes
            and edge_id in graph_engine.edges
        )

        # 2. MODIFICACION
        self.execute(
            component_name,
            "modify_property",
            node_id=node_a_id,
            property_name="estado",
            new_value="modificada",
        )
        self.execute(
            component_name,
            "modify_node",
            node_id=node_a_id,
            category="cofactor_verificado",
        )
        self.execute(
            component_name,
            "modify_relation",
            edge_id=edge_id,
            relation="regulates",
            properties={"fase": "modificacion", "afinidad": "alta"},
        )

        modified_verified = (
            graph_engine.nodes[node_a_id].properties.get("estado") == "modificada"
            and graph_engine.nodes[node_a_id].category == "cofactor_verificado"
            and graph_engine.edges[edge_id].relation == Relation.REGULATES
        )

        # 3. ELIMINACION
        self.execute(component_name, "remove_relation", edge_id=edge_id)
        self.execute(component_name, "remove_node", node_id=node_a_id)
        self.execute(component_name, "remove_node", node_id=node_b_id)

        deleted_verified = (
            node_a_id not in graph_engine.nodes
            and node_b_id not in graph_engine.nodes
            and edge_id not in graph_engine.edges
            and len(graph_engine.nodes) == initial_nodes
            and len(graph_engine.edges) == initial_edges
        )

        # 4. VERIFICACION DEL HISTORIAL COMUN Y AUDITORIA DE GRAFOS
        common_records = self.get_history()[initial_history_len:]
        expected_ops = [
            "add_node",
            "add_node",
            "add_relation",
            "modify_property",
            "modify_node",
            "modify_relation",
            "remove_relation",
            "remove_node",
            "remove_node",
        ]
        recorded_ops = [r["operation"] for r in common_records]
        all_succeeded = all(r["success"] for r in common_records)
        common_history_verified = recorded_ops == expected_ops and all_succeeded

        graph_audit_ops = [
            item.operation
            for item in graph_engine.history[initial_graph_history_len:]
        ]

        assert created_verified, "Fallo la verificacion de creacion."
        assert modified_verified, "Fallo la verificacion de modificacion."
        assert deleted_verified, "Fallo la verificacion de eliminacion."
        assert common_history_verified, (
            f"Historial comun incompleto: {recorded_ops}"
        )

        return {
            "test_name": "PhotonicCentralEngine Structure Lifecycle Test",
            "created_verified": created_verified,
            "modified_verified": modified_verified,
            "deleted_verified": deleted_verified,
            "common_history_verified": common_history_verified,
            "initial_counts": {"nodes": initial_nodes, "edges": initial_edges},
            "final_counts": {
                "nodes": len(graph_engine.nodes),
                "edges": len(graph_engine.edges),
            },
            "common_history_records_added": len(common_records),
            "common_history_operations": recorded_ops,
            "graph_audit_operations": graph_audit_ops,
            "common_history_entries": common_records,
        }

    # --------------------------------------------------
    # 10. METODO run_integration_test (NODO: CREAR -> MODIFICAR -> ELIMINAR)
    # --------------------------------------------------

    def run_integration_test(
        self,
        graph_component_name: str = "modulo_4_grafos_integracion"
    ):
        """
        Simula secuencialmente la creacion, modificacion y eliminacion de un nodo
        en el motor de grafos a traves de PhotonicCentralEngine.execute(), verificando
        que cada paso genere una entrada valida en self.history.
        """
        if graph_component_name not in self.components:
            from multiscale_energy_graph import (
                PhotonicMultiscaleEngine,
                Scale,
            )
            graph_engine = PhotonicMultiscaleEngine()
            self.register_component(
                graph_component_name,
                graph_engine,
                {
                    "add_node": lambda name, scale, category, properties=None: {
                        "node_id": graph_engine.add_node(
                            name, Scale(scale), category, properties or {}
                        )
                    },
                    "modify_property": lambda node_id, property_name, new_value: graph_engine.modify_property(
                        node_id, property_name, new_value
                    ),
                    "modify_node": lambda node_id, name=None, scale=None, category=None, properties=None: graph_engine.modify_node(
                        node_id,
                        name=name,
                        scale=Scale(scale) if scale else None,
                        category=category,
                        properties=properties,
                    ),
                    "remove_node": lambda node_id: graph_engine.remove_node(node_id),
                    "export_graph": lambda: graph_engine.export_graph(),
                },
                "Motor de grafos multiescala conectado para run_integration_test().",
            )
        else:
            graph_engine = self.components[graph_component_name].instance

        self.integration_check()

        initial_nodes_count = len(graph_engine.nodes)
        history_start_index = len(self.history)

        # Paso 1: Creacion del nodo
        create_res = self.execute(
            graph_component_name,
            "add_node",
            name="Nodo Integracion M5",
            scale="molecular",
            category="integration_probe",
            properties={"estado": "creado", "iteracion": 1},
        )
        node_id = create_res["result"]["node_id"]
        created_ok = (
            node_id in graph_engine.nodes
            and graph_engine.nodes[node_id].properties.get("estado") == "creado"
        )

        # Paso 2: Modificacion de propiedad y metadato del nodo
        self.execute(
            graph_component_name,
            "modify_property",
            node_id=node_id,
            property_name="estado",
            new_value="modificado",
        )
        self.execute(
            graph_component_name,
            "modify_node",
            node_id=node_id,
            category="integration_probe_updated",
        )
        modified_ok = (
            node_id in graph_engine.nodes
            and graph_engine.nodes[node_id].properties.get("estado") == "modificado"
            and graph_engine.nodes[node_id].category == "integration_probe_updated"
        )

        # Paso 3: Eliminacion del nodo
        self.execute(
            graph_component_name,
            "remove_node",
            node_id=node_id,
        )
        deleted_ok = (
            node_id not in graph_engine.nodes
            and len(graph_engine.nodes) == initial_nodes_count
        )

        # Paso 4: Validar cada entrada generada en self.history
        generated_records = self.history[history_start_index:]
        expected_operations = [
            "add_node",
            "modify_property",
            "modify_node",
            "remove_node",
        ]

        validated_entries = []
        previous_id = 0
        for idx, record in enumerate(generated_records):
            id_valid = isinstance(record.execution_id, int) and record.execution_id > previous_id
            previous_id = record.execution_id
            comp_valid = record.component == graph_component_name
            op_valid = (
                idx < len(expected_operations)
                and record.operation == expected_operations[idx]
            )
            ts_valid = isinstance(record.timestamp, str) and len(record.timestamp) > 0
            status_valid = record.success is True and record.error == ""
            result_type_valid = isinstance(record.result_type, str) and len(record.result_type) > 0

            entry_valid = all([
                id_valid,
                comp_valid,
                op_valid,
                ts_valid,
                status_valid,
                result_type_valid,
            ])

            validated_entries.append({
                "execution_id": record.execution_id,
                "component": record.component,
                "operation": record.operation,
                "timestamp": record.timestamp,
                "success": record.success,
                "result_type": record.result_type,
                "error": record.error,
                "valid_history_entry": entry_valid,
            })

        all_entries_valid = (
            len(generated_records) == len(expected_operations)
            and all(item["valid_history_entry"] for item in validated_entries)
        )

        assert created_ok, "Fallo el paso 1 (creacion del nodo)."
        assert modified_ok, "Fallo el paso 2 (modificacion del nodo)."
        assert deleted_ok, "Fallo el paso 3 (eliminacion del nodo)."
        assert all_entries_valid, "Alguna entrada generada en history no es valida."

        return {
            "test_name": "PhotonicCentralEngine.run_integration_test",
            "passed": created_ok and modified_ok and deleted_ok and all_entries_valid,
            "node_id": node_id,
            "steps": {
                "created": created_ok,
                "modified": modified_ok,
                "deleted": deleted_ok,
                "history_entries_valid": all_entries_valid,
            },
            "node_count_before": initial_nodes_count,
            "node_count_after": len(graph_engine.nodes),
            "history_entries_count": len(validated_entries),
            "history_entries": validated_entries,
        }

    # --------------------------------------------------
    # 11. TEST DE INTEGRACION CON HYBRID SUBATOMIC CLOCK
    # --------------------------------------------------

    def run_hybrid_subatomic_clock_integration_test(
        self,
        ticks: int = 10,
        operations: int = 1,
        component_name: str = "hybrid_subatomic_clock"
    ):
        if component_name not in self.components:
            self.register_hybrid_subatomic_clock(component_name=component_name)

        self.integration_check()
        history_start = len(self.history)

        self.execute(component_name, "reset")
        tick_records = []
        for _ in range(ticks):
            res = self.execute(component_name, "tick", operations=operations)
            tick_records.append(res["result"])

        audit_res = self.execute(component_name, "audit")["result"]
        generated_records = self.history[history_start:]

        expected_cycles = ticks * operations
        assert audit_res.get("status") == "AUDIT_COMPLETE"
        assert audit_res.get("total_cycles") == expected_cycles
        assert audit_res.get("records") == ticks
        assert all(item.success for item in generated_records)

        return {
            "test_name": "PhotonicCentralEngine.run_hybrid_subatomic_clock_integration_test",
            "passed": True,
            "component": component_name,
            "ticks_executed": ticks,
            "operations_per_tick": operations,
            "audit": audit_res,
            "last_tick": tick_records[-1] if tick_records else None,
            "central_history_records_added": len(generated_records),
        }


# ------------------------------------------------------
# 12. CREACION Y TEST DEL MOTOR CENTRAL
# ------------------------------------------------------

if __name__ == "__main__":

    central_engine = PhotonicCentralEngine()

    print("PHOTONIC 40x40")
    print("Motor central creado.")
    print("Modulos registrados:", [c["name"] for c in central_engine.list_components()])

    integration_test_result = central_engine.run_integration_test()

    print("RESULTADO run_integration_test():")
    print(
        json.dumps(
            integration_test_result,
            indent=4,
            ensure_ascii=False,
            default=str
        )
    )

    if "hybrid_subatomic_clock" in central_engine.components:
        clock_test_result = central_engine.run_hybrid_subatomic_clock_integration_test(
            ticks=10,
            operations=1
        )
        print("RESULTADO run_hybrid_subatomic_clock_integration_test():")
        print(
            json.dumps(
                clock_test_result,
                indent=4,
                ensure_ascii=False,
                default=str
            )
        )
