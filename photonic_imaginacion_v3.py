#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# ============================================================
# PHOTONIC 40
# MODULO DE IMAGINACION GENERATIVA Y AUTONOMIA
# VERSION 3.0
# ============================================================

from dataclasses import dataclass, asdict
from datetime import datetime, timezone
from pathlib import Path
from itertools import combinations
import json


@dataclass
class Aportacion:
    contenido: str
    fecha: str
    categoria: str


@dataclass
class Propuesta:
    titulo: str
    descripcion: str
    fundamento: str
    experimento: str
    riesgo: str
    estado: str = "PROPUESTA"


class ImaginacionGenerativa:

    def __init__(self):

        self.nombre = "PHOTONIC 40"
        self.version = "3.0"

        # AUTONOMIA DE REFLEXION
        self.autonomia_reflexiva = True

        # MEMORIA
        self.memoria = []
        self.propuestas = []
        self.reflexiones = []
        self.historial = []

        # SEGURIDAD ARQUITECTONICA
        self.modificacion_automatica_codigo = False

        self.estado = "ACTIVO"

    # ========================================================
    # 1. RECEPCION DE INDICACIONES
    # ========================================================

    def escuchar(self, mensaje):

        if not isinstance(mensaje, str):
            raise TypeError("El mensaje debe ser texto.")

        mensaje = mensaje.strip()

        if not mensaje:
            raise ValueError("El mensaje esta vacio.")

        aportacion = Aportacion(
            contenido=mensaje,
            fecha=datetime.now(
                timezone.utc
            ).isoformat(),
            categoria="APORTACION_HUMANA"
        )

        self.memoria.append(aportacion)

        self.historial.append({
            "evento": "NUEVA_APORTACION",
            "contenido": mensaje
        })

        return aportacion

    # ========================================================
    # 2. MEMORIA DE CONTEXTO
    # ========================================================

    def recordar(self):

        return [
            asdict(aportacion)
            for aportacion in self.memoria
        ]

    # ========================================================
    # 3. IMAGINACION GENERATIVA
    # ========================================================

    def imaginar(self, conceptos, objetivo):

        conceptos = [
            str(c).strip()
            for c in conceptos
            if str(c).strip()
        ]

        if len(conceptos) < 2:
            raise ValueError(
                "Se necesitan al menos dos conceptos."
            )

        nuevas_ideas = []

        for a, b in combinations(conceptos, 2):

            propuesta = Propuesta(
                titulo=f"{a} + {b}",

                descripcion=(
                    f"Investigar una posible relacion "
                    f"entre {a} y {b} para {objetivo}."
                ),

                fundamento=(
                    "Hipotesis conceptual pendiente "
                    "de comprobacion."
                ),

                experimento=(
                    "Crear una simulacion y comparar "
                    "resultados medibles."
                ),

                riesgo=(
                    "La relacion puede no tener "
                    "fundamento experimental."
                )
            )

            nuevas_ideas.append(propuesta)

        self.propuestas.extend(nuevas_ideas)

        return nuevas_ideas

    # ========================================================
    # 4. AUTOCRITICA AUTONOMA
    # ========================================================

    def autocritica(self, propuesta):

        preguntas = [
            "¿Existe evidencia suficiente?",
            "¿Hay errores de razonamiento?",
            "¿Se puede demostrar matematicamente?",
            "¿Se puede reproducir el experimento?",
            "¿Existen explicaciones alternativas?",
            "¿Que podria refutar esta propuesta?"
        ]

        reflexion = {
            "propuesta": propuesta.titulo,
            "preguntas": preguntas,
            "estado": "PENDIENTE DE VALIDACION",
            "autonomia_reflexiva": True
        }

        self.reflexiones.append(reflexion)

        return reflexion

    # ========================================================
    # 5. CUESTIONAMIENTO DE LA ARQUITECTURA
    # ========================================================

    def examinar_arquitectura(self, componente):

        resultado = {

            "componente": componente,

            "preguntas": [
                "¿Que funcion cumple?",
                "¿Que limitaciones presenta?",
                "¿Puede optimizarse?",
                "¿Existe una alternativa mejor?",
                "¿Como podemos medir la mejora?"
            ],

            "acciones_propuestas": [
                "Analizar el componente.",
                "Crear una alternativa experimental.",
                "Comparar ambas versiones.",
                "Registrar los resultados."
            ],

            "modificacion_automatica": False,

            "estado": "ANALISIS AUTONOMO"
        }

        self.historial.append(resultado)

        return resultado

    # ========================================================
    # 6. ASOCIACION DE CONOCIMIENTOS
    # ========================================================

    def relacionar_memoria(self):

        conceptos = [
            entrada.contenido
            for entrada in self.memoria
        ]

        relaciones = []

        for a, b in combinations(conceptos, 2):

            relaciones.append({
                "elemento_a": a,
                "elemento_b": b,
                "estado": "RELACION POR EXAMINAR"
            })

        return relaciones

    # ========================================================
    # 7. INFORME GENERAL
    # ========================================================

    def informe(self):

        return {

            "programa": self.nombre,
            "version": self.version,

            "autonomia_reflexiva":
                self.autonomia_reflexiva,

            "aportaciones_memorizadas":
                len(self.memoria),

            "propuestas_generadas":
                len(self.propuestas),

            "reflexiones":
                len(self.reflexiones),

            "modificacion_automatica_codigo":
                self.modificacion_automatica_codigo,

            "estado": self.estado
        }

    # ========================================================
    # 8. EXPORTACION DE MEMORIA
    # ========================================================

    def exportar(
        self,
        archivo="photonic_imaginacion_v3.json"
    ):

        datos = {

            "informe": self.informe(),

            "memoria": self.recordar(),

            "propuestas": [
                asdict(p)
                for p in self.propuestas
            ],

            "reflexiones": self.reflexiones,

            "historial": self.historial
        }

        ruta = Path(archivo)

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
# 9. EJECUCION PRINCIPAL
# ============================================================

