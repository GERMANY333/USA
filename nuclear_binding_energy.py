#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
PHOTONIC 40x40
MODULO 2: ENERGIA DE ENLACE NUCLEAR Y ESTABILIDAD

Funciones:
- Calcular el numero de neutrones.
- Calcular el defecto de masa.
- Calcular la energia de enlace nuclear en MeV.
- Calcular la energia de enlace por nucleon.
- Comparar la estabilidad energetica de isotopos.
- Analizar especies procedentes del modulo nuclear 1.

IMPORTANTE:
Se utilizan MASAS ATOMICAS, no masas nucleares.
Las masas deben proceder de una base de datos verificada.
"""

from dataclasses import dataclass, asdict
from typing import Dict, List, Optional
import json


# ============================================================
# 1. CONSTANTES FISICAS
# ============================================================

ATOMIC_MASS_UNIT_MEV = 931.49410242

# Masa del atomo de hidrogeno-1, en unidades de masa atomica.
HYDROGEN_ATOM_MASS_U = 1.00782503223

# Masa del neutron, en unidades de masa atomica.
NEUTRON_MASS_U = 1.00866491595


# ============================================================
# 2. ESTRUCTURA DE UN ISOTOPO
# ============================================================

@dataclass
class NuclearIsotope:

    name: str
    symbol: str
    mass_number: int
    atomic_number: int
    atomic_mass_u: float

    def validate(self):

        if self.mass_number <= 0:
            raise ValueError("El numero masico debe ser positivo.")

        if self.atomic_number < 0:
            raise ValueError("El numero atomico no puede ser negativo.")

        if self.atomic_number > self.mass_number:
            raise ValueError(
                "El numero atomico no puede superar el numero masico."
            )

        if self.atomic_mass_u <= 0:
            raise ValueError("La masa atomica debe ser positiva.")

        return True

    @property
    def neutron_number(self):

        return self.mass_number - self.atomic_number


# ============================================================
# 3. RESULTADO DEL ANALISIS
# ============================================================

@dataclass
class BindingEnergyResult:

    isotope_name: str
    symbol: str

    mass_number: int
    atomic_number: int
    neutron_number: int

    mass_defect_u: float
    binding_energy_mev: float
    binding_energy_per_nucleon_mev: float

    def to_dict(self):

        return asdict(self)


# ============================================================
# 4. MOTOR DE ENERGIA DE ENLACE
# ============================================================

class NuclearBindingEnergyEngine:

    def __init__(self):

        self.results: Dict[str, BindingEnergyResult] = {}

    def calculate(self, isotope: NuclearIsotope):

        isotope.validate()

        Z = isotope.atomic_number
        A = isotope.mass_number
        N = isotope.neutron_number

        # Masa de los nucleones separados.
        separated_nucleons_mass = (
            Z * HYDROGEN_ATOM_MASS_U
            +
            N * NEUTRON_MASS_U
        )

        # Defecto de masa.
        mass_defect = (
            separated_nucleons_mass
            -
            isotope.atomic_mass_u
        )

        if mass_defect < -1e-8:
            raise ValueError(
                "Defecto de masa negativo: comprueba los datos "
                "y que se haya introducido una masa atomica."
            )

        # Evitamos pequeños errores numericos.
        mass_defect = max(0.0, mass_defect)

        # Conversion de masa a energia mediante E = mc².
        binding_energy = (
            mass_defect * ATOMIC_MASS_UNIT_MEV
        )

        # Energia media de enlace por nucleon.
        binding_per_nucleon = (
            binding_energy / A
        )

        result = BindingEnergyResult(
            isotope_name=isotope.name,
            symbol=isotope.symbol,
            mass_number=A,
            atomic_number=Z,
            neutron_number=N,
            mass_defect_u=mass_defect,
            binding_energy_mev=binding_energy,
            binding_energy_per_nucleon_mev=binding_per_nucleon
        )

        self.results[isotope.symbol] = result

        return result

    # --------------------------------------------------------
    # COMPARACION ENTRE ISOTOPOS
    # --------------------------------------------------------

    def compare(self, first_symbol: str, second_symbol: str):

        if first_symbol not in self.results:
            raise KeyError(f"No existe el isotopo {first_symbol}.")

        if second_symbol not in self.results:
            raise KeyError(f"No existe el isotopo {second_symbol}.")

        first = self.results[first_symbol]
        second = self.results[second_symbol]

        if (
            first.mass_number != second.mass_number
            or first.atomic_number != second.atomic_number
        ):
            same_element = (
                first.atomic_number == second.atomic_number
            )
        else:
            same_element = True

        difference = (
            first.binding_energy_per_nucleon_mev
            -
            second.binding_energy_per_nucleon_mev
        )

        if abs(difference) < 1e-9:
            conclusion = "Energia de enlace por nucleon equivalente."

        elif difference > 0:
            conclusion = (
                f"{first.symbol} tiene mayor energia de enlace "
                "por nucleon."
            )

        else:
            conclusion = (
                f"{second.symbol} tiene mayor energia de enlace "
                "por nucleon."
            )

        return {
            "isotopo_1": first.symbol,
            "isotopo_2": second.symbol,
            "mismo_elemento": same_element,
            "diferencia_mev_por_nucleon": abs(difference),
            "resultado": conclusion,
            "nota": (
                "La energia de enlace por nucleon es un indicador "
                "energetico, no una prediccion completa de estabilidad "
                "radiactiva."
            )
        }

    def compare_many(self, symbols: Optional[List[str]] = None):

        if symbols is None:
            target_symbols = list(self.results.keys())
        else:
            for sym in symbols:
                if sym not in self.results:
                    raise KeyError(f"No existe el isotopo {sym}.")
            target_symbols = symbols

        if not target_symbols:
            return {"ranking": [], "pico_estabilidad": None, "rango_mev_por_nucleon": 0.0}

        items = [self.results[sym] for sym in target_symbols]
        ordered = sorted(
            items,
            key=lambda r: r.binding_energy_per_nucleon_mev,
            reverse=True
        )
        top_eb_per_a = ordered[0].binding_energy_per_nucleon_mev
        min_eb_per_a = ordered[-1].binding_energy_per_nucleon_mev

        ranking = []
        for idx, res in enumerate(ordered, start=1):
            ranking.append({
                "posicion": idx,
                "symbol": res.symbol,
                "isotope_name": res.isotope_name,
                "mass_number": res.mass_number,
                "atomic_number": res.atomic_number,
                "neutron_number": res.neutron_number,
                "binding_energy_mev": res.binding_energy_mev,
                "binding_energy_per_nucleon_mev": res.binding_energy_per_nucleon_mev,
                "diferencia_vs_lider_mev_por_nucleon": round(
                    top_eb_per_a - res.binding_energy_per_nucleon_mev, 6
                ),
            })

        return {
            "pico_estabilidad": ordered[0].symbol,
            "rango_mev_por_nucleon": round(top_eb_per_a - min_eb_per_a, 6),
            "ranking": ranking,
        }

    # --------------------------------------------------------
    # INFORME GENERAL
    # --------------------------------------------------------

    def report(self):

        return {
            symbol: result.to_dict()
            for symbol, result in self.results.items()
        }

    def export_json(self):

        return json.dumps(
            self.report(),
            indent=4,
            ensure_ascii=False
        )


# ============================================================
# 5. CONEXION CON EL MODULO NUCLEAR 1
# ============================================================

class PhotonicBindingInterface:

    def __init__(self, engine):

        self.engine = engine

    def analyze_species(self, species, atomic_mass_u: float):

        """
        Recibe una especie del modulo nuclear anterior.

        Se espera que tenga:
        - name
        - symbol
        - mass_number
        - atomic_number

        La masa atomica se proporciona por separado y debe
        proceder de una fuente de datos verificada.
        """

        required_fields = (
            "mass_number",
            "atomic_number"
        )

        for field in required_fields:

            if not hasattr(species, field):
                raise AttributeError(
                    f"La especie no contiene el campo {field}."
                )

        name = getattr(species, "name", "Isotopo")
        symbol = getattr(species, "symbol", "X")

        isotope = NuclearIsotope(
            name=name,
            symbol=symbol,
            mass_number=species.mass_number,
            atomic_number=species.atomic_number,
            atomic_mass_u=atomic_mass_u
        )

        return self.engine.calculate(isotope)


# ============================================================
# 6. PRUEBA DE FUNCIONAMIENTO
# ============================================================

if __name__ == "__main__":

    engine = NuclearBindingEnergyEngine()

    # Datos de referencia:
    # Deuterio-2: masa atomica aproximada en u.
    deuterium = NuclearIsotope(
        name="Deuterio",
        symbol="H-2",
        mass_number=2,
        atomic_number=1,
        atomic_mass_u=2.01410177812
    )

    # Helio-4: masa atomica aproximada en u.
    helium = NuclearIsotope(
        name="Helio-4",
        symbol="He-4",
        mass_number=4,
        atomic_number=2,
        atomic_mass_u=4.00260325413
    )

    print("\nPHOTONIC 40x40")
    print("MOTOR DE ENERGIA DE ENLACE NUCLEAR")
    print("=" * 55)

    for isotope in (deuterium, helium):

        result = engine.calculate(isotope)

        print(f"\nIsotopo: {result.isotope_name}")
        print(f"Simbolo: {result.symbol}")
        print(f"Protones: {result.atomic_number}")
        print(f"Neutrones: {result.neutron_number}")

        print(
            f"Defecto de masa: "
            f"{result.mass_defect_u:.9f} u"
        )

        print(
            f"Energia de enlace: "
            f"{result.binding_energy_mev:.4f} MeV"
        )

        print(
            f"Energia por nucleon: "
            f"{result.binding_energy_per_nucleon_mev:.4f} MeV"
        )

    print("\nCOMPARACION")
    print("=" * 55)

    comparison = engine.compare("H-2", "He-4")

    print(json.dumps(
        comparison,
        indent=4,
        ensure_ascii=False
    ))

    # Comparacion multiple con referencias clave de fusion, pico de estabilidad y fision
    extra_isotopes = [
        NuclearIsotope("Carbono-12", "C-12", 12, 6, 12.0),
        NuclearIsotope("Hierro-56", "Fe-56", 56, 26, 55.9349363),
        NuclearIsotope("Niquel-62", "Ni-62", 62, 28, 61.92834537),
        NuclearIsotope("Uranio-235", "U-235", 235, 92, 235.0439299),
    ]
    for iso in extra_isotopes:
        engine.calculate(iso)

    print("\nRANKING COMPARATIVO MULTI-ISOTOPO")
    print("=" * 55)
    print(json.dumps(
        engine.compare_many(["H-2", "He-4", "C-12", "Fe-56", "Ni-62", "U-235"]),
        indent=4,
        ensure_ascii=False
    ))

    print("\nMODULO 2 INICIALIZADO")
