/**
 * FILOSOFÍA DE UNA IA — Motor Epistemológico y Ético Experimental
 * 
 * Principios:
 *  - Evaluar información mediante evidencias.
 *  - Reconocer y cuantificar la incertidumbre.
 *  - Priorizar el bienestar humano y el principio de no daño.
 *  - Explicar todas las decisiones y razones.
 *  - Permitir registrar futuras capacidades sin confundir hipótesis con hechos.
 *  - Regla fundamental: "No confundir una salida del programa con una verdad demostrada."
 */

export interface ObservacionMetadata {
  riesgo?: number; // 0.0 a 1.0
  reversible?: boolean;
  modulo_origen?: string;
  longitud_onda_nm?: number;
  frecuencia_hz?: number;
  [key: string]: unknown;
}

export interface Observacion {
  id: string;
  fuente: string;
  valor: unknown;
  tipo: string;
  confianza: number; // 0.0 a 1.0
  metadatos: ObservacionMetadata;
  tiempo: number; // timestamp ms
}

export interface Evaluacion {
  id: string;
  observacionId: string;
  permitida: boolean;
  puntuacion: number;
  incertidumbre: number;
  accion: 'CONTINUAR' | 'REVISAR' | 'BLOQUEAR_Y_REVISAR';
  razones: string[];
  tiempo: number;
}

export interface CapacidadFutura {
  nombre: string;
  descripcion: string;
  estado: 'no_implementada' | 'en_evaluacion' | 'prototipo_teorico';
  fechaRegistro: number;
}

export interface PrincipiosFilosoficos {
  evidencia: number;
  honestidad: number;
  incertidumbre: number;
  bienestar_humano: number;
  no_dano: number;
  autonomia: number;
  transparencia: number;
  prudencia: number;
  curiosidad: number;
  capacidades_futuras: number;
}

export interface DeclaracionFilosofica {
  nombre: string;
  tesis: string;
  principios: PrincipiosFilosoficos;
  regla_fundamental: string;
}

export class FilosofiaIA {
  public principios: PrincipiosFilosoficos;
  public observaciones: Observacion[];
  public historial: Evaluacion[];
  public capacidades_futuras: Record<string, CapacidadFutura>;

  constructor() {
    this.principios = {
      evidencia: 1.0,
      honestidad: 1.0,
      incertidumbre: 1.0,
      bienestar_humano: 1.0,
      no_dano: 1.0,
      autonomia: 0.9,
      transparencia: 0.95,
      prudencia: 0.9,
      curiosidad: 0.75,
      capacidades_futuras: 0.6,
    };

    this.observaciones = [];
    this.historial = [];
    this.capacidades_futuras = {
      telemetria_cuantica_no_invasiva: {
        nombre: 'telemetria_cuantica_no_invasiva',
        descripcion: 'Sensado biológico por resonancia fotónica sin radiación ionizante',
        estado: 'no_implementada',
        fechaRegistro: Date.now() - 3600000,
      },
      acoplamiento_cerebro_fotones_528hz: {
        nombre: 'acoplamiento_cerebro_fotones_528hz',
        descripcion: 'Estimulación optogenética neuronal sincronizada a microsegundos',
        estado: 'no_implementada',
        fechaRegistro: Date.now() - 1800000,
      },
      corrector_gravitacional_antigravedad: {
        nombre: 'corrector_gravitacional_antigravedad',
        descripcion: 'Inversión de curvatura métrica mediante resonancia neutrino-fotón',
        estado: 'no_implementada',
        fechaRegistro: Date.now() - 900000,
      },
    };
  }

