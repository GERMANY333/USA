import { PhotonicParams, ProcessedSignal, LightBeamState } from '../types';
import { engineTelemetry } from './performanceTelemetry';

/**
 * Generates audio waveform buffer
 */
export function generateWaveform(
  freq: number,
  duration: number,
  sampleRate: number,
  type: string
): Float32Array {
  const numSamples = Math.floor(sampleRate * duration);
  const buffer = new Float32Array(numSamples);
  const twoPi = 2 * Math.PI;

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    let val = 0;

    switch (type) {
      case 'square':
        val = Math.sin(twoPi * freq * t) >= 0 ? 1.0 : -1.0;
        break;
      case 'sawtooth':
        val = 2.0 * ((freq * t) % 1.0) - 1.0;
        break;
      case 'triangle':
        val = 2.0 * Math.abs(2.0 * ((freq * t) % 1.0) - 1.0) - 1.0;
        break;
      case 'chirp': {
        const startFreq = freq * 0.5;
        const endFreq = freq * 2.0;
        const currentFreq = startFreq + (endFreq - startFreq) * (t / duration);
        val = Math.sin(twoPi * currentFreq * t);
        break;
      }
      case 'noise':
        val = Math.random() * 2.0 - 1.0;
        break;
      case 'sine':
      default:
        val = Math.sin(twoPi * freq * t);
        break;
    }
    buffer[i] = val;
  }
  return buffer;
}

/**
 * 40x40 Palindromic Sampler
 * CORRECCIÓN 2 APLICADA:
 * Evita la cancelación destructiva de sin() + flip(sin()) introduciendo
 * modulación de fase asimétrica áurea y una envolvente armónica suave antes de invertir.
 */
export function generatePalindromicBuffer(
  freq: number,
  duration: number,
  sampleRate: number,
  type: string
): Float32Array {
  const numSamples = Math.floor(sampleRate * duration);
  const result = new Float32Array(numSamples);
  const phi = (1.0 + Math.sqrt(5.0)) / 2.0;
  const size = 40;

  const forward = new Float32Array(numSamples);
  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const asymmetricMod = 0.5 * Math.sin(2.0 * Math.PI * (freq / (size * phi)) * Math.pow(t, 1.2));
    const envelope = Math.exp(-0.4 * (t / Math.max(duration, 1e-6))) * (1.0 + 0.3 * Math.cos(2.0 * Math.PI * 3.0 * t));
    
    let baseVal = 0;
    switch (type) {
      case 'square':
        baseVal = Math.sin(2 * Math.PI * freq * t + asymmetricMod) >= 0 ? 1.0 : -1.0;
        break;
      case 'sawtooth':
        baseVal = 2.0 * (((freq * t) + asymmetricMod / (2 * Math.PI)) % 1.0) - 1.0;
        break;
      case 'triangle':
        baseVal = 2.0 * Math.abs(2.0 * (((freq * t) + asymmetricMod / (2 * Math.PI)) % 1.0) - 1.0) - 1.0;
        break;
      case 'chirp': {
        const startFreq = freq * 0.5;
        const endFreq = freq * 2.0;
        const currentFreq = startFreq + (endFreq - startFreq) * (t / duration);
        baseVal = Math.sin(2 * Math.PI * currentFreq * t + asymmetricMod);
        break;
      }
      case 'noise':
        baseVal = Math.random() * 2.0 - 1.0;
        break;
      case 'sine':
      default:
        baseVal = Math.sin(2 * Math.PI * freq * t + asymmetricMod);
        break;
    }
    forward[i] = baseVal * envelope;
  }

  let maxVal = 0;
  for (let i = 0; i < numSamples; i++) {
    const backwardVal = forward[numSamples - 1 - i];
    const sumVal = (forward[i] + backwardVal) / 2.0;
    result[i] = sumVal;
    const absV = Math.abs(sumVal);
    if (absV > maxVal) maxVal = absV;
  }
  if (maxVal > 0) {
    for (let i = 0; i < numSamples; i++) {
      result[i] /= maxVal;
    }
  }
  return result;
}

/**
 * 16x16 Feedback Core Process
 */
export function processFeedbackCore16x16(
  sigA: Float32Array,
  sigB: Float32Array,
  weight: number = 0.85
): { feedbackVector: Float32Array; grid16x16: number[][] } {
  const length = 256;
  const gridA: number[][] = Array.from({ length: 16 }, () => new Array(16).fill(0));
  const gridB: number[][] = Array.from({ length: 16 }, () => new Array(16).fill(0));

  for (let i = 0; i < length; i++) {
    const r = Math.floor(i / 16);
    const c = i % 16;
    gridA[r][c] = i < sigA.length ? sigA[i] : 0;
    gridB[r][c] = i < sigB.length ? sigB[i] : 0;
  }

  // interfered = gridA * weightEye + gridB * weightEye^T
  const resultGrid: number[][] = Array.from({ length: 16 }, () => new Array(16).fill(0));
  const feedbackVector = new Float32Array(length);

  for (let r = 0; r < 16; r++) {
    for (let c = 0; c < 16; c++) {
      // Identity matrix multiplied by weight
      const valA = gridA[r][c] * weight;
      const valB = gridB[c][r] * weight; // transposed lookup
      const val = valA + valB;
      resultGrid[r][c] = val;
      feedbackVector[r * 16 + c] = val;
    }
  }

  return { feedbackVector, grid16x16: resultGrid };
}

/**
 * Inyección y acoplamiento real del Núcleo 16x16 (CORRECCIÓN 3 APLICADA)
 * Convoluciona la señal principal con el kernel resonante acoplado.
 */
export function injectFeedbackCore(
  primarySignal: Float32Array,
  secondarySignal: Float32Array,
  coreWeight: number = 0.85,
  injectionGain: number = 0.35
): { coupledSignal: Float32Array; feedbackVector: Float32Array; grid16x16: number[][] } {
  const { feedbackVector, grid16x16 } = processFeedbackCore16x16(primarySignal, secondarySignal, coreWeight);
  const n = primarySignal.length;
  const kLen = feedbackVector.length;

  let kNorm = 0;
  for (let i = 0; i < kLen; i++) {
    kNorm += feedbackVector[i] * feedbackVector[i];
  }
  kNorm = Math.sqrt(kNorm) || 1.0;
  const kernelNorm = new Float32Array(kLen);
  for (let i = 0; i < kLen; i++) {
    kernelNorm[i] = feedbackVector[i] / kNorm;
  }

  const convolved = new Float32Array(n);
  const halfK = Math.floor(kLen / 2);
  let maxC = 0;

  for (let i = 0; i < n; i++) {
    let acc = 0;
    const minK = Math.max(0, halfK - i);
    const maxK = Math.min(kLen, n - i + halfK);
    for (let k = minK; k < maxK; k++) {
      const sigIdx = i - halfK + k;
      acc += primarySignal[sigIdx] * kernelNorm[k];
    }
    convolved[i] = acc;
    const absC = Math.abs(acc);
    if (absC > maxC) maxC = absC;
  }

  if (maxC > 0) {
    for (let i = 0; i < n; i++) {
      convolved[i] /= maxC;
    }
  }

  const coupledSignal = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    coupledSignal[i] = (1.0 - injectionGain) * primarySignal[i] + injectionGain * convolved[i];
  }

  return { coupledSignal, feedbackVector, grid16x16 };
}

/**
 * Pyramid Sequencer (Pattern 16-12-8-4, sum = 40)
 */
export function applyPyramidEnvelope(
  signal: Float32Array,
  pattern: number[] = [16, 12, 8, 4],
  stages: number[] = [1.0, 0.75, 0.5, 0.25]
): Float32Array {
  const totalSteps = pattern.reduce((a, b) => a + b, 0); // 40 steps
  const envelopeWeights: number[] = [];

  for (let s = 0; s < pattern.length; s++) {
    const stepCount = pattern[s];
    const stageWeight = stages[s] ?? 1.0;
    for (let k = 0; k < stepCount; k++) {
      envelopeWeights.push(stageWeight);
    }
  }

  const samplesPerStep = Math.max(1, Math.floor(signal.length / totalSteps));
  const result = new Float32Array(signal.length);

  for (let i = 0; i < signal.length; i++) {
    const stepIdx = Math.min(totalSteps - 1, Math.floor(i / samplesPerStep));
    const envVal = envelopeWeights[stepIdx] ?? 1.0;
    result[i] = signal[i] * envVal;
  }

  return result;
}

/**
 * Dual 20-Second Echo Delay Buffer
 */
export function processDual20sEcho(
  signal: Float32Array,
  sampleRate: number,
  delaySec: number = 20.0,
  decay1: number = 0.5,
  decay2: number = 0.25,
  feedback: number = 0.3
): Float32Array {
  // To make client-side calculation fast and real-time without multi-gigabyte memory,
  // we simulate the exact delay buffer algorithm with scaled tap proportional to current duration
  // or actual ring buffer.
  const delaySamples = Math.min(
    Math.floor(sampleRate * delaySec),
    Math.floor(signal.length * 0.5) // proportional tap if signal length is shorter
  );

  const n = signal.length;
  const output = new Float32Array(n);

  if (delaySamples <= 0) {
    output.set(signal);
    return output;
  }

  const buf1 = new Float32Array(delaySamples);
  const buf2 = new Float32Array(delaySamples);
  let ptr1 = 0;
  let ptr2 = 0;

  for (let i = 0; i < n; i++) {
    const ret1 = buf1[ptr1];
    const ret2 = buf2[ptr2];

    output[i] = signal[i] + ret1 * decay1 + ret2 * decay2;

    buf1[ptr1] = signal[i] + ret1 * feedback;
    buf2[ptr2] = ret1 + ret2 * feedback;

    ptr1 = (ptr1 + 1) % delaySamples;
    ptr2 = (ptr2 + 1) % delaySamples;
  }

  return output;
}

/**
 * 50/50 Optical Beam Splitter calculation
 * Matrix: 1/sqrt(2) * [[1, i], [i, 1]]
 */
