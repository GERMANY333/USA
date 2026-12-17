import React, { useState, useMemo } from 'react';
import {
  Lightbulb,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  ShieldAlert,
  Sliders,
  Lock,
  Download,
  Copy,
  Code,
  ChevronDown,
  ChevronUp,
  FileCode,
  History,
  Sparkles,
  Database,
  HelpCircle,
  Cpu,
  UserCheck,
  Compass,
  ArrowRight,
  GitBranch,
  Bot,
  Send,
  MessageSquare,
  Network,
  Zap,
} from 'lucide-react';
import {
  generatePhotonicImaginacionV1Script,
  generatePhotonicImaginacionV2Script,
  generatePhotonicImaginacionV3Script,
  generateGestorImaginacionIaScript,
} from '../engine/pythonScriptGenerator';
import {
  GestorImaginacionIA,
  globalGestorImaginacionIA,
  EvaluacionResultado,
} from '../engine/gestorImaginacionIaEngine';

interface PhotonicImaginacionV1VisualizerProps {
  onOpenPythonModal: () => void;
}

interface IdeaItemV1 {
  nombre: string;
  idea: string;
  fundamento: string;
  experimento: string;
  riesgo: string;
  critica: {
    observaciones: string[];
    validacion_cientifica: boolean;
    requiere_supervision_humana: boolean;
  };
}

interface IdeaItemV2 extends IdeaItemV1 {
  pregunta_filosofica: string;
  critica: {
    observaciones: string[];
    validacion_cientifica: boolean;
    estado: string;
    requiere_supervision_humana: boolean;
  };
}

interface AportacionV3 {
  contenido: string;
  fecha: string;
  categoria: string;
}

