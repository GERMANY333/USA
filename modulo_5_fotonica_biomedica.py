#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# ============================================================
# PHOTONIC 40x40
# MODULO 5: FOTONICA BIOMEDICA
# VERSION 1.0
# ============================================================

from datetime import datetime
from uuid import uuid4


class FotonicaBiomedica:

    def __init__(self):

        self.nombre = "Fotonica biomedica"
        self.version = "1.0"

        # Areas principales de investigacion
        self.areas = [
            "biofotonica",
            "microscopia_optica",
            "laseres_medicos",
            "sensores_opticos",
            "diagnostico_optico",
            "espectroscopia_biomedica",
            "interaccion_luz_tejidos"
        ]

        # Clasificacion cientifica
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

fotonica_biomedica = FotonicaBiomedica()


# ============================================================
# CONOCIMIENTOS INICIALES
# ============================================================

fotonica_biomedica.agregar_conocimiento(

    area="biofotonica",

    tema="Biofotonica",

    descripcion=(
        "Estudio de la interaccion entre la luz "
        "y los sistemas biologicos para investigar "
        "procesos celulares y biologicos."
    ),

    categoria="conocimiento_demostrado",

    fuente="Biofotonica",

    nivel_evidencia="Campo cientifico establecido"
)


fotonica_biomedica.agregar_conocimiento(

    area="microscopia_optica",

    tema="Microscopia optica avanzada",

    descripcion=(
        "Uso de tecnicas opticas para observar "
        "celulas, tejidos y estructuras biologicas "
        "con diferentes niveles de resolucion."
    ),

    categoria="conocimiento_demostrado",

    fuente="Microscopia biologica",

    nivel_evidencia="Tecnologias establecidas"
)


fotonica_biomedica.agregar_conocimiento(

    area="laseres_medicos",

    tema="Aplicaciones medicas del laser",

    descripcion=(
        "Investigacion del uso de radiacion laser "
        "en diagnostico, cirugia y tratamientos "
        "medicos especializados."
    ),

    categoria="conocimiento_demostrado",

    fuente="Fotomedicina",

    nivel_evidencia="Aplicaciones clinicas establecidas segun tecnica"
)


fotonica_biomedica.agregar_conocimiento(

    area="sensores_opticos",

    tema="Sensores opticos y biosensores",

    descripcion=(
        "Desarrollo de sensores que utilizan "
        "propiedades de la luz para detectar "
        "sustancias y cambios biologicos."
    ),

    categoria="investigacion",

    fuente="Ingenieria fotonica y biomedica",

    nivel_evidencia="Aplicaciones experimentales y comerciales"
)


fotonica_biomedica.agregar_conocimiento(

    area="diagnostico_optico",

    tema="Diagnostico mediante luz",

    descripcion=(
        "Investigacion de metodos de diagnostico "
        "basados en la interaccion de la luz "
        "con tejidos y estructuras biologicas."
    ),

    categoria="investigacion",

    fuente="Diagnostico optico",

    nivel_evidencia="Variable segun tecnologia"
)


fotonica_biomedica.agregar_conocimiento(

    area="espectroscopia_biomedica",

    tema="Espectroscopia biologica",

    descripcion=(
        "Analisis de la absorcion, reflexion "
        "y dispersion de la luz para estudiar "
        "la composicion de muestras biologicas."
    ),

    categoria="conocimiento_demostrado",

    fuente="Espectroscopia y biofotonica",

    nivel_evidencia="Tecnicas establecidas; aplicaciones variables"
)


fotonica_biomedica.agregar_conocimiento(

    area="interaccion_luz_tejidos",

    tema="Interaccion entre luz y tejidos",

    descripcion=(
        "Estudio de la absorcion, dispersion, "
        "penetracion y efectos de diferentes "
        "longitudes de onda en tejidos biologicos."
    ),

    categoria="conocimiento_demostrado",

    fuente="Optica biologica",

    nivel_evidencia="Fundamentos fisicos establecidos"
)


# ============================================================
# PRUEBA DEL MODULO
# ============================================================

if __name__ == "__main__":

    fotonica_biomedica.mostrar_resumen()

    print("\nBASE DE CONOCIMIENTO:")

    fotonica_biomedica.mostrar_todo()


# ============================================================
# FIN DEL MODULO 5
# PHOTONIC 40x40
# ============================================================
