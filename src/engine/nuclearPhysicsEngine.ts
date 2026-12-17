import { motorCentralPhotonic } from './photonicEngine';
import { computeSha256Hex } from './molecularChemistryEngine';

export type NuclearSpeciesKind = 'nucleus' | 'particle';

export class NuclearSpecies {
  constructor(
    public name: string,
    public mass_number: number,
    public charge: number,
    public atomic_number: number | null = null,
    public kind: NuclearSpeciesKind = 'nucleus',
    public half_life: string | null = null
  ) {}

  validate(): boolean {
    if (this.mass_number < 0) return false;
    if (this.atomic_number !== null) {
      if (this.atomic_number < 0) return false;
      if (this.atomic_number > this.mass_number) return false;
    }
    return true;
  }
}

export interface NuclearReaction {
  reaction_id: string;
  reactants: string[];
  products: string[];
  process: string;
  description?: string;
}

export class ParticleCatalog {
  public readonly particles: Map<string, NuclearSpecies>;

  constructor() {
    this.particles = new Map<string, NuclearSpecies>([
      ['proton', new NuclearSpecies('proton', 1, +1, 1, 'particle', 'Estable')],
      ['neutron', new NuclearSpecies('neutron', 1, 0, 0, 'particle', '611 s (libre)')],
      ['electron', new NuclearSpecies('electron', 0, -1, null, 'particle', 'Estable')],
      ['positron', new NuclearSpecies('positron', 0, +1, null, 'particle', 'Antipartícula')],
      ['neutrino', new NuclearSpecies('neutrino', 0, 0, null, 'particle', 'Estable')],
      ['antineutrino', new NuclearSpecies('antineutrino', 0, 0, null, 'particle', 'Estable')],
      ['alpha', new NuclearSpecies('alpha', 4, +2, 2, 'nucleus', 'Estable (4He)')],
    ]);
  }

  get(name: string): NuclearSpecies | undefined {
    return this.particles.get(name);
  }

  list(): NuclearSpecies[] {
    return Array.from(this.particles.values());
  }
}

export class IsotopeRegistry {
  public readonly isotopes: Map<string, NuclearSpecies> = new Map();

  register(isotope: NuclearSpecies): {
    registered: boolean;
    isotope: string;
    protons: number;
    neutrons: number;
  } {
    if (!isotope.validate()) {
      throw new Error('Isótopo no válido');
    }
    if (isotope.kind !== 'nucleus') {
      throw new Error('Debe registrarse un núcleo');
    }
    if (isotope.atomic_number === null) {
      throw new Error('Falta el número atómico');
    }

    this.isotopes.set(isotope.name, isotope);
    return {
      registered: true,
      isotope: isotope.name,
      protons: isotope.atomic_number,
      neutrons: isotope.mass_number - isotope.atomic_number,
    };
  }

  get(name: string): NuclearSpecies | undefined {
    return this.isotopes.get(name);
  }

  list(): NuclearSpecies[] {
    return Array.from(this.isotopes.values());
  }
}

export interface NuclearTotals {
  mass_number: number;
  charge: number;
}

export interface NuclearBalanceReport {
  mass_number_conserved: boolean;
  charge_conserved: boolean;
  initial: NuclearTotals;
  final: NuclearTotals;
  balanced: boolean;
}

export class NuclearValidator {
  static calculate_totals(species_list: NuclearSpecies[]): NuclearTotals {
    const mass_number = species_list.reduce((acc, item) => acc + item.mass_number, 0);
    const charge = species_list.reduce((acc, item) => acc + item.charge, 0);
    return { mass_number, charge };
  }

  static validate_reaction(
    reactants: NuclearSpecies[],
    products: NuclearSpecies[]
  ): NuclearBalanceReport {
    const initial = this.calculate_totals(reactants);
    const final = this.calculate_totals(products);

    const mass_number_conserved = initial.mass_number === final.mass_number;
    const charge_conserved = initial.charge === final.charge;

    return {
      mass_number_conserved,
      charge_conserved,
      initial,
      final,
      balanced: mass_number_conserved && charge_conserved,
    };
  }
}

