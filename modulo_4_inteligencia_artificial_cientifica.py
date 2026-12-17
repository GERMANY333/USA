#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# ============================================================
# PHOTONIC 40x40
# MODULO 4: INTELIGENCIA ARTIFICIAL CIENTIFICA
# VERSION 1.0
# ============================================================

from datetime import datetime
from uuid import uuid4


class InteligenciaArtificialCientifica:

    def __init__(self):

        self.nombre = "Inteligencia artificial cientifica"
        self.version = "1.0"

        # Areas de investigacion
        self.areas = [
            "analisis_cientifico",
            "investigacion_bibliografica",
            "formulacion_hipotesis",
            "validacion_experimental",
            "deteccion_contradicciones",
            "analisis_de_datos",
            "aprendizaje_cientifico",
            "colaboracion_entre_ias"
        ]

        # Clasificacion de resultados
        self.categorias = [
            "conocimiento_demostrado",
            "investigacion",
            "hipotesis",
            "resultado_experimental",
            "resultado_clinico",
            "pendiente_de_validacion"
        ]

        self.base_conocimiento = []

    # --------------------------------------------------------
    # REGISTRAR INFORMACION CIENTIFICA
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
            raise ValueError("Area no reconocida")

        if categoria not in self.categorias:
            raise ValueError("Categoria no reconocida")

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
    # CONSULTAR CONOCIMIENTOS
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
    # REGISTRAR HIPOTESIS CIENTIFICAS
    # --------------------------------------------------------

    def registrar_hipotesis(
        self,
        tema,
        hipotesis,
        evidencia_inicial="Pendiente"
    ):

        return self.agregar_conocimiento(

            area="formulacion_hipotesis",

            tema=tema,

            descripcion=hipotesis,

            categoria="hipotesis",

            fuente=evidencia_inicial,

            nivel_evidencia="Pendiente de validacion"
        )

    # --------------------------------------------------------
    # REGISTRAR CONTRADICCIONES
    # --------------------------------------------------------

    def registrar_contradiccion(
        self,
        tema,
        afirmacion_a,
        afirmacion_b,
        observacion
    ):

        return self.agregar_conocimiento(

            area="deteccion_contradicciones",

            tema=tema,

            descripcion=(
                "AFIRMACION A: " + afirmacion_a +
                "\nAFIRMACION B: " + afirmacion_b +
                "\nOBSERVACION: " + observacion
            ),

            categoria="pendiente_de_validacion",

            fuente="Analisis comparativo",

            nivel_evidencia="Requiere revision cientifica"
        )

    # --------------------------------------------------------
    # REGISTRAR RESULTADOS EXPERIMENTALES
    # --------------------------------------------------------

    def registrar_resultado(
        self,
        tema,
        descripcion,
        fuente,
        nivel_evidencia
    ):

        return self.agregar_conocimiento(

            area="validacion_experimental",

            tema=tema,

            descripcion=descripcion,

            categoria="resultado_experimental",

            fuente=fuente,

            nivel_evidencia=nivel_evidencia
        )

    # --------------------------------------------------------
    # RESUMEN GENERAL
    # --------------------------------------------------------

    def mostrar_resumen(self):

        print("\n================================")
        print("PHOTONIC 40x40")
        print("MODULO:", self.nombre)
        print("VERSION:", self.version)
        print("================================")

        print(
            "TOTAL DE REGISTROS:",
            len(self.base_conocimiento)
        )

        for area in self.areas:

            cantidad = len(
                self.consultar_conocimientos(area)
            )

            print(area, ":", cantidad)

    # --------------------------------------------------------
    # MOSTRAR BASE DE CONOCIMIENTO
    # --------------------------------------------------------

    def mostrar_todo(self):

        for registro in self.base_conocimiento:

            print("\n--------------------------------")

            for clave, valor in registro.items():

                print(clave.upper(), ":", valor)


# ============================================================
# INICIALIZACION DEL MODULO
# ============================================================

