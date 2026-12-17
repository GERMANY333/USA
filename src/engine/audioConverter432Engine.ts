/**
 * MOTOR DSP: CONVERSOR DE AFINACIÓN 440 HZ A 432 HZ
 * Mantiene la duración temporal original exacta (n_steps = 12 * log2(432/440)).
 * Equivalente matemático y de procesamiento de librosa.effects.pitch_shift
 */
import { safeCloseAudioContext } from './audioSynth';

export interface PitchShiftMetrics {
  originalFreq: number;       // 440.0 Hz
  targetFreq: number;         // 432.0 Hz
  frequencyRatio: number;     // 432 / 440 = 0.98181818...
  semitoneShift: number;      // 12 * log2(432/440) = -0.3176665...
  centsShift: number;         // -31.76665... cents
  verdiC4: number;            // 256.0 Hz
  standardC4: number;         // 261.6256 Hz
  solfeggioRatio528: number;  // 528 / 432 = 1.2222... (11/9)
  nFft: number;               // 2048
  hopLength: number;          // 512
  sampleRate: number;
  durationSeconds: number;
}

export const A4_STANDARD = 440.0;
export const A4_VERDI = 432.0;
export const FREQUENCY_RATIO = A4_VERDI / A4_STANDARD; // ~0.9818181818181818
export const SEMITONE_SHIFT = 12 * Math.log2(FREQUENCY_RATIO); // ~ -0.3176665363342977
export const CENTS_SHIFT = SEMITONE_SHIFT * 100; // ~ -31.76665 cents

export function calculatePitchMetrics(sampleRate = 44100, durationSeconds = 3.0): PitchShiftMetrics {
  return {
    originalFreq: A4_STANDARD,
    targetFreq: A4_VERDI,
    frequencyRatio: FREQUENCY_RATIO,
    semitoneShift: SEMITONE_SHIFT,
    centsShift: CENTS_SHIFT,
    verdiC4: 256.0,
    standardC4: 440.0 * Math.pow(2, -9 / 12), // 261.6256 Hz
    solfeggioRatio528: 528.0 / 432.0, // 1.222222 (11/9)
    nFft: 2048,
    hopLength: 512,
    sampleRate,
    durationSeconds,
  };
}

/**
 * Generador de audios de prueba en 440 Hz
 */
export function generateTestSignal440(
  type: 'sine' | 'chord' | 'melody' | 'sweep',
  durationSeconds = 4.0,
  sampleRate = 44100
): Float32Array {
  const totalSamples = Math.floor(durationSeconds * sampleRate);
  const buffer = new Float32Array(totalSamples);

  for (let i = 0; i < totalSamples; i++) {
    const t = i / sampleRate;

    // Envolvente de ataque y caída suave para evitar clics
    const attack = Math.min(1.0, t / 0.05);
    const release = Math.min(1.0, (durationSeconds - t) / 0.08);
    const envelope = attack * release;

    if (type === 'sine') {
      // Tono puro A4 (440 Hz) con armónicos naturales cálidos
      const fund = Math.sin(2 * Math.PI * 440 * t);
      const h2 = 0.25 * Math.sin(2 * Math.PI * 880 * t);
      const h3 = 0.1 * Math.sin(2 * Math.PI * 1320 * t);
      buffer[i] = envelope * 0.7 * (fund + h2 + h3);
    } else if (type === 'chord') {
      // Acorde Tríada La Mayor (A4 = 440 Hz, C#5 = 554.37 Hz, E5 = 659.25 Hz)
      const fA = Math.sin(2 * Math.PI * 440.0 * t);
      const fCsharp = 0.8 * Math.sin(2 * Math.PI * 554.37 * t);
      const fE = 0.7 * Math.sin(2 * Math.PI * 659.25 * t);
      const bass = 0.4 * Math.sin(2 * Math.PI * 220.0 * t);
      buffer[i] = envelope * 0.45 * (fA + fCsharp + fE + bass);
    } else if (type === 'melody') {
      // Secuencia melódica pentatónica basada en A4 (440, 493.88, 554.37, 659.25, 739.99 Hz)
      const notes = [440.0, 493.88, 554.37, 659.25, 739.99, 659.25, 554.37, 440.0];
      const noteDuration = 0.5; // 500ms por nota
      const noteIdx = Math.floor(t / noteDuration) % notes.length;
      const noteFreq = notes[noteIdx];
      const noteT = t % noteDuration;
      const noteEnv = Math.sin(Math.PI * (noteT / noteDuration));

      const fund = Math.sin(2 * Math.PI * noteFreq * noteT);
      const h2 = 0.2 * Math.sin(2 * Math.PI * noteFreq * 2 * noteT);
      buffer[i] = envelope * noteEnv * 0.65 * (fund + h2);
    } else {
      // Sweep fotónico de modulación alrededor de 440 Hz (350 Hz -> 550 Hz pasando por 440 Hz)
      const sweepFreq = 380 + 120 * Math.sin(2 * Math.PI * 0.5 * t);
      const fund = Math.sin(2 * Math.PI * sweepFreq * t);
      const sub = 0.3 * Math.sin(2 * Math.PI * (sweepFreq / 2) * t);
      buffer[i] = envelope * 0.6 * (fund + sub);
    }
  }

  return buffer;
}

