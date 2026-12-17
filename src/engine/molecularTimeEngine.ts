import { motorCentralPhotonic } from './photonicEngine';

export const VALENCE_LIMITS: Record<string, number> = {
  H: 1,
  C: 4,
  N: 3,
  O: 2,
  F: 1,
  P: 5,
  S: 6,
  Cl: 1,
  Br: 1,
  I: 1,
};

export type SupportedElement = keyof typeof VALENCE_LIMITS;

export const ELEMENT_METADATA: Record<
  string,
  { name: string; color: string; mass: number }
> = {
  H: { name: 'Hidrógeno', color: '#e2e8f0', mass: 1.008 },
  C: { name: 'Carbono', color: '#38bdf8', mass: 12.011 },
  N: { name: 'Nitrógeno', color: '#818cf8', mass: 14.007 },
  O: { name: 'Oxígeno', color: '#fb7185', mass: 15.999 },
  F: { name: 'Flúor', color: '#34d399', mass: 18.998 },
  P: { name: 'Fósforo', color: '#fb923c', mass: 30.974 },
  S: { name: 'Azufre', color: '#facc15', mass: 32.06 },
  Cl: { name: 'Cloro', color: '#4ade80', mass: 35.45 },
  Br: { name: 'Bromo', color: '#f97316', mass: 79.904 },
  I: { name: 'Yodo', color: '#c084fc', mass: 126.904 },
};

export interface AtomData {
  atom_id: string;
  element: string;
  charge: number;
}

export interface BondData {
  atom_a: string;
  atom_b: string;
  order: 1 | 2 | 3;
}

export interface ValidationReport {
  valid: boolean;
  errors: string[];
  formula: string;
  atoms: number;
  bonds: number;
  valences: Record<string, number>;
}

export interface MoleculeDescription {
  name: string;
  formula: string;
  atoms: Array<{ id: string; element: string; charge: number; valence: number; limit: number }>;
  bonds: Array<{ a: string; b: string; order: 1 | 2 | 3; key: string }>;
  validation: ValidationReport;
}

export interface TransformResult {
  success: boolean;
  result?: MoleculeDescription;
  error?: string;
}

export interface ReverseResult {
  success: boolean;
  restored_state?: MoleculeDescription;
  message?: string;
}

export function makeBondKey(a: string, b: string): string {
  return a < b ? `${a}::${b}` : `${b}::${a}`;
}

export class Atom implements AtomData {
  constructor(
    public atom_id: string,
    public element: string,
    public charge: number = 0
  ) {}
}

export class Bond implements BondData {
  constructor(
    public atom_a: string,
    public atom_b: string,
    public order: 1 | 2 | 3 = 1
  ) {}

  key(): string {
    return makeBondKey(this.atom_a, this.atom_b);
  }
}

export class MolecularGraph {
  public name: string;
  public atoms: Map<string, Atom>;
  public bonds: Map<string, Bond>;

  constructor(name: string = 'unnamed') {
    this.name = name;
    this.atoms = new Map();
    this.bonds = new Map();
  }

  add_atom(atom_id: string, element: string, charge: number = 0): void {
    const cleanId = atom_id.trim();
    if (!cleanId) {
      throw new Error('Atom ID cannot be empty');
    }
    if (this.atoms.has(cleanId)) {
      throw new Error('Atom already exists');
    }
    if (!(element in VALENCE_LIMITS)) {
      throw new Error('Unsupported element');
    }
    this.atoms.set(cleanId, new Atom(cleanId, element, charge));
  }

  add_bond(atom_a: string, atom_b: string, order: number = 1): void {
    if (!this.atoms.has(atom_a) || !this.atoms.has(atom_b)) {
      throw new Error('Unknown atom');
    }
    if (atom_a === atom_b) {
      throw new Error('Invalid self-bond');
    }
    if (order !== 1 && order !== 2 && order !== 3) {
      throw new Error('Invalid bond order');
    }
    const bond = new Bond(atom_a, atom_b, order);
    const key = bond.key();
    if (this.bonds.has(key)) {
      throw new Error('Bond already exists');
    }
    this.bonds.set(key, bond);
  }

  remove_bond(atom_a: string, atom_b: string): void {
    const key = makeBondKey(atom_a, atom_b);
    if (!this.bonds.has(key)) {
      throw new Error('Bond not found');
    }
    this.bonds.delete(key);
  }

  atom_inventory(): Record<string, number> {
    const counts: Record<string, number> = {};
    for (const atom of this.atoms.values()) {
      counts[atom.element] = (counts[atom.element] ?? 0) + 1;
    }
    return counts;
  }

  molecular_formula(): string {
    const counts = this.atom_inventory();
    const order: string[] = [];
    if ('C' in counts) order.push('C');
    if ('H' in counts) order.push('H');
    const rest = Object.keys(counts)
      .filter((e) => e !== 'C' && e !== 'H')
      .sort();
    order.push(...rest);

    return order
      .map((el) => `${el}${counts[el] > 1 ? counts[el] : ''}`)
      .join('');
  }

