import { motorCentralPhotonic } from './photonicEngine';
import { inferIsotopeSymbol } from './nuclearBindingEngine';

// ============================================================
// 1. CONSTANTES FISICAS Y TEMPORALES
// ============================================================

export const SECONDS_PER_MINUTE = 60.0;
export const SECONDS_PER_HOUR = 3600.0;
export const SECONDS_PER_DAY = 86400.0;
export const SECONDS_PER_YEAR = 365.25 * SECONDS_PER_DAY;
export const LN_2 = Math.LN2;

// ============================================================
// 2. MODOS DE DESINTEGRACION
// ============================================================

export const DECAY_MODES = [
  'ALPHA',
  'BETA_MINUS',
  'BETA_PLUS',
  'ELECTRON_CAPTURE',
] as const;

export type DecayMode = (typeof DECAY_MODES)[number];

export const DECAY_MODE_LABELS: Record<DecayMode, string> = {
  ALPHA: 'Alfa (α: −4A, −2Z)',
  BETA_MINUS: 'Beta menos (β⁻: =A, +1Z)',
  BETA_PLUS: 'Beta más (β⁺: =A, −1Z)',
  ELECTRON_CAPTURE: 'Captura electrónica (CE: =A, −1Z)',
};

// ============================================================
// 3. CATALOGO DE ISOTOPOS RADIACTIVOS DE REFERENCIA
// ============================================================

export type TimeUnit = 'seconds' | 'minutes' | 'hours' | 'days' | 'years';

export interface RadioactivePreset {
  name: string;
  symbol: string;
  mass_number: number;
  atomic_number: number;
  half_life_value: number;
  half_life_unit: TimeUnit;
  half_life_seconds: number;
  decay_mode: DecayMode;
  notes: string;
}

export function unitToSeconds(value: number, unit: TimeUnit): number {
  switch (unit) {
    case 'seconds':
      return value;
    case 'minutes':
      return value * SECONDS_PER_MINUTE;
    case 'hours':
      return value * SECONDS_PER_HOUR;
    case 'days':
      return value * SECONDS_PER_DAY;
    case 'years':
      return value * SECONDS_PER_YEAR;
  }
}

export function formatDurationCompact(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '—';
  if (seconds === 0) return '0 s';
  if (seconds < 60) return `${seconds.toFixed(2)} s`;
  if (seconds < SECONDS_PER_HOUR) return `${(seconds / SECONDS_PER_MINUTE).toFixed(2)} min`;
  if (seconds < SECONDS_PER_DAY) return `${(seconds / SECONDS_PER_HOUR).toFixed(2)} h`;
  if (seconds < SECONDS_PER_YEAR) return `${(seconds / SECONDS_PER_DAY).toFixed(2)} días`;
  const years = seconds / SECONDS_PER_YEAR;
  if (years >= 1e6) return `${years.toExponential(3)} años`;
  return `${years.toFixed(2)} años`;
}

