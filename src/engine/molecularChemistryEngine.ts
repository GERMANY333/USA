import { motorCentralPhotonic } from './photonicEngine';

export interface ChemAtom {
  element: string;
  charge: number;
  isotope: number | null;
}

export interface ChemBond {
  atom_a: number;
  atom_b: number;
  order: 1 | 2 | 3;
}

export interface MoleculeMetadata {
  [key: string]: unknown;
}

export class Molecule {
  public name: string;
  public atoms: ChemAtom[];
  public bonds: ChemBond[];
  public metadata: MoleculeMetadata;

  constructor(
    name: string,
    atoms: ChemAtom[],
    bonds: ChemBond[] = [],
    metadata: MoleculeMetadata = {}
  ) {
    this.name = name;
    this.atoms = atoms.map((a) => ({
      element: a.element,
      charge: a.charge ?? 0,
      isotope: a.isotope ?? null,
    }));
    this.bonds = bonds.map((b) => ({ ...b }));
    this.metadata = { ...metadata };
  }

  formula(): string {
    const counts = this.composition();
    const preferred = ['C', 'H', 'N', 'O', 'P', 'S'];
    const keys = Object.keys(counts).sort((a, b) => {
      const ia = preferred.indexOf(a);
      const ib = preferred.indexOf(b);
      const pa = ia >= 0 ? ia : 99;
      const pb = ib >= 0 ? ib : 99;
      if (pa !== pb) return pa - pb;
      return a.localeCompare(b);
    });

    return keys
      .map((el) => `${el}${counts[el] > 1 ? counts[el] : ''}`)
      .join('');
  }

  total_charge(): number {
    return this.atoms.reduce((acc, a) => acc + (a.charge || 0), 0);
  }

  composition(): Record<string, number> {
    const counts: Record<string, number> = {};
    for (const atom of this.atoms) {
      counts[atom.element] = (counts[atom.element] ?? 0) + 1;
    }
    return counts;
  }
}

export interface CompositionComparison {
  atoms_conserved: boolean;
  charge_conserved: boolean;
  reactants: Record<string, number>;
  products: Record<string, number>;
  charge_before: number;
  charge_after: number;
  balanced: boolean;
}

export class MolecularValidator {
  static validate_graph(molecule: Molecule): [boolean, string] {
    const atomCount = molecule.atoms.length;
    if (atomCount === 0) {
      return [false, 'La molécula debe contener al menos un átomo'];
    }
    for (const bond of molecule.bonds) {
      if (bond.atom_a < 0 || bond.atom_a >= atomCount) {
        return [false, 'Índice atómico A fuera de rango'];
      }
      if (bond.atom_b < 0 || bond.atom_b >= atomCount) {
        return [false, 'Índice atómico B fuera de rango'];
      }
      if (bond.atom_a === bond.atom_b) {
        return [false, 'Un enlace no puede unir un átomo consigo mismo'];
      }
      if (bond.order !== 1 && bond.order !== 2 && bond.order !== 3) {
        return [false, 'Orden de enlace no admitido'];
      }
    }
    return [true, 'Grafo estructural correcto'];
  }

  static compare_composition(
    reactants: Molecule[],
    products: Molecule[]
  ): CompositionComparison {
    const before: Record<string, number> = {};
    const after: Record<string, number> = {};
    let charge_before = 0;
    let charge_after = 0;

    for (const mol of reactants) {
      const comp = mol.composition();
      for (const [el, count] of Object.entries(comp)) {
        before[el] = (before[el] ?? 0) + count;
      }
      charge_before += mol.total_charge();
    }

    for (const mol of products) {
      const comp = mol.composition();
      for (const [el, count] of Object.entries(comp)) {
        after[el] = (after[el] ?? 0) + count;
      }
      charge_after += mol.total_charge();
    }

    const beforeKeys = Object.keys(before).sort();
    const afterKeys = Object.keys(after).sort();
    const atoms_conserved =
      beforeKeys.length === afterKeys.length &&
      beforeKeys.every((k, idx) => k === afterKeys[idx] && before[k] === after[k]);

    const charge_conserved = charge_before === charge_after;

    return {
      atoms_conserved,
      charge_conserved,
      reactants: before,
      products: after,
      charge_before,
      charge_after,
      balanced: atoms_conserved && charge_conserved,
    };
  }
}