  validate(): ValidationReport {
    const valences: Record<string, number> = {};
    for (const id of this.atoms.keys()) {
      valences[id] = 0;
    }
    for (const bond of this.bonds.values()) {
      valences[bond.atom_a] = (valences[bond.atom_a] ?? 0) + bond.order;
      valences[bond.atom_b] = (valences[bond.atom_b] ?? 0) + bond.order;
    }

    const errors: string[] = [];
    for (const [atom_id, atom] of this.atoms.entries()) {
      const limit = VALENCE_LIMITS[atom.element] ?? 0;
      if ((valences[atom_id] ?? 0) > limit) {
        errors.push(`Valence exceeded: ${atom_id} (${valences[atom_id]}/${limit})`);
      }
    }

    return {
      valid: errors.length === 0,
      errors,
      formula: this.molecular_formula(),
      atoms: this.atoms.size,
      bonds: this.bonds.size,
      valences,
    };
  }

  describe(): MoleculeDescription {
    const validation = this.validate();
    return {
      name: this.name,
      formula: validation.formula,
      atoms: Array.from(this.atoms.values()).map((a) => ({
        id: a.atom_id,
        element: a.element,
        charge: a.charge,
        valence: validation.valences[a.atom_id] ?? 0,
        limit: VALENCE_LIMITS[a.element] ?? 0,
      })),
      bonds: Array.from(this.bonds.values()).map((b) => ({
        a: b.atom_a,
        b: b.atom_b,
        order: b.order,
        key: b.key(),
      })),
      validation,
    };
  }

  clone(): MolecularGraph {
    const copy = new MolecularGraph(this.name);
    for (const atom of this.atoms.values()) {
      copy.atoms.set(atom.atom_id, new Atom(atom.atom_id, atom.element, atom.charge));
    }
    for (const [k, bond] of this.bonds.entries()) {
      copy.bonds.set(k, new Bond(bond.atom_a, bond.atom_b, bond.order));
    }
    return copy;
  }
}

export interface HistoryEntry {
  step: number;
  timestamp: string;
  action: string;
  snapshot: MoleculeDescription;
}

export class MolecularTimeEngine {
  public molecules: Map<string, MolecularGraph> = new Map();
  public history: Map<string, MolecularGraph[]> = new Map();
  public eventLog: Map<string, HistoryEntry[]> = new Map();

  register(molecule: MolecularGraph): void {
    const report = molecule.validate();
    if (!report.valid) {
      throw new Error(report.errors.join('; '));
    }
    this.molecules.set(molecule.name, molecule.clone());
    this.history.set(molecule.name, []);
    this.eventLog.set(molecule.name, []);
  }

  transform(
    name: string,
    remove_bonds: Array<[string, string]> = [],
    add_bonds: Array<[string, string, number]> = [],
    label?: string
  ): TransformResult {
    const original = this.molecules.get(name);
    if (!original) {
      return { success: false, error: 'Molecule not found' };
    }

    const candidate = original.clone();
    const inventory = original.atom_inventory();

    try {
      for (const [a, b] of remove_bonds) {
        candidate.remove_bond(a, b);
      }
      for (const [a, b, order] of add_bonds) {
        candidate.add_bond(a, b, order);
      }

      const report = candidate.validate();
      if (!report.valid) {
        throw new Error(report.errors.join('; '));
      }

      const newInventory = candidate.atom_inventory();
      const origKeys = Object.keys(inventory).sort();
      const newKeys = Object.keys(newInventory).sort();
      const conserved =
        origKeys.length === newKeys.length &&
        origKeys.every((k, idx) => k === newKeys[idx] && inventory[k] === newInventory[k]);

      if (!conserved) {
        throw new Error('Atom conservation failed');
      }

      const stack = this.history.get(name) ?? [];
      stack.push(original.clone());
      this.history.set(name, stack);

      const events = this.eventLog.get(name) ?? [];
      events.push({
        step: stack.length,
        timestamp: new Date().toISOString(),
        action:
          label ||
          `-${remove_bonds.length} enlace(s), +${add_bonds.length} enlace(s)`,
        snapshot: original.describe(),
      });
      this.eventLog.set(name, events);

      this.molecules.set(name, candidate);
      return {
        success: true,
        result: candidate.describe(),
      };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : String(err),
      };
    }
  }

  reverse_last(name: string): ReverseResult {
    const stack = this.history.get(name);
    if (!stack) {
      throw new Error('Unknown molecule');
    }
    if (stack.length === 0) {
      return {
        success: false,
        message: 'No previous state',
      };
    }

    const previous = stack.pop()!;
    this.molecules.set(name, previous);

    const events = this.eventLog.get(name);
    if (events && events.length > 0) {
      events.pop();
    }

    return {
      success: true,
      restored_state: previous.describe(),
    };
  }

  inspect(name: string): MoleculeDescription | null {
    const mol = this.molecules.get(name);
    return mol ? mol.describe() : null;
  }

  list_molecules(): string[] {
    return Array.from(this.molecules.keys());
  }

  get_history_entries(name: string): HistoryEntry[] {
    return [...(this.eventLog.get(name) ?? [])];
  }
}

