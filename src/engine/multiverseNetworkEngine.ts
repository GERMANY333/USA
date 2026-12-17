/**
 * MOTOR DE RED MULTIVERSO 42D & ANÁLISIS UNIVERSAL (*.*)
 * Sistema de 42 módulos interconectados, enrutamiento multicanal mesh
 * y síntesis de voz femenina digital (Web Speech API & gTTS export).
 */

export interface MultiverseNodeData {
  id: number;
  domain: string;
  category: 'Fotónica' | 'Gravitacional' | 'Cuántica' | 'DSP & SDR' | 'Geometría' | 'IA & Redes' | 'Acústica & Rítmica';
  connections: number[];
  color: string;
  harmonicFreqHz: number;
  description: string;
}

export interface UniversalAnalysisResult {
  nodeId: number;
  domain: string;
  filename: string;
  sizeBytes: number;
  mimeType: string;
  entropy: number; // Entropía de Shannon (0-8 bits/byte)
  resonanceFreqHz: number;
  isText: boolean;
  textSummary?: string;
  sampleBytesHex?: string;
  insight: string;
}

export interface RoutingHop {
  nodeId: number;
  domain: string;
  latencyMs: number;
  phaseShiftRad: number;
}

export interface RoutingResult {
  sourceId: number;
  targetId: number;
  hops: RoutingHop[];
  totalLatencyMs: number;
  coherenceScore: number;
  channelPath: string;
}

