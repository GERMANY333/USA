import React, { useState } from 'react';
import { PhotonicParams } from '../types';
import { exportToWav } from '../engine/photonicEngine';
import {
  Sparkles,
  Image as ImageIcon,
  Volume2,
  Layers,
  Upload,
  Play,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Sliders,
  RefreshCw,
} from 'lucide-react';

interface GeminiMultimodalProcessorProps {
  params: PhotonicParams;
  iqMagnitudeSignal?: Float64Array;
  onUpdateParams: (newParams: Partial<PhotonicParams>) => void;
}

export const GeminiMultimodalProcessor: React.FC<GeminiMultimodalProcessorProps> = ({
  params,
  iqMagnitudeSignal,
  onUpdateParams,
}) => {
  const [activeModule, setActiveModule] = useState<'image' | 'audio' | 'combined'>('combined');

  // Image state
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imagePrompt, setImagePrompt] = useState<string>(
    'Analiza los patrones de color, composición visual e iluminación de esta imagen. Indica su espectro cromático y cómo mapearlo al láser WDM y desfase MZI.'
  );

  // Audio state
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioBase64, setAudioBase64] = useState<string | null>(null);
  const [audioPrompt, setAudioPrompt] = useState<string>(
    'Analiza las frecuencias, ritmos, tiempos y patrones de sonido de este archivo. Identifica armónicos y su relación con modulaciones SDR 40x40.'
  );

  // Combined prompt
  const [combinedPrompt, setCombinedPrompt] = useState<string>(
    'Realiza una síntesis unificada de los patrones visuales/cromáticos de la imagen y la respuesta de frecuencia/ritmo del audio. Explica la correlación entre energía fotónica y RF/SDR.'
  );

  // API Call State
  const [loading, setLoading] = useState<boolean>(false);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Helper: Read file to base64
  const readFileAsBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (err) => reject(err);
      reader.readAsDataURL(file);
    });
  };

  // Image upload handler
  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      try {
        const b64 = await readFileAsBase64(file);
        setImageBase64(b64);
        setErrorMessage(null);
      } catch (err) {
        setErrorMessage('Error al leer la imagen seleccionada.');
      }
    }
  };

  // Audio upload handler
  const handleAudioChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setAudioFile(file);
      try {
        const b64 = await readFileAsBase64(file);
        setAudioBase64(b64);
        setErrorMessage(null);
      } catch (err) {
        setErrorMessage('Error al leer el archivo de audio.');
      }
    }
  };

  // Synthesize current engine audio into base64 WAV
  const handleCaptureEngineAudio = () => {
    if (!iqMagnitudeSignal || iqMagnitudeSignal.length === 0) {
      setErrorMessage('No hay señal en el motor fotónico para capturar.');
      return;
    }
    try {
      const wavArrayBuffer = exportToWav(iqMagnitudeSignal, params.sampleRate);
      const blob = new Blob([wavArrayBuffer], { type: 'audio/wav' });
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64data = reader.result as string;
        setAudioBase64(base64data);
        setAudioFile(new File([blob], 'photonic_engine_signal.wav', { type: 'audio/wav' }));
        setErrorMessage(null);
      };
      reader.readAsDataURL(blob);
    } catch (err: any) {
      setErrorMessage('Falló la captura de la señal de audio del motor.');
    }
  };

  // Generate synthetic test spectrum sample image
  const handleGenerateSampleImage = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 300;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      // Draw colorful spectrum interference pattern
      const grad = ctx.createLinearGradient(0, 0, 400, 300);
      grad.addColorStop(0, '#00f2fe');
      grad.addColorStop(0.25, '#4facfe');
      grad.addColorStop(0.5, '#43e97b');
      grad.addColorStop(0.75, '#fa709a');
      grad.addColorStop(1, '#fee140');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 400, 300);

      // Add MZI interference fringes
      ctx.lineWidth = 2;
      for (let i = 0; i < 40; i++) {
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.3)';
        ctx.beginPath();
        ctx.arc(200, 150, i * 6, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText('Patrón de Interferencia MZI 1550nm', 20, 30);

      const dataUrl = canvas.toDataURL('image/jpeg');
      setImageBase64(dataUrl);
      setImageFile(new File([], 'patron_espectro_mzi.jpg', { type: 'image/jpeg' }));
    }
  };

  // Apply 528 Hz Solfeggio & -1/12 Phase Regularization
  const handleApply528HzCoherence = () => {
    // Calculate phase shift with -1/12 factor: 528 * 2^(-1/12) approx 498.37 Hz
    const tunedFreqB = Math.round(528 * Math.pow(2, -1 / 12));
    onUpdateParams({
      freqA: 528,
      freqB: tunedFreqB,
      mziInternalPhase: -Math.PI / 12,
    });

    setImagePrompt(
      'Analiza la imagen considerando que la percepción cromática se ajusta mediante un factor de escala de regularización de -1/12. Mapea las longitudes de onda RGB con respecto a 528 Hz.'
    );
    setAudioPrompt(
      'Analiza los patrones armónicos y ritmos tomando como nodo central la frecuencia de 528.0 Hz y una relación de fase de -1/12 (-0.08333).'
    );
    setCombinedPrompt(
      'Analiza la coherencia multimodal (fase -1/12) mapeando la energía cromática de la imagen con la resonancia de 528 Hz en el interferómetro MZI 40x40.'
    );
  };

  // Trigger API Analysis
  const handleRunAnalysis = async (mode: 'image' | 'audio' | 'combined') => {
    setLoading(true);
    setErrorMessage(null);
    setAnalysisResult(null);

    try {
      let endpoint = '/api/analyze/combined';
      let payload: any = {};

      if (mode === 'image') {
        if (!imageBase64) {
          throw new Error('Por favor selecciona o genera una imagen primero.');
        }
        endpoint = '/api/analyze/image';
        payload = {
          imageBase64,
          mimeType: imageFile?.type || 'image/jpeg',
          prompt: imagePrompt,
        };
      } else if (mode === 'audio') {
        if (!audioBase64) {
          throw new Error('Por favor carga o captura un audio primero.');
        }
        endpoint = '/api/analyze/audio';
        payload = {
          audioBase64,
          mimeType: audioFile?.type || 'audio/wav',
          prompt: audioPrompt,
        };
      } else {
        if (!imageBase64 && !audioBase64) {
          throw new Error('Debes proporcionar al menos una imagen o un archivo de audio para el análisis unificado.');
        }
        endpoint = '/api/analyze/combined';
        payload = {
          imageBase64: imageBase64 || undefined,
          imageMimeType: imageFile?.type || 'image/jpeg',
          audioBase64: audioBase64 || undefined,
          audioMimeType: audioFile?.type || 'audio/wav',
          prompt: combinedPrompt,
        };
      }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Error procesando la solicitud en el servidor.');
      }

      setAnalysisResult(data.analysis);
    } catch (err: any) {
      console.error('Analysis error:', err);
      setErrorMessage(err.message || 'Error al conectar con el motor Gemini AI.');
    } finally {
      setLoading(false);
    }
  };

  // Auto-tune parameters if Gemini recommended wavelengths or frequencies
  const handleAutoTuneFromAnalysis = () => {
    if (!analysisResult) return;
    const text = analysisResult.toLowerCase();

    const updates: Partial<PhotonicParams> = {};
    if (text.includes('1310') || text.includes('1310nm')) updates.laserWavelengthNm = 1310;
    else if (text.includes('850') || text.includes('850nm')) updates.laserWavelengthNm = 850;
    else if (text.includes('1550') || text.includes('1550nm')) updates.laserWavelengthNm = 1550;
    else if (text.includes('532') || text.includes('532nm')) updates.laserWavelengthNm = 532;

    if (text.includes('880hz') || text.includes('880 hz')) updates.freqB = 880;
    if (text.includes('440hz') || text.includes('440 hz')) updates.freqA = 440;

    if (Object.keys(updates).length > 0) {
      onUpdateParams(updates);
    }
  };

  return (
    <div id="gemini-multimodal-card" className="bg-slate-900/90 border border-purple-500/30 rounded-2xl p-5 shadow-xl backdrop-blur-md flex flex-col gap-5">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-purple-950/80 border border-purple-500/40 text-purple-400 shadow-inner">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              Sistema Unificado de Procesamiento Gemini AI
              <span className="text-[10px] font-mono uppercase bg-purple-900/60 text-purple-300 px-2 py-0.5 rounded-full border border-purple-700/50">
                Sonido + Color
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Módulo multimodal para análisis cromático (visión) y respuesta de frecuencia (sonido) acoplado al interferómetro MZI.
            </p>
          </div>
        </div>

        {/* Module Selection Tabs */}
        <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => setActiveModule('image')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeModule === 'image'
                ? 'bg-purple-900/80 text-purple-200 shadow-sm border border-purple-700/60'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>1. Imagen / Color</span>
          </button>

          <button
            onClick={() => setActiveModule('audio')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeModule === 'audio'
                ? 'bg-cyan-900/80 text-cyan-200 shadow-sm border border-cyan-700/60'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>2. Audio / Sonido</span>
          </button>

          <button
            onClick={() => setActiveModule('combined')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeModule === 'combined'
                ? 'bg-teal-900/80 text-teal-200 shadow-sm border border-teal-700/60'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>3. Ambos (Color + Sonido)</span>
          </button>
        </div>
      </div>

      {/* Coherence Calibration Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-amber-950/30 border border-amber-500/40 text-amber-200 text-xs">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            <strong>Calibración de Coherencia Multimodal:</strong> Tono armónico base <strong>528.0 Hz</strong> con constante de desfase <strong>-1/12 (-0.08333)</strong>.
          </span>
        </div>
        <button
          onClick={handleApply528HzCoherence}
          className="px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-600 hover:bg-amber-500 text-slate-950 flex items-center gap-1.5 cursor-pointer transition-all shadow-md shadow-amber-950"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Aplicar 528 Hz / -1/12</span>
        </button>
      </div>

      {/* Inputs Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        
        {/* MÓDULO 1: IMAGEN Y COLOR */}
        <div
          className={`flex flex-col gap-3 p-4 rounded-xl border transition-all ${
            activeModule === 'image' || activeModule === 'combined'
              ? 'bg-slate-950/80 border-purple-500/40'
              : 'bg-slate-950/30 border-slate-800 opacity-60'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-purple-300 flex items-center gap-1.5">
              <ImageIcon className="w-4 h-4 text-purple-400" />
              Módulo 1: Datos Visuales y de Color
            </span>

            <button
              onClick={handleGenerateSampleImage}
              className="text-[11px] text-purple-400 hover:text-purple-300 underline flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              Generar Espectro MZI
            </button>
          </div>

          {/* Image Dropzone / Preview */}
          {imageBase64 ? (
            <div className="relative group rounded-lg overflow-hidden border border-purple-900/50 bg-slate-900 max-h-40 flex items-center justify-center">
              <img src={imageBase64} alt="Preview Spectrum" className="object-cover max-h-40 w-full" />
              <div className="absolute inset-0 bg-slate-950/70 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center gap-2">
                <label className="px-3 py-1.5 bg-purple-600 text-white rounded-lg text-xs font-semibold cursor-pointer hover:bg-purple-500">
                  Cambiar Imagen
                  <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                </label>
              </div>
            </div>
          ) : (
            <label className="border-2 border-dashed border-purple-900/60 hover:border-purple-500/80 rounded-lg p-4 flex flex-col items-center justify-center gap-2 cursor-pointer transition-all bg-purple-950/10 hover:bg-purple-950/20">
              <Upload className="w-6 h-6 text-purple-400" />
              <span className="text-xs text-slate-300 font-medium">Cargar imagen (JPEG/PNG)</span>
              <span className="text-[10px] text-slate-500">Haz clic para buscar datos de color u ópticos</span>
              <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
            </label>
          )}

          {/* Custom Prompt for Image */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-semibold text-slate-400">Prompt Módulo Color / Visión:</label>
            <input
              type="text"
              value={imagePrompt}
              onChange={(e) => setImagePrompt(e.target.value)}
              className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
            />
          </div>
        </div>

        {/* MÓDULO 2: SONIDO Y AUDIO */}
        <div
          className={`flex flex-col gap-3 p-4 rounded-xl border transition-all ${
            activeModule === 'audio' || activeModule === 'combined'
              ? 'bg-slate-950/80 border-cyan-500/40'
              : 'bg-slate-950/30 border-slate-800 opacity-60'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
              <Volume2 className="w-4 h-4 text-cyan-400" />
              Módulo 2: Frecuencias y Sonido
            </span>

            <button
              onClick={handleCaptureEngineAudio}
              className="text-[11px] text-cyan-400 hover:text-cyan-300 underline flex items-center gap-1 cursor-pointer"
            >
              <Play className="w-3 h-3" />
              Capturar Audio del Motor
            </button>
          </div>

          {/* Audio Upload / Capture Preview */}
          {audioBase64 ? (
            <div className="p-3 bg-slate-900 border border-cyan-900/50 rounded-lg flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span className="font-semibold text-cyan-300 truncate max-w-[200px]">
                  {audioFile?.name || 'Photonic_Signal.wav'}
                </span>
                <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Audio listo
                </span>
              </div>
              <audio controls src={audioBase64} className="w-full h-8 rounded" />
            </div>
          ) : (
            <label className="border-2 border-dashed border-cyan-900/60 hover:border-cyan-500/80 rounded-lg p-4 flex flex-col items-center justify-center gap-2 cursor-pointer transition-all bg-cyan-950/10 hover:bg-cyan-950/20">
              <Upload className="w-6 h-6 text-cyan-400" />
              <span className="text-xs text-slate-300 font-medium">Cargar archivo de audio (MP3/WAV)</span>
              <span className="text-[10px] text-slate-500">o usa "Capturar Audio del Motor" arriba</span>
              <input type="file" accept="audio/*" onChange={handleAudioChange} className="hidden" />
            </label>
          )}

          {/* Custom Prompt for Audio */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-semibold text-slate-400">Prompt Módulo Sonido / Audio:</label>
            <input
              type="text"
              value={audioPrompt}
              onChange={(e) => setAudioPrompt(e.target.value)}
              className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
            />
          </div>
        </div>
      </div>

      {/* Combined Prompt if in Combined Mode */}
      {activeModule === 'combined' && (
        <div className="flex flex-col gap-1 p-3 bg-slate-950/90 border border-teal-500/30 rounded-xl">
          <label className="text-xs font-bold text-teal-300 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-teal-400" />
            Prompt Síntesis Unificada (Color + Sonido):
          </label>
          <input
            type="text"
            value={combinedPrompt}
            onChange={(e) => setCombinedPrompt(e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-teal-500"
          />
        </div>
      )}

      {/* Execute Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-2">
          {activeModule === 'image' && (
            <button
              onClick={() => handleRunAnalysis('image')}
              disabled={loading}
              className="px-4 py-2.5 rounded-xl font-bold text-xs bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-950 flex items-center gap-2 cursor-pointer transition-all disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>Procesar Imagen / Color</span>
            </button>
          )}

          {activeModule === 'audio' && (
            <button
              onClick={() => handleRunAnalysis('audio')}
              disabled={loading}
              className="px-4 py-2.5 rounded-xl font-bold text-xs bg-cyan-600 hover:bg-cyan-500 text-white shadow-lg shadow-cyan-950 flex items-center gap-2 cursor-pointer transition-all disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>Procesar Audio / Sonido</span>
            </button>
          )}

          {activeModule === 'combined' && (
            <button
              onClick={() => handleRunAnalysis('combined')}
              disabled={loading}
              className="px-5 py-2.5 rounded-xl font-bold text-xs bg-gradient-to-r from-purple-600 via-teal-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white shadow-lg shadow-purple-950/50 flex items-center gap-2 cursor-pointer transition-all disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>Procesar Ambos (Color + Sonido)</span>
            </button>
          )}
        </div>

        {analysisResult && (
          <button
            onClick={handleAutoTuneFromAnalysis}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/40 flex items-center gap-1.5 cursor-pointer transition-all"
          >
            <Sliders className="w-3.5 h-3.5 text-amber-400" />
            <span>Sintonizar Motor Óptico</span>
          </button>
        )}
      </div>

      {/* Errors */}
      {errorMessage && (
        <div className="p-3 rounded-xl bg-red-950/60 border border-red-800 text-red-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Analysis Results Display */}
      {analysisResult && (
        <div className="flex flex-col gap-2 p-4 bg-slate-950 rounded-xl border border-purple-500/30 text-slate-200 text-xs leading-relaxed max-h-80 overflow-y-auto">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <span className="font-bold text-purple-300 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Resultado del Análisis Multimodal Gemini AI
            </span>
            <span className="text-[10px] text-slate-500 font-mono">Model: gemini-3.6-flash</span>
          </div>

          <div className="whitespace-pre-wrap font-sans text-slate-200 text-xs selection:bg-purple-900">
            {analysisResult}
          </div>
        </div>
      )}

    </div>
  );
};