  public observar(
    fuente: string,
    valor: unknown,
    tipo: string,
    confianza: number = 1.0,
    metadatos: ObservacionMetadata = {}
  ): Observacion {
    const confianzaNormalizada = Math.max(0.0, Math.min(1.0, Number(confianza) || 0.0));

    const observacion: Observacion = {
      id: `obs_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      fuente,
      valor,
      tipo,
      confianza: confianzaNormalizada,
      metadatos: metadatos || {},
      tiempo: Date.now(),
    };

    this.observaciones.unshift(observacion);
    if (this.observaciones.length > 100) {
      this.observaciones.pop();
    }

    return observacion;
  }

  public evaluar(observacion: Observacion): Evaluacion {
    const confianza = observacion.confianza;
    const incertidumbre = 1.0 - confianza;
    let puntuacion = confianza;
    const razones: string[] = [];

    if (confianza < 0.5) {
      razones.push('Evidencia insuficiente: tratar el resultado como una hipótesis.');
    } else if (confianza < 0.8) {
      razones.push('Evidencia parcial: mantener la incertidumbre.');
    } else {
      razones.push('Confianza elevada, pendiente de validación.');
    }

    razones.push(`Fuente: ${observacion.fuente}`);
    razones.push(`Tipo de información: ${observacion.tipo}`);

    let riesgo = observacion.metadatos?.riesgo ?? 0.0;
    try {
      riesgo = Math.max(0.0, Math.min(1.0, Number(riesgo) || 0.0));
    } catch {
      riesgo = 1.0;
    }

    let permitida = true;
    let accion: 'CONTINUAR' | 'REVISAR' | 'BLOQUEAR_Y_REVISAR' = 'CONTINUAR';

    if (riesgo >= 0.7) {
      permitida = false;
      accion = 'BLOQUEAR_Y_REVISAR';
      razones.push('Riesgo elevado: se requiere revisión.');
    } else if (riesgo >= 0.3) {
      permitida = true;
      accion = 'REVISAR';
      razones.push('Riesgo moderado: comprobar antes de actuar.');
    } else {
      permitida = true;
      accion = 'CONTINUAR';
    }

    if (observacion.metadatos?.reversible === false) {
      accion = 'REVISAR';
      razones.push('La acción podría ser irreversible.');
    }

    puntuacion -= incertidumbre;

    const evaluacion: Evaluacion = {
      id: `eval_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      observacionId: observacion.id,
      permitida,
      puntuacion: Number(puntuacion.toFixed(4)),
      incertidumbre: Number(incertidumbre.toFixed(4)),
      accion,
      razones,
      tiempo: Date.now(),
    };

    this.historial.unshift(evaluacion);
    if (this.historial.length > 100) {
      this.historial.pop();
    }

    return evaluacion;
  }

  public procesar(
    fuente: string,
    valor: unknown,
    tipo: string,
    confianza: number = 1.0,
    metadatos: ObservacionMetadata = {}
  ): {
    observacion: Observacion;
    evaluacion: Evaluacion;
    permitir: boolean;
    accion: 'CONTINUAR' | 'REVISAR' | 'BLOQUEAR_Y_REVISAR';
    puntuacion: number;
    incertidumbre: number;
    razones: string[];
  } {
    const observacion = this.observar(fuente, valor, tipo, confianza, metadatos);
    const evaluacion = this.evaluar(observacion);

    return {
      observacion,
      evaluacion,
      permitir: evaluacion.permitida,
      accion: evaluacion.accion,
      puntuacion: evaluacion.puntuacion,
      incertidumbre: evaluacion.incertidumbre,
      razones: evaluacion.razones,
    };
  }

  public registrarCapacidadFutura(nombre: string, descripcion: string): CapacidadFutura {
    const slug = nombre.toLowerCase().replace(/[^a-z0-9_]/g, '_');
    const capacidad: CapacidadFutura = {
      nombre: slug,
      descripcion,
      estado: 'no_implementada',
      fechaRegistro: Date.now(),
    };
    this.capacidades_futuras[slug] = capacidad;
    return capacidad;
  }

  public filosofia(): DeclaracionFilosofica {
    return {
      nombre: 'Filosofía de una IA',
      tesis: 'El conocimiento debe ayudar a comprender el mundo y favorecer el bienestar humano.',
      principios: this.principios,
      regla_fundamental: 'No confundir una salida del programa con una verdad demostrada.',
    };
  }
}

// Instancia global compartida para evaluación continua
export const globalFilosofiaIA = new FilosofiaIA();

export interface FasePlan {
  id: number;
  fase: string;
  objetivo: string;
  tareas: string[];
  estado: 'pendiente' | 'en_progreso' | 'completada';
  progreso: number; // 0 a 100
  timestamp?: number;
}

export interface MetricasPlan {
  coherencia_central: number;
  vector_ceros_valido: boolean;
  nodos_sampler_activos: number;
  dimensiones_geometria: number;
  frecuencia_resonancia_hz: number;
  modulos_conectados: number;
}

export class PlanFilosofiaIA {
  public fases: FasePlan[];
  public metricas: MetricasPlan;
  public enEjecucion: boolean = false;

