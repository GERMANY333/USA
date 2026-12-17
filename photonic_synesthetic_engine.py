#!/usr/bin/env python3
# -*- coding: utf-8 -*-

"""
MÓDULO 55 — MOTOR DE SINTONIZACIÓN SINESTÉSICA

Photonic SDR Studio & 26D Multiverse

- Campo cromático vectorial bidireccional 40x40.
- Interferencia RGB sintética.
- Voz masculina: 120 Hz.
- Voz femenina: 240 Hz.
- Portadora armónica: 528 Hz.
- Exportación WAV mono de 16 bits.
"""

import os
import wave
import numpy as np


class PhotonicSynestheticEngine:

    def __init__(
        self,
        grid_size=40,
        base_freq=528.0,
        male_base_freq=120.0,
        female_base_freq=240.0
    ):

        if not isinstance(grid_size, int) or grid_size < 2:
            raise ValueError("grid_size debe ser un entero >= 2.")

        frecuencias = [
            base_freq,
            male_base_freq,
            female_base_freq
        ]

        if not all(
            np.isfinite(f) and f > 0
            for f in frecuencias
        ):
            raise ValueError(
                "Las frecuencias deben ser positivas y finitas."
            )

        self.grid_size = grid_size
        self.base_freq = float(base_freq)

        self.male_base_freq = float(male_base_freq)
        self.female_base_freq = float(female_base_freq)

    def generate_bidirectional_color_field(self, t):

        """
        Genera una matriz RGB de 40x40x3.

        Fase positiva: avance.
        Fase negativa: retroceso.
        """

        if not np.isfinite(t):
            raise ValueError("El tiempo debe ser finito.")

        x = np.linspace(
            0,
            2 * np.pi,
            self.grid_size
        )

        y = np.linspace(
            0,
            2 * np.pi,
            self.grid_size
        )

        X, Y = np.meshgrid(x, y)

        velocidad_fase = self.base_freq * 0.005

        color_forward = np.sin(
            X + t * velocidad_fase
        )

        color_backward = np.cos(
            Y - t * velocidad_fase
        )

        r = np.abs(color_forward)

        g = np.abs(color_backward)

        b = np.sin(
            (color_forward + color_backward) * 0.5
        )

        color_field = np.stack(
            [r, g, b],
            axis=-1
        )

        return color_field.astype(np.float32)

    def synthesize_alternating_voices(
        self,
        duration_sec=1.0,
        sample_rate=44100
    ):

        """
        Genera dos segmentos de audio:

        Primer segmento:
        Voz masculina de 120 Hz.

        Segundo segmento:
        Voz femenina de 240 Hz.

        Ambos modulados por la portadora de 528 Hz.
        """

        if not np.isfinite(duration_sec) or duration_sec <= 0:
            raise ValueError("La duración debe ser positiva.")

        if not isinstance(sample_rate, int) or sample_rate <= 0:
            raise ValueError("Sample rate inválido.")

        num_samples = int(sample_rate * duration_sec)

        if num_samples < 2:
            raise ValueError(
                "La duración no permite generar suficientes muestras."
            )

        t = np.arange(
            num_samples,
            dtype=np.float64
        ) / sample_rate

        # PORTADORA CORREGIDA: 528 Hz

        carrier_528hz = np.sin(
            2 * np.pi * self.base_freq * t
        )

        half_len = num_samples // 2

        audio_stream = np.zeros(
            num_samples,
            dtype=np.float64
        )

        # VOZ MASCULINA: 120 Hz

        male_wave = np.sin(
            2 * np.pi * self.male_base_freq * t[:half_len]
        )

        audio_stream[:half_len] = (
            male_wave *
            (1.0 + carrier_528hz[:half_len])
        )

        # VOZ FEMENINA: 240 Hz

        female_wave = np.sin(
            2 * np.pi * self.female_base_freq * t[half_len:]
        )

        audio_stream[half_len:] = (
            female_wave *
            (1.0 + carrier_528hz[half_len:])
        )

        # NORMALIZACIÓN DE SEGURIDAD

        max_val = np.max(
            np.abs(audio_stream)
        )

        if max_val > 1e-12:
            audio_stream /= max_val

        return audio_stream.astype(np.float32)

    def export_wav(
        self,
        audio_data,
        filename="sinestesia_voces_528hz.wav",
        sample_rate=44100
    ):

        """
        Exporta audio mono PCM de 16 bits.
        """

        if not isinstance(sample_rate, int) or sample_rate <= 0:
            raise ValueError("Sample rate inválido.")

        audio_data = np.asarray(
            audio_data,
            dtype=np.float64
        )

        if audio_data.ndim != 1 or audio_data.size == 0:
            raise ValueError(
                "El audio debe ser un vector no vacío."
            )

        if not np.all(np.isfinite(audio_data)):
            raise ValueError(
                "El audio contiene valores no finitos."
            )

        int16_samples = np.asarray(
            np.clip(audio_data, -1.0, 1.0) * 32767,
            dtype="<i2"
        )

        with wave.open(filename, "wb") as wav_file:

            wav_file.setnchannels(1)

            wav_file.setsampwidth(2)

            wav_file.setframerate(sample_rate)

            wav_file.writeframes(
                int16_samples.tobytes()
            )

        return os.path.abspath(filename)

    def execute_synesthetic_batch(self, step_index):

        """
        Ejecuta un ciclo combinando luz y sonido.
        """

        if not np.isfinite(step_index):
            raise ValueError("Índice de paso inválido.")

        t_sim = float(step_index) * 0.1

        color_field = self.generate_bidirectional_color_field(
            t_sim
        )

        audio_batch = self.synthesize_alternating_voices(
            duration_sec=0.5
        )

        cross_metric = float(
            np.mean(
                np.abs(
                    color_field[:, :, 0] -
                    color_field[:, :, 1]
                )
            )
        )

        return {
            "step": step_index,
            "synchronization_hz": self.base_freq,
            "color_grid_shape": color_field.shape,
            "audio_batch_samples": len(audio_batch),
            "cross_interference_metric": round(
                cross_metric, 4
            ),
            "male_freq_hz": self.male_base_freq,
            "female_freq_hz": self.female_base_freq,
            "status": "Harmonic alignment active"
        }


