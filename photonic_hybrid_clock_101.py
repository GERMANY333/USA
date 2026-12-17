"""
PHOTONIC 40x40 — HYBRID CLOCK 101
Integración conceptual:
- Photonic 40x40: matriz de procesamiento 40x40.
- Filosofía de IA: tiempo dinámico, estados y acontecimientos.
- Reloj 101: estructuras binarias simétricas.
- Preparado para incorporar sensores externos en el futuro.

Prototipo matemático y computacional.
No simula entrelazamiento cuántico real.
"""

import time
import datetime
import json
import math


class PhotonicHybridClock:

    def __init__(self):

        # Identidad del proyecto
        self.name = "Photonic 40x40 Hybrid Clock"
        self.dimension = 40

        # Estructuras binarias propuestas
        self.primary_code = "10101"
        self.secondary_code = "0101101011010"

        # Matriz 40 x 40
        self.matrix = [
            [0.0 for _ in range(40)]
            for _ in range(40)
        ]

        # Referencias temporales
        self.start_time = time.monotonic()
        self.last_event_time = self.start_time

        # Contadores
        self.total_events = 0
        self.logical_ticks = 0
        self.activity_level = 0.0

        # Registro de acontecimientos
        self.event_log = []

        # Estado del sistema
        self.state = "INITIALIZING"

    # ----------------------------------
    # RELOJ TEMPORAL
    # ----------------------------------

    def elapsed_time(self):
        """Tiempo real transcurrido desde el inicio."""
        return time.monotonic() - self.start_time

    def record_event(self, event_name, data=None):
        """
        Registra un acontecimiento.
        El tiempo no se limita a contar segundos:
        registra cuándo cambia el sistema.
        """

        now = time.monotonic()

        event = {
            "event": event_name,
            "elapsed_seconds": now - self.start_time,
            "utc_timestamp": datetime.datetime.now(
                datetime.timezone.utc
            ).isoformat(),
            "data": data or {}
        }

        self.event_log.append(event)
        self.total_events += 1
        self.logical_ticks += 1

        self.last_event_time = now

        return event

    # ----------------------------------
    # MATRIZ FOTÓNICA 40 x 40
    # ----------------------------------

    def update_matrix(self, row, column, value):

        if not (0 <= row < 40 and 0 <= column < 40):
            raise ValueError("Coordenadas fuera de la matriz 40x40")

        self.matrix[row][column] = float(value)

        self.activity_level = sum(
            abs(v)
            for line in self.matrix
            for v in line
        ) / 1600

        self.record_event(
            "MATRIX_UPDATE",
            {
                "row": row,
                "column": column,
                "value": value
            }
        )

    # ----------------------------------
    # ESTRUCTURA BINARIA 101
    # ----------------------------------

    @staticmethod
    def is_binary(sequence):
        return all(bit in "01" for bit in sequence)

    @staticmethod
    def is_palindrome(sequence):
        return sequence == sequence[::-1]

    def analyze_codes(self):

        return {
            "primary": {
                "code": self.primary_code,
                "valid": self.is_binary(self.primary_code),
                "palindrome": self.is_palindrome(
                    self.primary_code
                )
            },
            "secondary": {
                "code": self.secondary_code,
                "valid": self.is_binary(self.secondary_code),
                "palindrome": self.is_palindrome(
                    self.secondary_code
                )
            }
        }

    @staticmethod
    def generate_symmetric_code(sequence, center_bit):

        if not PhotonicHybridClock.is_binary(sequence):
            raise ValueError("La secuencia debe ser binaria")

        if center_bit not in ("0", "1"):
            raise ValueError("El centro debe ser 0 o 1")

        return sequence + center_bit + sequence[::-1]

    # ----------------------------------
    # TIEMPO DINÁMICO
    # ----------------------------------

    def temporal_state(self):

        elapsed = self.elapsed_time()
        idle = time.monotonic() - self.last_event_time

        if idle < 1:
            self.state = "ACTIVE"
        elif idle < 10:
            self.state = "WAITING"
        else:
            self.state = "IDLE"

        return {
            "elapsed_seconds": elapsed,
            "inactive_seconds_since_event": idle,
            "logical_ticks": self.logical_ticks,
            "events": self.total_events,
            "activity": self.activity_level,
            "state": self.state
        }

    # ----------------------------------
    # INFORMACIÓN EXTERNA
    # ----------------------------------

    def register_external_conditions(
        self,
        gravity=None,
        photon_measurement=None,
        neutrino_measurement=None,
        temperature=None
    ):
        """
        Recibe mediciones externas si existen sensores.
        Los valores desconocidos permanecen como None.
        """

        measurements = {
            "gravity": gravity,
            "photon_measurement": photon_measurement,
            "neutrino_measurement": neutrino_measurement,
            "temperature": temperature
        }

        return self.record_event(
            "EXTERNAL_MEASUREMENTS",
            measurements
        )

    # ----------------------------------
    # INFORME GENERAL
    # ----------------------------------

    def report(self):

        return {
            "project": self.name,
            "matrix_dimensions": "40x40",
            "binary_structures": self.analyze_codes(),
            "clock": self.temporal_state(),
            "last_event": (
                self.event_log[-1]
                if self.event_log else None
            )
        }

    def save_log(self, filename="photonic_clock_log.json"):

        with open(filename, "w", encoding="utf-8") as file:
            json.dump(
                self.event_log,
                file,
                indent=4,
                ensure_ascii=False
            )


# ======================================
# INICIO DEL RELOJ PHOTONIC 40x40
# ======================================

if __name__ == "__main__":

    clock = PhotonicHybridClock()

    clock.record_event("SYSTEM_STARTED")

    # Ejemplo de actividad en la matriz
    clock.update_matrix(10, 10, 1.0)
    clock.update_matrix(20, 20, 0.5)
    clock.update_matrix(30, 30, -0.5)

    # Ejemplo de registro de mediciones
    clock.register_external_conditions(
        gravity=None,
        photon_measurement=None,
        neutrino_measurement=None,
        temperature=None
    )

    # Nueva derivación matemática simétrica
    new_code = clock.generate_symmetric_code(
        clock.primary_code,
        "0"
    )

    clock.record_event(
        "SYMMETRIC_DERIVATION",
        {"new_code": new_code}
    )

    # Mostrar resultados
    print("\nPHOTONIC 40x40 — HYBRID CLOCK")
    print(json.dumps(
        clock.report(),
        indent=4,
        ensure_ascii=False
    ))

    clock.save_log()

    print("\nSistema iniciado correctamente.")