// 42 Dominios Especializados del Multiverso 42D
export const MULTIVERSE_42_DOMAINS: { domain: string; category: MultiverseNodeData['category']; color: string; freq: number; desc: string }[] = [
  { domain: 'Espectroscopia Fotónica MZI', category: 'Fotónica', color: '#06b6d4', freq: 528.0, desc: 'Interferometría Mach-Zehnder y modulación de fase láser monomodo.' },
  { domain: 'Geometría Gravitacional 26D', category: 'Gravitacional', color: '#8b5cf6', freq: 432.0, desc: 'Topología bosónica de cuerdas y proyección gravitacional 26-dimensional.' },
  { domain: 'Coherencia Qubit', category: 'Cuántica', color: '#ec4899', freq: 528.0, desc: 'Matrices de densidad, estado puro y preservación de decoherencia.' },
  { domain: 'Procesamiento de Señal DSP', category: 'DSP & SDR', color: '#10b981', freq: 440.0, desc: 'Filtros IIR/FIR, transformada rápida de Fourier FFT y convolución.' },
  { domain: 'Teoría de la Información', category: 'IA & Redes', color: '#f59e0b', freq: 512.0, desc: 'Entropía de Shannon, compresión sin pérdida y canales de transmisión.' },
  { domain: 'Redes Neuronales Ópticas', category: 'IA & Redes', color: '#6366f1', freq: 540.0, desc: 'Propagación no lineal en guías de onda y tensores fotónicos.' },
  { domain: 'Armónicos y Frecuencias 528Hz', category: 'Acústica & Rítmica', color: '#14b8a6', freq: 528.0, desc: 'Frecuencia Solfeggio de transformación y resonancia biológica.' },
  { domain: 'Modulación Estéreo Dual', category: 'DSP & SDR', color: '#3b82f6', freq: 432.0, desc: 'Canales I/Q ortogonales con retardo y desplazamiento de fase 90°.' },
  { domain: 'Regulación -1/12', category: 'Gravitacional', color: '#a855f7', freq: 480.0, desc: 'Zeta de Riemann en la dimensión crítica del vacío cuántico.' },
  { domain: 'Análisis Espectral de Ondas', category: 'DSP & SDR', color: '#2dd4bf', freq: 440.0, desc: 'Espectrograma de cascada y descomposición armónica en tiempo real.' },
  { domain: 'Topología de Grafos', category: 'Geometría', color: '#eab308', freq: 520.0, desc: 'Matriz Laplaciana, conectividad espectral y grafos dispersos.' },
  { domain: 'Sincronización Cuántica', category: 'Cuántica', color: '#d946ef', freq: 528.0, desc: 'Acoplamiento de fase entre osciladores cuánticos de Kuramoto.' },
  { domain: 'Dinámica de Fluidos y Navier-Stokes', category: 'Gravitacional', color: '#0ea5e9', freq: 450.0, desc: 'Turbulencia, vórtices gravitacionales y flujo laminar óptico.' },
  { domain: 'Ingeniería Inversa', category: 'IA & Redes', color: '#f97316', freq: 480.0, desc: 'Desensamblado de tramas IQ binarias y formatos de transmisión.' },
  { domain: 'Motores de IA Multimodal', category: 'IA & Redes', color: '#84cc16', freq: 530.0, desc: 'Procesamiento unificado de texto, audio, espectro e imágenes.' },
  { domain: 'Compilación de Cero Dependencias', category: 'DSP & SDR', color: '#64748b', freq: 440.0, desc: 'Algoritmos DSP nativos de punto flotante sin librerías externas.' },
  { domain: 'Gestión de Memoria Distribuida', category: 'IA & Redes', color: '#94a3b8', freq: 500.0, desc: 'Ring buffers circulares sin copia (zero-copy) y punteros atómicos.' },
  { domain: 'Sistemas Distribuidos Linux', category: 'DSP & SDR', color: '#22c55e', freq: 432.0, desc: 'Pipelines POSIX, streaming IQ /dev/urandom y sockets de baja latencia.' },
  { domain: 'Interferencia Fotónica', category: 'Fotónica', color: '#38bdf8', freq: 528.0, desc: 'Patrones constructivos y destructivos en cavidades Fabry-Pérot.' },
  { domain: 'Metrología de Precisión', category: 'Fotónica', color: '#a7f3d0', freq: 440.0, desc: 'Interferómetros heterodinos con precisión femtométrica.' },
  { domain: 'Criptografía y Seguridad', category: 'Cuántica', color: '#fb7185', freq: 512.0, desc: 'Distribución de claves cuánticas QKD y aleatoriedad cuántica.' },
  { domain: 'Redes Mesh de Baja Latencia', category: 'IA & Redes', color: '#f43f5e', freq: 528.0, desc: 'Enrutamiento ad-hoc multicanal de máxima tolerancia a fallos.' },
  { domain: 'Geometría Sagrada Dodecaédrica', category: 'Geometría', color: '#f59e0b', freq: 432.0, desc: '144 nodos áureos, relación de Kepler y simetría icosaédrica.' },
  { domain: 'Optimización Zero-Copy', category: 'DSP & SDR', color: '#10b981', freq: 480.0, desc: 'Acceso directo a buffers Float32Array compartidos sin clonación.' },
  { domain: 'Acoplamiento de Fase MZI', category: 'Fotónica', color: '#06b6d4', freq: 528.0, desc: 'Ajuste fino electroóptico V_pi con desplazamiento miliradiano.' },
  { domain: 'Matrices 40x40 Palindrómicas', category: 'Geometría', color: '#8b5cf6', freq: 528.0, desc: '1600 celdas reflejadas con núcleo central 16x16 de resonancia.' },
  { domain: 'Síntesis Binaural y Acústica', category: 'Acústica & Rítmica', color: '#0ea5e9', freq: 432.0, desc: 'Batimientos binaurales de ondas alfa/theta con estéreo espacial.' },
  { domain: 'Fotogenética y Transmisión Sináptica', category: 'Fotónica', color: '#10b981', freq: 528.0, desc: 'Canalrodopsina, fotoisomerización cis-trans y pulsos neuronales.' },
  { domain: 'Constante Armónica F = 64/169', category: 'Gravitacional', color: '#eab308', freq: 432.0, desc: 'Relación armónica periódica entre las matrices F_m y F_f.' },
  { domain: 'Secuenciación Rítmica 4x64', category: 'Acústica & Rítmica', color: '#f43f5e', freq: 528.0, desc: 'Polirritmias de 256 pulsos con métrica 4/16 a 126 BPM minimal techno.' },
  { domain: 'Cinemática Bipedal 4x4', category: 'Geometría', color: '#6366f1', freq: 440.0, desc: 'Operadores de rotación SO(4) y traslación cíclica 360°.' },
  { domain: 'Fusión Fonética 7x5', category: 'Acústica & Rítmica', color: '#d946ef', freq: 528.0, desc: '35 formantes consonante-vocal modulados por 4 fuentes de 7W (28W+RGB=31).' },
  { domain: 'Resonancia 33 Nodos & Esfera de Bloch', category: 'Cuántica', color: '#a855f7', freq: 528.0, desc: '26 polos gravitacionales + 7 vórtices energéticos y par neutro C.' },
  { domain: 'Fractal Concéntrico Áureo', category: 'Geometría', color: '#eab308', freq: 432.0, desc: 'Diámetros 1.5 y 2.5 en proporción dorada phi ~ 1.666 con operador 4x4.' },
  { domain: 'Procesador Neutrínico & Ondas Chirp', category: 'Gravitacional', color: '#38bdf8', freq: 450.0, desc: 'Modulación de sabor (nu_e, nu_mu, nu_tau) y chirps gravitacionales 30-300Hz.' },
  { domain: 'Epistemología y Filosofía Ética IA', category: 'IA & Redes', color: '#14b8a6', freq: 528.0, desc: 'Lógica epistémica no monótona, bienestar humano y principio de no daño.' },
  { domain: 'Buffer Temporal 30s & Motor Semántico', category: 'Acústica & Rítmica', color: '#ec4899', freq: 440.0, desc: 'Ventana rodante de 30 segundos y reensamblaje sintáctico en cuartetos.' },
  { domain: 'Conversión Espectral 440Hz -> 432Hz', category: 'Acústica & Rítmica', color: '#06b6d4', freq: 432.0, desc: 'Desplazamiento microtonal de -31.77 cents con duración matemática preservada.' },
  { domain: 'Enrutamiento Multicanal de Malla', category: 'IA & Redes', color: '#8b5cf6', freq: 528.0, desc: 'Multi-hop cuántico con compensación dinámica de retardo de propagación.' },
  { domain: 'Síntesis de Voz Femenina Digital', category: 'Acústica & Rítmica', color: '#f43f5e', freq: 540.0, desc: 'Formantes vocálicos femeninos sintetizados y lectura neural TTS.' },
  { domain: 'Análisis Universal de Archivos (*.*)', category: 'DSP & SDR', color: '#10b981', freq: 512.0, desc: 'Decodificación heurística y espectro de entropía para cualquier extensión de archivo.' },
  { domain: 'Consenso Holográfico Multiverso 42D', category: 'Cuántica', color: '#6366f1', freq: 528.0, desc: 'Superposición holística de los 42 estados en la frontera del espaciotiempo.' }
];