export function process5050BeamSplitter(
  b1Real: number, b1Imag: number,
  b2Real: number, b2Imag: number
): { out1Real: number; out1Imag: number; out2Real: number; out2Imag: number } {
  const invSqrt2 = 1.0 / Math.SQRT2;

  // out1 = invSqrt2 * (b1 + i*b2)
  // (b1Real + i*b1Imag) + i*(b2Real + i*b2Imag) = (b1Real - b2Imag) + i*(b1Imag + b2Real)
  const out1Real = invSqrt2 * (b1Real - b2Imag);
  const out1Imag = invSqrt2 * (b1Imag + b2Real);

  // out2 = invSqrt2 * (i*b1 + b2)
  // i*(b1Real + i*b1Imag) + (b2Real + i*b2Imag) = (-b1Imag + b2Real) + i*(b1Real + b2Imag)
  const out2Real = invSqrt2 * (-b1Imag + b2Real);
  const out2Imag = invSqrt2 * (b1Real + b2Imag);

  return { out1Real, out1Imag, out2Real, out2Imag };
}

/**
 * Mach-Zehnder Interferometer (MZI) Modulation Process
 */
export function processMziPhotonicSignal(
  signal: Float32Array,
  params: PhotonicParams
): {
  iqReal: Float32Array;
  iqImag: Float32Array;
  iqMag: Float32Array;
  iqPhase: Float32Array;
  mziOut1Intensity: number;
  mziOut2Intensity: number;
} {
  const n = signal.length;
  const iqReal = new Float32Array(n);
  const iqImag = new Float32Array(n);
  const iqMag = new Float32Array(n);
  const iqPhase = new Float32Array(n);

  const phiInt = params.mziInternalPhase;
  const phiExt = params.mziExternalPhase;
  const cosInt = Math.cos(phiInt);
  const sinInt = Math.sin(phiInt);
  const cosExt = Math.cos(phiExt);
  const sinExt = Math.sin(phiExt);

  let totalIntensity1 = 0;
  let totalIntensity2 = 0;

  for (let i = 0; i < n; i++) {
    const val = signal[i];
    // Input Beam 1: Amplitude = abs(val), phase = 0 or PI depending on sign
    const b1Real = val;
    const b1Imag = 0;

    // Reference Beam 2: Fixed amplitude 0.5, phase PI/2
    const b2Real = 0;
    const b2Imag = 0.5;

    // First 50/50 Beam Splitter
    const bs1 = process5050BeamSplitter(b1Real, b1Imag, b2Real, b2Imag);

    // Internal Phase Shift on Arm 1: exp(i * phiInt) = cosInt + i*sinInt
    const arm1Real = bs1.out1Real * cosInt - bs1.out1Imag * sinInt;
    const arm1Imag = bs1.out1Real * sinInt + bs1.out1Imag * cosInt;
    const arm2Real = bs1.out2Real;
    const arm2Imag = bs1.out2Imag;

    // Second 50/50 Beam Splitter
    const bs2 = process5050BeamSplitter(arm1Real, arm1Imag, arm2Real, arm2Imag);

    // External Phase Shift on Output 1: exp(i * phiExt)
    const out1Real = bs2.out1Real * cosExt - bs2.out1Imag * sinExt;
    const out1Imag = bs2.out1Real * sinExt + bs2.out1Imag * cosExt;

    // Phase noise simulation if requested
    let finalReal = out1Real;
    let finalImag = out1Imag;
    if (params.phaseNoiseRad > 0) {
      const pNoise = (Math.random() - 0.5) * params.phaseNoiseRad;
      const cN = Math.cos(pNoise);
      const sN = Math.sin(pNoise);
      finalReal = out1Real * cN - out1Imag * sN;
      finalImag = out1Real * sN + out1Imag * cN;
    }

    iqReal[i] = finalReal;
    iqImag[i] = finalImag;

    const mag = Math.sqrt(finalReal * finalReal + finalImag * finalImag);
    const phase = Math.atan2(finalImag, finalReal);

    iqMag[i] = mag;
    iqPhase[i] = phase;

    totalIntensity1 += finalReal * finalReal + finalImag * finalImag;
    totalIntensity2 += bs2.out2Real * bs2.out2Real + bs2.out2Imag * bs2.out2Imag;
  }

  return {
    iqReal,
    iqImag,
    iqMag,
    iqPhase,
    mziOut1Intensity: totalIntensity1 / n,
    mziOut2Intensity: totalIntensity2 / n,
  };
}

/**
 * 40x40 Palindromic Heatmap Matrix Generator
 */
export function generate40x40Matrix(
  iqReal: Float32Array,
  iqImag: Float32Array
): number[][] {
  const matrix: number[][] = Array.from({ length: 40 }, () => new Array(40).fill(0));
  const len = iqReal.length;
  if (len === 0) return matrix;

  const step = Math.max(1, Math.floor(len / 1600));

  for (let r = 0; r < 40; r++) {
    for (let c = 0; c < 40; c++) {
      const idx = (r * 40 + c) * step % len;
      const real = iqReal[idx] || 0;
      const imag = iqImag[idx] || 0;
      matrix[r][c] = Math.sqrt(real * real + imag * imag);
    }
  }

  return matrix;
}

/**
 * Optogenetic Synapse 40x40 Intelligence & Quantum Coherence Calculator
 * Evaluates molecular photo-isomerization (trans -> cis), Shannon entropies,
 * cross-modal covariance and Von Neumann quantum coherence.
 */