ia_cientifica = InteligenciaArtificialCientifica()


# ============================================================
# CONOCIMIENTOS INICIALES
# ============================================================

ia_cientifica.agregar_conocimiento(

    area="analisis_cientifico",

    tema="Analisis de investigaciones",

    descripcion=(
        "Uso de inteligencia artificial para estudiar "
        "publicaciones cientificas, identificar patrones "
        "y organizar conocimientos."
    ),

    categoria="investigacion",

    fuente="Investigacion en inteligencia artificial",

    nivel_evidencia="Depende del sistema y de su validacion"
)


ia_cientifica.agregar_conocimiento(

    area="investigacion_bibliografica",

    tema="Revision de publicaciones cientificas",

    descripcion=(
        "Localizacion, clasificacion y comparacion "
        "de publicaciones cientificas y sus resultados."
    ),

    categoria="investigacion",

    fuente="Investigacion bibliografica",

    nivel_evidencia="Requiere fuentes verificables"
)


ia_cientifica.agregar_conocimiento(

    area="formulacion_hipotesis",

    tema="Generacion de hipotesis",

    descripcion=(
        "Utilizacion de modelos computacionales para "
        "proponer nuevas preguntas e hipotesis "
        "que puedan ser comprobadas experimentalmente."
    ),

    categoria="investigacion",

    fuente="IA aplicada a la investigacion",

    nivel_evidencia="Las hipotesis necesitan validacion"
)


ia_cientifica.agregar_conocimiento(

    area="validacion_experimental",

    tema="Validacion de resultados",

    descripcion=(
        "Comparacion de resultados computacionales "
        "con experimentos reproducibles y evidencias "
        "cientificas independientes."
    ),

    categoria="conocimiento_demostrado",

    fuente="Metodologia cientifica",

    nivel_evidencia="Principio metodologico establecido"
)


ia_cientifica.agregar_conocimiento(

    area="deteccion_contradicciones",

    tema="Deteccion de contradicciones",

    descripcion=(
        "Identificacion de afirmaciones incompatibles "
        "entre diferentes investigaciones, modelos "
        "o conjuntos de datos."
    ),

    categoria="investigacion",

    fuente="Analisis de datos y revision cientifica",

    nivel_evidencia="Requiere comprobacion humana y documental"
)


ia_cientifica.agregar_conocimiento(

    area="analisis_de_datos",

    tema="Analisis computacional de datos",

    descripcion=(
        "Estudio de grandes conjuntos de datos "
        "para identificar relaciones, tendencias "
        "y posibles patrones cientificos."
    ),

    categoria="conocimiento_demostrado",

    fuente="Estadistica y ciencia de datos",

    nivel_evidencia="Metodos establecidos; resultados dependientes del contexto"
)


ia_cientifica.agregar_conocimiento(

    area="aprendizaje_cientifico",

    tema="Actualizacion del conocimiento",

    descripcion=(
        "Organizacion de nuevos resultados cientificos "
        "y comparacion con conocimientos anteriores."
    ),

    categoria="investigacion",

    fuente="Sistemas de gestion del conocimiento",

    nivel_evidencia="Requiere control de versiones y fuentes"
)


ia_cientifica.agregar_conocimiento(

    area="colaboracion_entre_ias",

    tema="Colaboracion entre modelos de IA",

    descripcion=(
        "Comparacion de analisis realizados por distintos "
        "modelos de inteligencia artificial para detectar "
        "coincidencias, diferencias y errores."
    ),

    categoria="investigacion",

    fuente="Investigacion en sistemas multi-modelo",

    nivel_evidencia="Necesita evaluacion independiente"
)


# ============================================================
# PRUEBA DEL MODULO
# ============================================================

if __name__ == "__main__":

    ia_cientifica.mostrar_resumen()

    print("\nBASE DE CONOCIMIENTO:")

    ia_cientifica.mostrar_todo()


# ============================================================
# FIN DEL MODULO 4
# PHOTONIC 40x40
# ============================================================