export interface ChemicalReaction {
  reaction_id: string;
  reactants: string[];
  products: string[];
  conditions: Record<string, string | number | boolean>;
  description?: string;
}

export class ReactionRegistry {
  public reactions: Map<string, ChemicalReaction> = new Map();

  register(reaction: ChemicalReaction): void {
    if (this.reactions.has(reaction.reaction_id)) {
      throw new Error('ID de reacción duplicado');
    }
    this.reactions.set(reaction.reaction_id, reaction);
  }

  get(reaction_id: string): ChemicalReaction | undefined {
    return this.reactions.get(reaction_id);
  }

  list_reactions(): string[] {
    return Array.from(this.reactions.keys());
  }
}

export interface ReactionEvaluationResult {
  valid?: boolean;
  reason?: string;
  reaction_id?: string;
  balance?: CompositionComparison;
  conditions?: Record<string, string | number | boolean>;
  description?: string;
  status?: 'BALANCED' | 'UNBALANCED';
  timestamp?: number;
}

export interface MolecularReport {
  name: string;
  formula: string;
  composition: Record<string, number>;
  charge: number;
  atoms: number;
  bonds: number;
  metadata: MoleculeMetadata;
}

export async function computeSha256Hex(input: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback FNV-1a expanded to 64 hex chars if subtle crypto unavailable
  let h1 = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h1 ^= input.charCodeAt(i);
    h1 = Math.imul(h1, 0x01000193);
  }
  return Math.abs(h1).toString(16).padStart(64, '0');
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

export class MolecularChemistryEngine {
  public molecules: Map<string, Molecule> = new Map();
  public registry: ReactionRegistry = new ReactionRegistry();
  public history: ReactionEvaluationResult[] = [];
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

  register_molecule(molecule: Molecule): {
    registered: boolean;
    name: string;
    formula: string;
    message: string;
  } {
    const [valid, message] = MolecularValidator.validate_graph(molecule);
    if (!valid) {
      throw new Error(message);
    }
    this.molecules.set(molecule.name, molecule);
    this.notify();
    return {
      registered: true,
      name: molecule.name,
      formula: molecule.formula(),
      message,
    };
  }

  add_bond_to_molecule(
    molecule_name: string,
    atom_a: number,
    atom_b: number,
    order: 1 | 2 | 3 = 1
  ): { valid: boolean; message: string } {
    const mol = this.molecules.get(molecule_name);
    if (!mol) {
      return { valid: false, message: 'Molécula no encontrada' };
    }
    const candidate = new Molecule(
      mol.name,
      mol.atoms,
      [...mol.bonds, { atom_a, atom_b, order }],
      mol.metadata
    );
    const [valid, message] = MolecularValidator.validate_graph(candidate);
    if (!valid) {
      return { valid, message };
    }
    this.molecules.set(molecule_name, candidate);
    this.notify();
    return { valid: true, message };
  }

  register_reaction(reaction: ChemicalReaction): {
    registered: boolean;
    reaction_id: string;
  } {
    for (const name of [...reaction.reactants, ...reaction.products]) {
      if (!this.molecules.has(name)) {
        throw new Error(`Molécula no registrada: ${name}`);
      }
    }
    this.registry.register(reaction);
    this.notify();
    return {
      registered: true,
      reaction_id: reaction.reaction_id,
    };
  }

  evaluate_reaction(reaction_id: string): ReactionEvaluationResult {
    const reaction = this.registry.get(reaction_id);
    if (!reaction) {
      return {
        valid: false,
        reason: 'Reacción desconocida',
      };
    }

    const reactants = reaction.reactants.map((name) => this.molecules.get(name)!);
    const products = reaction.products.map((name) => this.molecules.get(name)!);
    const balance = MolecularValidator.compare_composition(reactants, products);

    const result: ReactionEvaluationResult = {
      reaction_id,
      balance,
      conditions: reaction.conditions,
      description: reaction.description ?? '',
      status: balance.balanced ? 'BALANCED' : 'UNBALANCED',
      timestamp: Date.now() / 1000,
    };

    this.history.push(result);
    this.notify();
    return result;
  }

