#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# ============================================================
# PHOTONIC 40x40
# MODULO 3: ENVEJECIMIENTO SALUDABLE
# BIOLOGIA MITOCONDRIAL Y LONGEVIDAD
# VERSION 1.0
# ============================================================

from datetime import datetime
from uuid import uuid4


class EnvejecimientoSaludable:

    def __init__(self):

        self.nombre = "Envejecimiento saludable"
        self.version = "1.0"

        # Areas de investigacion
        self.areas = [
            "funcion_mitocondrial",
            "estres_oxidativo",
            "reparacion_celular",
            "mitofagia",
            "metabolismo",
            "senescencia_celular",
            "biomarcadores_envejecimiento"
        ]

        # Clasificacion cientifica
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
# INICIALIZACION DEL MODULO
# ============================================================

envejecimiento = EnvejecimientoSaludable()


# ============================================================
# CONOCIMIENTOS INICIALES
# ============================================================

envejecimiento.agregar_conocimiento(

    area="funcion_mitocondrial",

    tema="Produccion de energia celular",

    descripcion=(
        "Estudio de las mitocondrias y su funcion "
        "en la produccion de ATP mediante "
        "la respiracion celular."
    ),

    categoria="conocimiento_demostrado",

    fuente="Biologia celular y bioenergetica",

    nivel_evidencia="Mecanismo biologico establecido"
)


envejecimiento.agregar_conocimiento(

    area="estres_oxidativo",

    tema="Especies reactivas de oxigeno",

    descripcion=(
        "Estudio del papel de las especies reactivas "
        "de oxigeno en el daño celular y en "
        "la señalizacion biologica."
    ),

    categoria="conocimiento_demostrado",

    fuente="Biologia molecular",

    nivel_evidencia="Mecanismos establecidos; efectos dependientes del contexto"
)


envejecimiento.agregar_conocimiento(

    area="reparacion_celular",

    tema="Mecanismos de reparacion celular",

    descripcion=(
        "Investigacion de los mecanismos que permiten "
        "detectar y reparar daños en el ADN, "
        "las proteinas y otras estructuras celulares."
    ),

    categoria="conocimiento_demostrado",

    fuente="Biologia molecular y genetica",

    nivel_evidencia="Mecanismos biologicos establecidos"
)


envejecimiento.agregar_conocimiento(

    area="mitofagia",

    tema="Control de calidad mitocondrial",

    descripcion=(
        "Estudio de la mitofagia, proceso mediante "
        "el cual las celulas eliminan mitocondrias "
        "dañadas o que funcionan incorrectamente."
    ),

    categoria="conocimiento_demostrado",

    fuente="Investigacion mitocondrial",

    nivel_evidencia="Proceso biologico establecido"
)


envejecimiento.agregar_conocimiento(

    area="metabolismo",

    tema="Metabolismo y longevidad",

    descripcion=(
        "Estudio de la relacion entre metabolismo, "
        "nutricion, actividad fisica y envejecimiento."
    ),

    categoria="investigacion",

    fuente="Metabolismo y biologia del envejecimiento",

    nivel_evidencia="Evidencia variable segun la intervencion"
)


envejecimiento.agregar_conocimiento(

    area="senescencia_celular",

    tema="Senescencia celular",

    descripcion=(
        "Estudio de las celulas que dejan de dividirse "
        "y de los cambios que producen en los tejidos "
        "durante el envejecimiento."
    ),

    categoria="conocimiento_demostrado",

    fuente="Biologia del envejecimiento",

    nivel_evidencia="Mecanismo biologico establecido"
)


envejecimiento.agregar_conocimiento(

    area="biomarcadores_envejecimiento",

    tema="Biomarcadores de envejecimiento biologico",

    descripcion=(
        "Investigacion de indicadores que permiten "
        "estudiar cambios biologicos asociados "
        "al envejecimiento."
    ),

    categoria="investigacion",

    fuente="Gerontologia y biologia computacional",

    nivel_evidencia="Validacion variable segun biomarcador"
)


# ============================================================
# PRUEBA DEL MODULO
# ============================================================

if __name__ == "__main__":

    envejecimiento.mostrar_resumen()

    print("\nBASE DE CONOCIMIENTO:")

    envejecimiento.mostrar_todo()


# ============================================================
# FIN DEL MODULO 3
# PHOTONIC 40x40
# ============================================================
