#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
PHOTONIC 40x40
MODULE 4: MULTISCALE ENERGY AND GRAPH ENGINE

Nuclear + Molecular + Cellular + Biomedical
Graph representation, controlled modification and comparison.

Python standard library only.
"""

from dataclasses import dataclass, field, asdict
from typing import Dict, List, Optional, Any
from copy import deepcopy
from enum import Enum
import json
import uuid
import time


class Scale(str, Enum):
    NUCLEAR = "nuclear"
    ATOMIC = "atomic"
    MOLECULAR = "molecular"
    CELLULAR = "cellular"
    BIOMEDICAL = "biomedical"


class Relation(str, Enum):
    CONTAINS = "contains"
    COMPOSED_OF = "composed_of"
    BONDED_TO = "bonded_to"
    INTERACTS_WITH = "interacts_with"
    PARTICIPATES_IN = "participates_in"
    REGULATES = "regulates"
    TRANSFORMS_INTO = "transforms_into"
    ASSOCIATED_WITH = "associated_with"


@dataclass
class EnergyRecord:
    energy_type: str
    value: float
    unit: str
    source: str
    validated: bool = False


@dataclass
class GraphNode:
    node_id: str
    name: str
    scale: Scale
    category: str
    properties: Dict[str, Any] = field(default_factory=dict)
    energies: List[EnergyRecord] = field(default_factory=list)


@dataclass
class GraphEdge:
    edge_id: str
    source: str
    target: str
    relation: Relation
    properties: Dict[str, Any] = field(default_factory=dict)


@dataclass
class Modification:
    modification_id: str
    timestamp: float
    operation: str
    target_id: str
    previous_state: Optional[dict]
    new_state: Optional[dict]


class PhotonicMultiscaleEngine:

    def __init__(self):
        self.nodes: Dict[str, GraphNode] = {}
        self.edges: Dict[str, GraphEdge] = {}
        self.history: List[Modification] = []

    # -------------------------------------------------
    # NODE MANAGEMENT
    # -------------------------------------------------

    def add_node(
        self,
        name: str,
        scale: Scale,
        category: str,
        properties: Optional[dict] = None
    ) -> str:

        node_id = str(uuid.uuid4())

        node = GraphNode(
            node_id=node_id,
            name=name,
            scale=scale,
            category=category,
            properties=properties or {}
        )

        self.nodes[node_id] = node

        self._record(
            "ADD_NODE",
            node_id,
            None,
            asdict(node)
        )

        return node_id

    # -------------------------------------------------
    # RELATION MANAGEMENT
    # -------------------------------------------------

    def add_relation(
        self,
        source_id: str,
        target_id: str,
        relation: Relation,
        properties: Optional[dict] = None
    ) -> str:

        if source_id not in self.nodes:
            raise ValueError("Source node does not exist.")

        if target_id not in self.nodes:
            raise ValueError("Target node does not exist.")

        edge_id = str(uuid.uuid4())

        edge = GraphEdge(
            edge_id=edge_id,
            source=source_id,
            target=target_id,
            relation=relation,
            properties=properties or {}
        )

        self.edges[edge_id] = edge

        self._record(
            "ADD_RELATION",
            edge_id,
            None,
            asdict(edge)
        )

        return edge_id

    # -------------------------------------------------
    # ENERGY MANAGEMENT
    # -------------------------------------------------

    def add_energy(
        self,
        node_id: str,
        energy_type: str,
        value: float,
        unit: str,
        source: str,
        validated: bool = False
    ):

        if node_id not in self.nodes:
            raise ValueError("Unknown node.")

        if not isinstance(value, (int, float)):
            raise TypeError("Energy value must be numeric.")

        if not unit:
            raise ValueError("Energy unit is required.")

        record = EnergyRecord(
            energy_type=energy_type,
            value=float(value),
            unit=unit,
            source=source,
            validated=validated
        )

        node = self.nodes[node_id]

        previous = deepcopy(node.energies)

        node.energies.append(record)

        self._record(
            "ADD_ENERGY",
            node_id,
            [asdict(e) for e in previous],
            [asdict(e) for e in node.energies]
        )

    # -------------------------------------------------
    # CONTROLLED MODIFICATION
    # -------------------------------------------------

    def modify_property(
        self,
        node_id: str,
        property_name: str,
        new_value: Any
    ):

        if node_id not in self.nodes:
            raise ValueError("Unknown node.")

        node = self.nodes[node_id]

        previous = deepcopy(node.properties)

        node.properties[property_name] = new_value

        self._record(
            "MODIFY_PROPERTY",
            node_id,
            previous,
            deepcopy(node.properties)
        )

    def remove_property(self, node_id: str, property_name: str):

        if node_id not in self.nodes:
            raise ValueError("Unknown node.")

        node = self.nodes[node_id]

        if property_name not in node.properties:
            raise KeyError(f"Unknown property: {property_name}")

        previous = deepcopy(node.properties)
        del node.properties[property_name]

        self._record(
            "REMOVE_PROPERTY",
            node_id,
            previous,
            deepcopy(node.properties)
        )

    def modify_node(
        self,
        node_id: str,
        name: Optional[str] = None,
        scale: Optional[Scale] = None,
        category: Optional[str] = None,
        properties: Optional[dict] = None
    ):

        if node_id not in self.nodes:
            raise ValueError("Unknown node.")

        node = self.nodes[node_id]
        previous = {
            **asdict(node),
            "scale": node.scale.value
        }

        if name is not None:
            if not str(name).strip():
                raise ValueError("Node name cannot be empty.")
            node.name = str(name).strip()

        if scale is not None:
            node.scale = Scale(scale)

        if category is not None:
            node.category = str(category).strip() or node.category

        if properties is not None:
            node.properties = deepcopy(properties)

        current = {
            **asdict(node),
            "scale": node.scale.value
        }

        self._record(
            "MODIFY_NODE",
            node_id,
            previous,
            current
        )

        return current

    def modify_relation(
        self,
        edge_id: str,
        relation: Optional[Relation] = None,
        source_id: Optional[str] = None,
        target_id: Optional[str] = None,
        properties: Optional[dict] = None
    ):

        if edge_id not in self.edges:
            raise ValueError("Unknown relation edge.")

        edge = self.edges[edge_id]
        next_source = source_id if source_id is not None else edge.source
        next_target = target_id if target_id is not None else edge.target

        if next_source not in self.nodes:
            raise ValueError("Source node does not exist.")
        if next_target not in self.nodes:
            raise ValueError("Target node does not exist.")
        if next_source == next_target:
            raise ValueError("Self-relation on the same node is not allowed.")

        previous = {
            **asdict(edge),
            "relation": edge.relation.value
        }

        edge.source = next_source
        edge.target = next_target
        if relation is not None:
            edge.relation = Relation(relation)
        if properties is not None:
            edge.properties = deepcopy(properties)

        current = {
            **asdict(edge),
            "relation": edge.relation.value
        }

        self._record(
            "MODIFY_RELATION",
            edge_id,
            previous,
            current
        )

        return current

    def remove_relation(self, edge_id: str):

        if edge_id not in self.edges:
            raise ValueError("Unknown relation edge.")

        previous = {
            **asdict(self.edges[edge_id]),
            "relation": self.edges[edge_id].relation.value
        }

        del self.edges[edge_id]

        self._record(
            "REMOVE_RELATION",
            edge_id,
            previous,
            None
        )

        return previous

    def clone_engine(self) -> "PhotonicMultiscaleEngine":
        cloned = PhotonicMultiscaleEngine()
        cloned.nodes = deepcopy(self.nodes)
        cloned.edges = deepcopy(self.edges)
        cloned.history = deepcopy(self.history)
        return cloned

    @staticmethod
    def compare_graph_states(before_state: dict, after_state: dict) -> dict:
        before_nodes = {n["node_id"]: n for n in before_state.get("nodes", [])}
        after_nodes = {n["node_id"]: n for n in after_state.get("nodes", [])}

        nodes_added = [
            after_nodes[nid] for nid in after_nodes if nid not in before_nodes
        ]
        nodes_removed = [
            before_nodes[nid] for nid in before_nodes if nid not in after_nodes
        ]

        nodes_modified = []
        for nid in before_nodes:
            if nid not in after_nodes:
                continue
            b_node = before_nodes[nid]
            a_node = after_nodes[nid]

            metadata_changes = {}
            for field_name in ("name", "scale", "category"):
                if b_node.get(field_name) != a_node.get(field_name):
                    metadata_changes[field_name] = {
                        "before": b_node.get(field_name),
                        "after": a_node.get(field_name),
                    }

            b_props = b_node.get("properties", {})
            a_props = a_node.get("properties", {})
            all_keys = sorted(set(b_props.keys()) | set(a_props.keys()))
            property_changes = []
            for key in all_keys:
                in_b = key in b_props
                in_a = key in a_props
                if not in_b and in_a:
                    property_changes.append({
                        "property": key,
                        "change": "ADDED",
                        "before": None,
                        "after": a_props[key],
                    })
                elif in_b and not in_a:
                    property_changes.append({
                        "property": key,
                        "change": "REMOVED",
                        "before": b_props[key],
                        "after": None,
                    })
                elif b_props[key] != a_props[key]:
                    property_changes.append({
                        "property": key,
                        "change": "MODIFIED",
                        "before": b_props[key],
                        "after": a_props[key],
                    })

            energy_changed = b_node.get("energies", []) != a_node.get("energies", [])
            if metadata_changes or property_changes or energy_changed:
                nodes_modified.append({
                    "node_id": nid,
                    "name": a_node.get("name"),
                    "metadata_changes": metadata_changes,
                    "property_changes": property_changes,
                    "energies_changed": energy_changed,
                })

        before_edges = {e["edge_id"]: e for e in before_state.get("edges", [])}
        after_edges = {e["edge_id"]: e for e in after_state.get("edges", [])}

        def describe_edge(edge: dict, node_map: dict) -> dict:
            return {
                "edge_id": edge["edge_id"],
                "source": edge["source"],
                "source_name": node_map.get(edge["source"], {}).get("name", edge["source"]),
                "target": edge["target"],
                "target_name": node_map.get(edge["target"], {}).get("name", edge["target"]),
                "relation": edge["relation"],
                "properties": edge.get("properties", {}),
            }

        relations_added = [
            describe_edge(after_edges[eid], after_nodes)
            for eid in after_edges if eid not in before_edges
        ]
        relations_removed = [
            describe_edge(before_edges[eid], before_nodes)
            for eid in before_edges if eid not in after_edges
        ]
        relations_modified = []
        for eid in before_edges:
            if eid not in after_edges:
                continue
            b_edge = before_edges[eid]
            a_edge = after_edges[eid]
            changed_fields = []
            for f in ("source", "target", "relation", "properties"):
                if b_edge.get(f) != a_edge.get(f):
                    changed_fields.append(f)
            if changed_fields:
                relations_modified.append({
                    "edge_id": eid,
                    "changed_fields": changed_fields,
                    "before": describe_edge(b_edge, before_nodes),
                    "after": describe_edge(a_edge, after_nodes),
                })

        before_hist = before_state.get("history", [])
        after_hist = after_state.get("history", [])

        return {
            "nodes_added": nodes_added,
            "nodes_removed": nodes_removed,
            "nodes_modified": nodes_modified,
            "relations_added": relations_added,
            "relations_removed": relations_removed,
            "relations_modified": relations_modified,
            "history_delta": {
                "before_count": len(before_hist),
                "after_count": len(after_hist),
                "new_operations": after_hist[len(before_hist):],
            },
        }

    def remove_node(self, node_id: str):

        if node_id not in self.nodes:
            raise ValueError("Unknown node.")

        previous_node = deepcopy(self.nodes[node_id])

        previous_edges = {
            edge_id: deepcopy(edge)
            for edge_id, edge in self.edges.items()
            if edge.source == node_id or edge.target == node_id
        }

        for edge_id in previous_edges:
            del self.edges[edge_id]

        del self.nodes[node_id]

        self._record(
            "REMOVE_NODE",
            node_id,
            {
                "node": asdict(previous_node),
                "edges": {
                    key: asdict(value)
                    for key, value in previous_edges.items()
                }
            },
            None
        )

    # -------------------------------------------------
    # COMPARISON ENGINE
    # -------------------------------------------------

    def compare_nodes(self, first_id: str, second_id: str):

        first = self.nodes[first_id]
        second = self.nodes[second_id]

        common_properties = {}

        for key in first.properties:
            if key in second.properties:
                common_properties[key] = {
                    "first": first.properties[key],
                    "second": second.properties[key],
                    "equal": (
                        first.properties[key] ==
                        second.properties[key]
                    )
                }

        energy_comparison = []

        for energy_a in first.energies:
            for energy_b in second.energies:

                if (
                    energy_a.energy_type == energy_b.energy_type
                    and energy_a.unit == energy_b.unit
                ):
                    energy_comparison.append({
                        "energy_type": energy_a.energy_type,
                        "unit": energy_a.unit,
                        "first": energy_a.value,
                        "second": energy_b.value,
                        "difference": (
                            energy_a.value - energy_b.value
                        ),
                        "direct_comparison": True
                    })

        return {
            "first": first.name,
            "second": second.name,
            "first_scale": first.scale.value,
            "second_scale": second.scale.value,
            "common_properties": common_properties,
            "energy_comparisons": energy_comparison
        }

    # -------------------------------------------------
    # GRAPH SEARCH
    # -------------------------------------------------

    def get_related(self, node_id: str):

        if node_id not in self.nodes:
            raise ValueError("Unknown node.")

        results = []

        for edge in self.edges.values():

            if edge.source == node_id:
                results.append({
                    "direction": "outgoing",
                    "relation": edge.relation.value,
                    "node": self.nodes[edge.target].name,
                    "node_id": edge.target
                })

            elif edge.target == node_id:
                results.append({
                    "direction": "incoming",
                    "relation": edge.relation.value,
                    "node": self.nodes[edge.source].name,
                    "node_id": edge.source
                })

        return results

    # -------------------------------------------------
    # MODIFICATION HISTORY
    # -------------------------------------------------

    def _record(
        self,
        operation: str,
        target_id: str,
        previous: Optional[Any],
        new: Optional[Any]
    ):

        self.history.append(
            Modification(
                modification_id=str(uuid.uuid4()),
                timestamp=time.time(),
                operation=operation,
                target_id=target_id,
                previous_state=previous,
                new_state=new
            )
        )

    def export_graph(self):

        return {
            "module": "PHOTONIC_MULTISCALE_ENGINE",
            "version": "1.0",
            "nodes": [
                {
                    **asdict(node),
                    "scale": node.scale.value
                }
                for node in self.nodes.values()
            ],
            "edges": [
                {
                    **asdict(edge),
                    "relation": edge.relation.value
                }
                for edge in self.edges.values()
            ],
            "history": [
                asdict(item)
                for item in self.history
            ]
        }

    def export_json(self):

        return json.dumps(
            self.export_graph(),
            indent=4,
            ensure_ascii=False
        )


# =====================================================
# PHOTONIC CENTRAL INTERFACE
# =====================================================

class PhotonicMultiscaleInterface:

    def __init__(self, central_engine=None):

        self.engine = PhotonicMultiscaleEngine()
        self.central_engine = central_engine

    def register_structure(
        self,
        name,
        scale,
        category,
        properties=None
    ):

        return self.engine.add_node(
            name=name,
            scale=Scale(scale),
            category=category,
            properties=properties
        )

    def connect_structures(
        self,
        source_id,
        target_id,
        relation
    ):

        return self.engine.add_relation(
            source_id,
            target_id,
            Relation(relation)
        )

    def compare(self, first_id, second_id):

        return self.engine.compare_nodes(
            first_id,
            second_id
        )

    def report(self):

        return self.engine.export_graph()


# =====================================================
# INITIAL TEST
# =====================================================

if __name__ == "__main__":

    photonic = PhotonicMultiscaleInterface()

    # Nuclear structure
    carbon_nucleus = photonic.register_structure(
        "Carbon-14",
        "nuclear",
        "isotope",
        {
            "atomic_number": 6,
            "mass_number": 14
        }
    )

    # Molecular structure
    rna_nucleotide = photonic.register_structure(
        "RNA nucleotide",
        "molecular",
        "nucleotide",
        {
            "contains_sugar": "ribose",
            "contains_phosphate": True
        }
    )

    # Cellular structure
    cell_rna = photonic.register_structure(
        "Cellular RNA",
        "cellular",
        "biomolecule",
        {
            "molecule_type": "RNA"
        }
    )

    # Biomedical process
    expression = photonic.register_structure(
        "Gene expression",
        "biomedical",
        "biological_process",
        {
            "process": "transcription"
        }
    )

    # Graph connections
    photonic.connect_structures(
        carbon_nucleus,
        rna_nucleotide,
        "composed_of"
    )

    photonic.connect_structures(
        rna_nucleotide,
        cell_rna,
        "contains"
    )

    photonic.connect_structures(
        cell_rna,
        expression,
        "participates_in"
    )

    # Controlled modification
    photonic.engine.modify_property(
        cell_rna,
        "molecule_type",
        "RNA - modified model"
    )

    # Comparison
    print("\nSTRUCTURE COMPARISON")

    print(
        json.dumps(
            photonic.compare(
                rna_nucleotide,
                cell_rna
            ),
            indent=4,
            ensure_ascii=False
        )
    )

    # Graph export
    print("\nPHOTONIC GRAPH")

    print(photonic.engine.export_json())