export class MultiverseNetwork42Engine {
  public nodes: MultiverseNodeData[] = [];

  constructor() {
    this.initializeNetwork();
  }

  private initializeNetwork() {
    // 1. Crear los 42 módulos
    this.nodes = MULTIVERSE_42_DOMAINS.map((dom, index) => ({
      id: index + 1,
      domain: dom.domain,
      category: dom.category,
      connections: [],
      color: dom.color,
      harmonicFreqHz: dom.freq,
      description: dom.desc
    }));

    // 2. Construir la topología de malla (Mesh Interconnected)
    // Conexión en anillo circular cerrado
    for (let i = 0; i < 42; i++) {
      const next = (i + 1) % 42;
      const prev = (i - 1 + 42) % 42;
      this.connect(i + 1, next + 1);
      this.connect(i + 1, prev + 1);
    }

    // Puentes diagonales armónicos y resonantes
    const bridges: [number, number][] = [
      [1, 19],  // Espectroscopia MZI <-> Interferencia Fotónica
      [1, 25],  // MZI <-> Acoplamiento de Fase MZI
      [2, 33],  // Geometría 26D <-> Resonancia 33 Nodos
      [2, 9],   // Geometría 26D <-> Regulación -1/12
      [3, 12],  // Coherencia Qubit <-> Sincronización Cuántica
      [3, 21],  // Qubit <-> Criptografía Cuántica
      [4, 10],  // DSP <-> Análisis Espectral
      [4, 24],  // DSP <-> Optimización Zero-Copy
      [6, 15],  // Redes Neuronales Ópticas <-> Motores IA Multimodal
      [7, 27],  // 528Hz Armónicos <-> Síntesis Binaural
      [7, 38],  // 528Hz <-> Conversión 432Hz
      [8, 27],  // Modulación Estéreo <-> Síntesis Binaural
      [11, 22], // Topología Grafos <-> Redes Mesh Baja Latencia
      [11, 39], // Topología <-> Enrutamiento Multicanal
      [13, 35], // Navier-Stokes <-> Neutrino Ondas Chirp
      [14, 41], // Ingeniería Inversa <-> Análisis Universal (*.*)
      [16, 24], // Zero-Dependencias <-> Zero-Copy
      [17, 18], // Memoria Distribuida <-> Linux Distribuido
      [23, 34], // Dodecaedro <-> Fractal Áureo
      [26, 30], // Matriz 40x40 <-> Rítmica 4x64
      [28, 6],  // Fotogenética <-> Redes Ópticas
      [29, 32], // F = 64/169 <-> Fusión Fonética 7x5
      [30, 37], // Rítmica 4x64 <-> Buffer Temporal 30s
      [31, 34], // Cinemática 4x4 <-> Fractal Concéntrico Áureo
      [36, 42], // Filosofía Ética <-> Consenso Multiverso 42D
      [37, 40], // Motor Semántico <-> Síntesis Voz Femenina
      [39, 42], // Enrutamiento Multicanal <-> Consenso 42D
      [40, 42], // Voz Femenina <-> Consenso 42D
      [41, 42]  // Análisis Universal (*.*) <-> Consenso 42D
    ];

    bridges.forEach(([a, b]) => this.connect(a, b));
  }

