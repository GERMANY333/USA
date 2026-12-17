#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# ============================================================
# PHOTONIC 40x40
# MOLECULAR TIME ENGINE 1.0
# ============================================================

from dataclasses import dataclass
from copy import deepcopy
from collections import Counter


VALENCE_LIMITS = {
    "H": 1,
    "C": 4,
    "N": 3,
    "O": 2,
    "F": 1,
    "P": 5,
    "S": 6,
    "Cl": 1,
    "Br": 1,
    "I": 1
}


@dataclass
class Atom:
    atom_id: str
    element: str
    charge: int = 0


@dataclass
class Bond:
    atom_a: str
    atom_b: str
    order: int = 1

    def key(self):
        return tuple(sorted((self.atom_a, self.atom_b)))


class MolecularGraph:

    def __init__(self, name="unnamed"):
        self.name = name
        self.atoms = {}
        self.bonds = {}

    def add_atom(self, atom_id, element, charge=0):
        if atom_id in self.atoms:
            raise ValueError("Atom already exists")

        if element not in VALENCE_LIMITS:
            raise ValueError("Unsupported element")

        self.atoms[atom_id] = Atom(
            atom_id, element, charge
        )

    def add_bond(self, atom_a, atom_b, order=1):
        if atom_a not in self.atoms:
            raise ValueError("Unknown atom")

        if atom_b not in self.atoms:
            raise ValueError("Unknown atom")

        if atom_a == atom_b:
            raise ValueError("Invalid self-bond")

        if order not in (1, 2, 3):
            raise ValueError("Invalid bond order")

        bond = Bond(atom_a, atom_b, order)

        if bond.key() in self.bonds:
            raise ValueError("Bond already exists")

        self.bonds[bond.key()] = bond

    def remove_bond(self, atom_a, atom_b):
        key = tuple(sorted((atom_a, atom_b)))

        if key not in self.bonds:
            raise ValueError("Bond not found")

        del self.bonds[key]

    def atom_inventory(self):
        return Counter(
            atom.element for atom in self.atoms.values()
        )

    def molecular_formula(self):
        elements = Counter(
            atom.element for atom in self.atoms.values()
        )

        order = []

        if "C" in elements:
            order.append("C")

        if "H" in elements:
            order.append("H")

        order.extend(sorted(
            e for e in elements if e not in ("C", "H")
        ))

        return "".join(
            element +
            (str(elements[element])
             if elements[element] > 1 else "")
            for element in order
        )

    def validate(self):
        valences = Counter()

        for bond in self.bonds.values():
            valences[bond.atom_a] += bond.order
            valences[bond.atom_b] += bond.order

        errors = []

        for atom_id, atom in self.atoms.items():
            if valences[atom_id] > VALENCE_LIMITS[atom.element]:
                errors.append(
                    f"Valence exceeded: {atom_id}"
                )

        return {
            "valid": len(errors) == 0,
            "errors": errors,
            "formula": self.molecular_formula(),
            "atoms": len(self.atoms),
            "bonds": len(self.bonds)
        }

    def describe(self):
        return {
            "name": self.name,
            "formula": self.molecular_formula(),
            "atoms": [
                {
                    "id": a.atom_id,
                    "element": a.element,
                    "charge": a.charge
                }
                for a in self.atoms.values()
            ],
            "bonds": [
                {
                    "a": b.atom_a,
                    "b": b.atom_b,
                    "order": b.order
                }
                for b in self.bonds.values()
            ],
            "validation": self.validate()
        }


class MolecularTimeEngine:

    def __init__(self):
        self.molecules = {}
        self.history = {}

    def register(self, molecule):
        report = molecule.validate()

        if not report["valid"]:
            raise ValueError(report["errors"])

        self.molecules[molecule.name] = deepcopy(molecule)
        self.history[molecule.name] = []

        print("MOLECULE REGISTERED:", molecule.name)

    def transform(
        self,
        name,
        remove_bonds=None,
        add_bonds=None
    ):
        if name not in self.molecules:
            raise ValueError("Molecule not found")

        remove_bonds = remove_bonds or []
        add_bonds = add_bonds or []

        original = self.molecules[name]
        candidate = deepcopy(original)

        inventory = original.atom_inventory() if hasattr(
            original, "atom_inventory"
        ) else Counter(
            atom.element for atom in original.atoms.values()
        )

        try:
            for a, b in remove_bonds:
                candidate.remove_bond(a, b)

            for a, b, order in add_bonds:
                candidate.add_bond(a, b, order)

            report = candidate.validate()

            if not report["valid"]:
                raise ValueError(report["errors"])

            new_inventory = Counter(
                atom.element for atom in candidate.atoms.values()
            )

            if new_inventory != inventory:
                raise ValueError("Atom conservation failed")

            self.history[name].append(deepcopy(original))
            self.molecules[name] = candidate

            return {
                "success": True,
                "result": candidate.describe()
            }

        except ValueError as error:
            return {
                "success": False,
                "error": str(error)
            }

    def reverse_last(self, name):
        if name not in self.history:
            raise ValueError("Unknown molecule")

        if not self.history[name]:
            return {
                "success": False,
                "message": "No previous state"
            }

        previous = self.history[name].pop()
        self.molecules[name] = previous

        return {
            "success": True,
            "restored_state": previous.describe()
        }

    def inspect(self, name):
        if name not in self.molecules:
            return None

        return self.molecules[name].describe()


class PhotonicMolecularInterface:

    def __init__(self):
        self.engine = MolecularTimeEngine()

    def connect(self, central_engine):
        self.central_engine = central_engine
        print("MOLECULAR ENGINE CONNECTED")


if __name__ == "__main__":
    engine = MolecularTimeEngine()

    print("PHOTONIC 40x40")
    print("MOLECULAR TIME ENGINE 1.0")
    print("SYSTEM INITIALIZED")
