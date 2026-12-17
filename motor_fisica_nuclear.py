#!/usr/bin/env python3
# -*- coding: utf-8 -*-
from dataclasses import dataclass, field
from typing import List, Dict, Optional
import time
import json
import hashlib


# ==========================================================
# PHOTONIC 40x40
# MOTOR DE FISICA NUCLEAR
# ==========================================================

@dataclass
class NuclearSpecies:
    name: str
    mass_number: int
    charge: int
    atomic_number: Optional[int] = None
    kind: str = "nucleus"
    half_life: Optional[str] = None

    def validate(self):
        if self.mass_number < 0:
            return False

        if self.atomic_number is not None:
            if self.atomic_number < 0:
                return False
            if self.atomic_number > self.mass_number:
                return False

        return True


@dataclass
class NuclearReaction:
    reaction_id: str
    reactants: List[str]
    products: List[str]
    process: str
    description: str = ""


# ==========================================================
# PARTICULAS FUNDAMENTALES
# ==========================================================

class ParticleCatalog:

    def __init__(self):
        self.particles = {
            "proton": NuclearSpecies(
                "proton", 1, +1, 1, "particle"
            ),
            "neutron": NuclearSpecies(
                "neutron", 1, 0, 0, "particle"
            ),
            "electron": NuclearSpecies(
                "electron", 0, -1, None, "particle"
            ),
            "positron": NuclearSpecies(
                "positron", 0, +1, None, "particle"
            ),
            "neutrino": NuclearSpecies(
                "neutrino", 0, 0, None, "particle"
            ),
            "antineutrino": NuclearSpecies(
                "antineutrino", 0, 0, None, "particle"
            ),
            "alpha": NuclearSpecies(
                "alpha", 4, +2, 2, "nucleus"
            )
        }

    def get(self, name):
        return self.particles.get(name)


# ==========================================================
# REGISTRO DE ISOTOPOS
# ==========================================================

class IsotopeRegistry:

    def __init__(self):
        self.isotopes = {}

    def register(self, isotope):
        if not isotope.validate():
            raise ValueError("Isotopo no valido")

        if isotope.kind != "nucleus":
            raise ValueError("Debe registrarse un nucleo")

        if isotope.atomic_number is None:
            raise ValueError("Falta el numero atomico")

        key = isotope.name

        self.isotopes[key] = isotope

        return {
            "registered": True,
            "isotope": key,
            "protons": isotope.atomic_number,
            "neutrons": (
                isotope.mass_number - isotope.atomic_number
            )
        }

    def get(self, name):
        return self.isotopes.get(name)


# ==========================================================
# VALIDACION DE REACCIONES NUCLEARES
# ==========================================================

class NuclearValidator:

    @staticmethod
    def calculate_totals(species_list):
        total_mass = sum(
            item.mass_number for item in species_list
        )

        total_charge = sum(
            item.charge for item in species_list
        )

        return {
            "mass_number": total_mass,
            "charge": total_charge
        }

    @classmethod
    def validate_reaction(cls, reactants, products):

        initial = cls.calculate_totals(reactants)
        final = cls.calculate_totals(products)

        mass_conserved = (
            initial["mass_number"]
            == final["mass_number"]
        )

        charge_conserved = (
            initial["charge"]
            == final["charge"]
        )

        return {
            "mass_number_conserved": mass_conserved,
            "charge_conserved": charge_conserved,
            "initial": initial,
            "final": final,
            "balanced": (
                mass_conserved and charge_conserved
            )
        }


# ==========================================================
# MOTOR DE REACCIONES
# ==========================================================