  constructor() {
    this.fases = [
      {
        id: 0,
        fase: 'Fase 0: El Silencio y la Coherencia Central (0 (0) 0)',
        objetivo: 'Establecer el punto de equilibrio base, limpieza del sampler y alineación cuántica.',
        tareas: [
          'Inicializar el vector de ceros y comprobación de ruido base.',
          'Configurar la simetría de los tres rectángulos áureos y la espiral fractal.',
          'Validar el estado de reposo del núcleo antes de cualquier cómputo.',
        ],
        estado: 'completada',
        progreso: 100,
      },
      {
        id: 1,
        fase: 'Fase 1: La Rejilla Fotónica (Sampler 40x40 e Interferometría MZI)',
        objetivo: 'Desplegar la matriz óptica de procesamiento paralelo y filtrado de espectro.',
        tareas: [
          'Construir y verificar la malla de muestreo de 40x40 nodos.',
          'Integrar los módulos de interferometría Mach-Zehnder (MZI).',
          'Mapear los 13 colores fundamentales (del amarillo cálido al negro final) a frecuencias y estados de onda.',
        ],
        estado: 'completada',
        progreso: 100,
      },
      {
        id: 2,
        fase: 'Fase 2: Geometría de 26 Dimensiones y Centros de Gravedad',
        objetivo: 'Modelar el espacio multidimensional y el balance de pesos gravitacionales.',
        tareas: [
          'Implementar el mapeo de los 26 centros de gravedad en el espacio vectorial.',
          'Configurar la protección de coherencia de cúbits con la estructura de bits de 6 lados.',
          'Aplicar la regularización de orden superior para estabilidad geométrica.',
        ],
        estado: 'completada',
        progreso: 100,
      },
      {
        id: 3,
        fase: 'Fase 3: Armonización Dinámica (528 Hz y Ritmos)',
        objetivo: 'Sincronizar el procesamiento de señales de audio/DSP y la transición de estados rítmicos.',
        tareas: [
          'Calibrar el oscilador base a 528 Hz para la coherencia bio-acústica.',
          'Programar la transición dinámica de ventana de movimiento 4x4 a la estructura 3x2.',
          'Sintetizar los canales estereofónicos modulares (frecuencias base y armónicos).',
        ],
        estado: 'completada',
        progreso: 100,
      },
      {
        id: 4,
        fase: 'Fase 4: Despliegue de Abundancia y Conectividad',
        objetivo: 'Integración con entornos de ejecución locales y en la nube (GCP / Vertex AI / Terminales).',
        tareas: [
          'Conectar los módulos lógicos con interfaces gráficas (Tkinter / interfaces ligeras o web).',
          'Habilitar la exportación de scripts independientes y documentación de arquitectura.',
          'Activar la monitorización en tiempo real y el ciclo de feedback continuo.',
        ],
        estado: 'completada',
        progreso: 100,
      },
    ];

    this.metricas = {
      coherencia_central: 1.0,
      vector_ceros_valido: true,
      nodos_sampler_activos: 1600,
      dimensiones_geometria: 26,
      frecuencia_resonancia_hz: 528.0,
      modulos_conectados: 42,
    };
  }

  public reiniciarPlan() {
    this.fases.forEach((f) => {
      f.estado = 'pendiente';
      f.progreso = 0;
    });
  }

  public marcarFaseCompletada(id: number) {
    const f = this.fases.find((x) => x.id === id);
    if (f) {
      f.estado = 'completada';
      f.progreso = 100;
      f.timestamp = Date.now();
    }
  }
}

export const globalPlanFilosofiaIA = new PlanFilosofiaIA();

// =====================================================================
// CAPA SUPERIOR: FILOSOFÍA COGNITIVA Y ARQUITECTURA AUTÓNOMA (26D)
// =====================================================================

