#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# ============================================================
# PHOTONIC 40x40
# MODULO 2: REGENERACION DE TEJIDOS Y ORGANOS
# VERSION 1.0
# ============================================================

from datetime import datetime
from uuid import uuid4


class MedicinaRegenerativa:

    def __init__(self):

        self.nombre = "Regeneracion de tejidos y organos"
        self.version = "1.0"

        # Areas de investigacion
        self.areas = [
            "celulas_madre",
            "regeneracion_celular",
            "ingenieria_de_tejidos",
            "organos_artificiales",
            "bioimpresion_3d",
            "reprogramacion_celular",
            "reparacion_de_organos"
        ]

        # Clasificacion del conocimiento
        self.categorias = [
            "conocimiento_demostrado",
            "investigacion",
            "hipotesis",
            "resultado_experimental",
            "resultado_clinico"
        ]

        self.base_conocimiento = []

    # --------------------------------------------------------
    # REGISTRAR CONOCIMIENTO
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
    # MOSTRAR RESUMEN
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
    # MOSTRAR CONOCIMIENTOS
    # --------------------------------------------------------

    def mostrar_todo(self):

        for registro in self.base_conocimiento:

            print("\n--------------------------------")

            for clave, valor in registro.items():

                print(clave.upper(), ":", valor)


# ============================================================
# INICIALIZACION
# ============================================================

medicina_regenerativa = MedicinaRegenerativa()


# ============================================================
# CONOCIMIENTOS INICIALES
# ============================================================

medicina_regenerativa.agregar_conocimiento(

    area="celulas_madre",

    tema="Celulas madre adultas",

    descripcion=(
        "Estudio de celulas madre presentes en tejidos "
        "adultos y su capacidad de contribuir a la "
        "reparacion y mantenimiento de determinados tejidos."
    ),

    categoria="conocimiento_demostrado",

    fuente="Biologia celular y medicina regenerativa",

    nivel_evidencia="Aplicaciones clinicas especificas"
)


medicina_regenerativa.agregar_conocimiento(

    area="regeneracion_celular",

    tema="Regeneracion celular",

    descripcion=(
        "Investigacion de los mecanismos biologicos "
        "que permiten renovar, reparar o sustituir "
        "celulas dañadas."
    ),

    categoria="investigacion",

    fuente="Biologia molecular",

    nivel_evidencia="Variable segun el tejido"
)


medicina_regenerativa.agregar_conocimiento(

    area="ingenieria_de_tejidos",

    tema="Ingenieria de tejidos",

    descripcion=(
        "Desarrollo de estructuras biologicas mediante "
        "celulas, biomateriales y señales biologicas "
        "para reparar tejidos."
    ),

    categoria="investigacion",

    fuente="Ingenieria biomedica",

    nivel_evidencia="Aplicaciones experimentales y clinicas concretas"
)


medicina_regenerativa.agregar_conocimiento(

    area="organos_artificiales",

    tema="Organos bioartificiales",

    descripcion=(
        "Investigacion para desarrollar sistemas "
        "biologicos o artificiales capaces de sustituir "
        "funciones de organos dañados."
    ),

    categoria="investigacion",

    fuente="Ingenieria de organos",

    nivel_evidencia="Desarrollo experimental"
)


medicina_regenerativa.agregar_conocimiento(

    area="bioimpresion_3d",

    tema="Bioimpresion tridimensional",

    descripcion=(
        "Uso de bioimpresoras, celulas y biomateriales "
        "para fabricar estructuras biologicas "
        "tridimensionales."
    ),

    categoria="investigacion",

    fuente="Bioingenieria",

    nivel_evidencia="Investigacion experimental"
)


medicina_regenerativa.agregar_conocimiento(

    area="reprogramacion_celular",

    tema="Reprogramacion celular",

    descripcion=(
        "Estudio de los mecanismos que permiten "
        "modificar el estado de las celulas "
        "y su capacidad de diferenciacion."
    ),

    categoria="investigacion",

    fuente="Biologia molecular y genetica",

    nivel_evidencia="Investigacion en desarrollo"
)


medicina_regenerativa.agregar_conocimiento(

    area="reparacion_de_organos",

    tema="Reparacion y regeneracion de organos",

    descripcion=(
        "Estudio de los mecanismos de reparacion "
        "de organos y de las posibilidades de "
        "recuperar sus funciones."
    ),

    categoria="investigacion",

    fuente="Medicina regenerativa",

    nivel_evidencia="Depende del organo y de la tecnica"
)


# ============================================================
# PRUEBA DEL MODULO
# ============================================================

if __name__ == "__main__":

    medicina_regenerativa.mostrar_resumen()

    print("\nBASE DE CONOCIMIENTO:")

    medicina_regenerativa.mostrar_todo()


# ============================================================
# FIN DEL MODULO 2
# PHOTONIC 40x40
# ============================================================