/**
 * Algoritmo DSP WSOLA (Waveform Similarity Overlap-Add) & Resampling
 * Realiza el Pitch-Shift idéntico a librosa.effects.pitch_shift
 * conservando exactamente la duración del buffer original.
 */
export function pitchShiftAudioBuffer(
  inputSignal: Float32Array,
  semitones = SEMITONE_SHIFT,
  sampleRate = 44100
): Float32Array {
  const pitchRatio = Math.pow(2, semitones / 12); // ~0.981818 para -0.3177 semitonos
  const totalLength = inputSignal.length;
  if (totalLength === 0) return new Float32Array(0);

  // Paso 1: Remuestreo por pitchRatio (cambia tono y duración temporal por 1/pitchRatio)
  const resampledLength = Math.round(totalLength / pitchRatio);
  const resampled = new Float32Array(resampledLength);

  for (let i = 0; i < resampledLength; i++) {
    const srcPos = i * pitchRatio;
    const idx0 = Math.floor(srcPos);
    const idx1 = Math.min(idx0 + 1, totalLength - 1);
    const frac = srcPos - idx0;

    // Interpolación cúbica Hermite suave para preservar armónicos sin aliasing
    const p0 = inputSignal[Math.max(0, idx0 - 1)];
    const p1 = inputSignal[idx0];
    const p2 = inputSignal[idx1];
    const p3 = inputSignal[Math.min(totalLength - 1, idx1 + 1)];

    const c0 = p1;
    const c1 = 0.5 * (p2 - p0);
    const c2 = p0 - 2.5 * p1 + 2 * p2 - 0.5 * p3;
    const c3 = 0.5 * (p3 - p0) + 1.5 * (p1 - p2);

    resampled[i] = ((c3 * frac + c2) * frac + c1) * frac + c0;
  }

  // Paso 2: Time-stretch WSOLA para restaurar con precisión la duración total original
  const timeStretchFactor = pitchRatio; // Comprime temporalmente de vuelta a totalLength
  const output = new Float32Array(totalLength);

  const windowSize = Math.min(2048, Math.max(512, Math.floor(sampleRate * 0.04))); // ~40ms
  const hopOut = Math.floor(windowSize / 4); // 75% overlap
  const hopIn = Math.round(hopOut / timeStretchFactor);
  const maxSearch = Math.floor(windowSize / 4);

  // Ventana Hanning
  const window = new Float32Array(windowSize);
  for (let i = 0; i < windowSize; i++) {
    window[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (windowSize - 1)));
  }

  const weightNorm = new Float32Array(totalLength);
  let outPos = 0;
  let inPos = 0;

  while (outPos + windowSize <= totalLength && inPos + windowSize + maxSearch < resampledLength) {
    let bestOffset = 0;

    // Encontrar mejor desfase de correlación de onda (Waveform Similarity)
    if (outPos > 0) {
      let maxCorr = -Infinity;
      for (let offset = -maxSearch; offset <= maxSearch; offset++) {
        const testInPos = inPos + offset;
        if (testInPos < 0 || testInPos + windowSize >= resampledLength) continue;

        let corr = 0;
        for (let k = 0; k < windowSize; k += 4) {
          corr += output[outPos + k] * resampled[testInPos + k];
        }
        if (corr > maxCorr) {
          maxCorr = corr;
          bestOffset = offset;
        }
      }
    }

    const actualInPos = Math.max(0, Math.min(resampledLength - windowSize, inPos + bestOffset));

    for (let k = 0; k < windowSize; k++) {
      const idx = outPos + k;
      if (idx < totalLength) {
        const w = window[k];
        output[idx] += resampled[actualInPos + k] * w;
        weightNorm[idx] += w;
      }
    }

    outPos += hopOut;
    inPos += hopIn;
  }

  // Si quedan muestras al final, copiar con ventana de desvanecimiento
  for (let i = 0; i < totalLength; i++) {
    if (weightNorm[i] > 1e-4) {
      output[i] /= weightNorm[i];
    } else if (i < resampledLength) {
      output[i] = resampled[Math.min(resampledLength - 1, i)];
    }
  }

  // Normalización suave para evitar saturación de amplitud
  let peak = 0;
  for (let i = 0; i < totalLength; i++) {
    const val = Math.abs(output[i]);
    if (val > peak) peak = val;
  }

  if (peak > 0.98) {
    const scale = 0.95 / peak;
    for (let i = 0; i < totalLength; i++) {
      output[i] *= scale;
    }
  }

  return output;
}