export const RADIOACTIVE_ISOTOPE_CATALOG: RadioactivePreset[] = [
  {
    name: 'Carbono-14',
    symbol: 'C-14',
    mass_number: 14,
    atomic_number: 6,
    half_life_value: 5730.0,
    half_life_unit: 'years',
    half_life_seconds: 5730.0 * SECONDS_PER_YEAR,
    decay_mode: 'BETA_MINUS',
    notes: 'Datación radiométrica orgánica (¹⁴C → ¹⁴N + e⁻ + ν̄ₑ)',
  },
  {
    name: 'Tritio',
    symbol: 'H-3',
    mass_number: 3,
    atomic_number: 1,
    half_life_value: 12.32,
    half_life_unit: 'years',
    half_life_seconds: 12.32 * SECONDS_PER_YEAR,
    decay_mode: 'BETA_MINUS',
    notes: 'Isótopo radiactivo del hidrógeno (³H → ³He + e⁻ + ν̄ₑ)',
  },
  {
    name: 'Carbono-11',
    symbol: 'C-11',
    mass_number: 11,
    atomic_number: 6,
    half_life_value: 20.36,
    half_life_unit: 'minutes',
    half_life_seconds: 20.36 * SECONDS_PER_MINUTE,
    decay_mode: 'BETA_PLUS',
    notes: 'Radiotrazador de tomografía PET (¹¹C → ¹¹B + e⁺ + νₑ)',
  },
  {
    name: 'Yodo-131',
    symbol: 'I-131',
    mass_number: 131,
    atomic_number: 53,
    half_life_value: 8.0197,
    half_life_unit: 'days',
    half_life_seconds: 8.0197 * SECONDS_PER_DAY,
    decay_mode: 'BETA_MINUS',
    notes: 'Uso clínico tiroideo (¹³¹I → ¹³¹Xe + e⁻ + ν̄ₑ)',
  },
  {
    name: 'Cobalto-60',
    symbol: 'Co-60',
    mass_number: 60,
    atomic_number: 27,
    half_life_value: 5.2714,
    half_life_unit: 'years',
    half_life_seconds: 5.2714 * SECONDS_PER_YEAR,
    decay_mode: 'BETA_MINUS',
    notes: 'Fuente gamma industrial y radioterapia (⁶⁰Co → ⁶⁰Ni)',
  },
  {
    name: 'Berilio-7',
    symbol: 'Be-7',
    mass_number: 7,
    atomic_number: 4,
    half_life_value: 53.22,
    half_life_unit: 'days',
    half_life_seconds: 53.22 * SECONDS_PER_DAY,
    decay_mode: 'ELECTRON_CAPTURE',
    notes: 'Captura electrónica cosmogénica (⁷Be + e⁻ → ⁷Li + νₑ)',
  },
  {
    name: 'Torio-234',
    symbol: 'Th-234',
    mass_number: 234,
    atomic_number: 90,
    half_life_value: 24.1,
    half_life_unit: 'days',
    half_life_seconds: 24.1 * SECONDS_PER_DAY,
    decay_mode: 'BETA_MINUS',
    notes: 'Cadena del uranio-238 (²³⁴Th → ²³⁴Pa + e⁻ + ν̄ₑ)',
  },
  {
    name: 'Radio-226',
    symbol: 'Ra-226',
    mass_number: 226,
    atomic_number: 88,
    half_life_value: 1600.0,
    half_life_unit: 'years',
    half_life_seconds: 1600.0 * SECONDS_PER_YEAR,
    decay_mode: 'ALPHA',
    notes: 'Emisor alfa clásico (²²⁶Ra → ²²²Rn + α)',
  },
  {
    name: 'Uranio-235',
    symbol: 'U-235',
    mass_number: 235,
    atomic_number: 92,
    half_life_value: 7.038e8,
    half_life_unit: 'years',
    half_life_seconds: 7.038e8 * SECONDS_PER_YEAR,
    decay_mode: 'ALPHA',
    notes: 'Serie actinio-uranio (²³⁵U → ²³¹Th + α)',
  },
  {
    name: 'Uranio-238',
    symbol: 'U-238',
    mass_number: 238,
    atomic_number: 92,
    half_life_value: 4.468e9,
    half_life_unit: 'years',
    half_life_seconds: 4.468e9 * SECONDS_PER_YEAR,
    decay_mode: 'ALPHA',
    notes: 'Serie primordial del uranio (²³⁸U → ²³⁴Th + α)',
  },
];

// ============================================================
// 4. ESTRUCTURA DEL ISOTOPO RADIACTIVO
// ============================================================

export class RadioactiveIsotope {
  constructor(
    public name: string,
    public symbol: string,
    public mass_number: number,
    public atomic_number: number,
    public half_life_seconds: number,
    public decay_mode: DecayMode
  ) {}