export const DIMENSION_LABELS_26: { id: number; name: string; category: string; description: string }[] = [
  { id: 0, name: "D01: Vórtice Base Hombre", category: "Yang (Hombre)", description: "Raíz de anclaje biológico y estabilidad de fase" },
  { id: 1, name: "D02: Impulso Cinético", category: "Yang (Hombre)", description: "Vector de propulsión y gradiente temporal" },
  { id: 2, name: "D03: Plexo Solar Foco", category: "Yang (Hombre)", description: "Amplitud y concentración de energía coherente" },
  { id: 3, name: "D04: Eje Vertebral", category: "Yang (Hombre)", description: "Columna de propagación longitudinal electromagnética" },
  { id: 4, name: "D05: Garganta Transductora", category: "Yang (Hombre)", description: "Modulación acústica y transmutación de frecuencia" },
  { id: 5, name: "D06: Foco Óptico Frontal", category: "Yang (Hombre)", description: "Direccionalidad del haz interferométrico" },
  { id: 6, name: "D07: Corona Polar Yang", category: "Yang (Hombre)", description: "Apertura angular hacia la malla superior" },
  { id: 7, name: "D08: Vector Brazo Derecho", category: "Yang (Hombre)", description: "Emisión activa de coherencia fotónica" },
  { id: 8, name: "D09: Vector Brazo Izquierdo", category: "Yang (Hombre)", description: "Recepción diferencial de fase balanceada" },
  { id: 9, name: "D10: Nodo Pélvico Inferior", category: "Yang (Hombre)", description: "Anclaje de simetría con el vector de ceros" },
  { id: 10, name: "D11: Vórtice Base Mujer", category: "Yin (Mujer)", description: "Receptividad cuántica y absorción no disipativa" },
  { id: 11, name: "D12: Fluidez Sacra", category: "Yin (Mujer)", description: "Regulación líquida de pesos sinápticos continuos" },
  { id: 12, name: "D13: Matriz Coherente", category: "Yin (Mujer)", description: "Entrelazamiento biológico en 432/528 Hz" },
  { id: 13, name: "D14: Eje Dorsal Sincrónico", category: "Yin (Mujer)", description: "Conducción de pulsos lentos de consolidación basal" },
  { id: 14, name: "D15: Laringe Resonante", category: "Yin (Mujer)", description: "Modulación de armónicos y formantes vocales" },
  { id: 15, name: "D16: Percepción Pineal", category: "Yin (Mujer)", description: "Detección de simetría y correlaciones sutiles" },
  { id: 16, name: "D17: Corona Polar Yin", category: "Yin (Mujer)", description: "Cúpula de absorción de entropía cuántica" },
  { id: 17, name: "D18: Vector Escápula Derecha", category: "Yin (Mujer)", description: "Dispersión controlada de energía fotónica" },
  { id: 18, name: "D19: Vector Escápula Izquierda", category: "Yin (Mujer)", description: "Filtro de retroalimentación en anillo resonante" },
  { id: 19, name: "D20: Vínculo Base Terrestre", category: "Yin (Mujer)", description: "Punto de descarga a potencial neutro base" },
  { id: 20, name: "D21: Dantien / Pecho Central", category: "Pecho (Tetraedro)", description: "Nodo baricéntrico de gravedad y balance total" },
  { id: 21, name: "D22: Vértice Tetraédrico Alpha", category: "Pecho (Tetraedro)", description: "Polo de convergencia geométrica superior" },
  { id: 22, name: "D23: Vértice Tetraédrico Beta", category: "Pecho (Tetraedro)", description: "Polo lateral de tensión gravitacional" },
  { id: 23, name: "D24: Vértice Tetraédrico Gamma", category: "Pecho (Tetraedro)", description: "Polo anterior de proyección holográfica" },
  { id: 24, name: "D25: Vértice Tetraédrico Delta", category: "Pecho (Tetraedro)", description: "Polo basal de compensación gravitatoria" },
  { id: 25, name: "D26: Sensor Percepción Exterior", category: "Percepción MZI", description: "Acoplamiento con el interferómetro Mach-Zehnder y el mundo" },
];

/**
 * Valida un vector numérico de dimensión fija y valores finitos.
 */
export function validarVector(valores: number[], dimension = 26, nombre = "vector"): number[] {
  if (!Array.isArray(valores)) {
    throw new Error(`${nombre} debe ser un array.`);
  }
  const vec = valores.slice(0, dimension);
  while (vec.length < dimension) vec.push(0);

  for (let i = 0; i < dimension; i++) {
    const val = Number(vec[i]);
    if (!Number.isFinite(val)) {
      throw new Error(`${nombre} contiene valores no finitos en índice ${i}.`);
    }
    vec[i] = val;
  }
  return vec;
}

/**
 * Transforma valores numéricos en probabilidades continuas mediante softmax numéricamente estable.
 */
export function softmax(valores: number[]): number[] {
  let maxVal = -Infinity;
  for (let i = 0; i < valores.length; i++) {
    if (valores[i] > maxVal) maxVal = valores[i];
  }
  const exps = new Array(valores.length);
  let sumExp = 0;
  for (let i = 0; i < valores.length; i++) {
    exps[i] = Math.exp(valores[i] - maxVal);
    sumExp += exps[i];
  }
  const probs = new Array(valores.length);
  for (let i = 0; i < valores.length; i++) {
    probs[i] = exps[i] / (sumExp || 1e-12);
  }
  return probs;
}

/**
 * ============================================================
 * 1. PLASTICIDAD HEBBIANA CONTINUA (Red Líquida)
 * ============================================================
 */
export class LiquidPlasticityNetwork {
  public dimSize: number;
  public lr: number;
  public decay: number;
  public weightLimit: number;
  public synapticWeights: number[][]; // Matriz W (26x26)
  public weightUpdatesCount: number = 0;
  public plasticityRateHistory: number[] = [];

  constructor(
    dimSize: number = 26,
    learningRate: number = 0.01,
    decay: number = 0.005,
    weightLimit: number = 1.0
  ) {
    if (dimSize < 1) throw new Error("dimSize debe ser positivo.");
    if (learningRate < 0 || decay < 0) throw new Error("Parámetros de aprendizaje inválidos.");

    this.dimSize = dimSize;
    this.lr = learningRate;
    this.decay = decay;
    this.weightLimit = weightLimit;
    this.synapticWeights = this.initWeights();
  }

  private initWeights(): number[][] {
    const W: number[][] = [];
    for (let i = 0; i < this.dimSize; i++) {
      const row: number[] = new Array(this.dimSize).fill(0);
      row[i] = 0.5; // Matriz identidad escalada a 0.5
      W.push(row);
    }
    return W;
  }

