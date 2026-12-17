import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  LiveAudioBuffer,
  SemanticReconstructor,
  MinimalTechnoModulator,
  MinimalTechnoAudioEngine,
  BufferedWordItem,
  TrackMuteSoloState,
} from '../engine/minimalTechnoEngine';
import { generateMinimalTechnoModulatorScript } from '../engine/pythonScriptGenerator';
import {
  Play,
  Square,
  Sliders,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  Copy,
  Check,
  Code,
  Radio,
  Sparkles,
  Trash2,
  Send,
  RefreshCw,
  Activity,
  Layers,
  Music,
} from 'lucide-react';

interface MinimalTechnoVisualizerProps {
  onOpenPythonModal?: () => void;
}

export const MinimalTechnoVisualizer: React.FC<MinimalTechnoVisualizerProps> = ({
  onOpenPythonModal,
}) => {
  // Instancias del motor
  const audioBufferRef = useRef<LiveAudioBuffer>(new LiveAudioBuffer(30.0));
  const modulatorRef = useRef<MinimalTechnoModulator>(new MinimalTechnoModulator(126));
  const synthRef = useRef<MinimalTechnoAudioEngine>(new MinimalTechnoAudioEngine());

  // Estado del Secuenciador y Transporte
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [currentCycle, setCurrentCycle] = useState<number>(1);
  const [bpm, setBpm] = useState<number>(126);
  const [volume, setVolume] = useState<number>(0.75);
  const [enableTts, setEnableTts] = useState<boolean>(false);
  const [isCopied, setIsCopied] = useState<boolean>(false);

  // Mute / Solo de pistas
  const [muteState, setMuteState] = useState<TrackMuteSoloState>({
    kick: false,
    clap: false,
    hats: false,
    bass: false,
    vocal: false,
  });

  // Estado del Buffer Temporal y Motor Semántico
  const [bufferItems, setBufferItems] = useState<BufferedWordItem[]>([]);
  const [newWordInput, setNewWordInput] = useState<string>('');
  const [isSimulatingFeed, setIsSimulatingFeed] = useState<boolean>(true);
  const [isMicListening, setIsMicListening] = useState<boolean>(false);

  // Reconocimiento de voz del navegador (Web Speech API)
  const recognitionRef = useRef<any>(null);

  // Palabras predeterminadas para inyección rápida
  const quickWords = useMemo(
    () => [
      'el',
      'pulso',
      'late',
      'espacio',
      'la',
      'máquina',
      'mueve',
      'silencio',
      'onda',
      'vibra',
      'tiempo',
      'frecuencia',
      'un',
      'código',
      'crece',
      'universo',
    ],
    []
  );

  // Frase actual y análisis semántico
  const snapshotWords = useMemo(() => {
    return bufferItems.map((b) => b.word);
  }, [bufferItems]);

  const semanticAnalysis = useMemo(() => {
    return SemanticReconstructor.analyze(snapshotWords);
  }, [snapshotWords]);

  const activePhrase = semanticAnalysis.phrase;

  // Matriz de 64 pasos calculada con el cuarteto actual
  const sequenceMatrix = useMemo(() => {
    return modulatorRef.current.generateFullMatrix(activePhrase);
  }, [activePhrase]);

  // Actualizar buffer periódicamente y simular diálogo
  useEffect(() => {
    // Inyectar semillas iniciales
    audioBufferRef.current.pushPhrase('el pulso de la máquina mueve el silencio');
    setBufferItems(audioBufferRef.current.getDetailedBuffer());

    const bufferTimer = setInterval(() => {
      audioBufferRef.current.purge();
      setBufferItems(audioBufferRef.current.getDetailedBuffer());
    }, 800);

    return () => clearInterval(bufferTimer);
  }, []);

  // Simulación de conversación continua si está activa
  useEffect(() => {
    if (!isSimulatingFeed) return;

    const streamWords = [
      'resonancia',
      'ritmo',
      'materia',
      'fluye',
      'luz',
      'quiebra',
      'señal',
      'vibra',
      'noche',
      'entra',
      'órbita',
      'profundo',
    ];
    let idx = 0;

    const feedInterval = setInterval(() => {
      const nextWord = streamWords[idx % streamWords.length];
      audioBufferRef.current.pushWord(nextWord);
      setBufferItems(audioBufferRef.current.getDetailedBuffer());
      idx++;
    }, 4200);

    return () => clearInterval(feedInterval);
  }, [isSimulatingFeed]);

  // Manejo de BPM
  const handleBpmChange = (newVal: number) => {
    setBpm(newVal);
    modulatorRef.current.setBpm(newVal);
  };

  // Manejo de Volumen
  const handleVolumeChange = (newVal: number) => {
    setVolume(newVal);
    synthRef.current.setVolume(newVal);
  };

  // Toggle Mute pista
  const toggleMute = (track: keyof TrackMuteSoloState) => {
    const nextState = !muteState[track];
    setMuteState((prev) => ({ ...prev, [track]: nextState }));
    synthRef.current.setTrackMute(track, nextState);
  };

  // Disparo vocal TTS
  const triggerSpeechSynthesis = useCallback(
    (word: string) => {
      if (!enableTts || typeof window === 'undefined' || !window.speechSynthesis) return;
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(word);
        utterance.lang = 'es-ES';
        utterance.rate = 1.35;
        utterance.pitch = 0.75; // Voz minimal techno más grave y robótica
        utterance.volume = volume * 0.7;
        window.speechSynthesis.speak(utterance);
      } catch {
        // Ignorar fallos de speech
      }
    },
    [enableTts, volume]
  );

  // Bucle de transporte y secuenciación en tiempo real
  const stepRef = useRef<number>(0);
  const cycleRef = useRef<number>(1);
  const animFrameRef = useRef<number | null>(null);
  const lastStepTimeRef = useRef<number>(0);

  useEffect(() => {
    stepRef.current = currentStep;
  }, [currentStep]);

  useEffect(() => {
    if (!isPlaying) {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
      return;
    }

    const stepMs = modulatorRef.current.getStepDurationMs();
    lastStepTimeRef.current = performance.now();

    const loop = (now: number) => {
      const elapsed = now - lastStepTimeRef.current;
      if (elapsed >= stepMs) {
        lastStepTimeRef.current = now;

        const nextStep = (stepRef.current + 1) % 64;
        if (nextStep === 0) {
          cycleRef.current += 1;
          setCurrentCycle(cycleRef.current);
        }

        stepRef.current = nextStep;
        setCurrentStep(nextStep);

        // Disparar audio del paso actual
        const currentStepInfo = sequenceMatrix[nextStep];
        if (currentStepInfo) {
          synthRef.current.playStep(currentStepInfo);

          // Si el paso modula una palabra en la cabeza de compás (paso 0 de cada 16)
          if (nextStep % 16 === 0) {
            triggerSpeechSynthesis(currentStepInfo.activeWord);
          }
        }
      }
      animFrameRef.current = requestAnimationFrame(loop);
    };

    animFrameRef.current = requestAnimationFrame(loop);

    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
    };
  }, [isPlaying, sequenceMatrix, triggerSpeechSynthesis]);

  // Manejo de Reconocimiento de Voz (Web Speech API)
  const toggleMicrophone = () => {
    if (isMicListening) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
      setIsMicListening(false);
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('Tu navegador no soporta Web Speech Recognition API. Usa el campo de texto o los botones rápidos.');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'es-ES';
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onresult = (event: any) => {
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            const transcript = event.results[i][0].transcript;
            audioBufferRef.current.pushPhrase(transcript);
            setBufferItems(audioBufferRef.current.getDetailedBuffer());
          }
        }
      };

      recognition.onerror = () => {
        setIsMicListening(false);
      };

      recognition.onend = () => {
        setIsMicListening(false);
      };

      recognition.start();
      recognitionRef.current = recognition;
      setIsMicListening(true);
    } catch {
      setIsMicListening(false);
    }
  };

  // Inyectar palabra manual
  const handleAddWord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWordInput.trim()) return;
    audioBufferRef.current.pushPhrase(newWordInput);
    setBufferItems(audioBufferRef.current.getDetailedBuffer());
    setNewWordInput('');
  };

  // Copiar código Python
  const handleCopyPython = () => {
    const code = generateMinimalTechnoModulatorScript();
    navigator.clipboard.writeText(code);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2200);
  };

  const activeStepInfo = sequenceMatrix[currentStep] || sequenceMatrix[0];
  const activeBar = Math.floor(currentStep / 16);
  const activeStepInBar = currentStep % 16;

  return (
    <section className="bg-slate-950 border border-slate-800 rounded-2xl p-5 md:p-7 shadow-2xl space-y-6 text-slate-100 font-sans">
      {/* 1. Header con Filosofía Zero-Pill */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <Music className="w-5 h-5 text-emerald-400" />
            <h2 className="text-xl md:text-2xl font-bold tracking-tight text-slate-100">
              Secuenciador Minimal Techno 4×64
            </h2>
          </div>
          <p className="text-xs md:text-sm text-slate-400">
            Modulación 4/16 gobernada por Motor Semántico Sintáctico y Buffer Temporal de 30s
          </p>
          {/* Metadata en texto desprovisto de píldoras estáticas */}
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 pt-1">
            <span className="text-emerald-400 font-medium">{bpm} BPM</span>
            <span aria-hidden="true">·</span>
            <span>4 Compases (64 Steps)</span>
            <span aria-hidden="true">·</span>
            <span>Modulación 4/16</span>
            <span aria-hidden="true">·</span>
            <span>Ventana 30s</span>
            <span aria-hidden="true">·</span>
            <span className="text-cyan-400 font-medium">Sujeto + Verbo + Objeto</span>
          </div>
        </div>

        {/* Acciones de exportación y Python */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyPython}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 hover:text-white transition-all cursor-pointer"
            title="Copiar código del secuenciador en Python"
          >
            {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{isCopied ? 'Copiado' : 'Copiar Python'}</span>
          </button>

          {onOpenPythonModal && (
            <button
              onClick={onOpenPythonModal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-950/80 border border-emerald-700/60 hover:bg-emerald-900 text-emerald-300 transition-all cursor-pointer shadow-sm"
              title="Abrir Compendio Maestro de Scripts Python"
            >
              <Code className="w-3.5 h-3.5 text-emerald-400" />
              <span>Ver Script 41</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. Barra de Transporte & Controles Principales */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
        {/* Play / Stop y Step Indicator */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer shadow-md ${
              isPlaying
                ? 'bg-rose-600 hover:bg-rose-500 text-white'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white'
            }`}
          >
            {isPlaying ? <Square className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
            <span>{isPlaying ? 'Detener' : 'Iniciar Secuencia'}</span>
          </button>

          <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
            <div className="text-xs text-slate-400">
              <span className="text-slate-500">Paso:</span>{' '}
              <span className="font-mono text-emerald-400 font-bold text-sm">
                {String(currentStep).padStart(2, '0')}/63
              </span>
            </div>
            <div className="text-xs text-slate-400">
              <span className="text-slate-500">Compás:</span>{' '}
              <span className="font-mono text-cyan-400 font-bold text-sm">{activeBar + 1}/4</span>
            </div>
            <div className="text-xs text-slate-400">
              <span className="text-slate-500">Ciclo:</span>{' '}
              <span className="font-mono text-amber-400 font-bold text-sm">{currentCycle}</span>
            </div>
          </div>
        </div>

        {/* Sliders: BPM & Volumen */}
        <div className="flex flex-wrap items-center gap-6">
          {/* BPM Slider */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-medium">BPM:</span>
            <input
              type="range"
              min={90}
              max={150}
              value={bpm}
              onChange={(e) => handleBpmChange(Number(e.target.value))}
              className="w-24 accent-emerald-500 cursor-pointer"
            />
            <span className="font-mono text-xs text-emerald-400 font-semibold w-8">{bpm}</span>
          </div>

          {/* Volume Slider */}
          <div className="flex items-center gap-2">
            {volume === 0 ? (
              <VolumeX className="w-4 h-4 text-slate-500" />
            ) : (
              <Volume2 className="w-4 h-4 text-emerald-400" />
            )}
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => handleVolumeChange(Number(e.target.value))}
              className="w-20 accent-emerald-500 cursor-pointer"
            />
            <span className="font-mono text-xs text-slate-300 w-8">{Math.round(volume * 100)}%</span>
          </div>

          {/* TTS Vocal Toggle */}
          <button
            onClick={() => setEnableTts(!enableTts)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
              enableTts
                ? 'bg-cyan-950/70 border-cyan-700 text-cyan-300'
                : 'bg-slate-950 border-slate-800 text-slate-500 hover:text-slate-300'
            }`}
            title="Activa síntesis de voz en tiempo real con Web Speech para modular el cuarteto"
          >
            <Radio className="w-3.5 h-3.5" />
            <span>Voz Robótica TTS: {enableTts ? 'ON' : 'OFF'}</span>
          </button>
        </div>
      </div>

      {/* 3. Matriz de Secuenciación 4x64 con Vista 4/16 */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 md:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-400" />
              <span>Cuadrícula 4×64 Steps & Modulación 4/16</span>
            </h3>
            <p className="text-xs text-slate-400">
              4 Compases de 16 semicorcheas sincronizados con el cuarteto sintáctico
            </p>
          </div>

          {/* Estado de Modulación en tiempo real */}
          <div className="flex items-center gap-3 text-xs bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5">
            <div>
              <span className="text-slate-500">Palabra Modulada:</span>{' '}
              <span className="text-emerald-400 font-bold uppercase tracking-wider font-mono">
                {activeStepInfo.activeWord}
              </span>{' '}
              <span className="text-slate-500 text-[10px]">({activeStepInfo.wordRole})</span>
            </div>
            <span aria-hidden="true" className="text-slate-700">·</span>
            <div>
              <span className="text-slate-500">Cutoff:</span>{' '}
              <span className="text-cyan-400 font-mono">{activeStepInfo.cutoffHz} Hz</span>
            </div>
            <span aria-hidden="true" className="text-slate-700">·</span>
            <div>
              <span className="text-slate-500">Resonancia Q:</span>{' '}
              <span className="text-amber-400 font-mono">{activeStepInfo.resonanceQ.toFixed(1)}</span>
            </div>
          </div>
        </div>

        {/* 4 Compases Tabulados (Visualización 4x16 en Cuadrícula) */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-3">
          {[0, 1, 2, 3].map((barIdx) => {
            const barWordsRole = ['Artículo', 'Sujeto', 'Verbo', 'Complemento'][barIdx];
            const barWord = activePhrase[barIdx] || '';
            const isThisBarActive = activeBar === barIdx;

            return (
              <div
                key={barIdx}
                className={`rounded-xl border p-3 transition-all ${
                  isThisBarActive
                    ? 'bg-slate-950 border-emerald-500/60 ring-1 ring-emerald-500/30'
                    : 'bg-slate-950/60 border-slate-800/80'
                }`}
              >
                {/* Header del Compás */}
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800 text-xs">
                  <div className="font-semibold text-slate-300">
                    Compás {barIdx + 1}/4
                  </div>
                  <div className="text-[11px] font-mono text-emerald-400 font-bold uppercase">
                    «{barWord}»
                  </div>
                </div>

                <div className="text-[10px] text-slate-500 mb-2">
                  Rol: {barWordsRole} · Pasos {barIdx * 16} a {barIdx * 16 + 15}
                </div>

                {/* Micro-Pasos (16 pasos) */}
                <div className="grid grid-cols-8 gap-1">
                  {Array.from({ length: 16 }).map((_, stepOffset) => {
                    const globalStep = barIdx * 16 + stepOffset;
                    const stepData = sequenceMatrix[globalStep];
                    const isStepCurrentlyPlaying = currentStep === globalStep;

                    // Colores según elementos disparados
                    let triggerBg = 'bg-slate-800/60 border-slate-700/40 text-slate-600';
                    if (stepData.isKick) triggerBg = 'bg-rose-950 border-rose-600/80 text-rose-300 font-bold';
                    else if (stepData.isClap) triggerBg = 'bg-amber-950 border-amber-600/80 text-amber-300';
                    else if (stepData.isOpenHat) triggerBg = 'bg-cyan-950 border-cyan-600/80 text-cyan-300';
                    else if (stepData.isBass) triggerBg = 'bg-indigo-950 border-indigo-600/80 text-indigo-300';

                    return (
                      <div
                        key={stepOffset}
                        className={`h-7 rounded flex flex-col items-center justify-center text-[9px] font-mono border transition-all ${
                          isStepCurrentlyPlaying
                            ? 'ring-2 ring-emerald-400 bg-emerald-400 text-slate-950 font-bold scale-105 z-10'
                            : triggerBg
                        }`}
                        title={`Paso ${globalStep} (1/16 ${stepOffset}): ${
                          stepData.isKick ? 'KICK ' : ''
                        }${stepData.isClap ? 'CLAP ' : ''}${stepData.isOpenHat ? 'OHAT ' : ''}${
                          stepData.isBass ? 'BASS ' : ''
                        }`}
                      >
                        <span>{stepOffset + 1}</span>
                      </div>
                    );
                  })}
                </div>

                {/* Sub-indicador de tiempos de negra (1, 2, 3, 4) */}
                <div className="grid grid-cols-4 gap-1 mt-1 text-[8px] text-slate-500 text-center font-mono">
                  <div>Beat 1</div>
                  <div>Beat 2</div>
                  <div>Beat 3</div>
                  <div>Beat 4</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Pistas Individuales y Mute/Solo */}
        <div className="pt-2 space-y-1.5 text-xs">
          <div className="text-[11px] text-slate-400 font-semibold mb-1 flex items-center justify-between">
            <span>Control de Canales Acústicos:</span>
            <span className="text-slate-500 font-normal">Haz clic para silenciar/activar pistas individuales</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'kick', label: 'Kick (909 Sub)', color: 'text-rose-400 border-rose-800' },
              { id: 'clap', label: 'Clap (Rimshot)', color: 'text-amber-400 border-amber-800' },
              { id: 'hats', label: 'Hi-Hats (Offbeat)', color: 'text-cyan-400 border-cyan-800' },
              { id: 'bass', label: 'Sub-Bass (55 Hz)', color: 'text-indigo-400 border-indigo-800' },
              { id: 'vocal', label: 'Vocal Accent', color: 'text-emerald-400 border-emerald-800' },
            ].map((trk) => {
              const isMuted = muteState[trk.id as keyof TrackMuteSoloState];
              return (
                <button
                  key={trk.id}
                  onClick={() => toggleMute(trk.id as keyof TrackMuteSoloState)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                    isMuted
                      ? 'bg-slate-950 border-slate-800 text-slate-600 line-through'
                      : `bg-slate-900 ${trk.color} text-slate-200`
                  }`}
                >
                  {isMuted ? `Muted: ${trk.label}` : `Activo: ${trk.label}`}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4. Doble Panel: Buffer Temporal 30s & Motor Semántico */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Panel Izquierdo: Buffer Temporal de 30 Segundos */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 md:p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-bold text-slate-200">
                  Buffer Temporal (Ventana Deslizante 30s)
                </h3>
              </div>
              <button
                onClick={() => {
                  audioBufferRef.current.clear();
                  setBufferItems([]);
                }}
                className="text-[11px] text-slate-500 hover:text-rose-400 flex items-center gap-1 cursor-pointer transition-colors"
                title="Vaciar buffer de palabras"
              >
                <Trash2 className="w-3 h-3" />
                <span>Limpiar</span>
              </button>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Las palabras capturadas en vivo expiran tras 30 segundos mediante purga de envejecimiento simétrica.
            </p>

            {/* Lista visual de palabras con decaimiento de opacidad */}
            <div className="min-h-[110px] max-h-[140px] overflow-y-auto p-2 bg-slate-950 border border-slate-800 rounded-lg flex flex-wrap gap-1.5 content-start">
              {bufferItems.length === 0 ? (
                <div className="text-xs text-slate-600 italic p-2">
                  El buffer está vacío. Inyecta palabras abajo o activa el simulador continuo.
                </div>
              ) : (
                bufferItems.map((item) => (
                  <span
                    key={item.id}
                    style={{ opacity: item.opacity }}
                    className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-xs font-mono text-emerald-300"
                    title={`Capturado hace ${item.ageSeconds.toFixed(1)}s`}
                  >
                    {item.word}
                  </span>
                ))
              )}
            </div>
          </div>

          {/* Formulario de Inyección Manual & Micrófono */}
          <div className="space-y-3 pt-2">
            <form onSubmit={handleAddWord} className="flex gap-2">
              <input
                type="text"
                placeholder="Escribe una frase o palabra (ej. la onda genera luz)..."
                value={newWordInput}
                onChange={(e) => setNewWordInput(e.target.value)}
                className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
              />
              <button
                type="submit"
                className="px-3 py-1.5 bg-cyan-700 hover:bg-cyan-600 text-white rounded-lg text-xs font-medium flex items-center gap-1 cursor-pointer transition-colors"
              >
                <Send className="w-3 h-3" />
                <span>Enviar</span>
              </button>
              <button
                type="button"
                onClick={toggleMicrophone}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 transition-all cursor-pointer ${
                  isMicListening
                    ? 'bg-rose-700 hover:bg-rose-600 text-white animate-pulse'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                }`}
                title="Capturar voz en vivo por micrófono con Web Speech API"
              >
                {isMicListening ? <MicOff className="w-3 h-3" /> : <Mic className="w-3 h-3" />}
                <span>{isMicListening ? 'Escuchando...' : 'Micrófono'}</span>
              </button>
            </form>

            {/* Toggle de Simulación y Palabras Rápidas */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>Inyección rápida de vocabulario:</span>
                <button
                  onClick={() => setIsSimulatingFeed(!isSimulatingFeed)}
                  className={`text-[10px] font-medium transition-colors cursor-pointer ${
                    isSimulatingFeed ? 'text-emerald-400' : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {isSimulatingFeed ? '● Auto-Simulación Activa' : '○ Auto-Simulación Pausada'}
                </button>
              </div>

              <div className="flex flex-wrap gap-1">
                {quickWords.map((qw) => (
                  <button
                    key={qw}
                    type="button"
                    onClick={() => {
                      audioBufferRef.current.pushWord(qw);
                      setBufferItems(audioBufferRef.current.getDetailedBuffer());
                    }}
                    className="px-2 py-0.5 rounded bg-slate-950 hover:bg-slate-800 border border-slate-800/80 text-[11px] text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                  >
                    +{qw}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Panel Derecho: Motor Semántico & Reordenación Sintáctica */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 md:p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <h3 className="text-sm font-bold text-slate-200">
                  Motor Semántico: Reordenación Inteligente
                </h3>
              </div>
              <div className="text-[11px] text-slate-500 font-mono">
                Sujeto + Verbo + Objeto
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              El reconstructor clasifica gramaticalmente el vocabulario capturado y arma un cuarteto coherente de 4 palabras para gobernar los 4 compases (4×16) de la cuadrícula.
            </p>

            {/* Tarjeta de la Frase Modulada Actual */}
            <div className="bg-slate-950 border border-emerald-500/40 rounded-xl p-4 space-y-2">
              <div className="text-[11px] text-emerald-400 font-semibold tracking-wider uppercase">
                Cuarteto Narrativo Activo (Modulación 4/16):
              </div>

              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="p-2 rounded bg-slate-900 border border-slate-800">
                  <div className="text-[10px] text-slate-500">Compás 1 (Art)</div>
                  <div className="text-sm font-bold font-mono text-cyan-300 uppercase">
                    {activePhrase[0]}
                  </div>
                </div>
                <div className="p-2 rounded bg-slate-900 border border-slate-800">
                  <div className="text-[10px] text-slate-500">Compás 2 (Suj)</div>
                  <div className="text-sm font-bold font-mono text-emerald-300 uppercase">
                    {activePhrase[1]}
                  </div>
                </div>
                <div className="p-2 rounded bg-slate-900 border border-slate-800">
                  <div className="text-[10px] text-slate-500">Compás 3 (Verb)</div>
                  <div className="text-sm font-bold font-mono text-amber-300 uppercase">
                    {activePhrase[2]}
                  </div>
                </div>
                <div className="p-2 rounded bg-slate-900 border border-slate-800">
                  <div className="text-[10px] text-slate-500">Compás 4 (Compl)</div>
                  <div className="text-sm font-bold font-mono text-rose-300 uppercase">
                    {activePhrase[3]}
                  </div>
                </div>
              </div>

              <div className="text-center font-mono text-xs text-slate-300 pt-1">
                « <span className="text-emerald-400 font-bold">{semanticAnalysis.phraseString}</span> »
              </div>
            </div>
          </div>

          {/* Desglose Gramatical Clasificado */}
          <div className="space-y-2 pt-2 border-t border-slate-800 text-xs">
            <div className="text-[11px] font-semibold text-slate-400">
              Clasificación Léxica Automática:
            </div>

            <div className="grid grid-cols-3 gap-2 text-[11px]">
              <div className="bg-slate-950 p-2 rounded border border-slate-800/80">
                <span className="text-amber-400 font-medium">Verbos:</span>{' '}
                <span className="text-slate-300 font-mono">
                  {semanticAnalysis.verbos.length > 0 ? semanticAnalysis.verbos.join(', ') : '(ninguno)'}
                </span>
              </div>
              <div className="bg-slate-950 p-2 rounded border border-slate-800/80">
                <span className="text-cyan-400 font-medium">Conectores:</span>{' '}
                <span className="text-slate-300 font-mono">
                  {semanticAnalysis.conectores.length > 0 ? semanticAnalysis.conectores.join(', ') : '(ninguno)'}
                </span>
              </div>
              <div className="bg-slate-950 p-2 rounded border border-slate-800/80">
                <span className="text-emerald-400 font-medium">Sustantivos:</span>{' '}
                <span className="text-slate-300 font-mono">
                  {semanticAnalysis.sustantivos.length > 0 ? semanticAnalysis.sustantivos.join(', ') : '(ninguno)'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