  validate(): boolean {
    if (!Number.isInteger(this.mass_number) || this.mass_number <= 0) {
      throw new Error('Número másico inválido.');
    }
    if (!Number.isInteger(this.atomic_number) || this.atomic_number < 0 || this.atomic_number > this.mass_number) {
      throw new Error('Número atómico incompatible.');
    }
    if (!Number.isFinite(this.half_life_seconds)) {
      throw new Error('Semivida no válida.');
    }
    if (this.half_life_seconds <= 0) {
      throw new Error('La semivida debe ser positiva.');
    }
    if (!DECAY_MODES.includes(this.decay_mode)) {
      throw new Error('Modo de desintegración no reconocido.');
    }
    if (this.decay_mode === 'ALPHA' && (this.mass_number < 4 || this.atomic_number < 2)) {
      throw new Error('Núcleo incompatible con desintegración alfa.');
    }
    if (
      (this.decay_mode === 'BETA_PLUS' || this.decay_mode === 'ELECTRON_CAPTURE') &&
      this.atomic_number < 1
    ) {
      throw new Error('Número atómico insuficiente.');
    }
    if (this.decay_mode === 'BETA_MINUS' && this.atomic_number >= this.mass_number) {
      throw new Error('No hay neutrones disponibles para desintegración β⁻.');
    }
    return true;
  }

  daughter_nucleus(): { mass_number: number; atomic_number: number; symbol: string } {
    this.validate();

    let daughterA = this.mass_number;
    let daughterZ = this.atomic_number;

    if (this.decay_mode === 'ALPHA') {
      daughterA = this.mass_number - 4;
      daughterZ = this.atomic_number - 2;
    } else if (this.decay_mode === 'BETA_MINUS') {
      daughterA = this.mass_number;
      daughterZ = this.atomic_number + 1;
    } else {
      daughterA = this.mass_number;
      daughterZ = this.atomic_number - 1;
    }

    return {
      mass_number: daughterA,
      atomic_number: daughterZ,
      symbol: inferIsotopeSymbol('', daughterZ, daughterA),
    };
  }
}

// ============================================================
// 5. RESULTADO DE SIMULACION
// ============================================================

export interface DecayResult {
  isotope: string;
  decay_mode: DecayMode;

  elapsed_seconds: number;
  elapsed_years: number;

  initial_atoms: number;
  remaining_atoms: number;
  decayed_atoms: number;

  remaining_percentage: number;
  elapsed_half_lives: number;

  decay_constant_per_second: number;

  initial_activity_bq: number;
  final_activity_bq: number;

  daughter_mass_number: number;
  daughter_atomic_number: number;
  daughter_symbol: string;
}

export interface DecayEvent {
  module: 'NUCLEAR_DECAY';
  event: 'DECAY_SIMULATION';
  data: DecayResult;
}

// ============================================================
// 6. MOTOR DE DESINTEGRACION
// ============================================================

export class NuclearDecayEngine {
  public readonly history: Map<string, DecayResult> = new Map();
  private listeners: Set<() => void> = new Set();

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(): void {
    this.listeners.forEach((fn) => fn());
  }

  static calculate_decay_constant(isotope: RadioactiveIsotope): number {
    isotope.validate();
    // lambda = ln(2) / semivida
    return LN_2 / isotope.half_life_seconds;
  }

  simulate(
    isotope: RadioactiveIsotope,
    initial_atoms: number,
    elapsed_seconds: number,
    simulation_id?: string,
    recordHistory = true
  ): DecayResult {
    isotope.validate();

    if (!Number.isFinite(initial_atoms) || initial_atoms < 0) {
      throw new Error('Cantidad inicial inválida.');
    }
    if (!Number.isFinite(elapsed_seconds) || elapsed_seconds < 0) {
      throw new Error('Tiempo transcurrido inválido.');
    }

    const decay_constant = NuclearDecayEngine.calculate_decay_constant(isotope);

    // Ley de desintegración exponencial: N(t) = N0 * exp(-lambda * t)
    const remaining_atoms = initial_atoms * Math.exp(-decay_constant * elapsed_seconds);
    const decayed_atoms = initial_atoms - remaining_atoms;
    const remaining_percentage =
      initial_atoms > 0 ? (100.0 * remaining_atoms) / initial_atoms : 0.0;
    const elapsed_half_lives = elapsed_seconds / isotope.half_life_seconds;

    // Actividad radiactiva: A = lambda * N (Bq = desintegraciones / s)
    const initial_activity_bq = decay_constant * initial_atoms;
    const final_activity_bq = decay_constant * remaining_atoms;

    const daughter = isotope.daughter_nucleus();

    const result: DecayResult = {
      isotope: isotope.symbol,
      decay_mode: isotope.decay_mode,
      elapsed_seconds,
      elapsed_years: elapsed_seconds / SECONDS_PER_YEAR,
      initial_atoms,
      remaining_atoms,
      decayed_atoms,
      remaining_percentage,
      elapsed_half_lives,
      decay_constant_per_second: decay_constant,
      initial_activity_bq,
      final_activity_bq,
      daughter_mass_number: daughter.mass_number,
      daughter_atomic_number: daughter.atomic_number,
      daughter_symbol: daughter.symbol,
    };

    if (recordHistory) {
      const key = simulation_id ?? `${isotope.symbol}_${this.history.size + 1}`;
      this.history.set(key, result);
      this.notify();
    }

    return result;
  }

