export type WaveformType = 'sine' | 'square' | 'sawtooth' | 'triangle' | 'chirp' | 'noise';

export type IqFormat = 'float32' | 'int16' | 'int8_hackrf';

export interface PhotonicParams {
  sampleRate: number;        // e.g. 44100
  duration: number;          // e.g. 2.0 s
  freqA: number;             // e.g. 440.0 Hz
  freqB: number;             // e.g. 880.0 Hz
  waveTypeA: WaveformType;
  waveTypeB: WaveformType;
  matrixSize: number;        // 40
  coreSize: number;          // 16
  coreWeight: number;        // 0.85
  pyramidPattern: number[];  // [16, 12, 8, 4]
  pyramidStages: number[];   // [1.0, 0.75, 0.5, 0.25]
  echoDelaySec: number;      // 20.0 seconds
  echoDecay1: number;        // 0.5
  echoDecay2: number;        // 0.25
  echoFeedback: number;      // 0.3
  laserWavelengthNm: number; // 1550.0 nm
  laserPowerMw: number;      // 10.0 mW
  mziInternalPhase: number;  // PI / 4
  mziExternalPhase: number;  // 0.0
  splitterRatio: number;     // 0.5 (50/50)
  iqFormat: IqFormat;
  sdrCarrierFreqMhz: number; // 433.92 MHz
  phaseNoiseRad: number;     // 0.02
  // RGB & Temporal Flicker Parameters
  rgbRed?: number;           // 0..255
  rgbGreen?: number;         // 0..255
  rgbBlue?: number;          // 0..255
  flickerMode?: 'decimal_1000ms' | 'binary_1024ms';
  flickerMs?: number;        // 0..1024 ms
  flickerAutoSweep?: boolean;
  // Neutrino Gravitational Modulator Parameters
  neutrinoBufferSize?: 1024 | 4096 | 16384 | 65536;
  neutrinoActiveFlavor?: 'nu_e' | 'nu_mu' | 'nu_tau' | 'all';
  neutrinoSeq1?: number[];
  neutrinoSeq2?: number[];
  neutrinoFractalLevel?: number;      // 1..5 (default 4)
  neutrinoK3MatrixEnabled?: boolean;   // K3 Complete Graph operator
  neutrinoUnifiedOutputMode?: boolean; // Collapse 3 waves into 1 unified channel
  // Centro de Gravedad del Universo
  gravityCentersCount?: number;       // default 26
  gravityRotationsTarget?: number;    // default 14608
  gravityScaleMode?: string;          // 'Humano / Micro-Partícula'
}

export interface LightBeamState {
  amplitude: number;
  phase: number;
  wavelengthNm: number;
  real: number;
  imag: number;
  intensity: number;
}

