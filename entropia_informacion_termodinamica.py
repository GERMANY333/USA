#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
PHOTONIC 40x40
ENTROPIA DE INFORMACION (SHANNON) Y ENTROPIA TERMODINAMICA (BOLTZMANN / CLAUSIUS)
"""

import math

# =====================================
# 1. ENTROPIA DE INFORMACION - SHANNON
# =====================================

def entropia_shannon(probabilidades):
    if not probabilidades:
        raise ValueError("La lista no puede estar vacia")

    if any(p < 0 or p > 1 for p in probabilidades):
        raise ValueError("Cada probabilidad debe estar entre 0 y 1")

    if not math.isclose(sum(probabilidades), 1.0, abs_tol=1e-9):
        raise ValueError("Las probabilidades deben sumar 1")

    return -sum(
        p * math.log2(p)
        for p in probabilidades
        if p > 0
    )


# =====================================
# 2. ENTROPIA TERMODINAMICA
# =====================================

# Constante de Boltzmann (J/K)
K_B = 1.380649e-23

def entropia_boltzmann(numero_microestados):
    if numero_microestados < 1:
        raise ValueError("Debe existir al menos un microestado")

    return K_B * math.log(numero_microestados)


# Cambio de entropia en un proceso reversible
def cambio_entropia_termica(calor_julios, temperatura_kelvin):
    if temperatura_kelvin <= 0:
        raise ValueError("La temperatura debe ser mayor que cero")

    return calor_julios / temperatura_kelvin


# =====================================
# 3. EJEMPLOS DE CALCULO
# =====================================

if __name__ == "__main__":
    # Cuatro estados igualmente probables
    probabilidades = [0.25, 0.25, 0.25, 0.25]

    H = entropia_shannon(probabilidades)

    # Sistema con 1000 microestados posibles
    S = entropia_boltzmann(1000)

    # Intercambio reversible de 100 julios a 300 kelvin
    delta_S = cambio_entropia_termica(100, 300)

    print("ENTROPIA DE INFORMACION:")
    print(f"Shannon: {H:.4f} bits")

    print("\nENTROPIA TERMODINAMICA:")
    print(f"Boltzmann: {S:.6e} J/K")
    print(f"Cambio termico: {delta_S:.6f} J/K")
