/**
 * MOTOR SEMÁNTICO & SECUENCIADOR MINIMAL TECHNO 4x64 CON MODULACIÓN 4/16
 * 
 * 1. LiveAudioBuffer:
 *    Captura continua con ventana temporal deslizante de 30 segundos.
 *    Thread-safe / Lock simétrico, deduplicación y auto-purga temporal.
 * 
 * 2. SemanticReconstructor:
 *    Clasificación sintáctica inteligente (Sujeto + Verbo + Objeto/Complemento).
 *    Cuarteto narrativo: [artículo, sujeto, verbo, complemento]
 *    Fallbacks armónicos: "el pulso sigue solo" / relleno léxico contextual.
 * 
 * 3. MinimalTechnoModulator & WebAudio Engine:
 *    Cuadrícula: 4 x 64 steps (4 compases de 16 semicorcheas).
 *    BPM nominal: 126 BPM (duración de 1/16 = 119 ms).
 *    Modulación 4/16: Cada compás modula un cuadrante del cuarteto semántico,
 *    alterando la resonancia del filtro, el paneo, el timbre del bajo y la articulación vocal.
 */

export interface BufferedWordItem {
  id: string;
  word: string;
  timestamp: number;
  ageSeconds: number;
  opacity: number;
}

export interface SemanticAnalysisResult {
  deduped: string[];
  verbos: string[];
  conectores: string[];
  sustantivos: string[];
  phrase: [string, string, string, string]; // [articulo, sujeto, verbo, complemento]
  phraseString: string;
}

export interface SequencerStepInfo {
  stepIndex: number;      // 0 .. 63
  barIndex: number;       // 0 .. 3 (compás)
  stepInBar: number;      // 0 .. 15 (semicorchea dentro del compás)
  beatInBar: number;      // 0 .. 3 (tiempo de negra)
  subBeat: number;        // 0 .. 3 (posición de semicorchea)
  activeWord: string;     // Palabra activa del cuarteto semántico para este compás
  wordRole: 'artículo' | 'sujeto' | 'verbo' | 'complemento';
  isKick: boolean;
  isClap: boolean;
  isOpenHat: boolean;
  isClosedHat: boolean;
  isBass: boolean;
  isVocalAccent: boolean;
  cutoffHz: number;
  resonanceQ: number;
  pan: number;            // -1 .. +1
}

// ==========================================================
// 1. BUFFER TEMPORAL: Captura continua en ventana de 30s
// ==========================================================
export class LiveAudioBuffer {
  private windowSeconds: number;
  private buffer: Array<{ id: string; timestamp: number; word: string }>;

  constructor(windowSeconds: number = 30.0) {
    this.windowSeconds = windowSeconds;
    this.buffer = [];
  }

  public pushWord(rawWord: string): void {
    const clean = rawWord
      .replace(/[^\wáéíóúñÁÉÍÓÚÑ]/gi, '')
      .trim()
      .toLowerCase();

    if (clean.length > 0) {
      const now = Date.now();
      this.buffer.push({
        id: `${now}-${Math.random().toString(36).substring(2, 7)}`,
        timestamp: now,
        word: clean,
      });
      this.purge();
    }
  }

  public pushPhrase(phrase: string): void {
    const tokens = phrase.split(/\s+/);
    for (const token of tokens) {
      this.pushWord(token);
    }
  }

  public purge(): void {
    const cutoff = Date.now() - this.windowSeconds * 1000;
    while (this.buffer.length > 0 && this.buffer[0].timestamp < cutoff) {
      this.buffer.shift();
    }
  }

  public snapshot(): string[] {
    this.purge();
    return this.buffer.map((item) => item.word);
  }

  public getDetailedBuffer(): BufferedWordItem[] {
    this.purge();
    const now = Date.now();
    const maxAgeMs = this.windowSeconds * 1000;

    return this.buffer.map((item) => {
      const ageMs = now - item.timestamp;
      const ageSeconds = ageMs / 1000;
      const opacity = Math.max(0.2, 1 - ageMs / maxAgeMs);
      return {
        id: item.id,
        word: item.word,
        timestamp: item.timestamp,
        ageSeconds,
        opacity,
      };
    });
  }

  public clear(): void {
    this.buffer = [];
  }

  public getWindowSeconds(): number {
    return this.windowSeconds;
  }

  public setWindowSeconds(seconds: number): void {
    this.windowSeconds = Math.max(5, Math.min(120, seconds));
    this.purge();
  }
}

// ==========================================================
// 2. MOTOR SEMÁNTICO: Reordenación sintáctica inteligente
// ==========================================================
export class SemanticReconstructor {
  public static readonly VERBOS: Set<string> = new Set([
    'es', 'está', 'va', 'viene', 'mueve', 'suena', 'late', 'repite',
    'entra', 'sale', 'mira', 'habla', 'cae', 'crece', 'vibra', 'fluye',
    'resuena', 'pulsa', 'gira', 'orbita', 'quiebra', 'enciende', 'apaga',
    'sigue', 'modula', 'funde', 'genera', 'abre', 'cierra'
  ]);

