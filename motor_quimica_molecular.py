#!/usr/bin/env python3
# -*- coding: utf-8 -*-
from dataclasses import dataclass, field
from collections import Counter
from typing import Dict, List, Optional
import json
import hashlib
import time


# ==========================================================
# PHOTONIC 40x40
# MOTOR CENTRAL DE QUIMICA MOLECULAR
# ==========================================================

@dataclass
class Atom:
    element: str
    charge: int = 0
    isotope: Optional[int] = None


@dataclass
class Bond:
    atom_a: int
    atom_b: int
    order: int = 1


@dataclass
class Molecule:
    name: str
    atoms: List[Atom]
    bonds: List[Bond] = field(default_factory=list)
    metadata: Dict = field(default_factory=dict)

    def formula(self):
        counts = Counter(atom.element for atom in self.atoms)

        # Orden convencional simplificado
        preferred = ["C", "H", "N", "O", "P", "S"]
        keys = sorted(
            counts,
            key=lambda x: (
                preferred.index(x) if x in preferred else 99,
                x
            )
        )

        return "".join(
            element + (str(counts[element])
                       if counts[element] > 1 else "")
            for element in keys
        )

    def total_charge(self):
        return sum(atom.charge for atom in self.atoms)

    def composition(self):
        return dict(Counter(atom.element for atom in self.atoms))


# ==========================================================
# VALIDACION ESTRUCTURAL
# ==========================================================

class MolecularValidator:

    @staticmethod
    def validate_graph(molecule):
        atom_count = len(molecule.atoms)

        for bond in molecule.bonds:
            if not (0 <= bond.atom_a < atom_count):
                return False, "Indice atomico A fuera de rango"

            if not (0 <= bond.atom_b < atom_count):
                return False, "Indice atomico B fuera de rango"

            if bond.atom_a == bond.atom_b:
                return False, "Un enlace no puede unir un atomo consigo mismo"

            if bond.order not in (1, 2, 3):
                return False, "Orden de enlace no admitido"

        return True, "Grafo estructural correcto"

    @staticmethod
    def compare_composition(reactants, products):
        before = Counter()
        after = Counter()

        charge_before = 0
        charge_after = 0

        for molecule in reactants:
            before.update(molecule.composition())
            charge_before += molecule.total_charge()

        for molecule in products:
            after.update(molecule.composition())
            charge_after += molecule.total_charge()

        atoms_conserved = before == after
        charge_conserved = charge_before == charge_after

        return {
            "atoms_conserved": atoms_conserved,
            "charge_conserved": charge_conserved,
            "reactants": dict(before),
            "products": dict(after),
            "charge_before": charge_before,
            "charge_after": charge_after,
            "balanced": atoms_conserved and charge_conserved
        }


# ==========================================================
# REGISTRO DE REACCIONES
# ==========================================================

@dataclass
class ChemicalReaction:
    reaction_id: str
    reactants: List[str]
    products: List[str]
    conditions: Dict
    description: str = ""


class ReactionRegistry:

    def __init__(self):
        self.reactions = {}

    def register(self, reaction):
        if reaction.reaction_id in self.reactions:
            raise ValueError("ID de reaccion duplicado")

        self.reactions[reaction.reaction_id] = reaction

    def get(self, reaction_id):
        return self.reactions.get(reaction_id)

    def list_reactions(self):
        return list(self.reactions.keys())


# ==========================================================
# MOTOR QUIMICO
# ==========================================================

class MolecularChemistryEngine:

    def __init__(self):
        self.molecules = {}
        self.registry = ReactionRegistry()
        self.validator = MolecularValidator()
        self.history = []

    def register_molecule(self, molecule):
        valid, message = self.validator.validate_graph(molecule)

        if not valid:
            raise ValueError(message)

        self.molecules[molecule.name] = molecule

        return {
            "registered": True,
            "name": molecule.name,
            "formula": molecule.formula(),
            "message": message
        }

    def register_reaction(self, reaction):
        for name in reaction.reactants + reaction.products:
            if name not in self.molecules:
                raise ValueError(
                    f"Molecula no registrada: {name}"
                )

        self.registry.register(reaction)

        return {
            "registered": True,
            "reaction_id": reaction.reaction_id
        }

    def evaluate_reaction(self, reaction_id):
        reaction = self.registry.get(reaction_id)

        if reaction is None:
            return {
                "valid": False,
                "reason": "Reaccion desconocida"
            }

        reactants = [
            self.molecules[name]
            for name in reaction.reactants
        ]

        products = [
            self.molecules[name]
            for name in reaction.products
        ]

        balance = self.validator.compare_composition(
            reactants,
            products
        )

        result = {
            "reaction_id": reaction_id,
            "balance": balance,
            "conditions": reaction.conditions,
            "description": reaction.description,
            "status": (
                "BALANCED"
                if balance["balanced"]
                else "UNBALANCED"
            ),
            "timestamp": time.time()
        }

        self.history.append(result)

        return result

    def molecular_report(self, molecule_name):
        molecule = self.molecules.get(molecule_name)

        if molecule is None:
            return None

        return {
            "name": molecule.name,
            "formula": molecule.formula(),
            "composition": molecule.composition(),
            "charge": molecule.total_charge(),
            "atoms": len(molecule.atoms),
            "bonds": len(molecule.bonds),
            "metadata": molecule.metadata
        }

    def export_state(self):
        state = {
            "molecules": {
                name: self.molecular_report(name)
                for name in self.molecules
            },
            "reactions": self.registry.list_reactions(),
            "history": self.history
        }

        serialized = json.dumps(
            state,
            sort_keys=True,
            default=str
        )

        return {
            "state": state,
            "sha256": hashlib.sha256(
                serialized.encode("utf-8")
            ).hexdigest()
        }


# ==========================================================
# INTERFAZ CON PHOTONIC 40x40
# ==========================================================

class PhotonicChemistryInterface:

    def __init__(self, central_engine=None):
        self.chemistry = MolecularChemistryEngine()
        self.central_engine = central_engine

    def connect_central_engine(self, central_engine):
        self.central_engine = central_engine

        return {
            "connected": True,
            "engine": type(central_engine).__name__
        }

    def publish_event(self, event):
        if self.central_engine is None:
            return {
                "published": False,
                "reason": "Motor central no conectado"
            }

        # Adaptar este metodo a la API real del motor central.
        if hasattr(self.central_engine, "receive_event"):
            self.central_engine.receive_event(
                "CHEMISTRY",
                event
            )
            return {"published": True}

        return {
            "published": False,
            "reason": "El motor central no implementa receive_event"
        }


# ==========================================================
# INICIALIZACION
# ==========================================================

if __name__ == "__main__":

    photonic_chemistry = PhotonicChemistryInterface()

    print("PHOTONIC 40x40")
    print("MOTOR DE QUIMICA MOLECULAR")
    print("Estado: inicializado")

    print(
        photonic_chemistry.chemistry.export_state()
    )
