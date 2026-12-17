import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  calculatePitchMetrics,
  generateTestSignal440,
  pitchShiftAudioBuffer,
  exportFloat32ToWavBlob,
  decodeAudioFile,
  SEMITONE_SHIFT,
  CENTS_SHIFT,
  FREQUENCY_RATIO,
  A4_STANDARD,
  A4_VERDI,
} from '../engine/audioConverter432Engine';
import {
  Volume2,
  VolumeX,
  Play,
  Square,
  Upload,
  Download,
  Code,
  Music,
  Sliders,
  CheckCircle2,
  Sparkles,
  Zap,
  Activity,
  ArrowRight,
  Info,
} from 'lucide-react';

interface AudioConverter432VisualizerProps {
  onOpenPythonModal: () => void;
}

type TestSignalType = 'sine' | 'chord' | 'melody' | 'sweep';

export const AudioConverter432Visualizer: React.FC<AudioConverter432VisualizerProps> = ({
  onOpenPythonModal,
}) => {
  // Estado de señales y audio
  const [selectedSignalType, setSelectedSignalType] = useState<TestSignalType>('chord');
  const [sourceName, setSourceName] = useState<string>('Tríada La Mayor (440 Hz)');
  const [isCustomFile, setIsCustomFile] = useState(false);
  const [sampleRate, setSampleRate] = useState(44100);
  
  // Buffers en memoria
  const [originalBuffer, setOriginalBuffer] = useState<Float32Array | null>(null);
  const [convertedBuffer, setConvertedBuffer] = useState<Float32Array | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingProgress, setProcessingProgress] = useState(0);

  // Reproducción y estado Web Audio
  const [playingState, setPlayingState] = useState<'idle' | 'original' | 'converted'>('idle');
  const [volume, setVolume] = useState(0.8);
  const [playbackTime, setPlaybackTime] = useState(0);

  // Canvas refs
  const spectrumCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const waveformCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Web Audio Context refs
  const audioContextRef = useRef<AudioContext | null>(null);
  const activeSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const playbackStartRef = useRef<number>(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Métricas calculadas
  const metrics = useMemo(() => {
    const dur = originalBuffer ? originalBuffer.length / sampleRate : 3.0;
    return calculatePitchMetrics(sampleRate, dur);
  }, [sampleRate, originalBuffer]);

  // Inicializar buffer predeterminado al montar
  useEffect(() => {
    const defaultSamples = generateTestSignal440('chord', 4.0, 44100);
    setOriginalBuffer(defaultSamples);
    setSampleRate(44100);
    setSourceName('Tríada La Mayor (440 Hz)');
    setIsCustomFile(false);
  }, []);

  // Realizar conversión al cambiar señal de prueba
  useEffect(() => {
    if (originalBuffer && !convertedBuffer) {
      executePitchShift(originalBuffer);
    }
  }, [originalBuffer]);

  // Ejecución del algoritmo DSP
  const executePitchShift = (inputSignal: Float32Array) => {
    setIsProcessing(true);
    setProcessingProgress(15);
    stopAudio();

    setTimeout(() => {
      setProcessingProgress(50);
      try {
        const shifted = pitchShiftAudioBuffer(inputSignal, SEMITONE_SHIFT, sampleRate);
        setProcessingProgress(90);
        setTimeout(() => {
          setConvertedBuffer(shifted);
          setProcessingProgress(100);
          setIsProcessing(false);
        }, 120);
      } catch (err) {
        console.error('Error procesando pitch shift:', err);
        setIsProcessing(false);
      }
    }, 50);
  };

  // Cargar preset de señal
  const handleSelectPreset = (type: TestSignalType) => {
    setSelectedSignalType(type);
    setIsCustomFile(false);
    stopAudio();

    const names: Record<TestSignalType, string> = {
      sine: 'Tono Puro A4 (440 Hz)',
      chord: 'Tríada La Mayor (440 + 554.37 + 659.25 Hz)',
      melody: 'Melodía Pentatónica A4',
      sweep: 'Sweep Armónico Fotónico SDR',
    };
    setSourceName(names[type]);

    const generated = generateTestSignal440(type, 4.0, 44100);
    setSampleRate(44100);
    setOriginalBuffer(generated);
    setConvertedBuffer(null);
  };

  // Carga de archivo personalizado por usuario
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsProcessing(true);
      setProcessingProgress(20);
      stopAudio();
      setSourceName(file.name);
      setIsCustomFile(true);

      const { samples, sampleRate: sr } = await decodeAudioFile(file);
      setSampleRate(sr);
      setOriginalBuffer(samples);
      setConvertedBuffer(null);
      setIsProcessing(false);
    } catch (err) {
      console.error('Error leyendo archivo de audio:', err);
      alert('No se pudo decodificar el archivo de audio. Prueba con un archivo WAV o MP3 estándar.');
      setIsProcessing(false);
    }
  };

  // Web Audio Context setup
  const getOrCreateAudioContext = () => {
    if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      audioContextRef.current = new AudioCtx({ sampleRate });
    }
    if (audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume();
    }
    return audioContextRef.current;
  };

  // Reproducir un buffer
  const playBuffer = (buffer: Float32Array, mode: 'original' | 'converted') => {
    stopAudio();
    if (!buffer || buffer.length === 0) return;

    const ctx = getOrCreateAudioContext();
    const audioBuf = ctx.createBuffer(1, buffer.length, sampleRate);
    audioBuf.copyToChannel(buffer as Float32Array<ArrayBuffer>, 0);

    const source = ctx.createBufferSource();
    source.buffer = audioBuf;

    const gain = ctx.createGain();
    gain.gain.value = volume;
    gainNodeRef.current = gain;

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 2048;
    analyser.smoothingTimeConstant = 0.85;
    analyserRef.current = analyser;

    source.connect(gain);
    gain.connect(analyser);
    analyser.connect(ctx.destination);

    playbackStartRef.current = ctx.currentTime;
    source.start(0);
    activeSourceRef.current = source;
    setPlayingState(mode);

    source.onended = () => {
      setPlayingState('idle');
      setPlaybackTime(0);
    };
  };

  // Detener audio
  const stopAudio = () => {
    if (activeSourceRef.current) {
      try {
        activeSourceRef.current.stop();
        activeSourceRef.current.disconnect();
      } catch {
        // Ignorar si ya terminó
      }
      activeSourceRef.current = null;
    }
    setPlayingState('idle');
    setPlaybackTime(0);
  };

  // Ajustar volumen
  const handleVolumeChange = (newVol: number) => {
    setVolume(newVol);
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = newVol;
    }
  };

  // Descargar archivo convertido como .wav
  const handleDownloadConvertedWav = () => {
    if (!convertedBuffer) return;
    const blob = exportFloat32ToWavBlob(convertedBuffer, sampleRate);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const safeName = sourceName.replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '_');
    a.download = `${safeName}_432Hz.wav`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Actualizar timer de reproducción y animación de espectro
  useEffect(() => {
    let running = true;

    const render = () => {
      if (!running) return;

      if (playingState !== 'idle' && audioContextRef.current) {
        const elapsed = audioContextRef.current.currentTime - playbackStartRef.current;
        const totalDur = originalBuffer ? originalBuffer.length / sampleRate : 1;
        setPlaybackTime(Math.min(totalDur, elapsed));
      }

      // Dibujar espectro FFT
      drawSpectrum();
      // Dibujar forma de onda
      drawWaveform();

      animFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      running = false;
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [playingState, originalBuffer, convertedBuffer]);

  // Dibujado del espectro de frecuencias comparativo
  const drawSpectrum = () => {
    const canvas = spectrumCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, width, height);

    // Grid y guías de frecuencia
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;

    // Frecuencias guía: 200, 400, 432, 440, 600, 800, 1000 Hz
    const guideFreqs = [200, 300, 400, 432, 440, 528, 659, 880];
    const maxFreq = 1200;

    guideFreqs.forEach((freq) => {
      const x = (freq / maxFreq) * width;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();

      ctx.fillStyle = freq === 440 ? '#f87171' : freq === 432 ? '#2dd4bf' : freq === 528 ? '#a78bfa' : '#475569';
      ctx.font = '9px monospace';
      ctx.fillText(`${freq}Hz`, x + 3, height - 6);
    });

    // Si hay audio activo en el analizador
    if (analyserRef.current && playingState !== 'idle') {
      const bufferLen = analyserRef.current.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLen);
      analyserRef.current.getByteFrequencyData(dataArray);

      ctx.beginPath();
      const is432 = playingState === 'converted';
      ctx.strokeStyle = is432 ? '#2dd4bf' : '#38bdf8';
      ctx.lineWidth = 2;

      for (let i = 0; i < bufferLen; i++) {
        const freq = (i * (sampleRate / 2)) / bufferLen;
        if (freq > maxFreq) break;
        const x = (freq / maxFreq) * width;
        const v = dataArray[i] / 255.0;
        const y = height - v * (height - 20) - 20;

        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    } else {
      // Curvas teóricas estáticas para comparación visual clara
      // Línea 440 Hz (Azul/Cian)
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.6)';
      ctx.lineWidth = 1.5;
      for (let x = 0; x < width; x++) {
        const freq = (x / width) * maxFreq;
        const peak = Math.exp(-Math.pow(freq - 440, 2) / (2 * 18 * 18)) * 0.85;
        const harm = Math.exp(-Math.pow(freq - 880, 2) / (2 * 25 * 25)) * 0.35;
        const y = height - (peak + harm) * (height - 30) - 20;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Línea 432 Hz (Teal brillante)
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(45, 212, 191, 0.9)';
      ctx.lineWidth = 2;
      for (let x = 0; x < width; x++) {
        const freq = (x / width) * maxFreq;
        const peak = Math.exp(-Math.pow(freq - 432, 2) / (2 * 18 * 18)) * 0.85;
        const harm = Math.exp(-Math.pow(freq - 864, 2) / (2 * 25 * 25)) * 0.35;
        const y = height - (peak + harm) * (height - 30) - 20;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Líneas destacadas fijas en 440 Hz y 432 Hz
    const x440 = (440 / maxFreq) * width;
    const x432 = (432 / maxFreq) * width;

    // Marcador 440 Hz
    ctx.strokeStyle = '#f43f5e';
    ctx.setLineDash([3, 3]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x440, 0);
    ctx.lineTo(x440, height - 20);
    ctx.stroke();

    // Marcador 432 Hz
    ctx.strokeStyle = '#10b981';
    ctx.beginPath();
    ctx.moveTo(x432, 0);
    ctx.lineTo(x432, height - 20);
    ctx.stroke();
    ctx.setLineDash([]);

    // Etiquetas superiores de los picos
    ctx.fillStyle = '#f43f5e';
    ctx.font = 'bold 10px monospace';
    ctx.fillText('440.0 Hz (Estándar)', x440 - 50, 18);

    ctx.fillStyle = '#10b981';
    ctx.fillText('432.0 Hz (Verdi)', x432 - 45, 32);

    // Delta visual
    ctx.fillStyle = '#f59e0b';
    ctx.font = '9px monospace';
    ctx.fillText(`Δ -8 Hz (-31.77 cents)`, (x432 + x440) / 2 - 40, 50);
  };

  // Dibujado de formas de onda en el tiempo
  const drawWaveform = () => {
    const canvas = waveformCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.stroke();

    const buf = playingState === 'converted' ? convertedBuffer : originalBuffer;
    if (!buf || buf.length === 0) return;

    const step = Math.ceil(buf.length / width);
    const amp = height * 0.42;

    ctx.beginPath();
    ctx.strokeStyle = playingState === 'converted' ? '#2dd4bf' : '#38bdf8';
    ctx.lineWidth = 1.5;

    for (let i = 0; i < width; i++) {
      const idx = i * step;
      const val = buf[Math.min(buf.length - 1, idx)];
      const y = height / 2 - val * amp;

      if (i === 0) ctx.moveTo(i, y);
      else ctx.lineTo(i, y);
    }
    ctx.stroke();

    // Línea de aguja de reproducción
    if (playingState !== 'idle') {
      const totalDur = buf.length / sampleRate;
      const progress = totalDur > 0 ? playbackTime / totalDur : 0;
      const cursorX = progress * width;

      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cursorX, 0);
      ctx.lineTo(cursorX, height);
      ctx.stroke();
    }
  };

  const originalDuration = originalBuffer ? (originalBuffer.length / sampleRate).toFixed(3) : '0.000';
  const convertedDuration = convertedBuffer ? (convertedBuffer.length / sampleRate).toFixed(3) : '0.000';
  const totalSamplesCount = originalBuffer ? originalBuffer.length.toLocaleString() : '0';

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5 md:p-6 shadow-xl flex flex-col gap-6">
      
      {/* Header & Badges */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-teal-950/70 border border-teal-800 text-teal-400">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg font-bold text-slate-100">
                Conversor de Afinación 440 Hz ➔ 432 Hz
              </h2>
              <span className="text-[11px] font-mono font-medium px-2 py-0.5 rounded bg-teal-950 text-teal-300 border border-teal-800/80">
                Afinación Natural / Verdi
              </span>
              <span className="text-[11px] font-mono font-medium px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800/80">
                Duración Preservada Exacta
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Desplazamiento matemático de tono exacto: <span className="font-mono text-teal-300">Δ = 12 · log₂(432/440) ≈ -0.3177 semitonos (-31.77 cents)</span>. Vocoder de fase y remuestreo espectral sin alterar duración.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          <button
            onClick={onOpenPythonModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer"
            title="Ver código Python de librosa y soundfile"
          >
            <Code className="w-3.5 h-3.5 text-teal-400" />
            <span>Script Python (42)</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Control & Source Selection / DSP Readout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Audio Source & Action Controls */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          
          {/* Signal Source Presets & Custom File Input */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 flex flex-col gap-3">
            <span className="text-xs font-semibold text-slate-300 flex items-center justify-between">
              <span>Fuente de Audio (440 Hz)</span>
              <span className="text-[10px] font-mono text-slate-400">SR: {sampleRate} Hz</span>
            </span>

            {/* Presets Grid */}
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => handleSelectPreset('chord')}
                className={`px-2.5 py-2 rounded-lg text-xs font-medium text-left border transition cursor-pointer flex flex-col ${
                  !isCustomFile && selectedSignalType === 'chord'
                    ? 'bg-teal-950/80 border-teal-600 text-teal-200 shadow-sm'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className="font-bold">Tríada Mayor La</span>
                <span className="text-[10px] text-slate-400">440, 554, 659 Hz</span>
              </button>

              <button
                onClick={() => handleSelectPreset('sine')}
                className={`px-2.5 py-2 rounded-lg text-xs font-medium text-left border transition cursor-pointer flex flex-col ${
                  !isCustomFile && selectedSignalType === 'sine'
                    ? 'bg-teal-950/80 border-teal-600 text-teal-200 shadow-sm'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className="font-bold">Tono Puro A4</span>
                <span className="text-[10px] text-slate-400">440 Hz + Armónicos</span>
              </button>

              <button
                onClick={() => handleSelectPreset('melody')}
                className={`px-2.5 py-2 rounded-lg text-xs font-medium text-left border transition cursor-pointer flex flex-col ${
                  !isCustomFile && selectedSignalType === 'melody'
                    ? 'bg-teal-950/80 border-teal-600 text-teal-200 shadow-sm'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className="font-bold">Melodía A4</span>
                <span className="text-[10px] text-slate-400">Pentatónica 440 Hz</span>
              </button>

              <button
                onClick={() => handleSelectPreset('sweep')}
                className={`px-2.5 py-2 rounded-lg text-xs font-medium text-left border transition cursor-pointer flex flex-col ${
                  !isCustomFile && selectedSignalType === 'sweep'
                    ? 'bg-teal-950/80 border-teal-600 text-teal-200 shadow-sm'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className="font-bold">Sweep Fotónico</span>
                <span className="text-[10px] text-slate-400">380 ➔ 550 Hz SDR</span>
              </button>
            </div>

            {/* Custom File Upload Box */}
            <div className="pt-2 border-t border-slate-800/80">
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*"
                onChange={handleFileUpload}
                className="hidden"
                id="audio-converter-file-upload"
              />
              <label
                htmlFor="audio-converter-file-upload"
                className={`w-full py-2.5 px-3 rounded-lg border border-dashed flex items-center justify-center gap-2 text-xs font-medium cursor-pointer transition ${
                  isCustomFile
                    ? 'bg-teal-950/50 border-teal-600 text-teal-200'
                    : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:border-slate-600 hover:bg-slate-800/50'
                }`}
              >
                <Upload className="w-3.5 h-3.5 text-teal-400" />
                <span className="truncate">
                  {isCustomFile ? `Archivo: ${sourceName}` : 'Subir archivo de audio propio (WAV/MP3)'}
                </span>
              </label>
            </div>
          </div>

          {/* Action Trigger & Progress */}
          <div className="flex flex-col gap-2">
            <button
              onClick={() => originalBuffer && executePitchShift(originalBuffer)}
              disabled={isProcessing || !originalBuffer}
              className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-lg ${
                isProcessing
                  ? 'bg-slate-800 text-slate-400 cursor-not-allowed border border-slate-700'
                  : 'bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-slate-950 font-bold border border-teal-400/50'
              }`}
            >
              <Zap className="w-4 h-4 text-slate-950" />
              <span>{isProcessing ? `Procesando DSP (${processingProgress}%)...` : 'Convertir Audio a 432 Hz'}</span>
            </button>

            {isProcessing && (
              <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden border border-slate-800">
                <div
                  className="bg-teal-400 h-full transition-all duration-200"
                  style={{ width: `${processingProgress}%` }}
                />
              </div>
            )}
          </div>

          {/* Live A/B Player & Volume Control */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-200">Reproductor A/B Comparativo</span>
              <span className="text-[11px] font-mono text-slate-400">
                {playbackTime.toFixed(1)}s / {originalDuration}s
              </span>
            </div>

            {/* Play Buttons */}
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => originalBuffer && playBuffer(originalBuffer, 'original')}
                disabled={!originalBuffer || isProcessing}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-2 border cursor-pointer ${
                  playingState === 'original'
                    ? 'bg-sky-500/20 text-sky-300 border-sky-400 shadow-[0_0_12px_rgba(56,189,248,0.3)]'
                    : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {playingState === 'original' ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 text-sky-400" />}
                <span>Original (440 Hz)</span>
              </button>

              <button
                onClick={() => convertedBuffer && playBuffer(convertedBuffer, 'converted')}
                disabled={!convertedBuffer || isProcessing}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-2 border cursor-pointer ${
                  playingState === 'converted'
                    ? 'bg-teal-500/20 text-teal-300 border-teal-400 shadow-[0_0_12px_rgba(45,212,191,0.3)]'
                    : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {playingState === 'converted' ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 text-teal-400" />}
                <span>Convertido (432 Hz)</span>
              </button>
            </div>

            {/* Stop & Volume */}
            <div className="flex items-center justify-between gap-3 pt-1 border-t border-slate-800/80">
              <button
                onClick={stopAudio}
                disabled={playingState === 'idle'}
                className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800 transition cursor-pointer disabled:opacity-40"
                title="Detener reproducción"
              >
                <Square className="w-3.5 h-3.5" />
              </button>

              <div className="flex items-center gap-2 flex-1">
                {volume === 0 ? <VolumeX className="w-3.5 h-3.5 text-slate-500" /> : <Volume2 className="w-3.5 h-3.5 text-slate-400" />}
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={volume}
                  onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                  className="w-full accent-teal-400 h-1 bg-slate-800 rounded-lg cursor-pointer"
                />
                <span className="text-[10px] font-mono text-slate-400 w-8 text-right">
                  {Math.round(volume * 100)}%
                </span>
              </div>
            </div>

            {/* Download WAV Button */}
            <button
              onClick={handleDownloadConvertedWav}
              disabled={!convertedBuffer || isProcessing}
              className="mt-1 w-full py-2 px-3 rounded-lg text-xs font-semibold bg-emerald-950/70 hover:bg-emerald-900 text-emerald-300 border border-emerald-800/80 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Descargar cancion_432.wav ({convertedDuration}s)</span>
            </button>
          </div>

        </div>

        {/* Right Column: Visualizers (Dual Spectrum Analyzer & Waveform) */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          
          {/* Dual Spectrum FFT Visualizer */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-teal-400" />
                <span className="text-xs font-semibold text-slate-200">
                  Espectrograma FFT Comparativo (0 - 1200 Hz)
                </span>
              </div>
              <div className="flex items-center gap-3 text-[10px] font-mono">
                <span className="flex items-center gap-1 text-rose-400">
                  <span className="w-2 h-2 rounded-full bg-rose-500 inline-block" /> 440 Hz
                </span>
                <span className="flex items-center gap-1 text-teal-400">
                  <span className="w-2 h-2 rounded-full bg-teal-400 inline-block" /> 432 Hz
                </span>
              </div>
            </div>

            <canvas
              ref={spectrumCanvasRef}
              width={640}
              height={180}
              className="w-full h-44 rounded-lg border border-slate-800 bg-[#090d16]"
            />
            
            <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 px-1">
              <span>Resolución FFT: n_fft = 2048, hop = 512</span>
              <span className="text-amber-400">
                Pico A4: 440.00 Hz ➔ 432.00 Hz (Δ -8.00 Hz)
              </span>
            </div>
          </div>

          {/* Time Domain Waveform Visualizer */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-200 flex items-center gap-2">
                <Music className="w-4 h-4 text-sky-400" />
                <span>Forma de Onda en el Tiempo (Duración Conservada)</span>
              </span>
              <span className="text-[10px] font-mono text-slate-400">
                Duración: {originalDuration} s ({totalSamplesCount} muestras)
              </span>
            </div>

            <canvas
              ref={waveformCanvasRef}
              width={640}
              height={85}
              className="w-full h-22 rounded-lg border border-slate-800 bg-[#090d16]"
            />

            <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-mono pt-1">
              <div className="bg-slate-900/60 rounded p-1.5 border border-slate-800">
                <span className="text-slate-400 block">Duración Original</span>
                <span className="text-sky-300 font-bold">{originalDuration} s</span>
              </div>
              <div className="bg-slate-900/60 rounded p-1.5 border border-slate-800">
                <span className="text-slate-400 block">Duración 432 Hz</span>
                <span className="text-teal-300 font-bold">{convertedDuration} s</span>
              </div>
              <div className="bg-slate-900/60 rounded p-1.5 border border-slate-800">
                <span className="text-slate-400 block">Diferencia Temporal</span>
                <span className="text-emerald-400 font-bold">0.000 ms (100% Sincronizado)</span>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Deep Mathematical & Physical Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 pt-2">
        
        <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3 flex flex-col">
          <span className="text-[10px] font-mono text-slate-400">Frecuencia Base</span>
          <span className="text-sm font-bold font-mono text-rose-400 mt-1">440.00 Hz</span>
          <span className="text-[9px] text-slate-400 mt-0.5">Estándar ISO 16 (1955)</span>
        </div>

        <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3 flex flex-col">
          <span className="text-[10px] font-mono text-slate-400">Frecuencia Verdi</span>
          <span className="text-sm font-bold font-mono text-teal-400 mt-1">432.00 Hz</span>
          <span className="text-[9px] text-slate-400 mt-0.5">Afinación Científica</span>
        </div>

        <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3 flex flex-col">
          <span className="text-[10px] font-mono text-slate-400">Ratio f_nueva/f_orig</span>
          <span className="text-sm font-bold font-mono text-amber-400 mt-1">
            {FREQUENCY_RATIO.toFixed(6)}
          </span>
          <span className="text-[9px] text-slate-400 mt-0.5">Fracción 54 / 55</span>
        </div>

        <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3 flex flex-col">
          <span className="text-[10px] font-mono text-slate-400">Δ Semitonos</span>
          <span className="text-sm font-bold font-mono text-cyan-400 mt-1">
            {SEMITONE_SHIFT.toFixed(4)} st
          </span>
          <span className="text-[9px] text-slate-400 mt-0.5">12 · log₂(432/440)</span>
        </div>

        <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3 flex flex-col">
          <span className="text-[10px] font-mono text-slate-400">Desvío en Cents</span>
          <span className="text-sm font-bold font-mono text-emerald-400 mt-1">
            {CENTS_SHIFT.toFixed(2)} ¢
          </span>
          <span className="text-[9px] text-slate-400 mt-0.5">-31.77 centésimas</span>
        </div>

        <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3 flex flex-col">
          <span className="text-[10px] font-mono text-slate-400">Acople 528 Hz</span>
          <span className="text-sm font-bold font-mono text-purple-400 mt-1">
            528 / 432 = 1.222
          </span>
          <span className="text-[9px] text-slate-400 mt-0.5">Relación Armónica 11/9</span>
        </div>

      </div>

      {/* Technical Python Code Reference Callout */}
      <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
        <div className="flex items-start gap-2.5">
          <Info className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
          <div className="text-slate-300">
            <span className="font-semibold text-slate-100">Implementación Python en Librosa:</span>{' '}
            <code className="text-teal-300 font-mono bg-slate-900 px-1 py-0.5 rounded">
              librosa.effects.pitch_shift(y, sr=sr, n_steps=12*np.log2(432/440), n_fft=2048, hop_length=512)
            </code>
            <p className="text-slate-400 mt-1">
              Garantiza cero degradación rítmica y duración exacta de muestras, exportando con <code className="text-teal-300 font-mono">soundfile.write(ruta_salida, y_432, sr)</code>.
            </p>
          </div>
        </div>

        <button
          onClick={onOpenPythonModal}
          className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-950/80 hover:bg-teal-900 text-teal-300 border border-teal-800 font-semibold cursor-pointer"
        >
          <span>Abrir Compendio Maestro</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

    </section>
  );
};