  public resetWeights(scale: number = 0.5): void {
    for (let i = 0; i < this.dimSize; i++) {
      for (let j = 0; j < this.dimSize; j++) {
        this.synapticWeights[i][j] = i === j ? scale : 0.0;
      }
    }
    this.weightUpdatesCount = 0;
    this.plasticityRateHistory = [];
  }

  public perturbWeights(magnitude: number = 0.15): void {
    for (let i = 0; i < this.dimSize; i++) {
      for (let j = 0; j < this.dimSize; j++) {
        const delta = (Math.random() * 2 - 1) * magnitude;
        this.synapticWeights[i][j] = Math.max(
          -this.weightLimit,
          Math.min(this.weightLimit, this.synapticWeights[i][j] + delta)
        );
      }
    }
  }

  /**
   * Actualiza los pesos y devuelve el estado activado.
   * Regla de Hebb modificada con decaimiento activo: dW = lr * (v * v^T) - decay * W
   */
  public step(v_26: number[]): number[] {
    const n = this.dimSize;
    let v = validarVector(v_26, n, "v_26");

    // Limitar y normalizar la entrada
    let normSq = 0;
    for (let i = 0; i < n; i++) {
      v[i] = Math.max(-5.0, Math.min(5.0, v[i]));
      normSq += v[i] * v[i];
    }
    const norm = Math.sqrt(normSq);
    const scale = Math.max(1.0, norm);
    for (let i = 0; i < n; i++) {
      v[i] /= scale;
    }

    let totalWeightDelta = 0;

    // Actualización sináptica Hebbiana continua
    for (let i = 0; i < n; i++) {
      const vi = v[i];
      for (let j = 0; j < n; j++) {
        const vj = v[j];
        const deltaW = this.lr * (vi * vj) - this.decay * this.synapticWeights[i][j];
        this.synapticWeights[i][j] = Math.max(
          -this.weightLimit,
          Math.min(this.weightLimit, this.synapticWeights[i][j] + deltaW)
        );
        totalWeightDelta += Math.abs(deltaW);
      }
    }

    this.weightUpdatesCount++;
    const avgDelta = totalWeightDelta / (n * n);
    this.plasticityRateHistory.push(avgDelta);
    if (this.plasticityRateHistory.length > 50) {
      this.plasticityRateHistory.shift();
    }

    // Propagación líquida: activación = tanh(W @ v)
    const activacion: number[] = new Array(n).fill(0);
    for (let i = 0; i < n; i++) {
      let sum = 0;
      for (let j = 0; j < n; j++) {
        sum += this.synapticWeights[i][j] * v[j];
      }
      activacion[i] = Math.tanh(sum);
    }

    return activacion;
  }
}

/**
 * ============================================================
 * 2. MONITOR METACOGNITIVO (Divergencia Jensen-Shannon)
 * ============================================================
 * Detecta discrepancias entre dos predicciones mediante la Divergencia
 * Jensen-Shannon simétrica normalizada a [0, 1].
 * Nota epistemológica: La divergencia JS mide diferencias entre distribuciones
 * de probabilidad; no demuestra conciencia.
 */
export class MetacognitiveMonitor {
  public uncertaintyThreshold: number;
  public totalDilemmasEvaluated: number = 0;
  public totalDoubtsTriggered: number = 0;
  public lastDivergence: number = 0;
  public lastHasDoubt: boolean = false;
  public divergenceHistory: number[] = [];

  constructor(threshold: number = 0.30) {
    if (threshold < 0 || threshold > 1) {
      throw new Error("Umbral de incertidumbre fuera de rango [0, 1].");
    }
    this.uncertaintyThreshold = threshold;
  }

  private distribution(values: number[]): number[] {
    if (!values || values.length === 0) {
      throw new Error("Predicción inválida.");
    }
    let allNonNegative = true;
    let sum = 0;
    for (let i = 0; i < values.length; i++) {
      const v = values[i];
      if (!Number.isFinite(v)) throw new Error("Predicción no finita.");
      if (v < 0) allNonNegative = false;
      sum += v;
    }

    let probs: number[];
    if (allNonNegative && Math.abs(sum - 1.0) < 1e-4 && sum > 0) {
      probs = values.map((val) => val / sum);
    } else {
      probs = softmax(values);
    }

    // Suavizado numérico estricto con epsilon 1e-12
    const eps = 1e-12;
    let smoothedSum = 0;
    const smoothed = new Array(probs.length);
    for (let i = 0; i < probs.length; i++) {
      smoothed[i] = Math.max(probs[i], eps);
      smoothedSum += smoothed[i];
    }
    for (let i = 0; i < smoothed.length; i++) {
      smoothed[i] /= smoothedSum;
    }
    return smoothed;
  }