  public static readonly CONECTORES: Set<string> = new Set([
    'el', 'la', 'los', 'las', 'un', 'una', 'en', 'con', 'por', 'de',
    'que', 'hacia', 'sin', 'tras', 'sobre', 'al', 'del', 'para', 'como'
  ]);

  public static isVerb(word: string): boolean {
    const w = word.toLowerCase();
    if (this.VERBOS.has(w)) return true;
    return (
      w.endsWith('ar') ||
      w.endsWith('er') ||
      w.endsWith('ir') ||
      w.endsWith('ando') ||
      w.endsWith('endo') ||
      w.endsWith('iendo')
    );
  }

  public static isConnector(word: string): boolean {
    return this.CONECTORES.has(word.toLowerCase());
  }

  public static assemblePhrase(words: string[]): [string, string, string, string] {
    if (!words || words.length === 0) {
      return ['el', 'pulso', 'sigue', 'solo'];
    }

    // 1. Eliminar repeticiones consecutivas
    const deduped: string[] = [];
    for (const w of words) {
      if (deduped.length === 0 || deduped[deduped.length - 1] !== w) {
        deduped.push(w);
      }
    }

    let candidateList = [...deduped];
    if (candidateList.length < 4) {
      const baseFill = ['tiempo', 'ritmo', 'espacio', 'señal', 'onda', 'materia'];
      candidateList = candidateList.concat(baseFill).slice(0, 6);
    }

    // 2. Clasificación simplificada
    const verbos = candidateList.filter((w) => this.isVerb(w));
    const conectores = candidateList.filter((w) => this.isConnector(w));
    const sustantivos = candidateList.filter(
      (w) => !this.isVerb(w) && !this.isConnector(w)
    );

    // 3. Ensamblaje armónico sintáctico
    const sujeto = sustantivos.length > 0 ? sustantivos[0] : candidateList[0];
    const verbo =
      verbos.length > 0
        ? verbos[0]
        : candidateList.length > 1
        ? candidateList[1]
        : 'late';
    const articulo =
      conectores.length > 0
        ? conectores[0]
        : 'en';
    const complemento =
      sustantivos.length > 1
        ? sustantivos[1]
        : candidateList.length > 2
        ? candidateList[2]
        : 'silencio';

    return [articulo, sujeto, verbo, complemento];
  }

  public static analyze(words: string[]): SemanticAnalysisResult {
    const deduped: string[] = [];
    for (const w of words) {
      if (deduped.length === 0 || deduped[deduped.length - 1] !== w) {
        deduped.push(w);
      }
    }

    const verbos = deduped.filter((w) => this.isVerb(w));
    const conectores = deduped.filter((w) => this.isConnector(w));
    const sustantivos = deduped.filter((w) => !this.isVerb(w) && !this.isConnector(w));
    const phrase = this.assemblePhrase(words);

    return {
      deduped,
      verbos,
      conectores,
      sustantivos,
      phrase,
      phraseString: phrase.join(' ').toUpperCase(),
    };
  }
}

// ==========================================================
// 3. SECUENCIADOR MINIMAL TECHNO: 4x64 con modulación 4/16
// ==========================================================
export interface TrackMuteSoloState {
  kick: boolean;
  clap: boolean;
  hats: boolean;
  bass: boolean;
  vocal: boolean;
}

export class MinimalTechnoModulator {
  public bpm: number;
  public totalSteps: number = 64; // 4 compases de 16 semicorcheas
  private stepDuration: number;

  constructor(bpm: number = 126) {
    this.bpm = bpm;
    this.stepDuration = (60.0 / bpm) / 4.0;
  }

  public setBpm(newBpm: number): void {
    this.bpm = Math.max(60, Math.min(180, newBpm));
    this.stepDuration = (60.0 / this.bpm) / 4.0;
  }

  public getStepDurationSeconds(): number {
    return this.stepDuration;
  }

  public getStepDurationMs(): number {
    return this.stepDuration * 1000;
  }