export function calculateOptogeneticIntelligence(
  matrix40x40: number[][],
  audioBuffer: Float32Array,
  params: PhotonicParams
) {
  const size = 40;
  // 1. Normalized Image / Matrix Grid
  let maxV = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (matrix40x40[r][c] > maxV) maxV = matrix40x40[r][c];
    }
  }
  const normVal = maxV > 0 ? maxV : 1.0;
  const imgGrid: number[][] = Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => (matrix40x40[r][c] || 0) / normVal)
  );

  // 2. Audio to 40x40 spectral/temporal energy projection
  const sndGrid: number[][] = Array.from({ length: size }, () => new Array(size).fill(0));
  const audioLen = audioBuffer.length;
  const audioStep = Math.max(1, Math.floor(audioLen / 1600));
  let maxSnd = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const idx = (r * size + c) * audioStep % audioLen;
      const val = Math.abs(audioBuffer[idx] || 0);
      sndGrid[r][c] = val;
      if (val > maxSnd) maxSnd = val;
    }
  }
  const sndNorm = maxSnd > 0 ? maxSnd : 1.0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      sndGrid[r][c] /= sndNorm;
    }
  }

  // 3. Base 42 & Axiom 14 Mathematical Framework
  // Base 42: 42.0, Axiom 14: 14.0 (14 + 14 + 14 = 42)
  // Pi in Base 42: 3 + (14 / 42) = 3 + 1/3 = 3.333333...
  const BASE_42 = 42.0;
  const AXIOM_14 = 14.0;
  const PI_AXIOM_BASE42 = 3.0 + (AXIOM_14 / BASE_42);

  // Somatic Gravitational Spheres:
  // Center (0, 0, 7), Satellite (7, -7, 14), Border (-14, 14, 21)
  const spheres = [
    { x: 0.0, y: 0.0, z: AXIOM_14 / 2.0, mass: 1.0 * (AXIOM_14 / BASE_42), radius: AXIOM_14 },
    { x: AXIOM_14 / 2.0, y: -AXIOM_14 / 2.0, z: AXIOM_14, mass: 0.6 * (AXIOM_14 / BASE_42), radius: AXIOM_14 },
    { x: -AXIOM_14, y: AXIOM_14, z: AXIOM_14 * 1.5, mass: 0.8 * (AXIOM_14 / BASE_42), radius: AXIOM_14 }
  ];

  // Compute Somatic Gravitational Field & Base42 Angular Resonances
  const coords = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    coords[i] = -AXIOM_14 + (2 * AXIOM_14 * i) / (size - 1);
  }

  const somaticCoupling: number[][] = Array.from({ length: size }, () => new Array(size).fill(0));
  let sumSomatic = 0;

  for (let r = 0; r < size; r++) {
    const yVal = coords[r];
    for (let c = 0; c < size; c++) {
      const xVal = coords[c];

      // Sum of potential from 3 gravitational spheres
      let fieldPot = 0;
      for (const s of spheres) {
        const dist = Math.sqrt((xVal - s.x) ** 2 + (yVal - s.y) ** 2 + s.z ** 2) + 1e-6;
        const pot = dist <= s.radius
          ? s.mass * (1.5 - 0.5 * (dist / s.radius) ** 2)
          : s.mass * (s.radius / dist);
        fieldPot += pot;
      }
      fieldPot /= spheres.length;

      // Base42 Angular Harmonics on 7 u, 14 u, 21 u
      const angle = Math.atan2(yVal, xVal) + Math.PI;
      const units = ((angle / (2 * Math.PI)) * (2 * BASE_42)) % BASE_42;
      const r30 = Math.exp(-Math.pow(units - (AXIOM_14 / 2.0), 2) / AXIOM_14);
      const r60 = Math.exp(-Math.pow(units - AXIOM_14, 2) / AXIOM_14);
      const r90 = Math.exp(-Math.pow(units - (AXIOM_14 * 1.5), 2) / AXIOM_14);
      const angularHarmonics = (r30 + r60 + r90) / 3.0;

      const sc = fieldPot * angularHarmonics;
      somaticCoupling[r][c] = sc;
      sumSomatic += sc;
    }
  }
  const somaticCouplingMean = sumSomatic / 1600;

  // 4. Photogenetic Isomerization Simulation (trans -> cis) with Axiom 14 & Base 42
  // k_photo = 1.0 + (AXIOM_14 / BASE_42) = 1.3333...
  // Effective photons modulated by Somatic Gravity
  const kPhoto = 1.0 + (AXIOM_14 / BASE_42);
  const phaseNoise = params.phaseNoiseRad || 0.05;
  const isoMatrix: number[][] = Array.from({ length: size }, () => new Array(size).fill(0));
  let sumIso = 0;

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const combined = 0.5 * (imgGrid[r][c] + sndGrid[r][c]);
      const effectivePhotons = combined * (1.0 + (AXIOM_14 / 100.0) * somaticCoupling[r][c]);
      
      // Quantum Phase modulated by Pi in Base 42 (PI_AXIOM_BASE42)
      const basePhase = (r * 0.15 + c * 0.15 + params.mziInternalPhase) % (2 * PI_AXIOM_BASE42) + phaseNoise;
      const phaseFactor = Math.pow(Math.cos(basePhase / PI_AXIOM_BASE42), 2);
      
      const probCis = Math.max(0, Math.min(1, 1 - Math.exp(-kPhoto * effectivePhotons * phaseFactor)));
      isoMatrix[r][c] = probCis;
      sumIso += probCis;
    }
  }
  const isomerizationEfficiency = sumIso / 1600;

  // 5. Shannon Spatial Entropies
  const computeEntropy = (grid: number[][]) => {
    const bins = new Array(32).fill(0);
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const binIdx = Math.min(31, Math.max(0, Math.floor(grid[r][c] * 32)));
        bins[binIdx]++;
      }
    }
    let h = 0;
    for (let i = 0; i < 32; i++) {
      if (bins[i] > 0) {
        const p = bins[i] / 1600;
        h -= p * Math.log2(p);
      }
    }
    return h / 5.0; // normalized to ~[0, 1] (log2(32) = 5)
  };

  const imageEntropy = Math.min(1.0, Math.max(0.0, computeEntropy(imgGrid)));
  const soundEntropy = Math.min(1.0, Math.max(0.0, computeEntropy(sndGrid)));

  // 5. Cross-Modal Covariance & Resonance
  let meanImg = 0;
  let meanSnd = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      meanImg += imgGrid[r][c];
      meanSnd += sndGrid[r][c];
    }
  }
  meanImg /= 1600;
  meanSnd /= 1600;

  let cov = 0;
  let varImg = 0;
  let varSnd = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const dI = imgGrid[r][c] - meanImg;
      const dS = sndGrid[r][c] - meanSnd;
      cov += dI * dS;
      varImg += dI * dI;
      varSnd += dS * dS;
    }
  }
  const stdImg = Math.sqrt(varImg / 1600);
  const stdSnd = Math.sqrt(varSnd / 1600);
  const crossModalResonance = Math.min(1.0, Math.max(0.0, Math.abs(cov / (1600 * (stdImg * stdSnd + 1e-6)))));

  // 6. Quantum Coherence & Von Neumann Entropy Approximation
  // Approximation of reduced density matrix trace & diagonal eigenvalues
  let rowNormSum = 0;
  const rowNorms = new Float32Array(size);
  for (let r = 0; r < size; r++) {
    let rSum = 0;
    for (let c = 0; c < size; c++) {
      rSum += isoMatrix[r][c] * isoMatrix[r][c];
    }
    rowNorms[r] = rSum;
    rowNormSum += rSum;
  }

  let vonNeumannEntropy = 0;
  if (rowNormSum > 1e-9) {
    for (let r = 0; r < size; r++) {
      const p = rowNorms[r] / rowNormSum;
      if (p > 1e-12) {
        vonNeumannEntropy -= p * Math.log2(p);
      }
    }
  }
  const maxEntropy = Math.log2(size); // ~5.3219
  const quantumCoherence = Math.min(1.0, Math.max(0.0, 1.0 - (vonNeumannEntropy / maxEntropy)));

  // 7. Composite Photogenetic Intelligence Score (IQ_phi)
  // Modulated by AXIOM_14: 25% Entropies + 35% Isomerization + 20% Coherence + 20% Resonance
  const rawIq = (
    0.25 * ((imageEntropy + soundEntropy) / 2.0) +
    0.35 * isomerizationEfficiency +
    0.20 * quantumCoherence +
    0.20 * crossModalResonance
  ) * 100.0;

  const photogeneticIq = Math.round(Math.min(100.0, Math.max(0.0, rawIq)) * 100) / 100;

  return {
    photogeneticIq,
    quantumCoherence: Math.round(quantumCoherence * 10000) / 10000,
    isomerizationEfficiency: Math.round(isomerizationEfficiency * 10000) / 10000,
    vonNeumannEntropy: Math.round(vonNeumannEntropy * 10000) / 10000,
    crossModalResonance: Math.round(crossModalResonance * 10000) / 10000,
    imageEntropy: Math.round(imageEntropy * 10000) / 10000,
    soundEntropy: Math.round(soundEntropy * 10000) / 10000,
    isomerizationMatrix: isoMatrix,
    axiom14: AXIOM_14,
    base42: BASE_42,
    piAxiomBase42: Math.round(PI_AXIOM_BASE42 * 1000000) / 1000000,
    somaticCouplingMean: Math.round(somaticCouplingMean * 10000) / 10000,
  };
}

// ============================================================
// F — SISTEMA PERIÓDICO DE 25 SÍMBOLOS
// ============================================================
export const SIMBOLOS_25 = [
  "α", "β", "γ", "δ", "ε",
  "ζ", "η", "θ", "ι", "κ",
  "λ", "μ", "ν", "ξ", "ο",
  "π", "ρ", "σ", "τ", "υ",
  "φ", "χ", "ψ", "ω", "Ϟ"
] as const;

export const BASE_F = 25;
export const SIMBOLO_15 = SIMBOLOS_25[14]; // "ο" (posición 15, índice 14 = 15)
export const VALOR_15 = 15;
// 1 + 15 / (25 - 1) = 1 + 15/24 = 1 + 5/8 = 13/8 = 1.625
export const F_PERIODICO = 13 / 8;
export const F_PERIODICO_CUADRADO = 169 / 64; // 2.640625
export const F_RATIO = 64 / 169; // 0.378698224852071

/**
 * Convierte una fracción exacta a representación en base 25 con detección de período.
 */
export function convertirFraccionBase25(
  numerador: number,
  denominador: number,
  maxDigitos: number = 80
): { entero: number; texto: string; digitos: number[]; periodoInicio: number | null } {
  const entero = Math.floor(numerador / denominador);
  let resto = numerador % denominador;
  const digitos: number[] = [];
  const vistos = new Map<number, number>();
  let periodoInicio: number | null = null;

  for (let i = 0; i < maxDigitos; i++) {
    if (resto === 0) break;
    if (vistos.has(resto)) {
      periodoInicio = vistos.get(resto)!;
      break;
    }
    vistos.set(resto, digitos.length);
    resto *= BASE_F;
    const digito = Math.floor(resto / denominador);
    resto = resto % denominador;
    digitos.push(digito);
  }

  let texto = '';
  for (let i = 0; i < digitos.length; i++) {
    if (i === periodoInicio) {
      texto += '(';
    }
    const d = digitos[i];
    texto += d >= 0 && d < SIMBOLOS_25.length ? SIMBOLOS_25[d] : d.toString();
  }
  if (periodoInicio !== null) {
    texto += ')';
  }

  return { entero, texto, digitos, periodoInicio };
}

/**
 * PARTE 2: Dos Matrices 40x40 Palindrómicas y Síntesis Pseudo-Vocal Masculina / Femenina
 * conectando el parámetro F = 64/169 al sampler.
 */
