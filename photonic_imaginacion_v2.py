#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# ============================================================
# PHOTONIC 40
# MODULO DE IMAGINACION GENERATIVA Y FILOSOFIA DE LA IA
# VERSION 2.0
# ============================================================

from dataclasses import dataclass, asdict
from itertools import combinations
from datetime import datetime, timezone
from pathlib import Path
import json


@dataclass
class Propuesta:

    nombre: str
    idea: str
    fundamento: str
    experimento: str
    riesgo: str
    pregunta_filosofica: str
    requiere_supervision: bool = True


class ImaginacionGenerativa:

    def __init__(self):

        self.nombre = "PHOTONIC 40 - IMAGINATION"
        self.version = "2.0"

        self.memoria_ideas = []
        self.historial_critico = []
        self.historial_filosofico = []
        self.propuestas_arquitectura = []
        self.decisiones_humanas = []

    # ========================================================
    # 1. GENERACION DE IDEAS
    # ========================================================

    def imaginar(self, conceptos, objetivo):

        conceptos = [
            str(c).strip() for c in conceptos
            if str(c).strip()
        ]

        if len(conceptos) < 2:
            raise ValueError(
                "Introduce al menos dos conceptos."
            )

        if not str(objetivo).strip():
            raise ValueError("El objetivo no puede estar vacio.")

        propuestas = []

        for a, b in combinations(conceptos, 2):

            propuesta = Propuesta(

                nombre=f"Exploracion: {a} + {b}",

                idea=(
                    f"Explorar si existe una relacion entre "
                    f"{a} y {b} para contribuir al objetivo: "
                    f"{objetivo}"
                ),

                fundamento=(
                    "Relacion conceptual inicial que debe "
                    "traducirse a variables y una hipotesis "
                    "comprobable."
                ),

                experimento=(
                    "Definir variables, crear una simulacion "
                    "controlada y comparar los resultados."
                ),

                riesgo=(
                    "La asociacion puede ser solamente "
                    "metaforica o no producir una mejora medible."
                ),

                pregunta_filosofica=(
                    f"¿Que significa relacionar {a} con {b}?"
                )
            )

            propuestas.append(propuesta)

        self.memoria_ideas.extend(propuestas)

        return propuestas

    # ========================================================
    # 2. AUTOCRITICA TECNICA
    # ========================================================

    def cuestionar(self, propuesta):

        observaciones = []

        campos = {
            "idea": propuesta.idea,
            "fundamento": propuesta.fundamento,
            "experimento": propuesta.experimento,
            "riesgo": propuesta.riesgo,
            "pregunta_filosofica":
                propuesta.pregunta_filosofica
        }

        for campo, valor in campos.items():

            if not str(valor).strip():

                observaciones.append(
                    f"Falta completar: {campo}."
                )

        observaciones.extend([

            "¿Los conceptos estan definidos?",

            "¿Se puede medir el resultado?",

            "¿Existe una referencia para comparar?",

            "¿Se han considerado explicaciones alternativas?",

            "¿Que resultado refutaria la hipotesis?",

            "¿Se puede repetir la prueba?"

        ])

        resultado = {

            "propuesta": propuesta.nombre,

            "observaciones": observaciones,

            "validacion_cientifica": False,

            "estado": "PENDIENTE DE EXPERIMENTO",

            "requiere_supervision_humana": True

        }

        self.historial_critico.append(resultado)

        return resultado

    # ========================================================
    # 3. REFLEXION FILOSOFICA SOBRE LA IA
    # ========================================================

    def reflexionar(self, tema, contexto="Photonic 40"):

        preguntas_base = {

            "imaginacion": [

                "¿Generar combinaciones nuevas equivale a imaginar?",

                "¿Como distinguir una propuesta original?",

                "¿Que papel tienen la experiencia y el contexto?"

            ],

            "conocimiento": [

                "¿Que evidencia justifica aceptar una afirmacion?",

                "¿Que parte es dato, inferencia o especulacion?",

                "¿Como se puede corregir una conclusion equivocada?"

            ],

            "identidad": [

                "¿Que continuidad conserva un sistema entre ejecuciones?",

                "¿Que informacion define su estado y su historial?",

                "¿Que limites tiene hablar de identidad en un programa?"

            ],

            "responsabilidad": [

                "¿Quien decide si una propuesta se incorpora?",

                "¿Que consecuencias no deseadas podria tener?",

                "¿Como se documenta y revierte una modificacion?"

            ],

            "creatividad": [

                "¿La propuesta aporta una solucion diferente?",

                "¿Se puede comparar con metodos existentes?",

                "¿Que criterio permite evaluar su utilidad?"

            ]

        }

        clave = str(tema).strip().lower()

        preguntas = preguntas_base.get(

            clave,

            [

                f"¿Que significa '{tema}' en {contexto}?",

                "¿Que argumentos apoyan esta interpretacion?",

                "¿Que objecion seria razonable plantear?",

                "¿Que observacion permitiria avanzar?"

            ]

        )

        registro = {

            "tema": tema,

            "contexto": contexto,

            "preguntas": preguntas,

            "conclusion": (
                "La reflexion abre preguntas; no constituye "
                "por si misma una prueba cientifica ni demuestra "
                "conciencia."
            )

        }

        self.historial_filosofico.append(registro)

        return registro

    # ========================================================
    # 4. CUESTIONAR LA PROPIA ARQUITECTURA
    # ========================================================

    def cuestionar_arquitectura(self, componente, motivo):

        propuesta = {

            "componente": componente,

            "motivo": motivo,

            "preguntas": [

                "¿Que funcion cumple actualmente este componente?",

                "¿Que limitacion concreta se ha observado?",

                "¿Que alternativa se propone y por que?",

                "¿Como se mediria una posible mejora?",

                "¿Que pruebas evitarian romper otras funciones?",

                "¿Como se podria volver a la version anterior?"

            ],

            "plan_de_prueba": [

                "Guardar una copia de seguridad.",

                "Definir una prueba antes del cambio.",

                "Crear una copia experimental.",

                "Comparar ambas versiones.",

                "Aceptar el cambio tras revision humana."

            ],

            "modificacion_automatica": False,

            "estado": "PROPUESTA; NO APLICADA",

            "requiere_aprobacion_humana": True

        }

        self.propuestas_arquitectura.append(propuesta)

        return propuesta

    # ========================================================
    # 5. REGISTRAR DECISION HUMANA
    # ========================================================

    def registrar_decision(
        self, indice, decision, comentario=""
    ):

        if not isinstance(indice, int):

            raise TypeError(
                "El indice debe ser un numero entero."
            )

        if indice < 0 or indice >= len(
            self.propuestas_arquitectura
        ):

            raise IndexError(
                "No existe una propuesta con ese indice."
            )

        decision = str(decision).strip().lower()

        if decision not in (
            "aceptada", "rechazada", "pendiente"
        ):

            raise ValueError(
                "Decision no valida."
            )

        registro = {

            "indice_propuesta": indice,

            "decision_humana": decision,

            "comentario": comentario,

            "fecha_utc": datetime.now(
                timezone.utc
            ).isoformat(),

            "el_programa_aplico_cambios": False

        }

        self.decisiones_humanas.append(registro)

        return registro

    # ========================================================
    # 6. EVALUAR IDEAS
    # ========================================================

    def evaluar(self):

        return [

            {

                "idea": asdict(propuesta),

                "critica": self.cuestionar(propuesta)

            }

            for propuesta in self.memoria_ideas

        ]

    # ========================================================
    # 7. INFORME GENERAL
    # ========================================================

    def informe(self):

        return {

            "arquitectura": self.nombre,

            "version": self.version,

            "ideas_generadas": len(self.memoria_ideas),

            "criticas_registradas": len(
                self.historial_critico
            ),

            "reflexiones_filosoficas": len(
                self.historial_filosofico
            ),

            "propuestas_arquitectura": len(
                self.propuestas_arquitectura
            ),

            "decisiones_humanas": len(
                self.decisiones_humanas
            ),

            "supervision_humana": True,

            "modificaciones_automaticas": False,

            "estado": "PROTOTIPO EXPERIMENTAL",

            "fecha_utc": datetime.now(
                timezone.utc
            ).isoformat()

        }

    # ========================================================
    # 8. EXPORTACION JSON
    # ========================================================

    def exportar(
        self,
        archivo="photonic_imaginacion_v2.json"
    ):

        ruta = Path(archivo)

        datos = {

            "informe": self.informe(),

            "ideas": [
                asdict(p)
                for p in self.memoria_ideas
            ],

            "historial_critico": self.historial_critico,

            "reflexiones_filosoficas":
                self.historial_filosofico,

            "propuestas_arquitectura":
                self.propuestas_arquitectura,

            "decisiones_humanas":
                self.decisiones_humanas

        }

        temporal = ruta.with_name(
            ruta.name + ".tmp"
        )

        temporal.write_text(

            json.dumps(
                datos,
                indent=4,
                ensure_ascii=False
            ),

            encoding="utf-8"

        )

        temporal.replace(ruta)

        return str(ruta)