  molecular_report(molecule_name: string): MolecularReport | null {
    const molecule = this.molecules.get(molecule_name);
    if (!molecule) return null;
    return {
      name: molecule.name,
      formula: molecule.formula(),
      composition: molecule.composition(),
      charge: molecule.total_charge(),
      atoms: molecule.atoms.length,
      bonds: molecule.bonds.length,
      metadata: molecule.metadata,
    };
  }

  async export_state(): Promise<{
    state: {
      molecules: Record<string, MolecularReport | null>;
      reactions: string[];
      history: ReactionEvaluationResult[];
    };
    sha256: string;
  }> {
    const moleculesObj: Record<string, MolecularReport | null> = {};
    for (const name of this.molecules.keys()) {
      moleculesObj[name] = this.molecular_report(name);
    }
    const state = {
      molecules: moleculesObj,
      reactions: this.registry.list_reactions(),
      history: this.history,
    };
    const serialized = stableStringify(state);
    const sha256 = await computeSha256Hex(serialized);
    return { state, sha256 };
  }
}

export class PhotonicChemistryInterface {
  public readonly chemistry: MolecularChemistryEngine;
  public central_engine: unknown = null;
  public publishedCount: number = 0;

  constructor(central_engine: unknown = null) {
    this.chemistry = new MolecularChemistryEngine();
    this.central_engine = central_engine;
    this.seedDefaults();
  }