export function buildVoiceMatrices40x40Experiment(
  sampleRate: number = 44100,
  durationSec: number = 4.0,
  fParam: number = F_RATIO
) {
  const FILAS = 40;
  const COLUMNAS = 40;
  const patron = [1, 2, 3, 4, 3, 2, 1];

  // Matriz masculina: patrón 1,2,3,4,3,2,1 con desplazamiento por fila
  const matrixMasculina: number[][] = Array.from({ length: FILAS }, (_, fila) => {
    const desplazamiento = fila % patron.length;
    const row = new Array(COLUMNAS);
    for (let col = 0; col < COLUMNAS; col++) {
      const idx = (col + desplazamiento) % patron.length;
      row[col] = patron[idx] / 4.0; // normalizado
    }
    return row;
  });

  // Matriz femenina: invertida espacialmente (flip vertical y horizontal)
  const matrixFemenina: number[][] = Array.from({ length: FILAS }, (_, fila) => {
    const invFila = FILAS - 1 - fila;
    const desplazamiento = invFila % patron.length;
    const row = new Array(COLUMNAS);
    for (let col = 0; col < COLUMNAS; col++) {
      const invCol = COLUMNAS - 1 - col;
      const idx = (invCol + desplazamiento) % patron.length;
      row[col] = patron[idx] / 4.0;
    }
    return row;
  });

  // Recorrido boustrophedon (1600 nodos)
  function matrizASecuencia(m: number[][]): Float32Array {
    const seq = new Float32Array(FILAS * COLUMNAS);
    let ptr = 0;
    for (let fila = 0; fila < FILAS; fila++) {
      if (fila % 2 === 0) {
        for (let col = 0; col < COLUMNAS; col++) {
          seq[ptr++] = m[fila][col];
        }
      } else {
        for (let col = COLUMNAS - 1; col >= 0; col--) {
          seq[ptr++] = m[fila][col];
        }
      }
    }
    return seq;
  }

  // Estructura temporal palindrómica A -> B -> C -> D -> C -> B -> A
  function hacerPalindromo(seq: Float32Array): Float32Array {
    const len = seq.length;
    const mitadLen = Math.floor(len / 2);
    const out = new Float32Array(len);
    for (let i = 0; i < mitadLen; i++) {
      out[i] = seq[i];
      out[len - 1 - i] = seq[i];
    }
    return out;
  }

  const seqMasculina = hacerPalindromo(matrizASecuencia(matrixMasculina));
  const seqFemenina = hacerPalindromo(matrizASecuencia(matrixFemenina));

  // Síntesis armónica pseudo-vocal con F como parámetro real
  function generarVoz(
    secuencia: Float32Array,
    duracion: number,
    f0: number,
    brillo: number,
    fParamRatio: number = F_RATIO
  ): Float32Array {
    const totalSamples = Math.floor(duracion * sampleRate);
    const voz = new Float32Array(totalSamples);
    const seqLen = secuencia.length;

    const ataque = Math.floor(0.08 * sampleRate);
    const salida = Math.floor(0.20 * sampleRate);

    let fase = 0;
    const formantes = [
      { freq: 700, amp: 1.0 },
      { freq: 1200, amp: 0.45 },
      { freq: 2500, amp: 0.20 },
    ];
    const numArmonicos = 12;

    for (let i = 0; i < totalSamples; i++) {
      // Interpolación lineal sobre los 1600 nodos
      const pos = (i / (totalSamples - 1)) * (seqLen - 1);
      const idx0 = Math.floor(pos);
      const idx1 = Math.min(seqLen - 1, idx0 + 1);
      const frac = pos - idx0;
      const control = secuencia[idx0] * (1 - frac) + secuencia[idx1] * frac;

      // Envolvente suave
      let env = 1.0;
      if (i < ataque) {
        env = i / ataque;
      } else if (i > totalSamples - salida) {
        env = (totalSamples - i) / salida;
      }

      // F0 modulada por la matriz con acoplamiento del parámetro F
      const freqMod = f0 * (0.92 + 0.16 * control * (1.0 + (fParamRatio - 0.3787)));
      fase += (2 * Math.PI * freqMod) / sampleRate;

      // 12 armónicos
      let sampleVoz = 0;
      for (let n = 1; n <= numArmonicos; n++) {
        const amp = 1.0 / Math.pow(n, 1.0 + brillo);
        sampleVoz += amp * Math.sin(n * fase);
      }

      // Formantes vocales con modulación por F
      const t = i / sampleRate;
      for (const f of formantes) {
        const formateWave = Math.sin(2 * Math.PI * f.freq * t);
        sampleVoz += 0.04 * f.amp * formateWave * control * (fParamRatio / 0.3787);
      }

      // Amplitud gobernada por matriz y envolvente
      sampleVoz *= env * (0.75 + 0.25 * control);
      voz[i] = sampleVoz;
    }

    // Normalización
    let maxVal = 0;
    for (let i = 0; i < totalSamples; i++) {
      const absV = Math.abs(voz[i]);
      if (absV > maxVal) maxVal = absV;
    }
    if (maxVal > 0) {
      for (let i = 0; i < totalSamples; i++) {
        voz[i] /= maxVal;
      }
    }

    return voz;
  }

  const audioMasculino = generarVoz(seqMasculina, durationSec, 125.0, 0.75, fParam);
  const audioFemenino = generarVoz(seqFemenina, durationSec, 220.0, 0.55, fParam);

  return {
    matrixMasculina,
    matrixFemenina,
    seqMasculina,
    seqFemenina,
    audioMasculino,
    audioFemenino,
    f0Masculino: 125.0,
    f0Femenino: 220.0,
    brilloMasculino: 0.75,
    brilloFemenino: 0.55,
    fParamSampler: fParam,
    durationSec,
  };
}

// BASE 10: Suma Decimal y Valor Posicional vs BASE 25: Resta Estructural (b - 1)
// 15 = 1·10¹ + 5·10⁰ -> 15 + 9 = 24 (suma decimal)
// En base 25: 25 - 1 = 24 (factor b - 1 del período) -> 15 / (25 - 1) = 15 / 24 = 5/8
export const SUMANDO_DECIMAL_9 = 9;
export const CIFRAS_15 = [1, 5] as const;
export const NUMERO_15 = 15;
export const SUMA_CIFRAS_15 = 6;
export const SUMA_MAS_9 = 15;
export const RESULTADO_15_MAS_9 = 24;
export const FACTOR_PERIODICO_BASE25 = 24; // 25 - 1

// Phi como relación de complementariedad: φ² = φ + 1
export const PHI = (1 + Math.sqrt(5)) / 2; // 1.618033988749895
export const PHI_CUADRADO = PHI * PHI; // 2.618033988749895
export const COMPLEMENTO_PHI = PHI + 1; // 2.618033988749895

/**
 * Full Pipeline Execution
 */
export function runPhotonicPipeline(params: PhotonicParams): ProcessedSignal {
  const _perfStart = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const { sampleRate, duration, freqA, freqB, waveTypeA, waveTypeB } = params;
  const rawSamples = Math.floor(sampleRate * duration);
  const numSamples = Math.min(131072, Math.max(1024, isNaN(rawSamples) ? 44100 : rawSamples));
  const effectiveDuration = numSamples / (sampleRate || 44100);

  const time = new Float32Array(numSamples);
  for (let i = 0; i < numSamples; i++) {
    time[i] = i / sampleRate;
  }

  // 1. Palindromic 40x40 Buffers
  const bufA = generatePalindromicBuffer(freqA, effectiveDuration, sampleRate, waveTypeA);
  const bufB = generatePalindromicBuffer(freqB, effectiveDuration, sampleRate, waveTypeB);

  // 2. 16x16 Feedback Core & Pyramid Envelope (CORRECCIÓN 3: Acoplamiento Real por Convolución)
  const { coupledSignal, feedbackVector, grid16x16 } = injectFeedbackCore(bufA, bufB, params.coreWeight, 0.35);
  const modulated = applyPyramidEnvelope(coupledSignal, params.pyramidPattern, params.pyramidStages);

  // 3. Dual 20s Echo
  const echoed = processDual20sEcho(
    modulated,
    sampleRate,
    params.echoDelaySec,
    params.echoDecay1,
    params.echoDecay2,
    params.echoFeedback
  );

  // 4. MZI Photonic Processing
  const mziRes = processMziPhotonicSignal(echoed, params);

  // 5. 40x40 Matrix
  const matrix40x40 = generate40x40Matrix(mziRes.iqReal, mziRes.iqImag);

  // 6. Optogenetic Synapse 40x40 Intelligence & Coherence Analysis
  const optogeneticMetrics = calculateOptogeneticIntelligence(matrix40x40, echoed, params);

  // Stats calculation
  let maxMag = 0;
  let sumMag = 0;
  let sumMagSq = 0;

  for (let i = 0; i < numSamples; i++) {
    const m = mziRes.iqMag[i];
    if (m > maxMag) maxMag = m;
    sumMag += m;
    sumMagSq += m * m;
  }

  const rms = Math.sqrt(sumMagSq / numSamples) || 1e-6;
  const paprDb = 20 * Math.log10(maxMag / rms);
  const evmDb = -20 * Math.log10(1 / (params.phaseNoiseRad + 1e-4));

  const convPeriodico = convertirFraccionBase25(13, 8);
  const convCuadrado = convertirFraccionBase25(169, 64);
  const base25PeriodicoStr = `${convPeriodico.entero === 0 ? SIMBOLOS_25[0] : convPeriodico.entero},${convPeriodico.texto}`;
  const base25CuadradoStr = `${convCuadrado.entero === 0 ? SIMBOLOS_25[0] : convCuadrado.entero},${convCuadrado.texto}`;
  const voiceMatrices40x40 = buildVoiceMatrices40x40Experiment(params.sampleRate || 44100, 4.0, F_RATIO);

  const periodicSystem25 = {
    symbols25: SIMBOLOS_25,
    baseF: BASE_F,
    symbol15: SIMBOLO_15,
    valor15: VALOR_15,
    fPeriodicoFrac: '13/8',
    fPeriodico: F_PERIODICO,
    fPeriodicoCuadradoFrac: '169/64',
    fPeriodicoCuadrado: F_PERIODICO_CUADRADO,
    fRatioFrac: '64/169',
    fRatio: F_RATIO,
    sumandoDecimal9: SUMANDO_DECIMAL_9,
    sumaCifras15: SUMA_CIFRAS_15,
    sumaMas9: SUMA_MAS_9,
    factorPeriodicoBase25: FACTOR_PERIODICO_BASE25,
    periodoBase25Frac: '15/24 = 5/8',
    mismoResultadoEntero: RESULTADO_15_MAS_9 === FACTOR_PERIODICO_BASE25,
    mismaOperacion: false,
    base25PeriodicoStr,
    base25CuadradoStr,
    inversaCuadrado: F_RATIO,
    inversaCuadradoFrac: '64/169',
    phi: PHI,
    phiCuadrado: PHI_CUADRADO,
    complementoPhi: COMPLEMENTO_PHI,
    phiIdentityHolds: Math.abs(PHI_CUADRADO - COMPLEMENTO_PHI) < 1e-12,
    voiceMatrices40x40,
  };

  const minimalTechnoSdr = buildMinimalTechnoSdrExperiment(params.sampleRate || 44100);
  const demoGeometrica = buildDemoGeometricaExperiment();
  const centros26Coupling = buildCentros26CouplingExperiment();
  const modelo26Funcional = buildModelo26FuncionalExperiment();

  const _perfEnd = typeof performance !== 'undefined' ? performance.now() : Date.now();
  engineTelemetry.recordPipelineExecution(
    _perfEnd - _perfStart,
    numSamples,
    sampleRate || 44100,
    'pipeline'
  );

  return {
    time,
    bufA,
    bufB,
    feedback: feedbackVector,
    modulated,
    echoed,
    iqReal: mziRes.iqReal,
    iqImag: mziRes.iqImag,
    iqMagnitude: mziRes.iqMag,
    iqPhase: mziRes.iqPhase,
    matrix40x40,
    core16x16: grid16x16,
    mziOut1Intensity: mziRes.mziOut1Intensity,
    mziOut2Intensity: mziRes.mziOut2Intensity,
    maxMagnitude: maxMag,
    evmDb: Math.min(-10, evmDb),
    paprDb: Math.max(0, paprDb),
    optogeneticMetrics,
    periodicSystem25,
    minimalTechnoSdr,
    demoGeometrica,
    centros26Coupling,
    modelo26Funcional,
  };
}