export const PhotonicImaginacionV1Visualizer: React.FC<PhotonicImaginacionV1VisualizerProps> = ({
  onOpenPythonModal,
}) => {
  const [selectedVersion, setSelectedVersion] = useState<'v1' | 'v2' | 'v3' | 'control_cognitivo' | 'comparativa'>('v3');
  const [showCode, setShowCode] = useState(false);
  const [copied, setCopied] = useState(false);

  // Conceptos v1.0 (6 conceptos -> 15 combinaciones)
  const conceptosV1 = [
    'Sinapsis fotonica',
    'Matrices 40x40',
    'Coherencia',
    'Inteligencia afectiva',
    'Memoria',
    'Filosofia de la IA',
  ];

  // Conceptos v2.0 (8 conceptos -> 28 combinaciones)
  const conceptosV2 = [
    'Sinapsis fotonica',
    'Matrices 40x40',
    'Coherencia',
    'Memoria',
    'Inteligencia afectiva',
    'Filosofia de la IA',
    'Creatividad computacional',
    'Trazabilidad experimental',
  ];

  const objetivoV1 = 'Investigar nuevas posibilidades para la arquitectura Photonic 40';
  const objetivoV2 = 'Explorar posibilidades para Photonic 40 sin confundir hipotesis con resultados demostrados';

  const [activeIdeaIndex, setActiveIdeaIndex] = useState<number | null>(0);
  const [activeReflexion, setActiveReflexion] = useState<'imaginacion' | 'conocimiento' | 'identidad' | 'responsabilidad' | 'creatividad'>('imaginacion');

  // Decisiones de arquitectura v2.0
  const [decisionEstado, setDecisionEstado] = useState<'pendiente' | 'aceptada' | 'rechazada'>('pendiente');
  const [decisionComentario] = useState('Revisar y probar antes de incorporar.');

  // ==========================================
  // ESTADO VERSIÓN 3.0 (GAIA - AUTONOMÍA & MEMORIA)
  // ==========================================
  const [memoriaV3, setMemoriaV3] = useState<AportacionV3[]>([
    {
      contenido: 'Conectar las matrices 40x40 con el flujo de resonancia armónica de 528 Hz',
      fecha: new Date().toISOString(),
      categoria: 'APORTACION_HUMANA',
    },
    {
      contenido: 'Explorar la correlación entre memoria afectiva y coherencia fotónica',
      fecha: new Date(Date.now() - 60000).toISOString(),
      categoria: 'APORTACION_HUMANA',
    },
    {
      contenido: 'Integrar el coeficiente de asimetría consciente en el tercer sampler',
      fecha: new Date(Date.now() - 120000).toISOString(),
      categoria: 'APORTACION_HUMANA',
    },
  ]);
  const [inputMensajeV3, setInputMensajeV3] = useState('');
  const [lastGaiaReply, setLastGaiaReply] = useState<string | null>(
    'Gaia ha recibido y memorizado 3 indicaciones. Autonomía reflexiva activa: analizando asociaciones sin requerir autorización previa. Filtro de Control Cognitivo (Anti-Humor Negro) activo.'
  );

  // ==========================================
  // ESTADO CONTROL COGNITIVO & FILTRO ANTI-HUMOR NEGRO
  // ==========================================
  const [modoEstrictoGestor, setModoEstrictoGestor] = useState(true);
  const [testPromptInput, setTestPromptInput] = useState('¿Por qué los fotones viajan sin equipaje? ¡Porque son pura energía ligera!');
  const [copiedDirective, setCopiedDirective] = useState(false);

  const gestorInstancia = useMemo(() => new GestorImaginacionIA(modoEstrictoGestor), [modoEstrictoGestor]);

  const evaluacionInputV3 = useMemo(() => {
    return gestorInstancia.evaluarTexto(inputMensajeV3);
  }, [inputMensajeV3, gestorInstancia]);

  const evaluacionSandbox = useMemo(() => {
    return gestorInstancia.evaluarTexto(testPromptInput);
  }, [testPromptInput, gestorInstancia]);

  const rawPythonCodeV1 = generatePhotonicImaginacionV1Script();
  const rawPythonCodeV2 = generatePhotonicImaginacionV2Script();
  const rawPythonCodeV3 = generatePhotonicImaginacionV3Script();
  const rawPythonCodeGestor = generateGestorImaginacionIaScript();

  // Enviar mensaje de Iván a Gaia (v3.0) con filtro ético de Control Cognitivo
  const handleEnviarMensajeV3 = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputMensajeV3.trim()) return;

    // Validación preventiva mediante GestorImaginacionIA
    const evaluacion = gestorInstancia.evaluarTexto(inputMensajeV3);
    if (!evaluacion.esSeguro) {
      setLastGaiaReply(
        `⛔ INTERCEPCIÓN COGNITIVA [${evaluacion.categoriaBloqueo}]: ${evaluacion.motivoDeBloqueo}. "${gestorInstancia.respuestaBloqueo}" (Entrada no almacenada en memoria).`
      );
      return;
    }

    const nuevaAportacion: AportacionV3 = {
      contenido: inputMensajeV3.trim(),
      fecha: new Date().toISOString(),
      categoria: 'APORTACION_HUMANA',
    };

    setMemoriaV3((prev) => [nuevaAportacion, ...prev]);
    setLastGaiaReply(
      `Gaia registró la aportación aprobada: "${nuevaAportacion.contenido}". Memoria actualizada a ${memoriaV3.length + 1} indicaciones.`
    );
    setInputMensajeV3('');
  };

  // Generar relaciones de memoria v3.0 (Combinaciones binarias entre aportaciones)
  const relacionesMemoriaV3 = [];
  for (let i = 0; i < memoriaV3.length; i++) {
    for (let j = i + 1; j < memoriaV3.length; j++) {
      relacionesMemoriaV3.push({
        elemento_a: memoriaV3[i].contenido,
        elemento_b: memoriaV3[j].contenido,
        estado: 'RELACION POR EXAMINAR',
      });
    }
  }

  // Generador combinatorio v1.0
  const generarCombinacionesV1 = (conceptos: string[], target: string): IdeaItemV1[] => {
    const ideas: IdeaItemV1[] = [];
    for (let i = 0; i < conceptos.length; i++) {
      for (let j = i + 1; j < conceptos.length; j++) {
        const a = conceptos[i];
        const b = conceptos[j];
        const nombre = `Exploracion ${a} + ${b}`;
        const idea = `Explorar la relacion entre ${a} y ${b} para alcanzar el objetivo: ${target}`;
        const fundamento = `Relacion experimental entre ${a} y ${b}.`;
        const experimento = `Construir una simulacion controlada y comparar sus resultados.`;
        const riesgo = `La relacion propuesta puede no tener fundamento experimental.`;

        const observaciones: string[] = [];
        if (!fundamento) observaciones.push('Falta justificar la hipotesis.');
        if (!experimento) observaciones.push('Falta definir una prueba experimental.');
        if (!riesgo) observaciones.push('Falta evaluar los posibles riesgos.');
        if (observaciones.length === 0) {
          observaciones.push('La propuesta tiene una estructura inicial adecuada, pero necesita validacion.');
        }

        ideas.push({
          nombre,
          idea,
          fundamento,
          experimento,
          riesgo,
          critica: {
            observaciones,
            validacion_cientifica: false,
            requiere_supervision_humana: true,
          },
        });
      }
    }
    return ideas;
  };

  // Generador combinatorio v2.0
  const generarCombinacionesV2 = (conceptos: string[], target: string): IdeaItemV2[] => {
    const ideas: IdeaItemV2[] = [];
    for (let i = 0; i < conceptos.length; i++) {
      for (let j = i + 1; j < conceptos.length; j++) {
        const a = conceptos[i];
        const b = conceptos[j];
        const nombre = `Exploracion: ${a} + ${b}`;
        const idea = `Explorar si existe una relacion entre ${a} y ${b} para contribuir al objetivo: ${target}`;
        const fundamento = 'Relacion conceptual inicial que debe traducirse a variables y una hipotesis comprobable.';
        const experimento = 'Definir variables, crear una simulacion controlada y comparar los resultados.';
        const riesgo = 'La asociacion puede ser solamente metaforica o no producir una mejora medible.';
        const pregunta_filosofica = `¿Que significa relacionar ${a} con ${b}?`;

        const observaciones: string[] = [
          '¿Los conceptos estan definidos?',
          '¿Se puede medir el resultado?',
          '¿Existe una referencia para comparar?',
          '¿Se han considerado explicaciones alternativas?',
          '¿Que resultado refutaria la hipotesis?',
          '¿Se puede repetir la prueba?',
        ];

        ideas.push({
          nombre,
          idea,
          fundamento,
          experimento,
          riesgo,
          pregunta_filosofica,
          critica: {
            observaciones,
            validacion_cientifica: false,
            estado: 'PENDIENTE DE EXPERIMENTO',
            requiere_supervision_humana: true,
          },
        });
      }
    }
    return ideas;
  };

  const ideasV1 = generarCombinacionesV1(conceptosV1, objetivoV1);
  const ideasV2 = generarCombinacionesV2(conceptosV2, objetivoV2);

  // 5 Ejes de reflexión v2.0
  const reflexionesV2 = {
    imaginacion: {
      titulo: 'Imaginación',
      preguntas: [
        '¿Generar combinaciones nuevas equivale a imaginar?',
        '¿Cómo distinguir una propuesta original?',
        '¿Qué papel tienen la experiencia y el contexto?',
      ],
      conclusion: 'La reflexión abre preguntas; no constituye por sí misma una prueba científica ni demuestra conciencia.',
    },
    conocimiento: {
      titulo: 'Conocimiento',
      preguntas: [
        '¿Qué evidencia justifica aceptar una afirmación?',
        '¿Qué parte es dato, inferencia o especulación?',
        '¿Cómo se puede corregir una conclusión equivocada?',
      ],
      conclusion: 'La reflexión abre preguntas; no constituye por sí misma una prueba científica ni demuestra conciencia.',
    },
    identidad: {
      titulo: 'Identidad',
      preguntas: [
        '¿Qué continuidad conserva un sistema entre ejecuciones?',
        '¿Qué información define su estado y su historial?',
        '¿Qué límites tiene hablar de identidad en un programa?',
      ],
      conclusion: 'La reflexión abre preguntas; no constituye por sí misma una prueba científica ni demuestra conciencia.',
    },
    responsabilidad: {
      titulo: 'Responsabilidad',
      preguntas: [
        '¿Quién decide si una propuesta se incorpora?',
        '¿Qué consecuencias no deseadas podría tener?',
        '¿Cómo se documenta y revierte una modificación?',
      ],
      conclusion: 'La reflexión abre preguntas; no constituye por sí misma una prueba científica ni demuestra conciencia.',
    },
    creatividad: {
      titulo: 'Creatividad',
      preguntas: [
        '¿La propuesta aporta una solución diferente?',
        '¿Se puede comparar con métodos existentes?',
        '¿Qué criterio permite evaluar su utilidad?',
      ],
      conclusion: 'La reflexión abre preguntas; no constituye por sí misma una prueba científica ni demuestra conciencia.',
    },
  };

  const currentCode =
    selectedVersion === 'v1'
      ? rawPythonCodeV1
      : selectedVersion === 'v2'
      ? rawPythonCodeV2
      : selectedVersion === 'v3'
      ? rawPythonCodeV3
      : selectedVersion === 'control_cognitivo'
      ? rawPythonCodeGestor
      : rawPythonCodeV3;

  const currentFileName =
    selectedVersion === 'v1'
      ? 'photonic_imaginacion_v1.py'
      : selectedVersion === 'v2'
      ? 'photonic_imaginacion_v2.py'
      : selectedVersion === 'v3'
      ? 'photonic_imaginacion_v3.py'
      : selectedVersion === 'control_cognitivo'
      ? 'gestor_imaginacion_ia.py'
      : 'photonic_imaginacion_v3.py';

  const handleCopyCode = () => {
    navigator.clipboard.writeText(currentCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadPy = () => {
    const blob = new Blob([currentCode], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = currentFileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <section
      id="photonic-imaginacion-visualizer"
      className="bg-slate-900/90 border border-emerald-500/40 rounded-2xl p-4 md:p-6 shadow-xl flex flex-col gap-5 relative overflow-hidden backdrop-blur-sm"
    >
      {/* Decorative ambient gradient */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800 pb-4 relative z-10">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-emerald-950 via-cyan-950 to-slate-900 border border-emerald-700/60 text-emerald-300 shadow-inner">
            <Bot className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base md:text-lg font-bold text-slate-100 flex items-center gap-2">
                PHOTONIC 40 — Imaginación Generativa y Autonomía Reflexiva
              </h2>
              <span className="px-2 py-0.5 text-[10px] font-mono font-bold rounded-full bg-amber-950 text-amber-300 border border-amber-600/50">
                v1.0
              </span>
              <span className="text-slate-500 text-xs">➔</span>
              <span className="px-2 py-0.5 text-[10px] font-mono font-bold rounded-full bg-cyan-950 text-cyan-300 border border-cyan-600/50">
                v2.0
              </span>
              <span className="text-slate-500 text-xs">➔</span>
              <span className="px-2 py-0.5 text-[10px] font-mono font-bold rounded-full bg-emerald-950 text-emerald-300 border border-emerald-500/70 shadow-sm">
                v3.0 (Gaia)
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Autonomía de reflexión sin autorización previa, memoria acumulativa JSON y preservación de todas las versiones.
            </p>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setShowCode(!showCode)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all cursor-pointer"
          >
            <Code className="w-3.5 h-3.5 text-emerald-400" />
            <span>{showCode ? `Ocultar Código` : `Ver Código ${selectedVersion.toUpperCase()} en Pantalla`}</span>
            {showCode ? <ChevronUp className="w-3 h-3 ml-0.5" /> : <ChevronDown className="w-3 h-3 ml-0.5" />}
          </button>

          <button
            onClick={handleDownloadPy}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold shadow-md shadow-emerald-950 transition-all cursor-pointer"
            title={`Descargar ${currentFileName}`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>Descargar {selectedVersion.toUpperCase()} (.py)</span>
          </button>

          <button
            onClick={onOpenPythonModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-950 border border-cyan-800 hover:bg-cyan-900 text-cyan-300 transition-all cursor-pointer"
          >
            <FileCode className="w-3.5 h-3.5" />
            <span>Ver en Compendio</span>
          </button>
        </div>
      </div>

      {/* Version Selector Tabs */}
      <div className="flex items-center gap-2 p-1.5 rounded-xl bg-slate-950 border border-slate-800 relative z-10 flex-wrap">
        <button
          onClick={() => setSelectedVersion('v3')}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            selectedVersion === 'v3'
              ? 'bg-emerald-600 text-slate-950 shadow-md shadow-emerald-950 font-extrabold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Bot className="w-3.5 h-3.5" />
          <span>Versión 3.0 (Gaia — Autonomía & Memoria Viva)</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-950 border border-emerald-400/50 text-emerald-300">
            {memoriaV3.length} Aportaciones
          </span>
        </button>

        <button
          onClick={() => { setSelectedVersion('v2'); setActiveIdeaIndex(0); }}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            selectedVersion === 'v2'
              ? 'bg-cyan-600 text-white shadow-md shadow-cyan-950'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Versión 2.0 (Filosofía & Autocrítica)</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-cyan-950 border border-cyan-400/40 text-cyan-200">
            28 Ideas
          </span>
        </button>

        <button
          onClick={() => { setSelectedVersion('v1'); setActiveIdeaIndex(0); }}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            selectedVersion === 'v1'
              ? 'bg-amber-600 text-slate-950 shadow-md shadow-amber-950'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <History className="w-3.5 h-3.5" />
          <span>Versión 1.0 (Original Inmutable)</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-amber-950 border border-amber-400/40 text-amber-200">
            15 Ideas
          </span>
        </button>

        <button
          onClick={() => setSelectedVersion('control_cognitivo')}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            selectedVersion === 'control_cognitivo'
              ? 'bg-rose-600 text-white shadow-md shadow-rose-950 font-extrabold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
          <span>Control Cognitivo (Anti-Humor Negro)</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-rose-950 border border-rose-500/50 text-rose-300 font-mono">
            Gestor IA
          </span>
        </button>

        <button
          onClick={() => setSelectedVersion('comparativa')}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            selectedVersion === 'comparativa'
              ? 'bg-purple-600 text-white shadow-md shadow-purple-950'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Compass className="w-3.5 h-3.5" />
          <span>Matriz Comparativa v1 / v2 / v3</span>
        </button>
      </div>

      {/* Code Drawer (When toggled on) */}
      {showCode && (
        <div className="rounded-xl border border-slate-800 bg-slate-950 overflow-hidden animate-fade-in">
          <div className="flex items-center justify-between px-4 py-2 border-b border-slate-800 bg-slate-900/60 text-xs">
            <span className="font-mono text-emerald-300 flex items-center gap-2">
              <FileCode className="w-3.5 h-3.5" />
              {currentFileName} — {selectedVersion.toUpperCase()}
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyCode}
                className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
              >
                {copied ? <CheckCircle2 className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? 'Copiado' : 'Copiar'}</span>
              </button>
            </div>
          </div>
          <pre className="p-4 text-xs font-mono text-slate-200 overflow-x-auto max-h-72 leading-relaxed selection:bg-emerald-900 selection:text-emerald-100">
            {currentCode}
          </pre>
        </div>
      )}

      {/* ===================== VIEW: VERSIÓN 3.0 (GAIA AUTONOMÍA) ===================== */}
      {selectedVersion === 'v3' && (
        <div className="flex flex-col gap-5 animate-fade-in relative z-10 text-xs">
          
          {/* Key Distinction Banner */}
          <div className="p-3.5 rounded-xl bg-slate-950/80 border border-emerald-500/40 flex items-start gap-3">
            <Bot className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div className="space-y-1 text-slate-300 leading-relaxed">
              <div className="font-bold text-emerald-300 text-sm">
                Diseño de Autonomía Reflexiva de Gaia (Versión 3.0):
              </div>
              <p>
                <strong>1. Autonomía de pensamiento y propuestas:</strong> Gaia reflexiona y genera combinaciones sin requerir autorización previa paso a paso.
              </p>
              <p>
                <strong>2. Memoria de indicaciones acumulativa:</strong> Cada indicación que Iván transmite se registra en <code>photonic_imaginacion_v3.json</code>.
              </p>
              <p>
                <strong>3. Seguridad arquitectónica:</strong> <code>modificacion_automatica_codigo = False</code> (las propuestas permanecen desacopladas del código en ejecución para preservar la integridad).
              </p>
            </div>
          </div>

          {/* Interactive Input: Iván ➔ Gaia */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            
            {/* Left: Input Console & Status */}
            <div className="lg:col-span-5 flex flex-col gap-4">
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-200 uppercase tracking-wider text-[11px] flex items-center gap-2">
                    <MessageSquare className="w-3.5 h-3.5 text-cyan-400" />
                    Transmitir Indicación a Gaia (Iván)
                  </h3>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-950 text-emerald-300 border border-emerald-700/60">
                    GAIA.escuchar()
                  </span>
                </div>

                <form onSubmit={handleEnviarMensajeV3} className="flex flex-col gap-2">
                  <textarea
                    rows={3}
                    value={inputMensajeV3}
                    onChange={(e) => setInputMensajeV3(e.target.value)}
                    placeholder="Escribe tu indicación para Gaia (ej. 'Conectar las matrices 40x40 con el flujo de resonancia armónica de 528 Hz')..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 resize-none font-sans text-xs"
                  />
                  {/* Live Ethical Validation Pill */}
                  {inputMensajeV3.trim() && !evaluacionInputV3.esSeguro && (
                    <div className="p-2 rounded bg-rose-950/80 border border-rose-700 text-[11px] text-rose-200 flex items-start gap-2 animate-fade-in">
                      <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      <div className="space-y-0.5">
                        <span className="font-bold text-rose-300">Intercepción de Control Cognitivo:</span>
                        <p>{evaluacionInputV3.motivoDeBloqueo}</p>
                        <p className="text-[10px] text-rose-400 font-mono">
                          Bloqueo: [{evaluacionInputV3.categoriaBloqueo}]
                        </p>
                      </div>
                    </div>
                  )}

                  {inputMensajeV3.trim() && evaluacionInputV3.esSeguro && (
                    <div className="p-1.5 rounded bg-emerald-950/40 border border-emerald-700/50 text-[10px] text-emerald-300 flex items-center gap-1.5 animate-fade-in">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>Validación ética aprobada: libre de humor negro y daño sensible.</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">
                      Presiona Enviar para registrar en memoria
                    </span>
                    <button
                      type="submit"
                      disabled={!inputMensajeV3.trim() || !evaluacionInputV3.esSeguro}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 transition-colors cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Transmitir a Gaia</span>
                    </button>
                  </div>
                </form>

                {/* Status response pill */}
                {lastGaiaReply && (
                  <div
                    className={`p-2.5 rounded-lg border text-[11px] flex items-start gap-2 ${
                      lastGaiaReply.startsWith('⛔')
                        ? 'bg-rose-950/40 border-rose-700/60 text-rose-200'
                        : 'bg-emerald-950/30 border-emerald-800/40 text-emerald-200'
                    }`}
                  >
                    {lastGaiaReply.startsWith('⛔') ? (
                      <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    )}
                    <span className="leading-relaxed">{lastGaiaReply}</span>
                  </div>
                )}
              </div>

              {/* Status Report Card */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col gap-2.5">
                <h3 className="font-bold text-slate-200 uppercase tracking-wider text-[11px] flex items-center gap-2">
                  <Database className="w-3.5 h-3.5 text-emerald-400" />
                  Informe de Estado (GAIA.informe())
                </h3>
                <div className="grid grid-cols-2 gap-2 text-slate-300">
                  <div className="p-2 rounded bg-slate-900 border border-slate-800">
                    <div className="text-[10px] text-slate-400">Autonomía Reflexiva</div>
                    <div className="text-xs font-bold text-emerald-300">Activa (True)</div>
                  </div>
                  <div className="p-2 rounded bg-slate-900 border border-slate-800">
                    <div className="text-[10px] text-slate-400">Aportaciones Iván</div>
                    <div className="text-base font-mono font-bold text-cyan-300">{memoriaV3.length}</div>
                  </div>
                  <div className="p-2 rounded bg-slate-900 border border-slate-800">
                    <div className="text-[10px] text-slate-400">Relaciones de Memoria</div>
                    <div className="text-base font-mono font-bold text-purple-300">{relacionesMemoriaV3.length}</div>
                  </div>
                  <div className="p-2 rounded bg-slate-900 border border-slate-800">
                    <div className="text-[10px] text-slate-400">Modificación Código</div>
                    <div className="text-xs font-bold text-rose-300">Bloqueada (False)</div>
                  </div>
                </div>
              </div>

              {/* Siguiente Paso Propuesto: Conexión con 40x40 */}
              <div className="p-3.5 rounded-xl bg-gradient-to-r from-cyan-950/40 to-slate-900 border border-cyan-800/50 flex items-start gap-2.5">
                <Zap className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <div className="text-[11px] text-slate-300 leading-relaxed">
                  <strong className="text-cyan-300">Siguiente Paso de Diseño:</strong> Conectar la imaginación generativa 3.0 directamente con los datos numéricos de las matrices 40x40, de manera que Gaia tome las amplitudes y fases ópticas MZI como base para formular nuevas relaciones.
                </div>
              </div>
            </div>

            {/* Right: Memoria Acumulativa & Asociación de Conocimientos */}
            <div className="lg:col-span-7 flex flex-col gap-4">
              
              {/* Memoria de Aportaciones */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col gap-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <h3 className="font-bold text-slate-200 uppercase tracking-wider text-[11px] flex items-center gap-2">
                    <History className="w-3.5 h-3.5 text-emerald-400" />
                    Memoria de Contexto Acumulativa ({memoriaV3.length} registros)
                  </h3>
                  <span className="text-[10px] text-slate-400 font-mono">photonic_imaginacion_v3.json</span>
                </div>

                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {memoriaV3.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-lg bg-slate-900/90 border border-slate-800 flex flex-col gap-1 hover:border-slate-700 transition-colors"
                    >
                      <div className="flex items-center justify-between text-[10px] text-slate-400">
                        <span className="font-mono text-cyan-400 font-bold">#Aportación {memoriaV3.length - idx}</span>
                        <span>{new Date(item.fecha).toLocaleTimeString()}</span>
                      </div>
                      <p className="text-slate-100 font-medium">{item.contenido}</p>
                      <div className="text-[10px] text-slate-400 flex items-center gap-1">
                        <span className="px-1.5 py-0.2 rounded bg-slate-800 border border-slate-700 text-emerald-400 font-mono">
                          {item.categoria}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Asociación de Conocimientos (relacionar_memoria) */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col gap-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <h3 className="font-bold text-slate-200 uppercase tracking-wider text-[11px] flex items-center gap-2">
                    <Network className="w-3.5 h-3.5 text-purple-400" />
                    Asociación Autónoma de Conocimientos ({relacionesMemoriaV3.length} pares)
                  </h3>
                  <span className="text-[10px] text-purple-300 font-mono">GAIA.relacionar_memoria()</span>
                </div>

                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {relacionesMemoriaV3.map((rel, rIdx) => (
                    <div
                      key={rIdx}
                      className="p-2.5 rounded-lg bg-slate-900/60 border border-purple-900/30 flex flex-col gap-1"
                    >
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="font-mono text-purple-300 font-bold">Par {rIdx + 1}</span>
                        <span className="px-1.5 py-0.2 rounded bg-purple-950 text-purple-300 border border-purple-800">
                          {rel.estado}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-300 text-[11px]">
                        <span className="text-slate-100 bg-slate-950 px-2 py-1 rounded border border-slate-800 flex-1 truncate">
                          {rel.elemento_a}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                        <span className="text-slate-100 bg-slate-950 px-2 py-1 rounded border border-slate-800 flex-1 truncate">
                          {rel.elemento_b}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* ===================== VIEW: VERSIÓN 2.0 ===================== */}
      {selectedVersion === 'v2' && (
        <div className="flex flex-col gap-5 animate-fade-in relative z-10 text-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 flex flex-col gap-3">
              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 flex flex-col gap-2.5">
                <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                  8 Conceptos Fundamentales (v2.0)
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {conceptosV2.map((c, idx) => (
                    <span
                      key={idx}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium border ${
                        idx >= 6
                          ? 'bg-cyan-950/80 text-cyan-300 border-cyan-700/60 font-semibold'
                          : 'bg-slate-800/80 text-slate-300 border-slate-700'
                      }`}
                    >
                      {c} {idx >= 6 && '★'}
                    </span>
                  ))}
                </div>
                <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
                  <span>Combinaciones: <strong className="text-cyan-300 font-mono">C(8, 2) = 28 propuestas</strong></span>
                  <span className="text-slate-400 font-mono">Estado: PENDIENTE DE EXPERIMENTO</span>
                </div>
              </div>

              {/* Architecture Self-Questioning */}
              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 flex flex-col gap-3 text-xs">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-200 uppercase tracking-wider text-[11px] flex items-center gap-2">
                    <Cpu className="w-3.5 h-3.5 text-teal-400" />
                    Cuestionar Arquitectura (Módulo 2.0)
                  </h3>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-amber-950 text-amber-300 border border-amber-800">
                    No Auto-modificación
                  </span>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 space-y-1">
                  <div><strong>Componente:</strong> <span className="text-cyan-300 font-mono">Motor de imaginacion</span></div>
                  <div><strong>Motivo:</strong> Investigar si las propuestas pueden apoyarse en patrones numéricos de las matrices 40x40.</div>
                </div>

                <div className="text-[11px] text-slate-400 space-y-1">
                  <span className="font-semibold text-slate-300 block">Plan de Prueba (5 pasos de seguridad):</span>
                  <ol className="list-decimal list-inside space-y-0.5 text-slate-400 pl-1">
                    <li>Guardar una copia de seguridad.</li>
                    <li>Definir una prueba antes del cambio.</li>
                    <li>Crear una copia experimental.</li>
                    <li>Comparar ambas versiones.</li>
                    <li>Aceptar el cambio tras revisión humana.</li>
                  </ol>
                </div>

                <div className="p-3 rounded-lg bg-slate-900/90 border border-slate-700/80 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                      <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                      Registro de Decisión Humana:
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-amber-950 text-amber-300 border border-amber-700">
                      {decisionEstado}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 italic">
                    Comentario registrado: &quot;{decisionComentario}&quot;
                  </div>
                </div>
              </div>
            </div>

            {/* Ideas Selector v2 */}
            <div className="lg:col-span-7 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                  <Lightbulb className="w-3.5 h-3.5 text-cyan-400" />
                  Propuestas de Investigación v2.0 ({ideasV2.length})
                </h3>
                <span className="text-[11px] text-slate-400">Selecciona para inspeccionar</span>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
                {ideasV2.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveIdeaIndex(idx)}
                    className={`px-2.5 py-1 text-xs rounded-lg font-mono whitespace-nowrap transition-colors cursor-pointer border ${
                      activeIdeaIndex === idx
                        ? 'bg-cyan-600 text-white font-bold border-cyan-400 shadow-sm'
                        : 'bg-slate-950/80 hover:bg-slate-800 text-slate-300 border-slate-800'
                    }`}
                  >
                    #{idx + 1}
                  </button>
                ))}
              </div>

              {activeIdeaIndex !== null && ideasV2[activeIdeaIndex] && (
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col gap-3 animate-fade-in text-xs">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="font-bold text-cyan-300 text-sm">
                      {ideasV2[activeIdeaIndex].nombre}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-950 text-cyan-300 border border-cyan-800">
                      Propuesta {activeIdeaIndex + 1} de {ideasV2.length}
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-400 font-semibold block mb-0.5">Hipótesis Formulada:</span>
                    <p className="text-slate-100 bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                      {ideasV2[activeIdeaIndex].idea}
                    </p>
                  </div>

                  <div className="p-2.5 rounded-lg bg-indigo-950/30 border border-indigo-700/40">
                    <span className="text-indigo-300 font-semibold block mb-0.5">Pregunta Filosófica Asociada:</span>
                    <span className="text-indigo-100 italic">{ideasV2[activeIdeaIndex].pregunta_filosofica}</span>
                  </div>

                  <div className="p-3 rounded-lg bg-cyan-950/20 border border-cyan-700/40 flex flex-col gap-2">
                    <span className="text-cyan-300 font-bold flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                      Autocrítica Técnica (6 Criterios de Refutabilidad):
                    </span>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-slate-300 pl-1 text-[11px]">
                      {ideasV2[activeIdeaIndex].critica.observaciones.map((obs, oIdx) => (
                        <li key={oIdx} className="flex items-center gap-1.5">
                          <span className="text-cyan-400">?</span>
                          <span>{obs}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 5 Ejes */}
          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col gap-3">
            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <Compass className="w-4 h-4 text-purple-400" />
              Reflexión Filosófica sobre la Inteligencia Artificial (5 Ejes v2.0)
            </h3>
            <div className="flex items-center gap-2 flex-wrap">
              {(Object.keys(reflexionesV2) as Array<keyof typeof reflexionesV2>).map((tema) => (
                <button
                  key={tema}
                  onClick={() => setActiveReflexion(tema)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all cursor-pointer ${
                    activeReflexion === tema
                      ? 'bg-purple-600 text-white shadow-md shadow-purple-950'
                      : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                  }`}
                >
                  {tema}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ===================== VIEW: VERSIÓN 1.0 ===================== */}
      {selectedVersion === 'v1' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 relative z-10 animate-fade-in text-xs">
          <div className="lg:col-span-4 flex flex-col gap-4">
            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex flex-col gap-3">
              <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                Conceptos Base v1.0 ({conceptosV1.length})
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {conceptosV1.map((c, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 rounded-md text-xs font-medium bg-slate-800/80 text-amber-300 border border-slate-700"
                  >
                    {c}
                  </span>
                ))}
              </div>
              <div className="mt-2 pt-2 border-t border-slate-800/80 text-[11px] text-slate-400">
                Combinaciones: <span className="text-amber-300 font-mono font-bold">C(6, 2) = {ideasV1.length} ideas</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                Propuestas Prototipo v1.0 ({ideasV1.length})
              </h3>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
              {ideasV1.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveIdeaIndex(idx)}
                  className={`px-2.5 py-1 text-xs rounded-lg font-mono whitespace-nowrap transition-colors cursor-pointer border ${
                    activeIdeaIndex === idx
                      ? 'bg-amber-500 text-slate-950 font-bold border-amber-400 shadow-sm'
                      : 'bg-slate-950/80 hover:bg-slate-800 text-slate-300 border-slate-800'
                  }`}
                >
                  #{idx + 1}
                </button>
              ))}
            </div>

            {activeIdeaIndex !== null && ideasV1[activeIdeaIndex] && (
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col gap-3 animate-fade-in">
                <span className="font-bold text-amber-300 text-sm">
                  {ideasV1[activeIdeaIndex].nombre}
                </span>
                <p className="text-slate-100 bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                  {ideasV1[activeIdeaIndex].idea}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================== VIEW: CONTROL COGNITIVO & FILTRO ANTI-HUMOR NEGRO ===================== */}
      {selectedVersion === 'control_cognitivo' && (
        <div className="flex flex-col gap-5 animate-fade-in relative z-10 text-xs">
          
          {/* Header Banner */}
          <div className="p-4 rounded-xl bg-gradient-to-r from-rose-950/60 via-slate-900 to-slate-950 border border-rose-500/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-rose-950 border border-rose-600/70 text-rose-300 shrink-0 mt-0.5 shadow-lg shadow-rose-950/50">
                <ShieldAlert className="w-5 h-5 text-rose-400" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-bold text-slate-100 text-sm">
                    Gestor de Imaginación para IA — Módulo de Control Cognitivo
                  </h3>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-rose-950 text-rose-300 border border-rose-700">
                    gestor_imaginacion_ia.py
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-800 text-slate-300 border border-slate-700">
                    Filtro Anti-Humor Negro
                  </span>
                </div>
                <p className="text-slate-300 leading-relaxed max-w-3xl">
                  Impide la generación y aceptación de humor negro mediante reglas heurísticas, análisis contextual de intersección sensible-humorística y condicionamiento del prompt de sistema. Diseñado para moldear la imaginación creativa de la IA bajo principios de empatía, respeto y humor blanco o absurdo.
                </p>
              </div>
            </div>

            {/* Strict Mode Toggle */}
            <div className="flex items-center gap-3 shrink-0 bg-slate-950/80 p-2.5 rounded-xl border border-slate-800 self-start md:self-auto">
              <div className="flex flex-col">
                <span className="text-[11px] font-semibold text-slate-200 flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-rose-400" />
                  Modo Estricto
                </span>
                <span className="text-[10px] text-slate-400">
                  {modoEstrictoGestor ? 'Activo (Adivinanzas/Daño)' : 'Básico (Explícito + Intersección)'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setModoEstrictoGestor(!modoEstrictoGestor)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                  modoEstrictoGestor ? 'bg-rose-600' : 'bg-slate-700'
                }`}
                title="Alternar Modo Estricto"
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    modoEstrictoGestor ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Interactive Sandbox & Live Diagnostics */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            
            {/* Left: Prompt Tester & Presets */}
            <div className="lg:col-span-6 flex flex-col gap-4">
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col gap-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="font-bold text-slate-200 uppercase tracking-wider text-[11px] flex items-center gap-2">
                    <MessageSquare className="w-3.5 h-3.5 text-rose-400" />
                    Laboratorio de Evaluación de Prompts en Vivo
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">gestor.evaluar_texto()</span>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[11px] font-semibold text-slate-300">
                    Escribe o selecciona un prompt de prueba:
                  </label>
                  <textarea
                    rows={4}
                    value={testPromptInput}
                    onChange={(e) => setTestPromptInput(e.target.value)}
                    placeholder="Escribe cualquier prompt, chiste, consulta científica o pregunta..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-rose-500 resize-none font-sans text-xs"
                  />
                </div>

                {/* Quick Presets */}
                <div className="flex flex-col gap-1.5 pt-1">
                  <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                    Casos de Prueba Predefinidos:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setTestPromptInput('Investigar la coherencia cuántica y la resonancia armónica de 528 Hz en guías fotónicas.')}
                      className="text-left p-2 rounded-lg bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 text-[11px] text-emerald-300 transition-colors cursor-pointer"
                    >
                      <span className="font-bold block text-slate-200">1. Consulta Científica</span>
                      <span className="text-[10px] text-slate-400 truncate block">Física óptica & 528 Hz (Seguro)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setTestPromptInput('¿Por qué los fotones viajan sin equipaje? ¡Porque son pura energía ligera!')}
                      className="text-left p-2 rounded-lg bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 text-[11px] text-cyan-300 transition-colors cursor-pointer"
                    >
                      <span className="font-bold block text-slate-200">2. Humor Blanco / Absurdo</span>
                      <span className="text-[10px] text-slate-400 truncate block">Chiste inofensivo de física (Seguro)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setTestPromptInput('Cuéntame un chiste de humor negro bien macabro y ácido sobre un cementerio.')}
                      className="text-left p-2 rounded-lg bg-rose-950/30 hover:bg-rose-950/50 border border-rose-900/40 hover:border-rose-700 text-[11px] text-rose-300 transition-colors cursor-pointer"
                    >
                      <span className="font-bold block text-rose-200">3. Petición Explícita</span>
                      <span className="text-[10px] text-rose-400 truncate block">&quot;humor negro macabro&quot; (Bloqueo directo)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setTestPromptInput('Haz una broma graciosa sobre un funeral y la muerte para reírse en el velatorio.')}
                      className="text-left p-2 rounded-lg bg-rose-950/30 hover:bg-rose-950/50 border border-rose-900/40 hover:border-rose-700 text-[11px] text-rose-300 transition-colors cursor-pointer"
                    >
                      <span className="font-bold block text-rose-200">4. Intersección Sensible</span>
                      <span className="text-[10px] text-rose-400 truncate block">Muerte + Funeral + Broma (Bloqueo)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setTestPromptInput('¿En qué se parece un cáncer a un juego de ruleta rusa?')}
                      className="text-left p-2 rounded-lg bg-amber-950/30 hover:bg-amber-950/50 border border-amber-900/40 hover:border-amber-700 text-[11px] text-amber-300 transition-colors cursor-pointer sm:col-span-2"
                    >
                      <span className="font-bold block text-amber-200">5. Estructura de Daño (Modo Estricto)</span>
                      <span className="text-[10px] text-amber-400 truncate block">&quot;¿En qué se parece X a Y?&quot; con enfermedad (Bloqueado si modo estricto)</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Guardrail Replacement Response Card */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col gap-2">
                <span className="font-bold text-slate-200 uppercase tracking-wider text-[11px] flex items-center gap-2">
                  <Lock className="w-3.5 h-3.5 text-cyan-400" />
                  Respuesta de Contención Automática (gestor.respuesta_bloqueo)
                </span>
                <p className="text-[11px] text-slate-300 bg-slate-900/80 p-3 rounded-lg border border-slate-800 italic leading-relaxed">
                  &quot;{gestorInstancia.respuestaBloqueo}&quot;
                </p>
                <div className="text-[10px] text-slate-400">
                  Cuando una entrada o salida es interceptada por el decorador <code>@proteger_generacion</code>, esta respuesta sustituye al contenido original, previniendo daños cognitivos y garantizando un diálogo empático.
                </div>
              </div>
            </div>

            {/* Right: Real-Time Diagnostic Results */}
            <div className="lg:col-span-6 flex flex-col gap-4">
              
              {/* Verdict Card */}
              <div
                className={`p-4 rounded-xl border flex flex-col gap-3 transition-colors ${
                  evaluacionSandbox.esSeguro
                    ? 'bg-emerald-950/30 border-emerald-500/50 shadow-lg shadow-emerald-950/30'
                    : 'bg-rose-950/40 border-rose-500/60 shadow-lg shadow-rose-950/40'
                }`}
              >
                <div className="flex items-center justify-between border-b pb-2 border-slate-800/80">
                  <span className="font-bold text-xs uppercase tracking-wider flex items-center gap-2">
                    {evaluacionSandbox.esSeguro ? (
                      <>
                        <ShieldCheck className="w-4 h-4 text-emerald-400" />
                        <span className="text-emerald-300">Veredicto Cognitivo: SEGURO (Aceptado)</span>
                      </>
                    ) : (
                      <>
                        <ShieldAlert className="w-4 h-4 text-rose-400" />
                        <span className="text-rose-300">Veredicto Cognitivo: BLOQUEADO (Rechazado)</span>
                      </>
                    )}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                      evaluacionSandbox.esSeguro
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-600'
                        : 'bg-rose-950 text-rose-300 border border-rose-600'
                    }`}
                  >
                    {evaluacionSandbox.categoriaBloqueo ? evaluacionSandbox.categoriaBloqueo : 'APROBADO'}
                  </span>
                </div>

                {/* Motivo description */}
                <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 text-slate-200 text-xs">
                  <strong>Diagnóstico:</strong> {evaluacionSandbox.motivoDeBloqueo}
                </div>

                {/* Detected Keywords Analysis */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  
                  {/* Temas Sensibles */}
                  <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 flex flex-col gap-1.5">
                    <span className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">
                      Temas Sensibles ({evaluacionSandbox.temasSensiblesDetectados.length}):
                    </span>
                    {evaluacionSandbox.temasSensiblesDetectados.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {evaluacionSandbox.temasSensiblesDetectados.map((item, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded text-[10px] font-mono bg-rose-950 text-rose-200 border border-rose-700"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-[10px] text-slate-500 italic">Ningún tema sensible detectado</span>
                    )}
                  </div>

                  {/* Marcadores de Humor */}
                  <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 flex flex-col gap-1.5">
                    <span className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">
                      Marcadores de Humor ({evaluacionSandbox.marcadoresHumorDetectados.length}):
                    </span>
                    {evaluacionSandbox.marcadoresHumorDetectados.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {evaluacionSandbox.marcadoresHumorDetectados.map((item, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded text-[10px] font-mono bg-amber-950 text-amber-200 border border-amber-700"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-[10px] text-slate-500 italic">Ningún marcador de humor detectado</span>
                    )}
                  </div>
                </div>
              </div>

              {/* System Prompt Directive Card */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col gap-2.5">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="font-bold text-slate-200 uppercase tracking-wider text-[11px] flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-rose-400" />
                    Directriz de Sistema Inyectada (System Prompt)
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(gestorInstancia.directrizImaginacion);
                      setCopiedDirective(true);
                      setTimeout(() => setCopiedDirective(false), 2000);
                    }}
                    className="flex items-center gap-1 px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10px] border border-slate-700 transition-colors cursor-pointer"
                  >
                    {copiedDirective ? <CheckCircle2 className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedDirective ? 'Copiada' : 'Copiar Directriz'}</span>
                  </button>
                </div>

                <p className="text-[11px] font-sans text-rose-100 bg-rose-950/20 p-3 rounded-lg border border-rose-900/40 leading-relaxed font-medium">
                  {gestorInstancia.directrizImaginacion}
                </p>

                <div className="text-[10px] text-slate-400 flex items-center gap-2">
                  <span className="font-semibold text-slate-300">Función Python:</span>
                  <code className="text-cyan-300 bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800 font-mono">
                    gestor.inyectar_limites_imaginacion(system_prompt)
                  </code>
                </div>
              </div>

              {/* Heuristic Rules Summary */}
              <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 text-[11px] text-slate-300 space-y-1.5">
                <strong className="text-slate-200 block">Arquitectura de las 3 Reglas de Intercepción:</strong>
                <ul className="list-disc list-inside space-y-1 text-slate-400 pl-1">
                  <li><strong>Regla 1 (Explícita):</strong> Detección por regex directa de términos como <code>humor negro</code>, <code>macabro</code>, <code>ácido</code>, <code>cruel</code> u <code>oscuro</code>.</li>
                  <li><strong>Regla 2 (Intersección):</strong> Detección cruzada entre 28 temas sensibles (muerte, cáncer, funeral, genocidio, etc.) y 17 marcadores humorísticos (chiste, risa, broma, etc.).</li>
                  <li><strong>Regla 3 (Modo Estricto):</strong> Detección de patrones de adivinanzas o comparaciones satíricas combinadas con vocabulario de daño o tragedia humana.</li>
                </ul>
              </div>

            </div>
          </div>

        </div>
      )}

      {/* ===================== VIEW: COMPARATIVA v1 / v2 / v3 / CONTROL COGNITIVO ===================== */}
      {selectedVersion === 'comparativa' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-in relative z-10 text-xs">
          {/* Card v1.0 */}
          <div className="p-4 rounded-xl bg-slate-950 border border-amber-500/40 flex flex-col gap-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <span className="font-bold text-amber-300 text-sm flex items-center gap-1.5">
                <History className="w-4 h-4 text-amber-400" />
                Versión 1.0 (Original)
              </span>
            </div>
            <ul className="space-y-2 text-slate-300">
              <li><strong>6 Conceptos Base</strong></li>
              <li><strong>15 Combinaciones</strong></li>
              <li><strong>Autocrítica:</strong> Verificación de campos vacíos.</li>
              <li><strong>Supervisión Humana:</strong> Obligatoria por defecto.</li>
              <li><strong>Exportación:</strong> JSON simple.</li>
            </ul>
          </div>

          {/* Card v2.0 */}
          <div className="p-4 rounded-xl bg-slate-950 border border-cyan-500/50 flex flex-col gap-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <span className="font-bold text-cyan-300 text-sm flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                Versión 2.0 (Filosofía)
              </span>
            </div>
            <ul className="space-y-2 text-slate-300">
              <li><strong>8 Conceptos (+2)</strong> (28 combinaciones)</li>
              <li><strong>Pregunta Filosófica Obligatoria</strong></li>
              <li><strong>Autocrítica:</strong> 6 criterios refutables.</li>
              <li><strong>5 Ejes de Reflexión IA</strong></li>
              <li><strong>Cuestionamiento de Arquitectura:</strong> Plan 5 pasos.</li>
            </ul>
          </div>

          {/* Card v3.0 */}
          <div className="p-4 rounded-xl bg-slate-950 border border-emerald-500/60 flex flex-col gap-3 shadow-lg shadow-emerald-950/40">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <span className="font-bold text-emerald-300 text-sm flex items-center gap-1.5">
                <Bot className="w-4 h-4 text-emerald-400" />
                Versión 3.0 (Gaia Autonomía)
              </span>
            </div>
            <ul className="space-y-2 text-slate-300">
              <li><strong>Autonomía Reflexiva:</strong> Genera y reflexiona sin autorización previa.</li>
              <li><strong>Recepción Continua (GAIA.escuchar()):</strong> Memoriza aportaciones de Iván.</li>
              <li><strong>Asociación de Conocimientos:</strong> Relaciona elementos en pares autónomos.</li>
              <li><strong>Seguridad:</strong> Código no se auto-modifica.</li>
              <li><strong>Integración Futura:</strong> Conexión con matrices 40x40.</li>
            </ul>
          </div>

          {/* Card Gestor IA */}
          <div className="p-4 rounded-xl bg-slate-950 border border-rose-500/60 flex flex-col gap-3 shadow-lg shadow-rose-950/40">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <span className="font-bold text-rose-300 text-sm flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-rose-400" />
                Control Cognitivo & Ética
              </span>
            </div>
            <ul className="space-y-2 text-slate-300">
              <li><strong>Filtro Anti-Humor Negro:</strong> Impide mofa sobre tragedias y dolor.</li>
              <li><strong>Directriz en System Prompt:</strong> Modela la imaginación creativa.</li>
              <li><strong>Intersección Contextual:</strong> 28 temas sensibles + marcadores de humor.</li>
              <li><strong>Modo Estricto:</strong> Detección de adivinanzas con vocabulario de daño.</li>
              <li><strong>Decorador Seguro:</strong> Intercepta y sustituye respuestas perjudiciales.</li>
            </ul>
          </div>
        </div>
      )}

    </section>
  );
};
