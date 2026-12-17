/**
 * Quantum Entropy Engine
 * Calculates Shannon Entropy, Empirical Probability Distributions,
 * Spatial Local Entropy, and Order Parameters for the 40x40 Photonic Matrix.
 */

export type EntropyStateClassification =
  | 'coherent_ordered'
  | 'structured_interference'
  | 'phase_transition'
  | 'optical_turbulence'
  | 'chaotic_noise';

export interface HistogramBin {
  binIndex: number;
  binStart: number;
  binEnd: number;
  binCenter: number;
  count: number;
  prob: number;
}

export interface EntropyAnalysisResult {
  shannonEntropy: number;        // bits (Shannons)
  maxEntropy: number;            // log2(bins)
  normalizedEntropy: number;     // 0.0 (pure order) to 1.0 (pure chaos)
  orderParameter: number;        // 1 - normalizedEntropy
  binsCount: number;
  histogram: HistogramBin[];
  uniformProb: number;           // 1 / binsCount
  stateClassification: EntropyStateClassification;
  stateLabel: string;
  stateDescription: string;
  vonNeumannEntropy: number;     // Quantum state proxy
  localEntropyMap: number[][];   // 40x40 local entropy field
  meanLocalEntropy: number;
  minVal: number;
  maxVal: number;
  effectiveMatrix: number[][];   // 40x40 matrix with chaos injection applied
}

/**
 * Calculates Shannon Entropy and spatial order/disorder distribution
 * for a 40x40 matrix with optional chaos/noise injection.
 */
