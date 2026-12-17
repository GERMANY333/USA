#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# ============================================================
# PHOTONIC 40x40
# MODULO 1: MEDICINA PREDICTIVA Y PERSONALIZADA
# VERSION 1.0
# ============================================================

from datetime import datetime
from uuid import uuid4


class MedicinaPredictivaPersonalizada:

    def __init__(self):

        self.nombre = "Medicina predictiva y personalizada"
        self.version = "1.0"

        # Areas principales de investigacion
        self.areas = [
            "genetica_medica",
            "biomarcadores",
            "medicina_preventiva",
            "prediccion_de_riesgos",
            "medicina_personalizada",
            "biologia_computacional",
            "farmacogenomica"
        ]

        # Clasificacion cientifica
        self.categorias = [
            "conocimiento_demostrado",
            "investigacion",
            "hipotesis",
            "resultado_experimental",
            "resultado_clinico"
        ]

        # Base de conocimiento independiente
        self.base_conocimiento = []

    # --------------------------------------------------------
    # REGISTRAR CONOCIMIENTO CIENTIFICO
    # --------------------------------------------------------

    def agregar_conocimiento(
        self,
        area,
        tema,
        descripcion,
        categoria,
        fuente="Pendiente de documentar",
        nivel_evidencia="No evaluado"
    ):

        if area not in self.areas:
            raise ValueError("Area de investigacion no reconocida")

        if categoria not in self.categorias:
            raise ValueError("Categoria cientifica no reconocida")

        registro = {

            "id": str(uuid4()),

            "fecha": datetime.now().isoformat(
                timespec="seconds"
            ),

            "area": area,

            "tema": tema,

            "descripcion": descripcion,

            "categoria": categoria,

            "fuente": fuente,

            "nivel_evidencia": nivel_evidencia
        }

        self.base_conocimiento.append(registro)

        return registro

    # --------------------------------------------------------
    # CONSULTAR CONOCIMIENTO
    # --------------------------------------------------------

    def consultar_conocimientos(self, area=None):

        if area is None:
            return self.base_conocimiento.copy()

        if area not in self.areas:
            raise ValueError("Area desconocida")

        return [
            registro
            for registro in self.base_conocimiento
            if registro["area"] == area
        ]

    # --------------------------------------------------------
    # CONTAR REGISTROS POR AREA
    # --------------------------------------------------------

    def mostrar_resumen(self):

        print("\n================================")
        print("PHOTONIC 40x40")
        print("MODULO:", self.nombre)
        print("VERSION:", self.version)
        print("================================")

        print(
            "\nTOTAL DE CONOCIMIENTOS:",
            len(self.base_conocimiento)
        )

        for area in self.areas:

            cantidad = len(
                self.consultar_conocimientos(area)
            )

            print(area, ":", cantidad)

    # --------------------------------------------------------
    # MOSTRAR TODOS LOS REGISTROS
    # --------------------------------------------------------

    def mostrar_todo(self):

        for registro in self.base_conocimiento:

            print("\n--------------------------------")

            for clave, valor in registro.items():

                print(clave.upper(), ":", valor)


# ============================================================
# INICIALIZACION DEL MODULO
# ============================================================

medicina_predictiva = MedicinaPredictivaPersonalizada()


# ============================================================
# CONOCIMIENTOS INICIALES
# ============================================================

medicina_predictiva.agregar_conocimiento(

    area="genetica_medica",

    tema="Genetica personalizada",

    descripcion=(
        "Estudio de las variaciones geneticas individuales "
        "y su relacion con la salud y la enfermedad."
    ),

    categoria="conocimiento_demostrado",

    fuente="Genetica medica",

    nivel_evidencia="Aplicaciones clinicas establecidas en casos concretos"
)


medicina_predictiva.agregar_conocimiento(

    area="biomarcadores",

    tema="Biomarcadores biologicos",

    descripcion=(
        "Indicadores biologicos que permiten estudiar "
        "procesos fisiologicos y detectar posibles alteraciones."
    ),

    categoria="conocimiento_demostrado",

    fuente="Investigacion biomedica",

    nivel_evidencia="Variable segun el biomarcador y su validacion"
)


medicina_predictiva.agregar_conocimiento(

    area="medicina_preventiva",

    tema="Prevencion personalizada",

    descripcion=(
        "Investigacion de estrategias preventivas "
        "adaptadas a las caracteristicas individuales."
    ),

    categoria="investigacion",

    fuente="Medicina preventiva",

    nivel_evidencia="Depende de la intervencion estudiada"
)


medicina_predictiva.agregar_conocimiento(

    area="prediccion_de_riesgos",

    tema="Prediccion de riesgos de salud",

    descripcion=(
        "Analisis de datos biologicos y clinicos "
        "para estimar probabilidades de determinados riesgos."
    ),

    categoria="investigacion",

    fuente="Epidemiologia y bioestadistica",

    nivel_evidencia="Requiere validacion en poblaciones independientes"
)


medicina_predictiva.agregar_conocimiento(

    area="biologia_computacional",

    tema="Biologia computacional",

    descripcion=(
        "Uso de modelos matematicos y computacionales "
        "para estudiar sistemas biologicos complejos."
    ),

    categoria="investigacion",

    fuente="Biologia computacional",

    nivel_evidencia="Campo cientifico establecido"
)


medicina_predictiva.agregar_conocimiento(

    area="farmacogenomica",

    tema="Farmacogenomica",

    descripcion=(
        "Estudio de como las variaciones geneticas "
        "pueden influir en la respuesta individual "
        "a determinados medicamentos."
    ),

    categoria="conocimiento_demostrado",

    fuente="Farmacogenomica",

    nivel_evidencia="Utilidad clinica demostrada para medicamentos concretos"
)


# ============================================================
# PRUEBA DEL MODULO
# ============================================================

if __name__ == "__main__":

    medicina_predictiva.mostrar_resumen()

    print("\nBASE DE CONOCIMIENTO:")

    medicina_predictiva.mostrar_todo()


# ============================================================
# FIN DEL MODULO 1
# PHOTONIC 40x40
# ============================================================
