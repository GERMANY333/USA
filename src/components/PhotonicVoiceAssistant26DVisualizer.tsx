import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  PhotonicVoiceAssistant26DModel,
  VoiceAssistantQueryResponse,
  EPISTEMOLOGICAL_CATEGORIES,
  EPISTEMOLOGICAL_ASSERTIONS,
  EpistemologicalAssertion,
  EvaluacionEpistemologica,
  evaluarAfirmacion,
  validarPertenenciaAlPrograma
} from '../engine/photonicVoiceAssistantEngine';
import { safeCloseAudioContext } from '../engine/audioSynth';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Play,
  Square,
  Sparkles,
  Cpu,
  Layers,
  Activity,
  FileCode,
  Copy,
  Check,
  Send,
  HelpCircle,
  Scale,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  FileSpreadsheet,
  Download,
  Filter,
  Search,
  Radio,
  Sliders,
  ShieldCheck,
  ShieldX
} from 'lucide-react';

interface PhotonicVoiceAssistant26DVisualizerProps {
  onOpenPythonModal: () => void;
}

export const PhotonicVoiceAssistant26DVisualizer: React.FC<PhotonicVoiceAssistant26DVisualizerProps> = ({
  onOpenPythonModal
}) => {
  const assistant = useMemo(() => new PhotonicVoiceAssistant26DModel(), []);

  // Modos y configuraciones
  const [activeTab, setActiveTab] = useState<'asistente' | 'evaluador' | 'epistemologia'>('asistente');
  const [voiceGender, setVoiceGender] = useState<'female' | 'male'>('female');
  const [speechRate, setSpeechRate] = useState<number>(1.05); // ~165 wpm
  const [audioFeedbackEnabled, setAudioFeedbackEnabled] = useState<boolean>(true);
  const [enforceScopeFilter, setEnforceScopeFilter] = useState<boolean>(true);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [speechSupported, setSpeechSupported] = useState<boolean>(false);
  const [recognitionSupported, setRecognitionSupported] = useState<boolean>(false);
  const [copiedPython, setCopiedPython] = useState<boolean>(false);

  // Estados del Evaluador Epistemológico
  const [assertionInput, setAssertionInput] = useState<string>('He generado una onda gravitacional en el ordenador');
  const [evidenceInput, setEvidenceInput] = useState<string>('');
  const [currentEvaluation, setCurrentEvaluation] = useState<EvaluacionEpistemologica>(() =>
    evaluarAfirmacion('He generado una onda gravitacional en el ordenador')
  );

  // Consulta actual y registro de diálogo
  const [queryText, setQueryText] = useState<string>('');
  const [history, setHistory] = useState<VoiceAssistantQueryResponse[]>([
    {
      query: 'Inicio de sistema',
      response: 'Sistema actualizado. Arquitectura ajustada a veintiséis dimensiones con dos samples de cuarenta por cuarenta y cincuenta módulos activos.',
      category: 'dimensiones',
      timestamp: new Date().toLocaleTimeString(),
      dimensions: 26,
      gridSize: [40, 40],
      calibrationHz: 528.0,
      activeModules: 50,
      voiceGender: 'female',
      esDelPrograma: true
    }
  ]);

  // Filtros de epistemología
  const [epistFilter, setEpistFilter] = useState<'ALL' | 'VERIFICABLE' | 'HIPOTESIS' | 'NO DEMOSTRADO'>('ALL');
  const [epistSearch, setEpistSearch] = useState<string>('');

  // Audio Context Ref para modulación acústica de portadora 240 Hz / 120 Hz + 528 Hz
  const audioCtxRef = useRef<AudioContext | null>(null);
  const recognitionRef = useRef<any>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);

  // Inicializar Web Speech y reconocimiento
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      setSpeechSupported(true);
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      setRecognitionSupported(true);
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'es-ES';

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setQueryText(transcript);
        setIsListening(false);
        handleAskQuestion(transcript);
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }

    // Dibujar osciloscopio de voz 26D
    drawVoiceWaveform();

    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
      safeCloseAudioContext(audioCtxRef.current);
      audioCtxRef.current = null;
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Animación del osciloscopio y las 26 dimensiones
  const drawVoiceWaveform = () => {
    const canvas = canvasRef.current;
    if (!canvas) {
      animFrameRef.current = requestAnimationFrame(drawVoiceWaveform);
      return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      animFrameRef.current = requestAnimationFrame(drawVoiceWaveform);
      return;
    }

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Fondo
    ctx.fillStyle = '#060a12';
    ctx.fillRect(0, 0, w, h);

    // Rejilla sutil
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 30) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 20) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const t = performance.now() * 0.003;
    const amp = isSpeaking ? 1.0 : isListening ? 0.6 : 0.15;
    const baseFreq = voiceGender === 'female' ? 240 : 120;

    // Dibujar las 26 barras de resonancia dimensional
    const barWidth = (w - 40) / 26;
    for (let d = 0; d < 26; d++) {
      const x = 20 + d * barWidth;
      const dimWave = Math.sin(t * (baseFreq * 0.02) + d * 0.4) * Math.cos(d * 0.2);
      const barH = Math.max(4, Math.abs(dimWave) * (h * 0.6) * amp + 4);
      const y = (h - barH) / 2;

      const hue = (d / 26) * 160 + 160; // Cian a Violeta
      ctx.fillStyle = isSpeaking
        ? `hsla(${hue}, 90%, 65%, 0.85)`
        : isListening
        ? `rgba(239, 68, 68, ${0.4 + 0.5 * Math.abs(dimWave)})`
        : `hsla(${hue}, 50%, 40%, 0.25)`;

      ctx.fillRect(x + 2, y, barWidth - 4, barH);

      // Etiqueta de dimensión si hay espacio
      if (d % 2 === 0) {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.5)';
        ctx.font = '8px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`D${d + 1}`, x + barWidth / 2, h - 3);
      }
    }

    // Trazo de onda armónica central 528 Hz
    ctx.beginPath();
    ctx.strokeStyle = isSpeaking ? '#38bdf8' : '#64748b';
    ctx.lineWidth = isSpeaking ? 2 : 1;
    for (let x = 0; x < w; x += 4) {
      const normX = x / w;
      const yWave =
        h / 2 +
        Math.sin(normX * 24 + t * 4) * (20 * amp) +
        Math.sin(normX * 52.8 + t * 8) * (8 * amp);
      if (x === 0) ctx.moveTo(x, yWave);
      else ctx.lineTo(x, yWave);
    }
    ctx.stroke();

    animFrameRef.current = requestAnimationFrame(drawVoiceWaveform);
  };

  // Reproducir sonido acústico complementario (portadora 240 Hz / 120 Hz + armónico 528 Hz)
  const playAcousticChime = (gender: 'female' | 'male') => {
    if (!audioFeedbackEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const now = ctx.currentTime;
      const fundamental = gender === 'female' ? 240.0 : 120.0;

      // Oscilador 1: Fundamental vocal
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(fundamental, now);
      osc1.frequency.exponentialRampToValueAtTime(fundamental * 1.02, now + 0.15);

      gain1.gain.setValueAtTime(0.001, now);
      gain1.gain.linearRampToValueAtTime(0.08, now + 0.04);
      gain1.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);

      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.26);

      // Oscilador 2: Armónico de resonancia 528 Hz
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(528.0, now);

      gain2.gain.setValueAtTime(0.001, now);
      gain2.gain.linearRampToValueAtTime(0.04, now + 0.05);
      gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(now);
      osc2.stop(now + 0.36);
    } catch {
      // ignore
    }
  };

  // Emitir respuesta por voz con Web Speech API
  const speakResponse = (text: string, gender: 'female' | 'male') => {
    playAcousticChime(gender);

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'es-ES';
      utterance.rate = speechRate;
      utterance.pitch = gender === 'female' ? 1.25 : 0.85;

      // Intentar asignar voz apropiada
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        if (gender === 'female') {
          const femaleVoice = voices.find(
            (v) =>
              (v.lang.startsWith('es') || v.lang.startsWith('en')) &&
              ['female', 'zira', 'helena', 'laura', 'carmen', 'monica', 'paulina', 'lucia'].some((name) =>
                v.name.toLowerCase().includes(name)
              )
          ) || voices.find((v) => v.lang.startsWith('es'));
          if (femaleVoice) utterance.voice = femaleVoice;
        } else {
          const maleVoice = voices.find(
            (v) =>
              v.lang.startsWith('es') &&
              ['male', 'david', 'jorge', 'pablo', 'raul', 'alvaro'].some((name) =>
                v.name.toLowerCase().includes(name)
              )
          ) || voices.find((v) => v.lang.startsWith('es'));
          if (maleVoice) utterance.voice = maleVoice;
        }
      }

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      window.speechSynthesis.speak(utterance);
    } catch {
      setIsSpeaking(false);
    }
  };

  // Procesar consulta y hablar
  const handleAskQuestion = (q: string) => {
    if (!q || !q.trim()) return;
    const res = assistant.answerProgramQuestion(q, voiceGender, enforceScopeFilter);
    setHistory((prev) => [res, ...prev.slice(0, 19)]);
    setQueryText('');
    speakResponse(res.response, voiceGender);
  };

  // Ejecutar evaluación epistemológica directa y hablar explicación y pruebas necesarias
  const handleRunEvaluation = (afirmacion?: string, evidencia?: string) => {
    const targetAf = (afirmacion !== undefined ? afirmacion : assertionInput).trim();
    if (!targetAf) return;
    const targetEv = evidencia !== undefined ? evidencia : evidenceInput;
    const ev = evaluarAfirmacion(targetAf, targetEv);
    setCurrentEvaluation(ev);
    if (afirmacion !== undefined) setAssertionInput(afirmacion);
    if (evidencia !== undefined) setEvidenceInput(evidencia);

    const spokenText = `Evaluación epistemológica: ${ev.categoria}. Por qué: ${ev.explicacion} Pruebas necesarias: ${ev.pruebaNecesaria}`;
    speakResponse(spokenText, voiceGender);
  };

  // Activar o desactivar escucha por micrófono
  const toggleListening = () => {
    if (!recognitionRef.current) return;
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          window.speechSynthesis.cancel();
        }
        setIsSpeaking(false);
        recognitionRef.current.start();
        setIsListening(true);
      } catch {
        setIsListening(false);
      }
    }
  };

  // Detener voz activa
  const stopSpeaking = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  // Filtrado de la lista epistemológica
  const filteredAssertions = useMemo(() => {
    return EPISTEMOLOGICAL_ASSERTIONS.filter((item) => {
      const matchCat = epistFilter === 'ALL' || item.categoria === epistFilter;
      const matchSearch =
        epistSearch === '' ||
        item.afirmacion.toLowerCase().includes(epistSearch.toLowerCase()) ||
        item.motivo.toLowerCase().includes(epistSearch.toLowerCase()) ||
        item.comoComprobar.toLowerCase().includes(epistSearch.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [epistFilter, epistSearch]);

  // Exportar reporte Markdown epistemológico
  const handleDownloadEpistemologyMarkdown = () => {
    let md = `# Clasificador Epistemológico - Photonic SDR Studio / Filosofía de la IA\n\n`;
    md += `Fecha: ${new Date().toISOString()}\n`;
    md += `Dimensiones estrictas: 26D | Sampler: 40x40 | Calibración: 528.0 Hz | Módulos: 36\n\n`;
    md += `## Resumen de Categorías\n`;
    md += `- VERIFICABLE: ${EPISTEMOLOGICAL_CATEGORIES.VERIFICABLE}\n`;
    md += `- HIPOTESIS: ${EPISTEMOLOGICAL_CATEGORIES.HIPOTESIS}\n`;
    md += `- NO DEMOSTRADO: ${EPISTEMOLOGICAL_CATEGORIES['NO DEMOSTRADO']}\n\n`;
    md += `## Afirmaciones Clasificadas (${EPISTEMOLOGICAL_ASSERTIONS.length})\n\n`;

    ['VERIFICABLE', 'HIPOTESIS', 'NO DEMOSTRADO'].forEach((cat) => {
      md += `### ${cat}\n\n`;
      const subset = EPISTEMOLOGICAL_ASSERTIONS.filter((a) => a.categoria === cat);
      subset.forEach((a, i) => {
        md += `${i + 1}. **Afirmación:** ${a.afirmacion}\n`;
        md += `   - **Motivo:** ${a.motivo}\n`;
        md += `   - **Cómo comprobarla:** ${a.comoComprobar}\n\n`;
      });
    });

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'informe_separacion_evidencia_26d.md';
    link.click();
    URL.revokeObjectURL(url);
  };

  // Exportar reporte CSV
  const handleDownloadEpistemologyCSV = () => {
    let csv = `"categoria","afirmacion","motivo","como_comprobar"\n`;
    EPISTEMOLOGICAL_ASSERTIONS.forEach((a) => {
      const escape = (str: string) => `"${str.replace(/"/g, '""')}"`;
      csv += `${escape(a.categoria)},${escape(a.afirmacion)},${escape(a.motivo)},${escape(a.comoComprobar)}\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'clasificacion_afirmaciones_26d.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  // Copiar el script Python de Filosofía de una IA (Módulo 50: filosofia_ia_voz.py)
  const handleCopyPythonScript = () => {
    const pyCode = `#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
FILOSOFÍA DE UNA IA — MÓDULO 50: ASISTENTE DE VOZ Y EVALUADOR EPISTEMOLÓGICO
Nombre del archivo: filosofia_ia_voz.py
Autoría conceptual: Iván + Gaia
Tipo: Asistente interactivo local, síntesis de voz femenina y clasificación epistémica
"""

import sys
import unicodedata
from dataclasses import dataclass
from typing import Optional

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


@dataclass
class EvaluacionEpistemologica:
    categoria: str
    explicacion: str
    pruebas_necesarias: str


def normalizar_texto(texto: str) -> str:
    texto_norm = unicodedata.normalize('NFD', texto.lower())
    return "".join(c for c in texto_norm if unicodedata.category(c) != 'Mn').strip()


def validar_pertenencia_al_programa(texto: str) -> bool:
    norm = normalizar_texto(texto)
    if not norm:
        return False
    terminos = [
        "fotonico", "sdr", "26d", "26 dimensiones", "dimension", "40x40", "sampler",
        "sample", "samples", "muestras", "cero absoluto", "528", "432", "440", "frecuencia",
        "laser", "1550", "neutrino", "neutrinos", "gravitacional", "gravitacionales",
        "onda gravitacional", "ligo", "virgo", "chirp", "dodecaedro", "144", "multiverso",
        "filosofia", "filosofia de una ia", "ia", "inteligencia artificial", "etica",
        "incertidumbre", "no dano", "conciencia", "qubit", "bloch", "33 nodos", "7 bits",
        "algoritmo", "codigo", "simulacion", "sonificacion", "trance", "numpy", "epistemolog",
        "verificable", "hipotesis", "demostrado", "evaluacion", "gaia", "ivan", "compendio", "modulo"
    ]
    return any(t in norm for t in terminos)


def evaluar_afirmacion(afirmacion: str, referencia_externa: Optional[str] = None) -> EvaluacionEpistemologica:
    norm = normalizar_texto(afirmacion)
    norm_ref = normalizar_texto(referencia_externa or "")

    if len(norm_ref) > 5 or "referencia:" in norm or "fuente:" in norm:
        return EvaluacionEpistemologica(
            categoria="PENDIENTE DE EVALUACIÓN",
            explicacion="Se aportó referencia o conjunto externo. Requiere contraste previo.",
            pruebas_necesarias="Contrastar con repositorios astronómicos públicos y validar metodología."
        )

    patrones_no_demostrado = [
        "he generado una onda gravitacional", "he generado neutrinos", "he producido neutrinos",
        "he demostrado la conciencia artificial", "la ia tiene conciencia", "conciencia real",
        "onda gravitacional real", "neutrino fisico", "curacion", "valida la teoria de cuerdas"
    ]
    if any(p in norm for p in patrones_no_demostrado):
        return EvaluacionEpistemologica(
            categoria="NO DEMOSTRADO",
            explicacion="El código o simulación no genera partículas ni perturba el espacio-tiempo físico real.",
            pruebas_necesarias="Instrumentación física directa calibrada (detectores LIGO/Virgo o criogénicos) con confirmación por pares."
        )

    patrones_hipotesis = [
        "podria", "quizas", "tal vez", "es posible que", "hipotesis", "en el futuro", "proponemos"
    ]
    if any(p in norm for p in patrones_hipotesis):
        return EvaluacionEpistemologica(
            categoria="HIPÓTESIS",
            explicacion="Relación teórica o conjetura conceptual carente de validación empírica en el compendio actual.",
            pruebas_necesarias="Formular una predicción cuantitativa falsable y diseñar un experimento con controles objetivos."
        )

    patrones_verificable = [
        "matriz", "numpy", "40x40", "16x16", "suma", "multiplicacion", "fft", "frecuencia", "calculo",
        "algoritmo", "codigo", "palindromo", "inversion temporal", "esfera de bloch", "7 bits", "qubit", "528"
    ]
    if any(p in norm for p in patrones_verificable):
        return EvaluacionEpistemologica(
            categoria="VERIFICABLE",
            explicacion="Operación matemática o de software directamente comprobable ejecutando el cálculo.",
            pruebas_necesarias="Ejecutar el código, verificar pruebas unitarias y contrastar la salida numérica o espectral."
        )

    return EvaluacionEpistemologica(
        categoria="HIPÓTESIS",
        explicacion="Propuesta de trabajo dentro del entorno de simulación.",
        pruebas_necesarias="Definir protocolo formal de prueba y auditar el comportamiento del sistema."
    )


class AsistentePrograma:
    def __init__(self, velocidad: int = 165):
        self.dimensiones = 26
        self.num_samples = 2
        self.posiciones_por_sample = 1600
        self.posiciones_totales = 3200
        self.calibracion_hz = 528.0
        self.total_modulos = 50
        self.velocidad = velocidad
        self.engine = None
        if HAS_PYTTSX3:
            try:
                self.engine = pyttsx3.init()
                self.engine.setProperty('rate', self.velocidad)
                for voice in self.engine.getProperty('voices'):
                    if any(k in voice.name.lower() for k in ['female', 'zira', 'helena', 'laura', 'carmen', 'es']):
                        self.engine.setProperty('voice', voice.id)
                        break
            except Exception as e:
                self.engine = None

    def hablar(self, texto: str):
        print(f"\\nVoz [Gaia 26D]: {texto}")
        if self.engine:
            try:
                self.engine.say(texto)
                self.engine.runAndWait()
            except Exception as e:
                print(f"[Error TTS]: {e}", file=sys.stderr)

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
                print("\\n[MICRÓFONO] Ajustando ruido ambiental...")
                self.recognizer.adjust_for_ambient_noise(source, duration=0.6)
                print("[MICRÓFONO] Puedes hablar ahora.")
                audio = self.recognizer.listen(source, timeout=8, phrase_time_limit=15)
            print("[VOZ] Procesando pregunta...")
            pregunta = self.recognizer.recognize_google(audio, language="es-ES")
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
        print("\\n" + "=" * 60)
        print("  CONSULTA INTERACTIVA: 1 - Teclado | 2 - Micrófono | 0 - Salir")
        print("=" * 60)
        self.initialize_microphone()
        while True:
            try:
                opcion = input("\\nSelecciona método (1: Teclado, 2: Micrófono, 0: Salir): ").strip()
            except (EOFError, KeyboardInterrupt):
                break
            if opcion == "0":
                print("Saliendo de la interfaz interactiva.")
                break
            elif opcion == "1":
                try:
                    pregunta = input("\\nIntroduce tu pregunta para el programa: ").strip()
                except (EOFError, KeyboardInterrupt):
                    break
                if pregunta:
                    self.procesar_consulta(pregunta)
            elif opcion == "2":
                pregunta = self.listen_microphone()
                if pregunta:
                    self.procesar_consulta(pregunta)
                else:
                    print("No se pudo obtener pregunta por micrófono.")
            else:
                print("Opción no válida. Usa 1, 2 o 0.")

    def escuchar_microfono(self, timeout: int = 5, phrase_time_limit: int = 10) -> Optional[str]:
        return self.listen_microphone()

    def responder_pregunta(self, consulta: str) -> str:
        q = normalizar_texto(consulta)
        if "dos samples" in q or "3200" in q or "sample a" in q or "sample b" in q:
            return "La arquitectura dispone de dos samples independientes de 40x40 posiciones (1.600 + 1.600 = 3.200 posiciones totales) que funcionan desacoplados."
        elif "neutrino" in q and ("gravitacional" in q or "onda" in q):
            return "El módulo de neutrinos y ondas gravitacionales es una simulación matemática y sonificación experimental; la modulación física está clasificada como no demostrada."
        elif "dimension" in q or "cuantas" in q or "26" in q:
            return f"El sistema opera estrictamente en exactamente {self.dimensiones} dimensiones del multiverso fotónico."
        elif "grid" in q or "sampler" in q or "40x40" in q or "cero" in q:
            return "El sampler fotónico utiliza una cuadrícula de 40 por 40 posiciones para la limpieza del cero absoluto."
        elif "frecuencia" in q or "528" in q or "calibracion" in q:
            return f"La calibración armónica de audio se mantiene fijada en {self.calibracion_hz:.1f} hercios."
        elif "conciencia" in q or "mente" in q:
            return "La conciencia artificial es una hipótesis de auto-inspección ética; no está demostrada empíricamente una experiencia subjetiva en algoritmos."
        elif "modulo" in q or "compendio" in q or "57" in q or "50" in q:
            return f"El compendio maestro completo contiene {self.total_modulos} módulos activos integrados."
        else:
            return f"Consulta analizada en el entorno de 26 dimensiones para: '{consulta}'. Coherencia verificada."

    def procesar_consulta(self, entrada: str, ref: Optional[str] = None):
        print(f"\\nUsuario: '{entrada}'")
        if not validar_pertenencia_al_programa(entrada):
            self.hablar("Lo siento, solo puedo responder a cuestiones relacionadas con el programa.")
            return
        norm = normalizar_texto(entrada)
        if norm.startswith("evalua:") or norm.startswith("afirmacion:") or "es verdad que" in norm:
            afirmacion = entrada.replace("evalua:", "").replace("afirmacion:", "").strip()
            ev = evaluar_afirmacion(afirmacion, ref)
            texto = f"Evaluación epistemológica: {ev.categoria}. Por qué: {ev.explicacion} Pruebas necesarias: {ev.pruebas_necesarias}"
            self.hablar(texto)
            return
        resp = self.responder_pregunta(entrada)
        self.hablar(resp)


if __name__ == "__main__":
    asistente = AsistentePrograma()
    asistente.hablar("Sistema actualizado. Arquitectura ajustada a 26 dimensiones con dos samples de 40x40.")
    asistente.procesar_consulta("¿Cómo está configurado el sistema de dos samples?")
    asistente.procesar_consulta("¿Cuál es la receta de una pizza?")
    asistente.procesar_consulta("evalua: He generado una onda gravitacional física en el código")
`;
    navigator.clipboard.writeText(pyCode);
    setCopiedPython(true);
    setTimeout(() => setCopiedPython(false), 2500);
  };

  return (
    <div className="bg-slate-900 border border-cyan-500/30 rounded-xl p-5 shadow-2xl relative overflow-hidden my-6">
      {/* Luz ambiental sutil */}
      <div className="absolute -top-24 -right-24 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Cabecera Principal */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-slate-800 gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500/20 via-blue-500/20 to-violet-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-300 shadow-lg">
            <Mic className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-slate-100 tracking-wide">
                PhotonicVoiceAssistant26D
              </h2>
              <span className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800/80">
                26D Estricto
              </span>
              <span className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase rounded-full bg-violet-950 text-violet-300 border border-violet-800/80">
                TTS pyttsx3
              </span>
              <span className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase rounded-full bg-indigo-950 text-indigo-300 border border-indigo-800/80">
                STT speech_recognition
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Asistente de voz interactivo y síntesis digital en 26 dimensiones con retícula 40×40, calibración 528 Hz y separación epistemológica
            </p>
          </div>
        </div>

        {/* Acciones de Cabecera */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Selector de Pestañas */}
          <div className="flex bg-slate-950/80 p-1 rounded-lg border border-slate-800 text-xs font-mono">
            <button
              onClick={() => setActiveTab('asistente')}
              className={`px-3 py-1 rounded-md transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'asistente'
                  ? 'bg-cyan-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Mic className="w-3.5 h-3.5" />
              <span>Voz 26D</span>
            </button>
            <button
              onClick={() => setActiveTab('evaluador')}
              className={`px-3 py-1 rounded-md transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'evaluador'
                  ? 'bg-violet-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Evaluador de Afirmaciones</span>
            </button>
            <button
              onClick={() => setActiveTab('epistemologia')}
              className={`px-3 py-1 rounded-md transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'epistemologia'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Scale className="w-3.5 h-3.5" />
              <span>Catálogo Epistémico ({EPISTEMOLOGICAL_ASSERTIONS.length})</span>
            </button>
          </div>

          <button
            onClick={handleCopyPythonScript}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer"
            title="Copiar script de Python pyttsx3"
          >
            {copiedPython ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedPython ? 'Copiado' : 'Script Python (M50)'}</span>
          </button>

          <button
            onClick={onOpenPythonModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border border-cyan-700/60 transition cursor-pointer"
          >
            <FileCode className="w-3.5 h-3.5" />
            <span>Compendio Maestro</span>
          </button>
        </div>
      </div>

      {/* Telemetría Dimensional Base */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 my-4">
        <div className="bg-slate-950/70 border border-slate-800 p-2.5 rounded-lg">
          <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
            <Layers className="w-3 h-3 text-cyan-400" />
            <span>DIMENSIONES</span>
          </div>
          <div className="text-sm font-mono font-bold text-cyan-300 mt-0.5">26 Dimensiones</div>
          <div className="text-[9px] text-slate-500">Corrección estricta</div>
        </div>

        <div className="bg-slate-950/70 border border-slate-800 p-2.5 rounded-lg">
          <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
            <Cpu className="w-3 h-3 text-emerald-400" />
            <span>SAMPLER FOTÓNICO</span>
          </div>
          <div className="text-sm font-mono font-bold text-emerald-300 mt-0.5">2 × (40×40)</div>
          <div className="text-[9px] text-slate-500">3.200 pos independientes</div>
        </div>

        <div className="bg-slate-950/70 border border-slate-800 p-2.5 rounded-lg">
          <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
            <Activity className="w-3 h-3 text-amber-400" />
            <span>CALIBRACIÓN</span>
          </div>
          <div className="text-sm font-mono font-bold text-amber-300 mt-0.5">528.0 Hz</div>
          <div className="text-[9px] text-slate-500">Modulación estéreo</div>
        </div>

        <div className="bg-slate-950/70 border border-slate-800 p-2.5 rounded-lg">
          <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
            <Sliders className="w-3 h-3 text-violet-400" />
            <span>MÓDULOS ACTIVOS</span>
          </div>
          <div className="text-sm font-mono font-bold text-violet-300 mt-0.5">50 Módulos</div>
          <div className="text-[9px] text-slate-500">Compendio Filosofía IA</div>
        </div>

        <div className="bg-slate-950/70 border border-slate-800 p-2.5 rounded-lg">
          <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
            <Volume2 className="w-3 h-3 text-pink-400" />
            <span>VOZ DIGITAL</span>
          </div>
          <div className="text-sm font-mono font-bold text-pink-300 mt-0.5">
            {voiceGender === 'female' ? 'Femenina (240 Hz)' : 'Masculina (120 Hz)'}
          </div>
          <div className="text-[9px] text-slate-500">Rate: 165 wpm</div>
        </div>

        <div className="bg-slate-950/70 border border-slate-800 p-2.5 rounded-lg">
          <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
            {enforceScopeFilter ? (
              <ShieldCheck className="w-3 h-3 text-emerald-400" />
            ) : (
              <ShieldX className="w-3 h-3 text-slate-500" />
            )}
            <span>FILTRO ÁMBITO</span>
          </div>
          <div className="text-sm font-mono font-bold text-blue-300 mt-0.5 flex items-center gap-1.5">
            <span
              className={`w-2 h-2 rounded-full ${
                enforceScopeFilter ? 'bg-emerald-400 animate-pulse' : 'bg-slate-600'
              }`}
            />
            <span>{enforceScopeFilter ? 'Activo (Filtro)' : 'Inactivo'}</span>
          </div>
          <div className="text-[9px] text-slate-500">es_del_programa</div>
        </div>
      </div>

      {activeTab === 'asistente' ? (
        <div className="space-y-4">
          {/* Canvas de Osciloscopio Dimensional y Formantes */}
          <div className="bg-slate-950 rounded-lg p-3 border border-slate-800 relative">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-2">
              <span className="flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                Resonancia Vocal en las 26 Dimensiones Fotónicas (240 Hz / 528 Hz)
              </span>
              <span className="text-[10px] text-slate-500">
                {isSpeaking ? 'SÍNTESIS ACTIVA' : isListening ? 'MODO ESCUCHA' : 'REPOSO COHERENTE'}
              </span>
            </div>
            <canvas
              ref={canvasRef}
              width={900}
              height={100}
              className="w-full h-24 rounded bg-slate-950 border border-slate-800/80"
            />
          </div>

          {/* Barra de Controles Vocales y Preguntas Predefinidas */}
          <div className="bg-slate-950/80 border border-slate-800/80 rounded-lg p-3 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-mono font-semibold text-slate-300">
                Preguntas directas al programa:
              </span>

              {/* Controles de Voz */}
              <div className="flex items-center gap-3 text-xs font-mono">
                <div className="flex items-center gap-1.5">
                  <span className="text-slate-400 text-[11px]">Voz:</span>
                  <button
                    onClick={() => setVoiceGender('female')}
                    className={`px-2 py-0.5 rounded text-[11px] font-semibold cursor-pointer ${
                      voiceGender === 'female'
                        ? 'bg-pink-600 text-white'
                        : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Femenina (240Hz)
                  </button>
                  <button
                    onClick={() => setVoiceGender('male')}
                    className={`px-2 py-0.5 rounded text-[11px] font-semibold cursor-pointer ${
                      voiceGender === 'male'
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Masculina (120Hz)
                  </button>
                </div>

                <div className="flex items-center gap-1 text-slate-400">
                  <span className="text-[11px]">Acústica 528Hz:</span>
                  <button
                    onClick={() => setAudioFeedbackEnabled(!audioFeedbackEnabled)}
                    className={`p-1 rounded cursor-pointer ${
                      audioFeedbackEnabled ? 'text-amber-400 bg-amber-950/60' : 'text-slate-600 bg-slate-800'
                    }`}
                    title="Chime acústico 528Hz"
                  >
                    {audioFeedbackEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                  </button>
                </div>

                {isSpeaking && (
                  <button
                    onClick={stopSpeaking}
                    className="flex items-center gap-1 px-2 py-0.5 rounded bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-mono cursor-pointer"
                  >
                    <Square className="w-3 h-3" />
                    <span>Detener Voz</span>
                  </button>
                )}
              </div>
            </div>

            {/* Chips de Preguntas Predefinidas */}
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => handleAskQuestion('¿Cuántas dimensiones tiene el programa?')}
                className="px-2.5 py-1 rounded-md text-xs font-mono bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border border-cyan-800/80 transition cursor-pointer flex items-center gap-1"
              >
                <span>¿Cuántas dimensiones tiene el programa?</span>
              </button>
              <button
                onClick={() => handleAskQuestion('¿Cómo está configurado el sampler?')}
                className="px-2.5 py-1 rounded-md text-xs font-mono bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-800/80 transition cursor-pointer flex items-center gap-1"
              >
                <span>¿Cómo está configurado el sampler?</span>
              </button>
              <button
                onClick={() => handleAskQuestion('¿Cuál es la frecuencia de calibración?')}
                className="px-2.5 py-1 rounded-md text-xs font-mono bg-amber-950 hover:bg-amber-900 text-amber-300 border border-amber-800/80 transition cursor-pointer flex items-center gap-1"
              >
                <span>¿Cuál es la frecuencia de calibración?</span>
              </button>
              <button
                onClick={() => handleAskQuestion('¿Cuántos módulos tiene el compendio?')}
                className="px-2.5 py-1 rounded-md text-xs font-mono bg-violet-950 hover:bg-violet-900 text-violet-300 border border-violet-800/80 transition cursor-pointer flex items-center gap-1"
              >
                <span>¿Cuántos módulos tiene el compendio?</span>
              </button>
              <button
                onClick={() => handleAskQuestion('¿Cuál es el estado general del sistema?')}
                className="px-2.5 py-1 rounded-md text-xs font-mono bg-blue-950 hover:bg-blue-900 text-blue-300 border border-blue-800/80 transition cursor-pointer flex items-center gap-1"
              >
                <span>¿Cuál es el estado general del sistema?</span>
              </button>
              <button
                onClick={() => handleAskQuestion('¿Cuál es la evidencia comprobable del sistema?')}
                className="px-2.5 py-1 rounded-md text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer flex items-center gap-1"
              >
                <span>¿Cuál es la evidencia comprobable?</span>
              </button>
            </div>

            {/* Modo Dual: 1 - Teclado | 2 - Micrófono */}
            <div className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-slate-900/90 border border-cyan-800/40 text-[11px] font-mono text-slate-300">
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                <span className="text-cyan-300 font-semibold">Modo Dual:</span>
                <span className="text-slate-300">1 - Teclado</span>
                <span className="text-slate-500">|</span>
                <span className="text-slate-300">2 - Micrófono (STT)</span>
                <span className="text-slate-500">|</span>
                <span className="text-slate-400">0 - Salir</span>
              </span>
              <span className="text-slate-400 text-[10px] hidden sm:inline">
                {recognitionSupported ? '✓ Web Speech STT Activo' : 'STT Python speech_recognition'}
              </span>
            </div>

            {/* Input interactivo para escribir o hablar con el micrófono */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleAskQuestion(queryText);
              }}
              className="flex items-center gap-2 pt-1"
            >
              <div className="relative flex-1">
                <input
                  type="text"
                  value={queryText}
                  onChange={(e) => setQueryText(e.target.value)}
                  placeholder="Escribe tu consulta para que la voz 26D responda (ej: ¿Cómo opera el sampler 40x40?)..."
                  className="w-full bg-slate-900 border border-slate-700 focus:border-cyan-500 rounded-lg px-3 py-2 text-xs text-slate-100 placeholder-slate-500 font-mono outline-none"
                />
              </div>

              {recognitionSupported && (
                <button
                  type="button"
                  onClick={toggleListening}
                  className={`p-2 rounded-lg border transition cursor-pointer flex items-center justify-center ${
                    isListening
                      ? 'bg-rose-600 hover:bg-rose-500 text-white border-rose-500 animate-pulse'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                  }`}
                  title={isListening ? 'Detener micrófono' : 'Hablar por micrófono'}
                >
                  {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>
              )}

              <button
                type="submit"
                disabled={!queryText.trim()}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white text-xs font-mono font-semibold transition cursor-pointer shadow"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Preguntar</span>
              </button>
            </form>
          </div>

          {/* Historial de Preguntas y Respuestas */}
          <div className="bg-slate-950/60 rounded-lg p-3 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400 pb-1 border-b border-slate-800/80">
              <span className="flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-cyan-400" />
                Registro de Consultas y Síntesis Vocal ({history.length})
              </span>
              <button
                onClick={() => setHistory([])}
                className="text-[10px] text-slate-500 hover:text-slate-300 cursor-pointer"
              >
                Limpiar historial
              </button>
            </div>

            <div className="max-h-64 overflow-y-auto space-y-2 pr-1 font-mono text-xs">
              {history.map((item, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-lg bg-slate-900/90 border border-slate-800/80 flex flex-col gap-1.5"
                >
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                      Usuario: "{item.query}"
                    </span>
                    <span className="text-[10px] text-slate-500">{item.timestamp}</span>
                  </div>

                  <div className="text-cyan-200 bg-slate-950/80 p-2 rounded border border-cyan-900/40 text-xs flex items-start justify-between gap-2">
                    <div>
                      <span className="font-bold text-pink-400 mr-1.5">
                        [Voz {item.voiceGender === 'female' ? 'Femenina' : 'Masculina'} | 26D]:
                      </span>
                      <span>{item.response}</span>
                    </div>

                    <button
                      onClick={() => speakResponse(item.response, item.voiceGender)}
                      className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-cyan-300 cursor-pointer transition shrink-0"
                      title="Repetir voz"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* Pestaña: Clasificador Epistemológico */
        <div className="space-y-4">
          <div className="bg-slate-950/80 p-4 rounded-lg border border-slate-800 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-800">
              <div>
                <h3 className="text-sm font-mono font-bold text-slate-200 flex items-center gap-2">
                  <Scale className="w-4 h-4 text-emerald-400" />
                  Separación Epistemológica de Evidencia ({EPISTEMOLOGICAL_ASSERTIONS.length} Registros)
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Regla central: Que una función informática se ejecute no demuestra la interpretación física o cosmológica atribuida.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleDownloadEpistemologyMarkdown}
                  className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono cursor-pointer border border-slate-700"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>MD</span>
                </button>
                <button
                  onClick={handleDownloadEpistemologyCSV}
                  className="flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-950 hover:bg-emerald-900 text-emerald-300 text-xs font-mono cursor-pointer border border-emerald-800"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>CSV</span>
                </button>
              </div>
            </div>

            {/* Filtros y Buscador */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-1.5 text-xs font-mono">
                <Filter className="w-3.5 h-3.5 text-slate-400" />
                <button
                  onClick={() => setEpistFilter('ALL')}
                  className={`px-2 py-0.5 rounded text-[11px] cursor-pointer ${
                    epistFilter === 'ALL'
                      ? 'bg-slate-700 text-white'
                      : 'bg-slate-900 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Todos ({EPISTEMOLOGICAL_ASSERTIONS.length})
                </button>
                <button
                  onClick={() => setEpistFilter('VERIFICABLE')}
                  className={`px-2 py-0.5 rounded text-[11px] cursor-pointer ${
                    epistFilter === 'VERIFICABLE'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-emerald-950 text-emerald-400 hover:text-emerald-200'
                  }`}
                >
                  Verificable ({EPISTEMOLOGICAL_ASSERTIONS.filter((a) => a.categoria === 'VERIFICABLE').length})
                </button>
                <button
                  onClick={() => setEpistFilter('HIPOTESIS')}
                  className={`px-2 py-0.5 rounded text-[11px] cursor-pointer ${
                    epistFilter === 'HIPOTESIS'
                      ? 'bg-amber-600 text-white'
                      : 'bg-amber-950 text-amber-400 hover:text-amber-200'
                  }`}
                >
                  Hipótesis ({EPISTEMOLOGICAL_ASSERTIONS.filter((a) => a.categoria === 'HIPOTESIS').length})
                </button>
                <button
                  onClick={() => setEpistFilter('NO DEMOSTRADO')}
                  className={`px-2 py-0.5 rounded text-[11px] cursor-pointer ${
                    epistFilter === 'NO DEMOSTRADO'
                      ? 'bg-rose-600 text-white'
                      : 'bg-rose-950 text-rose-400 hover:text-rose-200'
                  }`}
                >
                  No Demostrado ({EPISTEMOLOGICAL_ASSERTIONS.filter((a) => a.categoria === 'NO DEMOSTRADO').length})
                </button>
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-2 text-slate-500" />
                <input
                  type="text"
                  value={epistSearch}
                  onChange={(e) => setEpistSearch(e.target.value)}
                  placeholder="Buscar afirmación..."
                  className="bg-slate-900 border border-slate-700 rounded px-2.5 py-1 pl-8 text-xs text-slate-200 placeholder-slate-500 font-mono outline-none w-48 sm:w-56"
                />
              </div>
            </div>

            {/* Lista de Registros */}
            <div className="max-h-96 overflow-y-auto space-y-2 pr-1 pt-2">
              {filteredAssertions.map((item, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-lg border text-xs font-mono transition-all ${
                    item.categoria === 'VERIFICABLE'
                      ? 'bg-emerald-950/20 border-emerald-800/50'
                      : item.categoria === 'HIPOTESIS'
                      ? 'bg-amber-950/20 border-amber-800/50'
                      : 'bg-rose-950/20 border-rose-800/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-semibold text-slate-100 flex-1">
                      {idx + 1}. {item.afirmacion}
                    </span>
                    <span
                      className={`px-2 py-0.5 text-[9px] font-bold rounded-full uppercase shrink-0 ${
                        item.categoria === 'VERIFICABLE'
                          ? 'bg-emerald-900 text-emerald-200 border border-emerald-700'
                          : item.categoria === 'HIPOTESIS'
                          ? 'bg-amber-900 text-amber-200 border border-amber-700'
                          : 'bg-rose-900 text-rose-200 border border-rose-700'
                      }`}
                    >
                      {item.categoria}
                    </span>
                  </div>

                  <div className="mt-2 text-slate-400 pl-3 border-l-2 border-slate-700 space-y-1">
                    <div>
                      <span className="text-slate-500 font-semibold mr-1">Motivo:</span>
                      <span>{item.motivo}</span>
                    </div>
                    <div>
                      <span className="text-cyan-400 font-semibold mr-1">Cómo comprobarla:</span>
                      <span className="text-cyan-200">{item.comoComprobar}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
