/**
 * PHOTONIC 40x40 — HYBRID CLOCK 101 ENGINE
 * TypeScript implementation matching photonic_hybrid_clock_101.py
 * 
 * Integración conceptual:
 * - Photonic 40x40: matriz de procesamiento 40x40.
 * - Filosofía de IA: tiempo dinámico, estados y acontecimientos.
 * - Reloj 101: estructuras binarias simétricas.
 * - Preparado para incorporar sensores externos.
 * 
 * Prototipo matemático y computacional.
 * No simula entrelazamiento cuántico real.
 */

export interface ClockEvent {
  event: string;
  elapsed_seconds: number;
  utc_timestamp: string;
  data: Record<string, any>;
}

export interface BinaryCodeAnalysis {
  code: string;
  valid: boolean;
  palindrome: boolean;
}

export interface ClockTemporalState {
  elapsed_seconds: number;
  inactive_seconds_since_event: number;
  logical_ticks: number;
  events: number;
  activity: number;
  state: 'INITIALIZING' | 'ACTIVE' | 'WAITING' | 'IDLE';
}

export interface ExternalMeasurements {
  gravity: number | null;
  photon_measurement: number | null;
  neutrino_measurement: number | null;
  temperature: number | null;
}

export interface ClockReport {
  project: string;
  matrix_dimensions: string;
  binary_structures: {
    primary: BinaryCodeAnalysis;
    secondary: BinaryCodeAnalysis;
  };
  clock: ClockTemporalState;
  last_event: ClockEvent | null;
}

export class PhotonicHybridClock {
  public readonly name = "Photonic 40x40 Hybrid Clock";
  public readonly dimension = 40;

  // Estructuras binarias propuestas
  public primary_code = "10101";
  public secondary_code = "0101101011010";

  // Matriz 40 x 40
  public matrix: number[][];

  // Referencias temporales
  private startTime: number;
  private lastEventTime: number;

  // Contadores
  public totalEvents: number = 0;
  public logicalTicks: number = 0;
  public activityLevel: number = 0.0;

  // Registro de acontecimientos
  public eventLog: ClockEvent[] = [];

  // Estado del sistema
  public state: 'INITIALIZING' | 'ACTIVE' | 'WAITING' | 'IDLE' = "INITIALIZING";

  constructor() {
    this.matrix = Array.from({ length: 40 }, () => Array(40).fill(0.0));
    const now = typeof performance !== 'undefined' ? performance.now() / 1000 : Date.now() / 1000;
    this.startTime = now;
    this.lastEventTime = now;
  }

  // ----------------------------------
  // RELOJ TEMPORAL
  // ----------------------------------

  public elapsed_time(): number {
    const now = typeof performance !== 'undefined' ? performance.now() / 1000 : Date.now() / 1000;
    return now - this.startTime;
  }

  public record_event(eventName: string, data: Record<string, any> = {}): ClockEvent {
    const now = typeof performance !== 'undefined' ? performance.now() / 1000 : Date.now() / 1000;

    const event: ClockEvent = {
      event: eventName,
      elapsed_seconds: now - this.startTime,
      utc_timestamp: new Date().toISOString(),
      data: data || {}
    };

    this.eventLog.push(event);
    this.totalEvents += 1;
    this.logicalTicks += 1;
    this.lastEventTime = now;

    return event;
  }

  // ----------------------------------
  // MATRIZ FOTÓNICA 40 x 40
  // ----------------------------------

  public update_matrix(row: number, column: number, value: number): void {
    if (row < 0 || row >= 40 || column < 0 || column >= 40) {
      throw new Error("Coordenadas fuera de la matriz 40x40");
    }

    this.matrix[row][column] = Number(value);

    let sum = 0;
    for (let r = 0; r < 40; r++) {
      for (let c = 0; c < 40; c++) {
        sum += Math.abs(this.matrix[r][c]);
      }
    }
    this.activityLevel = sum / 1600;

    this.record_event("MATRIX_UPDATE", {
      row,
      column,
      value
    });
  }

