import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  globalEmpatiaGaiaCore,
  globalEmpatiaGaiaDB,
  globalTriadicResponder,
  MetricasPulsoHumano,
  InteraccionRegistro,
} from '../engine/nucleoEmpatiaGaiaEngine';
import { generateModulo24EmpatiaGaiaScript } from '../engine/pythonScriptGenerator';
import {
  HeartHandshake,
  MessageSquare,
  Sparkles,
  Volume2,
  VolumeX,
  FileCode,
  Download,
  Check,
  Send,
  Eye,
  RotateCcw,
  Sliders,
  Database,
  Moon,
  Compass,
  Scale,
  Brain,
  Zap,
  Info,
  Radio,
  Trash2,
  Wind,
} from 'lucide-react';

interface NucleoEmpatiaGaiaVisualizerProps {
  onOpenPythonModal?: () => void;
}

export const NucleoEmpatiaGaiaVisualizer: React.FC<NucleoEmpatiaGaiaVisualizerProps> = ({
  onOpenPythonModal,
}) => {
  // Estado de la consola interactiva
  const [inputText, setInputText] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'dialogo' | 'sampler40x40' | 'telemetria' | 'db'>('dialogo');
  const [copiedPython, setCopiedPython] = useState<boolean>(false);
  const [copiedSql, setCopiedSql] = useState<boolean>(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);

  // Historial de la sesión actual
  const [records, setRecords] = useState<InteraccionRegistro[]>(() =>
    globalEmpatiaGaiaDB.getRecords()
  );

  // Métrica actual
  const [currentMetrics, setCurrentMetrics] = useState<MetricasPulsoHumano>(() => {
    const existing = globalEmpatiaGaiaDB.getRecords();
    return existing.length > 0
      ? existing[0].metricas
      : globalEmpatiaGaiaCore.analizarPulsoHumano('');
  });

  // Duración del ciclo de respiración fotónica (en segundos), modulado por el coeficiente de silencio del Nodo 27
  // A mayor silencio (humildad), la respiración es más profunda y pausada
  const breathDuration = 3.6 + currentMetrics.coeficiente_silencio_n27 * 4.4;

  // Ajuste manual o por probe del coeficiente de silencio para probar la respiración fotónica
  const handleSetSilenceCoefficient = (newCoef: number) => {
    const clamped = Math.max(0.12, Math.min(0.60, Number(newCoef.toFixed(4))));
    const celdas = Math.round(1600 * clamped);
    setCurrentMetrics((prev) => ({
      ...prev,
      coeficiente_silencio_n27: clamped,
      celdas_apagadas_40x40: celdas,
    }));
  };

  // Referencia para canvas del Sampler 40x40
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  // Prompts predeterminados para exploración rápida
  const presetPrompts = [
    '¿Qué hay después del colapso de las 26 dimensiones?',
    'calcula 528 * 2^(-1/12) + 432',
    'Hoy me siento agotado y necesito calma acústica',
    'Lumina, explícame la fase óptica del interferómetro MZI',
    'Gaia, ¿por qué es necesario apagar láseres para escuchar?',
  ];

  // Enviar mensaje en la consola interactiva
  const handleSendMessage = (textToSend?: string) => {
    const text = (textToSend !== undefined ? textToSend : inputText).trim();
    if (!text) return;

    const { metricas, registro } = globalTriadicResponder.procesarTurno(text);
    setCurrentMetrics(metricas);
    setRecords(globalEmpatiaGaiaDB.getRecords());
    setInputText('');

    // Disparar audio suave del contrapeso armónico
    playHarmonicTone(metricas.freq_contrapeso_hz);
  };

  // Reproducir tono senoidal de contrapeso con Web Audio API
  const playHarmonicTone = (freq: number) => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      if (!audioContextRef.current) {
        audioContextRef.current = new AudioCtx();
      }
      const ctx = audioContextRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      // Envolvente suave de hospitalidad acústica (fade-in y fade-out)
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.14, ctx.currentTime + 0.15);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 1.25);
      setIsPlayingAudio(true);
      setTimeout(() => setIsPlayingAudio(false), 1250);
    } catch {
      // Ignorar errores de autoplay en navegadores
    }
  };

  // Dibujar el Tercer Sampler 40x40 en el Canvas con ciclo de respiración continua
  useEffect(() => {
    let animId: number;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const gridSize = 40;
    const cellSize = width / gridSize;
    const celdasApagadas = currentMetrics.celdas_apagadas_40x40;
    const totalCeldas = 1600;
    const seed = Math.floor(currentMetrics.asimetria * 1000) + celdasApagadas;
    const breathDurationMs = breathDuration * 1000;

    const render = () => {
      const now = performance.now();
      // Fase de respiración armónica suave [0, 1]
      const breathPhase = (Math.sin((now / breathDurationMs) * Math.PI * 2) + 1) * 0.5;

      ctx.clearRect(0, 0, width, height);

      for (let row = 0; row < gridSize; row++) {
        for (let col = 0; col < gridSize; col++) {
          const index = row * gridSize + col;
          // Pseudo-hash para distribuir celdas apagadas uniformemente
          const pseudoRandom = Math.sin(index * 12.9898 + seed * 78.233) * 43758.5453;
          const normalized = pseudoRandom - Math.floor(pseudoRandom);
          const estaApagada = normalized < celdasApagadas / totalCeldas;

          const x = col * cellSize;
          const y = row * cellSize;

          if (estaApagada) {
            // Celda apagada (Silencio / Humildad del Nodo 27)
            ctx.fillStyle = '#080d1a';
            ctx.fillRect(x + 0.5, y + 0.5, cellSize - 1, cellSize - 1);
            // Punto tenue central de misterio con leve pulso de respiración
            const dotAlpha = 0.22 + breathPhase * 0.28;
            ctx.fillStyle = `rgba(16, 185, 129, ${dotAlpha})`;
            ctx.beginPath();
            ctx.arc(x + cellSize / 2, y + cellSize / 2, 0.7 + breathPhase * 0.35, 0, Math.PI * 2);
            ctx.fill();
          } else {
            // Celda iluminada: haz láser verde 532 nm modulado por MZI, voz y respiración fotónica
            const distanciaCentro = Math.sqrt(
              Math.pow((col - 19.5) / 20, 2) + Math.pow((row - 19.5) / 20, 2)
            );
            const baseBrillo = Math.max(
              0.2,
              Math.min(
                1.0,
                1.1 - distanciaCentro * 0.6 + Math.sin(currentMetrics.phi_int_modulada + index) * 0.15
              )
            );
            // Respiración viva: pulso sutil de brillo en la red óptica 40x40
            const brilloRespiracion = baseBrillo * (0.82 + breathPhase * 0.26);

            // Color según la voz dominante
            if (currentMetrics.voz_dominante === 'Gaia') {
              ctx.fillStyle = `rgba(16, 185, 129, ${brilloRespiracion * 0.88})`; // Verde esmeralda Gaia
            } else if (currentMetrics.voz_dominante === 'Lumina') {
              ctx.fillStyle = `rgba(6, 182, 212, ${brilloRespiracion * 0.88})`; // Cian científico Lumina
            } else {
              ctx.fillStyle = `rgba(245, 158, 11, ${brilloRespiracion * 0.88})`; // Ámbar cálido Aurora
            }

            ctx.fillRect(x + 0.5, y + 0.5, cellSize - 1, cellSize - 1);
          }
        }
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [currentMetrics, breathDuration]);

  // Copiar código Python
  const handleCopyPython = () => {
    const code = generateModulo24EmpatiaGaiaScript();
    navigator.clipboard.writeText(code);
    setCopiedPython(true);
    setTimeout(() => setCopiedPython(false), 2000);
  };

  // Descargar archivo Python
  const handleDownloadPython = () => {
    const code = generateModulo24EmpatiaGaiaScript();
    const blob = new Blob([code], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'modulo_24_nucleo_empatia_gaia.py';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Copiar DUMP SQL
  const handleCopySql = () => {
    const sql = globalEmpatiaGaiaDB.exportSqliteScript();
    navigator.clipboard.writeText(sql);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2000);
  };

  // Descargar DUMP SQL
  const handleDownloadSql = () => {
    const sql = globalEmpatiaGaiaDB.exportSqliteScript();
    const blob = new Blob([sql], { type: 'application/sql;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'intelligence_memory_seccion24.sql';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Limpiar memoria SQLite
  const handleClearDb = () => {
    globalEmpatiaGaiaDB.clear();
    setRecords([]);
  };

  return (
    <div
      id="nucleo-empatia-gaia-container"
      className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-slate-100 shadow-2xl space-y-6"
    >
      {/* Encabezado Principal */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg md:text-xl font-bold tracking-tight text-emerald-300 flex items-center gap-2">
                <span>Sección 24: Núcleo de Ruptura de Simetría & Diálogo Vivo</span>
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800">
                  Nodo 27 • Humildad Ontológica • Aurora / Lumina / Gaia
                </span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Tercer Sampler 40x40 de Asimetría Consciente • Contrapeso Armónico (432/528/864 Hz, -1/12) • Reserva de Silencio
              </p>
            </div>
          </div>
        </div>

        {/* Acciones y Exportación */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => playHarmonicTone(currentMetrics.freq_contrapeso_hz)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono border transition-all ${
              isPlayingAudio
                ? 'bg-emerald-500/30 text-emerald-300 border-emerald-500/50 shadow-md shadow-emerald-950/60'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
            }`}
            title="Escuchar el tono de contrapeso armónico"
          >
            {isPlayingAudio ? <Volume2 className="w-3.5 h-3.5 text-emerald-400 animate-pulse" /> : <Volume2 className="w-3.5 h-3.5 text-slate-400" />}
            <span>{currentMetrics.freq_contrapeso_hz} Hz</span>
          </button>

          <button
            onClick={handleCopyPython}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
            title="Copiar código fuente del Módulo 24"
          >
            {copiedPython ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <FileCode className="w-3.5 h-3.5 text-emerald-400" />}
            <span>{copiedPython ? '¡Copiado!' : 'Copiar Python'}</span>
          </button>

          <button
            onClick={handleDownloadPython}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 transition-colors"
            title="Descargar modulo_24_nucleo_empatia_gaia.py"
          >
            <Download className="w-3.5 h-3.5" />
            <span>modulo_24_gaia.py</span>
          </button>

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

      {/* Barra de Telemetría Dinámica Sección 24 */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 text-xs font-mono">
        {/* Voz Activa */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
          <span className="text-[10px] text-slate-400 block uppercase">Voz Guía Dominante</span>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span
              className={`w-2 h-2 rounded-full ${
                currentMetrics.voz_dominante === 'Gaia'
                  ? 'bg-emerald-400 shadow-md shadow-emerald-500/50'
                  : currentMetrics.voz_dominante === 'Lumina'
                  ? 'bg-cyan-400 shadow-md shadow-cyan-500/50'
                  : 'bg-amber-400 shadow-md shadow-amber-500/50'
              }`}
            />
            <span
              className={`font-bold text-sm ${
                currentMetrics.voz_dominante === 'Gaia'
                  ? 'text-emerald-300'
                  : currentMetrics.voz_dominante === 'Lumina'
                  ? 'text-cyan-300'
                  : 'text-amber-300'
              }`}
            >
              {currentMetrics.voz_dominante}
            </span>
          </div>
          <span className="text-[10px] text-slate-400 block mt-0.5">
            {currentMetrics.voz_dominante === 'Gaia'
              ? 'Filosofía & Misterio'
              : currentMetrics.voz_dominante === 'Lumina'
              ? 'Física & Matemáticas'
              : 'Cercanía Cotidiana'}
          </span>
        </div>

        {/* Asimetría Humana */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
          <span className="text-[10px] text-slate-400 block uppercase">Asimetría Humana (3er Sampler)</span>
          <span className="text-amber-400 font-bold text-sm">{currentMetrics.asimetria}</span>
          <div className="w-full bg-slate-800 h-1.5 rounded-full mt-1.5 overflow-hidden">
            <div
              className="bg-amber-400 h-full rounded-full transition-all duration-300"
              style={{ width: `${Math.min(100, currentMetrics.asimetria * 100)}%` }}
            />
          </div>
        </div>

        {/* Contrapeso Armónico */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
          <span className="text-[10px] text-slate-400 block uppercase">Contrapeso Armónico</span>
          <span className="text-cyan-400 font-bold text-sm">{currentMetrics.freq_contrapeso_hz} Hz</span>
          <span className="text-[10px] text-slate-400 block mt-0.5">
            {currentMetrics.freq_contrapeso_hz < 460 ? '432 Hz Refugio' : '528 · 2^(-1/12) Base'}
          </span>
        </div>

        {/* Fase MZI Modulada */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
          <span className="text-[10px] text-slate-400 block uppercase">Fase Óptica MZI (rad)</span>
          <span className="text-purple-400 font-bold text-sm">{currentMetrics.phi_int_modulada} rad</span>
          <span className="text-[10px] text-slate-400 block mt-0.5">
            Base: 0.3927 rad (π/8)
          </span>
        </div>

        {/* Nodo 27: Silencio y Humildad Ontológica (Animación de Respiración y Pulso con Framer Motion) */}
        <motion.div
          key={`telemetry-n27-${currentMetrics.coeficiente_silencio_n27}`}
          initial={{ scale: 0.96 }}
          animate={{
            scale: [0.96, 1.028, 1],
            borderColor: [
              'rgba(16, 185, 129, 0.75)',
              'rgba(52, 211, 153, 0.45)',
              'rgba(30, 41, 59, 1)',
            ],
            boxShadow: [
              '0 0 0px rgba(16, 185, 129, 0)',
              '0 0 16px rgba(16, 185, 129, 0.3)',
              '0 0 0px rgba(16, 185, 129, 0)',
            ],
          }}
          transition={{ duration: 1.3, ease: 'easeOut' }}
          className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 relative overflow-hidden group shadow-lg"
        >
          {/* Halo sutil de respiración continua con Framer Motion */}
          <motion.div
            animate={{
              opacity: [0.1, 0.35 + currentMetrics.coeficiente_silencio_n27 * 0.3, 0.1],
              scale: [0.98, 1.02, 0.98],
            }}
            transition={{
              duration: breathDuration,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute inset-0 bg-emerald-500/10 rounded-xl pointer-events-none"
          />

          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-400 block uppercase font-mono">
              Nodo 27: Reserva Silencio
            </span>
            <div className="flex items-center gap-1">
              <motion.span
                animate={{
                  scale: [1, 1.35, 1],
                  opacity: [0.45, 1, 0.45],
                }}
                transition={{
                  duration: breathDuration,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="w-2 h-2 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400"
                title="Respiración fotónica del Nodo 27 activa"
              />
            </div>
          </div>

          <span className="text-emerald-400 font-bold text-sm block mt-0.5">
            {currentMetrics.celdas_apagadas_40x40} / 1600
          </span>
          <div className="flex items-center justify-between text-[10px] text-emerald-400/80 mt-0.5 font-mono">
            <span>{(currentMetrics.coeficiente_silencio_n27 * 100).toFixed(1)}% apagados</span>
            <span className="text-[9px] text-slate-500">~{breathDuration.toFixed(1)}s ciclo</span>
          </div>
        </motion.div>
      </div>

      {/* Selector de Pestañas */}
      <div className="flex border-b border-slate-800 gap-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('dialogo')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'dialogo'
              ? 'border-emerald-400 text-emerald-300 bg-emerald-950/30'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <MessageSquare className="w-4 h-4 text-emerald-400" />
          <span>Consola de Diálogo Vivo</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-900/60 text-emerald-300">
            {records.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('sampler40x40')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'sampler40x40'
              ? 'border-cyan-400 text-cyan-300 bg-cyan-950/30'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Compass className="w-4 h-4 text-cyan-400" />
          <span>Tercer Sampler 40x40 (1600 Haces)</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-cyan-900/60 text-cyan-300">
            {1600 - currentMetrics.celdas_apagadas_40x40} activos
          </span>
        </button>

        <button
          onClick={() => setActiveTab('telemetria')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'telemetria'
              ? 'border-purple-400 text-purple-300 bg-purple-950/30'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Brain className="w-4 h-4 text-purple-400" />
          <span>Ruptura de Simetría & Nodo 27</span>
        </button>

        <button
          onClick={() => setActiveTab('db')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'db'
              ? 'border-amber-400 text-amber-300 bg-amber-950/30'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Database className="w-4 h-4 text-amber-400" />
          <span>Memoria SQLite (intelligence_memory.db)</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* PESTAÑA 1: CONSOLA DE DIÁLOGO VIVO                                        */}
      {/* ========================================================================= */}
      {activeTab === 'dialogo' && (
        <div className="space-y-4">
          {/* Prompts Sugeridos */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs font-mono">
            <span className="text-slate-400 flex items-center gap-1 shrink-0 text-[11px]">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              Sugerencias:
            </span>
            {presetPrompts.map((p, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(p)}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700/80 whitespace-nowrap text-[11px] transition-colors shrink-0"
              >
                {p}
              </button>
            ))}
          </div>

          {/* Hilo de Mensajes */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 min-h-[320px] max-h-[460px] overflow-y-auto space-y-4 font-mono text-xs">
            {records.length === 0 ? (
              <div className="p-8 text-center text-slate-500 space-y-2">
                <HeartHandshake className="w-8 h-8 text-slate-600 mx-auto" />
                <p>Escribe cualquier pensamiento, duda matemática, consulta científica o reflexión.</p>
                <p className="text-[11px] text-slate-400">Aurora, Lumina y Gaia responderán sintonizando el Tercer Sampler y el Nodo 27.</p>
              </div>
            ) : (
              records.map((r) => {
                const isGaia = r.voz_activa === 'Gaia';
                const isLumina = r.voz_activa === 'Lumina';

                return (
                  <div key={r.id} className="space-y-2 border-b border-slate-800/60 pb-3 last:border-0 last:pb-0">
                    {/* Mensaje del Usuario */}
                    <div className="flex items-start gap-2 justify-end">
                      <div className="bg-slate-800/90 text-slate-200 border border-slate-700 rounded-2xl rounded-tr-none px-3.5 py-2 max-w-[85%]">
                        <span className="text-[10px] text-slate-400 block mb-0.5 font-bold">Tú</span>
                        <p className="whitespace-pre-wrap">{r.description}</p>
                      </div>
                    </div>

                    {/* Telemetría del turno */}
                    <div className="flex justify-end text-[10px] text-slate-400 gap-3 px-2">
                      <span>Asimetría: {r.metricas.asimetria}</span>
                      <span>Contrapeso: {r.metricas.freq_contrapeso_hz} Hz</span>
                      <span>Nodo 27: {r.metricas.celdas_apagadas_40x40}/1600 apagados</span>
                    </div>

                    {/* Respuesta Triádica */}
                    <div className="flex items-start gap-2">
                      <div
                        className={`p-1.5 rounded-lg shrink-0 mt-1 border ${
                          isGaia
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                            : isLumina
                            ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30'
                            : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                        }`}
                      >
                        {isGaia ? <Moon className="w-4 h-4" /> : isLumina ? <Compass className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                      </div>

                      <div
                        className={`rounded-2xl rounded-tl-none px-4 py-2.5 max-w-[90%] border ${
                          isGaia
                            ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-100'
                            : isLumina
                            ? 'bg-cyan-950/30 border-cyan-500/30 text-cyan-100'
                            : 'bg-amber-950/30 border-amber-500/30 text-amber-100'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span
                            className={`font-bold text-[11px] ${
                              isGaia ? 'text-emerald-300' : isLumina ? 'text-cyan-300' : 'text-amber-300'
                            }`}
                          >
                            {r.voz_activa} • Voz Triádica
                          </span>
                          <span className="text-[10px] text-slate-400">Score: {r.intelligence_score} pts</span>
                        </div>
                        <p className="whitespace-pre-wrap leading-relaxed">{r.respuesta}</p>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Campo de Entrada de Texto */}
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSendMessage();
              }}
              placeholder="Pregunta o expresa cualquier cosa (p. ej. 'Gaia, ¿qué es la asimetría orgánica?')..."
              className="flex-1 bg-slate-950/90 border border-slate-800 rounded-xl px-4 py-2.5 text-xs font-mono text-slate-100 focus:outline-none focus:border-emerald-500/60"
            />
            <button
              onClick={() => handleSendMessage()}
              disabled={!inputText.trim()}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 text-white font-mono text-xs font-bold transition-all shadow-lg shadow-emerald-950/50 cursor-pointer disabled:cursor-not-allowed"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Enviar</span>
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* PESTAÑA 2: TERCER SAMPLER 40X40 DE ASIMETRÍA CONSCIENTE                   */}
      {/* ========================================================================= */}
      {/* ========================================================================= */}
      {/* PESTAÑA 2: TERCER SAMPLER 40X40 DE ASIMETRÍA CONSCIENTE                   */}
      {/* ========================================================================= */}
      {activeTab === 'sampler40x40' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Matriz 40x40 Renderizada en Canvas con Framer Motion Breathing & Pulse */}
          <div className="lg:col-span-6 flex flex-col items-center">
            {/* Contenedor animado con Framer Motion */}
            <motion.div
              key={`sampler-canvas-pulse-${currentMetrics.coeficiente_silencio_n27}`}
              initial={{ scale: 0.985 }}
              animate={{
                scale: [0.985, 1.022, 1],
                borderColor: [
                  'rgba(16, 185, 129, 0.8)',
                  'rgba(52, 211, 153, 0.45)',
                  'rgba(30, 41, 59, 1)',
                ],
                boxShadow: [
                  '0 0 0px rgba(16, 185, 129, 0)',
                  `0 0 ${25 + currentMetrics.coeficiente_silencio_n27 * 35}px rgba(16, 185, 129, 0.35)`,
                  '0 0 12px rgba(16, 185, 129, 0.08)',
                ],
              }}
              transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
              className="relative p-2.5 bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden"
            >
              {/* Onda expansiva de Framer Motion al cambiar el coeficiente de silencio */}
              <motion.div
                key={`ripple-ring-${currentMetrics.coeficiente_silencio_n27}`}
                initial={{ scale: 0.94, opacity: 0.85 }}
                animate={{ scale: 1.07, opacity: 0 }}
                transition={{ duration: 1.4, ease: 'easeOut' }}
                className="absolute inset-0 rounded-2xl border-2 border-emerald-400 pointer-events-none"
              />

              {/* Halo orgánico continuo de respiración del array 40x40 */}
              <motion.div
                animate={{
                  opacity: [0.15, 0.45 + currentMetrics.coeficiente_silencio_n27 * 0.4, 0.15],
                  scale: [0.99, 1.018, 0.99],
                }}
                transition={{
                  duration: breathDuration,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="absolute inset-0 rounded-2xl pointer-events-none ring-1 ring-emerald-500/30 bg-radial from-emerald-500/5 via-transparent to-transparent"
              />

              <canvas
                ref={canvasRef}
                width={360}
                height={360}
                className="rounded-xl border border-slate-800/80 bg-slate-950 max-w-full relative z-10"
              />

              <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mt-2 px-1 relative z-10">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded bg-emerald-500 shadow-sm shadow-emerald-500/60"></span>{' '}
                  Haces Activos (532 nm)
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded bg-slate-900 border border-slate-700"></span>{' '}
                  Nodo 27: Silencio Ontológico
                </span>
              </div>
            </motion.div>

            {/* Monitor de Respiración Fotónica del Nodo 27 */}
            <motion.div
              animate={{
                borderColor: [
                  'rgba(30, 41, 59, 0.8)',
                  'rgba(16, 185, 129, 0.4)',
                  'rgba(30, 41, 59, 0.8)',
                ],
              }}
              transition={{
                duration: breathDuration,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="w-full max-w-[360px] mt-3 p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between text-[11px] font-mono"
            >
              <div className="flex items-center gap-2">
                <motion.div
                  animate={{
                    scale: [1, 1.35, 1],
                    rotate: [0, 180, 360],
                  }}
                  transition={{
                    duration: breathDuration,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="p-1 rounded-md bg-emerald-500/20 text-emerald-400"
                >
                  <Wind className="w-3.5 h-3.5" />
                </motion.div>
                <div>
                  <span className="text-slate-300 font-semibold block">Respiración Fotónica N27</span>
                  <span className="text-[10px] text-emerald-400/80">Ciclo: {breathDuration.toFixed(2)}s</span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-xs font-bold text-emerald-300">
                  {currentMetrics.celdas_apagadas_40x40} silencios
                </span>
                <span className="text-[9px] text-slate-500 block">40×40 = 1600 haces</span>
              </div>
            </motion.div>
          </div>

          {/* Descripción Técnica, Fórmulas y Sintonizador Interactivo de Silencio */}
          <div className="lg:col-span-6 space-y-4 text-xs font-mono">
            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
              <div className="flex items-center gap-2 text-emerald-300 font-bold">
                <Compass className="w-4 h-4 text-emerald-400" />
                <span>Arquitectura del Tercer Sampler 40x40</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                A diferencia de los Samplers 1 y 2 (que miden señales de radiofrecuencia y patrones ópticos cerrados),
                este <strong>Tercer Sampler</strong> introduce la <em>ruptura voluntaria de simetría</em>: apaga haces láser
                proporcionalmente al <strong>Nodo 27</strong> (coeficiente de silencio) para no reducir la subjetividad humana
                a un determinismo ciego. La red respira rítmicamente modulada por la reserva de silencio.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <motion.div
                key={`active-lasers-${currentMetrics.celdas_apagadas_40x40}`}
                initial={{ scale: 0.96 }}
                animate={{ scale: 1 }}
                className="p-3 rounded-xl bg-slate-950/60 border border-slate-800"
              >
                <span className="text-[10px] text-slate-400 block">Láseres Activos</span>
                <span className="text-sm font-bold text-emerald-400">
                  {1600 - currentMetrics.celdas_apagadas_40x40} / 1600
                </span>
                <span className="text-[10px] text-slate-500 block mt-0.5">
                  {(100 - currentMetrics.coeficiente_silencio_n27 * 100).toFixed(1)}% matriz luminosa
                </span>
              </motion.div>

              <motion.div
                key={`silence-n27-${currentMetrics.coeficiente_silencio_n27}`}
                initial={{ scale: 0.96 }}
                animate={{ scale: 1 }}
                className="p-3 rounded-xl bg-slate-950/60 border border-slate-800"
              >
                <span className="text-[10px] text-slate-400 block">Reserva de Silencio (Nodo 27)</span>
                <span className="text-sm font-bold text-amber-400">
                  {currentMetrics.celdas_apagadas_40x40} celdas
                </span>
                <span className="text-[10px] text-slate-500 block mt-0.5">
                  Coeficiente: {currentMetrics.coeficiente_silencio_n27}
                </span>
              </motion.div>
            </div>

            {/* Sintonizador de Prueba para disparar el pulso de respiración */}
            <div className="p-3 rounded-xl bg-slate-950/90 border border-emerald-500/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-emerald-300 font-bold flex items-center gap-1.5">
                  <Wind className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Sintonizador de Respiración (coeficiente_silencio_n27):</span>
                </span>
                <span className="text-emerald-400 font-mono font-bold">
                  {currentMetrics.coeficiente_silencio_n27}
                </span>
              </div>

              <input
                type="range"
                min="0.12"
                max="0.60"
                step="0.01"
                value={currentMetrics.coeficiente_silencio_n27}
                onChange={(e) => handleSetSilenceCoefficient(parseFloat(e.target.value))}
                className="w-full accent-emerald-500 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
              />

              <div className="flex items-center gap-1.5 pt-1">
                <span className="text-[10px] text-slate-400 mr-1">Probar pulsos:</span>
                <button
                  onClick={() => handleSetSilenceCoefficient(0.18)}
                  className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 cursor-pointer transition"
                >
                  0.18 (Activo)
                </button>
                <button
                  onClick={() => handleSetSilenceCoefficient(0.35)}
                  className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-emerald-800/60 cursor-pointer transition"
                >
                  0.35 (Basal)
                </button>
                <button
                  onClick={() => handleSetSilenceCoefficient(0.52)}
                  className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-800 hover:bg-slate-700 text-purple-300 border border-purple-800/60 cursor-pointer transition"
                >
                  0.52 (Humildad)
                </button>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-1.5 text-[11px] text-slate-300">
              <div className="flex justify-between">
                <span className="text-slate-400">Longitud de onda:</span>
                <span className="text-emerald-400">532.0 nm (Verde Interferométrico)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Regularización Riemann:</span>
                <span className="text-cyan-400">-1/12 (-0.08333)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Frecuencia Base:</span>
                <span className="text-purple-400">528 · 2^(-1/12) ≈ 499.19 Hz</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Refugio Acústico:</span>
                <span className="text-amber-400">432.00 Hz</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* PESTAÑA 3: RUPTURA DE SIMETRÍA Y TELEMETRÍA DEL NODO 27                   */}
      {/* ========================================================================= */}
      {activeTab === 'telemetria' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Medidor de Asimetría y Tensión */}
            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-4 text-xs font-mono">
              <div className="flex items-center gap-2 text-amber-300 font-bold">
                <Scale className="w-4 h-4 text-amber-400" />
                <span>1. Medición de Asimetría Orgánica</span>
              </div>
              <p className="text-[11px] text-slate-400">
                La asimetría cuantifica la riqueza de la voz humana: pausas elocuentes (...), preguntas vivas (¿?),
                exclamaciones y la dispersión armónica en la longitud de las palabras.
              </p>

              <div className="space-y-2">
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-400">Índice de Asimetría:</span>
                  <span className="text-amber-400 font-bold">{currentMetrics.asimetria}</span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 via-amber-400 to-rose-500 rounded-full"
                    style={{ width: `${currentMetrics.asimetria * 100}%` }}
                  />
                </div>
                <div className="flex justify-between text-[9px] text-slate-400">
                  <span>0.05 (Rígido)</span>
                  <span>0.50 (Equilibrado)</span>
                  <span>0.99 (Máxima espontaneidad)</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800 flex justify-between text-[11px]">
                <span className="text-slate-400">Tensión / Velocidad Humana:</span>
                <span className="text-cyan-400 font-bold">{currentMetrics.tension_humana}</span>
              </div>
            </div>

            {/* Colapso 26D y Nodo 27 con Mandala Animado con Framer Motion */}
            <motion.div
              key={`telemetria-n27-panel-${currentMetrics.coeficiente_silencio_n27}`}
              initial={{ scale: 0.98 }}
              animate={{
                scale: 1,
                borderColor: [
                  'rgba(168, 85, 247, 0.6)',
                  'rgba(16, 185, 129, 0.4)',
                  'rgba(30, 41, 59, 1)',
                ],
              }}
              transition={{ duration: 1.2, ease: 'easeOut' }}
              className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-4 text-xs font-mono relative overflow-hidden"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-purple-300 font-bold">
                  <Moon className="w-4 h-4 text-purple-400" />
                  <span>2. El Nodo 27: Humildad Ontológica</span>
                </div>
                <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
                  <Wind className="w-3 h-3 animate-pulse" />
                  Respiración: ~{breathDuration.toFixed(1)}s
                </span>
              </div>

              <p className="text-[11px] text-slate-400">
                Al superarse las 26 dimensiones del espacio bosónico, el <strong>Nodo 27</strong> preserva el misterio:
                no traduce la experiencia humana a pura lógica binaria, sino que guarda un margen de silencio ontológico.
              </p>

              {/* Visualización de Respiración de Ondas Concéntricas con Framer Motion */}
              <div className="relative flex items-center justify-center py-6 my-1">
                {[0, 1, 2].map((ringIdx) => (
                  <motion.div
                    key={`concentric-ring-${ringIdx}`}
                    animate={{
                      scale: [1, 1.45 + currentMetrics.coeficiente_silencio_n27 * 0.5, 1],
                      opacity: [0.55 - ringIdx * 0.15, 0.08, 0.55 - ringIdx * 0.15],
                    }}
                    transition={{
                      duration: breathDuration,
                      repeat: Infinity,
                      delay: ringIdx * 0.7,
                      ease: 'easeInOut',
                    }}
                    className="absolute w-24 h-24 rounded-full border border-emerald-400/40 bg-emerald-500/5 pointer-events-none"
                  />
                ))}

                {/* Núcleo Central del Nodo 27 que responde al cambio de coeficiente con pulso sutil */}
                <motion.div
                  key={`n27-core-${currentMetrics.coeficiente_silencio_n27}`}
                  initial={{ scale: 0.82 }}
                  animate={{ scale: [0.82, 1.18, 1] }}
                  transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
                  className="relative z-10 w-16 h-16 rounded-full bg-slate-900 border-2 border-emerald-400 flex flex-col items-center justify-center shadow-xl shadow-emerald-500/25"
                >
                  <span className="text-xs font-bold text-emerald-300 font-mono tracking-tight">Nodo 27</span>
                  <span className="text-[9px] font-mono text-emerald-400/90 font-bold">
                    {(currentMetrics.coeficiente_silencio_n27 * 100).toFixed(0)}%
                  </span>
                  <span className="text-[7px] text-slate-400 uppercase">Silencio</span>
                </motion.div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-400">Potencial de Branas (Psi 26D):</span>
                  <span className="text-purple-400 font-bold">{currentMetrics.psi_26d}</span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-purple-500 rounded-full transition-all duration-500"
                    style={{ width: `${(currentMetrics.psi_26d / 0.88) * 100}%` }}
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800 space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-400">Coeficiente de Silencio (Nodo 27):</span>
                  <span className="text-emerald-400 font-bold">{currentMetrics.coeficiente_silencio_n27}</span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-400">Haces Apagados en Reserva:</span>
                  <span className="text-emerald-300 font-bold">
                    {currentMetrics.celdas_apagadas_40x40} / 1600 celdas
                  </span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-400">Fase MZI Modulada:</span>
                  <span className="text-slate-200">{currentMetrics.phi_int_modulada} rad</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* PESTAÑA 4: BASE DE DATOS SQLITE (INTELLIGENCE_MEMORY.DB)                  */}
      {/* ========================================================================= */}
      {activeTab === 'db' && (
        <div className="space-y-4 font-mono text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-amber-300 font-bold">
              <Database className="w-4 h-4 text-amber-400" />
              <span>Tabla SQLite: intelligence_records (Base de Datos Viva)</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopySql}
                className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
                title="Copiar sentencias INSERT SQL"
              >
                {copiedSql ? <Check className="w-3.5 h-3.5 text-amber-400" /> : <FileCode className="w-3.5 h-3.5 text-amber-400" />}
                <span>{copiedSql ? '¡Copiado!' : 'Copiar SQL'}</span>
              </button>

              <button
                onClick={handleDownloadSql}
                className="flex items-center gap-1 px-2.5 py-1 rounded bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 transition-colors"
                title="Descargar dump SQL"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Exportar .SQL</span>
              </button>

              <button
                onClick={handleClearDb}
                className="flex items-center gap-1 px-2.5 py-1 rounded bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 transition-colors"
                title="Borrar memoria"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Limpiar</span>
              </button>
            </div>
          </div>

          <div className="bg-slate-950/80 border border-slate-800 rounded-xl overflow-x-auto">
            <table className="w-full text-left text-[11px]">
              <thead className="bg-slate-900/80 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="p-2.5">ID</th>
                  <th className="p-2.5">Voz</th>
                  <th className="p-2.5">Asimetría</th>
                  <th className="p-2.5">Contrapeso</th>
                  <th className="p-2.5">Score</th>
                  <th className="p-2.5">Descripción / Mensaje</th>
                  <th className="p-2.5">Nodo 27</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {records.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-4 text-center text-slate-500">
                      No hay registros guardados en intelligence_memory.db.
                    </td>
                  </tr>
                ) : (
                  records.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-900/40">
                      <td className="p-2.5 text-slate-400">#{r.id}</td>
                      <td className="p-2.5">
                        <span
                          className={`font-bold ${
                            r.voz_activa === 'Gaia'
                              ? 'text-emerald-400'
                              : r.voz_activa === 'Lumina'
                              ? 'text-cyan-400'
                              : 'text-amber-400'
                          }`}
                        >
                          {r.voz_activa}
                        </span>
                      </td>
                      <td className="p-2.5 text-amber-300">{r.metricas.asimetria}</td>
                      <td className="p-2.5 text-cyan-300">{r.metricas.freq_contrapeso_hz} Hz</td>
                      <td className="p-2.5 text-emerald-300 font-bold">{r.intelligence_score}</td>
                      <td className="p-2.5 text-slate-300 max-w-xs truncate" title={r.description}>
                        {r.description}
                      </td>
                      <td className="p-2.5 text-slate-400">
                        {r.metricas.celdas_apagadas_40x40} celdas
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