/**
 * Experimento Minimal Techno + SDR
 * --------------------------------
 * Estructura:
 * - 4 bloques de 64 unidades temporales.
 * - Cada bloque = 4 grupos de 16 (4/4).
 * - Cada unidad temporal utiliza una ventana de 40 muestras.
 * - Dos recorridos simultáneos de 40x40.
 * - Patrón palindrómico base: 1,2,3,4,3,2,1.
 * - Cada señal se hace palindrómica en el eje temporal.
 */
export function buildMinimalTechnoSdrExperiment(sampleRate: number = 44100) {
  const NUM_BLOCKS = 4;
  const BLOCK_SIZE = 64;
  const GROUP_SIZE = 16;
  const WINDOW_40 = 40;
  const GRID = 40;
  const PALINDROME = [1, 2, 3, 4, 3, 2, 1];
  const CARRIER_FREQ = 528.0;

  function make40SamplePulse(value: number, phase: number = 0.0): Float32Array {
    const pulse = new Float32Array(WINDOW_40);
    for (let n = 0; n < WINDOW_40; n++) {
      const t = n / sampleRate;
      const carrier = Math.sin(2 * Math.PI * CARRIER_FREQ * t + phase);
      // Hanning window over 40 samples
      const envelope = 0.5 * (1 - Math.cos((2 * Math.PI * n) / (WINDOW_40 - 1)));
      pulse[n] = value * carrier * envelope;
    }
    return pulse;
  }

  function makePalindromic40(sig: Float32Array): Float32Array {
    const len = sig.length;
    const out = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      out[i] = 0.5 * (sig[i] + sig[len - 1 - i]);
    }
    return out;
  }

  function build64Block(phase: number = 0.0, offset: number = 0): Float32Array {
    const block = new Float32Array(BLOCK_SIZE * WINDOW_40);
    for (let i = 0; i < BLOCK_SIZE; i++) {
      const beat = i % 4;
      const p = (((i + offset) % PALINDROME.length) + PALINDROME.length) % PALINDROME.length;
      let level = PALINDROME[p];

      // Acento 4/4: el primer beat queda identificado
      if (beat === 0) {
        level *= 1.0;
      } else {
        level *= 0.75;
      }

      let pulse = make40SamplePulse(level / 4.0, phase);
      pulse = makePalindromic40(pulse);
      block.set(pulse, i * WINDOW_40);
    }
    return block;
  }

  function buildTwo40x40Samples(): { sampleA: number[][]; sampleB: number[][] } {
    const sampleA: number[][] = [];
    const sampleB: number[][] = [];
    for (let r = 0; r < GRID; r++) {
      sampleA.push(new Array(GRID).fill(0));
      sampleB.push(new Array(GRID).fill(0));
    }

    let seed = 528;
    const rng = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return (seed / 4294967296) * 2 - 1;
    };

    const rawA: number[][] = Array.from({ length: GRID }, () =>
      Array.from({ length: GRID }, rng)
    );
    const rawB: number[][] = Array.from({ length: GRID }, () =>
      Array.from({ length: GRID }, rng)
    );

    for (let r = 0; r < GRID; r++) {
      for (let c = 0; c < GRID; c++) {
        sampleA[r][c] =
          (rawA[r][c] +
            rawA[r][GRID - 1 - c] +
            rawA[GRID - 1 - r][c] +
            rawA[GRID - 1 - r][GRID - 1 - c]) /
          4.0;

        sampleB[r][c] =
          (rawB[r][c] +
            rawB[r][GRID - 1 - c] +
            rawB[GRID - 1 - r][c] +
            rawB[GRID - 1 - r][GRID - 1 - c]) /
          4.0;
      }
    }

    return { sampleA, sampleB };
  }

  const { sampleA, sampleB } = buildTwo40x40Samples();

  const totalSamples = NUM_BLOCKS * BLOCK_SIZE * WINDOW_40;
  const rawSignalA = new Float32Array(totalSamples);
  const rawSignalB = new Float32Array(totalSamples);

  for (let block = 0; block < NUM_BLOCKS; block++) {
    let a = build64Block(0.0, block);
    let b = build64Block(Math.PI / 2, -block);

    a = makePalindromic40(a);
    b = makePalindromic40(b);

    rawSignalA.set(a, block * BLOCK_SIZE * WINDOW_40);
    rawSignalB.set(b, block * BLOCK_SIZE * WINDOW_40);
  }

  // Force strict temporal symmetry across the entire signal
  const signalA = makePalindromic40(rawSignalA);
  const signalB = makePalindromic40(rawSignalB);

  let isPalindromicA = true;
  let isPalindromicB = true;
  for (let i = 0; i < totalSamples; i++) {
    if (Math.abs(signalA[i] - signalA[totalSamples - 1 - i]) > 1e-4) {
      isPalindromicA = false;
    }
    if (Math.abs(signalB[i] - signalB[totalSamples - 1 - i]) > 1e-4) {
      isPalindromicB = false;
    }
  }

  return {
    numBlocks: NUM_BLOCKS,
    blockSize: BLOCK_SIZE,
    groupSize: GROUP_SIZE,
    window40: WINDOW_40,
    palindrome: PALINDROME,
    carrierFreqHz: CARRIER_FREQ,
    totalSamplesPerSignal: totalSamples,
    isPalindromicA,
    isPalindromicB,
    signalA,
    signalB,
    sample40x40A: sampleA,
    sample40x40B: sampleB,
  };
}

// ============================================================
// DEFORMACIÓN TEMPORAL DEL MODELO (351 Hz -> 702 Hz)
// Interpretación matemática dentro de la simulación:
// 351 Hz = tiempo de referencia (factor = 1.0 -> tiempo 2.0 s)
// 702 Hz = frecuencia doble (factor = 0.5 -> tiempo 1.0 s)
// IMPORTANTE:
// Esto es una transformación temporal MATEMÁTICA dentro de la
// simulación. No representa una deformación demostrada del tiempo físico.
// ============================================================
export const FRECUENCIA_TEMPORAL_INICIAL = 351.0;
export const FRECUENCIA_TEMPORAL_FINAL = 702.0;
export const TIEMPO_REFERENCIA_TEMPORAL = 2.0;

export function factorTemporal(frecuencia: number): number {
  const fClamped = Math.max(FRECUENCIA_TEMPORAL_INICIAL, Math.min(FRECUENCIA_TEMPORAL_FINAL, frecuencia));
  return FRECUENCIA_TEMPORAL_INICIAL / fClamped;
}

export function tiempoSimulado(frecuencia: number, tiempoReferencia: number = TIEMPO_REFERENCIA_TEMPORAL): number {
  const factor = factorTemporal(frecuencia);
  return tiempoReferencia * factor;
}

export function frecuenciaDesdeTiempo(tiempo: number, tiempoReferencia: number = TIEMPO_REFERENCIA_TEMPORAL): number {
  if (tiempo <= 0) {
    throw new Error("El tiempo debe ser mayor que cero.");
  }
  return (FRECUENCIA_TEMPORAL_INICIAL * tiempoReferencia) / tiempo;
}

export function tiempoDelFrame(frame: number, frecuencia: number, framesPorCiclo: number = 16): number {
  const periodo = 1.0 / frecuencia;
  return frame * periodo;
}

export function indice4x4Temporal(tiempo: number, frecuencia: number): { indice: number; fila: number; columna: number } {
  const periodo = 1.0 / frecuencia;
  const indice = Math.floor(tiempo / periodo) % 16;
  return {
    indice,
    fila: Math.floor(indice / 4),
    columna: indice % 4,
  };
}

/**
 * DEMO GEOMÉTRICA:
 * 4 × 4 -> giro completo de 360° -> 16 × 16 -> 4 × 64
 * Dos puntos de apoyo representan el movimiento de los pies.
 * Recorrido boustrophedon y simetría palindrómica ida -> vuelta.
 */
export function buildDemoGeometricaExperiment() {
  const GRID = 4;
  const SEPARACION_PIES = 0.34;
  const FRAMES = 240;

  // Centro de cada uno de los 16 cuadrados (x = col - 1.5, y = fila - 1.5)
  const centros: [number, number][] = [];
  for (let fila = 0; fila < GRID; fila++) {
    for (let columna = 0; columna < GRID; columna++) {
      const x = columna - 1.5;
      const y = fila - 1.5;
      centros.push([x, y]);
    }
  }

  // Recorrido 4x4 alternando el sentido de cada fila (boustrophedon)
  const recorrido4x4: number[] = [];
  for (let fila = 0; fila < 4; fila++) {
    const inicio = fila * 4;
    const filaIndices = [inicio, inicio + 1, inicio + 2, inicio + 3];
    if (fila % 2 === 1) {
      filaIndices.reverse();
    }
    recorrido4x4.push(...filaIndices);
  }

  // Recorrido palindrómico: ida -> vuelta (recorrido_4x4 + recorrido_4x4[-2::-1])
  const vuelta = recorrido4x4.slice(0, -1).reverse();
  const recorridoPalindromo = [...recorrido4x4, ...vuelta];

  // Matriz 4x4
  const matriz4x4: number[][] = Array.from({ length: 4 }, (_, r) =>
    Array.from({ length: 4 }, (_, c) => r * 4 + c)
  );

  // Matriz 16x16: cada posición de 4x4 genera una fila del 16x16 (256 elementos)
  const matriz16x16: number[][] = Array.from({ length: 16 }, (_, r) =>
    Array.from({ length: 16 }, (_, c) => r * 16 + c)
  );

  // 4 Bloques de 64 (4 x 64 = 256)
  const matriz4x64: number[][] = Array.from({ length: 4 }, (_, r) =>
    Array.from({ length: 64 }, (_, c) => r * 64 + c)
  );

  // Palíndromo de 64 (0..63 seguido de 62..0)
  const ida64 = Array.from({ length: 64 }, (_, i) => i);
  const vuelta64 = Array.from({ length: 63 }, (_, i) => 62 - i);
  const palindromo64 = [...ida64, ...vuelta64];

  // Dos trayectorias: Hombre / Mujer (diferenciadas únicamente en fase inicial de 180° = π)
  function rotarVector(vec: [number, number], angulo: number): [number, number] {
    const cos = Math.cos(angulo);
    const sin = Math.sin(angulo);
    return [cos * vec[0] - sin * vec[1], sin * vec[0] + cos * vec[1]];
  }

  const trayectoriaHombre: [number, number][] = [];
  const trayectoriaMujer: [number, number][] = [];

  for (let i = 0; i < 16; i++) {
    const pt = centros[recorrido4x4[i]];
    trayectoriaHombre.push([pt[0], pt[1]]);
    trayectoriaMujer.push(rotarVector(pt, Math.PI));
  }

  return {
    gridSize: GRID,
    totalCentros: centros.length,
    centros,
    recorrido4x4,
    recorridoPalindromo,
    matriz4x4,
    matriz16x16,
    matriz4x64,
    palindromo64,
    trayectoriaHombre,
    trayectoriaMujer,
    separacionPies: SEPARACION_PIES,
    framesTotal: FRAMES,
    deformacionTemporal: {
      frecuenciaInicial: FRECUENCIA_TEMPORAL_INICIAL,
      frecuenciaFinal: FRECUENCIA_TEMPORAL_FINAL,
      tiempoReferencia: TIEMPO_REFERENCIA_TEMPORAL,
    },
  };
}