# =====================================================
# VERIFICACIÓN DEL MÓDULO 55
# =====================================================

if __name__ == "__main__":

    print("=" * 65)
    print("PHOTONIC — MOTOR DE SINTONIZACIÓN SINESTÉSICA")
    print("=" * 65)

    engine = PhotonicSynestheticEngine()

    # 1. Comprobar frecuencias

    assert engine.base_freq == 528.0
    assert engine.male_base_freq == 120.0
    assert engine.female_base_freq == 240.0

    print("\n[1] Frecuencias verificadas:")
    print("Portadora:", engine.base_freq, "Hz")
    print("Voz masculina:", engine.male_base_freq, "Hz")
    print("Voz femenina:", engine.female_base_freq, "Hz")

    # 2. Comprobar matriz RGB

    field = engine.generate_bidirectional_color_field(
        t=1.0
    )

    assert field.shape == (40, 40, 3)
    assert np.all(np.isfinite(field))

    print("\n[2] Matriz RGB:")
    print("Dimensiones:", field.shape)
    print("Valores finitos: OK")

    # 3. Comprobar audio

    audio = engine.synthesize_alternating_voices(
        duration_sec=1.0,
        sample_rate=44100
    )

    assert len(audio) == 44100
    assert np.all(np.isfinite(audio))
    assert np.max(np.abs(audio)) <= 1.0

    print("\n[3] Audio:")
    print("Muestras:", len(audio))
    print("Duración: 1 segundo")
    print("Normalización: OK")

    # 4. Comprobar lote completo

    result = engine.execute_synesthetic_batch(
        step_index=1
    )

    assert result["synchronization_hz"] == 528.0
    assert result["color_grid_shape"] == (40, 40, 3)

    print("\n[4] Resultado del lote:")

    for key, value in result.items():
        print(f"{key}: {value}")

    # 5. Exportación WAV

    wav_path = engine.export_wav(
        audio,
        filename="sinestesia_voces_528hz.wav",
        sample_rate=44100
    )

    assert os.path.isfile(wav_path)
    assert os.path.getsize(wav_path) > 44

    print("\n[5] Exportación WAV:")
    print(wav_path)

    print("\n" + "=" * 65)
    print("VERIFICACIONES DEL MÓDULO 55 COMPLETADAS")
    print("=" * 65)
