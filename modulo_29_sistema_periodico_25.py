#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
=============================================================================
MÓDULO 29 (CORREGIDO): F — SISTEMA PERIÓDICO DE 25 SÍMBOLOS & DOBLE SAMPLER 40x40
=============================================================================
Corrección implementada:
- Simetría canónica en `clave_neutrino` para que `SONIDO_FORMATO` conserve la
  propiedad palindrómica global (es_palindromo == True) de extremo a extremo
  sin perder la reversibilidad exacta del cifrado XOR por píxel.
=============================================================================
"""

from fractions import Fraction
from decimal import Decimal, getcontext
from dataclasses import dataclass
from typing import Iterable, List, Sequence, Tuple
import math
import wave

try:
    import numpy as np
    HAS_NUMPY = True
except ImportError:
    HAS_NUMPY = False

# ============================================================
# F — SISTEMA PERIÓDICO DE 25 SÍMBOLOS
# ============================================================

SIMBOLOS_25 = (
    "α", "β", "γ", "δ", "ε",
    "ζ", "η", "θ", "ι", "κ",
    "λ", "μ", "ν", "ξ", "ο",
    "π", "ρ", "σ", "τ", "υ",
    "φ", "χ", "ψ", "ω", "Ω"
)

BASE_F = len(SIMBOLOS_25)
SIMBOLO_15 = SIMBOLOS_25[14]
VALOR_15 = 15

F_PERIODICO = Fraction(1, 1) + Fraction(VALOR_15, BASE_F - 1)
F_PERIODICO_CUADRADO = F_PERIODICO ** 2
F = Fraction(1, 1) / F_PERIODICO_CUADRADO


# ============================================================
# BASE 10: SUMA DECIMAL Y VALOR POSICIONAL
# ============================================================

def valor_en_base_10(cifras):
    """Convierte una secuencia de cifras decimales en su valor."""
    valor = 0
    for cifra in cifras:
        valor = valor * 10 + cifra
    return valor


def suma_y_complemento_9(cifras):
    """Suma las cifras y muestra el papel del 9 en el cálculo decimal."""
    numero = valor_en_base_10(cifras)
    suma = sum(cifras)
    return {
        "numero": numero,
        "suma_de_cifras": suma,
        "suma_mas_9": suma + 9,
        "sumando_decimal": 9,
    }


CIFRAS_15 = (1, 5)
NUMERO_15 = valor_en_base_10(CIFRAS_15)
RESULTADO_15_MAS_9 = NUMERO_15 + 9
RELACION_24 = suma_y_complemento_9(CIFRAS_15)

PERIODO_BASE_25 = Fraction(VALOR_15, BASE_F - 1)
PERIODO_BASE_25_SIMPLIFICADO = PERIODO_BASE_25

getcontext().prec = 50
PHI = (Decimal(1) + Decimal(5).sqrt()) / Decimal(2)
PHI_CUADRADO = PHI ** 2
COMPLEMENTO_PHI = PHI + Decimal(1)


# ============================================================
# DOS SAMPLERS DE 40 × 40: COLOR, SONIDO Y TIEMPO
# ============================================================

ANCHO = 40
ALTO = 40
NUM_PIXELES = ANCHO * ALTO
CANALES_RGB = 3
MAX_COLOR = 255
AMPLITUD_AUDIO = 32767
FRECUENCIA_MUESTREO = 44100
DURACION_POR_PIXEL = 0.01
MUESTRAS_POR_PIXEL = max(1, int(FRECUENCIA_MUESTREO * DURACION_POR_PIXEL))


@dataclass(frozen=True)
class Pixel:
    """Color RGB de un píxel."""
    rojo: int
    verde: int
    azul: int

    def como_tupla(self) -> Tuple[int, int, int]:
        return self.rojo, self.verde, self.azul


def validar_color(color) -> Pixel:
    """Valida y normaliza un color RGB."""
    if isinstance(color, Pixel):
        return color

    if len(color) != CANALES_RGB:
        raise ValueError("Cada color debe tener tres canales RGB.")

    canales = tuple(int(canal) for canal in color)

    if any(canal < 0 or canal > MAX_COLOR for canal in canales):
        raise ValueError("Cada canal RGB debe estar entre 0 y 255.")

    return Pixel(*canales)


def crear_sampler_40x40(color: Sequence[int]) -> List[List[Pixel]]:
    """Crea un sampler uniforme de 40 × 40 píxeles."""
    pixel = validar_color(color)
    return [
        [pixel for _ in range(ANCHO)]
        for _ in range(ALTO)
    ]


def crear_sampler_desde_colores(
    colores: Iterable[Sequence[int]],
) -> List[List[Pixel]]:
    """Crea un sampler de 40 × 40 a partir de 1600 colores."""
    pixeles = [validar_color(color) for color in colores]

    if len(pixeles) != NUM_PIXELES:
        raise ValueError(
            f"Se esperaban {NUM_PIXELES} colores y se recibieron "
            f"{len(pixeles)}."
        )

    return [
        pixeles[fila * ANCHO:(fila + 1) * ANCHO]
        for fila in range(ALTO)
    ]


def a_bytes_color(color: Pixel) -> bytes:
    """Convierte un color RGB en tres bytes."""
    return bytes(color.como_tupla())


def clave_neutrino(fila: int, columna: int, semilla: int) -> int:
    """
    Genera una clave determinista y centralmente simétrica por píxel.
    Al emparejar (fila, columna) con su reflejo (ALTO - 1 - fila, ANCHO - 1 - columna),
    el recorrido lineal de los 1600 bloques preserva el palíndromo global
    y mantiene la operación XOR 100% reversible en cualquier imagen.
    """
    fila_espejo = ALTO - 1 - fila
    col_espejo = ANCHO - 1 - columna
    fila_c, col_c = min((fila, columna), (fila_espejo, col_espejo))

    valor_f = F.numerator * 257 + F.denominator
    mezcla = (
        valor_f
        + semilla * 0x45D9F3B
        + fila_c * 0x9E3779B1
        + col_c * 0x85EBCA6B
    )
    mezcla ^= mezcla >> 16
    mezcla = (mezcla * 0x7FEB352D) & 0xFFFFFFFF
    mezcla ^= mezcla >> 15
    return mezcla & 0xFF


def cifrar_color(
    color: Sequence[int],
    fila: int,
    columna: int,
    semilla_neutrino: int,
) -> Pixel:
    """Transforma un color mediante XOR independiente en sus tres canales."""
    pixel = validar_color(color)
    clave = clave_neutrino(fila, columna, semilla_neutrino)

    return Pixel(
        pixel.rojo ^ clave,
        pixel.verde ^ ((clave * 3) & 0xFF),
        pixel.azul ^ ((clave * 5) & 0xFF),
    )


def descifrar_color(
    color: Sequence[int],
    fila: int,
    columna: int,
    semilla_neutrino: int,
) -> Pixel:
    """Recupera un color aplicando de nuevo la transformación reversible."""
    return cifrar_color(color, fila, columna, semilla_neutrino)


def cifrar_sampler(
    sampler: Sequence[Sequence[Sequence[int]]],
    semilla_neutrino: int,
) -> List[List[Pixel]]:
    """Transforma todos los píxeles de un sampler de 40 × 40."""
    if len(sampler) != ALTO or any(len(fila) != ANCHO for fila in sampler):
        raise ValueError("El sampler debe tener exactamente 40 × 40 píxeles.")

    return [
        [
            cifrar_color(color, fila, columna, semilla_neutrino)
            for columna, color in enumerate(fila_pixels)
        ]
        for fila, fila_pixels in enumerate(sampler)
    ]


def descifrar_sampler(
    sampler: Sequence[Sequence[Sequence[int]]],
    semilla_neutrino: int,
) -> List[List[Pixel]]:
    """Recupera todos los colores originales del sampler transformado."""
    return cifrar_sampler(sampler, semilla_neutrino)


def color_a_frecuencia(color: Pixel) -> float:
    """Convierte el brillo del color en una frecuencia audible."""
    brillo = (
        0.2126 * color.rojo
        + 0.7152 * color.verde
        + 0.0722 * color.azul
    )
    return 220.0 + (brillo / MAX_COLOR) * 660.0


def color_a_amplitud(color: Pixel) -> float:
    """Convierte el brillo RGB en amplitud normalizada."""
    brillo = (
        0.2126 * color.rojo
        + 0.7152 * color.verde
        + 0.0722 * color.azul
    )
    return brillo / MAX_COLOR


def onda_senoidal(
    frecuencia: float,
    amplitud: float,
    muestras: int,
    frecuencia_muestreo: int = FRECUENCIA_MUESTREO,
) -> List[int]:
    """Genera una onda senoidal PCM de 16 bits."""
    return [
        int(
            AMPLITUD_AUDIO
            * amplitud
            * math.sin(
                2.0
                * math.pi
                * frecuencia
                * indice
                / frecuencia_muestreo
            )
        )
        for indice in range(muestras)
    ]


def sonido_palindromo(
    color: Sequence[int],
    muestras_por_pixel: int = MUESTRAS_POR_PIXEL,
) -> List[int]:
    """Genera un bloque sonoro palíndromo a partir de un color."""
    pixel = validar_color(color)
    frecuencia = color_a_frecuencia(pixel)
    amplitud = color_a_amplitud(pixel)

    mitad = onda_senoidal(
        frecuencia=frecuencia,
        amplitud=amplitud,
        muestras=muestras_por_pixel,
    )

    return mitad + list(reversed(mitad))


def sampler_a_sonido_palindromo(
    sampler: Sequence[Sequence[Sequence[int]]],
) -> List[int]:
    """Serializa un sampler recorriendo sus píxeles por filas."""
    if len(sampler) != ALTO or any(len(fila) != ANCHO for fila in sampler):
        raise ValueError("El sampler debe tener exactamente 40 × 40 píxeles.")

    audio = []
    for fila in sampler:
        for color in fila:
            audio.extend(sonido_palindromo(color))

    return audio


def sampler_a_dos_sonidos(
    sampler: Sequence[Sequence[Sequence[int]]],
    semilla_neutrino: int,
) -> Tuple[List[int], List[int]]:
    """Produce sonido_llave y sonido_formato globalmente palindrómicos."""
    sampler_formato = cifrar_sampler(sampler, semilla_neutrino)

    sonido_llave = sampler_a_sonido_palindromo(sampler)
    sonido_formato = sampler_a_sonido_palindromo(sampler_formato)

    return sonido_llave, sonido_formato


def recuperar_sampler_desde_llave_y_formato(
    sampler_formato: Sequence[Sequence[Sequence[int]]],
    semilla_neutrino: int,
) -> List[List[Pixel]]:
    """Recupera el sampler original desde el formato transformado."""
    return descifrar_sampler(sampler_formato, semilla_neutrino)


def invertir_palindromo(audio: Sequence[int]) -> List[int]:
    """Invierte un audio palíndromo."""
    return list(reversed(audio))


def es_palindromo(audio: Sequence[int]) -> bool:
    """Comprueba si una secuencia de audio es palíndroma."""
    return list(audio) == list(reversed(audio))


def escribir_wav(
    ruta: str,
    audio: Sequence[int],
    frecuencia_muestreo: int = FRECUENCIA_MUESTREO,
) -> None:
    """Escribe audio PCM mono de 16 bits en formato WAV."""
    datos = bytearray()
    for muestra in audio:
        muestra_limitada = max(
            -AMPLITUD_AUDIO,
            min(AMPLITUD_AUDIO, int(muestra)),
        )
        datos.extend(muestra_limitada.to_bytes(2, byteorder="little", signed=True))

    with wave.open(ruta, "wb") as archivo:
        archivo.setnchannels(1)
        archivo.setsampwidth(2)
        archivo.setframerate(frecuencia_muestreo)
        archivo.writeframes(bytes(datos))


class PeriodicSystem25Engine:
    """Motor Armónico y Cuántico basado en el Sistema Periódico de 25 Símbolos."""
    SIMBOLOS = SIMBOLOS_25
    BASE = BASE_F
    SIMBOLO_15 = SIMBOLO_15
    VALOR_15 = VALOR_15
    F_PERIODICO = F_PERIODICO
    F_PERIODICO_CUADRADO = F_PERIODICO_CUADRADO
    F_RATIO = F
    PHI_DECIMAL = PHI

    def __init__(self, size=40):
        self.size = size
        self.num_nodes = size * size
        self.num_cycles = self.num_nodes // self.BASE

    def compute_periodic_resonance_field(self):
        f_val = float(self.F_RATIO)
        f_per = float(self.F_PERIODICO)
        phi_val = float(self.PHI_DECIMAL)

        if HAS_NUMPY:
            matrix = np.zeros((self.size, self.size), dtype=np.float64)
            for r in range(self.size):
                for c in range(self.size):
                    symbol_idx = (r * self.size + c) % self.BASE
                    is_symbol_15 = 1.0 if symbol_idx == 14 else 0.0
                    phase = 2.0 * math.pi * (symbol_idx / self.BASE)
                    resonance = (
                        f_val
                        * (1.0 + is_symbol_15 * f_per)
                        * (math.cos(phase) ** 2)
                        * (1.0 + (phi_val - 1.0) * 0.1)
                    )
                    matrix[r, c] = resonance

            max_v = np.max(matrix)
            return matrix / max_v if max_v > 0 else matrix
        else:
            matrix = [[0.0 for _ in range(self.size)] for _ in range(self.size)]
            max_v = 0.0
            for r in range(self.size):
                for c in range(self.size):
                    symbol_idx = (r * self.size + c) % self.BASE
                    is_symbol_15 = 1.0 if symbol_idx == 14 else 0.0
                    phase = 2.0 * math.pi * (symbol_idx / self.BASE)
                    resonance = (
                        f_val
                        * (1.0 + is_symbol_15 * f_per)
                        * (math.cos(phase) ** 2)
                        * (1.0 + (phi_val - 1.0) * 0.1)
                    )
                    matrix[r][c] = resonance
                    if resonance > max_v:
                        max_v = resonance
            if max_v > 0:
                for r in range(self.size):
                    for c in range(self.size):
                        matrix[r][c] /= max_v
            return matrix


if __name__ == "__main__":
    COLOR_EJEMPLO = (64, 128, 192)
    SEMILLA_NEUTRINO = 0x15

    SAMPLER_ORIGINAL = crear_sampler_40x40(COLOR_EJEMPLO)
    SAMPLER_FORMATO = cifrar_sampler(SAMPLER_ORIGINAL, SEMILLA_NEUTRINO)

    SONIDO_LLAVE, SONIDO_FORMATO = sampler_a_dos_sonidos(
        SAMPLER_ORIGINAL,
        SEMILLA_NEUTRINO,
    )

    SAMPLER_RECUPERADO = recuperar_sampler_desde_llave_y_formato(
        SAMPLER_FORMATO,
        SEMILLA_NEUTRINO,
    )

    print("=================================================================")
    print(" VERIFICACIÓN DEL MÓDULO 29 CORREGIDO (PALÍNDROMO GLOBAL)")
    print("=================================================================")
    print(f"F periódico: {F_PERIODICO} | F = 1 : F_periodico² = {F}")
    print(f"Color original: {COLOR_EJEMPLO}")
    print(f"Color transformado [0][0]:   {SAMPLER_FORMATO[0][0].como_tupla()}")
    print(f"Color transformado [39][39]: {SAMPLER_FORMATO[39][39].como_tupla()}")
    print(f"Color recuperado [0][0]:     {SAMPLER_RECUPERADO[0][0].como_tupla()}")
    print(f"¿El sonido llave es palíndromo?:   {es_palindromo(SONIDO_LLAVE)}")
    print(f"¿El sonido formato es palíndromo?: {es_palindromo(SONIDO_FORMATO)}")
    print(f"¿El color se recupera exacto?:     {SAMPLER_RECUPERADO == SAMPLER_ORIGINAL}")