  private connect(idA: number, idB: number) {
    const nodeA = this.nodes.find(n => n.id === idA);
    const nodeB = this.nodes.find(n => n.id === idB);
    if (nodeA && nodeB) {
      if (!nodeA.connections.includes(idB)) nodeA.connections.push(idB);
      if (!nodeB.connections.includes(idA)) nodeB.connections.push(idA);
    }
  }

  /**
   * Cálculo de Entropía de Shannon para cualquier array de bytes (0 - 8 bits/byte)
   */
  public calculateShannonEntropy(bytes: Uint8Array): number {
    if (bytes.length === 0) return 0;
    const freqMap = new Uint32Array(256);
    for (let i = 0; i < bytes.length; i++) {
      freqMap[bytes[i]]++;
    }
    let entropy = 0;
    const len = bytes.length;
    for (let i = 0; i < 256; i++) {
      if (freqMap[i] > 0) {
        const p = freqMap[i] / len;
        entropy -= p * Math.log2(p);
      }
    }
    return Math.round(entropy * 1000) / 1000;
  }

  /**
   * Análisis Universal de Cualquier Archivo (*.*)
   */
  public analyzeFile(
    file: { name: string; size: number; type: string; bytes: Uint8Array; textContent?: string },
    selectedNodeId: number
  ): UniversalAnalysisResult {
    const node = this.nodes.find(n => n.id === selectedNodeId) || this.nodes[0];
    const entropy = this.calculateShannonEntropy(file.bytes);

    // Calcular frecuencia armónica de resonancia del archivo basada en entropía y tamaño
    const baseFreq = node.harmonicFreqHz;
    const resonanceFreqHz = Math.round((baseFreq + (entropy * 12.5) + ((file.size % 42) * 1.5)) * 100) / 100;

    // Comprobar si es archivo de texto
    const isText = file.type.startsWith('text/') ||
      /\.(txt|py|md|json|csv|log|html|ts|tsx|js|jsx|css|xml|yaml|yml|sh|env)$/i.test(file.name);

    let textSummary: string | undefined = undefined;
    if (isText && file.textContent) {
      const lines = file.textContent.split(/\r\n|\r|\n/);
      const sample = lines[0] ? lines[0].slice(0, 65) : 'Archivo vacío';
      textSummary = `Líneas totales: ${lines.length}. Muestra inicial: "${sample}..."`;
    }

    // Hex sample de los primeros 16 bytes
    const sampleBytesHex = Array.from(file.bytes.slice(0, 16))
      .map(b => b.toString(16).padStart(2, '0').toUpperCase())
      .join(' ');

    const insight = `Módulo ${node.id} (${node.domain}): Análisis completado para '${file.name}' (${file.size.toLocaleString()} bytes, tipo ${file.type || 'application/octet-stream'}). Entropía espectral calculada en ${entropy.toFixed(3)} bits/byte. Resonancia coherente de ${resonanceFreqHz} Hz con la red de ${node.connections.length} módulos conectados.`;

    return {
      nodeId: node.id,
      domain: node.domain,
      filename: file.name,
      sizeBytes: file.size,
      mimeType: file.type || 'application/octet-stream',
      entropy,
      resonanceFreqHz,
      isText,
      textSummary,
      sampleBytesHex,
      insight
    };
  }