/**
 * 26 CENTROS DE GRAVEDAD:
 * 13 + 13 -> Acoplamiento progresivo
 * Bucle 16x16 -> 4x64
 * Cinco Sólidos Platónicos anidados
 * Frecuencia 528 Hz
 * Factor angular -1/12
 */
export function buildCentros26CouplingExperiment() {
  const N_CENTROS = 26;
  const CENTROS_POR_CUERPO = 13;
  const FACTOR_ANGULAR = -1.0 / 12.0;
  const FRECUENCIA = 528.0;
  const CUATRO_64 = 256;

  // Generar 13 centros de un cuerpo base
  // 1 centro, 4 en plano z=0 (r=1.0), 8 distribuidos alrededor (r=1.65, z=+/-0.65)
  const base13: [number, number, number][] = [];
  base13.push([0.0, 0.0, 0.0]);

  const r1 = 1.0;
  for (let i = 0; i < 4; i++) {
    const ang = (2 * Math.PI * i) / 4;
    base13.push([r1 * Math.cos(ang), r1 * Math.sin(ang), 0.0]);
  }

  const r2 = 1.65;
  for (let i = 0; i < 8; i++) {
    const theta = (2 * Math.PI * i) / 8;
    const z = i % 2 === 0 ? 0.65 : -0.65;
    base13.push([r2 * Math.cos(theta), r2 * Math.sin(theta), z]);
  }

  const solidosPlatonicos = [
    { nombre: 'Tetraedro', verticesCount: 4, carasCount: 4 },
    { nombre: 'Cubo (Hexaedro)', verticesCount: 8, carasCount: 6 },
    { nombre: 'Octaedro', verticesCount: 6, carasCount: 8 },
    { nombre: 'Icosaedro', verticesCount: 12, carasCount: 20 },
    { nombre: 'Dodecaedro', verticesCount: 20, carasCount: 12 },
  ];

  return {
    totalCentros: N_CENTROS,
    centrosPorCuerpo: CENTROS_POR_CUERPO,
    factorAngular: FACTOR_ANGULAR,
    frecuenciaHz: FRECUENCIA,
    cuatro64: CUATRO_64,
    base13,
    solidosPlatonicos,
  };
}

/**
 * MODELO DE 26 CENTROS DE GRAVEDAD FUNCIONALES:
 * 10 Hombre + 10 Mujer + 5 Pecho (Tetraedro Espacial) + 1 Percepción Exterior = 26
 * Dantiens: Hombre en [-2.0, 0.0, -0.5], Mujer en [2.0, 0.0, -0.5]
 * Pecho: 4 vértices tetraedro + 1 centro en [0.0, 0.0, 1.5]
 * Exterior: [0, 0, 0] con radio 4.8 modulado por 528 Hz
 * Ciclo 4x4 (16 estados) y factor angular -1/12
 */
export function buildModelo26FuncionalExperiment() {
  const N_HOMBRE = 10;
  const N_MUJER = 10;
  const N_PECHO = 5;
  const N_EXTERIOR = 1;
  const TOTAL = 26;

  const FRECUENCIA = 528.0;
  const FACTOR = -1.0 / 12.0;

  const RADIO_CUERPO = 3.0;
  const RADIO_PECHO = 1.8;
  const RADIO_DANTIEN = 0.55;
  const RADIO_EXTERIOR = 4.8;

  const DANTIEN_HOMBRE: [number, number, number] = [-2.0, 0.0, -0.5];
  const DANTIEN_MUJER: [number, number, number] = [2.0, 0.0, -0.5];

  const generarCentrosCuerpo = (dantien: [number, number, number], sentido: number): [number, number, number][] => {
    const centros: [number, number, number][] = [];
    for (let i = 0; i < 10; i++) {
      const angulo = sentido * 2.0 * Math.PI * (i / 10.0);
      const nivel = ((i % 3) - 1) * 0.65;
      const radio = 1.0 + 0.1 * i;
      const x = dantien[0] + radio * Math.cos(angulo);
      const y = dantien[1] + radio * Math.sin(angulo);
      const z = dantien[2] + nivel;
      centros.push([x, y, z]);
    }
    return centros;
  };

  const centrosHombreBase = generarCentrosCuerpo(DANTIEN_HOMBRE, +1);
  const centrosMujerBase = generarCentrosCuerpo(DANTIEN_MUJER, -1);

  // Pecho: 4 vértices del tetraedro + 1 centro
  const centroPecho: [number, number, number] = [0.0, 0.0, 1.5];
  const a = RADIO_PECHO / Math.sqrt(3);
  const pechoTetraedroBase: [number, number, number][] = [
    [centroPecho[0] + a, centroPecho[1] + a, centroPecho[2] + a],
    [centroPecho[0] + a, centroPecho[1] - a, centroPecho[2] - a],
    [centroPecho[0] - a, centroPecho[1] + a, centroPecho[2] - a],
    [centroPecho[0] - a, centroPecho[1] - a, centroPecho[2] + a],
    [centroPecho[0], centroPecho[1], centroPecho[2]], // Quinto centro (núcleo)
  ];

  const centroExterior: [number, number, number] = [0.0, 0.0, 0.0];

  return {
    totalCentros: TOTAL,
    nHombre: N_HOMBRE,
    nMujer: N_MUJER,
    nPecho: N_PECHO,
    nExterior: N_EXTERIOR,
    dantienHombre: DANTIEN_HOMBRE,
    dantienMujer: DANTIEN_MUJER,
    centroPecho,
    centroExterior,
    radioExterior: RADIO_EXTERIOR,
    radioPecho: RADIO_PECHO,
    radioDantien: RADIO_DANTIEN,
    frecuenciaHz: FRECUENCIA,
    factorAngular: FACTOR,
    centrosHombreBase,
    centrosMujerBase,
    pechoTetraedroBase,
    deformacionTemporal: {
      frecuenciaInicial: FRECUENCIA_TEMPORAL_INICIAL,
      frecuenciaFinal: FRECUENCIA_TEMPORAL_FINAL,
      tiempoReferencia: TIEMPO_REFERENCIA_TEMPORAL,
      frecuenciaActual: FRECUENCIA_TEMPORAL_INICIAL,
      factorTemporal: 1.0,
      tiempoSimulado: TIEMPO_REFERENCIA_TEMPORAL,
    },
  };
}

/**
 * Export to IQ Binary File (.iq)
 * Float32 = complex64 (interleaved float32 I, float32 Q)
 * Int16 = interleaved int16 I, int16 Q (-32768 to 32767)
 * Int8_hackrf = signed 8-bit interleaved I, Q (-128 to 127) para HackRF One / hackrf_transfer
 */
export function exportToIqBinary(
  iqReal: Float32Array,
  iqImag: Float32Array,
  format: 'float32' | 'int16' | 'int8_hackrf' = 'float32'
): ArrayBuffer {
  const numSamples = iqReal.length;

  if (format === 'float32') {
    const buffer = new ArrayBuffer(numSamples * 2 * 4);
    const view = new Float32Array(buffer);
    for (let i = 0; i < numSamples; i++) {
      view[i * 2] = iqReal[i];
      view[i * 2 + 1] = iqImag[i];
    }
    return buffer;
  } else if (format === 'int8_hackrf') {
    // Formato nativo directo de hackrf_transfer (signed 8-bit I/Q interleaved)
    let maxVal = 0;
    for (let i = 0; i < numSamples; i++) {
      const aI = Math.abs(iqReal[i]);
      const aQ = Math.abs(iqImag[i]);
      if (aI > maxVal) maxVal = aI;
      if (aQ > maxVal) maxVal = aQ;
    }
    const norm = maxVal > 0 ? maxVal : 1.0;
    const buffer = new ArrayBuffer(numSamples * 2);
    const view = new Int8Array(buffer);
    for (let i = 0; i < numSamples; i++) {
      const iNorm = Math.max(-1, Math.min(1, iqReal[i] / norm));
      const qNorm = Math.max(-1, Math.min(1, iqImag[i] / norm));
      view[i * 2] = Math.round(iNorm * 127);
      view[i * 2 + 1] = Math.round(qNorm * 127);
    }
    return buffer;
  } else {
    // int16
    let maxVal = 0;
    for (let i = 0; i < numSamples; i++) {
      const aI = Math.abs(iqReal[i]);
      const aQ = Math.abs(iqImag[i]);
      if (aI > maxVal) maxVal = aI;
      if (aQ > maxVal) maxVal = aQ;
    }
    const norm = maxVal > 0 ? maxVal : 1.0;

    const buffer = new ArrayBuffer(numSamples * 2 * 2);
    const view = new Int16Array(buffer);
    for (let i = 0; i < numSamples; i++) {
      const iNorm = Math.max(-1, Math.min(1, iqReal[i] / norm));
      const qNorm = Math.max(-1, Math.min(1, iqImag[i] / norm));
      view[i * 2] = Math.round(iNorm * 32767);
      view[i * 2 + 1] = Math.round(qNorm * 32767);
    }
    return buffer;
  }
}