  public set_full_matrix(newMatrix: number[][]): void {
    if (newMatrix.length === 40 && newMatrix[0].length === 40) {
      this.matrix = newMatrix.map(row => [...row]);
      let sum = 0;
      for (let r = 0; r < 40; r++) {
        for (let c = 0; c < 40; c++) {
          sum += Math.abs(this.matrix[r][c]);
        }
      }
      this.activityLevel = sum / 1600;
      this.record_event("FULL_MATRIX_SYNC", {
        average_activity: this.activityLevel
      });
    }
  }

  public clear_matrix(): void {
    this.matrix = Array.from({ length: 40 }, () => Array(40).fill(0.0));
    this.activityLevel = 0.0;
    this.record_event("MATRIX_RESET", {});
  }

  // ----------------------------------
  // ESTRUCTURA BINARIA 101
  // ----------------------------------

  public static is_binary(sequence: string): boolean {
    if (!sequence) return false;
    return /^[01]+$/.test(sequence);
  }

  public static is_palindrome(sequence: string): boolean {
    if (!sequence) return false;
    const rev = sequence.split('').reverse().join('');
    return sequence === rev;
  }

  public analyze_codes(): { primary: BinaryCodeAnalysis; secondary: BinaryCodeAnalysis } {
    return {
      primary: {
        code: this.primary_code,
        valid: PhotonicHybridClock.is_binary(this.primary_code),
        palindrome: PhotonicHybridClock.is_palindrome(this.primary_code)
      },
      secondary: {
        code: this.secondary_code,
        valid: PhotonicHybridClock.is_binary(this.secondary_code),
        palindrome: PhotonicHybridClock.is_palindrome(this.secondary_code)
      }
    };
  }

  public static generate_symmetric_code(sequence: string, center_bit: string): string {
    if (!PhotonicHybridClock.is_binary(sequence)) {
      throw new Error("La secuencia debe ser binaria");
    }
    if (center_bit !== "0" && center_bit !== "1") {
      throw new Error("El centro debe ser 0 o 1");
    }
    const rev = sequence.split('').reverse().join('');
    return sequence + center_bit + rev;
  }

  // ----------------------------------
  // TIEMPO DINÁMICO
  // ----------------------------------

  public temporal_state(): ClockTemporalState {
    const elapsed = this.elapsed_time();
    const now = typeof performance !== 'undefined' ? performance.now() / 1000 : Date.now() / 1000;
    const idle = now - this.lastEventTime;

    if (idle < 1) {
      this.state = "ACTIVE";
    } else if (idle < 10) {
      this.state = "WAITING";
    } else {
      this.state = "IDLE";
    }

    return {
      elapsed_seconds: elapsed,
      inactive_seconds_since_event: idle,
      logical_ticks: this.logicalTicks,
      events: this.totalEvents,
      activity: this.activityLevel,
      state: this.state
    };
  }

  // ----------------------------------
  // INFORMACIÓN EXTERNA
  // ----------------------------------

  public register_external_conditions(measurements: ExternalMeasurements): ClockEvent {
    return this.record_event("EXTERNAL_MEASUREMENTS", measurements);
  }

  // ----------------------------------
  // INFORME GENERAL
  // ----------------------------------

  public report(): ClockReport {
    return {
      project: this.name,
      matrix_dimensions: "40x40",
      binary_structures: this.analyze_codes(),
      clock: this.temporal_state(),
      last_event: this.eventLog.length > 0 ? this.eventLog[this.eventLog.length - 1] : null
    };
  }
}

/**
 * PHOTONIC 40x40 — RELOJ HÍBRIDO SUBATÓMICO V1
 * Implementación TypeScript exacta de photonic_reloj_hibrido_subatomico_v1.py
 */
export interface SubatomicWaveSample {
  tiempoCivil: number;
  tiempoHibrido: number;
  faseMod2Pi: number;
  onda: number;
  factor: number;
  driftMs: number;
}

export interface SubatomicClockSnapshot {
  frecuencia: number;
  amplitud: number;
  intervalo: number;
  relojReal: string;
  tiempoCivil: number;
  tiempoHibrido: number;
  tiempoCivilFormato: string;
  tiempoHibridoFormato: string;
  faseRaw: number;
  faseMod2Pi: number;
  onda: number;
  factor: number;
  driftMs: number;
  consoleLine: string;
}