  private seedDefaults(): void {
    // Molecules
    const ch4 = new Molecule(
      'Metano',
      [
        { element: 'C', charge: 0, isotope: 12 },
        { element: 'H', charge: 0, isotope: 1 },
        { element: 'H', charge: 0, isotope: 1 },
        { element: 'H', charge: 0, isotope: 1 },
        { element: 'H', charge: 0, isotope: 1 },
      ],
      [
        { atom_a: 0, atom_b: 1, order: 1 },
        { atom_a: 0, atom_b: 2, order: 1 },
        { atom_a: 0, atom_b: 3, order: 1 },
        { atom_a: 0, atom_b: 4, order: 1 },
      ],
      { categoria: 'Hidrocarburo' }
    );

    const o2 = new Molecule(
      'Oxigeno_O2',
      [
        { element: 'O', charge: 0, isotope: 16 },
        { element: 'O', charge: 0, isotope: 16 },
      ],
      [{ atom_a: 0, atom_b: 1, order: 2 }],
      { estado: 'gas' }
    );

    const co2 = new Molecule(
      'DioxidoCarbono_CO2',
      [
        { element: 'C', charge: 0, isotope: 12 },
        { element: 'O', charge: 0, isotope: 16 },
        { element: 'O', charge: 0, isotope: 16 },
      ],
      [
        { atom_a: 0, atom_b: 1, order: 2 },
        { atom_a: 0, atom_b: 2, order: 2 },
      ],
      { simetria: 'lineal' }
    );

    const h2o = new Molecule(
      'Agua_H2O',
      [
        { element: 'O', charge: 0, isotope: 16 },
        { element: 'H', charge: 0, isotope: 1 },
        { element: 'H', charge: 0, isotope: 1 },
      ],
      [
        { atom_a: 0, atom_b: 1, order: 1 },
        { atom_a: 0, atom_b: 2, order: 1 },
      ],
      { solvente: 'universal' }
    );

    const h2 = new Molecule(
      'Hidrogeno_H2',
      [
        { element: 'H', charge: 0, isotope: 1 },
        { element: 'H', charge: 0, isotope: 1 },
      ],
      [{ atom_a: 0, atom_b: 1, order: 1 }],
      { estado: 'gas' }
    );

    const h3oPlus = new Molecule(
      'Hidronio_H3O+',
      [
        { element: 'O', charge: 1, isotope: 16 },
        { element: 'H', charge: 0, isotope: 1 },
        { element: 'H', charge: 0, isotope: 1 },
        { element: 'H', charge: 0, isotope: 1 },
      ],
      [
        { atom_a: 0, atom_b: 1, order: 1 },
        { atom_a: 0, atom_b: 2, order: 1 },
        { atom_a: 0, atom_b: 3, order: 1 },
      ],
      { ion: 'cation' }
    );

    const ohMinus = new Molecule(
      'Hidroxilo_OH-',
      [
        { element: 'O', charge: -1, isotope: 16 },
        { element: 'H', charge: 0, isotope: 1 },
      ],
      [{ atom_a: 0, atom_b: 1, order: 1 }],
      { ion: 'anion' }
    );

    const c2h2 = new Molecule(
      'Acetileno_C2H2',
      [
        { element: 'C', charge: 0, isotope: 12 },
        { element: 'C', charge: 0, isotope: 12 },
        { element: 'H', charge: 0, isotope: 1 },
        { element: 'H', charge: 0, isotope: 1 },
      ],
      [
        { atom_a: 0, atom_b: 1, order: 3 },
        { atom_a: 0, atom_b: 2, order: 1 },
        { atom_a: 1, atom_b: 3, order: 1 },
      ],
      { categoria: 'Alquino', enlace_alta_energia: 'triple' }
    );

    const h2so4 = new Molecule(
      'AcidoSulfurico_H2SO4',
      [
        { element: 'S', charge: 0, isotope: 32 },
        { element: 'O', charge: 0, isotope: 16 },
        { element: 'O', charge: 0, isotope: 16 },
        { element: 'O', charge: 0, isotope: 16 },
        { element: 'O', charge: 0, isotope: 16 },
        { element: 'H', charge: 0, isotope: 1 },
        { element: 'H', charge: 0, isotope: 1 },
      ],
      [
        { atom_a: 0, atom_b: 1, order: 2 },
        { atom_a: 0, atom_b: 2, order: 2 },
        { atom_a: 0, atom_b: 3, order: 1 },
        { atom_a: 0, atom_b: 4, order: 1 },
        { atom_a: 3, atom_b: 5, order: 1 },
        { atom_a: 4, atom_b: 6, order: 1 },
      ],
      { categoria: 'Oxiácido', valencia_central: 6 }
    );

    [ch4, o2, co2, h2o, h2, h3oPlus, ohMinus, c2h2, h2so4].forEach((m) =>
      this.chemistry.register_molecule(m)
    );

    // Reactions
    this.chemistry.register_reaction({
      reaction_id: 'RXN_COMBUSTION_METANO',
      reactants: ['Metano', 'Oxigeno_O2', 'Oxigeno_O2'],
      products: ['DioxidoCarbono_CO2', 'Agua_H2O', 'Agua_H2O'],
      conditions: { temperatura_K: 850, presion_atm: 1.0, fotoactivacion_nm: 528 },
      description: 'Combustión completa estequiométrica: CH4 + 2 O2 -> CO2 + 2 H2O',
    });

    this.chemistry.register_reaction({
      reaction_id: 'RXN_SINTESIS_AGUA',
      reactants: ['Hidrogeno_H2', 'Hidrogeno_H2', 'Oxigeno_O2'],
      products: ['Agua_H2O', 'Agua_H2O'],
      conditions: { temperatura_K: 298, presion_atm: 1.0, catalizador: 'Pt' },
      description: 'Síntesis equilibrada de agua: 2 H2 + O2 -> 2 H2O',
    });

    this.chemistry.register_reaction({
      reaction_id: 'RXN_NEUTRALIZACION_IONICA',
      reactants: ['Hidronio_H3O+', 'Hidroxilo_OH-'],
      products: ['Agua_H2O', 'Agua_H2O'],
      conditions: { temperatura_K: 298, ph_objetivo: 7.0 },
      description: 'Neutralización ácido-base con conservación de masa y carga (+1 - 1 = 0)',
    });

    this.chemistry.register_reaction({
      reaction_id: 'RXN_PRUEBA_DESBALANCEADA',
      reactants: ['Metano', 'Oxigeno_O2'],
      products: ['DioxidoCarbono_CO2', 'Agua_H2O'],
      conditions: { temperatura_K: 500, modo: 'validacion_negativa' },
      description: 'Caso de control desbalanceado (falta O2 y H2O) para verificar MolecularValidator',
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
      target.registrar_modulo('molecular_chemistry', this);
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
      target.receive_event('CHEMISTRY', event);
      this.publishedCount += 1;
      return { published: true };
    }
    return {
      published: false,
      reason: 'El motor central no implementa receive_event',
    };
  }
}

export const globalPhotonicChemistry = new PhotonicChemistryInterface();
globalPhotonicChemistry.connect_central_engine(motorCentralPhotonic);