/**
 * Export to Standard PCM WAV Audio File
 */
export function exportToWav(
  signal: Float32Array,
  sampleRate: number = 44100
): ArrayBuffer {
  const numSamples = signal.length;
  const dataSize = numSamples * 2; // 16-bit PCM mono
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  // Write WAV header
  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true); // Subchunk1Size
  view.setUint16(20, 1, true);  // AudioFormat (1 = PCM)
  view.setUint16(22, 1, true);  // NumChannels (1 = Mono)
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // ByteRate
  view.setUint16(32, 2, true);  // BlockAlign
  view.setUint16(34, 16, true); // BitsPerSample
  writeString(36, 'data');
  view.setUint32(40, dataSize, true);

  // Write sample data normalized
  let maxVal = 0;
  for (let i = 0; i < numSamples; i++) {
    const a = Math.abs(signal[i]);
    if (a > maxVal) maxVal = a;
  }
  const norm = maxVal > 0 ? maxVal : 1.0;

  for (let i = 0; i < numSamples; i++) {
    const s = Math.max(-1, Math.min(1, signal[i] / norm));
    view.setInt16(44 + i * 2, Math.round(s * 32767), true);
  }

  return buffer;
}

// ============================================================
// MÓDULO RGB 31 + ARTICULACIÓN 7x5 + RITMO 4x4 (528 Hz)
// 4 bombillas × 7 W = 28 W + 3 canales RGB = 31 unidades
// 7 consonantes × 5 vocales = 35 combinaciones (Palíndromo 35: 69 pasos)
// Reloj 528 Hz, estructura 4x4 (16 estados), compás 4/4
// ============================================================

export const FRECUENCIA_528_HZ = 528.0;
export const BOMBILLAS_TOTAL = 4;
export const VATIOS_POR_BOMBILLA = 7;
export const BASE_VATIOS_28 = BOMBILLAS_TOTAL * VATIOS_POR_BOMBILLA; // 28
export const RGB_CANALES_COUNT = 3;
export const ALFABETO_31_COUNT = BASE_VATIOS_28 + RGB_CANALES_COUNT; // 31
export const GRID_4X4_COUNT = 16;
export const PULSOS_POR_COMPAS_4 = 4;

export const ALFABETO_31_SIMBOLOS: string[] = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G',
  'H', 'I', 'J', 'K', 'L', 'M', 'N',
  'Ñ', 'O', 'P', 'Q', 'R', 'S', 'T',
  'U', 'V', 'W', 'X', 'Y', 'Z',
  '_', '.', ',', '·',
];

export interface Simbolo31Info {
  simbolo: string;
  indice: number;
  tipo: 'W' | 'RGB';
  bombilla?: number;
  vatios?: number;
  canal?: 'R' | 'G' | 'B';
  valor?: number;
}

export function construirMapaRgb31(): Record<string, Simbolo31Info> {
  const mapa: Record<string, Simbolo31Info> = {};
  let indice = 0;

  // 4 bombillas × 7 W = 28 posiciones
  for (let bombilla = 1; bombilla <= BOMBILLAS_TOTAL; bombilla++) {
    for (let nivel = 1; nivel <= VATIOS_POR_BOMBILLA; nivel++) {
      const simbolo = ALFABETO_31_SIMBOLOS[indice];
      mapa[simbolo] = {
        simbolo,
        indice,
        tipo: 'W',
        bombilla,
        vatios: nivel,
      };
      indice++;
    }
  }

  // 3 canales RGB
  const canalesRgb: ('R' | 'G' | 'B')[] = ['R', 'G', 'B'];
  for (const canal of canalesRgb) {
    const simbolo = ALFABETO_31_SIMBOLOS[indice];
    mapa[simbolo] = {
      simbolo,
      indice,
      tipo: 'RGB',
      canal,
      valor: 1,
    };
    indice++;
  }

  return mapa;
}

export const MAPA_RGB_31 = construirMapaRgb31();

export const CONSONANTES_7 = ['B', 'C', 'D', 'F', 'G', 'M', 'N'] as const;
export const VOCALES_5 = ['A', 'E', 'I', 'O', 'U'] as const;
export const COMBINACIONES_35_TOTAL = CONSONANTES_7.length * VOCALES_5.length; // 35

export function construirMatrizArticulacion35(): string[][] {
  const matriz: string[][] = [];
  for (const consonante of CONSONANTES_7) {
    const fila: string[] = [];
    for (const vocal of VOCALES_5) {
      fila.push(consonante + vocal);
    }
    matriz.push(fila);
  }
  return matriz;
}

export const MATRIZ_ARTICULACION_35 = construirMatrizArticulacion35();

export function generarPalindromo35(): string[] {
  const secuencia = MATRIZ_ARTICULACION_35.flat();
  // vuelta: secuencia[-2::-1]
  const vuelta = secuencia.slice(0, -1).reverse();
  return [...secuencia, ...vuelta]; // 35 + 34 = 69 estados
}

export const PALINDROMO_35_SECUENCIA = generarPalindromo35();

export interface Silaba35Info {
  silaba: string;
  fila: number;
  columna: number;
  indice35: number;
  consonante: string;
  vocal: string;
}

export function codificarSilaba35(silaba: string): Silaba35Info {
  const s = silaba.toUpperCase();
  if (s.length !== 2) {
    throw new Error('Una sílaba debe tener una consonante y una vocal.');
  }
  const c = s[0];
  const v = s[1];
  const fila = CONSONANTES_7.indexOf(c as typeof CONSONANTES_7[number]);
  const col = VOCALES_5.indexOf(v as typeof VOCALES_5[number]);

  if (fila === -1) throw new Error(`Consonante no válida: ${c}`);
  if (col === -1) throw new Error(`Vocal no válida: ${v}`);

  return {
    silaba: s,
    fila,
    columna: col,
    indice35: fila * VOCALES_5.length + col,
    consonante: c,
    vocal: v,
  };
}

export function estado4x4Rgb(frame: number): { fila: number; columna: number; indice: number } {
  const indice = Math.floor(frame) % GRID_4X4_COUNT;
  return {
    indice,
    fila: Math.floor(indice / 4),
    columna: indice % 4,
  };
}

export function pulso4x4Rgb(frame: number): number {
  return Math.floor(frame) % PULSOS_POR_COMPAS_4;
}

/**
 * Generador de ritmo 528 Hz con envolvente temporal de 4/4:
 * 4 pulsos por compás: envolvente = 1.0 - 0.12 * p (p = 0..3)
 */
export function generarRitmo528(
  duracionSec: number = 4.0,
  frecuenciaPortadora: number = FRECUENCIA_528_HZ,
  sampleRate: number = 44100
): Float32Array {
  const totalMuestras = Math.floor(duracionSec * sampleRate);
  const buffer = new Float32Array(totalMuestras);
  const tiempoPorPulso = duracionSec / 4.0;

  for (let i = 0; i < totalMuestras; i++) {
    const t = i / sampleRate;
    const senal = Math.sin(2.0 * Math.PI * frecuenciaPortadora * t);
    const posicion = t % duracionSec;
    const pulso = Math.min(3, Math.max(0, Math.floor(posicion / tiempoPorPulso)));
    const envolvente = 1.0 - 0.12 * pulso;
    buffer[i] = senal * envolvente;
  }

  return buffer;
}


// ============================================================
// MODELO 27 CENTROS + MODULACIÓN POR AUDIO
// 26 Nodos (10 Hombre + 10 Mujer + 6 Comunes) + 1 Dantien Central
// ============================================================

export interface Centro27Nodo {
  id: number;
  nombre: string;
  tipo: 'hombre' | 'mujer' | 'pecho' | 'exterior' | 'dantien_central';
  posicion: [number, number, number];
  bandaAudio: 'sub_grave' | 'grave' | 'medio_bajo' | 'medio' | 'medio_alto' | 'agudo' | 'aire' | '528hz' | 'rms_global';
  frecuenciaRangoHz: [number, number];
  polaridad: number; // +1 horario (hombre), -1 antihorario (mujer), 0 neutro/central
  colorBaseHex: string;
  descripcion: string;
}

export const DANTIEN_HOMBRE_POS: [number, number, number] = [-2.0, 0.0, -0.5];
export const DANTIEN_MUJER_POS: [number, number, number] = [2.0, 0.0, -0.5];
export const DANTIEN_CENTRAL_POS: [number, number, number] = [0.0, 0.0, -0.5];
export const CENTRO_PECHO_POS: [number, number, number] = [0.0, 0.0, 1.5];
export const CENTRO_EXTERIOR_POS: [number, number, number] = [0.0, 0.0, 4.8];