export interface NuclearEvaluationResult {
  valid?: boolean;
  reason?: string;
  reaction_id?: string;
  process?: string;
  description?: string;
  balance?: NuclearBalanceReport;
  status?: 'BALANCED' | 'UNBALANCED';
  timestamp?: number;
}

export interface NuclearIsotopeReport {
  name: string;
  mass_number: number;
  atomic_number: number;
  protons: number;
  neutrons: number;
  half_life: string | null;
}

function stableStringify(value: unknown): string {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map(stableStringify).join(',')}]`;
  }
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${stableStringify(obj[k])}`).join(',')}}`;
}

export class NuclearReactionEngine {
  public readonly catalog: ParticleCatalog = new ParticleCatalog();
  public readonly isotopes: IsotopeRegistry = new IsotopeRegistry();
  public readonly reactions: Map<string, NuclearReaction> = new Map();
  public readonly history: NuclearEvaluationResult[] = [];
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

  register_isotope(isotope: NuclearSpecies) {
    const res = this.isotopes.register(isotope);
    this.notify();
    return res;
  }

  register_reaction(reaction: NuclearReaction): {
    registered: boolean;
    reaction_id: string;
  } {
    if (this.reactions.has(reaction.reaction_id)) {
      throw new Error('ID de reacción duplicado');
    }
    this.reactions.set(reaction.reaction_id, reaction);
    this.notify();
    return {
      registered: true,
      reaction_id: reaction.reaction_id,
    };
  }

  resolve_species(name: string): NuclearSpecies | null {
    return this.isotopes.get(name) ?? this.catalog.get(name) ?? null;
  }

  evaluate_reaction(reaction_id: string): NuclearEvaluationResult {
    const reaction = this.reactions.get(reaction_id);
    if (!reaction) {
      return {
        valid: false,
        reason: 'Reacción no registrada',
      };
    }

    const reactants = reaction.reactants.map((n) => this.resolve_species(n));
    const products = reaction.products.map((n) => this.resolve_species(n));

    if (
      reactants.some((item) => item === null) ||
      products.some((item) => item === null)
    ) {
      return {
        valid: false,
        reason: 'Especie nuclear desconocida',
      };
    }

    const balance = NuclearValidator.validate_reaction(
      reactants as NuclearSpecies[],
      products as NuclearSpecies[]
    );

    const result: NuclearEvaluationResult = {
      reaction_id,
      process: reaction.process,
      description: reaction.description ?? '',
      balance,
      status: balance.balanced ? 'BALANCED' : 'UNBALANCED',
      timestamp: Date.now() / 1000,
    };

    this.history.push(result);
    this.notify();
    return result;
  }

  nuclear_report(isotope_name: string): NuclearIsotopeReport | null {
    const isotope = this.isotopes.get(isotope_name);
    if (!isotope || isotope.atomic_number === null) return null;
    return {
      name: isotope.name,
      mass_number: isotope.mass_number,
      atomic_number: isotope.atomic_number,
      protons: isotope.atomic_number,
      neutrons: isotope.mass_number - isotope.atomic_number,
      half_life: isotope.half_life,
    };
  }

  async export_state(): Promise<{
    state: {
      isotopes: Record<string, NuclearIsotopeReport | null>;
      reactions: string[];
      history: NuclearEvaluationResult[];
    };
    sha256: string;
  }> {
    const isotopesObj: Record<string, NuclearIsotopeReport | null> = {};
    for (const name of this.isotopes.isotopes.keys()) {
      isotopesObj[name] = this.nuclear_report(name);
    }

    const state = {
      isotopes: isotopesObj,
      reactions: Array.from(this.reactions.keys()),
      history: this.history,
    };

    const serialized = stableStringify(state);
    const sha256 = await computeSha256Hex(serialized);
    return { state, sha256 };
  }
}

export class PhotonicNuclearInterface {
  public readonly nuclear: NuclearReactionEngine;
  public central_engine: unknown = null;

  constructor(central_engine: unknown = null) {
    this.nuclear = new NuclearReactionEngine();
    this.central_engine = central_engine;
    this.seedDefaults();
  }

  private seedDefaults(): void {
    // Isótopos teóricos base del módulo + fusión deuterio-tritio
    this.nuclear.register_isotope(
      new NuclearSpecies('Carbono-14', 14, 6, 6, 'nucleus', '5730 años')
    );
    this.nuclear.register_isotope(
      new NuclearSpecies('Nitrogeno-14', 14, 7, 7, 'nucleus', 'Estable')
    );
    this.nuclear.register_isotope(
      new NuclearSpecies('Uranio-238', 238, 92, 92, 'nucleus', '4.468 millones de años')
    );
    this.nuclear.register_isotope(
      new NuclearSpecies('Torio-234', 234, 90, 90, 'nucleus', '24.1 días')
    );
    this.nuclear.register_isotope(
      new NuclearSpecies('Deuterio-2', 2, 1, 1, 'nucleus', 'Estable')
    );
    this.nuclear.register_isotope(
      new NuclearSpecies('Tritio-3', 3, 1, 1, 'nucleus', '12.32 años')
    );
    this.nuclear.register_isotope(
      new NuclearSpecies('Helio-4', 4, 2, 2, 'nucleus', 'Estable')
    );
    this.nuclear.register_isotope(
      new NuclearSpecies('Carbono-11', 11, 6, 6, 'nucleus', '20.36 min')
    );
    this.nuclear.register_isotope(
      new NuclearSpecies('Boro-11', 11, 5, 5, 'nucleus', 'Estable')
    );

    // Reacciones
    this.nuclear.register_reaction({
      reaction_id: 'BETA_C14',
      reactants: ['Carbono-14'],
      products: ['Nitrogeno-14', 'electron', 'antineutrino'],
      process: 'BETA_MINUS',
      description: 'Transformación de un neutrón en protón (¹⁴C → ¹⁴N + e⁻ + ν̄ₑ)',
    });

    this.nuclear.register_reaction({
      reaction_id: 'ALPHA_U238',
      reactants: ['Uranio-238'],
      products: ['Torio-234', 'alpha'],
      process: 'ALPHA_DECAY',
      description: 'Emisión de un núcleo de helio-4 (²³⁸U → ²³⁴Th + α)',
    });

    this.nuclear.register_reaction({
      reaction_id: 'FUSION_DT',
      reactants: ['Deuterio-2', 'Tritio-3'],
      products: ['Helio-4', 'neutron'],
      process: 'THERMONUCLEAR_FUSION',
      description: 'Fusión Deuterio-Tritio con conservación bariónica (A=5, Z=2)',
    });

    this.nuclear.register_reaction({
      reaction_id: 'BETA_PLUS_C11',
      reactants: ['Carbono-11'],
      products: ['Boro-11', 'positron', 'neutrino'],
      process: 'BETA_PLUS',
      description: 'Emisión de positrón en tomografía PET (¹¹C → ¹¹B + e⁺ + νₑ)',
    });

    this.nuclear.register_reaction({
      reaction_id: 'PRUEBA_DESBALANCEADA',
      reactants: ['Uranio-238'],
      products: ['Torio-234'],
      process: 'CONTROL_CHECK',
      description: 'Caso de control sin partícula alfa emitida para validar conservación',
    });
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
      target.registrar_modulo('nuclear_physics', this);
    }
    return {
      connected: true,
      engine: target?.nombre || 'MotorPrincipalPhotonic40x40',
    };
  }

  publish_event(event: unknown): { published: boolean; reason?: string } {
    if (!this.central_engine) {
      return {
        published: false,
        reason: 'Motor central no conectado',
      };
    }
    const target = this.central_engine as {
      receive_event?: (channel: string, event: unknown) => boolean;
    };
    if (typeof target.receive_event === 'function') {
      target.receive_event('NUCLEAR_PHYSICS', event);
      return { published: true };
    }
    return {
      published: false,
      reason: 'API receive_event no disponible',
    };
  }
}

export const globalPhotonicNuclear = new PhotonicNuclearInterface();
globalPhotonicNuclear.connect_central_engine(motorCentralPhotonic);