export function calculateShannonEntropy(
  baseMatrix: number[][],
  binsCount: number = 32,
  chaosInjection: number = 0 // 0.0 to 1.0
): EntropyAnalysisResult {
  const rows = baseMatrix.length || 40;
  const cols = (baseMatrix[0] && baseMatrix[0].length) || 40;
  const N = rows * cols;

  // 1. Apply chaos injection to create effective matrix
  // When chaosInjection = 0, uses pure baseMatrix
  // When chaosInjection > 0, blends in pseudorandom thermal/phase fluctuations
  const effectiveMatrix: number[][] = Array.from({ length: rows }, () => new Array(cols).fill(0));
  let minVal = Infinity;
  let maxVal = -Infinity;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const baseVal = baseMatrix[r]?.[c] ?? 0;
      let val = baseVal;

      if (chaosInjection > 0) {
        // Pseudo-random Gaussian / uniform quantum thermal perturbation
        const u1 = Math.max(1e-7, Math.random());
        const u2 = Math.random();
        const randGaussian = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
        const noise = randGaussian * 0.5 + (Math.random() - 0.5) * 0.5;

        // Blend coherent base with chaotic noise
        val = (1 - chaosInjection) * baseVal + chaosInjection * Math.abs(noise);
      }

      effectiveMatrix[r][c] = val;
      if (val < minVal) minVal = val;
      if (val > maxVal) maxVal = val;
    }
  }

  if (minVal === maxVal) {
    maxVal = minVal + 1e-6;
  }

  // 2. Build empirical histogram and probability distribution
  const binWidth = (maxVal - minVal) / binsCount;
  const counts = new Array(binsCount).fill(0);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const v = effectiveMatrix[r][c];
      let binIdx = Math.floor((v - minVal) / binWidth);
      if (binIdx >= binsCount) binIdx = binsCount - 1;
      if (binIdx < 0) binIdx = 0;
      counts[binIdx]++;
    }
  }

  const histogram: HistogramBin[] = [];
  let shannonEntropy = 0;
  const uniformProb = 1.0 / binsCount;

  for (let b = 0; b < binsCount; b++) {
    const prob = counts[b] / N;
    if (prob > 0) {
      shannonEntropy -= prob * Math.log2(prob);
    }
    const binStart = minVal + b * binWidth;
    const binEnd = binStart + binWidth;
    const binCenter = (binStart + binEnd) / 2;
    histogram.push({
      binIndex: b,
      binStart,
      binEnd,
      binCenter,
      count: counts[b],
      prob,
    });
  }

  // 3. Normalized entropy and theoretical bounds
  const maxEntropy = Math.log2(binsCount);
  const normalizedEntropy = Math.min(1.0, Math.max(0.0, shannonEntropy / maxEntropy));
  const orderParameter = Math.max(0.0, 1.0 - normalizedEntropy);

  // 4. Spatial Local Entropy Map (3x3 moving window)
  const localEntropyMap: number[][] = Array.from({ length: rows }, () => new Array(cols).fill(0));
  let sumLocalEntropy = 0;
  const localBins = 8;
  const localMaxEntropy = Math.log2(localBins);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      // Gather 3x3 neighborhood
      const neighbors: number[] = [];
      let localMin = Infinity;
      let localMax = -Infinity;

      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = (r + dr + rows) % rows;
          const nc = (c + dc + cols) % cols;
          const nVal = effectiveMatrix[nr][nc];
          neighbors.push(nVal);
          if (nVal < localMin) localMin = nVal;
          if (nVal > localMax) localMax = nVal;
        }
      }

      if (localMax === localMin) {
        localEntropyMap[r][c] = 0;
      } else {
        const lBinWidth = (localMax - localMin) / localBins;
        const lCounts = new Array(localBins).fill(0);
        for (const nv of neighbors) {
          let lb = Math.floor((nv - localMin) / lBinWidth);
          if (lb >= localBins) lb = localBins - 1;
          if (lb < 0) lb = 0;
          lCounts[lb]++;
        }
        let locEnt = 0;
        for (let lb = 0; lb < localBins; lb++) {
          const lp = lCounts[lb] / neighbors.length;
          if (lp > 0) {
            locEnt -= lp * Math.log2(lp);
          }
        }
        const normLocEnt = locEnt / localMaxEntropy;
        localEntropyMap[r][c] = normLocEnt;
        sumLocalEntropy += normLocEnt;
      }
    }
  }

  const meanLocalEntropy = sumLocalEntropy / N;

  // 5. Von Neumann Quantum Proxy (eigenvalue/trace approximation)
  // Compute column energy distribution as a density matrix diagonal proxy
  const colEnergy = new Array(cols).fill(0);
  let totalEnergy = 0;
  for (let c = 0; c < cols; c++) {
    let colSum = 0;
    for (let r = 0; r < rows; r++) {
      colSum += effectiveMatrix[r][c] * effectiveMatrix[r][c];
    }
    colEnergy[c] = colSum;
    totalEnergy += colSum;
  }
  let vonNeumannEntropy = 0;
  if (totalEnergy > 0) {
    for (let c = 0; c < cols; c++) {
      const lambda = colEnergy[c] / totalEnergy;
      if (lambda > 1e-12) {
        vonNeumannEntropy -= lambda * Math.log2(lambda);
      }
    }
  }

  // 6. State Classification
  let stateClassification: EntropyStateClassification = 'coherent_ordered';
  let stateLabel = 'Láser Monomodo Coherente';
  let stateDescription = 'Alta coherencia óptica. Estados de fase estables con dispersión mínima (baja entropía).';

  if (normalizedEntropy < 0.35) {
    stateClassification = 'coherent_ordered';
    stateLabel = 'Láser Monomodo Coherente';
    stateDescription = 'Distribución concentrada en modos discretos. Interferencia MZI constructiva y alta pureza espectral.';
  } else if (normalizedEntropy < 0.60) {
    stateClassification = 'structured_interference';
    stateLabel = 'Interferencia Parcial (Estructurado)';
    stateDescription = 'Franjas de interferencia simétricas y modulación periódica. Equilibrio armónico de fases.';
  } else if (normalizedEntropy < 0.80) {
    stateClassification = 'phase_transition';
    stateLabel = 'Transición de Fase / Borde del Caos';
    stateDescription = 'Régimen de bifurcación crítica. Coexistencia de islas de coherencia y decoherencia cuántica.';
  } else if (normalizedEntropy < 0.92) {
    stateClassification = 'optical_turbulence';
    stateLabel = 'Turbulencia Óptica & Speckle';
    stateDescription = 'Decoherencia avanzada. Patrón granular de speckle con fluctuaciones caóticas de fase.';
  } else {
    stateClassification = 'chaotic_noise';
    stateLabel = 'Ruido Blanco Caótico (Entropía Máxima)';
    stateDescription = 'Máxima equiprobabilidad termodinámica. Ausencia de información estructurada (ruido gaussiano plano).';
  }

  return {
    shannonEntropy,
    maxEntropy,
    normalizedEntropy,
    orderParameter,
    binsCount,
    histogram,
    uniformProb,
    stateClassification,
    stateLabel,
    stateDescription,
    vonNeumannEntropy,
    localEntropyMap,
    meanLocalEntropy,
    minVal,
    maxVal,
    effectiveMatrix,
  };
}

