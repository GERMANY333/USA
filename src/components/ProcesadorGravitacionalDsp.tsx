import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  synthesizeGravitationalTestAudio,
  processGravitationalDsp,
  audioBufferToWavBlob,
  GravitationalDspParams,
  GravitationalDspResult
} from '../engine/gravitationalDspEngine';
import { generateProcesadorOndasGravitacionalesScript } from '../engine/pythonScriptGenerator';
import { safeCloseAudioContext } from '../engine/audioSynth';
import {
  Activity, Play, Pause, Square, Download, FileCode, Check, RefreshCw,
  Sliders, Waves, Volume2, ShieldCheck, Info, Upload
} from 'lucide-react';

interface ProcesadorGravitacionalDspProps {
  onOpenPythonModal?: () => void;
}

export const ProcesadorGravitacionalDsp: React.FC<ProcesadorGravitacionalDspProps> = ({
  onOpenPythonModal
}) => {
  // Parametros DSP idénticos al script Tkinter
  const [sampleRate] = useState<number>(44100);
  const [duracion, setDuracion] = useState<number>(5.0);
  const [freqNeutrino, setFreqNeutrino] = useState<number>(440);
  const [strainAmp, setStrainAmp] = useState<number>(0.50);
  const [mix, setMix] = useState<number>(0.85);

  // Estados de proceso
  const [estadoLabel, setEstadoLabel] = useState<string>('Esperando comando');
  const [estadoColor, setEstadoColor] = useState<string>('#AAAAAA');
  const [inputBuffer, setInputBuffer] = useState<Float32Array | null>(null);
  const [dspResult, setDspResult] = useState<GravitationalDspResult | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [zoomRange, setZoomRange] = useState<number>(500); // Muestras a inspeccionar en zoom (100 a 4000)
  const [zoomOffset, setZoomOffset] = useState<number>(0);
  const [copiedPython, setCopiedPython] = useState<boolean>(false);

  // Web Audio playback
  const audioCtxRef = useRef<AudioContext | null>(null);
  const currentSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const [isPlayingInput, setIsPlayingInput] = useState<boolean>(false);
  const [isPlayingProcessed, setIsPlayingProcessed] = useState<boolean>(false);

  // Canvas
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Inicializar con la señal de prueba sintetizada
  useEffect(() => {
    handleGenerarAudioPrueba(false);
  }, [duracion]);

  // Al cambiar parámetros, procesar si ya existe entrada
  useEffect(() => {
    if (inputBuffer) {
      ejecutarDsp(inputBuffer, false);
    }
  }, [freqNeutrino, strainAmp, mix]);

  // Detener audio al desmontar
  useEffect(() => {
    return () => {
      stopAudioPlayback();
      safeCloseAudioContext(audioCtxRef.current);
      audioCtxRef.current = null;
    };
  }, []);

  const stopAudioPlayback = () => {
    if (currentSourceRef.current) {
      try {
        currentSourceRef.current.stop();
        currentSourceRef.current.disconnect();
      } catch {
        // Ignorar si ya estaba detenido
      }
      currentSourceRef.current = null;
    }
    setIsPlayingInput(false);
    setIsPlayingProcessed(false);
  };

  const playBuffer = (buffer: Float32Array, isProcessed: boolean) => {
    stopAudioPlayback();

    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
      audioCtxRef.current = new AudioContextClass();
    } else if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }

    const ctx = audioCtxRef.current;
    const audioBuffer = ctx.createBuffer(1, buffer.length, sampleRate);
    audioBuffer.copyToChannel(buffer, 0);

    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(ctx.destination);

    source.onended = () => {
      setIsPlayingInput(false);
      setIsPlayingProcessed(false);
      currentSourceRef.current = null;
    };

    currentSourceRef.current = source;
    source.start();

    if (isProcessed) {
      setIsPlayingProcessed(true);
      setIsPlayingInput(false);
    } else {
      setIsPlayingInput(true);
      setIsPlayingProcessed(false);
    }
  };

  // 1. Sintetizar Señal Entrada (Equivalente exacto a Tkinter generar_audio_prueba)
  const handleGenerarAudioPrueba = (verbose: boolean = true) => {
    const audio = synthesizeGravitationalTestAudio(sampleRate, duracion);
    setInputBuffer(audio);
    ejecutarDsp(audio, verbose);

    if (verbose) {
      setEstadoLabel('Entrada generada: audio_entrada.wav (220Hz + 440Hz + trémolo 1.5Hz)');
      setEstadoColor('#00E676');
    }
  };

  // 2. Procesar Matriz DSP (Equivalente exacto a Tkinter procesar_audio)
  const ejecutarDsp = (audio: Float32Array, updateLabel: boolean = true) => {
    setIsProcessing(true);
    try {
      const params: GravitationalDspParams = {
        sampleRate,
        duracion,
        freqNeutrino,
        strainAmp,
        mix,
      };
      const result = processGravitationalDsp(audio, params);
      setDspResult(result);

      if (updateLabel) {
        setEstadoLabel('Procesamiento completado: audio_gravitacional_procesado.wav');
        setEstadoColor('#00E676');
      }
    } finally {
      setIsProcessing(false);
    }
  };

  // Carga de archivo WAV de entrada personalizado
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const arrayBuffer = event.target?.result as ArrayBuffer;
      if (!arrayBuffer) return;

      let tempCtx: AudioContext | null = null;
      try {
        const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        tempCtx = new AudioContextClass();
        const decoded = await tempCtx.decodeAudioData(arrayBuffer);
        const monoData = decoded.getChannelData(0);
        // Resamplear o usar datos
        setInputBuffer(monoData);
        ejecutarDsp(monoData, true);
        setEstadoLabel(`Audio cargado: ${file.name} (${monoData.length} muestras)`);
        setEstadoColor('#2979FF');
      } catch (err) {
        setEstadoLabel('Error al decodificar audio de archivo WAV');
        setEstadoColor('#FF5252');
      } finally {
        safeCloseAudioContext(tempCtx);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  // Descargas de archivos WAV
  const handleDownloadInputWav = () => {
    if (!inputBuffer) return;
    const blob = audioBufferToWavBlob(inputBuffer, sampleRate);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'audio_entrada.wav';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadProcessedWav = () => {
    if (!dspResult) return;
    const blob = audioBufferToWavBlob(dspResult.processedAudio, sampleRate);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'audio_gravitacional_procesado.wav';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadPythonScript = () => {
    const code = generateProcesadorOndasGravitacionalesScript();
    const blob = new Blob([code], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'procesador_ondas_gravitacionales.py';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopyPythonScript = () => {
    const code = generateProcesadorOndasGravitacionalesScript();
    navigator.clipboard.writeText(code);
    setCopiedPython(true);
    setTimeout(() => setCopiedPython(false), 2000);
  };

  // Renderizado del osciloscopio en el Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !dspResult) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    // Fondo oscuro consola
    ctx.fillStyle = '#0d1117';
    ctx.fillRect(0, 0, width, height);

    // Rejilla de osciloscopio
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    const gridCols = 10;
    const gridRows = 6;
    for (let i = 0; i <= gridCols; i++) {
      const x = (i / gridCols) * width;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let j = 0; j <= gridRows; j++) {
      const y = (j / gridRows) * height;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Línea central cero
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.stroke();

    const totalSamples = dspResult.processedAudio.length;
    const viewSamples = Math.min(zoomRange, totalSamples);
    const startOffset = Math.min(zoomOffset, totalSamples - viewSamples);

    // Función auxiliar para dibujar una forma de onda
    const drawWave = (
      buffer: Float32Array,
      strokeColor: string,
      lineWidth: number,
      scaleY: number = 0.4
    ) => {
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = lineWidth;
      ctx.beginPath();

      for (let xPix = 0; xPix < width; xPix++) {
        const sampleIdx = Math.floor(startOffset + (xPix / width) * viewSamples);
        const val = buffer[sampleIdx] || 0;
        const yPix = height / 2 - val * (height * scaleY);
        if (xPix === 0) {
          ctx.moveTo(xPix, yPix);
        } else {
          ctx.lineTo(xPix, yPix);
        }
      }
      ctx.stroke();
    };

    // 1. Modulación Combinada (Fondo tenue - Verde/Cyan)
    drawWave(dspResult.combinedModulation, 'rgba(0, 230, 118, 0.35)', 1, 0.42);

    // 2. Señal Entrada Dry (Azul #2979FF)
    drawWave(dspResult.inputAudio, '#2979FF', 1.8, 0.40);

    // 3. Señal Salida Wet Procesada (Cyan brillante #00E5FF)
    drawWave(dspResult.processedAudio, '#00E676', 2.0, 0.40);

    // Leyendas flotantes
    ctx.font = '10px Consolas, monospace';
    ctx.fillStyle = '#2979FF';
    ctx.fillText('● Entrada (Dry)', 12, 18);
    ctx.fillStyle = '#00E676';
    ctx.fillText('● Salida DSP (Wet)', 120, 18);
    ctx.fillStyle = 'rgba(0, 230, 118, 0.7)';
    ctx.fillText('● Modulación M(t) [Neutrino + Chirp]', 245, 18);

    const timeStartMs = ((startOffset / sampleRate) * 1000).toFixed(1);
    const timeEndMs = (((startOffset + viewSamples) / sampleRate) * 1000).toFixed(1);
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(`Ventana: ${timeStartMs} ms - ${timeEndMs} ms (${viewSamples} muestras)`, width - 260, 18);
  }, [dspResult, zoomRange, zoomOffset, sampleRate]);

  return (
    <div id="procesador-gravitacional-dsp-container" className="bg-[#121212] border border-slate-800 rounded-2xl p-6 text-slate-100 shadow-2xl space-y-6">
      
      {/* Encabezado estilo Tkinter Consolas */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#00E676] animate-pulse"></span>
            <h2 className="text-lg md:text-xl font-bold font-mono tracking-tight text-[#00E676]">
              Procesador DSP Gravitacional - Neutrino Square Wave
            </h2>
          </div>
          <p className="text-xs font-mono text-slate-400 mt-1">
            44.1 kHz • Símbolo de conmutación de Neutrinos S(t) • Deformación Chirp Gravitacional h(t) [30-300 Hz] • Mezcla Anillo
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyPythonScript}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
            title="Copiar código Python del script Tkinter"
          >
            {copiedPython ? <Check className="w-3.5 h-3.5 text-[#00E676]" /> : <FileCode className="w-3.5 h-3.5 text-[#00E676]" />}
            <span>{copiedPython ? '¡Copiado!' : 'Copiar Python Tkinter'}</span>
          </button>

          <button
            onClick={handleDownloadPythonScript}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-[#00E676]/10 hover:bg-[#00E676]/20 text-[#00E676] border border-[#00E676]/40 transition-colors"
            title="Descargar script Python independiente"
          >
            <Download className="w-3.5 h-3.5" />
            <span>.py Tkinter</span>
          </button>
        </div>
      </div>

      {/* Frame de Parámetros DSP (Estilo #1E1E1E Tkinter) */}
      <div className="bg-[#1E1E1E] border border-slate-700 rounded-xl p-5 space-y-5">
        
        {/* Param 1: Frecuencia Neutrino */}
        <div>
          <div className="flex items-center justify-between text-xs font-mono mb-1.5">
            <label className="text-slate-200 font-medium">
              1. Frecuencia Neutrino (Onda Cuadrada Hz):
            </label>
            <span className="text-[#00E676] font-bold text-sm bg-slate-900 px-2.5 py-0.5 rounded border border-slate-700">
              {freqNeutrino} Hz
            </span>
          </div>
          <input
            type="range"
            min="10"
            max="2000"
            step="5"
            value={freqNeutrino}
            onChange={(e) => setFreqNeutrino(Number(e.target.value))}
            className="w-full accent-[#00E676] bg-slate-800 h-2 rounded-lg cursor-pointer"
          />
          {/* Presets rápidos de Neutrinos */}
          <div className="flex flex-wrap gap-1.5 mt-2">
            {[60, 220, 440, 528, 700, 1000, 1625].map((preset) => (
              <button
                key={preset}
                onClick={() => setFreqNeutrino(preset)}
                className={`text-[10px] font-mono px-2 py-0.5 rounded transition-colors ${
                  freqNeutrino === preset
                    ? 'bg-[#00E676] text-black font-bold'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {preset} Hz {preset === 440 ? '(A4)' : preset === 528 ? '(Solfeggio)' : preset === 700 ? '(F1)' : ''}
              </button>
            ))}
          </div>
        </div>

        {/* Param 2: Amplitud de Deformación Gravitacional (Strain h) */}
        <div>
          <div className="flex items-center justify-between text-xs font-mono mb-1.5">
            <label className="text-slate-200 font-medium">
              2. Amplitud de Deformación Gravitacional (Strain h):
            </label>
            <span className="text-[#00E676] font-bold text-sm bg-slate-900 px-2.5 py-0.5 rounded border border-slate-700">
              {strainAmp.toFixed(2)}
            </span>
          </div>
          <input
            type="range"
            min="0.0"
            max="1.0"
            step="0.05"
            value={strainAmp}
            onChange={(e) => setStrainAmp(Number(e.target.value))}
            className="w-full accent-[#00E676] bg-slate-800 h-2 rounded-lg cursor-pointer"
          />
          <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-1">
            <span>0.0 (100% Onda Cuadrada Neutrino)</span>
            <span>0.5 (Equilibrio Híbrido)</span>
            <span>1.0 (100% Chirp Gravitacional 30-300Hz)</span>
          </div>
        </div>

        {/* Param 3: Mezcla Dry / Wet */}
        <div>
          <div className="flex items-center justify-between text-xs font-mono mb-1.5">
            <label className="text-slate-200 font-medium">
              3. Mezcla de Procesamiento (Dry/Wet):
            </label>
            <span className="text-[#00E676] font-bold text-sm bg-slate-900 px-2.5 py-0.5 rounded border border-slate-700">
              {mix.toFixed(2)} ({Math.round(mix * 100)}% Wet)
            </span>
          </div>
          <input
            type="range"
            min="0.0"
            max="1.0"
            step="0.05"
            value={mix}
            onChange={(e) => setMix(Number(e.target.value))}
            className="w-full accent-[#00E676] bg-slate-800 h-2 rounded-lg cursor-pointer"
          />
          <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-1">
            <span>0.0 (Audio Original Puro Dry)</span>
            <span>0.5 (Balance 50/50)</span>
            <span>1.0 (Totalmente Modulado Wet)</span>
          </div>
        </div>

        {/* Duración & Opciones Auxiliares */}
        <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
          <div className="flex items-center gap-3">
            <span className="text-slate-400">Duración Audio:</span>
            {[3.0, 5.0, 8.0].map((dur) => (
              <button
                key={dur}
                onClick={() => setDuracion(dur)}
                className={`px-2.5 py-1 rounded text-xs font-mono transition-colors ${
                  duracion === dur
                    ? 'bg-blue-600 text-white font-bold'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {dur}s
              </button>
            ))}
          </div>

          <label className="flex items-center gap-1.5 px-3 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer border border-slate-700 transition-colors">
            <Upload className="w-3.5 h-3.5 text-[#2979FF]" />
            <span>Cargar WAV Externo</span>
            <input
              type="file"
              accept=".wav,audio/wav"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>

      </div>

      {/* Indicador de Estado estilo Tkinter */}
      <div className="bg-slate-950 px-4 py-2.5 rounded-lg border border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="text-slate-400">Estado:</span>
          <span style={{ color: estadoColor }} className="font-semibold">
            {estadoLabel}
          </span>
        </div>
        <span className="text-[10px] font-mono text-slate-400">
          FS: 44.1 kHz • PCM 16-bit
        </span>
      </div>

      {/* Botones de Acción (Equivalente exacto a Tkinter frame_botones) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          onClick={() => handleGenerarAudioPrueba(true)}
          className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-mono text-sm font-bold bg-[#2979FF] hover:bg-blue-600 text-white shadow-lg shadow-blue-500/20 active:scale-[0.99] transition-all"
        >
          <RefreshCw className="w-4 h-4" />
          <span>1. Sintetizar Señal Entrada</span>
        </button>

        <button
          onClick={() => inputBuffer && ejecutarDsp(inputBuffer, true)}
          disabled={!inputBuffer || isProcessing}
          className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-mono text-sm font-bold bg-[#00E676] hover:bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/20 active:scale-[0.99] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Activity className="w-4 h-4 text-slate-950" />
          <span>2. Procesar Matriz DSP</span>
        </button>
      </div>

      {/* Osciloscopio Canvas en Tiempo Real */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between text-xs font-mono text-slate-300">
          <span className="flex items-center gap-1.5 text-slate-300">
            <Waves className="w-4 h-4 text-[#00E676]" />
            <span>Osciloscopio Dual: Señal Entrada vs Señal Modulada DSP</span>
          </span>

          <div className="flex items-center gap-3">
            <span className="text-[11px] text-slate-400">Zoom Muestras:</span>
            <input
              type="range"
              min="100"
              max="2000"
              step="50"
              value={zoomRange}
              onChange={(e) => setZoomRange(Number(e.target.value))}
              className="w-24 accent-[#00E676] h-1.5 bg-slate-800 rounded cursor-pointer"
            />
            <span className="text-[11px] text-[#00E676] w-12 text-right">{zoomRange}</span>
          </div>
        </div>

        <div className="relative rounded-xl overflow-hidden border border-slate-800 shadow-inner bg-[#0d1117]">
          <canvas
            ref={canvasRef}
            width={800}
            height={220}
            className="w-full h-52 block"
          />
        </div>

        {/* Desplazamiento horizontal por la señal */}
        {dspResult && (
          <div className="flex items-center gap-3 text-xs font-mono text-slate-400">
            <span>Posición de Tiempo:</span>
            <input
              type="range"
              min="0"
              max={Math.max(0, dspResult.numSamples - zoomRange)}
              step="100"
              value={zoomOffset}
              onChange={(e) => setZoomOffset(Number(e.target.value))}
              className="flex-1 accent-[#2979FF] h-1.5 bg-slate-800 rounded cursor-pointer"
            />
            <span>{((zoomOffset / sampleRate)).toFixed(2)}s / {duracion}s</span>
          </div>
        )}
      </div>

      {/* Controles de Reproducción de Audio en Directo */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {/* Play/Stop Dry */}
          <button
            onClick={() => {
              if (isPlayingInput) {
                stopAudioPlayback();
              } else if (inputBuffer) {
                playBuffer(inputBuffer, false);
              }
            }}
            disabled={!inputBuffer}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-mono font-bold transition-all ${
              isPlayingInput
                ? 'bg-amber-600 text-white animate-pulse'
                : 'bg-blue-600/20 text-[#2979FF] hover:bg-blue-600/30 border border-blue-500/30'
            }`}
          >
            {isPlayingInput ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlayingInput ? 'Pausar Entrada' : 'Escuchar Entrada (Dry)'}</span>
          </button>

          {/* Play/Stop Wet */}
          <button
            onClick={() => {
              if (isPlayingProcessed) {
                stopAudioPlayback();
              } else if (dspResult) {
                playBuffer(dspResult.processedAudio, true);
              }
            }}
            disabled={!dspResult}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-mono font-bold transition-all ${
              isPlayingProcessed
                ? 'bg-amber-600 text-white animate-pulse'
                : 'bg-[#00E676]/20 text-[#00E676] hover:bg-[#00E676]/30 border border-[#00E676]/30'
            }`}
          >
            {isPlayingProcessed ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlayingProcessed ? 'Pausar Wet' : 'Escuchar Salida (Wet)'}</span>
          </button>

          {(isPlayingInput || isPlayingProcessed) && (
            <button
              onClick={stopAudioPlayback}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
              title="Detener audio"
            >
              <Square className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Descargas WAV */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleDownloadInputWav}
            disabled={!inputBuffer}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5 text-[#2979FF]" />
            <span>audio_entrada.wav</span>
          </button>

          <button
            onClick={handleDownloadProcessedWav}
            disabled={!dspResult}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-mono bg-[#00E676]/10 hover:bg-[#00E676]/20 text-[#00E676] border border-[#00E676]/40 font-bold transition-colors disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>audio_gravitacional_procesado.wav</span>
          </button>
        </div>
      </div>

      {/* Métricas DSP del Algoritmo */}
      {dspResult && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3 text-center">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Pico Entrada</span>
            <span className="text-sm font-mono font-bold text-[#2979FF]">
              {(dspResult.metrics.inputPeak * 100).toFixed(1)}%
            </span>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3 text-center">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Pico Salida (Wet)</span>
            <span className="text-sm font-mono font-bold text-[#00E676]">
              {(dspResult.metrics.processedPeak * 100).toFixed(1)}%
            </span>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3 text-center">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Clipping Preventivo</span>
            <span className="text-sm font-mono font-bold text-slate-300">
              {dspResult.metrics.clippingCount} muestras
            </span>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3 text-center">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Barrido Gravitacional</span>
            <span className="text-sm font-mono font-bold text-purple-400">
              30 Hz → 300 Hz
            </span>
          </div>
        </div>
      )}

      {/* Nota Explicativa Matemática */}
      <div className="p-4 bg-slate-900/40 border border-slate-800/80 rounded-xl text-xs font-mono text-slate-400 space-y-2">
        <div className="flex items-center gap-1.5 text-slate-300 font-semibold">
          <Info className="w-4 h-4 text-[#00E676]" />
          <span>Fórmulas de Modulación DSP Ondas Gravitacionales:</span>
        </div>
        <p className="leading-relaxed pl-5">
          1. <span className="text-slate-300">Onda Cuadrada Neutrino:</span> <code className="text-[#00E676]">S(t) = sgn(sin(2π · f_neutrino · t))</code>
        </p>
        <p className="leading-relaxed pl-5">
          2. <span className="text-slate-300">Deformación Gravitacional Chirp:</span> <code className="text-purple-300">h(t) = cos(2π · (30 + 270 · t/duracion) · t)</code>
        </p>
        <p className="leading-relaxed pl-5">
          3. <span className="text-slate-300">Modulación en Anillo Combinada:</span> <code className="text-cyan-300">M(t) = S(t) · (1 - strain) + h(t) · strain</code>
        </p>
        <p className="leading-relaxed pl-5">
          4. <span className="text-slate-300">Mezcla Dry / Wet con Limitador:</span> <code className="text-amber-300">y(t) = clip[(1 - mix) · x(t) + mix · (x(t) · M(t)), -1.0, 1.0]</code>
        </p>
      </div>

    </div>
  );
};