  time_series(
    isotope: RadioactiveIsotope,
    initial_atoms: number,
    times_seconds: number[],
    recordHistory = false
  ): DecayResult[] {
    return times_seconds.map((time_value, index) =>
      this.simulate(
        isotope,
        initial_atoms,
        time_value,
        `${isotope.symbol}_serie_${index + 1}`,
        recordHistory
      )
    );
  }

  clear_history(): void {
    this.history.clear();
    this.notify();
  }

  report(): Record<string, DecayResult> {
    const out: Record<string, DecayResult> = {};
    for (const [key, res] of this.history.entries()) {
      out[key] = res;
    }
    return out;
  }

  export_json(): string {
    return JSON.stringify(this.report(), null, 4);
  }
}

// ============================================================
// 7. INTERFAZ CON EL MOTOR CENTRAL PHOTONIC
// ============================================================

export class PhotonicDecayInterface {
  public readonly decay_engine: NuclearDecayEngine;
  public central_engine: unknown = null;

  constructor(decay_engine: NuclearDecayEngine, central_engine: unknown = null) {
    this.decay_engine = decay_engine;
    this.central_engine = central_engine;
  }

  analyze(
    isotope: RadioactiveIsotope,
    initial_atoms: number,
    elapsed_seconds: number,
    simulation_id?: string
  ): DecayEvent {
    const result = this.decay_engine.simulate(
      isotope,
      initial_atoms,
      elapsed_seconds,
      simulation_id
    );

    const event: DecayEvent = {
      module: 'NUCLEAR_DECAY',
      event: 'DECAY_SIMULATION',
      data: result,
    };

    if (this.central_engine) {
      const target = this.central_engine as {
        receive_event?: (channel: string, event: unknown) => boolean;
      };
      if (typeof target.receive_event === 'function') {
        target.receive_event('NUCLEAR_DECAY', event);
      }
    }

    return event;
  }

  connect_central_engine(central_engine: unknown = motorCentralPhotonic): {
    connected: boolean;
    engine: string;
  } {
    this.central_engine = central_engine;
    const target = central_engine as {
      nombre?: string;
      registrar_modulo?: (name: string, mod: unknown) => boolean;
    };
    if (target && typeof target.registrar_modulo === 'function') {
      target.registrar_modulo('nuclear_decay', this);
    }
    return {
      connected: true,
      engine: target?.nombre || 'MotorPrincipalPhotonic40x40',
    };
  }
}

export const globalDecayEngine = new NuclearDecayEngine();
export const globalPhotonicDecay = new PhotonicDecayInterface(globalDecayEngine);

// Simulación inicial verificada equivalente al __main__ Python (C-14 tras 2 semividas ≈ 25.00%)
const defaultC14 = new RadioactiveIsotope(
  'Carbono-14',
  'C-14',
  14,
  6,
  5730.0 * SECONDS_PER_YEAR,
  'BETA_MINUS'
);

globalDecayEngine.simulate(
  defaultC14,
  1_000_000_000_000,
  2.0 * defaultC14.half_life_seconds,
  'carbono14_dos_semividas'
);

globalPhotonicDecay.connect_central_engine(motorCentralPhotonic);