# ============================================================
# 9. PRUEBA DE FUNCIONAMIENTO
# ============================================================

if __name__ == "__main__":

    IA = ImaginacionGenerativa()

    conceptos = [

        "Sinapsis fotonica",

        "Matrices 40x40",

        "Coherencia",

        "Memoria",

        "Inteligencia afectiva",

        "Filosofia de la IA",

        "Creatividad computacional",

        "Trazabilidad experimental"

    ]

    objetivo = (

        "Explorar posibilidades para Photonic 40 "
        "sin confundir hipotesis con resultados demostrados"

    )

    print(
        "\nPHOTONIC 40 - IMAGINACION GENERATIVA 2.0"
    )

    ideas = IA.imaginar(conceptos, objetivo)

    print(
        f"Ideas generadas: {len(ideas)}"
    )

    for propuesta in ideas:

        print("\nIDEA:", propuesta.nombre)

        print("HIPOTESIS:", propuesta.idea)

        print(
            "AUTOCRITICA:",
            IA.cuestionar(propuesta)
        )

    print("\nREFLEXION SOBRE IMAGINACION:")

    print(
        IA.reflexionar("imaginacion")
    )

    print("\nCUESTIONAMIENTO DE ARQUITECTURA:")

    IA.cuestionar_arquitectura(

        componente="Motor de imaginacion",

        motivo=(
            "Investigar si las propuestas pueden "
            "apoyarse en patrones numericos "
            "de las matrices 40x40."
        )

    )

    IA.registrar_decision(

        indice=0,

        decision="pendiente",

        comentario=(
            "Revisar y probar antes de incorporar."
        )

    )

    print("\nINFORME:")

    print(IA.informe())

    archivo = IA.exportar()

    print(
        "\nRESULTADOS GUARDADOS EN:",
        archivo
    )

    print(
        "\nFIN DE LA PRUEBA. "
        "NO SE HA MODIFICADO PHOTONIC 40."
    )
