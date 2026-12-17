/**
 * Motor DSP: Ondas Gravitacionales & Neutrinos
 * Simulación y procesamiento de modulación en anillo:
 *  1. Señal entrada de prueba: 220 Hz + 440 Hz con envoltura trémolo a 1.5 Hz
 *  2. Onda cuadrada de neutrino: S(t) = sgn(sin(2*pi*f_neutrino*t))
 *  3. Onda gravitacional chirp h(t): barrido 30 Hz -> 300 Hz: cos(2*pi*f_chirp*t)
 *  4. Modulación combinada en anillo: M(t) = S(t)*(1 - strain) + h(t)*strain
 *  5. Mezcla Dry/Wet con limitador preventivo [-1.0, 1.0]
 */

export interface GravitationalDspParams {
  sampleRate: number;      // 44100 Hz
  duracion: number;        // 5.0 s (o variable)
  freqNeutrino: number;    // 10 .. 2000 Hz (default 440 Hz)
  strainAmp: number;       // 0.0 .. 1.0 (default 0.5)
  mix: number;             // 0.0 .. 1.0 (default 0.85)
}

export interface GravitationalDspResult {
  inputAudio: Float32Array;
  processedAudio: Float32Array;
  neutrinoSquareWave: Float32Array;
  gravitationalChirp: Float32Array;
  combinedModulation: Float32Array;
  numSamples: number;
  durationSec: number;
  sampleRate: number;
  metrics: {
    inputPeak: number;
    inputRms: number;
    processedPeak: number;
    processedRms: number;
    clippingCount: number;
    chirpStartFreqHz: number;
    chirpEndFreqHz: number;
  };
}

/**
 * Sintetiza la señal de audio básica con armónicos de prueba:
 * Tono base 220 Hz + armónico 440 Hz con trémolo a 1.5 Hz.
 */
export function synthesizeGravitationalTestAudio(
  sampleRate: number = 44100,
  duracion: number = 5.0
): Float32Array {
  const numSamples = Math.floor(sampleRate * duracion);
  const audio = new Float32Array(numSamples);

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    // Señal compuesta: Tono base a 220 Hz + armónico a 440 Hz con modulación de amplitud
    let val = 0.5 * Math.sin(2 * Math.PI * 220 * t) + 0.3 * Math.sin(2 * Math.PI * 440 * t);
    val *= 0.5 + 0.5 * Math.sin(2 * Math.PI * 1.5 * t); // Envoltura trémolo
    audio[i] = Math.max(-1.0, Math.min(1.0, val));
  }

  return audio;
}

/**
 * Procesa la señal de audio aplicando la onda cuadrada de neutrino
 * y el barrido chirp gravitacional h(t) con modulación en anillo y mezcla Dry/Wet.
 */
export function processGravitationalDsp(
  inputAudio: Float32Array,
  params: GravitationalDspParams
): GravitationalDspResult {
  const { sampleRate, duracion, freqNeutrino, strainAmp, mix } = params;
  const numSamples = inputAudio.length;

  const processedAudio = new Float32Array(numSamples);
  const neutrinoSquareWave = new Float32Array(numSamples);
  const gravitationalChirp = new Float32Array(numSamples);
  const combinedModulation = new Float32Array(numSamples);

  let inputPeak = 0;
  let inputSumSq = 0;
  let processedPeak = 0;
  let processedSumSq = 0;
  let clippingCount = 0;

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const audioNorm = inputAudio[i];

    // Métricas entrada
    const absIn = Math.abs(audioNorm);
    if (absIn > inputPeak) inputPeak = absIn;
    inputSumSq += audioNorm * audioNorm;

    // 1. Onda Cuadrada del Neutrino: S(t) = sgn(sin(2*pi*f*t))
    const senoNeutrino = Math.sin(2 * Math.PI * freqNeutrino * t);
    const ondaCuadradaNeutrino = senoNeutrino >= 0 ? 1.0 : -1.0;
    neutrinoSquareWave[i] = ondaCuadradaNeutrino;

    // 2. Deformación Gravitacional h(t): Barrido temporal (chirp 30 Hz -> 300 Hz)
    const freqChirp = 30.0 + (270.0 * (t / duracion));
    const ondaGravitacional = Math.cos(2 * Math.PI * freqChirp * t);
    gravitationalChirp[i] = ondaGravitacional;

    // 3. Modulación combinada en anillo
    const modulacion = (ondaCuadradaNeutrino * (1.0 - strainAmp)) + (ondaGravitacional * strainAmp);
    combinedModulation[i] = modulacion;
    const audioModulado = audioNorm * modulacion;

    // 4. Mezcla Dry / Wet
    let audioFinal = ((1.0 - mix) * audioNorm) + (mix * audioModulado);

    // 5. Limitador / Clipping preventivo
    if (audioFinal > 1.0) {
      audioFinal = 1.0;
      clippingCount++;
    } else if (audioFinal < -1.0) {
      audioFinal = -1.0;
      clippingCount++;
    }

    processedAudio[i] = audioFinal;

    const absOut = Math.abs(audioFinal);
    if (absOut > processedPeak) processedPeak = absOut;
    processedSumSq += audioFinal * audioFinal;
  }

  const inputRms = Math.sqrt(inputSumSq / numSamples);
  const processedRms = Math.sqrt(processedSumSq / numSamples);

  return {
    inputAudio,
    processedAudio,
    neutrinoSquareWave,
    gravitationalChirp,
    combinedModulation,
    numSamples,
    durationSec: duracion,
    sampleRate,
    metrics: {
      inputPeak,
      inputRms,
      processedPeak,
      processedRms,
      clippingCount,
      chirpStartFreqHz: 30.0,
      chirpEndFreqHz: 300.0,
    },
  };
}

/**
 * Convierte un Float32Array normalizado [-1, 1] a formato WAV de 16 bits PCM estándar
 */
export function audioBufferToWavBlob(
  audioBuffer: Float32Array,
  sampleRate: number = 44100
): Blob {
  const numSamples = audioBuffer.length;
  const dataSize = numSamples * 2;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM subchunk size
  view.setUint16(20, 1, true);  // Audio format 1 = PCM
  view.setUint16(22, 1, true);  // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // byte rate (sampleRate * 1 channel * 2 bytes)
  view.setUint16(32, 2, true);  // block align
  view.setUint16(34, 16, true); // bits per sample
  writeString(36, 'data');
  view.setUint32(40, dataSize, true);

  for (let i = 0; i < numSamples; i++) {
    const s = Math.max(-1.0, Math.min(1.0, audioBuffer[i]));
    view.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }

  return new Blob([buffer], { type: 'audio/wav' });
}
