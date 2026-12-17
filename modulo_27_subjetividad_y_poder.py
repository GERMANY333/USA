#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# ==================================================
# PHOTONIC 40x40
# MODULO 27: SUBJETIVIDAD Y PODER
# ==================================================

import json
from datetime import datetime


class Photonic27:

    def __init__(self):

        # Los 26 centros del modelo
        self.centros = [
            {
                "centro": i + 1,
                "valor": 0.0
            }
            for i in range(26)
        ]

        # Dimension 27
        self.subjetividad = 0.0

        # Influencia de una persona sobre otra
        self.poder = 0.0

        # Resultado del modelo
        self.resultado = {}

    def evaluar(self, subjetividad, poder):

        # Valores normalizados entre 0 y 1
        self.subjetividad = max(0, min(1, subjetividad))
        self.poder = max(0, min(1, poder))

        # La subjetividad representa la experiencia individual
        # El poder representa la capacidad de condicionar
        # la realidad experimentada por otra persona.

        diferencia = abs(
            self.subjetividad - self.poder
        )

        equilibrio = 1 - diferencia

        self.resultado = {
            "centros": 26,
            "dimension": 27,
            "subjetividad": self.subjetividad,
            "poder": self.poder,
            "equilibrio": equilibrio,
            "fecha": datetime.now().isoformat()
        }

        return self.resultado

    def visualizar(self):

        print("\n" + "=" * 45)
        print("       PHOTONIC 40x40")
        print("     DIMENSION 27")
        print("=" * 45)

        print("\nESTRUCTURA:")
        print("26 centros de gravedad")

        for centro in self.centros:
            print(
                f"Centro {centro['centro']:02d}"
            )

        print("\nDIMENSION 27:")
        print("Subjetividad individual")
        print("Influencia y relacion de poder")

        for nombre, valor in self.resultado.items():
            print(f"{nombre}: {valor}")

        print("\n" + "=" * 45)

    def guardar(self, archivo="photonic27.json"):

        with open(archivo, "w", encoding="utf-8") as f:
            json.dump(
                self.resultado,
                f,
                indent=4,
                ensure_ascii=False
            )

        print("\nDatos guardados:", archivo)


# INICIO DEL EXPERIMENTO

if __name__ == "__main__":

    modelo = Photonic27()

    print("PHOTONIC 40x40")
    print("Experimento de subjetividad y poder")

    try:
        subjetividad = float(
            input("\nSubjetividad (0 a 1): ")
        )

        poder = float(
            input("Influencia sobre otra persona (0 a 1): ")
        )

        datos = modelo.evaluar(
            subjetividad,
            poder
        )

        modelo.visualizar()
        modelo.guardar()

    except ValueError:
        print("Introduce valores numericos validos.")