export class SubatomicHybridClockV1 {
  public frecuencia: number = 0.1;
  public amplitud: number = 0.05;
  public intervalo: number = 0.1;

  public tiempoHibrido: number = 0.0;
  private tiempoInicialSec: number;
  private ultimoInstanteSec: number;
  public running: boolean = true;
  public history: SubatomicWaveSample[] = [];

  constructor(frecuencia = 0.1, amplitud = 0.05, intervalo = 0.1) {
    this.frecuencia = frecuencia;
    this.amplitud = amplitud;
    this.intervalo = intervalo;
    const now = typeof performance !== 'undefined' ? performance.now() / 1000 : Date.now() / 1000;
    this.tiempoInicialSec = now;
    this.ultimoInstanteSec = now;
  }

  public static formatoTiempo(segundosTotal: number): string {
    const safe = Math.max(0, segundosTotal);
    const horas = Math.floor(safe / 3600);
    const minutos = Math.floor((safe % 3600) / 60);
    const segundos = Math.floor(safe % 60);
    return `${String(horas).padStart(2, '0')}:${String(minutos).padStart(2, '0')}:${String(segundos).padStart(2, '0')}`;
  }

  public static formatoRelojReal(date: Date = new Date()): string {
    const dd = String(date.getDate()).padStart(2, '0');
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const yyyy = date.getFullYear();
    const hh = String(date.getHours()).padStart(2, '0');
    const min = String(date.getMinutes()).padStart(2, '0');
    const ss = String(date.getSeconds()).padStart(2, '0');
    return `${dd}/${mm}/${yyyy} ${hh}:${min}:${ss}`;
  }

  public reset(resetParams: boolean = false): void {
    const now = typeof performance !== 'undefined' ? performance.now() / 1000 : Date.now() / 1000;
    this.tiempoInicialSec = now;
    this.ultimoInstanteSec = now;
    this.tiempoHibrido = 0.0;
    this.history = [];
    if (resetParams) {
      this.frecuencia = 0.1;
      this.amplitud = 0.05;
      this.intervalo = 0.1;
    }
  }

  public step(): SubatomicClockSnapshot {
    const ahora = typeof performance !== 'undefined' ? performance.now() / 1000 : Date.now() / 1000;
    const dt = Math.max(0, ahora - this.ultimoInstanteSec);
    this.ultimoInstanteSec = ahora;

    const tiempoCivil = Math.max(0, ahora - this.tiempoInicialSec);
    const fase = 2 * Math.PI * this.frecuencia * tiempoCivil;
    const onda = Math.sin(fase);
    const factor = 1 + this.amplitud * onda;

    if (this.running) {
      this.tiempoHibrido += dt * factor;
    } else {
      // Shift start reference slightly while paused so dt doesn't jump on resume
      this.tiempoInicialSec += dt;
    }

    const faseMod2Pi = fase % (2 * Math.PI);
    const driftMs = (this.tiempoHibrido - tiempoCivil) * 1000;
    const relojReal = SubatomicHybridClockV1.formatoRelojReal();
    const tiempoCivilFormato = SubatomicHybridClockV1.formatoTiempo(tiempoCivil);
    const tiempoHibridoFormato = SubatomicHybridClockV1.formatoTiempo(this.tiempoHibrido);

    if (this.running) {
      this.history.push({
        tiempoCivil,
        tiempoHibrido: this.tiempoHibrido,
        faseMod2Pi,
        onda,
        factor,
        driftMs,
      });
      if (this.history.length > 160) {
        this.history.shift();
      }
    }

    const consoleLine = `Hora real: ${relojReal} | Tiempo hibrido: ${tiempoHibridoFormato} | Fase: ${faseMod2Pi.toFixed(3)} | Factor: ${factor.toFixed(4)}`;

    return {
      frecuencia: this.frecuencia,
      amplitud: this.amplitud,
      intervalo: this.intervalo,
      relojReal,
      tiempoCivil,
      tiempoHibrido: this.tiempoHibrido,
      tiempoCivilFormato,
      tiempoHibridoFormato,
      faseRaw: fase,
      faseMod2Pi,
      onda,
      factor,
      driftMs,
      consoleLine,
    };
  }
}

