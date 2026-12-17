#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# ============================================================
# PHOTONIC 40x40
# INTEGRACION MEDICA CON GEMINI
# ============================================================

from modulo_1_medicina_predictiva_personalizada import medicina_predictiva
from modulo_2_regeneracion_tejidos_organos import medicina_regenerativa
from modulo_3_envejecimiento_saludable import envejecimiento
from modulo_4_inteligencia_artificial_cientifica import ia_cientifica
from modulo_5_fotonica_biomedica import fotonica_biomedica


class PhotonicMedicalCore:

    def __init__(self, motor_ia, modulos):

        self.motor_ia = motor_ia
        self.modulos = modulos

        self.nombre = "Photonic 40x40"
        self.version = "Medical Core 1.0"

        self.historial = []

        print("PHOTONIC 40x40: CENTRAL MEDICA INICIALIZADA")

    def listar_modulos(self):

        return list(self.modulos.keys())

    def consultar_modulo(self, nombre):

        modulo = self.modulos.get(nombre)

        if modulo is None:
            return "Modulo no encontrado"

        return modulo.mostrar_todo()

    def recopilar_conocimientos(self, consulta):

        resultados = {}
        texto = (consulta or "").strip().lower()
        tokens = [
            t.strip(".,;:?!¿¡()[]{}\"'")
            for t in texto.split()
            if len(t.strip(".,;:?!¿¡()[]{}\"'")) >= 3
        ]

        for nombre, modulo in self.modulos.items():
            if texto in modulo.areas:
                coincidencias = modulo.consultar_conocimientos(texto)
            else:
                todos = modulo.consultar_conocimientos()
                if not tokens:
                    coincidencias = todos
                else:
                    coincidencias = [
                        reg for reg in todos
                        if any(
                            tok in (
                                f"{reg.get('area', '')} {reg.get('tema', '')} "
                                f"{reg.get('descripcion', '')} {reg.get('categoria', '')} "
                                f"{reg.get('fuente', '')} {reg.get('nivel_evidencia', '')}"
                            ).lower()
                            for tok in tokens
                        )
                    ]

            if coincidencias:
                resultados[nombre] = coincidencias

        return resultados

    def preparar_contexto(self, consulta):

        conocimientos = self.recopilar_conocimientos(
            consulta
        )

        contexto = {
            "sistema": self.nombre,
            "consulta": consulta,
            "modulos_medicos": conocimientos
        }

        return contexto

    def registrar_interaccion(self, consulta, respuesta):

        self.historial.append({
            "consulta": consulta,
            "respuesta": respuesta
        })

    def consultar_gemini(self, consulta):

        if self.motor_ia is None:
            raise RuntimeError(
                "motor_gemini no esta conectado. Proporciona la instancia "
                "del modelo Gemini principal sin crear una nueva conexion."
            )

        contexto = self.preparar_contexto(consulta)

        instrucciones = f"""
        Eres el motor de inteligencia artificial
        de PHOTONIC 40x40.

        Analiza la siguiente consulta utilizando
        los cinco modulos medicos disponibles.

        Distingue siempre:
        - Evidencia cientifica.
        - Hipotesis.
        - Informacion no confirmada.

        No inventes resultados medicos.

        CONTEXTO:
        {contexto}

        CONSULTA:
        {consulta}
        """

        respuesta = self.motor_ia.generate_content(
            instrucciones
        )

        texto = respuesta.text

        self.registrar_interaccion(
            consulta,
            texto
        )

        return texto


# ============================================================
# REGISTRO DE LOS CINCO MODULOS
# ============================================================

modulos_medicos = {

    "medicina_predictiva": medicina_predictiva,

    "medicina_regenerativa": medicina_regenerativa,

    "envejecimiento_saludable": envejecimiento,

    "inteligencia_artificial_cientifica": ia_cientifica,

    "fotonica_biomedica": fotonica_biomedica

}


# ============================================================
# CONEXION CON EL MODELO GEMINI
# ============================================================

# IMPORTANTE:
# motor_gemini debe ser el objeto de Gemini
# que ya utiliza tu programa principal.
#
# No creamos otro modelo ni otra conexion.

motor_gemini = globals().get("motor_gemini", None)

photonic_medical = PhotonicMedicalCore(
    motor_ia=motor_gemini,
    modulos=modulos_medicos
)

if __name__ == "__main__":
    print("Modulos conectados:")
    print(photonic_medical.listar_modulos())
    ctx = photonic_medical.preparar_contexto("mitocondria biofotonica")
    print("Modulos con coincidencias para contexto:", list(ctx["modulos_medicos"].keys()))
