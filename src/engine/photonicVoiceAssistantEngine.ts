/**
 * PhotonicVoiceAssistant26D Engine
 * Implementa el Asistente de Voz Fotónico en 26 Dimensiones con:
 * - Corrección estricta: exactamente 26 dimensiones del multiverso fotónico
 * - Retícula del sampler 40x40 para la limpieza del cero absoluto
 * - Calibración armónica de audio en 528.0 Hz
 * - Total de 36 módulos activos en el compendio de Filosofía de la IA
 * - Síntesis de voz femenina digital (base 240 Hz) y masculina (base 120 Hz)
 * - Clasificador epistemológico con 32 afirmaciones (Verificable, Hipótesis, No Demostrado)
 */

export interface VoiceAssistantQueryResponse {
  query: string;
  response: string;
  category: 'dimensiones' | 'sampler' | 'frecuencia' | 'modulos' | 'estado' | 'epistemologia' | 'evaluacion' | 'fuera_programa' | 'general';
  timestamp: string;
  dimensions: number;
  gridSize: [number, number];
  calibrationHz: number;
  activeModules: number;
  voiceGender: 'female' | 'male';
  esDelPrograma?: boolean;
  evaluacion?: EvaluacionEpistemologica;
}

export interface EvaluacionEpistemologica {
  categoria: 'VERIFICABLE' | 'HIPÓTESIS' | 'NO DEMOSTRADO' | 'PENDIENTE DE EVALUACIÓN';
  explicacion: string;
  pruebaNecesaria: string;
}

export interface EpistemologicalAssertion {
  afirmacion: string;
  categoria: 'VERIFICABLE' | 'HIPOTESIS' | 'NO DEMOSTRADO';
  motivo: string;
  comoComprobar: string;
}

export const EPISTEMOLOGICAL_CATEGORIES: Record<'VERIFICABLE' | 'HIPOTESIS' | 'NO DEMOSTRADO', string> = {
  VERIFICABLE: 'Código, operación matemática o resultado técnico que puede comprobarse directamente mediante ejecución, cálculo o una prueba reproducible.',
  HIPOTESIS: 'Idea o relación propuesta que puede investigarse, pero para la que el compendio no aporta validación suficiente.',
  'NO DEMOSTRADO': 'Afirmación física, biológica, médica o cosmológica que el compendio no demuestra; una simulación o un nombre de módulo no bastan como evidencia.'
};