/**
 * Generates canonical matrices for preset testing
 */
export function generateCanonicalMatrix(
  preset: 'coherent' | 'mzi_fringes' | 'bifurcation' | 'turbulence' | 'quantum_noise'
): number[][] {
  const size = 40;
  const mat: number[][] = Array.from({ length: size }, () => new Array(size).fill(0));

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const x = (c - size / 2) / (size / 2);
      const y = (r - size / 2) / (size / 2);
      const dist = Math.sqrt(x * x + y * y);

      switch (preset) {
        case 'coherent': {
          // Sharp Gaussian laser TEM00 beam mode
          mat[r][c] = Math.exp(-dist * dist * 3.5);
          break;
        }
        case 'mzi_fringes': {
          // Periodic interference fringes + concentric rings
          const fringe = Math.cos(c * 0.4) * 0.5 + 0.5;
          const ring = Math.cos(dist * 6.0) * 0.5 + 0.5;
          mat[r][c] = fringe * 0.6 + ring * 0.4;
          break;
        }
        case 'bifurcation': {
          // Logistic map / cellular fractal transition
          const k = 3.8;
          let val = (x + 1) / 2;
          for (let step = 0; step < 5; step++) {
            val = k * val * (1 - val);
          }
          mat[r][c] = Math.abs(val) * Math.cos(y * 3.0);
          break;
        }
        case 'turbulence': {
          // Perlin-like pseudo optical speckle
          const w1 = Math.sin(r * 0.8 + c * 0.6);
          const w2 = Math.cos(r * 1.5 - c * 1.2);
          const w3 = (Math.random() - 0.5) * 0.6;
          mat[r][c] = Math.abs(w1 * 0.4 + w2 * 0.3 + w3);
          break;
        }
        case 'quantum_noise':
        default: {
          // Pure thermal noise / uniform distribution
          mat[r][c] = Math.random();
          break;
        }
      }
    }
  }

  return mat;
}

// ============================================================================
// ENTROPÍA DE INFORMACIÓN (SHANNON) Y ENTROPÍA TERMODINÁMICA (BOLTZMANN / CLAUSIUS)
// ============================================================================

/** Constante de Boltzmann exacta (SI 2019, J/K) */
export const K_B_BOLTZMANN = 1.380649e-23;

/**
 * Calcula la entropía de Shannon H(X) = -∑ p_i log2(p_i) para una distribución discreta.
 * Lanza Error si la lista está vacía, algún valor está fuera de [0, 1] o la suma != 1.
 */
export function entropiaShannon(probabilidades: number[]): number {
  if (!probabilidades || probabilidades.length === 0) {
    throw new Error('La lista no puede estar vacia');
  }
  if (probabilidades.some((p) => Number.isNaN(p) || p < 0 || p > 1)) {
    throw new Error('Cada probabilidad debe estar entre 0 y 1');
  }
  const suma = probabilidades.reduce((acc, p) => acc + p, 0);
  if (Math.abs(suma - 1.0) > 1e-9) {
    throw new Error(`Las probabilidades deben sumar 1 (suma actual: ${suma.toFixed(9)})`);
  }

  let h = 0;
  for (const p of probabilidades) {
    if (p > 0) {
      h -= p * Math.log2(p);
    }
  }
  return h;
}

/**
 * Calcula la entropía termodinámica de Boltzmann S = k_B · ln(Ω).
 */
export function entropiaBoltzmann(numeroMicroestados: number): number {
  if (Number.isNaN(numeroMicroestados) || numeroMicroestados < 1) {
    throw new Error('Debe existir al menos un microestado');
  }
  return K_B_BOLTZMANN * Math.log(numeroMicroestados);
}

/**
 * Calcula el cambio de entropía en un proceso térmico reversible ΔS = Q / T.
 */
export function cambioEntropiaTermica(calorJulios: number, temperaturaKelvin: number): number {
  if (Number.isNaN(temperaturaKelvin) || temperaturaKelvin <= 0) {
    throw new Error('La temperatura debe ser mayor que cero');
  }
  if (Number.isNaN(calorJulios)) {
    throw new Error('El calor en julios debe ser un número válido');
  }
  return calorJulios / temperaturaKelvin;
}

