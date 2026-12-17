#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# DIAGNOSTICO DEL ENTORNO GOOGLE PHOTONIC 40x40

import importlib.util
import sys

LIBRERIAS = [
    "google.cloud.aiplatform",
    "google.cloud.bigquery",
    "firebase_admin",
    "google.genai"
]


def ejecutar_diagnostico(librerias=None):
    objetivos = librerias if librerias is not None else LIBRERIAS
    resultados = []

    for libreria in objetivos:
        try:
            disponible = importlib.util.find_spec(libreria)
            estado = "DISPONIBLE" if disponible else "NO DETECTADA"
        except (ImportError, ModuleNotFoundError, ValueError):
            estado = "NO DETECTADA"

        resultados.append({
            "libreria": libreria,
            "disponible": estado == "DISPONIBLE",
            "estado": estado,
        })

    return resultados


if __name__ == "__main__":
    print("DIAGNOSTICO DEL ENTORNO GOOGLE\n")
    for item in ejecutar_diagnostico():
        print(item["libreria"], ":", item["estado"])
    print("\nPython:", sys.version.split()[0])