  /**
   * Enrutamiento Multicanal en la Red Mesh de 42 Nodos (Dijkstra BFS de camino óptimo)
   */
  public routePacket(sourceId: number, targetId: number): RoutingResult {
    if (sourceId === targetId) {
      const node = this.nodes.find(n => n.id === sourceId)!;
      return {
        sourceId,
        targetId,
        hops: [{ nodeId: sourceId, domain: node.domain, latencyMs: 0.1, phaseShiftRad: 0 }],
        totalLatencyMs: 0.1,
        coherenceScore: 1.0,
        channelPath: `[${sourceId}]`
      };
    }

    // Búsqueda en anchura (BFS) para ruta más corta en el grafo
    const queue: number[] = [sourceId];
    const visited = new Set<number>([sourceId]);
    const parentMap = new Map<number, number>();

    while (queue.length > 0) {
      const current = queue.shift()!;
      if (current === targetId) break;

      const node = this.nodes.find(n => n.id === current);
      if (node) {
        for (const neighborId of node.connections) {
          if (!visited.has(neighborId)) {
            visited.add(neighborId);
            parentMap.set(neighborId, current);
            queue.push(neighborId);
          }
        }
      }
    }

    // Reconstruir camino
    const path: number[] = [];
    let curr: number | undefined = targetId;
    while (curr !== undefined) {
      path.unshift(curr);
      curr = parentMap.get(curr);
    }

    if (path.length === 0 || path[0] !== sourceId) {
      // Fallback ruta directa
      path.length = 0;
      path.push(sourceId, targetId);
    }

    // Generar métricas de salto
    let totalLatency = 0;
    const hops: RoutingHop[] = path.map((nId, idx) => {
      const n = this.nodes.find(x => x.id === nId)!;
      const hopLatency = 0.4 + (Math.sin(nId * 0.7) * 0.2 + 0.2);
      totalLatency += hopLatency;
      const phase = (idx * Math.PI) / path.length;
      return {
        nodeId: nId,
        domain: n.domain,
        latencyMs: Math.round(hopLatency * 100) / 100,
        phaseShiftRad: Math.round(phase * 100) / 100
      };
    });

    const coherence = Math.max(0.65, Math.min(0.99, 1.0 - (hops.length * 0.035)));
    const channelPath = hops.map(h => `M${h.nodeId}`).join(' ➔ ');

    return {
      sourceId,
      targetId,
      hops,
      totalLatencyMs: Math.round(totalLatency * 100) / 100,
      coherenceScore: Math.round(coherence * 100) / 100,
      channelPath
    };
  }

