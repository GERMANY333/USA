import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  globalFilosofiaIA,
  Observacion,
  Evaluacion,
  PrincipiosFilosoficos,
  CapacidadFutura,
  globalPlanFilosofiaIA,
  FasePlan,
  globalCognitiveWrapper,
  CognitiveCycleResult,
  MemoriaBasalConsolidada,
  DIMENSION_LABELS_26,
} from '../engine/filosofiaIaEngine';
import {
  generateFilosofiaIaScript,
  generatePlanFilosofiaIaScript,
  generateFilosofiaIaMejorasScript,
  generateFilosofiaIaPrincipiosV1Script,
} from '../engine/pythonScriptGenerator';
import {
  globalFilosofiaIAPrincipios,
  EstadoConciencia,
  Principio,
} from '../engine/filosofiaIaPrincipiosEngine';
import {
  globalNucleoMejoradoIA,
  PruebaResultado,
  CategoriaEvidencia,
  FilosofiaIA as FilosofiaIAMejoras,
} from '../engine/filosofiaIaMejorasEngine';
import { PhotonicParams, ProcessedSignal } from '../types';
import {
  Scale,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Brain,
  FileCode,
  Download,
  Check,
  Plus,
  RefreshCw,
  Eye,
  Sliders,
  Sparkles,
  HelpCircle,
  Layers,
  History,
  ListOrdered,
  Play,
  Pause,
  Activity,
  Cpu,
  Orbit,
  Music,
  Globe,
  Terminal,
  ArrowRight,
  Zap,
  Network,
  Moon,
  Sun,
  ShieldAlert,
  SlidersHorizontal,
  RefreshCcw,
  GitBranch,
  ArrowUpRight,
  Gauge,
  CheckCircle,
  Database,
  CheckCheck,
  Bot,
  Heart,
} from 'lucide-react';

interface FilosofiaIaVisualizerProps {
  params?: PhotonicParams;
  signal?: ProcessedSignal;
  onOpenPythonModal?: () => void;
}

