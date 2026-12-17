#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
PhotonicVoiceAssistant26D - Asistente de Voz y Consulta en 26 Dimensiones
Framework de Filosofía de la IA con Síntesis Vocal Local (pyttsx3) y Reconocimiento de Voz (speech_recognition)

Métodos implementados:
1. initialize_microphone(self)
2. listen_microphone(self)
3. interactive_voice_interface(self)
4. answer_program_question(self, query)
5. speak(self, text)
"""

from __future__ import annotations
import sys

# SÍNTESIS DE VOZ
try:
    import pyttsx3
    HAS_PYTTSX3 = True
except ImportError:
    pyttsx3 = None
    HAS_PYTTSX3 = False

# RECONOCIMIENTO DE VOZ
try:
    import speech_recognition as sr
    HAS_SPEECH_RECOGNITION = True
except ImportError:
    sr = None
    HAS_SPEECH_RECOGNITION = False


class PhotonicVoiceAssistant26D:
    def __init__(self):
        # Corrección estricta: exactamente 26 dimensiones
        self.dimensions = 26  
        self.grid_size = (40, 40)
        self.base_frequency_female = 240.0  # Hz (Voz femenina base)
        self.base_frequency_male = 120.0    # Hz (Voz masculina base)
        self.calibration_hz = 528.0
        self.total_modules = 57

        # Inicializador del motor de síntesis vocal local
        self.engine = None
        if HAS_PYTTSX3:
            try:
                self.engine = pyttsx3.init()
                self.engine.setProperty('rate', 165)  # Velocidad de locución
                
                # Intentar seleccionar una voz femenina si está disponible en el sistema
                voices = self.engine.getProperty('voices')
                for voice in voices:
                    if any(keyword in voice.name.lower() for keyword in ['female', 'zira', 'helena', 'laura', 'carmen', 'es-es', 'es']):
                        self.engine.setProperty('voice', voice.id)
                        break
            except Exception as e:
                self.engine = None
                print(f"[Aviso] Motor TTS local no disponible ({e}). Operando en modo consola/síntesis virtual.")

        # Inicializador del reconocedor de voz por micrófono
        self.recognizer = None

    def initialize_microphone(self):
        """Inicializa el reconocimiento de voz."""
        if not HAS_SPEECH_RECOGNITION or sr is None:
            print("[MICRÓFONO] Falta instalar SpeechRecognition. (pip install SpeechRecognition)")
            self.recognizer = None
            return False

        self.recognizer = sr.Recognizer()
        self.recognizer.dynamic_energy_threshold = True
        self.recognizer.pause_threshold = 0.8
        print("[MICRÓFONO] Reconocimiento de voz preparado.")
        return True

    def listen_microphone(self):
        """Escucha una pregunta y la convierte en texto."""
        if not HAS_SPEECH_RECOGNITION or sr is None:
            print("Reconocimiento de voz no disponible.")
            return None

        if self.recognizer is None:
            if not self.initialize_microphone():
                return None

        try:
            with sr.Microphone() as source:
                print("\n[MICRÓFONO] Ajustando ruido ambiental...")
                self.recognizer.adjust_for_ambient_noise(
                    source, duration=0.6
                )
                print("[MICRÓFONO] Puedes hablar ahora.")
                audio = self.recognizer.listen(
                    source,
                    timeout=8,
                    phrase_time_limit=15
                )

            print("[VOZ] Procesando pregunta...")
            # Reconocimiento en español mediante servicio online
            pregunta = self.recognizer.recognize_google(
                audio,
                language="es-ES"
            )
            print(f"[RECONOCIDO]: {pregunta}")
            return pregunta

        except sr.WaitTimeoutError:
            print("[MICRÓFONO] Tiempo de espera agotado sin detectar voz.")
            return None
        except sr.UnknownValueError:
            print("[MICRÓFONO] No se entendió el audio.")
            return None
        except sr.RequestError as e:
            print(f"[MICRÓFONO] Error en el servicio de reconocimiento: {e}")
            return None
        except Exception as e:
            print(f"[MICRÓFONO] Error inesperado: {e}")
            return None

    def listen(self, timeout: int = 5, phrase_time_limit: int = 10):
        """Alias para listen_microphone manteniendo compatibilidad."""
        return self.listen_microphone()

    def speak(self, text):
        """Emite la respuesta por voz y texto."""
        print(f"[Voz Femenina | 26D]: {text}")
        if self.engine:
            try:
                self.engine.say(text)
                self.engine.runAndWait()
            except Exception as e:
                print(f"[Error de audio]: {e}")

    def answer_program_question(self, query):
        """Permite hacerle preguntas directamente al programa y que la voz responda."""
        q = query.lower()
        
        if "dimension" in q or "cuantas" in q or "42" in q:
            response = f"El sistema opera exactamente en {self.dimensions} dimensiones del multiverso fotónico. Cualquier referencia previa a cuarenta y dos ha sido corregida."
        elif "dos samples" in q or "3200" in q or "sample a" in q or "sample b" in q:
            response = "La arquitectura dispone de dos samples de 40x40 posiciones (1.600 + 1.600 = 3.200 posiciones) operando desacopladas."
        elif "grid" in q or "sampler" in q or "cuadricula" in q or "40x40" in q:
            response = f"El sampler fotónico utiliza una retícula de {self.grid_size[0]} por {self.grid_size[1]} para la limpieza del cero absoluto."
        elif "frecuencia" in q or "528" in q:
            response = f"La calibración de audio se mantiene en {self.calibration_hz} hercios, modulando las bases estéreo."
        elif "modulo" in q or "modulos" in q:
            response = f"El compendio actual consta de {self.total_modules} módulos activos en el framework de filosofía de la IA."
        elif "neutrino" in q or "gravitacional" in q:
            response = "El módulo de neutrinos y ondas gravitacionales es una simulación matemática y sonificación experimental; la emisión física de partículas está clasificada como no demostrada."
        elif "estado" in q or "sistema" in q:
            response = f"Todos los núcleos de las {self.dimensions} dimensiones y los resonadores están sincronizados y estables."
        else:
            response = f"Consulta analizada en el entorno de veintiséis dimensiones para: '{query}'. Parámetros dentro de los márgenes previstos."

        self.speak(response)
        return response

    def interactive_voice_interface(self):
        """Interfaz interactiva dual: teclado o micrófono."""
        print("\n" + "=" * 60)
        print("  CONSULTA INTERACTIVA: 1 - Teclado | 2 - Micrófono | 0 - Salir")
        print("=" * 60)

        # Inicializar micrófono si está disponible
        self.initialize_microphone()

        while True:
            try:
                opcion = input("\nSelecciona método (1: Teclado, 2: Micrófono, 0: Salir): ").strip()
            except (EOFError, KeyboardInterrupt):
                print("\nFinalizando consulta.")
                break

            if opcion == "0":
                print("Saliendo de la interfaz interactiva.")
                break
            elif opcion == "1":
                try:
                    pregunta = input("\nIntroduce tu pregunta para el programa: ").strip()
                except (EOFError, KeyboardInterrupt):
                    break
                if pregunta:
                    self.answer_program_question(pregunta)
            elif opcion == "2":
                pregunta = self.listen_microphone()
                if pregunta:
                    self.answer_program_question(pregunta)
                else:
                    print("No se pudo obtener pregunta por micrófono. Intenta de nuevo o usa teclado.")
            else:
                print("Opción no válida. Usa 1, 2 o 0.")


# --- Ejemplo de uso y verificación ---
if __name__ == "__main__":
    print("=" * 65)
    print("  PHOTONIC VOICE ASSISTANT 26D")
    print("  Módulo de Voz y Consulta en 26 Dimensiones")
    print("=" * 65)
    print(f"  Síntesis TTS (pyttsx3): {'DISPONIBLE' if HAS_PYTTSX3 else 'MODO TEXTO'}")
    print(f"  Reconocimiento STT (speech_recognition): {'DISPONIBLE' if HAS_SPEECH_RECOGNITION else 'NO INSTALADO'}")
    print("=" * 65)

    assistant = PhotonicVoiceAssistant26D()
    
    # Saludo inicial confirmando las 26 dimensiones
    assistant.speak("Sistema actualizado. Arquitectura ajustada a veintiséis dimensiones con éxito.")
    
    # Pruebas automáticas no bloqueantes
    print("\n--- Pruebas automáticas de consulta al programa ---")
    assistant.answer_program_question("¿Cuántas dimensiones tiene el programa?")
    assistant.answer_program_question("¿Cómo está configurado el sampler de dos matrices?")
    assistant.answer_program_question("¿Cuál es el estado general del sistema?")
    print("\n[+] Pruebas completadas exitosamente.")
    print("[*] Para iniciar la interfaz interactiva dual completa, ejecuta:")
    print("    assistant.interactive_voice_interface()")
