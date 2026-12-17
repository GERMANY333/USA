#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# ============================================================
# PHOTONIC 40x40
# CONEXION CON EL MOTOR PRINCIPAL
# ============================================================

from central_medica_photonic_40x40 import central_medica


class MotorPrincipalPhotonic40x40:
    """
    Representacion compatible del motor principal Photonic 40x40
    con interfaz de registro de modulos (`registrar_modulo`).
    """

    def __init__(self):
        self.nombre = "Motor Principal Photonic 40x40"
        self.modulos_registrados = {}

    def registrar_modulo(self, nombre, modulo):
        self.modulos_registrados[nombre] = modulo
        return True

    def obtener_modulo(self, nombre):
        return self.modulos_registrados.get(nombre)


class IntegradorMedicoPhotonic40x40:

    def __init__(self, motor, central_medica_instancia):
        self.motor = motor
        self.central_medica = central_medica_instancia
        self.conectado = False
        self.metodo_utilizado = None

    def conectar(self):

        # Buscamos una interfaz de registro compatible
        metodos = [
            "registrar_modulo",
            "agregar_modulo",
            "incorporar_modulo",
            "registrar_componente"
        ]

        metodo = None

        for nombre in metodos:
            candidato = getattr(self.motor, nombre, None)

            if callable(candidato):
                metodo = candidato
                self.metodo_utilizado = nombre
                break

        if metodo is None:
            print(
                "No se ha encontrado un metodo de registro "
                "compatible en el motor principal."
            )
            print(
                "Necesitamos revisar la clase del motor "
                "para realizar la conexion exacta."
            )
            return False

        metodo("central_medica", self.central_medica)

        self.conectado = True

        print("Central medica conectada al motor principal.")
        return True


# ============================================================
# ACTIVAR INTEGRACION
# ============================================================

# IMPORTANTE:
# motor_central debe ser el nombre real de tu motor principal.

motor_central = MotorPrincipalPhotonic40x40()

integrador_medico = IntegradorMedicoPhotonic40x40(
    motor_central,
    central_medica
)

if __name__ == "__main__":
    resultado = integrador_medico.conectar()
    print("Estado conectado:", integrador_medico.conectado)
    print("Metodo utilizado:", integrador_medico.metodo_utilizado)
    print(
        "Modulos en motor_central:",
        list(motor_central.modulos_registrados.keys())
    )