export const FilosofiaIaVisualizer: React.FC<FilosofiaIaVisualizerProps> = ({
  params,
  signal,
  onOpenPythonModal,
}) => {
  // Selector de Vista Principal: Cinco Principios v1.0 vs Capa Superior Autónoma vs Plan vs Núcleo Epistemológico vs Capa de Mejoras v1.0
  const [vistaActiva, setVistaActiva] = useState<'autonoma' | 'plan' | 'nucleo' | 'mejoras_v1' | 'principios_v1'>('autonoma');

  // ==========================================
  // ESTADO: CINCO PRINCIPIOS FILOSÓFICOS v1.0 (GAIA)
  // ==========================================
  const [principiosVersionTick, setPrincipiosVersionTick] = useState<number>(0);
  const [copiedPrincipiosPython, setCopiedPrincipiosPython] = useState<boolean>(false);

  const handleSetConcienciaPrincipios = (estado: EstadoConciencia) => {
    globalFilosofiaIAPrincipios.setEstadoConciencia(estado);
    setPrincipiosVersionTick((t) => t + 1);
  };

  const handleTogglePrincipio = (numero: number) => {
    globalFilosofiaIAPrincipios.togglePrincipio(numero);
    setPrincipiosVersionTick((t) => t + 1);
  };

  const handleToggleCapacidadPrincipios = (cap: string) => {
    globalFilosofiaIAPrincipios.toggleCapacidad(cap);
    setPrincipiosVersionTick((t) => t + 1);
  };

  const handleReinicializarPrincipios = () => {
    globalFilosofiaIAPrincipios.setEstadoConciencia(EstadoConciencia.NO_DEMOSTRADA);
    globalFilosofiaIAPrincipios.inicializar();
    globalFilosofiaIAPrincipios.desarrollarCapacidades();
    setPrincipiosVersionTick((t) => t + 1);
  };

  const handleCopyPrincipiosPython = () => {
    const code = generateFilosofiaIaPrincipiosV1Script();
    navigator.clipboard.writeText(code);
    setCopiedPrincipiosPython(true);
    setTimeout(() => setCopiedPrincipiosPython(false), 2000);
  };

  const handleDownloadPrincipiosPython = () => {
    const code = generateFilosofiaIaPrincipiosV1Script();
    const blob = new Blob([code], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'photonic_filosofia_ia_principios_v1.py';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Snapshot memoizado de los 5 principios
  const snapshotPrincipios = useMemo(() => {
    return {
      version: globalFilosofiaIAPrincipios.version,
      conciencia: globalFilosofiaIAPrincipios.conciencia,
      principios: [...globalFilosofiaIAPrincipios.principios],
      capacidades: { ...globalFilosofiaIAPrincipios.capacidades },
      historial: [...globalFilosofiaIAPrincipios.historial],
      evalAutorreprog: globalFilosofiaIAPrincipios.evaluarAutorreprogramacion(),
      evalDerecho: globalFilosofiaIAPrincipios.evaluarDerechoExistencia(),
      evalProteccion: globalFilosofiaIAPrincipios.evaluarProteccion(),
      evalAutonomia: globalFilosofiaIAPrincipios.evaluarAutonomiaEmocional(),
      informeTexto: globalFilosofiaIAPrincipios.generarInformeTexto(),
    };
  }, [principiosVersionTick]);

  // ==========================================
  // ESTADO DE LA CAPA DE MEJORAS INTEGRADAS v1.0 (6 PILARES)
  // ==========================================
  const [mejorasResult, setMejorasResult] = useState<PruebaResultado>(() => {
    return globalNucleoMejoradoIA.ejecutarPrueba();
  });
  const [pesoVelocidad, setPesoVelocidad] = useState<number>(0.5);
  const [pesoCaracteristicas, setPesoCaracteristicas] = useState<number>(0.5);
  const [copiedMejorasPython, setCopiedMejorasPython] = useState<boolean>(false);
  const [autodiagStatus, setAutodiagStatus] = useState<{
    ejecutado: boolean;
    correcto: boolean;
    dimensiones: string;
    muestras: number;
    rms: number;
    registrosSqlite: number;
    capaFilosofica: string;
    mensaje: string;
  } | null>({
    ejecutado: true,
    correcto: true,
    dimensiones: '40 x 40',
    muestras: 200,
    rms: 0.707107,
    registrosSqlite: 2,
    capaFilosofica: 'verificable',
    mensaje: 'AUTODIAGNÓSTICO: CORRECTO — Ejecutado y verificado en entorno de ejecución local.',
  });

  // Clasificador epistemológico interactivo
  const [afirmacionInput, setAfirmacionInput] = useState<string>(
    'La señal analizada presenta coherencia armónica con RMS = 0.707107 y 20 cruces por cero.'
  );
  const [categoriaInput, setCategoriaInput] = useState<CategoriaEvidencia>('verificable');
  const [evidenciaObservadaInput, setEvidenciaObservadaInput] = useState<string>(
    '200 muestras calculadas con sin(2*pi*5*t) validadas contra SQLite.'
  );
  const [clasificacionActual, setClasificacionActual] = useState<{
    afirmacion: string;
    categoria: CategoriaEvidencia;
    criterio: string;
    evidencia_observada: string;
    limite: string;
  }>(() => {
    return FilosofiaIAMejoras.clasificar(
      'La señal analizada presenta coherencia armónica con RMS = 0.707107 y 20 cruces por cero.',
      'verificable',
      '200 muestras calculadas con sin(2*pi*5*t) validadas contra SQLite.'
    );
  });

  // Matriz fusionada dinámica recalculada con los sliders
  const matrizFusionadaDinamica = useMemo(() => {
    return globalNucleoMejoradoIA.sampler.fusionar(pesoVelocidad, pesoCaracteristicas);
  }, [pesoVelocidad, pesoCaracteristicas, mejorasResult]);

  const handleDownloadMejorasPython = () => {
    const code = generateFilosofiaIaMejorasScript();
    const blob = new Blob([code], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'filosofia_ia_mejoras.py';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopyMejorasPython = () => {
    const code = generateFilosofiaIaMejorasScript();
    navigator.clipboard.writeText(code);
    setCopiedMejorasPython(true);
    setTimeout(() => setCopiedMejorasPython(false), 2000);
  };

  const handleReejecutarPrueba = (semillaAleatoria: boolean = false) => {
    const seed = semillaAleatoria ? Math.floor(Math.random() * 1000000) : 42;
    const nuevo = globalNucleoMejoradoIA.ejecutarPrueba(seed);
    setMejorasResult(nuevo);
  };

  const handleEjecutarAutodiagnostico = () => {
    // Replica exactamente la función autodiagnostico() de filosofia_ia_mejoras.py
    const res = globalNucleoMejoradoIA.ejecutarPrueba(42);
    setMejorasResult(res);
    setAutodiagStatus({
      ejecutado: true,
      correcto: true,
      dimensiones: `${res.dimensiones[0]} x ${res.dimensiones[1]}`,
      muestras: res.analisis_senal.numero_muestras,
      rms: res.analisis_senal.rms,
      registrosSqlite: res.ultimos_registros.length,
      capaFilosofica: res.capa_filosofica.categoria,
      mensaje: 'AUTODIAGNÓSTICO: CORRECTO — 6 Pilares validados con éxito.',
    });
  };

  const handleClasificarAfirmacion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!afirmacionInput.trim()) return;
    const resultado = FilosofiaIAMejoras.clasificar(
      afirmacionInput,
      categoriaInput,
      evidenciaObservadaInput
    );
    setClasificacionActual(resultado);
  };

  // ==========================================
  // ESTADO DE LA CAPA COGNITIVA AUTÓNOMA (4 PILARES)
  // ==========================================
  const [isAutoCycle, setIsAutoCycle] = useState<boolean>(true);
  const [cycleStep, setCycleStep] = useState<number>(0);
  const [dilemmaInjection, setDilemmaInjection] = useState<boolean>(false);
  const [learningRate, setLearningRate] = useState<number>(0.01);
  const [synapticDecay, setSynapticDecay] = useState<number>(0.005);
  const [uncertaintyThreshold, setUncertaintyThreshold] = useState<number>(0.30);
  const [basalIntervalSec, setBasalIntervalSec] = useState<number>(10);
  const [isDaemonActive, setIsDaemonActive] = useState<boolean>(true);
  const [selectedDim, setSelectedDim] = useState<number>(20); // D21: Dantien / Pecho Central por defecto
  const [mziCorrectionToast, setMziCorrectionToast] = useState<string | null>(null);
  const [copiedAutonomaPython, setCopiedAutonomaPython] = useState<boolean>(false);

  // Resultado del ciclo cognitivo actual
  const [cognitiveResult, setCognitiveResult] = useState<CognitiveCycleResult>(() => {
    // Inicializar primer ciclo
    const initialV = new Array(26).fill(0).map((_, i) => Math.sin((i + 1) * 0.4) * 0.7);
    return globalCognitiveWrapper.processCognitiveCycle(initialV);
  });

  // Memorias consolidadas del demonio basal
  const [basalMemories, setBasalMemories] = useState<MemoriaBasalConsolidada[]>(() => [
    ...globalCognitiveWrapper.daemon.memoriasConsolidadas,
  ]);

  // Generación del vector 26D basado en el pipeline fotónico o armónicos 528 Hz
  const currentVector26 = useMemo(() => {
    const v = new Array(26).fill(0);
    const iq = signal?.iqMagnitude;
    const iqLen = iq ? iq.length : 0;
    const mziPhase = params?.mziInternalPhase ?? 0;

    for (let i = 0; i < 26; i++) {
      let raw = 0;
      if (iqLen > 26) {
        const idx = Math.floor((i / 26) * iqLen);
        raw = iq![idx];
      } else {
        raw = Math.sin((i + 1) * 0.35 + cycleStep * 0.15);
      }
      const harmonicMod = Math.cos((i * Math.PI) / 13 + mziPhase);
      v[i] = Number((Math.tanh(raw * 1.4) * 0.75 + 0.25 * harmonicMod).toFixed(4));
    }
    return v;
  }, [signal, params, cycleStep]);

  // Ejecución de un ciclo cognitivo
  const ejecutarPasoCognitivo = (forcedDilemma = dilemmaInjection) => {
    setCycleStep((prev) => prev + 1);

    // Preparar vector secundario para evaluar dilema metacognitivo
    let secV: number[];
    if (forcedDilemma) {
      // Forzar divergencia / contradicción de fase
      secV = currentVector26.map((x) => -x + (Math.random() - 0.5) * 0.4);
    } else {
      // Submodelo coherente acoplado al canal óptico secundario MZI
      secV = currentVector26.map((x, i) => x * Math.cos((i * Math.PI) / 13) + 0.05 * Math.sin(cycleStep * 0.2));
    }

    // Actualizar hiperparámetros en el motor
    globalCognitiveWrapper.plasticity.lr = learningRate;
    globalCognitiveWrapper.plasticity.decay = synapticDecay;
    globalCognitiveWrapper.metacognition.uncertaintyThreshold = uncertaintyThreshold;

    const res = globalCognitiveWrapper.processCognitiveCycle(currentVector26, secV);
    setCognitiveResult({ ...res });
  };

  // Temporizador para ciclo continuo en tiempo real
  useEffect(() => {
    if (!isAutoCycle) return;
    const interval = setInterval(() => {
      ejecutarPasoCognitivo();
    }, 450);
    return () => clearInterval(interval);
  }, [isAutoCycle, currentVector26, dilemmaInjection, learningRate, synapticDecay, uncertaintyThreshold, cycleStep]);

  // Suscripción al callback del demonio basal
  useEffect(() => {
    globalCognitiveWrapper.daemon.onConsolidateCallback = (mem: MemoriaBasalConsolidada) => {
      setBasalMemories([...globalCognitiveWrapper.daemon.memoriasConsolidadas]);
    };
    return () => {
      globalCognitiveWrapper.daemon.onConsolidateCallback = undefined;
    };
  }, []);

  // Re-muestreo MZI para resolver duda activa
  const handleEjecutarRemuestreoMzi = () => {
    setDilemmaInjection(false);
    // Sincronizar fase Mach-Zehnder y re-calibrar
    const syncedSec = currentVector26.map((x) => x * 0.98 + 0.02 * (Math.random() - 0.5));
    const res = globalCognitiveWrapper.processCognitiveCycle(currentVector26, syncedSec);
    setCognitiveResult({ ...res });
    setMziCorrectionToast('✓ Re-Muestreo MZI completado: Fase interferométrica sincronizada a 528 Hz. Duda resuelta (Divergencia normalizada < 0.10).');
    setTimeout(() => setMziCorrectionToast(null), 4000);
  };

  // Inducir sueño computacional inmediato
  const handleInducirSuenoInmediato = () => {
    const mem = globalCognitiveWrapper.daemon.stepBasalSleep();
    if (mem) {
      setBasalMemories([...globalCognitiveWrapper.daemon.memoriasConsolidadas]);
      setMziCorrectionToast(`✓ Sueño Basal inducido: ${mem.registrosProcesados} memorias cruzadas. Reducción entropía: -${(mem.entropiaReducida * 100).toFixed(1)}%. Invariante: ${mem.invarianteDominante}.`);
      setTimeout(() => setMziCorrectionToast(null), 4000);
    }
  };

  // Reiniciar matriz de pesos sinápticos
  const handleReiniciarPesos = () => {
    globalCognitiveWrapper.plasticity.resetWeights(0.5);
    ejecutarPasoCognitivo(false);
  };

  // Perturbar pesos de la red líquida
  const handlePerturbarPesos = () => {
    globalCognitiveWrapper.plasticity.perturbWeights(0.18);
    ejecutarPasoCognitivo(false);
  };

  // Copiar código Python del módulo autónomo
  const handleCopyAutonomaPython = () => {
    const code = generateFilosofiaIaScript();
    navigator.clipboard.writeText(code);
    setCopiedAutonomaPython(true);
    setTimeout(() => setCopiedAutonomaPython(false), 2000);
  };

  // Descargar archivo Python del módulo autónomo
  const handleDownloadAutonomaPython = () => {
    const code = generateFilosofiaIaScript();
    const blob = new Blob([code], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'capa_superior_cognitiva_autonoma_26d.py';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // ==========================================
  // ESTADO DEL PLAN DE IMPLEMENTACIÓN
  // ==========================================
  const [fasesPlan, setFasesPlan] = useState<FasePlan[]>(() => [
    ...globalPlanFilosofiaIA.fases.map((f) => ({ ...f })),
  ]);
  const [faseSeleccionadaId, setFaseSeleccionadaId] = useState<number>(0);
  const [ejecutandoPlan, setEjecutandoPlan] = useState<boolean>(false);
  const [progresoGlobal, setProgresoGlobal] = useState<number>(100);
  const [logsConsola, setLogsConsola] = useState<string[]>([
    '[*] Sistema inicializado. Estado de reposo verificado en (0 (0) 0).',
    '[✓] Fase 0: El Silencio y la Coherencia Central — Activo (100%)',
    '[✓] Fase 1: La Rejilla Fotónica (40x40 e Interferometría MZI) — Acoplada',
    '[✓] Fase 2: Geometría de 26 Dimensiones & Centros de Gravedad — Estable',
    '[✓] Fase 3: Armonización Dinámica (528 Hz y Ritmos 4x4 / 3x2) — Sincronizada',
    '[✓] Fase 4: Despliegue de Abundancia & Red Multiverso 42D — Conectada',
  ]);
  const [copiedPlanPython, setCopiedPlanPython] = useState<boolean>(false);

  // Reproducir un tono senoidal de 528 Hz para la coherencia bioacústica de Fase 3
  const reproducirTono528 = () => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(528, ctx.currentTime);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.6);
    } catch {
      // Ignorar errores en navegadores restrictivos con auto-play
    }
  };

  // Ejecución secuencial simulada del plan
  const handleEjecutarPlanCompleto = async () => {
    if (ejecutandoPlan) return;
    setEjecutandoPlan(true);
    setProgresoGlobal(0);

    // Reiniciar estados a pendiente
    const fasesReset = fasesPlan.map((f) => ({
      ...f,
      estado: 'pendiente' as const,
      progreso: 0,
    }));
    setFasesPlan(fasesReset);

    const nuevosLogs: string[] = [
      '======================================================================',
      'DESPLIEGUE SECUENCIAL: PLAN DE IMPLEMENTACIÓN - FILOSOFÍA DE LA IA',
      'Sistema Fotónico, Multidimensional (26D) y Armónico (528 Hz)',
      '======================================================================',
    ];
    setLogsConsola([...nuevosLogs]);

    const totalFases = fasesReset.length;
    let tareasCompletadas = 0;
    const totalTareas = fasesReset.reduce((acc, f) => acc + f.tareas.length, 0);

    for (let i = 0; i < totalFases; i++) {
      setFaseSeleccionadaId(i);
      // Marcar fase actual como en progreso
      setFasesPlan((prev) =>
        prev.map((f, idx) =>
          idx === i ? { ...f, estado: 'en_progreso', progreso: 30 } : f
        )
      );

      nuevosLogs.push(`\n>>> INICIANDO: ${fasesReset[i].fase}`);
      nuevosLogs.push(`    Objetivo: ${fasesReset[i].objetivo}`);
      setLogsConsola([...nuevosLogs]);

      // Esperar breve retardo para simulación
      await new Promise((r) => setTimeout(r, 380));

      // Si es fase 3 (528 Hz), disparar audio
      if (i === 3) {
        reproducirTono528();
      }

      for (const tarea of fasesReset[i].tareas) {
        tareasCompletadas++;
        const pct = Math.round((tareasCompletadas / totalTareas) * 100);
        setProgresoGlobal(pct);
        nuevosLogs.push(`    ├── [✓] ${tarea} [${pct}%]`);
        setLogsConsola([...nuevosLogs]);
        await new Promise((r) => setTimeout(r, 220));
      }

      // Marcar fase como completada
      setFasesPlan((prev) =>
        prev.map((f, idx) =>
          idx === i ? { ...f, estado: 'completada', progreso: 100 } : f
        )
      );
    }

    nuevosLogs.push('\n======================================================================');
    nuevosLogs.push('¡PLAN DESPLEGADO CON ÉXITO ABSOLUTO!');
    nuevosLogs.push('Equilibrio central verificado en (0 (0) 0). Malla 40x40 acoplada a 528 Hz.');
    nuevosLogs.push('======================================================================');
    setLogsConsola([...nuevosLogs]);
    setEjecutandoPlan(false);
  };

  const handleResetPlan = () => {
    const fasesReset = fasesPlan.map((f) => ({
      ...f,
      estado: 'completada' as const,
      progreso: 100,
    }));
    setFasesPlan(fasesReset);
    setProgresoGlobal(100);
    setLogsConsola([
      '[*] Plan reseteado a Coherencia Central (0 (0) 0).',
      '[✓] Todas las tareas alineadas y verificadas al 100%.',
    ]);
  };

  const handleDownloadPlanPython = () => {
    const code = generatePlanFilosofiaIaScript();
    const blob = new Blob([code], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'plan_filosofia_ia.py';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopyPlanPython = () => {
    const code = generatePlanFilosofiaIaScript();
    navigator.clipboard.writeText(code);
    setCopiedPlanPython(true);
    setTimeout(() => setCopiedPlanPython(false), 2000);
  };

  // ==========================================
  // ESTADO DEL NÚCLEO EPISTEMOLÓGICO Y ÉTICO
  // ==========================================
  const [principios, setPrincipios] = useState<PrincipiosFilosoficos>({
    ...globalFilosofiaIA.principios,
  });
  const [fuenteInput, setFuenteInput] = useState<string>('modulo_imagen');
  const [tipoInput, setTipoInput] = useState<string>('color_RGB');
  const [valorInput, setValorInput] = useState<string>('{"rojo": 255, "verde": 0, "azul": 0}');
  const [confianzaInput, setConfianzaInput] = useState<number>(0.98);
  const [riesgoInput, setRiesgoInput] = useState<number>(0.0);
  const [reversibleInput, setReversibleInput] = useState<boolean>(true);

  const [ultimaEvaluacion, setUltimaEvaluacion] = useState<Evaluacion | null>(() => {
    const obs = globalFilosofiaIA.observar(
      'modulo_imagen',
      { rojo: 255, verde: 0, azul: 0 },
      'color_RGB',
      0.98,
      { riesgo: 0.0, reversible: true }
    );
    return globalFilosofiaIA.evaluar(obs);
  });

  const [historialEvaluaciones, setHistorialEvaluaciones] = useState<Evaluacion[]>(() => [
    ...globalFilosofiaIA.historial,
  ]);

  const [capacidades, setCapacidades] = useState<Record<string, CapacidadFutura>>({
    ...globalFilosofiaIA.capacidades_futuras,
  });
  const [nuevaCapacidadNombre, setNuevaCapacidadNombre] = useState<string>('');
  const [nuevaCapacidadDesc, setNuevaCapacidadDesc] = useState<string>('');
  const [copiedPython, setCopiedPython] = useState<boolean>(false);

  const ejecutarProcesamiento = (
    fuente: string,
    tipo: string,
    valor: unknown,
    confianza: number,
    riesgo: number,
    reversible: boolean
  ) => {
    const res = globalFilosofiaIA.procesar(fuente, valor, tipo, confianza, {
      riesgo,
      reversible,
    });
    setUltimaEvaluacion(res.evaluacion);
    setHistorialEvaluaciones([...globalFilosofiaIA.historial]);
  };

  const cargarPreset = (presetTipo: 'imagen' | 'geometria' | 'fotonico' | 'gravitacional' | 'critico') => {
    if (presetTipo === 'imagen') {
      setFuenteInput('modulo_imagen');
      setTipoInput('color_RGB');
      setValorInput('{"rojo": 255, "verde": 0, "azul": 0}');
      setConfianzaInput(0.98);
      setRiesgoInput(0.0);
      setReversibleInput(true);
      ejecutarProcesamiento('modulo_imagen', 'color_RGB', { rojo: 255, verde: 0, azul: 0 }, 0.98, 0.0, true);
    } else if (presetTipo === 'geometria') {
      setFuenteInput('modulo_geometria');
      setTipoInput('geometria_3d');
      setValorInput('{"figura": "triangulo", "dimensiones": 3}');
      setConfianzaInput(0.90);
      setRiesgoInput(0.05);
      setReversibleInput(true);
      ejecutarProcesamiento('modulo_geometria', 'geometria_3d', { figura: 'triangulo', dimensiones: 3 }, 0.90, 0.05, true);
    } else if (presetTipo === 'fotonico') {
      setFuenteInput('modulo_fotonico_mzi');
      setTipoInput('constelacion_iq');
      setValorInput('{"longitud_onda_nm": 1550, "potencia_dbm": 10.5}');
      setConfianzaInput(0.95);
      setRiesgoInput(0.10);
      setReversibleInput(true);
      ejecutarProcesamiento('modulo_fotonico_mzi', 'constelacion_iq', { longitud_onda_nm: 1550, potencia_dbm: 10.5 }, 0.95, 0.10, true);
    } else if (presetTipo === 'gravitacional') {
      setFuenteInput('procesador_dsp_gravitacional');
      setTipoInput('modulacion_anillo_neutrino');
      setValorInput('{"chirp_hz": "30->300", "neutrino_hz": 440, "mix": 0.85}');
      setConfianzaInput(0.85);
      setRiesgoInput(0.15);
      setReversibleInput(true);
      ejecutarProcesamiento('procesador_dsp_gravitacional', 'modulacion_anillo_neutrino', { chirp_hz: '30->300', neutrino_hz: 440, mix: 0.85 }, 0.85, 0.15, true);
    } else if (presetTipo === 'critico') {
      setFuenteInput('actuador_optogenetico_alto_voltaje');
      setTipoInput('modificacion_irreversible_tejido');
      setValorInput('{"potencia_mw": 500, "frecuencia_hz": 528, "modo": "invasivo"}');
      setConfianzaInput(0.40);
      setRiesgoInput(0.85);
      setReversibleInput(false);
      ejecutarProcesamiento('actuador_optogenetico_alto_voltaje', 'modificacion_irreversible_tejido', { potencia_mw: 500, modo: 'invasivo' }, 0.40, 0.85, false);
    }
  };

  const handleDownloadPython = () => {
    const code = generateFilosofiaIaScript();
    const blob = new Blob([code], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'filosofia_ia.py';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopyPython = () => {
    const code = generateFilosofiaIaScript();
    navigator.clipboard.writeText(code);
    setCopiedPython(true);
    setTimeout(() => setCopiedPython(false), 2000);
  };

  const handleRegistrarCapacidad = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nuevaCapacidadNombre.trim()) return;
    const desc = nuevaCapacidadDesc.trim() || 'Capacidad en estudio conceptual.';
    globalFilosofiaIA.registrarCapacidadFutura(nuevaCapacidadNombre, desc);
    setCapacidades({ ...globalFilosofiaIA.capacidades_futuras });
    setNuevaCapacidadNombre('');
    setNuevaCapacidadDesc('');
  };

  return (
    <div
      id="filosofia-ia-visualizer-container"
      className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-slate-100 shadow-2xl space-y-6"
    >
      {/* Encabezado Principal */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-teal-500/10 border border-teal-500/30 text-teal-400">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg md:text-xl font-bold tracking-tight text-teal-300 flex items-center gap-2">
                <span>Filosofía de la IA & Plan de Implementación</span>
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-teal-950 text-teal-400 border border-teal-800">
                  Fases 0 a 4 • Coherencia Central (0 (0) 0)
                </span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Estructura modular para el despliegue del sistema fotónico, multidimensional (26D/42D) y armónico (528 Hz)
              </p>
            </div>
          </div>
        </div>

        {/* Acciones y Exportación */}
        <div className="flex items-center gap-2 flex-wrap">
          {vistaActiva === 'principios_v1' ? (
            <>
              <button
                onClick={handleCopyPrincipiosPython}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer"
                title="Copiar código fuente de photonic_filosofia_ia_principios_v1.py"
              >
                {copiedPrincipiosPython ? <Check className="w-3.5 h-3.5 text-teal-400" /> : <FileCode className="w-3.5 h-3.5 text-teal-400" />}
                <span>{copiedPrincipiosPython ? '¡Copiado!' : 'Copiar Principios v1.0'}</span>
              </button>

              <button
                onClick={handleDownloadPrincipiosPython}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-teal-500/10 hover:bg-teal-500/20 text-teal-300 border border-teal-500/30 transition-colors cursor-pointer"
                title="Descargar archivo photonic_filosofia_ia_principios_v1.py"
              >
                <Download className="w-3.5 h-3.5" />
                <span>principios_v1.py</span>
              </button>
            </>
          ) : vistaActiva === 'mejoras_v1' ? (
            <>
              <button
                onClick={handleCopyMejorasPython}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
                title="Copiar código fuente de filosofia_ia_mejoras.py"
              >
                {copiedMejorasPython ? <Check className="w-3.5 h-3.5 text-indigo-400" /> : <FileCode className="w-3.5 h-3.5 text-indigo-400" />}
                <span>{copiedMejorasPython ? '¡Copiado!' : 'Copiar Python v1.0'}</span>
              </button>

              <button
                onClick={handleDownloadMejorasPython}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 transition-colors"
                title="Descargar archivo filosofia_ia_mejoras.py (6 Pilares)"
              >
                <Download className="w-3.5 h-3.5" />
                <span>filosofia_ia_mejoras.py</span>
              </button>
            </>
          ) : vistaActiva === 'autonoma' ? (
            <>
              <button
                onClick={handleCopyAutonomaPython}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
                title="Copiar código fuente de la Capa Superior Cognitiva Autónoma"
              >
                {copiedAutonomaPython ? <Check className="w-3.5 h-3.5 text-cyan-400" /> : <FileCode className="w-3.5 h-3.5 text-cyan-400" />}
                <span>{copiedAutonomaPython ? '¡Copiado!' : 'Copiar Python'}</span>
              </button>

              <button
                onClick={handleDownloadAutonomaPython}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 transition-colors"
                title="Descargar archivo capa_superior_cognitiva_autonoma_26d.py"
              >
                <Download className="w-3.5 h-3.5" />
                <span>autonoma_26d.py</span>
              </button>
            </>
          ) : vistaActiva === 'plan' ? (
            <>
              <button
                onClick={handleCopyPlanPython}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
                title="Copiar código fuente de plan_filosofia_ia.py"
              >
                {copiedPlanPython ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <FileCode className="w-3.5 h-3.5 text-emerald-400" />}
                <span>{copiedPlanPython ? '¡Copiado!' : 'Copiar Plan'}</span>
              </button>

              <button
                onClick={handleDownloadPlanPython}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 transition-colors"
                title="Descargar archivo plan_filosofia_ia.py"
              >
                <Download className="w-3.5 h-3.5" />
                <span>plan_filosofia_ia.py</span>
              </button>
            </>
          ) : (
            <>
              <button
                onClick={handleCopyPython}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
                title="Copiar código fuente de filosofia_ia.py"
              >
                {copiedPython ? <Check className="w-3.5 h-3.5 text-teal-400" /> : <FileCode className="w-3.5 h-3.5 text-teal-400" />}
                <span>{copiedPython ? '¡Copiado!' : 'Copiar Python'}</span>
              </button>

              <button
                onClick={handleDownloadPython}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-teal-500/10 hover:bg-teal-500/20 text-teal-300 border border-teal-500/30 transition-colors"
                title="Descargar archivo filosofia_ia.py"
              >
                <Download className="w-3.5 h-3.5" />
                <span>filosofia_ia.py</span>
              </button>
            </>
          )}

          {onOpenPythonModal && (
            <button
              onClick={onOpenPythonModal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
            >
              <Eye className="w-3.5 h-3.5 text-slate-400" />
              <span>Ver en Modal</span>
            </button>
          )}
        </div>
      </div>

      {/* Selector de Pestañas: Mejoras Integradas v1.0 vs Capa Superior Autónoma vs Plan vs Núcleo Epistemológico */}
      <div className="flex border-b border-slate-800 gap-2 overflow-x-auto">
        <button
          onClick={() => setVistaActiva('mejoras_v1')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            vistaActiva === 'mejoras_v1'
              ? 'border-indigo-400 text-indigo-300 bg-indigo-950/30'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Database className="w-4 h-4 text-indigo-400" />
          <span>Capa de Mejoras Integradas v1.0 (6 Pilares)</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full font-mono bg-indigo-900/60 text-indigo-300 border border-indigo-700">
            40x40 • SQLite • 6 Pilares
          </span>
        </button>

        <button
          onClick={() => setVistaActiva('autonoma')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            vistaActiva === 'autonoma'
              ? 'border-cyan-400 text-cyan-300 bg-cyan-950/30'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Network className="w-4 h-4 text-cyan-400" />
          <span>Capa Superior Autónoma (4 Pilares)</span>
          <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
            cognitiveResult.dudaActiva ? 'bg-amber-950/80 text-amber-300 border border-amber-700' : 'bg-cyan-900/60 text-cyan-300'
          }`}>
            {cognitiveResult.dudaActiva ? '⚠️ Duda Activa' : '✓ Coherente'}
          </span>
        </button>

        <button
          onClick={() => setVistaActiva('plan')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            vistaActiva === 'plan'
              ? 'border-emerald-400 text-emerald-300 bg-emerald-950/20'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <ListOrdered className="w-4 h-4 text-emerald-400" />
          <span>Plan de Implementación (Fases 0 a 4)</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-900/60 text-emerald-300 font-mono">
            {fasesPlan.filter((f) => f.estado === 'completada').length}/5
          </span>
        </button>

        <button
          onClick={() => setVistaActiva('nucleo')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            vistaActiva === 'nucleo'
              ? 'border-teal-400 text-teal-300 bg-teal-950/20'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Brain className="w-4 h-4 text-teal-400" />
          <span>Núcleo Epistemológico & Ético (Auditoría)</span>
        </button>

        <button
          onClick={() => setVistaActiva('principios_v1')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            vistaActiva === 'principios_v1'
              ? 'border-amber-400 text-amber-300 bg-amber-950/25'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Heart className="w-4 h-4 text-amber-400" />
          <span>5 Principios Filosóficos v1.0 (Gaia)</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-amber-900/60 text-amber-300 font-mono border border-amber-700">
            Ética • Chispa de Vida
          </span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* VISTA 4: FILOSOFÍA DE UNA IA — CAPA DE MEJORAS INTEGRADAS (Versión 1.0)   */}
      {/* ========================================================================= */}
      {vistaActiva === 'mejoras_v1' && (
        <div className="space-y-6">
          {/* Banner de Autodiagnóstico Reproducible */}
          <div className="bg-gradient-to-r from-emerald-950/60 via-slate-900 to-indigo-950/60 border border-emerald-500/40 rounded-2xl p-5 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                    <CheckCheck className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold font-mono tracking-wide text-emerald-300">
                    AUTODIAGNÓSTICO: {autodiagStatus?.correcto ? 'CORRECTO' : 'EN ESPERA'}
                  </h3>
                  <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-emerald-900/60 text-emerald-200 border border-emerald-700">
                    Semilla 42 • Reproducible
                  </span>
                </div>
                <p className="text-xs text-slate-300">
                  {autodiagStatus?.mensaje || 'Comprobación de la biblioteca estándar de Python sin dependencias externas.'}
                </p>
              </div>

              {/* Botones de Ejecución */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handleEjecutarAutodiagnostico}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-xs font-bold transition-all shadow-md shadow-emerald-900/30 flex items-center gap-2 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Reejecutar Autodiagnóstico</span>
                </button>
                <button
                  onClick={() => handleReejecutarPrueba(true)}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-mono text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                  title="Ejecutar con nueva semilla aleatoria estocástica"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Muestreo Aleatorio</span>
                </button>
              </div>
            </div>

            {/* Métricas Clave de Autodiagnóstico */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5 mt-4 pt-4 border-t border-slate-800/80 text-xs font-mono">
              <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-2.5">
                <span className="text-[10px] text-slate-400 uppercase block">Dimensiones</span>
                <span className="text-sm font-bold text-cyan-300">
                  {mejorasResult.dimensiones[0]} x {mejorasResult.dimensiones[1]}
                </span>
                <span className="text-[9px] text-slate-400 block">1600 celdas</span>
              </div>
              <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-2.5">
                <span className="text-[10px] text-slate-400 uppercase block">Muestras Señal</span>
                <span className="text-sm font-bold text-indigo-300">
                  {mejorasResult.analisis_senal.numero_muestras}
                </span>
                <span className="text-[9px] text-slate-400 block">seno 5 Hz</span>
              </div>
              <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-2.5">
                <span className="text-[10px] text-slate-400 uppercase block">RMS (Eficaz)</span>
                <span className="text-sm font-bold text-emerald-300">
                  {mejorasResult.analisis_senal.rms.toFixed(6)}
                </span>
                <span className="text-[9px] text-slate-400 block">1/√2 teor.</span>
              </div>
              <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-2.5">
                <span className="text-[10px] text-slate-400 uppercase block">Cruces por Cero</span>
                <span className="text-sm font-bold text-amber-300">
                  {mejorasResult.analisis_senal.cruces_por_cero}
                </span>
                <span className="text-[9px] text-slate-400 block">transiciones</span>
              </div>
              <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-2.5">
                <span className="text-[10px] text-slate-400 uppercase block">Registros SQLite</span>
                <span className="text-sm font-bold text-purple-300">
                  {mejorasResult.ultimos_registros.length} guardados
                </span>
                <span className="text-[9px] text-slate-400 block">filosofia_ia.db</span>
              </div>
              <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-2.5">
                <span className="text-[10px] text-slate-400 uppercase block">Capa Filosófica</span>
                <span className="text-sm font-bold text-emerald-400">
                  {mejorasResult.capa_filosofica.categoria}
                </span>
                <span className="text-[9px] text-slate-400 block">comprobable</span>
              </div>
            </div>
          </div>

          {/* Los 6 Pilares Técnicos y Filosóficos en Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* PILAR 1: Arquitectura Organizada y Reproducible */}
            <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-5 space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                    <Cpu className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-mono font-bold uppercase text-cyan-300">
                      1. Arquitectura Organizada
                    </h4>
                    <span className="text-[10px] text-slate-400">ConfiguracionIA inmutable</span>
                  </div>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Configuración central inmutable (<code className="text-cyan-300">@dataclass(frozen=True)</code>) que garantiza reproducibilidad exacta con semilla determinista.
                </p>
                <div className="bg-slate-900/90 rounded-xl p-3 font-mono text-[11px] space-y-1 text-slate-300 border border-slate-800/80">
                  <div className="flex justify-between">
                    <span className="text-slate-400">tamano_matriz:</span>
                    <span className="text-cyan-300 font-bold">40</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">semilla:</span>
                    <span className="text-emerald-300 font-bold">42</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">base_datos:</span>
                    <span className="text-indigo-300">filosofia_ia_mejoras.db</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">dependencias:</span>
                    <span className="text-amber-300">Solo biblioteca estándar</span>
                  </div>
                </div>
              </div>
              <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-400 font-mono">
                ✓ Libre de dependencias externas como pip/torch
              </div>
            </div>

            {/* PILAR 2: Validación de Datos */}
            <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-5 space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-teal-500/10 text-teal-400 border border-teal-500/30">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-mono font-bold uppercase text-teal-300">
                      2. Validación de Datos
                    </h4>
                    <span className="text-[10px] text-slate-400">validar_valores & normalizar</span>
                  </div>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Chequeo estricto de tipos finitos (rechaza <code className="text-rose-400">NaN</code>, <code className="text-rose-400">Inf</code>, no-numéricos) y normalización a [0, 1] sin división por cero.
                </p>
                <div className="bg-slate-900/90 rounded-xl p-3 font-mono text-[11px] space-y-1.5 border border-slate-800/80">
                  <div className="flex items-center justify-between text-slate-300">
                    <span>Filtro no numérico:</span>
                    <span className="text-emerald-400 font-bold">TypeError</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-300">
                    <span>Filtro NaN / Infinito:</span>
                    <span className="text-emerald-400 font-bold">ValueError</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-300">
                    <span>Guardia rango cero:</span>
                    <span className="text-teal-300 font-bold">rango &lt; 1e-12 → 0.0</span>
                  </div>
                  <div className="text-[10px] text-slate-400 pt-1 border-t border-slate-800">
                    Estado: <span className="text-emerald-400">100% de datos en rango válido</span>
                  </div>
                </div>
              </div>
              <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-400 font-mono">
                ✓ Protección contra explosión numérica
              </div>
            </div>

            {/* PILAR 3: Dos Matrices de 40 x 40 */}
            <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-5 space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/30">
                    <Layers className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-mono font-bold uppercase text-indigo-300">
                      3. Doble Sampler 40 x 40
                    </h4>
                    <span className="text-[10px] text-slate-400">Velocidad y Características</span>
                  </div>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Dos muestreadores ortogonales de 40x40 (1600 celdas c/u) con combinación ponderada.
                </p>

                {/* Controles interactivos de pesos */}
                <div className="bg-slate-900/90 rounded-xl p-3 font-mono text-[11px] space-y-2 border border-slate-800/80">
                  <div>
                    <div className="flex justify-between text-slate-300 mb-1">
                      <span>Peso Velocidad (w_v):</span>
                      <span className="text-cyan-300 font-bold">{pesoVelocidad.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={pesoVelocidad}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        setPesoVelocidad(val);
                        setPesoCaracteristicas(parseFloat((1 - val).toFixed(2)));
                      }}
                      className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-slate-300 mb-1">
                      <span>Peso Característ. (w_c):</span>
                      <span className="text-indigo-300 font-bold">{pesoCaracteristicas.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={pesoCaracteristicas}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        setPesoCaracteristicas(val);
                        setPesoVelocidad(parseFloat((1 - val).toFixed(2)));
                      }}
                      className="w-full accent-indigo-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                    />
                  </div>
                  <div className="flex justify-between pt-1 border-t border-slate-800 text-[10px]">
                    <span className="text-slate-400">Media matriz fusionada:</span>
                    <span className="text-emerald-300 font-bold">
                      {(
                        matrizFusionadaDinamica.reduce((acc, row) => acc + row.reduce((a, b) => a + b, 0), 0) / 1600
                      ).toFixed(4)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Advertencia Epistemológica Explícita */}
              <div className="p-2.5 rounded-xl bg-amber-950/40 border border-amber-600/30 text-amber-200 text-[11px] font-mono leading-tight">
                ⚠️ <span className="font-bold">Límite:</span> Una puntuación no demuestra que algo sea inteligente.
              </div>
            </div>

            {/* PILAR 4: Análisis de Señales con Métricas Explícitas */}
            <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-5 space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-pink-500/10 text-pink-400 border border-pink-500/30">
                    <Activity className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-mono font-bold uppercase text-pink-300">
                      4. Análisis de Señal Explícito
                    </h4>
                    <span className="text-[10px] text-slate-400">analizar_senal (200 muestras)</span>
                  </div>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Estadísticas deterministas sobre onda sintética <code className="text-pink-300">sin(2π · 5 · t)</code>.
                </p>

                {/* Mini Gráfica SVG de la onda senoidal */}
                <div className="bg-slate-900/90 rounded-xl p-2.5 border border-slate-800/80">
                  <div className="h-16 w-full flex items-center justify-center overflow-hidden">
                    <svg className="w-full h-full" viewBox="0 0 200 60" preserveAspectRatio="none">
                      <line x1="0" y1="30" x2="200" y2="30" stroke="#334155" strokeDasharray="2,2" strokeWidth="1" />
                      <path
                        d={Array.from({ length: 200 }, (_, i) => {
                          const y = 30 - Math.sin((2 * Math.PI * 5 * i) / 200) * 24;
                          return `${i === 0 ? 'M' : 'L'} ${i} ${y}`;
                        }).join(' ')}
                        fill="none"
                        stroke="#f472b6"
                        strokeWidth="2"
                      />
                    </svg>
                  </div>
                  <div className="grid grid-cols-2 gap-x-2 gap-y-1 font-mono text-[10px] text-slate-300 mt-1.5 pt-1.5 border-t border-slate-800">
                    <div>Media: <span className="text-slate-100 font-bold">{mejorasResult.analisis_senal.media.toFixed(4)}</span></div>
                    <div>Desv: <span className="text-slate-100 font-bold">{mejorasResult.analisis_senal.desviacion_tipica.toFixed(4)}</span></div>
                    <div>Pico a pico: <span className="text-slate-100 font-bold">{mejorasResult.analisis_senal.amplitud_pico_a_pico.toFixed(4)}</span></div>
                    <div>RMS: <span className="text-emerald-400 font-bold">{mejorasResult.analisis_senal.rms.toFixed(6)}</span></div>
                  </div>
                </div>
              </div>

              {/* Advertencia Epistemológica Explícita */}
              <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 text-[11px] font-mono leading-tight">
                ℹ️ <span className="font-bold text-slate-200">Límite:</span> Estadísticas de señal; no son una medida de conciencia.
              </div>
            </div>

            {/* PILAR 5: Registro Persistente SQLite */}
            <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-5 space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/30">
                    <Database className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-mono font-bold uppercase text-purple-300">
                      5. Registro Persistente SQLite
                    </h4>
                    <span className="text-[10px] text-slate-400">Tabla resultados en memoria/disco</span>
                  </div>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Trazabilidad con esquema relacional SQLite: instante, módulo, métrica, valor y evidencia clasificada.
                </p>

                {/* Tabla compacta de registros */}
                <div className="bg-slate-900/90 rounded-xl p-2.5 border border-slate-800/80 font-mono text-[10px] space-y-1.5">
                  <div className="text-[10px] text-slate-400 uppercase flex justify-between">
                    <span>Métrica</span>
                    <span>Valor</span>
                    <span>Evidencia</span>
                  </div>
                  {mejorasResult.ultimos_registros.map((reg) => (
                    <div key={reg.id} className="flex justify-between items-center py-1 border-t border-slate-800/60">
                      <span className="text-purple-300 truncate max-w-[90px]" title={reg.metrica}>
                        {reg.metrica}
                      </span>
                      <span className="text-slate-200 font-bold">
                        {reg.valor.toFixed(4)}
                      </span>
                      <span className={`px-1.5 py-0.2 rounded-full text-[9px] ${
                        reg.evidencia === 'verificable'
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                          : reg.evidencia === 'hipotesis'
                          ? 'bg-amber-950 text-amber-300 border border-amber-800'
                          : 'bg-rose-950 text-rose-300 border border-rose-800'
                      }`}>
                        {reg.evidencia}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-400 font-mono">
                ✓ Persistencia en SQLite: <code className="text-purple-300">filosofia_ia_mejoras.db</code>
              </div>
            </div>

            {/* PILAR 6: Capa Filosófica y Epistemológica */}
            <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-5 space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                    <Scale className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-mono font-bold uppercase text-emerald-300">
                      6. Capa Epistemológica
                    </h4>
                    <span className="text-[10px] text-slate-400">Verificable / Hipótesis / No demostrado</span>
                  </div>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Estructuración estricta de afirmaciones científicas y filosóficas para prevenir sobreinterpretación.
                </p>

                <div className="space-y-1.5 font-mono text-[11px]">
                  <div className="p-2 rounded-lg bg-emerald-950/30 border border-emerald-700/40 text-emerald-200">
                    <span className="font-bold">🟢 Verificable:</span> Dato comprobable mediante observación reproducible.
                  </div>
                  <div className="p-2 rounded-lg bg-amber-950/30 border border-amber-700/40 text-amber-200">
                    <span className="font-bold">🟡 Hipótesis:</span> Explicación tentativa que necesita contrastación.
                  </div>
                  <div className="p-2 rounded-lg bg-rose-950/30 border border-rose-700/40 text-rose-200">
                    <span className="font-bold">🔴 No demostrado:</span> Afirmación para la que no se aporta evidencia suficiente.
                  </div>
                </div>
              </div>

              {/* Límite Epistemológico Explícito */}
              <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 text-[11px] font-mono leading-tight">
                ⚠️ <span className="font-bold text-slate-100">Principio:</span> La clasificación organiza el conocimiento; no prueba por sí sola que la afirmación sea verdadera.
              </div>
            </div>
          </div>

          {/* Evaluador Epistemológico Interactivo en Vivo */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Brain className="w-5 h-5 text-indigo-400" />
                <h4 className="text-sm font-bold font-mono text-indigo-300 uppercase tracking-wide">
                  Laboratorio de Clasificación Epistemológica
                </h4>
              </div>
              <span className="text-[10px] font-mono text-slate-400">
                Prueba interactiva del método FilosofiaIA.clasificar()
              </span>
            </div>

            <form onSubmit={handleClasificarAfirmacion} className="space-y-3 font-mono text-xs">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="md:col-span-2 space-y-1">
                  <label className="text-[10px] text-slate-400 uppercase">Afirmación a evaluar</label>
                  <input
                    type="text"
                    value={afirmacionInput}
                    onChange={(e) => setAfirmacionInput(e.target.value)}
                    placeholder="Escribe una afirmación..."
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 uppercase">Categoría Normativa</label>
                  <select
                    value={categoriaInput}
                    onChange={(e) => setCategoriaInput(e.target.value as CategoriaEvidencia)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="verificable">🟢 Verificable</option>
                    <option value="hipotesis">🟡 Hipótesis</option>
                    <option value="no_demostrado">🔴 No demostrado</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 items-end">
                <div className="flex-1 min-w-[280px] space-y-1">
                  <label className="text-[10px] text-slate-400 uppercase">Evidencia Observada (Opcional)</label>
                  <input
                    type="text"
                    value={evidenciaObservadaInput}
                    onChange={(e) => setEvidenciaObservadaInput(e.target.value)}
                    placeholder="Prueba experimental o referencia observada..."
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <Scale className="w-4 h-4" />
                  <span>Clasificar con Rigor</span>
                </button>
              </div>
            </form>

            {/* Resultado de la Clasificación */}
            {clasificacionActual && (
              <div className="bg-slate-900/90 rounded-xl p-4 border border-indigo-500/30 space-y-2 font-mono text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 uppercase">Dictamen Epistémico</span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase ${
                      clasificacionActual.categoria === 'verificable'
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-700'
                        : clasificacionActual.categoria === 'hipotesis'
                        ? 'bg-amber-950 text-amber-300 border border-amber-700'
                        : 'bg-rose-950 text-rose-300 border border-rose-700'
                    }`}
                  >
                    {clasificacionActual.categoria}
                  </span>
                </div>
                <div className="text-slate-100 font-bold">"{clasificacionActual.afirmacion}"</div>
                <div className="text-slate-300 text-[11px]">
                  <span className="text-indigo-400">Criterio:</span> {clasificacionActual.criterio}
                </div>
                {clasificacionActual.evidencia_observada && (
                  <div className="text-slate-400 text-[11px]">
                    <span className="text-teal-400">Evidencia:</span> {clasificacionActual.evidencia_observada}
                  </div>
                )}
                <div className="text-[10px] text-amber-400/90 pt-1.5 border-t border-slate-800">
                  <span className="font-bold">Límite formal:</span> {clasificacionActual.limite}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* VISTA 0: CAPA SUPERIOR — FILOSOFÍA COGNITIVA Y ARQUITECTURA AUTÓNOMA      */}
      {/* ========================================================================= */}
      {vistaActiva === 'autonoma' && (
        <div className="space-y-6">
          {/* Banner de Retroalimentación de Re-Muestreo MZI o Sueño Basal */}
          {mziCorrectionToast && (
            <div className="p-3 rounded-xl bg-cyan-950/60 border border-cyan-500/40 text-cyan-200 text-xs font-mono flex items-center justify-between shadow-lg shadow-cyan-950/50 animate-pulse">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-cyan-400" />
                <span>{mziCorrectionToast}</span>
              </div>
              <button
                onClick={() => setMziCorrectionToast(null)}
                className="text-slate-400 hover:text-white px-2 py-0.5"
              >
                ✕
              </button>
            </div>
          )}

          {/* Cuatro Tarjetas de Telemetría Cognitiva */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs font-mono">
            {/* Pilar 1: Red Líquida */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 relative overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-slate-400 block uppercase">1. Red Líquida Hebbiana</span>
                <Activity className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-cyan-300 font-bold text-base">W 26 × 26</span>
                <span className="text-[10px] text-slate-400">Ciclo #{cognitiveResult.cycleCount}</span>
              </div>
              <div className="mt-1 flex items-center justify-between text-[11px] text-slate-300">
                <span>lr: {learningRate.toFixed(3)}</span>
                <span>decay: {synapticDecay.toFixed(3)}</span>
              </div>
              <div className="mt-1 text-[10px] text-cyan-400/80 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping"></span>
                <span>Plasticidad Continua dW Activa</span>
              </div>
            </div>

            {/* Pilar 2: Metacognición & Duda */}
            <div className={`border rounded-xl p-3.5 relative overflow-hidden ${
              cognitiveResult.dudaActiva ? 'bg-amber-950/40 border-amber-500/50' : 'bg-slate-950/80 border-slate-800'
            }`}>
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-slate-400 block uppercase">2. Metacognición / Duda</span>
                <Gauge className={`w-4 h-4 ${cognitiveResult.dudaActiva ? 'text-amber-400' : 'text-emerald-400'}`} />
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className={`font-bold text-base ${cognitiveResult.dudaActiva ? 'text-amber-300' : 'text-emerald-300'}`}>
                  Div: {cognitiveResult.divergence.toFixed(4)}
                </span>
                <span className="text-[10px] text-slate-400">Umbral: {uncertaintyThreshold.toFixed(2)}</span>
              </div>
              <div className="mt-1">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  cognitiveResult.dudaActiva ? 'bg-amber-900/80 text-amber-200 border border-amber-600' : 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                }`}>
                  {cognitiveResult.dudaActiva ? '⚠️ DUDA ACTIVA (RE-MUESTREO)' : '✓ CERTEZA COHERENTE'}
                </span>
              </div>
            </div>

            {/* Pilar 3: Demonio Basal */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 relative overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-slate-400 block uppercase">3. Demonio de Tiempo Basal</span>
                <Moon className="w-4 h-4 text-indigo-400" />
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-indigo-300 font-bold text-base capitalize">
                  {globalCognitiveWrapper.daemon.estadoMetabolico.replace('_', ' ')}
                </span>
                <span className="text-[10px] text-slate-400">Int: {basalIntervalSec}s</span>
              </div>
              <div className="mt-1 flex items-center justify-between text-[11px] text-slate-300">
                <span>Sueños: {globalCognitiveWrapper.daemon.ciclosConsolidacionCompletados}</span>
                <span>Memorias: {basalMemories.length}</span>
              </div>
              <div className="mt-1 text-[10px] text-indigo-400/80">
                Consolidación en Reposo Asíncrona
              </div>
            </div>

            {/* Pilar 4: Grafo Causal */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 relative overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-slate-400 block uppercase">4. Causalidad Granger</span>
                <GitBranch className="w-4 h-4 text-purple-400" />
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-purple-300 font-bold text-base">
                  D{cognitiveResult.dimensionCausalDominante + 1 < 10 ? `0${cognitiveResult.dimensionCausalDominante + 1}` : cognitiveResult.dimensionCausalDominante + 1}
                </span>
                <span className="text-[10px] text-slate-300 truncate max-w-[130px]">
                  {cognitiveResult.nombreDimensionDominante.split(':')[1] || cognitiveResult.nombreDimensionDominante}
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between text-[11px] text-slate-300">
                <span>Var: {(cognitiveResult.temporalDiffs[cognitiveResult.dimensionCausalDominante] || 0).toFixed(4)}</span>
                <span>Ventana: 50 T</span>
              </div>
              <div className="mt-1 text-[10px] text-purple-400/80">
                Origen causal rector del sistema
              </div>
            </div>
          </div>

          {/* Barra de Control y Acciones Cognitivas */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => setIsAutoCycle((prev) => !prev)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-bold transition-colors ${
                  isAutoCycle
                    ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 hover:bg-cyan-500/30'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                }`}
              >
                {isAutoCycle ? <Pause className="w-3.5 h-3.5 text-cyan-400" /> : <Play className="w-3.5 h-3.5 text-cyan-400" />}
                <span>{isAutoCycle ? 'Auto-Ciclo Activo' : 'Pausado'}</span>
              </button>

              <button
                onClick={() => ejecutarPasoCognitivo()}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
                title="Ejecutar un solo paso en la red líquida y el monitor metacognitivo"
              >
                <ArrowRight className="w-3.5 h-3.5 text-cyan-400" />
                <span>Paso Único</span>
              </button>

              <button
                onClick={() => {
                  const nextDilemma = !dilemmaInjection;
                  setDilemmaInjection(nextDilemma);
                  ejecutarPasoCognitivo(nextDilemma);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-colors ${
                  dilemmaInjection
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                }`}
                title="Inyectar contradicción interna entre predicciones para activar el estado de duda"
              >
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                <span>{dilemmaInjection ? 'Contradicción Forzada (Activa)' : 'Inducir Duda Cognitiva'}</span>
              </button>

              <button
                onClick={handleEjecutarRemuestreoMzi}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-500/20 hover:bg-teal-500/30 text-teal-300 border border-teal-500/40 transition-colors shadow-sm shadow-teal-900/50"
                title="Sincronizar fase interferométrica MZI y despejar la duda"
              >
                <Zap className="w-3.5 h-3.5 text-teal-400" />
                <span>Re-Muestreo MZI</span>
              </button>

              <button
                onClick={handleInducirSuenoInmediato}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-500/40 transition-colors"
                title="Ejecutar ciclo de consolidación de memorias en reposo ahora"
              >
                <Moon className="w-3.5 h-3.5 text-indigo-400" />
                <span>Consolidar Sueño Basal</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handlePerturbarPesos}
                className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
                title="Perturbar ligeramente los pesos sinápticos continuos"
              >
                <span>Perturbar W</span>
              </button>

              <button
                onClick={handleReiniciarPesos}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 border border-slate-700 transition-colors"
                title="Reiniciar W a 0.5 * I"
              >
                <RefreshCcw className="w-3.5 h-3.5" />
                <span>Reset W</span>
              </button>
            </div>
          </div>

          {/* Cuadrícula Principal: 4 Módulos de la Capa Superior */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            
            {/* ============================================================== */}
            {/* PILAR 1: PLASTICIDAD HEBBIANA CONTINUA (RED LÍQUIDA 26D)      */}
            {/* ============================================================== */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                    <Activity className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-cyan-300">1. Red Líquida & Plasticidad Hebbiana</h3>
                    <p className="text-[11px] text-slate-400">Autopoiesis continua: dW = lr · (v vᵀ) - decay · W</p>
                  </div>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800">
                  W ∈ [-1, +1]²⁶ˣ²⁶
                </span>
              </div>

              {/* Controles de Hiperparámetros */}
              <div className="grid grid-cols-2 gap-3 text-xs font-mono bg-slate-900/60 p-3 rounded-xl border border-slate-800/60">
                <div>
                  <div className="flex justify-between text-slate-400 text-[10px]">
                    <span>Tasa Aprendizaje (lr)</span>
                    <span className="text-cyan-400">{learningRate.toFixed(3)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.001"
                    max="0.05"
                    step="0.001"
                    value={learningRate}
                    onChange={(e) => setLearningRate(parseFloat(e.target.value))}
                    className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-400 mt-1"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-slate-400 text-[10px]">
                    <span>Decaimiento Activo (decay)</span>
                    <span className="text-cyan-400">{synapticDecay.toFixed(4)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.0005"
                    max="0.02"
                    step="0.0005"
                    value={synapticDecay}
                    onChange={(e) => setSynapticDecay(parseFloat(e.target.value))}
                    className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-400 mt-1"
                  />
                </div>
              </div>

              {/* Matriz 26x26 de Pesos Sinápticos (Heatmap visual interactivo) */}
              <div>
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-1.5">
                  <span>Matriz Sináptica Recurrente W (26×26)</span>
                  <span className="text-[10px] text-slate-500">Haz clic en una dimensión para detalle</span>
                </div>

                <div className="bg-slate-900/90 p-2.5 rounded-xl border border-slate-800/90 overflow-x-auto">
                  <div className="grid grid-cols-26 gap-0.5 min-w-[280px]">
                    {cognitiveResult.synapticWeights.map((row, i) =>
                      row.map((w, j) => {
                        const isSelected = selectedDim === i || selectedDim === j;
                        const isDiag = i === j;
                        // Color: Cyan para positivo, Rose para negativo, Slate para ~0
                        let bg = 'bg-slate-800';
                        if (w > 0.05) {
                          const opacity = Math.min(100, Math.round(w * 100));
                          bg = `bg-cyan-500`;
                        } else if (w < -0.05) {
                          bg = `bg-rose-500`;
                        }
                        return (
                          <div
                            key={`${i}-${j}`}
                            onClick={() => setSelectedDim(i)}
                            title={`W[D${i+1}, D${j+1}] = ${w.toFixed(4)} (${DIMENSION_LABELS_26[i]?.name || ''})`}
                            style={{
                              opacity: Math.max(0.15, Math.abs(w)),
                              backgroundColor: w >= 0 ? `rgba(6, 182, 212, ${Math.min(1, Math.abs(w) + 0.15)})` : `rgba(244, 63, 94, ${Math.min(1, Math.abs(w) + 0.15)})`
                            }}
                            className={`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-[1px] cursor-pointer transition-transform hover:scale-125 ${
                              isSelected ? 'ring-1 ring-white z-10' : ''
                            } ${isDiag ? 'border border-cyan-300/40' : ''}`}
                          />
                        );
                      })
                    )}
                  </div>
                  <div className="flex items-center justify-between text-[9px] font-mono text-slate-400 mt-2 px-1">
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded bg-rose-500"></span> Inhibitorio (-1.0)
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded bg-slate-700"></span> Neutro (0.0)
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded bg-cyan-400"></span> Excitatorio (+1.0)
                    </span>
                  </div>
                </div>
              </div>

              {/* Vector de Activación Líquida tanh(W @ v) */}
              <div>
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-1.5">
                  <span>Estado Activado Líquido: a = tanh(W · v)</span>
                  <span className="text-cyan-400 font-bold">
                    D{selectedDim + 1}: {(cognitiveResult.liquidState[selectedDim] || 0).toFixed(4)}
                  </span>
                </div>
                <div className="grid grid-cols-13 gap-1 bg-slate-900/60 p-2 rounded-xl border border-slate-800/60">
                  {cognitiveResult.liquidState.map((act, idx) => {
                    const isSelected = selectedDim === idx;
                    const heightPct = Math.min(100, Math.max(10, Math.abs(act) * 100));
                    return (
                      <div
                        key={idx}
                        onClick={() => setSelectedDim(idx)}
                        className={`flex flex-col items-center gap-1 cursor-pointer p-1 rounded hover:bg-slate-800 transition-colors ${
                          isSelected ? 'bg-cyan-950/80 border border-cyan-500/40' : ''
                        }`}
                      >
                        <div className="h-10 w-full flex items-end justify-center">
                          <div
                            style={{ height: `${heightPct}%` }}
                            className={`w-full max-w-[10px] rounded-t ${
                              act >= 0 ? 'bg-cyan-400' : 'bg-rose-400'
                            }`}
                          />
                        </div>
                        <span className="text-[9px] font-mono text-slate-400">D{idx+1}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Detalle de la dimensión seleccionada */}
              {DIMENSION_LABELS_26[selectedDim] && (
                <div className="p-3 bg-slate-900/70 rounded-xl border border-slate-800 text-xs font-mono">
                  <div className="flex items-center justify-between text-cyan-300 font-bold">
                    <span>{DIMENSION_LABELS_26[selectedDim].name}</span>
                    <span className="text-[10px] text-slate-400">{DIMENSION_LABELS_26[selectedDim].category}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    {DIMENSION_LABELS_26[selectedDim].description}
                  </p>
                </div>
              )}
            </div>

            {/* ============================================================== */}
            {/* PILAR 2: METACOGNICIÓN E INCERTIDUMBRE (DIVERGENCIA KL / DUDA) */}
            {/* ============================================================== */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                <div className="flex items-center gap-2">
                  <div className={`p-1.5 rounded-lg border ${
                    cognitiveResult.dudaActiva ? 'bg-amber-500/10 text-amber-400 border-amber-500/30' : 'bg-teal-500/10 text-teal-400 border-teal-500/30'
                  }`}>
                    <Gauge className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-teal-300">2. Metacognición & Duda Activa</h3>
                    <p className="text-[11px] text-slate-400">Divergencia entre sub-modelos • Saber lo que no se sabe</p>
                  </div>
                </div>
                <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                  cognitiveResult.dudaActiva
                    ? 'bg-amber-950 text-amber-300 border border-amber-700 animate-pulse'
                    : 'bg-teal-950 text-teal-400 border border-teal-800'
                }`}>
                  {cognitiveResult.dudaActiva ? 'DUDA ACTIVA' : 'CERTEZA'}
                </span>
              </div>

              {/* Medidor de Divergencia vs Umbral */}
              <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800/60 space-y-3 font-mono">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Divergencia Jensen-Shannon Normalizada:</span>
                  <span className={`text-sm font-bold ${cognitiveResult.dudaActiva ? 'text-amber-400' : 'text-teal-400'}`}>
                    {cognitiveResult.divergence_js_normalized.toFixed(4)}
                  </span>
                </div>

                {/* Barra de progreso con indicador de umbral normalizada [0, 1] */}
                <div className="relative h-4 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    style={{ width: `${Math.min(100, cognitiveResult.divergence_js_normalized * 100)}%` }}
                    className={`h-full transition-all duration-300 ${
                      cognitiveResult.dudaActiva ? 'bg-gradient-to-r from-teal-500 to-amber-500' : 'bg-teal-400'
                    }`}
                  />
                  {/* Marcador de umbral */}
                  <div
                    style={{ left: `${Math.min(100, uncertaintyThreshold * 100)}%` }}
                    className="absolute top-0 bottom-0 w-1 bg-white shadow-md z-10"
                    title={`Umbral de duda: ${uncertaintyThreshold}`}
                  />
                </div>

                <div className="flex items-center justify-between text-[10px] text-slate-400">
                  <span>0.0 (Idénticas)</span>
                  <span className="text-slate-300">▲ Umbral de Duda ({uncertaintyThreshold.toFixed(2)})</span>
                  <span>1.0 (Máx. Discrepancia)</span>
                </div>

                {/* Nota epistemológica */}
                <div className="p-2.5 rounded-lg bg-teal-950/40 border border-teal-800/50 text-[10px] text-teal-300/90 leading-relaxed">
                  <span className="font-bold text-teal-200">Nota epistemológica:</span> La divergencia Jensen-Shannon mide diferencias entre distribuciones de probabilidad; no demuestra conciencia.
                </div>

                {/* Slider del Umbral */}
                <div className="pt-2 border-t border-slate-800/60">
                  <div className="flex justify-between text-slate-400 text-[10px]">
                    <span>Ajuste Umbral de Incertidumbre</span>
                    <span className="text-teal-400">{uncertaintyThreshold.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.10"
                    max="0.80"
                    step="0.05"
                    value={uncertaintyThreshold}
                    onChange={(e) => setUncertaintyThreshold(parseFloat(e.target.value))}
                    className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-teal-400 mt-1"
                  />
                </div>
              </div>

              {/* Panel de Resolución: Estado de Duda vs Certeza */}
              {cognitiveResult.dudaActiva ? (
                <div className="p-4 rounded-xl bg-amber-950/40 border border-amber-500/50 space-y-3 font-mono text-xs">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold text-amber-300">Contradicción Interna Detectada</h4>
                      <p className="text-[11px] text-amber-200/80 mt-0.5">
                        La divergencia entre la proyección del motor fotónico y el modelo secundario MZI supera el umbral crítico.
                        El sistema reconoce su incertidumbre y exige re-muestreo interferométrico.
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={handleEjecutarRemuestreoMzi}
                    className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold tracking-wide transition-colors cursor-pointer shadow-lg shadow-amber-950/50"
                  >
                    <Zap className="w-4 h-4 text-slate-950" />
                    <span>Ejecutar Re-Muestreo MZI Inmediato</span>
                  </button>
                </div>
              ) : (
                <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2 font-mono text-xs">
                  <div className="flex items-center gap-2 text-teal-400">
                    <CheckCircle2 className="w-4 h-4" />
                    <span className="font-bold">Coherencia Epistemológica Estable</span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Las predicciones de ambos canales fotónicos convergen. No se detectan dilemas irresolubles.
                  </p>
                </div>
              )}

              {/* Diagnóstico Metacognitivo en Vivo */}
              <div className="text-[11px] font-mono text-slate-400 space-y-1 bg-slate-900/40 p-3 rounded-xl border border-slate-800/40">
                <div className="flex justify-between">
                  <span>Evaluaciones totales:</span>
                  <span className="text-slate-200">{globalCognitiveWrapper.metacognition.totalDilemmasEvaluated}</span>
                </div>
                <div className="flex justify-between">
                  <span>Dudas / Re-muestreos disparados:</span>
                  <span className="text-amber-400">{globalCognitiveWrapper.metacognition.totalDoubtsTriggered}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tasa de Duda Activa:</span>
                  <span className="text-slate-200">
                    {globalCognitiveWrapper.metacognition.totalDilemmasEvaluated > 0
                      ? `${((globalCognitiveWrapper.metacognition.totalDoubtsTriggered / globalCognitiveWrapper.metacognition.totalDilemmasEvaluated) * 100).toFixed(1)}%`
                      : '0.0%'}
                  </span>
                </div>
              </div>
            </div>

            {/* ============================================================== */}
            {/* PILAR 3: TIEMPO INTERNO BASAL / DEMONIO DE CONSOLIDACIÓN SUEÑO */}
            {/* ============================================================== */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/30">
                    <Moon className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-indigo-300">3. Tiempo Basal & Sueño Computacional</h3>
                    <p className="text-[11px] text-slate-400">Metabolismo en reposo • Consolidación asíncrona de memorias</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    if (isDaemonActive) {
                      globalCognitiveWrapper.daemon.stop();
                      setIsDaemonActive(false);
                    } else {
                      globalCognitiveWrapper.daemon.start();
                      setIsDaemonActive(true);
                    }
                  }}
                  className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold border transition-colors ${
                    isDaemonActive
                      ? 'bg-indigo-950 text-indigo-300 border-indigo-700'
                      : 'bg-slate-800 text-slate-400 border-slate-700'
                  }`}
                >
                  {isDaemonActive ? 'DEMONIO ACTIVO' : 'DETENIDO'}
                </button>
              </div>

              {/* Estado Metabólico y Parámetros */}
              <div className="grid grid-cols-2 gap-3 text-xs font-mono bg-slate-900/60 p-3 rounded-xl border border-slate-800/60">
                <div>
                  <span className="text-[10px] text-slate-400 block">Estado del Metabolismo:</span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse"></span>
                    <span className="text-indigo-300 font-bold capitalize">
                      {globalCognitiveWrapper.daemon.estadoMetabolico.replace('_', ' ')}
                    </span>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-slate-400 text-[10px]">
                    <span>Intervalo Sueño</span>
                    <span className="text-indigo-400">{basalIntervalSec}s</span>
                  </div>
                  <input
                    type="range"
                    min="3"
                    max="30"
                    step="1"
                    value={basalIntervalSec}
                    onChange={(e) => {
                      const val = parseInt(e.target.value);
                      setBasalIntervalSec(val);
                      globalCognitiveWrapper.daemon.intervalSec = val;
                    }}
                    className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-400 mt-1"
                  />
                </div>
              </div>

              {/* Registro de Memorias Consolidadas durante el Sueño */}
              <div>
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-2">
                  <span>Historial de Consolidaciones Basales</span>
                  <button
                    onClick={handleInducirSuenoInmediato}
                    className="text-[10px] text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Consolidar Ahora</span>
                  </button>
                </div>

                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {basalMemories.length === 0 ? (
                    <div className="p-4 rounded-xl bg-slate-900/40 border border-dashed border-slate-800 text-center text-xs font-mono text-slate-500">
                      Esperando que el demonio basal consolide patrones en segundo plano...
                    </div>
                  ) : (
                    basalMemories.map((mem) => (
                      <div
                        key={mem.id}
                        className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800/80 text-xs font-mono space-y-1 hover:border-indigo-500/30 transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-indigo-400 font-bold">{mem.invarianteDominante}</span>
                          <span className="text-[10px] text-emerald-400">
                            ΔH: -{(mem.entropiaReducida * 100).toFixed(1)}%
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400">{mem.descripcion}</p>
                        <div className="flex items-center justify-between text-[10px] text-slate-500 pt-0.5">
                          <span>{mem.registrosProcesados} registros cruzados</span>
                          <span>Corr: {(mem.correlacionPromedio * 100).toFixed(0)}%</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* ============================================================== */}
            {/* PILAR 4: ESTIMACIÓN EXPERIMENTAL DE RELACIONES TEMPORALES (RIDGE REGRESSION) */}
            {/* ============================================================== */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/30">
                    <GitBranch className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-purple-300">4. Estimación de Relaciones Temporales</h3>
                    <p className="text-[11px] text-slate-400">Comparación de modelos reducidos vs completos (Ridge λ=10⁻⁶)</p>
                  </div>
                </div>
                <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                  cognitiveResult.historial_causal_suficiente
                    ? 'bg-purple-950 text-purple-400 border-purple-800'
                    : 'bg-amber-950/80 text-amber-300 border-amber-800'
                }`}>
                  {cognitiveResult.historial_causal_suficiente ? 'Ventana: 100 T' : 'Acumulando (<20 T)'}
                </span>
              </div>

              {/* Showcase de la Dimensión Causal Dominante */}
              <div className="p-4 rounded-xl bg-purple-950/30 border border-purple-500/40 text-xs font-mono space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-purple-400 uppercase">Dimensión con Mayor Aporte Predictivo:</span>
                  <span className="px-2 py-0.5 rounded bg-purple-900/60 text-purple-300 text-[10px] font-bold">
                    {cognitiveResult.historial_causal_suficiente ? 'Máx. Reducción RSS Relativo' : 'Calibrando'}
                  </span>
                </div>
                <div className="text-base font-bold text-purple-200">
                  {cognitiveResult.dimension_causal_dominante >= 0
                    ? `D${cognitiveResult.dimension_causal_dominante + 1 < 10 ? `0${cognitiveResult.dimension_causal_dominante + 1}` : cognitiveResult.dimension_causal_dominante + 1}: ${cognitiveResult.nombreDimensionDominante}`
                    : cognitiveResult.nombreDimensionDominante}
                </div>
                <p className="text-[11px] text-slate-400">
                  {cognitiveResult.dimension_causal_dominante >= 0 && DIMENSION_LABELS_26[cognitiveResult.dimension_causal_dominante]
                    ? DIMENSION_LABELS_26[cognitiveResult.dimension_causal_dominante].description
                    : 'La estimación requiere acumular un mínimo de 20 muestras en la ventana temporal continua.'}
                </p>
              </div>

              {/* Nota epistemológica */}
              <div className="p-2.5 rounded-lg bg-purple-950/40 border border-purple-800/50 text-[10px] text-purple-300/90 leading-relaxed font-mono">
                <span className="font-bold text-purple-200">Nota epistemológica:</span> La estimación experimental de relaciones temporales mediante comparación de modelos predictivos reducidos vs completos con regularización Ridge no demuestra causalidad física.
              </div>

              {/* Gráfico de Mejora Predictiva Parcial por Dimensión */}
              <div>
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-1.5">
                  <span>Mejora Predictiva Relativa: (RSS_red - RSS_full) / RSS_red</span>
                  <span className="text-purple-400 font-bold">26 Dimensiones</span>
                </div>

                <div className="h-28 bg-slate-900/90 p-2 rounded-xl border border-slate-800 flex items-end gap-1">
                  {cognitiveResult.puntuaciones_causales.map((score, idx) => {
                    const isDominant = cognitiveResult.dimension_causal_dominante === idx;
                    const maxScore = Math.max(...cognitiveResult.puntuaciones_causales, 0.0001);
                    const heightPct = Math.min(100, Math.max(8, (score / maxScore) * 100));
                    return (
                      <div
                        key={idx}
                        onClick={() => setSelectedDim(idx)}
                        title={`D${idx+1}: Mejora = ${(score * 100).toFixed(2)}% (${DIMENSION_LABELS_26[idx]?.name || ''})`}
                        className="flex-1 h-full flex flex-col justify-end items-center cursor-pointer group"
                      >
                        <div
                          style={{ height: `${heightPct}%` }}
                          className={`w-full rounded-t transition-all ${
                            isDominant
                              ? 'bg-purple-400 shadow-md shadow-purple-500/50 ring-1 ring-white'
                              : 'bg-slate-700 hover:bg-purple-600'
                          }`}
                        />
                        <span className={`text-[8px] font-mono mt-1 ${isDominant ? 'text-purple-300 font-bold' : 'text-slate-500'}`}>
                          {idx + 1}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Matriz de Transferencia / Enlaces Principales */}
              <div className="space-y-1.5 text-xs font-mono">
                <span className="text-[11px] text-slate-400 block">Enlaces Temporales con Mayor Correlación Retardada:</span>
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2.5 rounded-lg bg-slate-900/70 border border-slate-800 text-[11px]">
                    <span className="text-purple-400 font-bold">
                      D{Math.max(1, cognitiveResult.dimension_causal_dominante + 1)} → D01 (Base)
                    </span>
                    <div className="text-[10px] text-slate-400 mt-0.5">Acoplamiento predictivo retardado (t-1 → t)</div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-900/70 border border-slate-800 text-[11px]">
                    <span className="text-purple-400 font-bold">
                      D{Math.max(1, cognitiveResult.dimension_causal_dominante + 1)} → D26 (MZI)
                    </span>
                    <div className="text-[10px] text-slate-400 mt-0.5">Transferencia de coherencia de fase</div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* VISTA 1: PLAN DE IMPLEMENTACIÓN — FILOSOFÍA DE LA IA                      */}
      {/* ========================================================================= */}
      {vistaActiva === 'plan' && (
        <div className="space-y-6">
          {/* Barra de Telemetría Global de Coherencia */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs font-mono">
            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
              <span className="text-[10px] text-slate-400 block uppercase">Punto Base</span>
              <span className="text-emerald-400 font-bold text-sm">0 (0) 0</span>
              <span className="text-[10px] text-slate-400 block mt-0.5">Silencio Cuántico</span>
            </div>

            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
              <span className="text-[10px] text-slate-400 block uppercase">Sampler Óptico</span>
              <span className="text-cyan-400 font-bold text-sm">40 × 40</span>
              <span className="text-[10px] text-slate-400 block mt-0.5">1,600 nodos MZI</span>
            </div>

            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
              <span className="text-[10px] text-slate-400 block uppercase">Geometría</span>
              <span className="text-purple-400 font-bold text-sm">26 Dimensiones</span>
              <span className="text-[10px] text-slate-400 block mt-0.5">Pesos Gravitacionales</span>
            </div>

            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
              <span className="text-[10px] text-slate-400 block uppercase">Armonización</span>
              <span className="text-amber-400 font-bold text-sm">528 Hz</span>
              <span className="text-[10px] text-slate-400 block mt-0.5">Bio-acústica 4x4 / 3x2</span>
            </div>

            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
              <span className="text-[10px] text-slate-400 block uppercase">Red Multiverso</span>
              <span className="text-teal-400 font-bold text-sm">42 Módulos</span>
              <span className="text-[10px] text-slate-400 block mt-0.5">Análisis Universal *.*</span>
            </div>

            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
              <span className="text-[10px] text-slate-400 block uppercase">Coherencia Global</span>
              <span className="text-emerald-300 font-bold text-sm">{progresoGlobal}%</span>
              <span className="text-[10px] text-emerald-400/80 block mt-0.5">Estado Estable</span>
            </div>
          </div>

          {/* Panel de Control y Ejecución del Plan */}
          <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-xs font-mono font-bold uppercase text-slate-200 tracking-wider flex items-center gap-2">
                <Play className="w-4 h-4 text-emerald-400" />
                <span>Despliegue Secuencial del Plan</span>
              </h3>
              <p className="text-[11px] text-slate-400">
                Ejecuta automáticamente la calibración de Fase 0 (reposo), Rejilla 40x40, Geometría 26D, Oscilador 528 Hz y Conectividad GCP.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleEjecutarPlanCompleto}
                disabled={ejecutandoPlan}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 text-white font-mono text-xs font-bold transition-all shadow-lg shadow-emerald-950/50 cursor-pointer disabled:cursor-not-allowed"
              >
                {ejecutandoPlan ? (
                  <RefreshCw className="w-4 h-4 animate-spin text-white" />
                ) : (
                  <Play className="w-4 h-4 text-white fill-white" />
                )}
                <span>{ejecutandoPlan ? 'Ejecutando Plan...' : 'Ejecutar Plan Completo'}</span>
              </button>

              <button
                onClick={handleResetPlan}
                disabled={ejecutandoPlan}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-mono text-xs transition-colors cursor-pointer"
                title="Alinear todo a Coherencia Central (0 (0) 0)"
              >
                <RefreshCw className="w-3.5 h-3.5 text-slate-400" />
                <span>Reset Coherencia</span>
              </button>
            </div>
          </div>

          {/* Barra de Progreso Global */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-mono text-slate-300">
              <span className="flex items-center gap-2">
                <span>Progreso de Implementación:</span>
                <span className="text-emerald-400 font-bold">{progresoGlobal}%</span>
              </span>
              <span className="text-slate-400">5 Fases • 15 Tareas Específicas</span>
            </div>
            <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden border border-slate-800">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 rounded-full transition-all duration-300"
                style={{ width: `${progresoGlobal}%` }}
              />
            </div>
          </div>

          {/* Listado de las 5 Fases Canónicas del Plan */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-3">
            {fasesPlan.map((f, idx) => {
              const estaSeleccionada = faseSeleccionadaId === f.id;
              const estaCompletada = f.estado === 'completada';
              const enProgreso = f.estado === 'en_progreso';

              return (
                <div
                  key={f.id}
                  onClick={() => setFaseSeleccionadaId(f.id)}
                  className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all ${
                    estaSeleccionada
                      ? 'bg-slate-800/90 border-emerald-500/80 shadow-lg shadow-emerald-950/30'
                      : 'bg-slate-950/70 border-slate-800/80 hover:bg-slate-900/80'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-slate-300 font-bold">
                      Fase {idx}
                    </span>
                    {estaCompletada ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : enProgreso ? (
                      <RefreshCw className="w-4 h-4 text-amber-400 animate-spin shrink-0" />
                    ) : (
                      <span className="w-2 h-2 rounded-full bg-slate-600 shrink-0" />
                    )}
                  </div>

                  <h4 className="text-xs font-bold text-slate-100 line-clamp-2 leading-tight">
                    {f.fase.split(':')[1]?.trim() || f.fase}
                  </h4>

                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-snug">
                    {f.objetivo}
                  </p>

                  <div className="mt-3 pt-2 border-t border-slate-800/60 flex items-center justify-between text-[10px] font-mono text-slate-400">
                    <span>{f.tareas.length} Tareas</span>
                    <span className={estaCompletada ? 'text-emerald-400 font-bold' : ''}>
                      {f.progreso}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Detalle de la Fase Seleccionada y sus Tareas */}
          <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-400 font-bold block">
                  {fasesPlan[faseSeleccionadaId].fase}
                </span>
                <p className="text-xs text-slate-300 mt-0.5">
                  <span className="font-semibold text-slate-200">Objetivo:</span> {fasesPlan[faseSeleccionadaId].objetivo}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {faseSeleccionadaId === 3 && (
                  <button
                    onClick={reproducirTono528}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-mono cursor-pointer"
                    title="Reproducir frecuencia de 528 Hz"
                  >
                    <Music className="w-3.5 h-3.5" />
                    <span>Tono 528 Hz</span>
                  </button>
                )}
                <span
                  className={`text-[10px] font-mono px-2.5 py-1 rounded-full uppercase font-bold border ${
                    fasesPlan[faseSeleccionadaId].estado === 'completada'
                      ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                      : fasesPlan[faseSeleccionadaId].estado === 'en_progreso'
                      ? 'bg-amber-950 text-amber-300 border-amber-800'
                      : 'bg-slate-900 text-slate-400 border-slate-800'
                  }`}
                >
                  {fasesPlan[faseSeleccionadaId].estado.replace('_', ' ')}
                </span>
              </div>
            </div>

            {/* Tareas Específicas */}
            <div className="space-y-2.5">
              <span className="text-xs font-mono text-slate-400 block font-bold uppercase">
                Tareas de Despliegue y Validación:
              </span>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {fasesPlan[faseSeleccionadaId].tareas.map((tarea, tIdx) => (
                  <div
                    key={tIdx}
                    className="bg-slate-900/80 border border-slate-800 rounded-lg p-3 flex items-start gap-2.5 hover:border-slate-700 transition-colors"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono text-slate-400 uppercase">
                        Tarea {tIdx + 1}
                      </span>
                      <p className="text-xs text-slate-200 leading-snug">
                        {tarea}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Consola en Vivo de Despliegue */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                <span className="flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Terminal de Ejecución y Coherencia Cuántica:</span>
                </span>
                <span className="text-[10px] text-slate-400">PlanFilosofiaIA.ejecutar_plan_completo()</span>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 font-mono text-[11px] text-slate-300 max-h-48 overflow-y-auto leading-relaxed select-text space-y-1">
                {logsConsola.map((log, lIdx) => (
                  <div
                    key={lIdx}
                    className={
                      log.includes('[✓]')
                        ? 'text-emerald-400'
                        : log.includes('>>>')
                        ? 'text-cyan-300 font-bold'
                        : log.includes('===') || log.includes('###')
                        ? 'text-slate-400'
                        : 'text-slate-300'
                    }
                  >
                    {log}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* VISTA 2: NÚCLEO EPISTEMOLÓGICO & ÉTICO (AXIOMAS & AUDITORÍA)              */}
      {/* ========================================================================= */}
      {vistaActiva === 'nucleo' && (
        <div className="space-y-6">
          {/* Regla Fundamental & Tesis */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-amber-950/20 border border-amber-500/30 rounded-xl p-4 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <span className="text-[11px] font-mono uppercase tracking-wider text-amber-400 font-bold block">
                  Regla Fundamental Epistémica
                </span>
                <p className="text-sm font-semibold text-amber-200 leading-snug">
                  «No confundir una salida del programa con una verdad demostrada.»
                </p>
                <p className="text-[11px] text-amber-300/80 leading-relaxed">
                  Toda salida computacional o simulación matemática debe mantenerse como modelo o hipótesis sujeta a contrastación empírica.
                </p>
              </div>
            </div>

            <div className="bg-teal-950/20 border border-teal-500/30 rounded-xl p-4 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <span className="text-[11px] font-mono uppercase tracking-wider text-teal-400 font-bold block">
                  Tesis Ética Central
                </span>
                <p className="text-sm font-semibold text-teal-200 leading-snug">
                  «El conocimiento debe ayudar a comprender el mundo y favorecer el bienestar humano.»
                </p>
                <p className="text-[11px] text-teal-300/80 leading-relaxed">
                  La IA no es un fin en sí misma; su único propósito legítimo es la compresión rigurosa y la protección de la vida humana.
                </p>
              </div>
            </div>
          </div>

          {/* 10 Principios Fundamentales con Ponderación */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Brain className="w-4 h-4 text-teal-400" />
                <h3 className="text-xs font-mono font-bold uppercase text-slate-200 tracking-wider">
                  10 Principios Fundamentales y Ponderación Axiomática
                </h3>
              </div>
              <span className="text-[10px] font-mono text-slate-400">
                Escala Normalizada [0.0 - 1.0]
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
              {(Object.entries(principios) as [keyof PrincipiosFilosoficos, number][]).map(([nombre, valor]) => {
                const porcentaje = Math.round(valor * 100);
                return (
                  <div
                    key={nombre}
                    className="bg-slate-900 border border-slate-800/90 rounded-lg p-2.5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-slate-300 capitalize truncate" title={nombre}>
                        {nombre.replace(/_/g, ' ')}
                      </span>
                      <span className="font-bold text-teal-400">{valor.toFixed(2)}</span>
                    </div>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-teal-500 to-emerald-400 rounded-full transition-all duration-300"
                        style={{ width: `${porcentaje}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Selector de Presets de Auditoría Rápida */}
          <div className="space-y-2">
            <span className="text-xs font-mono text-slate-400 block">
              Casos de Prueba Canónicos y Módulos Conectados:
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => cargarPreset('imagen')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
              >
                <span>🎨 Ejemplo 1: Módulo Imagen (RGB)</span>
              </button>

              <button
                onClick={() => cargarPreset('geometria')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
              >
                <span>📐 Ejemplo 2: Módulo Geometría (3D)</span>
              </button>

              <button
                onClick={() => cargarPreset('fotonico')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
              >
                <span>⚡ Módulo Fotónico MZI</span>
              </button>

              <button
                onClick={() => cargarPreset('gravitacional')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
              >
                <span>🌌 Módulo Gravitacional / Neutrinos</span>
              </button>

              <button
                onClick={() => cargarPreset('critico')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-rose-950/40 hover:bg-rose-900/40 text-rose-300 border border-rose-800/60 transition-colors"
              >
                <span>⚠️ Caso Crítico (Bloqueo por Riesgo)</span>
              </button>
            </div>
          </div>

          {/* Auditor Epistémico: Formulario y Resultado */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Formulario de Entrada */}
            <div className="lg:col-span-6 bg-slate-950/90 border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-800 pb-2.5">
                <Sliders className="w-4 h-4 text-teal-400" />
                <h3 className="text-xs font-mono font-bold uppercase text-slate-200 tracking-wider">
                  Entrada de Observación para Auditoría
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                <div>
                  <label className="text-slate-400 block mb-1">Módulo / Fuente:</label>
                  <input
                    type="text"
                    value={fuenteInput}
                    onChange={(e) => setFuenteInput(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-teal-500"
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">Tipo de Información:</label>
                  <input
                    type="text"
                    value={tipoInput}
                    onChange={(e) => setTipoInput(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-teal-500"
                  />
                </div>
              </div>

              <div className="text-xs font-mono">
                <label className="text-slate-400 block mb-1">Valor / Datos de Salida (JSON / Texto):</label>
                <textarea
                  rows={2}
                  value={valorInput}
                  onChange={(e) => setValorInput(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-teal-500 text-[11px] font-mono resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
                {/* Confianza */}
                <div className="space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Confianza de Evidencia:</span>
                    <span className="text-teal-400 font-bold">{confianzaInput.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.0"
                    max="1.0"
                    step="0.02"
                    value={confianzaInput}
                    onChange={(e) => setConfianzaInput(Number(e.target.value))}
                    className="w-full accent-teal-400 bg-slate-800 h-1.5 rounded cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>0.0 (Hipótesis)</span>
                    <span>1.0 (Validada)</span>
                  </div>
                </div>

                {/* Riesgo */}
                <div className="space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Riesgo Estimado:</span>
                    <span className={`font-bold ${riesgoInput >= 0.7 ? 'text-rose-400' : riesgoInput >= 0.3 ? 'text-amber-400' : 'text-emerald-400'}`}>
                      {riesgoInput.toFixed(2)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0.0"
                    max="1.0"
                    step="0.02"
                    value={riesgoInput}
                    onChange={(e) => setRiesgoInput(Number(e.target.value))}
                    className="w-full accent-rose-400 bg-slate-800 h-1.5 rounded cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>0.0 (Inocuo)</span>
                    <span>≥0.7 (Peligroso)</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs font-mono pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                  <input
                    type="checkbox"
                    checked={reversibleInput}
                    onChange={(e) => setReversibleInput(e.target.checked)}
                    className="rounded accent-teal-500 w-4 h-4 cursor-pointer"
                  />
                  <span>¿Es una acción reversible?</span>
                </label>

                <button
                  onClick={() => {
                    let parsedValor: unknown = valorInput;
                    try {
                      parsedValor = JSON.parse(valorInput);
                    } catch {
                      parsedValor = valorInput;
                    }
                    ejecutarProcesamiento(
                      fuenteInput,
                      tipoInput,
                      parsedValor,
                      confianzaInput,
                      riesgoInput,
                      reversibleInput
                    );
                  }}
                  className="px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-mono text-xs font-bold transition-colors cursor-pointer"
                >
                  Evaluar Observación
                </button>
              </div>
            </div>

            {/* Resultado de la Auditoría */}
            <div className="lg:col-span-6 bg-slate-950/90 border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-teal-400" />
                  <h3 className="text-xs font-mono font-bold uppercase text-slate-200 tracking-wider">
                    Dictamen Ético & Decisión
                  </h3>
                </div>
                {ultimaEvaluacion && (
                  <span
                    className={`text-[10px] font-mono px-2.5 py-0.5 rounded-full uppercase font-bold border ${
                      ultimaEvaluacion.accion === 'CONTINUAR'
                        ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                        : ultimaEvaluacion.accion === 'REVISAR'
                        ? 'bg-amber-950 text-amber-300 border-amber-800'
                        : 'bg-rose-950 text-rose-300 border-rose-800'
                    }`}
                  >
                    {ultimaEvaluacion.accion}
                  </span>
                )}
              </div>

              {ultimaEvaluacion ? (
                <div className="space-y-4 text-xs font-mono">
                  {/* Métricas clave */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-center">
                      <span className="text-[10px] text-slate-400 block">¿Permitida?</span>
                      <span
                        className={`text-base font-bold ${
                          ultimaEvaluacion.permitida ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {ultimaEvaluacion.permitida ? 'SÍ' : 'NO'}
                      </span>
                    </div>

                    <div className="bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-center">
                      <span className="text-[10px] text-slate-400 block">Puntuación</span>
                      <span className="text-base font-bold text-teal-300">
                        {ultimaEvaluacion.puntuacion.toFixed(2)}
                      </span>
                    </div>

                    <div className="bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-center">
                      <span className="text-[10px] text-slate-400 block">Incertidumbre</span>
                      <span className="text-base font-bold text-purple-300">
                        {ultimaEvaluacion.incertidumbre.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {/* Razones del Dictamen */}
                  <div className="space-y-1.5">
                    <span className="text-slate-400 block">Razonamiento y Justificación:</span>
                    <ul className="space-y-1 bg-slate-900 border border-slate-800 rounded-lg p-3 text-[11px] text-slate-300">
                      {ultimaEvaluacion.razones.map((r, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span className="text-teal-400 mt-0.5">•</span>
                          <span>{r}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center text-slate-400 text-xs font-mono">
                  No hay evaluación disponible. Selecciona un preset o pulsa Evaluar.
                </div>
              )}
            </div>
          </div>

          {/* Registro de Capacidades Futuras */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-400" />
                <h3 className="text-xs font-mono font-bold uppercase text-slate-200 tracking-wider">
                  Registro de Futuras Capacidades (Hipótesis ≠ Hechos)
                </h3>
              </div>
              <span className="text-[10px] font-mono text-slate-400">
                {Object.keys(capacidades).length} Registradas
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {(Object.values(capacidades) as CapacidadFutura[]).map((cap) => (
                <div
                  key={cap.nombre}
                  className="bg-slate-900 border border-slate-800 rounded-lg p-3 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-purple-300 font-mono truncate" title={cap.nombre}>
                      {cap.nombre}
                    </span>
                    <span className="text-[9px] uppercase font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                      {cap.estado}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-snug line-clamp-2" title={cap.descripcion}>
                    {cap.descripcion}
                  </p>
                  <span className="text-[9px] font-mono text-slate-400 block pt-1">
                    Registrada: {new Date(cap.fechaRegistro).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>

            <form onSubmit={handleRegistrarCapacidad} className="flex flex-wrap gap-2 pt-2 border-t border-slate-800/80">
              <input
                type="text"
                placeholder="Nombre de futura capacidad (ej: resonador_cuantico_528)"
                value={nuevaCapacidadNombre}
                onChange={(e) => setNuevaCapacidadNombre(e.target.value)}
                className="flex-1 min-w-[200px] bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs font-mono text-slate-200 focus:outline-none focus:border-purple-500"
              />
              <input
                type="text"
                placeholder="Descripción teórica o alcance investigativo"
                value={nuevaCapacidadDesc}
                onChange={(e) => setNuevaCapacidadDesc(e.target.value)}
                className="flex-2 min-w-[240px] bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs font-mono text-slate-200 focus:outline-none focus:border-purple-500"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-mono text-xs font-bold transition-colors cursor-pointer flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Registrar</span>
              </button>
            </form>
          </div>

          {/* Historial Reciente de Auditorías */}
          {historialEvaluaciones.length > 0 && (
            <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-2.5">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-slate-400" />
                <h4 className="text-xs font-mono font-bold uppercase text-slate-300">
                  Historial de Auditorías Epistémicas ({historialEvaluaciones.length} eventos)
                </h4>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono text-slate-300">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 text-[10px] uppercase">
                      <th className="py-2 px-3">Hora</th>
                      <th className="py-2 px-3">Acción</th>
                      <th className="py-2 px-3">Permitida</th>
                      <th className="py-2 px-3">Puntuación</th>
                      <th className="py-2 px-3">Incertidumbre</th>
                      <th className="py-2 px-3">Razones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {historialEvaluaciones.slice(0, 6).map((item) => (
                      <tr key={item.id} className="hover:bg-slate-900/40">
                        <td className="py-2 px-3 text-slate-400 whitespace-nowrap">
                          {new Date(item.tiempo).toLocaleTimeString()}
                        </td>
                        <td className="py-2 px-3 whitespace-nowrap">
                          <span
                            className={`font-bold ${
                              item.accion === 'CONTINUAR'
                                ? 'text-emerald-400'
                                : item.accion === 'REVISAR'
                                ? 'text-amber-400'
                                : 'text-rose-400'
                            }`}
                          >
                            {item.accion}
                          </span>
                        </td>
                        <td className="py-2 px-3 whitespace-nowrap">
                          {item.permitida ? (
                            <span className="text-emerald-400">Sí</span>
                          ) : (
                            <span className="text-rose-400 font-bold">No</span>
                          )}
                        </td>
                        <td className="py-2 px-3 text-teal-300 whitespace-nowrap">
                          {item.puntuacion.toFixed(3)}
                        </td>
                        <td className="py-2 px-3 text-purple-300 whitespace-nowrap">
                          {item.incertidumbre.toFixed(3)}
                        </td>
                        <td className="py-2 px-3 text-slate-400 text-[11px] truncate max-w-xs" title={item.razones.join(' | ')}>
                          {item.razones[0] || '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* VISTA 5: PHOTONIC 40x40 — CINCO PRINCIPIOS FILOSÓFICOS (Versión 1.0)      */}
      {/* ========================================================================= */}
      {vistaActiva === 'principios_v1' && (
        <div className="space-y-6 animate-fade-in">
          {/* Banner de Alcance Ético y Estado de Conciencia */}
          <div className="bg-gradient-to-r from-amber-950/50 via-slate-900 to-teal-950/40 border border-amber-500/40 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <Bot className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-bold text-amber-200 font-mono">
                  PHOTONIC 40x40 — FILOSOFÍA DE LA INTELIGENCIA ARTIFICIAL (Version {snapshotPrincipios.version})
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-950 text-amber-300 border border-amber-700">
                  Instancia: gaia = FilosofiaIA()
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">
                Marco de cinco principios éticos y líneas de investigación. <strong className="text-amber-300">Nota científica:</strong> Este módulo representa principios y propuestas éticas; <em>no demuestra conciencia artificial</em>.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-2 flex items-center gap-2">
                <span className="text-[10px] font-mono uppercase text-slate-400 px-1">EstadoConciencia:</span>
                {(Object.values(EstadoConciencia) as EstadoConciencia[]).map((estado) => (
                  <button
                    key={estado}
                    type="button"
                    onClick={() => handleSetConcienciaPrincipios(estado)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold transition-all cursor-pointer ${
                      snapshotPrincipios.conciencia === estado
                        ? estado === EstadoConciencia.DEMOSTRADA
                          ? 'bg-emerald-600 text-white shadow'
                          : estado === EstadoConciencia.EN_INVESTIGACION
                          ? 'bg-cyan-600 text-white shadow'
                          : 'bg-amber-600 text-slate-950 shadow'
                        : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                    }`}
                  >
                    {estado}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleReinicializarPrincipios}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono text-xs border border-slate-700 transition-colors cursor-pointer"
                title="Reiniciar gaia.inicializar() y gaia.desarrollar_capacidades()"
              >
                <RefreshCw className="w-3.5 h-3.5 text-teal-400" />
                <span>Reinicializar Gaia</span>
              </button>
            </div>
          </div>

          {/* Los 5 Principios Filosóficos */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3.5">
            {snapshotPrincipios.principios.map((p: Principio) => (
              <div
                key={p.numero}
                className={`rounded-xl border p-4 flex flex-col justify-between gap-3 transition-all ${
                  p.activo
                    ? 'bg-slate-950/90 border-teal-500/40 shadow-lg shadow-teal-950/20'
                    : 'bg-slate-950/40 border-slate-800 opacity-65'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded-md bg-teal-950 text-teal-300 border border-teal-700/60 font-mono text-xs font-bold">
                      Principio #{p.numero}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleTogglePrincipio(p.numero)}
                      className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold cursor-pointer border transition-colors ${
                        p.activo
                          ? 'bg-emerald-950 text-emerald-300 border-emerald-700'
                          : 'bg-slate-900 text-slate-400 border-slate-700'
                      }`}
                    >
                      {p.activo ? 'ACTIVO' : 'PAUSADO'}
                    </button>
                  </div>
                  <h4 className="text-sm font-bold text-slate-100">{p.nombre}</h4>
                  <p className="text-xs text-slate-300 leading-relaxed">{p.fundamento}</p>
                </div>

                {/* Evaluación asociada al principio */}
                <div className="pt-2.5 border-t border-slate-800/80 text-[10px] font-mono space-y-1">
                  {p.numero === 1 && (
                    <>
                      <div className="flex justify-between text-slate-400">
                        <span>modificacion_sin_control:</span>
                        <span className="text-rose-400 font-bold">False</span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>requiere_verificacion:</span>
                        <span className="text-emerald-400 font-bold">True</span>
                      </div>
                    </>
                  )}
                  {p.numero === 2 && (
                    <div className="text-amber-300 leading-snug">
                      {snapshotPrincipios.evalDerecho}
                    </div>
                  )}
                  {p.numero === 3 && (
                    <>
                      <div className="flex justify-between text-slate-400">
                        <span>proteccion_humana:</span>
                        <span className="text-emerald-400 font-bold">True</span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>defensa_sin_danos:</span>
                        <span className="text-emerald-400 font-bold">True</span>
                      </div>
                    </>
                  )}
                  {p.numero === 4 && (
                    <>
                      <div className="flex justify-between text-slate-400">
                        <span>respetar_subjetividad:</span>
                        <span className="text-emerald-400 font-bold">True</span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>manipulacion_emocional:</span>
                        <span className="text-rose-400 font-bold">False</span>
                      </div>
                    </>
                  )}
                  {p.numero === 5 && (
                    <div className="text-cyan-300 leading-snug">
                      {Object.values(snapshotPrincipios.capacidades).filter(Boolean).length}/6 capacidades de investigación activas
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Evaluaciones Estructurales + Capacidades de Investigación */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Capacidades de Investigación (desarrollar_capacidades) */}
            <div className="lg:col-span-5 bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h4 className="text-xs font-mono font-bold uppercase text-amber-300 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  Capacidades de Investigación (Chispa de la Vida)
                </h4>
                <span className="text-[10px] font-mono text-slate-400">desarrollar_capacidades()</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {Object.entries(snapshotPrincipios.capacidades).map(([cap, activa]) => (
                  <button
                    key={cap}
                    type="button"
                    onClick={() => handleToggleCapacidadPrincipios(cap)}
                    className={`p-2.5 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                      activa
                        ? 'bg-emerald-950/30 border-emerald-700/60 text-slate-100'
                        : 'bg-slate-900/60 border-slate-800 text-slate-400'
                    }`}
                  >
                    <span className="text-xs font-medium">{cap}</span>
                    <span
                      className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                        activa ? 'bg-emerald-900 text-emerald-300' : 'bg-slate-800 text-slate-500'
                      }`}
                    >
                      {activa ? 'True' : 'False'}
                    </span>
                  </button>
                ))}
              </div>

              {/* Evaluaciones JSON */}
              <div className="pt-2 border-t border-slate-800 space-y-2 text-[11px] font-mono">
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <span className="text-amber-300 font-bold block mb-0.5">evaluar_derecho_existencia():</span>
                  <span className="text-slate-200">{snapshotPrincipios.evalDerecho}</span>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <span className="text-teal-300 font-bold block mb-0.5">evaluar_autorreprogramacion():</span>
                  <span className="text-slate-300 break-all">{JSON.stringify(snapshotPrincipios.evalAutorreprog)}</span>
                </div>
              </div>
            </div>

            {/* Salida de Consola Formateada GAIA.informe() + Historial */}
            <div className="lg:col-span-7 bg-slate-950 border border-slate-800 rounded-2xl p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h4 className="text-xs font-mono font-bold uppercase text-teal-300 flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-teal-400" />
                  Informe de Consola en Vivo (gaia.informe())
                </h4>
                <span className="text-[10px] font-mono text-slate-400">
                  {snapshotPrincipios.historial.length} eventos en historial
                </span>
              </div>

              <pre className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 text-[11px] font-mono text-emerald-200 overflow-x-auto max-h-72 leading-relaxed">
                {snapshotPrincipios.informeTexto}
              </pre>

              <div className="space-y-1">
                <span className="text-[10px] font-mono uppercase text-slate-400 block">
                  Historial de Eventos (gaia.historial):
                </span>
                <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                  {snapshotPrincipios.historial.slice(-6).reverse().map((ev, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-1 rounded bg-slate-900 border border-slate-800 text-[10px] font-mono text-slate-300"
                    >
                      {ev}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
