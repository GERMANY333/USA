#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# ============================================================
# PHOTONIC 40x40
# INTEGRACION DE LOS CINCO MODULOS DE MEDICINA
# ============================================================

from modulo_1_medicina_predictiva_personalizada import medicina_predictiva
from modulo_2_regeneracion_tejidos_organos import medicina_regenerativa
from modulo_3_envejecimiento_saludable import envejecimiento
from modulo_4_inteligencia_artificial_cientifica import ia_cientifica
from modulo_5_fotonica_biomedica import fotonica_biomedica


class CentralMedicaPhotonic40x40:

    def __init__(self):
        self.modulos = {
            "medicina_predictiva": medicina_predictiva,
            "medicina_regenerativa": medicina_regenerativa,
            "envejecimiento_saludable": envejecimiento,
            "inteligencia_artificial_cientifica": ia_cientifica,
            "fotonica_biomedica": fotonica_biomedica
        }

        print("Central medica Photonic 40x40 inicializada.")
        print("Cinco modulos registrados correctamente.")

    def listar_modulos(self):
        print("\n--- MODULOS ACTIVOS ---")

        for nombre in self.modulos:
            print("-", nombre)

    def consultar_modulo(self, nombre):
        modulo = self.modulos.get(nombre)

        if modulo is None:
            print("Modulo no encontrado.")
            return None

        return modulo.mostrar_todo()

    def consultar_todos(self):
        print("\n================================")
        print("CONSULTA GENERAL PHOTONIC 40x40")
        print("================================")

        for nombre, modulo in self.modulos.items():
            print("\nMODULO:", nombre)
            modulo.mostrar_resumen()

    def buscar_conocimiento(self, texto):
        resultados = []
        termino = (texto or "").strip().lower()

        if not termino:
            return resultados

        for nombre, modulo in self.modulos.items():
            if termino in modulo.areas:
                coincidencias = modulo.consultar_conocimientos(termino)
            else:
                todos = modulo.consultar_conocimientos()
                coincidencias = [
                    reg for reg in todos
                    if (
                        termino in reg.get("area", "").lower()
                        or termino in reg.get("tema", "").lower()
                        or termino in reg.get("descripcion", "").lower()
                        or termino in reg.get("categoria", "").lower()
                        or termino in reg.get("fuente", "").lower()
                        or termino in reg.get("nivel_evidencia", "").lower()
                    )
                ]

            if coincidencias:
                resultados.append({
                    "modulo": nombre,
                    "resultados": coincidencias
                })

        return resultados


# ============================================================
# CREAR LA CENTRAL MEDICA
# ============================================================

central_medica = CentralMedicaPhotonic40x40()


# ============================================================
# PRUEBA DE INTEGRACION
# ============================================================

if __name__ == "__main__":

    central_medica.listar_modulos()

    central_medica.consultar_todos()
