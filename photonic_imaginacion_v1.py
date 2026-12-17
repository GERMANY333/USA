#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# ============================================================
# PHOTONIC 40
# MODULO: IMAGINACION GENERATIVA Y AUTOCRITICA
# Version 1.0 - Prototipo experimental
# Trazabilidad: Versión original recuperada (v1.0)
# ============================================================

from dataclasses import dataclass, asdict
from itertools import combinations
import json


@dataclass
class Propuesta:

    nombre: str
    idea: str
    fundamento: str
    experimento: str
    riesgo: str
    requiere_supervision: bool = True


class ImaginacionGenerativa:

    def __init__(self):

        self.nombre = "PHOTONIC 40 - IMAGINATION"

        self.memoria_ideas = []

        self.historial_critico = []

        self.supervision_humana = True

    # --------------------------------------------------------
    # 1. GENERACION DE IDEAS
    # --------------------------------------------------------

    def imaginar(self, conceptos, objetivo):

        propuestas = []

        for a, b in combinations(conceptos, 2):

            idea = (
                f"Explorar la relacion entre {a} y {b} "
                f"para alcanzar el objetivo: {objetivo}"
            )

            propuesta = Propuesta(

                nombre=f"Exploracion {a} + {b}",

                idea=idea,

                fundamento=(
                    f"Relacion experimental entre {a} y {b}."
                ),

                experimento=(
                    "Construir una simulacion controlada "
                    "y comparar sus resultados."
                ),

                riesgo=(
                    "La relacion propuesta puede no "
                    "tener fundamento experimental."
                )
            )

            propuestas.append(propuesta)

        self.memoria_ideas.extend(propuestas)

        return propuestas

    # --------------------------------------------------------
    # 2. AUTOCRITICA
    # --------------------------------------------------------

    def cuestionar(self, propuesta):

        observaciones = []

        if not propuesta.fundamento:

            observaciones.append(
                "Falta justificar la hipotesis."
            )

        if not propuesta.experimento:

            observaciones.append(
                "Falta definir una prueba experimental."
            )

        if not propuesta.riesgo:

            observaciones.append(
                "Falta evaluar los posibles riesgos."
            )

        if not observaciones:

            observaciones.append(
                "La propuesta tiene una estructura inicial "
                "adecuada, pero necesita validacion."
            )

        resultado = {

            "propuesta": propuesta.nombre,

            "observaciones": observaciones,

            "validacion_cientifica": False,

            "requiere_supervision_humana": True

        }

        self.historial_critico.append(resultado)

        return resultado

    # --------------------------------------------------------
    # 3. EVALUACION DE PROPUESTAS
    # --------------------------------------------------------

    def evaluar(self):

        resultados = []

        for propuesta in self.memoria_ideas:

            critica = self.cuestionar(propuesta)

            resultados.append({

                "idea": asdict(propuesta),

                "critica": critica

            })

        return resultados

    # --------------------------------------------------------
    # 4. INFORME GENERAL
    # --------------------------------------------------------

    def informe(self):

        return {

            "arquitectura": self.nombre,

            "ideas_generadas": len(self.memoria_ideas),

            "ideas_evaluadas": len(self.historial_critico),

            "supervision_humana": self.supervision_humana,

            "estado": "EXPERIMENTAL"

        }

    # --------------------------------------------------------
    # 5. EXPORTACION DE RESULTADOS
    # --------------------------------------------------------

    def exportar(
        self,
        archivo="photonic_imaginacion.json"
    ):

        datos = {

            "informe": self.informe(),

            "resultados": self.evaluar()

        }

        with open(
            archivo,
            "w",
            encoding="utf-8"
        ) as fichero:

            json.dump(
                datos,
                fichero,
                indent=4,
                ensure_ascii=False
            )

        return archivo


# ============================================================
# PRUEBA DEL MODULO
# ============================================================

if __name__ == "__main__":

    IA = ImaginacionGenerativa()

    conceptos = [

        "Sinapsis fotonica",

        "Matrices 40x40",

        "Coherencia",

        "Inteligencia afectiva",

        "Memoria",

        "Filosofia de la IA"

    ]

    objetivo = (

        "Investigar nuevas posibilidades "
        "para la arquitectura Photonic 40"

    )

    ideas = IA.imaginar(conceptos, objetivo)

    for idea in ideas:

        print("\nIDEA GENERADA:")

        print(idea.nombre)

        print(idea.idea)

        print("\nAUTOCRITICA:")

        print(IA.cuestionar(idea))

    print("\nINFORME FINAL:")

    print(IA.informe())

    IA.exportar()

    print("\nModulo finalizado.")
