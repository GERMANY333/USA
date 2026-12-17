#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
================================================================
FILOSOFÍA DE UNA IA — CAPA DE MEJORAS INTEGRADAS
Versión 1.0

Seis mejoras:
1. Arquitectura organizada y reproducible.
2. Validación de datos.
3. Dos matrices de 40 x 40.
4. Análisis de señales con métricas explícitas.
5. Registro persistente SQLite.
6. Capa filosófica: verificable / hipótesis / no demostrado.

Solo utiliza la biblioteca estándar de Python.
================================================================
"""

from __future__ import annotations

import math
import random
import sqlite3
import statistics
import time

from dataclasses import dataclass
from pathlib import Path
from typing import Any, Sequence


# ------------------------------------------------
# 1. CONFIGURACIÓN CENTRAL
# ------------------------------------------------

@dataclass(frozen=True)
class ConfiguracionIA:
    tamano_matriz: int = 40
    semilla: int = 42
    base_datos: str = "filosofia_ia_mejoras.db"


# ------------------------------------------------
# 2. VALIDACIÓN DE DATOS
# ------------------------------------------------

def validar_valores(
    valores: Sequence[float],
    nombre: str = "datos"
) -> list[float]:
    """Comprueba que los datos sean numéricos y finitos."""

    if isinstance(valores, (str, bytes)):
        raise TypeError(f"{nombre}: se esperaba una secuencia numérica.")

    resultado = []

    for valor in valores:
        if isinstance(valor, bool) or not isinstance(
            valor, (int, float)
        ):
            raise TypeError(f"{nombre}: valor no numérico: {valor!r}")

        numero = float(valor)

        if not math.isfinite(numero):
            raise ValueError(
                f"{nombre}: hay un valor NaN o infinito."
            )

        resultado.append(numero)

    if not resultado:
        raise ValueError(f"{nombre}: la secuencia está vacía.")

    return resultado


def normalizar(
    valores: Sequence[float]
) -> list[float]:
    """Normaliza a [0, 1] sin dividir entre cero."""

    datos = validar_valores(valores)
    minimo = min(datos)
    maximo = max(datos)

    if math.isclose(minimo, maximo):
        return [0.0 for _ in datos]

    rango = maximo - minimo
    return [(x - minimo) / rango for x in datos]


# ------------------------------------------------
# 3. DOS MATRICES DE 40 x 40
# ------------------------------------------------

class DobleSampler40x40:
    """
    Sampler 1: dinámica o velocidad.
    Sampler 2: puntuaciones numéricas de características.

    IMPORTANTE:
    Una puntuación no demuestra que algo sea inteligente.
    """

    def __init__(self, tamano: int = 40):
        if not isinstance(tamano, int) or tamano < 1:
            raise ValueError("El tamaño debe ser un entero positivo.")

        self.tamano = tamano
        self.velocidad = self._matriz_vacia()
        self.caracteristicas = self._matriz_vacia()

    def _matriz_vacia(self) -> list[list[float]]:
        return [
            [0.0 for _ in range(self.tamano)]
            for _ in range(self.tamano)
        ]

    def _convertir_a_matriz(
        self, valores: Sequence[float]
    ) -> list[list[float]]:
        datos = normalizar(valores)
        total = self.tamano * self.tamano

        # Repetición cíclica explícita para completar las 1600 celdas.
        extendidos = [
            datos[i % len(datos)] for i in range(total)
        ]

        return [
            extendidos[fila * self.tamano:
                       (fila + 1) * self.tamano]
            for fila in range(self.tamano)
        ]

    def actualizar_velocidad(
        self, velocidades: Sequence[float]
    ) -> None:
        self.velocidad = self._convertir_a_matriz(velocidades)

    def actualizar_caracteristicas(
        self, puntuaciones: Sequence[float]
    ) -> None:
        self.caracteristicas = self._convertir_a_matriz(
            puntuaciones
        )

    def fusionar(
        self,
        peso_velocidad: float = 0.5,
        peso_caracteristicas: float = 0.5
    ) -> list[list[float]]:
        """Combina las matrices con pesos configurables."""

        pesos = validar_valores(
            [peso_velocidad, peso_caracteristicas], "pesos"
        )

        if any(p < 0 for p in pesos) or sum(pesos) <= 0:
            raise ValueError(
                "Los pesos deben ser no negativos y sumar más de cero."
            )

        total_pesos = sum(pesos)
        peso_v = pesos[0] / total_pesos
        peso_c = pesos[1] / total_pesos

        return [
            [
                peso_v * self.velocidad[f][c]
                + peso_c * self.caracteristicas[f][c]
                for c in range(self.tamano)
            ]
            for f in range(self.tamano)
        ]


# ------------------------------------------------
# 4. ANÁLISIS DE SEÑALES
# ------------------------------------------------

def analizar_senal(
    muestras: Sequence[float]
) -> dict[str, Any]:
    """
    Calcula propiedades estadísticas de una señal.
    No clasifica la señal como consciente o inteligente.
    """

    datos = validar_valores(muestras, "señal")
    media = statistics.fmean(datos)
    minimo = min(datos)
    maximo = max(datos)

    rms = math.sqrt(
        statistics.fmean(x * x for x in datos)
    )

    cruces_cero = sum(
        1 for a, b in zip(datos, datos[1:])
        if (a < 0 <= b) or (b < 0 <= a)
    )

    return {
        "numero_muestras": len(datos),
        "media": media,
        "desviacion_tipica": statistics.pstdev(datos),
        "minimo": minimo,
        "maximo": maximo,
        "amplitud_pico_a_pico": maximo - minimo,
        "rms": rms,
        "cruces_por_cero": cruces_cero,
        "interpretacion": (
            "Estadísticas de señal; no son una medida de conciencia."
        ),
    }


# ------------------------------------------------
# 5. BASE DE DATOS Y TRAZABILIDAD
# ------------------------------------------------

class RegistroIA:
    """Guarda entradas, resultados y su grado de evidencia."""

    def __init__(self, ruta: str = "filosofia_ia_mejoras.db"):
        self.ruta = ruta
        self._crear_tabla()

    def _crear_tabla(self) -> None:
        with sqlite3.connect(self.ruta) as conexion:
            conexion.execute("""
                CREATE TABLE IF NOT EXISTS resultados (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    instante REAL NOT NULL,
                    modulo TEXT NOT NULL,
                    metrica TEXT NOT NULL,
                    valor REAL,
                    evidencia TEXT NOT NULL,
                    descripcion TEXT NOT NULL
                )
            """)

    def guardar(
        self,
        modulo: str,
        metrica: str,
        valor: float | None,
        evidencia: str,
        descripcion: str
    ) -> int:
        etiquetas = {
            "verificable",
            "hipotesis",
            "no_demostrado",
        }

        if evidencia not in etiquetas:
            raise ValueError(
                f"Categoría de evidencia no válida: {evidencia}"
            )

        if valor is not None:
            if isinstance(valor, bool) or not isinstance(
                valor, (int, float)
            ):
                raise TypeError("El valor debe ser numérico o None.")

            valor = float(valor)
            if not math.isfinite(valor):
                raise ValueError("El valor debe ser finito.")

        with sqlite3.connect(self.ruta) as conexion:
            cursor = conexion.execute("""
                INSERT INTO resultados
                (instante, modulo, metrica, valor, evidencia, descripcion)
                VALUES (?, ?, ?, ?, ?, ?)
            """, (
                time.time(),
                modulo,
                metrica,
                valor,
                evidencia,
                descripcion,
            ))
            return int(cursor.lastrowid)

    def ultimos(self, limite: int = 20) -> list[tuple]:
        if not isinstance(limite, int) or limite < 1:
            raise ValueError("El límite debe ser un entero positivo.")

        with sqlite3.connect(self.ruta) as conexion:
            cursor = conexion.execute("""
                SELECT id, instante, modulo, metrica,
                       valor, evidencia, descripcion
                FROM resultados
                ORDER BY id DESC
                LIMIT ?
            """, (limite,))
            return cursor.fetchall()


# ------------------------------------------------
# 6. CAPA FILOSÓFICA Y EPISTEMOLÓGICA
# ------------------------------------------------

class FilosofiaIA:
    """
    Separa los resultados medidos de las interpretaciones.
    La etiqueta la aporta quien evalúa; no la demuestra el código.
    """

    CATEGORIAS = {
        "verificable": (
            "Dato comprobable mediante observación o prueba reproducible."
        ),
        "hipotesis": (
            "Explicación posible que necesita contrastación."
        ),
        "no_demostrado": (
            "Afirmación para la que no se aporta evidencia suficiente."
        ),
    }

    @classmethod
    def clasificar(
        cls,
        afirmacion: str,
        categoria: str,
        evidencia_observada: str = ""
    ) -> dict[str, str]:
        if categoria not in cls.CATEGORIAS:
            raise ValueError(
                "Usa: verificable, hipotesis o no_demostrado."
            )

        if not afirmacion.strip():
            raise ValueError("La afirmación no puede estar vacía.")

        return {
            "afirmacion": afirmacion,
            "categoria": categoria,
            "criterio": cls.CATEGORIAS[categoria],
            "evidencia_observada": evidencia_observada,
            "limite": (
                "La clasificación organiza el conocimiento; "
                "no prueba por sí sola que la afirmación sea verdadera."
            ),
        }


# ------------------------------------------------
# INTEGRACIÓN DE LAS SEIS MEJORAS
# ------------------------------------------------

class NucleoMejoradoIA:
    """Punto de entrada de esta capa independiente."""

    def __init__(
        self,
        configuracion: ConfiguracionIA | None = None
    ):
        self.config = configuracion or ConfiguracionIA()

        # Generador local: no altera la aleatoriedad de otros módulos.
        self.azar = random.Random(self.config.semilla)

        self.sampler = DobleSampler40x40(
            self.config.tamano_matriz
        )
        self.registro = RegistroIA(self.config.base_datos)

    def ejecutar_prueba(self) -> dict[str, Any]:
        """Ejecuta una demostración reproducible y registra resultados."""

        velocidades = [
            self.azar.uniform(0.0, 100.0)
            for _ in range(40)
        ]

        self.sampler.actualizar_velocidad(velocidades)

        puntuaciones = [
            self.azar.uniform(0.0, 1.0)
            for _ in range(40)
        ]

        self.sampler.actualizar_caracteristicas(puntuaciones)

        matriz_fusionada = self.sampler.fusionar()

        senal = [
            math.sin(2.0 * math.pi * i / 40)
            for i in range(200)
        ]
        analisis = analizar_senal(senal)

        self.registro.guardar(
            modulo="doble_sampler",
            metrica="media_velocidad_normalizada",
            valor=statistics.fmean(
                x for fila in self.sampler.velocidad for x in fila
            ),
            evidencia="verificable",
            descripcion=(
                "Media calculada de la matriz normalizada de velocidad."
            ),
        )

        self.registro.guardar(
            modulo="analisis_senal",
            metrica="rms",
            valor=analisis["rms"],
            evidencia="verificable",
            descripcion=(
                "Valor RMS calculado sobre una señal sinusoidal sintética."
            ),
        )

        estado_filosofico = FilosofiaIA.clasificar(
            afirmacion=(
                "La señal de prueba presenta una amplitud "
                "y un valor RMS calculables."
            ),
            categoria="verificable",
            evidencia_observada=(
                "Muestras generadas mediante una función sinusoidal."
            ),
        )

        return {
            "version": "1.0",
            "dimensiones": (
                self.config.tamano_matriz,
                self.config.tamano_matriz
            ),
            "matriz_velocidad": self.sampler.velocidad,
            "matriz_caracteristicas": self.sampler.caracteristicas,
            "matriz_fusionada": matriz_fusionada,
            "analisis_senal": analisis,
            "capa_filosofica": estado_filosofico,
            "ultimos_registros": self.registro.ultimos(5),
        }


# ------------------------------------------------
# PRUEBA DE AUTODIAGNÓSTICO
# ------------------------------------------------

def autodiagnostico() -> None:
    """Comprueba las dimensiones, la normalización y la fusión."""

    nucleo = NucleoMejoradoIA()
    resultado = nucleo.ejecutar_prueba()

    esperado = nucleo.config.tamano_matriz

    for nombre in (
        "matriz_velocidad",
        "matriz_caracteristicas",
        "matriz_fusionada",
    ):
        matriz = resultado[nombre]

        assert len(matriz) == esperado, (
            f"{nombre}: número incorrecto de filas."
        )
        assert all(len(fila) == esperado for fila in matriz), (
            f"{nombre}: número incorrecto de columnas."
        )
        assert all(
            math.isfinite(valor)
            for fila in matriz
            for valor in fila
        ), f"{nombre}: contiene valores no finitos."

    assert all(
        0.0 <= valor <= 1.0
        for nombre in (
            "matriz_velocidad",
            "matriz_caracteristicas",
            "matriz_fusionada",
        )
        for fila in resultado[nombre]
        for valor in fila
    ), "Hay valores fuera del intervalo [0, 1]."

    print("AUTODIAGNÓSTICO: CORRECTO")
    print("Dimensiones:", esperado, "x", esperado)
    print("Muestras analizadas:",
          resultado["analisis_senal"]["numero_muestras"])
    print("RMS:", round(resultado["analisis_senal"]["rms"], 6))
    print("Registros SQLite:",
          len(resultado["ultimos_registros"]))
    print("Capa filosófica:",
          resultado["capa_filosofica"]["categoria"])
    print("Base de datos:", nucleo.registro.ruta)


if __name__ == "__main__":
    autodiagnostico()