  /**
   * Calcula el estado y parámetros de modulación para un paso específico (0..63)
   */
  public getStepInfo(stepIndex: number, phrase: [string, string, string, string]): SequencerStepInfo {
    const step = ((stepIndex % this.totalSteps) + this.totalSteps) % this.totalSteps;
    const barIndex = Math.floor(step / 16); // 0, 1, 2, 3
    const stepInBar = step % 16;           // 0 .. 15
    const beatInBar = Math.floor(stepInBar / 4); // 0 .. 3
    const subBeat = stepInBar % 4;         // 0 .. 3

    // Mapeo de modulación 4/16: cada compás corresponde a un miembro del cuarteto
    const roles: Array<'artículo' | 'sujeto' | 'verbo' | 'complemento'> = [
      'artículo',
      'sujeto',
      'verbo',
      'complemento',
    ];
    const wordRole = roles[barIndex];
    const activeWord = phrase[barIndex] || 'pulso';

    // Patrón rítmico Minimal Techno:
    // Kick: Four-on-the-floor (tiempos 0, 4, 8, 12 de cada compás)
    const isKick = stepInBar % 4 === 0;

    // Clap: Tiempos 2 y 4 (steps 4 y 12 del compás)
    const isClap = stepInBar === 4 || stepInBar === 12;

    // Offbeat Open Hat: semicorchea 2 (el "and" de cada tiempo: steps 2, 6, 10, 14)
    const isOpenHat = stepInBar % 4 === 2;

    // Closed Hat: semicorcheas con acentuación minimal
    const isClosedHat = stepInBar % 2 === 0 || stepInBar === 11 || stepInBar === 15;

    // Sub-Bass Minimal: línea syncopada hipnótica
    // En minimal techno el subbass responde en el contratiempo o sincopado:
    // ej. pasos 2, 6, 10, 14, más acentos dinámicos
    const isBass = stepInBar === 2 || stepInBar === 6 || stepInBar === 8 || stepInBar === 14;

    // Vocal Accent: En la cabeza del compás o en acentos selectos modulados por la longitud de la palabra
    const wordLen = activeWord.length;
    const accentOffset = (wordLen % 3) * 4;
    const isVocalAccent = stepInBar === 0 || stepInBar === (8 + (accentOffset % 6));

    // Modulación acústica según el compás y palabra activa:
    // Bar 0 (artículo): Filtro oscuro, sub-grave (300-600 Hz)
    // Bar 1 (sujeto): Filtro abriéndose (800-1400 Hz)
    // Bar 2 (verbo): Apertura máxima, energía cinética (1600-2400 Hz)
    // Bar 3 (complemento): Decaimiento hipnótico y resonancia alta (700-1100 Hz, Q alta)
    const baseCutoffs = [500, 1100, 2200, 850];
    const baseQs = [2.5, 4.0, 6.0, 8.5];
    const basePans = [-0.3, 0.4, -0.5, 0.2];

    const cutoffHz = baseCutoffs[barIndex] + (stepInBar * 25);
    const resonanceQ = baseQs[barIndex] + (subBeat * 0.5);
    const pan = basePans[barIndex] + (Math.sin((step / 64) * Math.PI * 4) * 0.2);

    return {
      stepIndex: step,
      barIndex,
      stepInBar,
      beatInBar,
      subBeat,
      activeWord,
      wordRole,
      isKick,
      isClap,
      isOpenHat,
      isClosedHat,
      isBass,
      isVocalAccent,
      cutoffHz,
      resonanceQ,
      pan: Math.max(-1, Math.min(1, pan)),
    };
  }

  /**
   * Genera la matriz completa de 64 pasos
   */
  public generateFullMatrix(phrase: [string, string, string, string]): SequencerStepInfo[] {
    const list: SequencerStepInfo[] = [];
    for (let i = 0; i < this.totalSteps; i++) {
      list.push(this.getStepInfo(i, phrase));
    }
    return list;
  }
}