class NuclearReactionEngine:

    def __init__(self):
        self.catalog = ParticleCatalog()
        self.isotopes = IsotopeRegistry()
        self.validator = NuclearValidator()
        self.reactions = {}
        self.history = []

    def register_reaction(self, reaction):

        if reaction.reaction_id in self.reactions:
            raise ValueError("ID de reaccion duplicado")

        self.reactions[reaction.reaction_id] = reaction

        return {
            "registered": True,
            "reaction_id": reaction.reaction_id
        }

    def resolve_species(self, name):

        isotope = self.isotopes.get(name)

        if isotope is not None:
            return isotope

        particle = self.catalog.get(name)

        if particle is not None:
            return particle

        return None

    def evaluate_reaction(self, reaction_id):

        reaction = self.reactions.get(reaction_id)

        if reaction is None:
            return {
                "valid": False,
                "reason": "Reaccion no registrada"
            }

        reactants = [
            self.resolve_species(name)
            for name in reaction.reactants
        ]

        products = [
            self.resolve_species(name)
            for name in reaction.products
        ]

        if any(item is None for item in reactants + products):
            return {
                "valid": False,
                "reason": "Especie nuclear desconocida"
            }

        balance = self.validator.validate_reaction(
            reactants,
            products
        )

        result = {
            "reaction_id": reaction_id,
            "process": reaction.process,
            "description": reaction.description,
            "balance": balance,
            "status": (
                "BALANCED"
                if balance["balanced"]
                else "UNBALANCED"
            ),
            "timestamp": time.time()
        }

        self.history.append(result)

        return result

    def nuclear_report(self, isotope_name):

        isotope = self.isotopes.get(isotope_name)

        if isotope is None:
            return None

        return {
            "name": isotope.name,
            "mass_number": isotope.mass_number,
            "atomic_number": isotope.atomic_number,
            "protons": isotope.atomic_number,
            "neutrons": (
                isotope.mass_number - isotope.atomic_number
            ),
            "half_life": isotope.half_life
        }

    def export_state(self):

        state = {
            "isotopes": {
                name: self.nuclear_report(name)
                for name in self.isotopes.isotopes
            },
            "reactions": list(self.reactions.keys()),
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
# INTERFAZ CON EL MOTOR CENTRAL PHOTONIC
# ==========================================================

class PhotonicNuclearInterface:

    def __init__(self, central_engine=None):
        self.nuclear = NuclearReactionEngine()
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

        if hasattr(self.central_engine, "receive_event"):
            self.central_engine.receive_event(
                "NUCLEAR_PHYSICS",
                event
            )
            return {"published": True}

        return {
            "published": False,
            "reason": "API receive_event no disponible"
        }


# ==========================================================
# INICIALIZACION Y PRUEBAS TEORICAS
# ==========================================================

if __name__ == "__main__":

    photonic = PhotonicNuclearInterface()
    nuclear = photonic.nuclear

    # Registro de isotopos
    nuclear.isotopes.register(
        NuclearSpecies(
            "Carbono-14", 14, 6, 6,
            "nucleus", "5730 años"
        )
    )

    nuclear.isotopes.register(
        NuclearSpecies(
            "Nitrogeno-14", 14, 7, 7,
            "nucleus", "Estable"
        )
    )

    nuclear.isotopes.register(
        NuclearSpecies(
            "Uranio-238", 238, 92, 92,
            "nucleus", "4.468 millones de años"
        )
    )

    nuclear.isotopes.register(
        NuclearSpecies(
            "Torio-234", 234, 90, 90,
            "nucleus", "24.1 días"
        )
    )

    # Carbono-14: desintegracion beta menos
    nuclear.register_reaction(
        NuclearReaction(
            "BETA_C14",
            ["Carbono-14"],
            ["Nitrogeno-14", "electron", "antineutrino"],
            "BETA_MINUS",
            "Transformacion de un neutron en proton"
        )
    )

    # Uranio-238: desintegracion alfa
    nuclear.register_reaction(
        NuclearReaction(
            "ALPHA_U238",
            ["Uranio-238"],
            ["Torio-234", "alpha"],
            "ALPHA_DECAY",
            "Emision de un nucleo de helio-4"
        )
    )

    print("PHOTONIC 40x40")
    print("MOTOR DE FISICA NUCLEAR")
    print("Estado: inicializado")

    print("\nPRUEBA BETA MENOS:")
    print(nuclear.evaluate_reaction("BETA_C14"))

    print("\nPRUEBA ALFA:")
    print(nuclear.evaluate_reaction("ALPHA_U238"))

    print("\nESTADO DEL MOTOR:")
    print(nuclear.export_state())