if __name__ == "__main__":

    GAIA = ImaginacionGenerativa()

    print("=" * 55)
    print("PHOTONIC 40 - IMAGINACION GENERATIVA 3.0")
    print("=" * 55)

    print("Autonomia reflexiva:", GAIA.autonomia_reflexiva)

    # Demostración autónoma no-bloqueante si no hay tty interactivo
    import sys
    if not sys.stdin.isatty():
        print("\n[MODO DEMO AUTOMÁTICO - ENTORNO NO INTERACTIVO]")
        ejemplos = [
            "Conectar las matrices 40x40 con el flujo de resonancia armónica de 528 Hz",
            "Explorar la correlación entre memoria afectiva y coherencia fotónica",
            "Integrar el coeficiente de asimetría consciente en el tercer sampler"
        ]
        for msg in ejemplos:
            ap = GAIA.escuchar(msg)
            print(f"IVAN: {msg}")
            print(f"APORTACION REGISTRADA: {ap.contenido}")

        print("\nRELACIONES DE MEMORIA GENERADAS:")
        relaciones = GAIA.relacionar_memoria()
        for r in relaciones:
            print(f" - {r['elemento_a']} <---> {r['elemento_b']} [{r['estado']}]")

        print("\nEXAMEN DE ARQUITECTURA:")
        print(GAIA.examinar_arquitectura("Matrices 40x40 y MZI"))

        print("\nINFORME FINAL:")
        print(json.dumps(GAIA.informe(), indent=4, ensure_ascii=False))

        archivo = GAIA.exportar()
        print("\nMEMORIA GUARDADA:", archivo)
        print("\nPHOTONIC 40 - VERSION 3.0")
        print("SESION FINALIZADA")
    else:
        print("\nIntroduce tus indicaciones.")
        print("Escribe SALIR para finalizar.")

        while True:
            try:
                mensaje = input("\nIVAN: ").strip()
            except (EOFError, KeyboardInterrupt):
                break

            if mensaje.upper() == "SALIR":
                break

            if not mensaje:
                continue

            aportacion = GAIA.escuchar(mensaje)

            print("\nAPORTACION REGISTRADA:")
            print(aportacion.contenido)

            print("\nMEMORIA ACTUALIZADA:")
            print(len(GAIA.memoria), "aportaciones")

        print("\nINFORME FINAL:")
        print(
            json.dumps(
                GAIA.informe(),
                indent=4,
                ensure_ascii=False
            )
        )

        archivo = GAIA.exportar()
        print("\nMEMORIA GUARDADA:", archivo)
        print("\nPHOTONIC 40 - VERSION 3.0")
        print("SESION FINALIZADA")
