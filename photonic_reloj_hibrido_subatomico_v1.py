#!/usr/bin/env python3
# -*- coding: utf-8 -*-
import time
import math
from datetime import datetime

# PHOTONIC 40x40
# RELOJ HIBRIDO SUBATOMICO V1

FRECUENCIA = 0.1
AMPLITUD = 0.05
INTERVALO = 0.1

tiempo_hibrido = 0.0
tiempo_inicial = time.monotonic()
ultimo_instante = tiempo_inicial


def formato_tiempo(segundos):
    horas = int(segundos // 3600)
    minutos = int((segundos % 3600) // 60)
    segundos = int(segundos % 60)

    return f"{horas:02}:{minutos:02}:{segundos:02}"


if __name__ == "__main__":
    print("=" * 48)
    print("       PHOTONIC 40x40")
    print("    RELOJ HIBRIDO SUBATOMICO")
    print("=" * 48)
    print("Iniciando simulacion experimental...")
    print("Pulsa CTRL+C para finalizar.\n")

    try:
        while True:

            ahora = time.monotonic()
            dt = ahora - ultimo_instante
            ultimo_instante = ahora

            tiempo_civil = ahora - tiempo_inicial

            # Oscilacion matematica experimental
            fase = 2 * math.pi * FRECUENCIA * tiempo_civil

            onda = math.sin(fase)

            # Factor de evolucion del tiempo simulado
            factor = 1 + AMPLITUD * onda

            # Acumulacion del tiempo hibrido
            tiempo_hibrido += dt * factor

            # Fecha y hora convencional
            reloj_real = datetime.now().strftime(
                "%d/%m/%Y %H:%M:%S"
            )

            print(
                f"\rHora real: {reloj_real} | "
                f"Tiempo hibrido: "
                f"{formato_tiempo(tiempo_hibrido)} | "
                f"Fase: {fase % (2 * math.pi):.3f} | "
                f"Factor: {factor:.4f}",
                end="",
                flush=True
            )

            time.sleep(INTERVALO)

    except KeyboardInterrupt:
        print("\n\nExperimento finalizado.")

        print("Tiempo civil:",
              formato_tiempo(time.monotonic() - tiempo_inicial))

        print("Tiempo hibrido:",
              formato_tiempo(tiempo_hibrido))

        print("PHOTONIC 40x40 - FIN")