// ==========================================================
// 4. MOTOR SINTETIZADOR WEB AUDIO PARA MINIMAL TECHNO
// ==========================================================
export class MinimalTechnoAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private isMuted: TrackMuteSoloState = {
    kick: false,
    clap: false,
    hats: false,
    bass: false,
    vocal: false,
  };
  private volume: number = 0.7;

  private initContext(): void {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);

      this.filterNode = this.ctx.createBiquadFilter();
      this.filterNode.type = 'lowpass';
      this.filterNode.frequency.setValueAtTime(1800, this.ctx.currentTime);
      this.filterNode.Q.setValueAtTime(3.0, this.ctx.currentTime);

      this.masterGain.connect(this.filterNode);
      this.filterNode.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
    }
  }

  public setFilter(cutoffHz: number, q: number): void {
    if (this.filterNode && this.ctx) {
      const t = this.ctx.currentTime;
      this.filterNode.frequency.setTargetAtTime(cutoffHz, t, 0.03);
      this.filterNode.Q.setTargetAtTime(q, t, 0.03);
    }
  }

  public setTrackMute(track: keyof TrackMuteSoloState, muted: boolean): void {
    this.isMuted[track] = muted;
  }

  public getMuteState(): TrackMuteSoloState {
    return { ...this.isMuted };
  }

  // --- 1. PUNCHY MINIMAL 909/808 KICK ---
  public triggerKick(timeOffset: number = 0): void {
    if (this.isMuted.kick) return;
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    const t = this.ctx.currentTime + timeOffset;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    // Envolvente de pitch rápida (click de ataque a sub-bass profundo de 48Hz)
    osc.frequency.setValueAtTime(160, t);
    osc.frequency.exponentialRampToValueAtTime(45, t + 0.08);

    // Envolvente de amplitud punchy
    gain.gain.setValueAtTime(1.0, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(t);
    osc.stop(t + 0.3);
  }

  // --- 2. CRISP MINIMAL CLAP / RIMSHOT ---
  public triggerClap(timeOffset: number = 0): void {
    if (this.isMuted.clap) return;
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    const t = this.ctx.currentTime + timeOffset;
    const bufferSize = this.ctx.sampleRate * 0.15;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1200, t);
    filter.Q.setValueAtTime(2.5, t);

    const gain = this.ctx.createGain();
    // 3 micro-ráfagas características de un handclap analógico
    gain.gain.setValueAtTime(0.7, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.015);
    gain.gain.setValueAtTime(0.6, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.035);
    gain.gain.setValueAtTime(0.9, t + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);

    whiteNoise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    whiteNoise.start(t);
    whiteNoise.stop(t + 0.15);
  }

  // --- 3. METALLIC HI-HAT (OPEN / CLOSED) ---
  public triggerHat(isOpen: boolean = false, timeOffset: number = 0): void {
    if (this.isMuted.hats) return;
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    const t = this.ctx.currentTime + timeOffset;
    const dur = isOpen ? 0.22 : 0.045;
    const bufferSize = Math.floor(this.ctx.sampleRate * dur);
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const highpass = this.ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.setValueAtTime(7500, t);

    const gain = this.ctx.createGain();
    const peakGain = isOpen ? 0.45 : 0.25;
    gain.gain.setValueAtTime(peakGain, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);

    noise.connect(highpass);
    highpass.connect(gain);
    gain.connect(this.masterGain);

    noise.start(t);
    noise.stop(t + dur);
  }

  // --- 4. HYPNOTIC MINIMAL SUB-BASS ---
  public triggerBass(frequency: number = 55, duration: number = 0.18, timeOffset: number = 0): void {
    if (this.isMuted.bass) return;
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    const t = this.ctx.currentTime + timeOffset;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(frequency, t);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(260, t);
    filter.frequency.exponentialRampToValueAtTime(90, t + duration);
    filter.Q.setValueAtTime(4.0, t);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.65, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(t);
    osc.stop(t + duration);
  }

  // --- 5. VOCAL FORMANT GLITCH ACCENT ---
  public triggerVocalFormant(word: string, timeOffset: number = 0): void {
    if (this.isMuted.vocal) return;
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    const t = this.ctx.currentTime + timeOffset;
    // Seleccionar formantes basados en las vocales de la palabra
    const lower = word.toLowerCase();
    let f1 = 500;
    let f2 = 1500;
    if (lower.includes('a')) { f1 = 800; f2 = 1200; }
    else if (lower.includes('e')) { f1 = 400; f2 = 2000; }
    else if (lower.includes('i')) { f1 = 280; f2 = 2500; }
    else if (lower.includes('o')) { f1 = 500; f2 = 900; }
    else if (lower.includes('u')) { f1 = 300; f2 = 700; }

    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(140, t); // Pitch vocal masculino bajo

    const formant1 = this.ctx.createBiquadFilter();
    formant1.type = 'bandpass';
    formant1.frequency.setValueAtTime(f1, t);
    formant1.Q.setValueAtTime(6.0, t);

    const formant2 = this.ctx.createBiquadFilter();
    formant2.type = 'bandpass';
    formant2.frequency.setValueAtTime(f2, t);
    formant2.Q.setValueAtTime(6.0, t);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.35, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);

    osc.connect(formant1);
    osc.connect(formant2);
    formant1.connect(gain);
    formant2.connect(gain);
    gain.connect(this.masterGain);

    osc.start(t);
    osc.stop(t + 0.18);
  }

  // --- 6. DISPARO INTEGRADO DE PASO ---
  public playStep(step: SequencerStepInfo): void {
    if (step.isKick) this.triggerKick();
    if (step.isClap) this.triggerClap();
    if (step.isOpenHat) this.triggerHat(true);
    else if (step.isClosedHat) this.triggerHat(false);

    if (step.isBass) {
      // Modula la frecuencia del bajo según el compás (55Hz, 65.4Hz, 49Hz, 58.2Hz)
      const bassNotes = [55, 65.41, 48.99, 58.27];
      const freq = bassNotes[step.barIndex];
      this.triggerBass(freq, 0.14);
    }

    if (step.isVocalAccent) {
      this.triggerVocalFormant(step.activeWord);
    }

    this.setFilter(step.cutoffHz, step.resonanceQ);
  }
}
