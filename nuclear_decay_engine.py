#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
PHOTONIC 40x40
MODULO 3: MOTOR DE DESINTEGRACION RADIACTIVA Y SEMIVIDAS

Complementa:
- Modulo 1: motor de fisica nuclear.
- Modulo 2: energia de enlace y estabilidad de isotopos.

Funciones:
- Calcular la constante de desintegracion.
- Calcular nucleos restantes.
- Calcular nucleos desintegrados esperados.
- Calcular actividad radiactiva en becquerelios.
- Estudiar la evolucion temporal.
- Identificar el nucleo hijo.

Modelo estadistico: no predice el instante de desintegracion
de un nucleo individual.
"""

from dataclasses import dataclass, asdict
from typing import Dict, List, Optional
import json
import math


# ============================================================
# 1. CONSTANTES
# ============================================================

SECONDS_PER_DAY = 86400.0
SECONDS_PER_YEAR = 365.25 * SECONDS_PER_DAY
LN_2 = math.log(2.0)


# ============================================================
# 2. MODOS DE DESINTEGRACION
# ============================================================

DECAY_MODES = {
    "ALPHA",
    "BETA_MINUS",
    "BETA_PLUS",
    "ELECTRON_CAPTURE",
}


# ============================================================
# 3. ESTRUCTURA DEL ISOTOPO RADIACTIVO
# ============================================================

@dataclass
class RadioactiveIsotope:
    name: str
    symbol: str
    mass_number: int
    atomic_number: int
    half_life_seconds: float
    decay_mode: str

    def validate(self):

        if self.mass_number <= 0:
            raise ValueError("Numero masico invalido.")

        if not 0 <= self.atomic_number <= self.mass_number:
            raise ValueError("Numero atomico incompatible.")

        if not math.isfinite(self.half_life_seconds):
            raise ValueError("Semivida no valida.")

        if self.half_life_seconds <= 0:
            raise ValueError("La semivida debe ser positiva.")

        if self.decay_mode not in DECAY_MODES:
            raise ValueError("Modo de desintegracion no reconocido.")

        if self.decay_mode == "ALPHA":
            if self.mass_number < 4 or self.atomic_number < 2:
                raise ValueError("Nucleo incompatible con alfa.")

        if self.decay_mode in {"BETA_PLUS", "ELECTRON_CAPTURE"}:
            if self.atomic_number < 1:
                raise ValueError("Numero atomico insuficiente.")

        if self.decay_mode == "BETA_MINUS":
            if self.atomic_number >= self.mass_number:
                raise ValueError("No hay neutrones disponibles.")

        return True

    def daughter_nucleus(self):

        self.validate()

        if self.decay_mode == "ALPHA":
            return {
                "mass_number": self.mass_number - 4,
                "atomic_number": self.atomic_number - 2
            }

        if self.decay_mode == "BETA_MINUS":
            return {
                "mass_number": self.mass_number,
                "atomic_number": self.atomic_number + 1
            }

        return {
            "mass_number": self.mass_number,
            "atomic_number": self.atomic_number - 1
        }


# ============================================================
# 4. RESULTADO DE SIMULACION
# ============================================================

@dataclass
class DecayResult:

    isotope: str
    decay_mode: str

    elapsed_seconds: float
    elapsed_years: float

    initial_atoms: float
    remaining_atoms: float
    decayed_atoms: float

    remaining_percentage: float
    elapsed_half_lives: float

    decay_constant_per_second: float

    initial_activity_bq: float
    final_activity_bq: float

    daughter_mass_number: int
    daughter_atomic_number: int

    def to_dict(self):
        return asdict(self)


# ============================================================
# 5. MOTOR DE DESINTEGRACION
# ============================================================

class NuclearDecayEngine:

    def __init__(self):
        self.history: Dict[str, DecayResult] = {}

    @staticmethod
    def calculate_decay_constant(isotope):

        isotope.validate()

        # lambda = ln(2) / semivida
        return LN_2 / isotope.half_life_seconds

    def simulate(
        self,
        isotope: RadioactiveIsotope,
        initial_atoms: float,
        elapsed_seconds: float,
        simulation_id: Optional[str] = None
    ):

        isotope.validate()

        if not math.isfinite(initial_atoms) or initial_atoms < 0:
            raise ValueError("Cantidad inicial invalida.")

        if not math.isfinite(elapsed_seconds) or elapsed_seconds < 0:
            raise ValueError("Tiempo transcurrido invalido.")

        decay_constant = self.calculate_decay_constant(isotope)

        # Ley de desintegracion:
        # N(t) = N0 * exp(-lambda * t)

        remaining_atoms = (
            initial_atoms *
            math.exp(-decay_constant * elapsed_seconds)
        )

        decayed_atoms = initial_atoms - remaining_atoms

        remaining_percentage = (
            100.0 * remaining_atoms / initial_atoms
            if initial_atoms > 0 else 0.0
        )

        elapsed_half_lives = (
            elapsed_seconds / isotope.half_life_seconds
        )

        # Actividad radiactiva: A = lambda * N
        initial_activity_bq = decay_constant * initial_atoms
        final_activity_bq = decay_constant * remaining_atoms

        daughter = isotope.daughter_nucleus()

        result = DecayResult(
            isotope=isotope.symbol,
            decay_mode=isotope.decay_mode,
            elapsed_seconds=elapsed_seconds,
            elapsed_years=elapsed_seconds / SECONDS_PER_YEAR,
            initial_atoms=initial_atoms,
            remaining_atoms=remaining_atoms,
            decayed_atoms=decayed_atoms,
            remaining_percentage=remaining_percentage,
            elapsed_half_lives=elapsed_half_lives,
            decay_constant_per_second=decay_constant,
            initial_activity_bq=initial_activity_bq,
            final_activity_bq=final_activity_bq,
            daughter_mass_number=daughter["mass_number"],
            daughter_atomic_number=daughter["atomic_number"]
        )

        key = simulation_id or (
            f"{isotope.symbol}_{len(self.history) + 1}"
        )

        self.history[key] = result

        return result

    # --------------------------------------------------------
    # EVOLUCION TEMPORAL
    # --------------------------------------------------------

    def time_series(
        self,
        isotope: RadioactiveIsotope,
        initial_atoms: float,
        times_seconds: List[float]
    ):

        results = []

        for index, time_value in enumerate(times_seconds, start=1):

            result = self.simulate(
                isotope=isotope,
                initial_atoms=initial_atoms,
                elapsed_seconds=time_value,
                simulation_id=f"{isotope.symbol}_serie_{index}"
            )

            results.append(result.to_dict())

        return results

    # --------------------------------------------------------
    # INFORMES
    # --------------------------------------------------------

    def report(self):

        return {
            key: result.to_dict()
            for key, result in self.history.items()
        }

    def export_json(self):

        return json.dumps(
            self.report(),
            indent=4,
            ensure_ascii=False
        )


# ============================================================
# 6. INTERFAZ CON EL MOTOR CENTRAL
# ============================================================

class PhotonicDecayInterface:

    def __init__(self, decay_engine, central_engine=None):

        self.decay_engine = decay_engine
        self.central_engine = central_engine

    def analyze(
        self,
        isotope,
        initial_atoms,
        elapsed_seconds
    ):

        result = self.decay_engine.simulate(
            isotope=isotope,
            initial_atoms=initial_atoms,
            elapsed_seconds=elapsed_seconds
        )

        event = {
            "module": "NUCLEAR_DECAY",
            "event": "DECAY_SIMULATION",
            "data": result.to_dict()
        }

        if (
            self.central_engine is not None
            and callable(
                getattr(self.central_engine, "receive_event", None)
            )
        ):

            self.central_engine.receive_event(event)

        return event


# ============================================================
# 7. PRUEBA DE FUNCIONAMIENTO
# ============================================================

if __name__ == "__main__":

    engine = NuclearDecayEngine()

    # Carbono-14: semivida aproximada de 5730 anos.

    carbon_14 = RadioactiveIsotope(
        name="Carbono-14",
        symbol="C-14",
        mass_number=14,
        atomic_number=6,
        half_life_seconds=5730.0 * SECONDS_PER_YEAR,
        decay_mode="BETA_MINUS"
    )

    initial_atoms = 1_000_000_000_000

    # Simulamos dos semividas.

    elapsed_time = 2.0 * carbon_14.half_life_seconds

    result = engine.simulate(
        isotope=carbon_14,
        initial_atoms=initial_atoms,
        elapsed_seconds=elapsed_time,
        simulation_id="carbono14_dos_semividas"
    )

    print("\nPHOTONIC 40x40")
    print("MODULO 3: DESINTEGRACION RADIACTIVA")
    print("=" * 55)

    print(f"Isotopo: {result.isotope}")
    print(f"Modo: {result.decay_mode}")

    print(f"Tiempo: {result.elapsed_years:.2f} anos")
    print(f"Semividas: {result.elapsed_half_lives:.2f}")

    print(f"Nucleos iniciales: {result.initial_atoms:.0f}")
    print(f"Nucleos restantes: {result.remaining_atoms:.2f}")
    print(f"Nucleos desintegrados: {result.decayed_atoms:.2f}")

    print(f"Porcentaje restante: {result.remaining_percentage:.2f}%")

    print(
        f"Constante lambda: "
        f"{result.decay_constant_per_second:.6e} s^-1"
    )

    print(
        f"Actividad inicial: "
        f"{result.initial_activity_bq:.6e} Bq"
    )

    print(
        f"Actividad final: "
        f"{result.final_activity_bq:.6e} Bq"
    )

    print(
        "Nucleo hijo: "
        f"A={result.daughter_mass_number}, "
        f"Z={result.daughter_atomic_number}"
    )

    print("\nVERIFICACION TEORICA")
    print("Tras dos semividas debe quedar aproximadamente el 25%.")
    print(
        f"Resultado calculado: "
        f"{result.remaining_percentage:.2f}%"
    )

    print("\nMODULO 3 INICIALIZADO")