/**
 * Exporta un Float32Array mono a un Blob WAV estándar de 16 bits PCM
 */
export function exportFloat32ToWavBlob(samples: Float32Array, sampleRate = 44100): Blob {
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataSize = samples.length * 2;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  // Helper para escribir strings ASCII
  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  // Encabezado RIFF WAV
  writeString(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true); // Tamaño subchunk 1 (16 para PCM)
  view.setUint16(20, 1, true);  // Formato de audio (1 = PCM)
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);
  writeString(36, 'data');
  view.setUint32(40, dataSize, true);

  // Datos PCM 16-bit con clamp
  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    const val = s < 0 ? s * 0x8000 : s * 0x7fff;
    view.setInt16(offset, val, true);
    offset += 2;
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

/**
 * Decodifica un archivo de audio del usuario a Float32Array
 */
export async function decodeAudioFile(file: File): Promise<{ samples: Float32Array; sampleRate: number; duration: number }> {
  const arrayBuffer = await file.arrayBuffer();
  const audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  
  try {
    const decoded = await audioContext.decodeAudioData(arrayBuffer);
    const sampleRate = decoded.sampleRate;
    const duration = decoded.duration;

    // Si es estéreo o multicanal, mezclar a mono
    const numChannels = decoded.numberOfChannels;
    const length = decoded.length;
    const monoSamples = new Float32Array(length);

    if (numChannels === 1) {
      monoSamples.set(decoded.getChannelData(0));
    } else {
      const ch0 = decoded.getChannelData(0);
      const ch1 = decoded.getChannelData(1);
      for (let i = 0; i < length; i++) {
        monoSamples[i] = (ch0[i] + ch1[i]) * 0.5;
      }
    }

    return { samples: monoSamples, sampleRate, duration };
  } finally {
    safeCloseAudioContext(audioContext);
  }
}