  /**
   * Procesa cualquier archivo (*.*) a través de la red de 42 módulos comenzando en entry_module
   * y genera la respuesta contextualizada de telemetría y análisis.
   */
  public process_file_through_network(
    file: { name: string; size: number; type: string; bytes: Uint8Array; textContent?: string },
    entry_module: number = 7
  ): {
    analysis: UniversalAnalysisResult;
    routing: RoutingResult;
    response: string;
    node_id: number;
    domain: string;
  } {
    const analysis = this.analyzeFile(file, entry_module);
    // Enrutamiento desde el módulo de entrada hacia el núcleo unificado (42) o destino armónico
    const target = entry_module === 42 ? 1 : 42;
    const routing = this.routePacket(entry_module, target);
    const node = this.nodes.find(n => n.id === entry_module) || this.nodes[0];

    const response = `Módulo ${entry_module} [${node.domain}]: Análisis completado para '${file.name}' (${file.size.toLocaleString()} bytes, tipo ${file.type || 'application/octet-stream'}). Entropía espectral de ${analysis.entropy.toFixed(3)} bits/byte con frecuencia de resonancia de ${analysis.resonanceFreqHz} Hz. Enrutado a través de la red mesh hacia el Módulo ${target} con ${routing.hops.length - 1} saltos y coherencia del ${Math.round(routing.coherenceScore * 100)}%. ${analysis.insight}`;

    return {
      analysis,
      routing,
      response,
      node_id: entry_module,
      domain: node.domain
    };
  }
}

/**
 * Motor de Síntesis de Voz Femenina Digital (Web Speech API)
 */
export class DigitalFemaleVoiceTTS {
  private isSpeaking = false;
  private voice: SpeechSynthesisVoice | null = null;
  private onStateChange?: (speaking: boolean) => void;

  constructor(onStateChange?: (speaking: boolean) => void) {
    this.onStateChange = onStateChange;
    this.initVoice();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = () => this.initVoice();
    }
  }

  private initVoice() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const voices = window.speechSynthesis.getVoices();
    // Buscar voz femenina en español o inglés
    const femaleVoice = voices.find(v =>
      (v.lang.startsWith('es') || v.lang.startsWith('en')) &&
      /(female|mujer|monica|sabina|lucia|laura|victoria|samantha|zira|karen)/i.test(v.name)
    ) || voices.find(v => v.lang.startsWith('es')) || voices[0];

    this.voice = femaleVoice || null;
  }

  public speak(
    text: string,
    options: { pitch?: number; rate?: number; volume?: number } = {},
    onEndCallback?: () => void
  ) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      console.warn('SpeechSynthesis no soportado en este entorno.');
      return;
    }

    // Detener cualquier locución previa
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    if (this.voice) {
      utterance.voice = this.voice;
    }
    // Parámetros afinados para timbre femenino digital de alta inteligibilidad
    utterance.pitch = options.pitch ?? 1.25; // 1.25 para entonación femenina brillante
    utterance.rate = options.rate ?? 1.02;   // 1.02 velocidad natural
    utterance.volume = options.volume ?? 1.0;

    utterance.onstart = () => {
      this.isSpeaking = true;
      if (this.onStateChange) this.onStateChange(true);
    };

    utterance.onend = () => {
      this.isSpeaking = false;
      if (this.onStateChange) this.onStateChange(false);
      if (onEndCallback) onEndCallback();
    };

    utterance.onerror = () => {
      this.isSpeaking = false;
      if (this.onStateChange) this.onStateChange(false);
    };

    window.speechSynthesis.speak(utterance);
  }

  public stop() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      this.isSpeaking = false;
      if (this.onStateChange) this.onStateChange(false);
    }
  }

  public getIsSpeaking(): boolean {
    return this.isSpeaking;
  }
}

// Instancia singleton para conveniencia de llamada directa
let defaultTtsInstance: DigitalFemaleVoiceTTS | null = null;

/**
 * Función auxiliar equivalente a speak_response_female(text, outputFile)
 * para síntesis inmediata en la app web.
 */
export function speak_response_female(text: string, _outputFile?: string): void {
  if (!defaultTtsInstance) {
    defaultTtsInstance = new DigitalFemaleVoiceTTS();
  }
  defaultTtsInstance.speak(text, { pitch: 1.25, rate: 1.02, volume: 1.0 });
}