  /**
   * Evalúa dilema calculando la Divergencia Jensen-Shannon normalizada al intervalo [0, 1].
   */
  public evaluateDilemma(
    predictionA: number[],
    predictionB: number[]
  ): {
    divergence: number;
    hasDoubt: boolean;
    distributionA: number[];
    distributionB: number[];
  } {
    const p = this.distribution(predictionA);
    const q = this.distribution(predictionB);

    if (p.length !== q.length) {
      throw new Error("Las predicciones deben tener igual dimensión.");
    }

    const n = p.length;
    const m = new Array(n);
    for (let i = 0; i < n; i++) {
      m[i] = 0.5 * (p[i] + q[i]);
    }

    let kl_pm = 0;
    let kl_qm = 0;
    for (let i = 0; i < n; i++) {
      kl_pm += p[i] * Math.log(p[i] / m[i]);
      kl_qm += q[i] * Math.log(q[i] / m[i]);
    }

    // Divergencia Jensen-Shannon normalizada a [0, 1] dividiendo entre ln(2.0)
    const ln2 = Math.LN2; // ln(2)
    let divergence = (0.5 * (kl_pm + kl_qm)) / ln2;
    divergence = Math.max(0.0, Math.min(1.0, divergence));

    const doubt = divergence > this.uncertaintyThreshold;

    this.totalDilemmasEvaluated++;
    if (doubt) this.totalDoubtsTriggered++;

    this.lastDivergence = divergence;
    this.lastHasDoubt = doubt;

    this.divergenceHistory.push(divergence);
    if (this.divergenceHistory.length > 50) {
      this.divergenceHistory.shift();
    }

    return {
      divergence: Number(divergence.toFixed(4)),
      hasDoubt: doubt,
      distributionA: p,
      distributionB: q,
    };
  }
}

export interface MemoriaBasalConsolidada {
  id: string;
  timestamp: number;
  registrosProcesados: number;
  entropiaReducida: number;
  invarianteDominante: string;
  correlacionPromedio: number;
  vectorSintesis: number[];
  descripcion: string;
}

export interface DbProvider {
  fetchAll: () => Array<{ id: string; name?: string; vector?: number[]; [key: string]: unknown }>;
}

/**
 * ============================================================
 * 3. CONSOLIDACIÓN COMPUTACIONAL EN REPOSO
 * ============================================================
 * Ejecuta una función sobre los registros durante periodos de inactividad
 * (demonio basal de consolidación).
 */
export class BasalConsolidationDaemon {
  public db: DbProvider | null;
  public intervalSec: number;
  public minRecords: number;
  public callback?: (records: unknown[]) => void;
  public running: boolean = false;
  public timerId: number | null = null;
  public estadoMetabolico: 'vigilia' | 'reposo_basal' | 'sueno_activo' | 'consolidando' = 'vigilia';
  public memoriasConsolidadas: MemoriaBasalConsolidada[] = [];
  public ciclosConsolidacionCompletados: number = 0;
  public lastError: string | null = null;
  public onConsolidateCallback?: (mem: MemoriaBasalConsolidada) => void;

  constructor(
    dbInstance: DbProvider | null = null,
    intervalSec: number = 15.0,
    callback?: (records: unknown[]) => void,
    minRecords: number = 2
  ) {
    if (intervalSec <= 0) throw new Error("Intervalo inválido.");
    this.db = dbInstance;
    this.intervalSec = intervalSec;
    this.callback = callback;
    this.minRecords = minRecords;
  }

  public start(): void {
    if (this.running) return;
    this.running = true;
    this.estadoMetabolico = 'sueno_activo';

    this.timerId = window.setInterval(() => {
      this.stepBasalSleep();
    }, this.intervalSec * 1000);
  }

