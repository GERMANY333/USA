#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
PHOTONIC 40x40 — Prueba Real de Modificación de Datos del Módulo 5
Ejecuta pruebas reales sobre PhotonicCentralEngine + PhotonicMultiscaleEngine:
1. Registra Módulo 4 en el Motor Central de Integración (Módulo 5) sin duplicar lógica.
2. Clona la estructura de ejemplo en un sandbox para no alterar los datos originales.
3. Guarda una copia del estado anterior (before_state).
4. Ejecuta modificaciones reales de nodos, propiedades y relaciones (añadir, modificar, eliminar).
5. Prueba la captura de errores controlada en el historial común.
6. Guarda una copia del estado posterior (after_state) y genera comparación exacta (diff).
7. Verifica integridad de datos originales y trazabilidad completa en historial común.
"""

import json
from multiscale_energy_graph import (
    PhotonicMultiscaleEngine,
    PhotonicMultiscaleInterface,
    Relation,
    Scale,
)
from photonic_central_integration import PhotonicCentralEngine


def build_example_structure() -> PhotonicMultiscaleInterface:
    iface = PhotonicMultiscaleInterface()
    carbon_nucleus = iface.register_structure(
        "Carbon-14",
        "nuclear",
        "isotope",
        {"atomic_number": 6, "mass_number": 14},
    )
    rna_nucleotide = iface.register_structure(
        "RNA nucleotide",
        "molecular",
        "nucleotide",
        {"contains_sugar": "ribose", "contains_phosphate": True},
    )
    cell_rna = iface.register_structure(
        "Cellular RNA",
        "cellular",
        "biomolecule",
        {"molecule_type": "RNA"},
    )
    expression = iface.register_structure(
        "Gene expression",
        "biomedical",
        "biological_process",
        {"process": "transcription"},
    )
    iface.connect_structures(carbon_nucleus, rna_nucleotide, "composed_of")
    iface.connect_structures(rna_nucleotide, cell_rna, "contains")
    iface.connect_structures(cell_rna, expression, "participates_in")
    return iface


def run_test():
    original_iface = build_example_structure()
    original_before_snapshot = original_iface.report()

    # Clonar en sandbox para no alterar los datos originales
    sandbox_engine = original_iface.engine.clone_engine()

    central = PhotonicCentralEngine("PHOTONIC 40x40")
    central.register_component(
        "modulo_4_sandbox",
        sandbox_engine,
        {
            "snapshot": lambda: sandbox_engine.export_graph(),
            "add_node": lambda name, scale, category, properties=None: {
                "node_id": sandbox_engine.add_node(name, Scale(scale), category, properties or {})
            },
            "modify_node": lambda node_id, name=None, scale=None, category=None, properties=None: sandbox_engine.modify_node(
                node_id, name=name, scale=Scale(scale) if scale else None, category=category, properties=properties
            ),
            "remove_node": lambda node_id: sandbox_engine.remove_node(node_id),
            "modify_property": lambda node_id, property_name, new_value: sandbox_engine.modify_property(
                node_id, property_name, new_value
            ),
            "remove_property": lambda node_id, property_name: sandbox_engine.remove_property(
                node_id, property_name
            ),
            "add_relation": lambda source_id, target_id, relation, properties=None: {
                "edge_id": sandbox_engine.add_relation(source_id, target_id, Relation(relation), properties or {})
            },
            "modify_relation": lambda edge_id, relation=None, source_id=None, target_id=None, properties=None: sandbox_engine.modify_relation(
                edge_id,
                relation=Relation(relation) if relation else None,
                source_id=source_id,
                target_id=target_id,
                properties=properties,
            ),
            "remove_relation": lambda edge_id: sandbox_engine.remove_relation(edge_id),
            "compare_states": lambda before_state, after_state: PhotonicMultiscaleEngine.compare_graph_states(
                before_state, after_state
            ),
        },
        "Sandbox del Módulo 4 conectado al Motor Central de Integración (Módulo 5).",
    )
    central.integration_check()

    # Copia del estado anterior
    before_state = central.execute("modulo_4_sandbox", "snapshot")["result"]

    rna_node = next(n for n in before_state["nodes"] if n["name"] == "RNA nucleotide")
    cell_rna_node = next(n for n in before_state["nodes"] if n["name"] == "Cellular RNA")
    carbon_node = next(n for n in before_state["nodes"] if n["name"] == "Carbon-14")

    rna_to_cell_edge = next(
        e for e in before_state["edges"]
        if e["source"] == rna_node["node_id"] and e["target"] == cell_rna_node["node_id"]
    )
    carbon_to_rna_edge = next(
        e for e in before_state["edges"]
        if e["source"] == carbon_node["node_id"] and e["target"] == rna_node["node_id"]
    )

    # 1. Modificar propiedad + añadir y eliminar propiedad temporal
    central.execute(
        "modulo_4_sandbox",
        "modify_property",
        node_id=cell_rna_node["node_id"],
        property_name="molecule_type",
        new_value="RNA - modified via Module 5",
    )
    central.execute(
        "modulo_4_sandbox",
        "modify_property",
        node_id=cell_rna_node["node_id"],
        property_name="temp_probe",
        new_value=True,
    )
    central.execute(
        "modulo_4_sandbox",
        "remove_property",
        node_id=cell_rna_node["node_id"],
        property_name="temp_probe",
    )

    # 2. Modificar metadatos de nodo
    central.execute(
        "modulo_4_sandbox",
        "modify_node",
        node_id=rna_node["node_id"],
        category="nucleotide_verified",
    )

    # 3. Añadir nuevo nodo y añadir relación
    mirna_res = central.execute(
        "modulo_4_sandbox",
        "add_node",
        name="miRNA-21 Regulador",
        scale="molecular",
        category="non_coding_rna",
        properties={"length_nt": 22},
    )
    mirna_id = mirna_res["result"]["node_id"]

    central.execute(
        "modulo_4_sandbox",
        "add_relation",
        source_id=mirna_id,
        target_id=cell_rna_node["node_id"],
        relation="regulates",
        properties={"mechanism": "RISC_binding"},
    )

    # 4. Modificar relación existente
    central.execute(
        "modulo_4_sandbox",
        "modify_relation",
        edge_id=rna_to_cell_edge["edge_id"],
        relation="composed_of",
        properties={"verified_by": "Module5"},
    )

    # 5. Eliminar relación existente
    central.execute(
        "modulo_4_sandbox",
        "remove_relation",
        edge_id=carbon_to_rna_edge["edge_id"],
    )

    # 6. Añadir y eliminar nodo temporal
    temp_res = central.execute(
        "modulo_4_sandbox",
        "add_node",
        name="Nodo Temporal",
        scale="atomic",
        category="transient",
    )
    central.execute(
        "modulo_4_sandbox",
        "remove_node",
        node_id=temp_res["result"]["node_id"],
    )

    # 7. Comprobar captura de error en historial común
    captured_error = None
    try:
        central.execute(
            "modulo_4_sandbox",
            "remove_relation",
            edge_id="edge-inexistente",
        )
    except Exception as exc:
        captured_error = f"{type(exc).__name__}: {exc}"

    # Copia del estado posterior y comparación exacta
    after_state = central.execute("modulo_4_sandbox", "snapshot")["result"]
    diff = central.execute(
        "modulo_4_sandbox",
        "compare_states",
        before_state=before_state,
        after_state=after_state,
    )["result"]

    original_after_snapshot = original_iface.report()
    original_preserved = (
        json.dumps(original_before_snapshot, sort_keys=True)
        == json.dumps(original_after_snapshot, sort_keys=True)
    )

    history = central.get_history()
    report = {
        "original_preserved": original_preserved,
        "before_counts": {
            "nodes": len(before_state["nodes"]),
            "edges": len(before_state["edges"]),
        },
        "after_counts": {
            "nodes": len(after_state["nodes"]),
            "edges": len(after_state["edges"]),
        },
        "diff": {
            "nodes_added": [n["name"] for n in diff["nodes_added"]],
            "nodes_removed": [n["name"] for n in diff["nodes_removed"]],
            "nodes_modified": diff["nodes_modified"],
            "relations_added": diff["relations_added"],
            "relations_modified": diff["relations_modified"],
            "relations_removed": diff["relations_removed"],
            "graph_history_new_ops": [op["operation"] for op in diff["history_delta"]["new_operations"]],
        },
        "central_history_count": len(history),
        "central_history_operations": [
            {"id": h["execution_id"], "op": h["operation"], "ok": h["success"], "err": h["error"]}
            for h in history
        ],
        "captured_error": captured_error,
    }

    assert original_preserved, "ERROR: Los datos originales fueron alterados."
    assert len(history) == 14, f"ERROR: Se esperaban 14 registros en historial común, hay {len(history)}"
    assert len(diff["nodes_added"]) == 1
    assert len(diff["relations_added"]) == 1
    assert len(diff["relations_modified"]) == 1
    assert len(diff["relations_removed"]) == 1
    assert captured_error is not None

    print(json.dumps(report, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    run_test()