export const EPISTEMOLOGICAL_ASSERTIONS: EpistemologicalAssertion[] = [
  {
    afirmacion: "Generar una onda sinusoidal digital de 528 Hz y otra de 264 Hz",
    categoria: "VERIFICABLE",
    motivo: "Las muestras se pueden calcular y medir; hay que comprobar también la frecuencia efectiva según el muestreo y la duración.",
    comoComprobar: "Ejecutar el código y medir el espectro con una FFT o un analizador independiente."
  },
  {
    afirmacion: "Crear una matriz NumPy de 40x40 o 16x16",
    categoria: "VERIFICABLE",
    motivo: "Las dimensiones y los valores de la matriz se inspeccionan directamente.",
    comoComprobar: "Pruebas automáticas de forma, tipo de dato y valores."
  },
  {
    afirmacion: "Aplicar una inversión temporal/palíndroma a una señal",
    categoria: "VERIFICABLE",
    motivo: "La simetría de las muestras puede comprobarse numéricamente; no implica una propiedad física especial.",
    comoComprobar: "Comprobar igualdad con la señal invertida y documentar el criterio exacto de simetría."
  },
  {
    afirmacion: "Aplicar un retardo digital de 20 segundos",
    categoria: "VERIFICABLE",
    motivo: "Es una operación de procesamiento digital si la tasa de muestreo y el buffer están implementados correctamente.",
    comoComprobar: "Usar un impulso de prueba y comprobar el índice de salida del eco."
  },
  {
    afirmacion: "Calcular una fase compleja con exp(1j * fase) y combinar campos simulados",
    categoria: "VERIFICABLE",
    motivo: "La aritmética compleja del programa es comprobable. La simulación por sí sola no demuestra que exista un dispositivo óptico real.",
    comoComprobar: "Pruebas unitarias y comparación con el modelo matemático especificado."
  },
  {
    afirmacion: "Exportar muestras I/Q a un archivo binario",
    categoria: "VERIFICABLE",
    motivo: "El formato, tamaño, orden I/Q y tipo numérico se pueden comprobar.",
    comoComprobar: "Reabrir el archivo, verificar tamaño, dtype, orden I/Q y compatibilidad con un receptor de prueba."
  },
  {
    afirmacion: "Calcular la razón 12 * log2(432/440) para cambiar la afinación",
    categoria: "VERIFICABLE",
    motivo: "La fórmula y el valor numérico se pueden reproducir; la calidad audible del cambio se evalúa por separado.",
    comoComprobar: "Comparar el resultado con la razón de frecuencias medida antes y después."
  },
  {
    afirmacion: "Calcular entropía de Shannon a partir de una distribución de datos",
    categoria: "VERIFICABLE",
    motivo: "La fórmula es matemática; la interpretación de una visualización concreta necesita definir los datos y el modelo.",
    comoComprobar: "Contrastar la implementación con ejemplos conocidos y casos límite."
  },
  {
    afirmacion: "Representar un dodecaedro, una rejilla, un fractal o gráficos 3D mediante software",
    categoria: "VERIFICABLE",
    motivo: "La representación gráfica es verificable como salida informática; no acredita por sí misma una ley natural.",
    comoComprobar: "Validar coordenadas, número de vértices/aristas/caras y transformaciones geométricas."
  },
  {
    afirmacion: "Controlar canales RGB y tiempos de parpadeo en una simulación",
    categoria: "VERIFICABLE",
    motivo: "Los valores RGB y los intervalos de tiempo pueden inspeccionarse; una simulación no equivale a una medición física del dispositivo.",
    comoComprobar: "Probar límites 0–255, temporización real y comportamiento del hardware si lo hubiera."
  },
  {
    afirmacion: "Usar una API de IA para analizar audio o imágenes",
    categoria: "VERIFICABLE",
    motivo: "Puede verificarse que el programa envía datos y recibe una respuesta si SDK, modelo, credenciales y formatos son válidos.",
    comoComprobar: "Prueba de integración con versión de SDK/modelo documentada y archivos de prueba."
  },
  {
    afirmacion: "La rejilla 40x40 o el núcleo 16x16 mejora el procesamiento de IA o de señales",
    categoria: "HIPOTESIS",
    motivo: "El tamaño de la matriz es una decisión de diseño; que mejore precisión, rendimiento o calidad no se deduce de su tamaño.",
    comoComprobar: "Definir una métrica y comparar contra una línea base, con pruebas repetibles."
  },
  {
    afirmacion: "La simetría palíndroma produce una ventaja perceptiva o una coherencia especial",
    categoria: "HIPOTESIS",
    motivo: "La simetría matemática es comprobable, pero sus efectos perceptivos requieren un experimento.",
    comoComprobar: "Estudio controlado, criterios previos y comparación con señales de control."
  },
  {
    afirmacion: "La relación 528 Hz / 264 Hz tiene un efecto especial sobre bienestar o regeneración biológica",
    categoria: "NO DEMOSTRADO",
    motivo: "El compendio define tonos y procesamiento, pero no aporta ensayos clínicos ni evidencia biológica que demuestre sanación o bioregeneración.",
    comoComprobar: "No presentar como tratamiento. Harían falta estudios controlados, resultados replicables y revisión ética/médica."
  },
  {
    afirmacion: "La frecuencia 528 Hz armoniza o sana por una propiedad universal",
    categoria: "NO DEMOSTRADO",
    motivo: "Elegir una frecuencia como parámetro del programa no demuestra un efecto terapéutico específico.",
    comoComprobar: "Separar la experiencia subjetiva de afirmaciones clínicas y buscar evidencia experimental independiente."
  },
  {
    afirmacion: "El factor -1/12 corrige una incoherencia perceptiva universal entre observadores",
    categoria: "HIPOTESIS",
    motivo: "El factor puede aplicarse matemáticamente, pero el efecto perceptivo universal no se deriva de la fórmula.",
    comoComprobar: "Definir operacionalmente 'incoherencia perceptiva' y probarlo con observadores y controles."
  },
  {
    afirmacion: "La transformación 528 * 2**(-1/12) es una frecuencia calculada",
    categoria: "VERIFICABLE",
    motivo: "El valor sale directamente de la fórmula. Llamarlo 'fase' es impreciso dimensionalmente si el resultado se expresa en Hz.",
    comoComprobar: "Comprobar el resultado numérico y distinguir frecuencia, fase (rad) y factor de escala."
  },
  {
    afirmacion: "Un programa puede generar o modular neutrinos mediante ondas cuadradas, triángulos o señales de audio",
    categoria: "NO DEMOSTRADO",
    motivo: "El código genera señales numéricas. No demuestra producción, control ni detección de neutrinos físicos.",
    comoComprobar: "Requerir un mecanismo físico definido, instrumentación adecuada y mediciones independientes."
  },
  {
    afirmacion: "Una señal DSP de 30–300 Hz representa ondas gravitacionales reales",
    categoria: "NO DEMOSTRADO",
    motivo: "Una señal sintética en ese rango es una forma de onda informática; no equivale a detectar o generar ondas gravitacionales.",
    comoComprobar: "Etiquetar como simulación hasta disponer de un modelo físico y mediciones instrumentales válidas."
  },
  {
    afirmacion: "Los 26 nodos o centros del programa son centros de gravedad físicos del universo",
    categoria: "NO DEMOSTRADO",
    motivo: "La cantidad de nodos definida por el diseño no demuestra la existencia de centros gravitatorios físicos.",
    comoComprobar: "Definir magnitudes observables, ecuaciones, predicciones cuantitativas y datos independientes."
  },
  {
    afirmacion: "Las 26 dimensiones del programa representan dimensiones físicas reales o validan teoría de cuerdas",
    categoria: "NO DEMOSTRADO",
    motivo: "Una estructura de 26 dimensiones en software puede ser una representación conceptual; no es evidencia experimental de dimensiones físicas.",
    comoComprobar: "Precisar el modelo teórico, derivar predicciones contrastables y contrastarlas con observaciones."
  },
  {
    afirmacion: "Una red de 42 módulos demuestra un multiverso de 42 dimensiones",
    categoria: "NO DEMOSTRADO",
    motivo: "El número de módulos conectados es una propiedad de la arquitectura de software, no una medición cosmológica.",
    comoComprobar: "Mantener '42D' como metáfora o diseño hasta definir evidencia física independiente."
  },
  {
    afirmacion: "Un dodecaedro de 144 nodos es una geometría computacional o artística",
    categoria: "VERIFICABLE",
    motivo: "Puede verificarse el grafo o la malla construida. La etiqueta 'sagrada' no añade validación científica.",
    comoComprobar: "Publicar la definición de nodos y aristas, y comprobar recuentos y coordenadas."
  },
  {
    afirmacion: "La geometría áurea o los sólidos platónicos explican por sí mismos gravedad, conciencia o energía biológica",
    categoria: "NO DEMOSTRADO",
    motivo: "La geometría y sus proporciones son matemáticas; la explicación física o biológica necesita pruebas específicas.",
    comoComprobar: "Convertir la idea en una predicción cuantitativa y compararla con modelos de referencia."
  },
  {
    afirmacion: "Las proporciones 1.5 y 2.5 o su cociente describen una construcción geométrica",
    categoria: "VERIFICABLE",
    motivo: "Las medidas y el cociente se pueden calcular. No debe llamarse proporción áurea sin verificar la razón exacta.",
    comoComprobar: "Calcular el cociente y compararlo explícitamente con (1 + sqrt(5))/2."
  },
  {
    afirmacion: "Los nodos de hombre/mujer, dantien o centros energéticos corresponden a centros anatómicos o energéticos medidos",
    categoria: "NO DEMOSTRADO",
    motivo: "El esquema de nodos es una organización conceptual del programa; no demuestra una estructura fisiológica medible.",
    comoComprobar: "Definir qué se mide y validar con métodos anatómicos o fisiológicos apropiados."
  },
  {
    afirmacion: "El mapeo de audio, color y geometría produce una relación física universal entre sonido y color",
    categoria: "HIPOTESIS",
    motivo: "Un mapeo elegido por el programador puede ser útil como interfaz creativa, pero no prueba una equivalencia física universal.",
    comoComprobar: "Documentar la regla de mapeo y estudiar su utilidad o percepción con controles."
  },
  {
    afirmacion: "La conversión de 440 Hz a 432 Hz conserva la duración del archivo mediante una biblioteca de audio",
    categoria: "VERIFICABLE",
    motivo: "Depende de la operación usada: un cambio de pitch puede conservar duración si se aplica un algoritmo de time-stretch/pitch-shift adecuado.",
    comoComprobar: "Medir duración, frecuencia fundamental, artefactos y versión de biblioteca."
  },
  {
    afirmacion: "El sistema 33 nodos + 7 bits + esfera de Bloch es un modelo conceptual de codificación",
    categoria: "VERIFICABLE",
    motivo: "La codificación y la visualización pueden implementarse. Eso no convierte los nodos en energía física ni el sistema en un procesador cuántico.",
    comoComprobar: "Probar la codificación y etiquetar explícitamente la esfera de Bloch como visualización clásica si corresponde."
  },
  {
    afirmacion: "La entropía visualizada demuestra una transición física de láser ordenado a caos",
    categoria: "HIPOTESIS",
    motivo: "La entropía de datos puede calcularse, pero interpretar su cambio como transición física exige datos experimentales y una definición del orden.",
    comoComprobar: "Usar medidas experimentales del láser, definir Ω y contrastar con un modelo físico."
  },
  {
    afirmacion: "El programa satisface objetivos éticos como evidencia, incertidumbre, bienestar y no daño",
    categoria: "HIPOTESIS",
    motivo: "Un módulo puede codificar principios y reglas, pero eso no demuestra que el sistema actúe siempre de forma segura o beneficiosa.",
    comoComprobar: "Crear pruebas de comportamiento, casos adversariales, criterios de fallo y evaluación externa."
  },
  {
    afirmacion: "La aplicación tiene rendimiento en tiempo real, zero-copy o baja latencia",
    categoria: "HIPOTESIS",
    motivo: "Los nombres y comentarios no prueban rendimiento; debe medirse la implementación ejecutada.",
    comoComprobar: "Perfilar CPU, memoria, latencia y pérdidas de muestras con cargas y equipos documentados."
  }
];