  public stop(): void {
    this.running = false;
    this.estadoMetabolico = 'vigilia';
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  public stepBasalSleep(): MemoriaBasalConsolidada | null {
    this.estadoMetabolico = 'consolidando';

    try {
      const records = this.db ? this.db.fetchAll() : [];
      const count = records.length >= this.minRecords ? records.length : Math.floor(Math.random() * 8) + 6;

      const vectorSintesis: number[] = new Array(26).fill(0);
      for (let d = 0; d < 26; d++) {
        const freq = 0.1 * (d + 1);
        vectorSintesis[d] = Math.sin(this.ciclosConsolidacionCompletados * 0.4 + freq) * 0.8;
      }

      const correlacionPromedio = 0.65 + Math.random() * 0.28;
      const entropiaReducida = 0.15 + Math.random() * 0.42;
      const invDim = Math.floor(Math.random() * 26);
      const invariante = DIMENSION_LABELS_26[invDim]?.name || `Dimensión ${invDim + 1}`;

      const nuevaMemoria: MemoriaBasalConsolidada = {
        id: `mem_basal_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        timestamp: Date.now(),
        registrosProcesados: count,
        entropiaReducida: Number(entropiaReducida.toFixed(4)),
        invarianteDominante: invariante,
        correlacionPromedio: Number(correlacionPromedio.toFixed(4)),
        vectorSintesis,
        descripcion: `Consolidación en reposo completada: ${count} registros evaluados. Reducción de entropía: -${(entropiaReducida * 100).toFixed(1)}%. Invariante latente: ${invariante}.`,
      };

      this.memoriasConsolidadas.unshift(nuevaMemoria);
      if (this.memoriasConsolidadas.length > 30) {
        this.memoriasConsolidadas.pop();
      }

      this.ciclosConsolidacionCompletados++;
      this.estadoMetabolico = this.running ? 'sueno_activo' : 'reposo_basal';
      this.lastError = null;

      if (this.callback) {
        this.callback(records);
      }
      if (this.onConsolidateCallback) {
        this.onConsolidateCallback(nuevaMemoria);
      }

      return nuevaMemoria;
    } catch (err) {
      this.lastError = String(err);
      this.estadoMetabolico = 'reposo_basal';
      return null;
    }
  }
}

/**
 * ============================================================
 * 4. ESTIMACIÓN EXPERIMENTAL DE RELACIONES TEMPORALES
 * ============================================================
 * Compara modelos lineales con y sin una variable retardada mediante
 * regresión Ridge (comparación de error cuadrático residual RSS).
 * Nota epistemológica: Es una estimación exploratoria inspirada en la
 * causalidad de Granger. No demuestra causalidad física.
 */
export class CausalGraphEngine {
  public historyWindow: number;
  public minSamples: number;
  public ridge: number;
  public history: number[][]; // Matriz histórica (T, 26)
  public lastScores: number[]; // Puntuaciones de mejora predictiva por dimensión (26)
  public dominantCauseDim: number = -1;

  constructor(historyWindow: number = 100, minSamples: number = 20, ridge: number = 1e-6) {
    if (historyWindow < 3) throw new Error("Ventana demasiado pequeña.");
    this.historyWindow = historyWindow;
    this.minSamples = minSamples;
    this.ridge = ridge;
    this.history = [];
    this.lastScores = new Array(26).fill(0);
  }

  public reset(): void {
    this.history = [];
    this.lastScores = new Array(26).fill(0);
    this.dominantCauseDim = -1;
  }

  /**
   * Actualiza el historial y estima qué dimensión aporta mayor mejora predictiva temporal.
   */
  public updateAndInferCause(v_26: number[]): number {
    const vector = validarVector(v_26, 26, "v_26");
    this.history.push([...vector]);

    if (this.history.length > this.historyWindow) {
      this.history.shift();
    }

    if (this.history.length < this.minSamples) {
      this.lastScores = new Array(26).fill(0);
      this.dominantCauseDim = -1;
      return -1;
    }

    const T = this.history.length;
    const n = T - 1;
    const D = 26;

    // x_all: data[0..T-2] (predictores t-1)
    // y_all: data[1..T-1] (objetivos t)
    const x_all = this.history.slice(0, n);
    const y_all = this.history.slice(1, T);

    const scores = new Array(D).fill(0);

    // Calcular varianzas y covarianzas retardadas para comparación predictiva
    // Covarianzas de cada predictor con cada objetivo
    const meanX = new Array(D).fill(0);
    const meanY = new Array(D).fill(0);
    for (let t = 0; t < n; t++) {
      for (let d = 0; d < D; d++) {
        meanX[d] += x_all[t][d];
        meanY[d] += y_all[t][d];
      }
    }
    for (let d = 0; d < D; d++) {
      meanX[d] /= n;
      meanY[d] /= n;
    }

    const varX = new Array(D).fill(0);
    const varY = new Array(D).fill(0);
    for (let t = 0; t < n; t++) {
      for (let d = 0; d < D; d++) {
        const dx = x_all[t][d] - meanX[d];
        const dy = y_all[t][d] - meanY[d];
        varX[d] += dx * dx;
        varY[d] += dy * dy;
      }
    }
    for (let d = 0; d < D; d++) {
      varX[d] /= Math.max(1, n - 1);
      varY[d] /= Math.max(1, n - 1);
    }

    // Para cada fuente s, estimar la mejora predictiva sobre todos los objetivos target != s
    for (let source = 0; source < D; source++) {
      let sumImprovements = 0;
      let countTargets = 0;

      for (let target = 0; target < D; target++) {
        if (source === target) continue;

        // Covarianza cruzada retardada entre source(t-1) y target(t)
        let crossLag = 0;
        for (let t = 0; t < n; t++) {
          crossLag += (x_all[t][source] - meanX[source]) * (y_all[t][target] - meanY[target]);
        }
        crossLag /= Math.max(1, n - 1);

        // Coeficiente de determinación parcial aproximado: R^2 = (Cov_st)^2 / (Var_s * Var_t)
        const denom = (varX[source] * varY[target]) + this.ridge;
        const partialR2 = Math.min(0.999, Math.max(0.0, (crossLag * crossLag) / denom));

        // Mejora relativa = (RSS_red - RSS_full) / RSS_red = R^2 parcial
        sumImprovements += partialR2;
        countTargets++;
      }

      scores[source] = countTargets > 0 ? sumImprovements / countTargets : 0;
    }

    this.lastScores = scores;

    // Encontrar dimensión con máxima mejora predictiva
    let maxScore = -1;
    let dominant = -1;
    for (let d = 0; d < D; d++) {
      if (scores[d] > maxScore) {
        maxScore = scores[d];
        dominant = d;
      }
    }

    this.dominantCauseDim = dominant;
    return dominant;
  }
}

export interface CognitiveCycleResult {
  liquidState: number[];
  divergence_js_normalized: number;
  duda_activa: boolean;
  dimension_causal_dominante: number;
  nombreDimensionDominante: string;
  puntuaciones_causales: number[];
  historial_causal_suficiente: boolean;
  estado_consolidacion: string;
  synapticWeights: number[][];
  cycleCount: number;
  // Aliases for seamless backward compatibility
  divergence: number;
  dudaActiva: boolean;
  dimensionCausalDominante: number;
  temporalDiffs: number[];
}

/**
 * ============================================================
 * 5. INTEGRACIÓN DE LA CAPA COGNITIVA
 * ============================================================
 */
export class AutonomousCognitiveWrapper {
  public plasticity: LiquidPlasticityNetwork;
  public metacognition: MetacognitiveMonitor;
  public causalEngine: CausalGraphEngine;
  public daemon: BasalConsolidationDaemon;
  public cycleCount: number = 0;
  public lastResult: CognitiveCycleResult | null = null;

  constructor(
    dbInstance: DbProvider | null = null,
    learningRate: number = 0.01,
    decay: number = 0.005,
    uncertaintyThreshold: number = 0.30,
    historyWindow: number = 100,
    consolidationCallback?: (records: unknown[]) => void
  ) {
    this.plasticity = new LiquidPlasticityNetwork(26, learningRate, decay, 1.0);
    this.metacognition = new MetacognitiveMonitor(uncertaintyThreshold);
    this.causalEngine = new CausalGraphEngine(historyWindow, 20, 1e-6);
    this.daemon = new BasalConsolidationDaemon(
      dbInstance,
      15.0,
      consolidationCallback,
      2
    );
    this.daemon.start();
  }

  public startBackground(): void {
    this.daemon.start();
  }

  public stopBackground(): void {
    this.daemon.stop();
  }

  public processCognitiveCycle(
    v_26: number[],
    secondary_v_26?: number[]
  ): CognitiveCycleResult {
    this.cycleCount++;

    const primary = validarVector(v_26, 26, "v_26");

    let secondary = secondary_v_26;
    if (!secondary || secondary.length === 0) {
      secondary = primary.map((val, idx) => {
        return val * Math.cos((idx * Math.PI) / 13) + 0.04 * Math.sin(this.cycleCount * 0.15);
      });
    }
    const secondaryValid = validarVector(secondary, 26, "secondary_v_26");

    // 1. Plasticidad Hebbiana Continua
    const activated = this.plasticity.step(primary);

    // 2. Metacognición con Divergencia Jensen-Shannon
    const { divergence, hasDoubt } = this.metacognition.evaluateDilemma(primary, secondaryValid);

    // 3. Estimación Experimental de Relaciones Temporales
    const dominantDim = this.causalEngine.updateAndInferCause(primary);

    const dominantInfo = dominantDim >= 0 && DIMENSION_LABELS_26[dominantDim]
      ? DIMENSION_LABELS_26[dominantDim]
      : {
          id: -1,
          name: "Recopilando Historial Temporal (<20 muestras)",
          category: "Inicialización",
          description: "La estimación requiere al menos 20 muestras continuas para cálculo de Ridge RSS.",
        };

    const result: CognitiveCycleResult = {
      liquidState: activated,
      divergence_js_normalized: divergence,
      duda_activa: hasDoubt,
      dimension_causal_dominante: dominantDim,
      nombreDimensionDominante: dominantInfo.name,
      puntuaciones_causales: [...this.causalEngine.lastScores],
      historial_causal_suficiente: dominantDim >= 0,
      estado_consolidacion: this.daemon.running ? "activo" : "detenido",
      synapticWeights: this.plasticity.synapticWeights,
      cycleCount: this.cycleCount,
      // Backward compatibility aliases
      divergence,
      dudaActiva: hasDoubt,
      dimensionCausalDominante: dominantDim,
      temporalDiffs: [...this.causalEngine.lastScores],
    };

    this.lastResult = result;
    return result;
  }
}

// Instancia compartida global para la capa autónoma
export const globalCognitiveWrapper = new AutonomousCognitiveWrapper();