export function construirCentros27(): Centro27Nodo[] {
  const nodos: Centro27Nodo[] = [];

  // 1. 10 Centros Masculinos (0..9)
  for (let i = 0; i < 10; i++) {
    const angulo = +1.0 * 2.0 * Math.PI * (i / 10.0);
    const nivel = ((i % 3) - 1) * 0.65;
    const radio = 1.0 + 0.1 * i;
    const x = DANTIEN_HOMBRE_POS[0] + radio * Math.cos(angulo);
    const y = DANTIEN_HOMBRE_POS[1] + radio * Math.sin(angulo);
    const z = DANTIEN_HOMBRE_POS[2] + nivel;

    let banda: Centro27Nodo['bandaAudio'] = 'grave';
    let freqRango: [number, number] = [60, 250];
    if (i < 3) {
      banda = 'sub_grave';
      freqRango = [20, 80];
    } else if (i < 7) {
      banda = 'grave';
      freqRango = [80, 250];
    } else {
      banda = 'medio_bajo';
      freqRango = [250, 500];
    }

    nodos.push({
      id: i,
      nombre: `Hombre_${i + 1}`,
      tipo: 'hombre',
      posicion: [x, y, z],
      bandaAudio: banda,
      frecuenciaRangoHz: freqRango,
      polaridad: +1,
      colorBaseHex: '#38bdf8', // Sky blue
      descripcion: `Centro Masculino #${i + 1} (Giro horario, Dantien izquierdo)`,
    });
  }

  // 2. 10 Centros Femeninos (10..19)
  for (let i = 0; i < 10; i++) {
    const angulo = -1.0 * 2.0 * Math.PI * (i / 10.0);
    const nivel = ((i % 3) - 1) * 0.65;
    const radio = 1.0 + 0.1 * i;
    const x = DANTIEN_MUJER_POS[0] + radio * Math.cos(angulo);
    const y = DANTIEN_MUJER_POS[1] + radio * Math.sin(angulo);
    const z = DANTIEN_MUJER_POS[2] + nivel;

    let banda: Centro27Nodo['bandaAudio'] = 'medio';
    let freqRango: [number, number] = [500, 2000];
    if (i < 4) {
      banda = 'medio';
      freqRango = [500, 1500];
    } else if (i < 8) {
      banda = 'medio_alto';
      freqRango = [1500, 3500];
    } else {
      banda = 'agudo';
      freqRango = [3500, 8000];
    }

    nodos.push({
      id: 10 + i,
      nombre: `Mujer_${i + 1}`,
      tipo: 'mujer',
      posicion: [x, y, z],
      bandaAudio: banda,
      frecuenciaRangoHz: freqRango,
      polaridad: -1,
      colorBaseHex: '#f472b6', // Pink
      descripcion: `Centro Femenino #${i + 1} (Giro antihorario, Dantien derecho)`,
    });
  }

  // 3. 5 Centros del Pecho (Tetraedro 3D, 20..24)
  const a = 1.8 / Math.sqrt(3);
  const tetraVerts: [number, number, number][] = [
    [CENTRO_PECHO_POS[0] + a, CENTRO_PECHO_POS[1] + a, CENTRO_PECHO_POS[2] + a],
    [CENTRO_PECHO_POS[0] + a, CENTRO_PECHO_POS[1] - a, CENTRO_PECHO_POS[2] - a],
    [CENTRO_PECHO_POS[0] - a, CENTRO_PECHO_POS[1] + a, CENTRO_PECHO_POS[2] - a],
    [CENTRO_PECHO_POS[0] - a, CENTRO_PECHO_POS[1] - a, CENTRO_PECHO_POS[2] + a],
    [CENTRO_PECHO_POS[0], CENTRO_PECHO_POS[1], CENTRO_PECHO_POS[2]], // Nucleus
  ];

  tetraVerts.forEach((pos, idx) => {
    nodos.push({
      id: 20 + idx,
      nombre: idx === 4 ? 'Pecho_Nucleo' : `Pecho_Vertice_${idx + 1}`,
      tipo: 'pecho',
      posicion: pos,
      bandaAudio: '528hz',
      frecuenciaRangoHz: [510, 546],
      polaridad: 0,
      colorBaseHex: '#fbbf24', // Amber/gold
      descripcion: idx === 4 ? 'Núcleo Central del Pecho (528 Hz)' : `Vértice Tetraédrico del Pecho #${idx + 1}`,
    });
  });

  // 4. 1 Centro de Percepción Exterior / Corona (25)
  nodos.push({
    id: 25,
    nombre: 'Percepcion_Exterior',
    tipo: 'exterior',
    posicion: CENTRO_EXTERIOR_POS,
    bandaAudio: 'aire',
    frecuenciaRangoHz: [8000, 16000],
    polaridad: 0,
    colorBaseHex: '#a78bfa', // Purple / Violet
    descripcion: 'Centro de Percepción Exterior / Corona Transpersonal',
  });

  // 5. 1 Centro Principal / Dantien Unificador Central (26)
  nodos.push({
    id: 26,
    nombre: 'Dantien_Central_Unificador',
    tipo: 'dantien_central',
    posicion: DANTIEN_CENTRAL_POS,
    bandaAudio: 'rms_global',
    frecuenciaRangoHz: [20, 20000],
    polaridad: 0,
    colorBaseHex: '#34d399', // Emerald green
    descripcion: 'Centro Principal / Dantien Unificador Central (Punto Raíz y Coherencia Global)',
  });

  return nodos;
}

export const CENTROS_27_CATALOGO = construirCentros27();

export interface ResonanciaAudio27 {
  intensidades: number[]; // 27 floats [0..1]
  rms: number;
  ritmoPulso: number;
  frecuenciasPromedio: {
    subGrave: number;
    grave: number;
    medioBajo: number;
    medio: number;
    medioAlto: number;
    agudo: number;
    aire: number;
    armonico528: number;
  };
}

export function procesarAudioBandasParaCentros27(
  fftData: Uint8Array | Float32Array,
  sampleRate: number = 44100,
  genero: 'hombre' | 'mujer' | 'ambos' = 'ambos'
): ResonanciaAudio27 {
  const nBins = fftData.length;
  const binWidth = (sampleRate / 2) / nBins;

  const getBandEnergy = (minHz: number, maxHz: number): number => {
    const minBin = Math.max(0, Math.floor(minHz / binWidth));
    const maxBin = Math.min(nBins - 1, Math.ceil(maxHz / binWidth));
    if (minBin >= maxBin) return 0;
    let sum = 0;
    for (let b = minBin; b <= maxBin; b++) {
      const val = fftData instanceof Float32Array ? (fftData[b] + 100) / 100 : fftData[b] / 255;
      sum += Math.max(0, val);
    }
    return Math.min(1.0, sum / (maxBin - minBin + 1));
  };

  const subGrave = getBandEnergy(20, 80);
  const grave = getBandEnergy(80, 250);
  const medioBajo = getBandEnergy(250, 500);
  const medio = getBandEnergy(500, 1500);
  const medioAlto = getBandEnergy(1500, 3500);
  const agudo = getBandEnergy(3500, 8000);
  const aire = getBandEnergy(8000, 16000);
  const armonico528 = getBandEnergy(510, 546);

  // Global RMS estimate
  let totalEnergy = 0;
  for (let b = 0; b < nBins; b++) {
    const val = fftData instanceof Float32Array ? (fftData[b] + 100) / 100 : fftData[b] / 255;
    totalEnergy += Math.max(0, val) * Math.max(0, val);
  }
  const rms = Math.min(1.0, Math.sqrt(totalEnergy / nBins) * 2.0);

  const intensidades = CENTROS_27_CATALOGO.map((nodo) => {
    let base = 0;
    switch (nodo.bandaAudio) {
      case 'sub_grave':
        base = subGrave;
        break;
      case 'grave':
        base = grave;
        break;
      case 'medio_bajo':
        base = medioBajo;
        break;
      case 'medio':
        base = medio;
        break;
      case 'medio_alto':
        base = medioAlto;
        break;
      case 'agudo':
        base = agudo;
        break;
      case 'aire':
        base = aire;
        break;
      case '528hz':
        base = Math.max(armonico528, medio);
        break;
      case 'rms_global':
        base = rms;
        break;
      default:
        base = rms;
    }

    // Apply gender emphasis if filtered
    if (genero === 'hombre') {
      if (nodo.tipo === 'hombre') base *= 1.35;
      else if (nodo.tipo === 'mujer') base *= 0.35;
    } else if (genero === 'mujer') {
      if (nodo.tipo === 'mujer') base *= 1.35;
      else if (nodo.tipo === 'hombre') base *= 0.35;
    }

    return Math.min(1.0, Math.max(0.05, base));
  });

  return {
    intensidades,
    rms,
    ritmoPulso: subGrave * 0.6 + grave * 0.4,
    frecuenciasPromedio: {
      subGrave,
      grave,
      medioBajo,
      medio,
      medioAlto,
      agudo,
      aire,
      armonico528,
    },
  };
}

/**
 * PHOTONIC 40x40 — Registro del Motor Principal
 * Proporciona la interfaz `registrar_modulo(nombre, modulo)` utilizada por IntegradorMedicoPhotonic40x40.
 */
export class MotorPrincipalPhotonic40x40 {
  public readonly nombre = 'Motor Principal Photonic 40x40';
  public readonly version = '1.0';
  private readonly modulosRegistrados = new Map<string, unknown>();
  private readonly eventosRecibidos: Array<{
    channel: string;
    event: unknown;
    timestamp: string;
  }> = [];

  public registrar_modulo(nombre: string, modulo: unknown): boolean {
    if (nombre === 'ethics_58' && this.modulosRegistrados.has('ethics_58')) {
      return false;
    }
    this.modulosRegistrados.set(nombre, modulo);
    return true;
  }

  public desregistrar_modulo(nombre: string): boolean {
    if (nombre === 'ethics_58') {
      return false;
    }
    return this.modulosRegistrados.delete(nombre);
  }

  public obtener_modulo<T = unknown>(nombre: string): T | undefined {
    return this.modulosRegistrados.get(nombre) as T | undefined;
  }

  public listar_modulos_registrados(): string[] {
    return Array.from(this.modulosRegistrados.keys());
  }

  public receive_event(channel: string, event: unknown): boolean {
    this.eventosRecibidos.push({
      channel,
      event,
      timestamp: new Date().toISOString(),
    });
    return true;
  }

  public listar_eventos(): Array<{ channel: string; event: unknown; timestamp: string }> {
    return [...this.eventosRecibidos];
  }

  public ejecutarPipeline(params: PhotonicParams): ProcessedSignal {
    return runPhotonicPipeline(params);
  }
}

export const motorCentralPhotonic = new MotorPrincipalPhotonic40x40();



