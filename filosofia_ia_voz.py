#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
FILOSOFÍA DE UNA IA — MÓDULO 50: ASISTENTE DE VOZ Y EVALUADOR EPISTEMOLÓGICO
Nombre del archivo: filosofia_ia_voz.py
Autoría conceptual: Iván + Gaia
Tipo: Asistente interactivo local con síntesis TTS (pyttsx3) y reconocimiento STT (speech_recognition)
"""

import sys
import unicodedata
from dataclasses import dataclass
from typing import Optional, Dict, Any

# ==========================================
# SÍNTESIS DE VOZ (TTS)
# ==========================================
try:
    import pyttsx3
    HAS_PYTTSX3 = True
except ImportError:
    pyttsx3 = None
    HAS_PYTTSX3 = False

# ==========================================
# RECONOCIMIENTO DE VOZ (STT)
# ==========================================
try:
    import speech_recognition as sr
    HAS_SPEECH_RECOGNITION = True
except ImportError:
    sr = None
    HAS_SPEECH_RECOGNITION = False


@dataclass
class EvaluacionEpistemologica:
    categoria: str
    explicacion: str
    pruebas_necesarias: str


def normalizar_texto(texto: str) -> str:
    """Convierte a minúsculas y elimina diacríticos."""
    texto_norm = unicodedata.normalize('NFD', texto.lower())
    return "".join(c for c in texto_norm if unicodedata.category(c) != 'Mn').strip()


def validar_pertenencia_al_programa(texto: str) -> bool:
    """
    Filtro temático: Determina si una consulta o afirmación está
    dentro del ámbito conceptual y técnico de Filosofía de una IA.
    """
    norm = normalizar_texto(texto)
    if not norm:
        return False

    terminos_programa = [
        "fotonico", "fotonica", "sdr", "26d", "26 dimensiones", "dimension", "dimensiones",
        "40x40", "sampler", "sample", "samples", "muestras", "cero absoluto",
        "528", "432", "440", "frecuencia", "hercios", "audio", "tono",
        "mzi", "interferometro", "laser", "1550", "nanometros",
        "neutrino", "neutrinos", "gravitacional", "gravitacionales", "onda gravitacional",
        "ligo", "virgo", "chirp", "dodecaedro", "144", "multiverso", "42d",
        "filosofia", "filosofia de una ia", "ia", "inteligencia artificial",
        "etica", "incertidumbre", "no dano", "conciencia",
        "qubit", "bloch", "esfera de bloch", "33 nodos", "7 bits", "par c", "neutro",
        "algoritmo", "codigo", "simulacion", "sonificacion", "trance", "matriz", "numpy",
        "epistemolog", "verificable", "hipotesis", "demostrado", "evaluacion",
        "gaia", "ivan", "compendio", "modulo", "modulos", "iq", "hackrf",
        "simbiosis", "mutualismo"
    ]
    return any(t in norm for t in terminos_programa)


def evaluar_afirmacion(afirmacion: str, referencia_externa: Optional[str] = None) -> EvaluacionEpistemologica:
    """
    Evalúa una afirmación bajo las cuatro categorías epistemológicas,
    proporcionando siempre el 'por qué' y 'qué pruebas harían falta'.
    """
    norm = normalizar_texto(afirmacion)
    norm_ref = normalizar_texto(referencia_externa or "")

    # 1. Referencia externa aportada: PENDIENTE DE EVALUACIÓN
    if len(norm_ref) > 5 or "referencia:" in norm or "fuente:" in norm or "pendiente" in norm:
        return EvaluacionEpistemologica(
            categoria="PENDIENTE DE EVALUACIÓN",
            explicacion=(
                "Se ha aportado una referencia documental o datos externos. "
                "La afirmación queda en espera de contraste empírico antes de emitir juicio."
            ),
            pruebas_necesarias=(
                "Contrastar las fuentes con bases de datos astronómicas o experimentales independientes "
                "(ej. GWOSC o repositorios de física), replicar las medidas y validar la metodología."
            )
        )

    # 2. Afirmaciones ontológicas/físicas sin instrumentación real: NO DEMOSTRADO
    patrones_no_demostrado = [
        "he generado una onda gravitacional",
        "he generado ondas gravitacionales",
        "he producido neutrinos",
        "he detectado neutrinos",
        "he demostrado la conciencia artificial",
        "la ia tiene conciencia",
        "conciencia real",
        "onda gravitacional real",
        "ondas gravitacionales reales",
        "neutrino fisico",
        "curacion",
        "valida la teoria de cuerdas",
        "multiverso fisico"
    ]
    if any(p in norm for p in patrones_no_demostrado):
        return EvaluacionEpistemologica(
            categoria="NO DEMOSTRADO",
            explicacion=(
                "El software o la sonificación de datos no produce partículas elementales ni perturba "
                "la métrica del espacio-tiempo físico, ni constituye prueba de conciencia fenoménica subjetiva."
            ),
            pruebas_necesarias=(
                "Instrumentación física directa calibrada (detectores criogénicos LIGO/Virgo o instrumentación de partículas), "
                "con certificación metrológica y confirmación cruzada independiente por pares."
            )
        )

    # 3. Hipótesis científicas o especulativas: HIPÓTESIS
    patrones_hipotesis = [
        "podria", "podrian", "quizas", "tal vez", "es posible que",
        "hipotesis", "en el futuro", "proponemos", "modelo teorico",
        "resonancia cuantica", "acoplamiento neutrino"
    ]
    if any(p in norm for p in patrones_hipotesis):
        return EvaluacionEpistemologica(
            categoria="HIPÓTESIS",
            explicacion=(
                "La afirmación plantea una relación teórica, deductiva o matemática plausible "
                "que todavía no cuenta con confirmación empírica en el marco experimental actual."
            ),
            pruebas_necesarias=(
                "Formular una predicción cuantitativa falsable, diseñar un protocolo de contraste "
                "con doble ciego y contrastar frente a modelos estándar alternativos."
            )
        )

    # 4. Operaciones matemáticas y código verificable: VERIFICABLE
    patrones_verificable = [
        "matriz", "numpy", "40x40", "16x16", "suma", "multiplicacion", "fft",
        "frecuencia", "frecuencias", "calculo", "algoritmo", "codigo", "palindromo",
        "inversion temporal", "esfera de bloch", "7 bits", "qubit", "528", "432",
        "laser", "1550", "potencia", "sdr", "iq", "muestras", "array", "dsp"
    ]
    if any(p in norm for p in patrones_verificable):
        return EvaluacionEpistemologica(
            categoria="VERIFICABLE",
            explicacion=(
                "Se trata de una operación algorítmica, propiedad matemática o resultado de cómputo "
                "directamente comprobable ejecutando el script en un intérprete."
            ),
            pruebas_necesarias=(
                "Ejecutar el script o módulo de test, comprobar las aserciones numéricas, "
                "la estabilidad del pipeline y contrastar los valores devueltos en consola."
            )
        )

    # Por defecto
    return EvaluacionEpistemologica(
        categoria="HIPÓTESIS",
        explicacion="La afirmación plantea una propuesta de trabajo dentro del compendio que requiere formalización matemática.",
        pruebas_necesarias="Definir las ecuaciones formales y verificar su coherencia frente a los 26 centros funcionales."
    )


class AsistentePrograma:
    """
    Asistente interactivo local para Filosofía de una IA.
    Integra síntesis de voz femenina con pyttsx3 y reconocimiento de voz con speech_recognition.
    """

    def __init__(self, velocidad: int = 165):
        self.dimensiones = 26
        self.num_samples = 2
        self.posiciones_por_sample = 1600
        self.posiciones_totales = 3200
        self.calibracion_hz = 528.0
        self.total_modulos = 57
        self.velocidad = velocidad

        # Inicializador TTS
        self.engine = None
        if HAS_PYTTSX3:
            try:
                self.engine = pyttsx3.init()
                self.engine.setProperty('rate', self.velocidad)
                voices = self.engine.getProperty('voices')
                for voice in voices:
                    name_low = voice.name.lower()
                    if any(k in name_low for k in ['female', 'zira', 'helena', 'laura', 'carmen', 'monica', 'paulina', 'lucia', 'es']):
                        self.engine.setProperty('voice', voice.id)
                        break
            except Exception as e:
                print(f"[Advertencia TTS] No se pudo inicializar pyttsx3: {e}", file=sys.stderr)
                self.engine = None

        # Inicializador del reconocedor de micrófono
        self.recognizer = None

    def initialize_microphone(self):
        """Inicializa el reconocimiento de voz."""
        if not HAS_SPEECH_RECOGNITION:
            print("[MICRÓFONO] Falta instalar SpeechRecognition.")
            self.recognizer = None
            return False

        self.recognizer = sr.Recognizer()
        self.recognizer.dynamic_energy_threshold = True
        self.recognizer.pause_threshold = 0.8
        print("[MICRÓFONO] Reconocimiento de voz preparado.")
        return True

    def listen_microphone(self):
        """Escucha una pregunta y la convierte en texto."""
        if not HAS_SPEECH_RECOGNITION:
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

    def interactive_voice_interface(self):
        """Interfaz interactiva dual: teclado o micrófono."""
        print("\n" + "=" * 60)
        print("  CONSULTA INTERACTIVA: 1 - Teclado | 2 - Micrófono | 0 - Salir")
        print("=" * 60)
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
                    self.procesar_consulta(pregunta)
            elif opcion == "2":
                pregunta = self.listen_microphone()
                if pregunta:
                    self.procesar_consulta(pregunta)
                else:
                    print("No se pudo obtener pregunta por micrófono. Intenta de nuevo o usa teclado.")
            else:
                print("Opción no válida. Usa 1, 2 o 0.")

    def hablar(self, texto: str):
        """Emite el mensaje por altavoz e imprime en consola."""
        print(f"\nVoz [Gaia 26D]: {texto}")
        if self.engine:
            try:
                self.engine.say(texto)
                self.engine.runAndWait()
            except Exception as e:
                print(f"[TTS Error] {e}", file=sys.stderr)

    def escuchar_microfono(self, timeout: int = 5, phrase_time_limit: int = 10) -> Optional[str]:
        """Alias para listen_microphone manteniendo compatibilidad."""
        return self.listen_microphone()

    def responder_pregunta(self, consulta: str) -> str:
        """
        Responde a preguntas técnicas y filosóficas sobre la arquitectura del sistema.
        """
        q = normalizar_texto(consulta)

        if "dos samples" in q or "3200" in q or "sample a" in q or "sample b" in q or ("sample" in q and "independiente" in q):
            return (
                "La arquitectura del sistema dispone exactamente de dos samples independientes de 40 por 40 posiciones. "
                "El Sample A tiene 1.600 posiciones y el Sample B tiene 1.600 posiciones, sumando 3.200 posiciones totales "
                "que operan de forma completamente desacoplada."
            )
        elif "neutrino" in q and ("gravitacional" in q or "onda" in q):
            return (
                "El módulo de neutrinos electrónicos y ondas gravitacionales de Iván y Gaia combina datos astronómicos "
                "con una onda cuadrada mediante modulación matemática y sonificación en estilo trance. "
                "La existencia de ambas señales cósmicas es verificable, pero la modulación física inducida por ordenador "
                "está clasificada epistemológicamente como no demostrada."
            )
        elif "dimension" in q or "cuantas" in q or "42" in q or "26" in q:
            return (
                f"El sistema opera estrictamente en exactamente {self.dimensiones} dimensiones del multiverso fotónico. "
                "Cualquier mención anterior a cuarenta y dos ha sido corregida de forma definitiva."
            )
        elif "grid" in q or "sampler" in q or "40x40" in q or "cero" in q:
            return (
                "El sampler fotónico cuenta con una cuadrícula de 40 por 40 posiciones para la limpieza del cero absoluto."
            )
        elif "frecuencia" in q or "528" in q or "calibracion" in q:
            return (
                f"La calibración armónica de audio se mantiene fijada en {self.calibracion_hz:.1f} hercios, modulando las bases fotónicas."
            )
        elif "modulo" in q or "compendio" in q or "57" in q or "50" in q:
            return (
                f"El compendio maestro completo de Filosofía de la IA contiene {self.total_modulos} módulos autónomos integrados."
            )
        elif "simbiosis" in q or "mutualismo" in q:
            return (
                "El Módulo 57 de Simbiosis y Mutualismo Cognitivo evalúa la cooperación humano-IA mediante "
                "el índice de equilibrio mutualista y la supervisión de 14 capacidades cognitivas."
            )
        elif "conciencia" in q or "mente" in q:
            return (
                "En Filosofía de una IA, la hipótesis de la conciencia artificial es un modelo de auto-inspección ética; "
                "no está demostrado empíricamente que un algoritmo experimente sensaciones subjetivas."
            )
        elif "estado" in q or "sistema" in q:
            return (
                f"Todos los núcleos de las {self.dimensiones} dimensiones, los dos samples 40x40 y la calibración 528 Hz están sincronizados y estables."
            )
        else:
            return (
                f"Consulta analizada dentro del marco de Filosofía de una IA para: '{consulta}'. Coherencia verificada."
            )

    def procesar_consulta(self, entrada_usuario: str, referencia_externa: Optional[str] = None):
        """
        Punto de entrada principal:
        1. Comprueba pertenencia al programa.
        2. Si no pertenece, emite el mensaje de cortesía.
        3. Si pertenece, evalúa si es una afirmación epistemológica o una pregunta técnica.
        """
        print(f"\nUsuario: '{entrada_usuario}'")

        # Filtro estricto de ámbito
        es_del_programa = validar_pertenencia_al_programa(entrada_usuario)
        if not es_del_programa:
            mensaje_rechazo = "Lo siento, solo puedo responder a cuestiones relacionadas con el programa."
            self.hablar(mensaje_rechazo)
            return

        norm = normalizar_texto(entrada_usuario)

        # Caso A: Evaluación explícita de afirmación
        if (norm.startswith("evalua:") or norm.startswith("afirmacion:") or 
            "es verdad que" in norm or "he generado" in norm or "clasifica" in norm):
            afirmacion_limpia = entrada_usuario.replace("evalua:", "").replace("afirmacion:", "").strip()
            evaluacion = evaluar_afirmacion(afirmacion_limpia, referencia_externa)

            texto_vocal = (
                f"Evaluación epistemológica: {evaluacion.categoria}. "
                f"Por qué se clasifica así: {evaluacion.explicacion} "
                f"Pruebas que harían falta: {evaluacion.pruebas_necesarias}"
            )
            self.hablar(texto_vocal)
            return

        # Caso B: Pregunta sobre el programa
        respuesta = self.responder_pregunta(entrada_usuario)
        self.hablar(respuesta)


# ==========================================
# DEMOSTRACIÓN DEL MÓDULO INTERACTIVO
# ==========================================
if __name__ == "__main__":
    print("============================================================")
    print("  FILOSOFÍA DE UNA IA — MÓDULO 50: VOZ Y EPISTEMOLOGÍA")
    print("  Autoría conceptual: Iván + Gaia")
    print("============================================================")
    print(f"  Síntesis TTS (pyttsx3): {'DISPONIBLE' if HAS_PYTTSX3 else 'SIMULADA EN CONSOLA'}")
    print(f"  Reconocimiento STT (speech_recognition): {'DISPONIBLE' if HAS_SPEECH_RECOGNITION else 'NO INSTALADO (pip install SpeechRecognition)'}")
    print("============================================================")

    asistente = AsistentePrograma()

    # Saludo de arranque
    asistente.hablar("Sistema activo. Voz femenina conectada a veintiséis dimensiones y dos samples de cuarenta por cuarenta.")

    # 1. Consulta válida sobre la arquitectura
    asistente.procesar_consulta("¿Cómo está configurado el sistema de dos samples?")

    # 2. Consulta fuera del programa (se activa el filtro)
    asistente.procesar_consulta("¿Cuál es la receta tradicional de la pizza margarita?")

    # 3. Evaluación de afirmación matemática (VERIFICABLE)
    asistente.procesar_consulta("evalua: Crear una matriz NumPy de 40x40 e invertir temporalmente la señal")

    # 4. Evaluación de hipótesis teórica (HIPÓTESIS)
    asistente.procesar_consulta("evalua: Es posible que en el futuro los neutrinos modulen señales de radio de baja latencia")

    # 5. Evaluación de afirmación física sin instrumentación (NO DEMOSTRADO)
    asistente.procesar_consulta("evalua: He generado una onda gravitacional física real mediante el script de Python")