export interface ProcessedSignal {
  time: Float32Array;
  bufA: Float32Array;
  bufB: Float32Array;
  feedback: Float32Array;
  modulated: Float32Array;
  echoed: Float32Array;
  iqReal: Float32Array;
  iqImag: Float32Array;
  iqMagnitude: Float32Array;
  iqPhase: Float32Array;
  matrix40x40: number[][];
  core16x16: number[][];
  mziOut1Intensity: number;
  mziOut2Intensity: number;
  maxMagnitude: number;
  evmDb: number;
  paprDb: number;
  // Optogenetic Synapse 40x40 Intelligence Metrics (Base 42 & Axiom 14)
  optogeneticMetrics?: {
    photogeneticIq: number;
    quantumCoherence: number;
    isomerizationEfficiency: number;
    vonNeumannEntropy: number;
    crossModalResonance: number;
    imageEntropy: number;
    soundEntropy: number;
    isomerizationMatrix: number[][];
    // Base 42 & Axiom 14 Constants and Metrics
    axiom14: number;
    base42: number;
    piAxiomBase42: number;
    somaticCouplingMean: number;
  };
  // F — Sistema Periódico de 25 Símbolos (F = 64/169) & Complemento Decimal 9 / Phi
  periodicSystem25?: {
    symbols25: readonly string[];
    baseF: number;
    symbol15: string;
    valor15: number;
    fPeriodicoFrac: string;
    fPeriodico: number;
    fPeriodicoCuadradoFrac: string;
    fPeriodicoCuadrado: number;
    fRatioFrac: string;
    fRatio: number;
    // Base 10 & 24 Complement / Coincidencia Numérica
    sumandoDecimal9: number;
    sumaCifras15: number;
    sumaMas9: number;
    factorPeriodicoBase25: number;
    periodoBase25Frac: string;
    mismoResultadoEntero: boolean;
    mismaOperacion: boolean;
    // Base 25 Exact Periodic Conversions
    base25PeriodicoStr: string;
    base25CuadradoStr: string;
    inversaCuadrado: number;
    inversaCuadradoFrac: string;
    // Phi Complementarity
    phi: number;
    phiCuadrado: number;
    complementoPhi: number;
    phiIdentityHolds: boolean;
    // Síntesis de Dos Matrices 40x40 (Voz Masculina y Femenina gobernadas por F)
    voiceMatrices40x40?: {
      matrixMasculina: number[][];
      matrixFemenina: number[][];
      seqMasculina: Float32Array;
      seqFemenina: Float32Array;
      audioMasculino: Float32Array;
      audioFemenino: Float32Array;
      f0Masculino: number;
      f0Femenino: number;
      brilloMasculino: number;
      brilloFemenino: number;
      fParamSampler: number;
      durationSec: number;
    };
  };
  // Experimento Minimal Techno + SDR (4 bloques de 64, compás 4/4, pulsos de 40 muestras & 528 Hz)
  minimalTechnoSdr?: {
    numBlocks: number;
    blockSize: number;
    groupSize: number;
    window40: number;
    palindrome: number[];
    carrierFreqHz: number;
    totalSamplesPerSignal: number;
    isPalindromicA: boolean;
    isPalindromicB: boolean;
    signalA: Float32Array;
    signalB: Float32Array;
    sample40x40A: number[][];
    sample40x40B: number[][];
  };
  // Demo Geométrica: 4x4 -> giro 360° -> 16x16 -> 4x64 (Movimiento Bipedal y Palíndromo)
  demoGeometrica?: {
    gridSize: number; // 4
    totalCentros: number; // 16
    centros: [number, number][];
    recorrido4x4: number[];
    recorridoPalindromo: number[];
    matriz4x4: number[][];
    matriz16x16: number[][];
    matriz4x64: number[][];
    palindromo64: number[];
    trayectoriaHombre: [number, number][];
    trayectoriaMujer: [number, number][];
    separacionPies: number;
    framesTotal: number;
    deformacionTemporal?: {
      frecuenciaInicial: number; // 351.0 Hz
      frecuenciaFinal: number;   // 702.0 Hz
      tiempoReferencia: number;  // 2.0 s
    };
  };
  // 26 Centros de Gravedad (13 + 13 Acoplamiento, Bucle 16x16 -> 4x64, 5 Sólidos Platónicos, 528 Hz, Factor -1/12)
  centros26Coupling?: {
    totalCentros: number; // 26
    centrosPorCuerpo: number; // 13
    factorAngular: number; // -1/12
    frecuenciaHz: number; // 528.0
    cuatro64: number; // 256
    base13: [number, number, number][];
    solidosPlatonicos: {
      nombre: string;
      carasCount: number;
      verticesCount: number;
    }[];
  };
  // Modelo 26 Centros Funcionales: 10 Hombre + 10 Mujer + 5 Pecho (Tetraedro) + 1 Percepción Exterior
  modelo26Funcional?: {
    totalCentros: number; // 26
    nHombre: number; // 10
    nMujer: number; // 10
    nPecho: number; // 5
    nExterior: number; // 1
    dantienHombre: [number, number, number];
    dantienMujer: [number, number, number];
    centroPecho: [number, number, number];
    centroExterior: [number, number, number];
    radioExterior: number;
    radioPecho: number;
    radioDantien: number;
    frecuenciaHz: number;
    factorAngular: number;
    centrosHombreBase: [number, number, number][];
    centrosMujerBase: [number, number, number][];
    pechoTetraedroBase: [number, number, number][];
    deformacionTemporal?: {
      frecuenciaInicial: number; // 351.0 Hz
      frecuenciaFinal: number;   // 702.0 Hz
      tiempoReferencia: number;  // 2.0 s
      frecuenciaActual: number;  // 351..702 Hz
      factorTemporal: number;    // 1.0 -> 0.5
      tiempoSimulado: number;    // 2.0 -> 1.0 s
    };
  };
}

export interface Preset {
  id: string;
  name: string;
  description: string;
  badge: string;
  params: Partial<PhotonicParams>;
}