export class PhotonicMolecularInterface {
  public readonly nombre = 'Molecular Time Engine 1.0';
  public readonly version = '1.0';
  public readonly engine: MolecularTimeEngine;
  public central_engine: unknown = null;
  public conectado: boolean = false;
  public fecha_conexion: string | null = null;

  constructor() {
    this.engine = new MolecularTimeEngine();
    this.seedInitialMolecules();
  }

  private seedInitialMolecules(): void {
    // 1. Etano (C2H6) — con enlaces simples listo para deshidrogenar / isomerizar
    const etano = new MolecularGraph('Etano_C2H6');
    etano.add_atom('C1', 'C');
    etano.add_atom('C2', 'C');
    etano.add_atom('H1', 'H');
    etano.add_atom('H2', 'H');
    etano.add_atom('H3', 'H');
    etano.add_atom('H4', 'H');
    etano.add_atom('H5', 'H');
    etano.add_atom('H6', 'H');
    etano.add_bond('C1', 'C2', 1);
    etano.add_bond('C1', 'H1', 1);
    etano.add_bond('C1', 'H2', 1);
    etano.add_bond('C1', 'H3', 1);
    etano.add_bond('C2', 'H4', 1);
    etano.add_bond('C2', 'H5', 1);
    etano.add_bond('C2', 'H6', 1);
    this.engine.register(etano);

    // 2. Formaldehído / Metanol-like (CH2O) — C=O doble enlace reversible a C-O
    const formaldehido = new MolecularGraph('Formaldehido_CH2O');
    formaldehido.add_atom('C1', 'C');
    formaldehido.add_atom('O1', 'O');
    formaldehido.add_atom('H1', 'H');
    formaldehido.add_atom('H2', 'H');
    formaldehido.add_bond('C1', 'O1', 2);
    formaldehido.add_bond('C1', 'H1', 1);
    formaldehido.add_bond('C1', 'H2', 1);
    this.engine.register(formaldehido);

    // 3. Ácido Cianhídrico / Hidrógeno-Cianuro (HCN) — enlace triple C≡N
    const cianuro = new MolecularGraph('CianuroHidrogeno_HCN');
    cianuro.add_atom('H1', 'H');
    cianuro.add_atom('C1', 'C');
    cianuro.add_atom('N1', 'N');
    cianuro.add_bond('H1', 'C1', 1);
    cianuro.add_bond('C1', 'N1', 3);
    this.engine.register(cianuro);

    // 4. Dimetilsulfóxido simplificado / Dióxido de Azufre (SO2) — S hasta valencia 6
    const so2 = new MolecularGraph('DioxidoAzufre_SO2');
    so2.add_atom('S1', 'S');
    so2.add_atom('O1', 'O');
    so2.add_atom('O2', 'O');
    so2.add_bond('S1', 'O1', 2);
    so2.add_bond('S1', 'O2', 2);
    this.engine.register(so2);
  }

  connect(central_engine: unknown = motorCentralPhotonic): boolean {
    this.central_engine = central_engine;
    const candidate = central_engine as {
      registrar_modulo?: (nombre: string, modulo: unknown) => boolean;
    };
    if (candidate && typeof candidate.registrar_modulo === 'function') {
      candidate.registrar_modulo('molecular_time_engine', this);
    }
    this.conectado = true;
    this.fecha_conexion = new Date().toISOString();
    return true;
  }

  toJsonExport(selectedMoleculeName?: string): string {
    const names = this.engine.list_molecules();
    const active = selectedMoleculeName && this.engine.inspect(selectedMoleculeName)
      ? selectedMoleculeName
      : names[0];

    return JSON.stringify(
      {
        sistema: 'PHOTONIC 40x40',
        modulo: this.nombre,
        version: this.version,
        conectado_motor_central: this.conectado,
        fecha_conexion: this.fecha_conexion,
        molecula_activa: active ? this.engine.inspect(active) : null,
        moleculas_registradas: names.map((n) => ({
          nombre: n,
          estado: this.engine.inspect(n),
          pasos_reversibles: this.engine.get_history_entries(n).length,
        })),
      },
      null,
      2
    );
  }
}

export const globalPhotonicMolecularInterface = new PhotonicMolecularInterface();
globalPhotonicMolecularInterface.connect(motorCentralPhotonic);