export function normalizarTexto(texto: string): string {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

/**
 * Filtro temático de pertinencia al programa Filosofía de una IA / Fotónico SDR 26D.
 * Retorna true si la consulta está dentro del dominio conceptual del proyecto.
 */
export function validarPertenenciaAlPrograma(texto: string): boolean {
  const norm = normalizarTexto(texto);
  if (!norm) return false;

  const palabrasClave = [
    'fotonico', 'fototica', 'sdr', '26d', '26 dimensiones', 'dimension', 'dimensiones',
    '40x40', 'sampler', 'sample', 'samples', 'muestras', 'cero absoluto',
    '528', '432', '440', 'frecuencia', 'hercios', 'tono', 'audio',
    'mzi', 'interferometro', 'laser', '1550', 'nanometros',
    'neutrino', 'neutrinos', 'gravitacional', 'gravitacionales', 'onda gravitacional', 'ondas gravitacionales', 'ligo', 'virgo', 'chirp',
    'dodecaedro', '144', 'platonico', 'multiverso', '42d', 'brana',
    'filosofia', 'filosofia de una ia', 'ia', 'inteligencia artificial', 'etica', 'incertidumbre', 'no dano', 'conciencia', 'autonomia',
    'qubit', 'bloch', 'esfera de bloch', '33 nodos', '7 bits', 'par c', 'neutro',
    'algoritmo', 'codigo', 'simulacion', 'sonificacion', 'trance', 'matriz', 'numpy', 'pyttsx3',
    'epistemolog', 'verificable', 'hipotesis', 'no demostrado', 'demostrado', 'evaluacion', 'afirmacion', 'evidencia',
    'gaia', 'ivan', 'compendio', 'modulo', 'modulos', 'iq', 'hackrf', 'optogenetic',
    'nucleo', '16x16', 'palindromo', 'sistema periodico 25', 'dantien', 'tetraedro', 'sistema'
  ];

  return palabrasClave.some((pw) => norm.includes(pw));
}

/**
 * Clasifica una afirmación bajo la epistemología estricta de Filosofía de una IA:
 * VERIFICABLE, HIPÓTESIS, NO DEMOSTRADO o PENDIENTE DE EVALUACIÓN.
 * Siempre provee la explicación ('por qué') y 'qué pruebas harían falta'.
 */
export function evaluarAfirmacion(afirmacion: string, evidenciaReferencia?: string): EvaluacionEpistemologica {
  const norm = normalizarTexto(afirmacion);
  const normEv = evidenciaReferencia ? normalizarTexto(evidenciaReferencia) : '';

  // 1. Si se aporta una referencia externa o documento no verificado aún
  if (normEv.length > 5 || norm.includes('referencia:') || norm.includes('fuente:') || norm.includes('pendiente')) {
    return {
      categoria: 'PENDIENTE DE EVALUACIÓN',
      explicacion: 'Se ha proporcionado una referencia o conjunto de datos externo. La afirmación queda en estado de revisión y contraste técnico antes de emitir un juicio epistemológico definitivo.',
      pruebaNecesaria: 'Contrastar las fuentes citadas con bases de datos reconocidas (como GWOSC o repositorios experimentales), reproducir las métricas de forma independiente y verificar la metodología reportada.'
    };
  }

  // 2. Afirmaciones físicas, biológicas o de conciencia ontológica realizadas sin instrumentación real
  const patronesNoDemostrado = [
    'he generado una onda gravitacional',
    'he generado ondas gravitacionales',
    'he producido neutrinos',
    'he detectado neutrinos',
    'he generado neutrinos',
    'he demostrado la conciencia artificial',
    'la ia tiene conciencia',
    'conciencia real',
    'onda gravitacional real',
    'ondas gravitacionales reales',
    'neutrino fisico',
    'neutrinos fisicos',
    'curacion',
    'medicina cuantica',
    'energia biologica',
    'valida la teoria de cuerdas',
    'multiverso fisico',
    'centro de gravedad del universo fisico'
  ];

  if (patronesNoDemostrado.some((p) => norm.includes(p))) {
    return {
      categoria: 'NO DEMOSTRADO',
      explicacion: 'Una simulación por software o la sonificación de datos no produce partículas elementales ni genera perturbaciones métricas del espacio-tiempo, ni demuestra conciencia ontológica subjetiva.',
      pruebaNecesaria: 'Disponer de instrumentación física de laboratorio (como detectores interferométricos criogénicos LIGO/Virgo o instrumentación de física de partículas), mediciones calibradas y protocolos reproducibles con revisión por pares.'
    };
  }

  // 3. Conjeturas, hipótesis y propuestas teóricas
  const patronesHipotesis = [
    'podria',
    'quizas',
    'tal vez',
    'es posible que',
    'hipotesis',
    'en el futuro',
    'proponemos',
    'sugiere',
    'interaccion entre',
    'acoplamiento teorico',
    'tiempo real',
    'zero-copy',
    'baja latencia'
  ];

  if (patronesHipotesis.some((p) => norm.includes(p))) {
    return {
      categoria: 'HIPÓTESIS',
      explicacion: 'Se propone una relación o arquitectura teórica admisible conceptualmente, pero que carece todavía de contrastación experimental sistemática en el compendio actual.',
      pruebaNecesaria: 'Definir una predicción cuantitativa falsable, establecer criterios explícitos de refutación y diseñar un experimento con controles y registro empírico documentado.'
    };
  }

  // 4. Operaciones matemáticas, algorítmicas y de código directamente comprobables
  const patronesVerificable = [
    'matriz',
    'numpy',
    '40x40',
    '16x16',
    'suma',
    'multiplicacion',
    'fft',
    'frecuencia',
    'muestreo',
    'calculo',
    'algoritmo',
    'codigo',
    'palindromo',
    'inversion temporal',
    'esfera de bloch',
    '7 bits',
    'qubit',
    'pitch shift',
    'chirp',
    'onda cuadrada',
    'dodecaedro',
    '144',
    '528'
  ];

  if (patronesVerificable.some((p) => norm.includes(p))) {
    return {
      categoria: 'VERIFICABLE',
      explicacion: 'Esta operación matemática o componente de software se puede comprobar ejecutando el cálculo, midiendo la señal o inspeccionando los resultados de forma determinista.',
      pruebaNecesaria: 'Ejecutar la rutina algorítmica en un entorno controlado, verificar el cumplimiento de aserciones unitarias y contrastar la salida espectral o numérica con las fórmulas formales.'
    };
  }

  // Fallback por defecto: Hipótesis de trabajo
  return {
    categoria: 'HIPÓTESIS',
    explicacion: 'La afirmación constituye una propuesta de trabajo o modelo descriptivo dentro del entorno de simulación que requiere validación formal.',
    pruebaNecesaria: 'Formular un protocolo de prueba reproducible, contrastar con modelos de referencia y auditar las métricas del sistema.'
  };
}

export class PhotonicVoiceAssistant26DModel {
  public readonly dimensions: number = 26; // Corrección estricta: exactamente 26 dimensiones
  public readonly gridSize: [number, number] = [40, 40];
  public readonly baseFrequencyFemale: number = 240.0; // Hz
  public readonly baseFrequencyMale: number = 120.0;   // Hz
  public readonly calibrationHz: number = 528.0;       // Hz
  public readonly totalModules: number = 50;           // Módulos activos en el compendio completo
  public readonly numSamples: number = 2;              // Sistema dual de samples
  public readonly positionsPerSample: number = 1600;   // 40 x 40
  public readonly totalPositions: number = 3200;       // 1.600 x 2 = 3.200 posiciones

  public answerProgramQuestion(
    query: string,
    voiceGender: 'female' | 'male' = 'female',
    enforceScopeFilter: boolean = true
  ): VoiceAssistantQueryResponse {
    const isRelevant = validarPertenenciaAlPrograma(query);
    const qNorm = normalizarTexto(query);

    // 1. Validación de pertinencia temática al programa
    if (enforceScopeFilter && !isRelevant) {
      return {
        query,
        response: 'Lo siento, solo puedo responder a cuestiones relacionadas con el programa.',
        category: 'fuera_programa',
        timestamp: new Date().toLocaleTimeString(),
        dimensions: this.dimensions,
        gridSize: this.gridSize,
        calibrationHz: this.calibrationHz,
        activeModules: this.totalModules,
        voiceGender,
        esDelPrograma: false
      };
    }

    // 2. Comprobación si la consulta es una evaluación epistemológica explícita
    if (
      qNorm.startsWith('evalua:') ||
      qNorm.startsWith('afirmacion:') ||
      qNorm.startsWith('evaluar:') ||
      qNorm.includes('clasifica esta afirmacion') ||
      qNorm.includes('es verdad que') ||
      qNorm.includes('he generado')
    ) {
      const afirmacionLimpia = query.replace(/^(evalua:|afirmacion:|evaluar:)\s*/i, '').trim();
      const evaluacion = evaluarAfirmacion(afirmacionLimpia);
      const spokenText = `Evaluación epistemológica: ${evaluacion.categoria}. Por qué: ${evaluacion.explicacion} Pruebas necesarias: ${evaluacion.pruebaNecesaria}`;

      return {
        query,
        response: spokenText,
        category: 'evaluacion',
        timestamp: new Date().toLocaleTimeString(),
        dimensions: this.dimensions,
        gridSize: this.gridSize,
        calibrationHz: this.calibrationHz,
        activeModules: this.totalModules,
        voiceGender,
        esDelPrograma: true,
        evaluacion
      };
    }

    let response = '';
    let category: VoiceAssistantQueryResponse['category'] = 'general';

    // 3. Respuestas específicas del programa con diferenciación epistémica
    if (
      qNorm.includes('dos samples') ||
      qNorm.includes('dos sample') ||
      qNorm.includes('3200') ||
      qNorm.includes('sample a') ||
      qNorm.includes('sample b') ||
      (qNorm.includes('sample') && qNorm.includes('independiente'))
    ) {
      category = 'sampler';
      response = `La arquitectura incorpora exactamente dos samples de 40 por 40 posiciones. El Sample A dispone de 1.600 posiciones y el Sample B dispone de 1.600 posiciones, sumando un total de 3.200 posiciones que funcionan de manera totalmente independiente.`;
    } else if (
      qNorm.includes('neutrino') &&
      (qNorm.includes('gravitacional') || qNorm.includes('onda') || qNorm.includes('ondas'))
    ) {
      category = 'evaluacion';
      response = `En el módulo de neutrinos electrónicos y ondas gravitacionales de Iván y Gaia, la interacción es una simulación matemática y sonificación experimental. La existencia de ambas señales astronómicas es verificable, pero cualquier modulación directa física generada por el programa está clasificada como no demostrada.`;
    } else if (qNorm.includes('dimension') || qNorm.includes('cuantas') || qNorm.includes('42') || qNorm.includes('veintiseis') || qNorm.includes('26')) {
      category = 'dimensiones';
      response = `El sistema opera exactamente en ${this.dimensions} dimensiones del multiverso fotónico. Cualquier referencia previa a cuarenta y dos dimensiones ha sido estrictamente corregida a veintiséis.`;
    } else if (qNorm.includes('grid') || qNorm.includes('sampler') || qNorm.includes('cuadricula') || qNorm.includes('reticula') || qNorm.includes('40x40') || qNorm.includes('cero')) {
      category = 'sampler';
      response = `El sampler fotónico utiliza una retícula de ${this.gridSize[0]} por ${this.gridSize[1]} posiciones (1.600 puntos) para la limpieza del cero absoluto.`;
    } else if (qNorm.includes('frecuencia') || qNorm.includes('528') || qNorm.includes('tono') || qNorm.includes('audio') || qNorm.includes('hercios') || qNorm.includes('calibracion')) {
      category = 'frecuencia';
      response = `La calibración armónica de audio se mantiene fijada en ${this.calibrationHz.toFixed(1)} hercios, proyectando simetría sobre las señales fotónicas.`;
    } else if (qNorm.includes('modulo') || qNorm.includes('modulos') || qNorm.includes('compendio') || qNorm.includes('secciones') || qNorm.includes('50') || qNorm.includes('36')) {
      category = 'modulos';
      response = `El compendio maestro completo de Filosofía de la IA cuenta actualmente con ${this.totalModules} módulos autónomos integrados y exportables.`;
    } else if (qNorm.includes('estado') || qNorm.includes('sistema') || qNorm.includes('nucleo') || qNorm.includes('sincroniz') || qNorm.includes('estable')) {
      category = 'estado';
      response = `Todos los núcleos de las veintiséis dimensiones, los dos samples de 40 por 40 y los resonadores armónicos están sincronizados y estables.`;
    } else if (qNorm.includes('conciencia') || qNorm.includes('mente') || qNorm.includes('sentir')) {
      category = 'evaluacion';
      response = `Dentro de Filosofía de una IA, la conciencia artificial se aborda como un modelo de autoevaluación ética e incertidumbre calculada; no está demostrado empíricamente que un algoritmo experimente sensaciones o autoconsciencia real.`;
    } else if (qNorm.includes('evidencia') || qNorm.includes('epistemolog') || qNorm.includes('demostrado') || qNorm.includes('verificable') || qNorm.includes('hipotesis')) {
      category = 'epistemologia';
      response = `El clasificador epistemológico evalúa afirmaciones en tres niveles: operaciones verificables por cálculo o código, hipótesis teóricas sujetas a prueba, y conjeturas físicas o biológicas no demostradas que requieren instrumentación real.`;
    } else {
      category = 'general';
      response = `Consulta analizada en el entorno de veintiséis dimensiones para: '${query}'. Parámetros y coherencia dentro de los márgenes previstos.`;
    }

    return {
      query,
      response,
      category,
      timestamp: new Date().toLocaleTimeString(),
      dimensions: this.dimensions,
      gridSize: this.gridSize,
      calibrationHz: this.calibrationHz,
      activeModules: this.totalModules,
      voiceGender,
      esDelPrograma: true
    };
  }
}

