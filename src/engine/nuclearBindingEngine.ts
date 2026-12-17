import { motorCentralPhotonic } from './photonicEngine';
import { NuclearSpecies } from './nuclearPhysicsEngine';

// ============================================================
// 1. CONSTANTES FISICAS VERIFICADAS (CODATA / AME2020)
// ============================================================

export const ATOMIC_MASS_UNIT_MEV = 931.49410242;

// Masa del átomo de hidrógeno-1, en unidades de masa atómica (u)
export const HYDROGEN_ATOM_MASS_U = 1.00782503223;

// Masa del neutrón, en unidades de masa atómica (u)
export const NEUTRON_MASS_U = 1.00866491595;

// Catálogo de masas atómicas verificadas (AME2020, en u) para referencia rápida y enlace con Módulo 1
export interface VerifiedMassReference {
  name: string;
  symbol: string;
  mass_number: number;
  atomic_number: number;
  atomic_mass_u: number;
  source: string;
}

export const VERIFIED_ATOMIC_MASS_CATALOG: VerifiedMassReference[] = [
  { name: 'Deuterio', symbol: 'H-2', mass_number: 2, atomic_number: 1, atomic_mass_u: 2.01410177812, source: 'AME2020' },
  { name: 'Tritio', symbol: 'H-3', mass_number: 3, atomic_number: 1, atomic_mass_u: 3.01604928132, source: 'AME2020' },
  { name: 'Helio-4', symbol: 'He-4', mass_number: 4, atomic_number: 2, atomic_mass_u: 4.00260325413, source: 'AME2020' },
  { name: 'Boro-11', symbol: 'B-11', mass_number: 11, atomic_number: 5, atomic_mass_u: 11.009305167, source: 'AME2020' },
  { name: 'Carbono-11', symbol: 'C-11', mass_number: 11, atomic_number: 6, atomic_mass_u: 11.0114326, source: 'AME2020' },
  { name: 'Carbono-12', symbol: 'C-12', mass_number: 12, atomic_number: 6, atomic_mass_u: 12.0, source: 'Definición SI / AME2020' },
  { name: 'Carbono-14', symbol: 'C-14', mass_number: 14, atomic_number: 6, atomic_mass_u: 14.003241989, source: 'AME2020' },
  { name: 'Nitrógeno-14', symbol: 'N-14', mass_number: 14, atomic_number: 7, atomic_mass_u: 14.00307400443, source: 'AME2020' },
  { name: 'Oxígeno-16', symbol: 'O-16', mass_number: 16, atomic_number: 8, atomic_mass_u: 15.99491461957, source: 'AME2020' },
  { name: 'Hierro-56', symbol: 'Fe-56', mass_number: 56, atomic_number: 26, atomic_mass_u: 55.9349363, source: 'AME2020' },
  { name: 'Níquel-62', symbol: 'Ni-62', mass_number: 62, atomic_number: 28, atomic_mass_u: 61.92834537, source: 'AME2020' },
  { name: 'Kriptón-86', symbol: 'Kr-86', mass_number: 86, atomic_number: 36, atomic_mass_u: 85.910610627, source: 'AME2020' },
  { name: 'Torio-234', symbol: 'Th-234', mass_number: 234, atomic_number: 90, atomic_mass_u: 234.043601, source: 'AME2020' },
  { name: 'Uranio-235', symbol: 'U-235', mass_number: 235, atomic_number: 92, atomic_mass_u: 235.0439299, source: 'AME2020' },
  { name: 'Uranio-238', symbol: 'U-238', mass_number: 238, atomic_number: 92, atomic_mass_u: 238.05078826, source: 'AME2020' },
];

const ATOMIC_SYMBOL_BY_Z: Record<number, string> = {
  1: 'H',
  2: 'He',
  3: 'Li',
  4: 'Be',
  5: 'B',
  6: 'C',
  7: 'N',
  8: 'O',
  9: 'F',
  10: 'Ne',
  11: 'Na',
  12: 'Mg',
  13: 'Al',
  14: 'Si',
  15: 'P',
  16: 'S',
  17: 'Cl',
  18: 'Ar',
  26: 'Fe',
  27: 'Co',
  28: 'Ni',
  36: 'Kr',
  53: 'I',
  54: 'Xe',
  86: 'Rn',
  88: 'Ra',
  90: 'Th',
  91: 'Pa',
  92: 'U',
};

export function inferIsotopeSymbol(name: string, atomicNumber: number, massNumber: number): string {
  const elem = ATOMIC_SYMBOL_BY_Z[atomicNumber] ?? (name.slice(0, 2).replace(/[^A-Za-z]/g, '') || 'X');
  return `${elem}-${massNumber}`;
}

export function lookupVerifiedAtomicMass(
  atomicNumber: number,
  massNumber: number
): VerifiedMassReference | undefined {
  return VERIFIED_ATOMIC_MASS_CATALOG.find(
    (entry) => entry.atomic_number === atomicNumber && entry.mass_number === massNumber
  );
}

// ============================================================
// 2. ESTRUCTURA DE UN ISOTOPO
// ============================================================

export class NuclearIsotope {
  constructor(
    public name: string,
    public symbol: string,
    public mass_number: number,
    public atomic_number: number,
    public atomic_mass_u: number
  ) {}

  validate(): boolean {
    if (!Number.isInteger(this.mass_number) || this.mass_number <= 0) {
      throw new Error('El número másico debe ser un entero positivo.');
    }
    if (!Number.isInteger(this.atomic_number) || this.atomic_number < 0) {
      throw new Error('El número atómico no puede ser negativo.');
    }
    if (this.atomic_number > this.mass_number) {
      throw new Error('El número atómico no puede superar el número másico.');
    }
    if (!Number.isFinite(this.atomic_mass_u) || this.atomic_mass_u <= 0) {
      throw new Error('La masa atómica debe ser positiva.');
    }
    return true;
  }

  get neutron_number(): number {
    return this.mass_number - this.atomic_number;
  }
}

// ============================================================
// 3. RESULTADO DEL ANALISIS Y COMPARACION
// ============================================================

export interface BindingEnergyResult {
  isotope_name: string;
  symbol: string;
  mass_number: number;
  atomic_number: number;
  neutron_number: number;
  atomic_mass_u: number;
  mass_defect_u: number;
  binding_energy_mev: number;
  binding_energy_per_nucleon_mev: number;
}

export interface BindingComparisonResult {
  isotopo_1: string;
  isotopo_2: string;
  mismo_elemento: boolean;
  diferencia_mev_por_nucleon: number;
  resultado: string;
  nota: string;
}

export interface DetailedBindingComparisonResult extends BindingComparisonResult {
  isotopo_1_data: BindingEnergyResult;
  isotopo_2_data: BindingEnergyResult;
  ganador_simbolo: string | null;
  diferencia_eb_total_mev: number;
  diferencia_defecto_masa_u: number;
  ratio_eb_por_nucleon: number;
  regimen_energetico: 'fusion' | 'fision' | 'cruce_pico' | 'equivalente';
  resumen_energetico: string;
}

export interface MultiIsotopeComparisonEntry {
  posicion: number;
  result: BindingEnergyResult;
  diferencia_vs_lider_mev: number;
  porcentaje_respecto_lider: number;
  razon_n_z: number | null;
}

export interface MultiIsotopeComparisonResult {
  pico_estabilidad: string | null;
  rango_mev_por_nucleon: number;
  ranking: MultiIsotopeComparisonEntry[];
}

// ============================================================
// 4. MOTOR DE ENERGIA DE ENLACE
// ============================================================

export class NuclearBindingEnergyEngine {
  public readonly results: Map<string, BindingEnergyResult> = new Map();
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

  calculate(isotope: NuclearIsotope): BindingEnergyResult {
    isotope.validate();

    const Z = isotope.atomic_number;
    const A = isotope.mass_number;
    const N = isotope.neutron_number;

    // Masa de los nucleones separados usando masas atómicas de ¹H y del neutrón
    const separated_nucleons_mass = Z * HYDROGEN_ATOM_MASS_U + N * NEUTRON_MASS_U;

    // Defecto de masa
    let mass_defect = separated_nucleons_mass - isotope.atomic_mass_u;

    if (mass_defect < -1e-8) {
      throw new Error(
        'Defecto de masa negativo: comprueba los datos y que se haya introducido una masa atómica verificada.'
      );
    }

    // Evitar pequeños errores numéricos de coma flotante
    mass_defect = Math.max(0.0, mass_defect);

    // E = Δm · c² (MeV)
    const binding_energy = mass_defect * ATOMIC_MASS_UNIT_MEV;

    // Energía media de enlace por nucleón
    const binding_per_nucleon = binding_energy / A;

    const result: BindingEnergyResult = {
      isotope_name: isotope.name,
      symbol: isotope.symbol.trim() || inferIsotopeSymbol(isotope.name, Z, A),
      mass_number: A,
      atomic_number: Z,
      neutron_number: N,
      atomic_mass_u: isotope.atomic_mass_u,
      mass_defect_u: mass_defect,
      binding_energy_mev: binding_energy,
      binding_energy_per_nucleon_mev: binding_per_nucleon,
    };

    this.results.set(result.symbol, result);
    this.notify();
    return result;
  }

  compare(first_symbol: string, second_symbol: string): BindingComparisonResult {
    const first = this.results.get(first_symbol);
    if (!first) {
      throw new Error(`No existe el isótopo ${first_symbol}.`);
    }
    const second = this.results.get(second_symbol);
    if (!second) {
      throw new Error(`No existe el isótopo ${second_symbol}.`);
    }

    const same_element =
      first.mass_number !== second.mass_number || first.atomic_number !== second.atomic_number
        ? first.atomic_number === second.atomic_number
        : true;

    const difference =
      first.binding_energy_per_nucleon_mev - second.binding_energy_per_nucleon_mev;

    let conclusion: string;
    if (Math.abs(difference) < 1e-9) {
      conclusion = 'Energía de enlace por nucleón equivalente.';
    } else if (difference > 0) {
      conclusion = `${first.symbol} tiene mayor energía de enlace por nucleón.`;
    } else {
      conclusion = `${second.symbol} tiene mayor energía de enlace por nucleón.`;
    }

    return {
      isotopo_1: first.symbol,
      isotopo_2: second.symbol,
      mismo_elemento: same_element,
      diferencia_mev_por_nucleon: Math.abs(difference),
      resultado: conclusion,
      nota: 'La energía de enlace por nucleón es un indicador energético, no una predicción completa de estabilidad radiactiva.',
    };
  }

  compareDetailed(first_symbol: string, second_symbol: string): DetailedBindingComparisonResult {
    const base = this.compare(first_symbol, second_symbol);
    const first = this.results.get(first_symbol)!;
    const second = this.results.get(second_symbol)!;

    const diffPerNucleon =
      first.binding_energy_per_nucleon_mev - second.binding_energy_per_nucleon_mev;
    const winnerSymbol =
      Math.abs(diffPerNucleon) < 1e-9 ? null : diffPerNucleon > 0 ? first.symbol : second.symbol;

    const ratio =
      second.binding_energy_per_nucleon_mev > 0
        ? first.binding_energy_per_nucleon_mev / second.binding_energy_per_nucleon_mev
        : 0;

    let regimen: 'fusion' | 'fision' | 'cruce_pico' | 'equivalente' = 'cruce_pico';
    let resumen = '';

    if (Math.abs(diffPerNucleon) < 1e-9) {
      regimen = 'equivalente';
      resumen = 'Ambos núcleos presentan la misma energía de enlace media por nucleón.';
    } else if (first.mass_number <= 62 && second.mass_number <= 62) {
      regimen = 'fusion';
      const stronger = diffPerNucleon > 0 ? first : second;
      const weaker = diffPerNucleon > 0 ? second : first;
      resumen = `Zona de fusión (A ≤ 62): ${stronger.symbol} alcanza mayor cohesión nuclear que ${weaker.symbol} (+${Math.abs(diffPerNucleon).toFixed(4)} MeV/nucleón).`;
    } else if (first.mass_number >= 62 && second.mass_number >= 62) {
      regimen = 'fision';
      const stronger = diffPerNucleon > 0 ? first : second;
      const weaker = diffPerNucleon > 0 ? second : first;
      resumen = `Zona de fisión (A ≥ 62): ${stronger.symbol} posee mayor enlace por nucleón que ${weaker.symbol} (+${Math.abs(diffPerNucleon).toFixed(4)} MeV/nucleón).`;
    } else {
      regimen = 'cruce_pico';
      const stronger = diffPerNucleon > 0 ? first : second;
      const weaker = diffPerNucleon > 0 ? second : first;
      resumen = `Comparación entre régimen ligero y pesado: ${stronger.symbol} supera a ${weaker.symbol} en ${Math.abs(diffPerNucleon).toFixed(4)} MeV/nucleón respecto al pico del hierro-níquel.`;
    }

    return {
      ...base,
      isotopo_1_data: first,
      isotopo_2_data: second,
      ganador_simbolo: winnerSymbol,
      diferencia_eb_total_mev: Math.abs(first.binding_energy_mev - second.binding_energy_mev),
      diferencia_defecto_masa_u: Math.abs(first.mass_defect_u - second.mass_defect_u),
      ratio_eb_por_nucleon: ratio,
      regimen_energetico: regimen,
      resumen_energetico: resumen,
    };
  }

  compareMany(symbols?: string[]): MultiIsotopeComparisonResult {
    const targetSymbols = symbols ?? Array.from(this.results.keys());
    const items: BindingEnergyResult[] = [];
    for (const sym of targetSymbols) {
      const found = this.results.get(sym);
      if (found) items.push(found);
    }

    if (items.length === 0) {
      return { pico_estabilidad: null, rango_mev_por_nucleon: 0, ranking: [] };
    }

    const ordered = [...items].sort(
      (a, b) => b.binding_energy_per_nucleon_mev - a.binding_energy_per_nucleon_mev
    );
    const maxVal = ordered[0].binding_energy_per_nucleon_mev;
    const minVal = ordered[ordered.length - 1].binding_energy_per_nucleon_mev;

    const ranking: MultiIsotopeComparisonEntry[] = ordered.map((res, idx) => ({
      posicion: idx + 1,
      result: res,
      diferencia_vs_lider_mev: maxVal - res.binding_energy_per_nucleon_mev,
      porcentaje_respecto_lider:
        maxVal > 0 ? (res.binding_energy_per_nucleon_mev / maxVal) * 100 : 0,
      razon_n_z: res.atomic_number > 0 ? res.neutron_number / res.atomic_number : null,
    }));

    return {
      pico_estabilidad: ordered[0].symbol,
      rango_mev_por_nucleon: maxVal - minVal,
      ranking,
    };
  }

  report(): Record<string, BindingEnergyResult> {
    const out: Record<string, BindingEnergyResult> = {};
    for (const [symbol, res] of this.results.entries()) {
      out[symbol] = res;
    }
    return out;
  }

  export_json(): string {
    return JSON.stringify(this.report(), null, 4);
  }
}

// ============================================================
// 5. CONEXION CON EL MODULO NUCLEAR 1 Y MOTOR CENTRAL PHOTONIC
// ============================================================

export class PhotonicBindingInterface {
  public readonly engine: NuclearBindingEnergyEngine;
  public central_engine: unknown = null;

  constructor(engine: NuclearBindingEnergyEngine, central_engine: unknown = null) {
    this.engine = engine;
    this.central_engine = central_engine;
  }

  analyze_species(
    species: Pick<NuclearSpecies, 'name' | 'mass_number' | 'atomic_number'> & { symbol?: string },
    atomic_mass_u: number
  ): BindingEnergyResult {
    if (species.mass_number === null || species.mass_number === undefined) {
      throw new Error('La especie no contiene el campo mass_number.');
    }
    if (species.atomic_number === null || species.atomic_number === undefined) {
      throw new Error('La especie no contiene el campo atomic_number.');
    }

    const name = species.name || 'Isotopo';
    const symbol =
      species.symbol || inferIsotopeSymbol(name, species.atomic_number, species.mass_number);

    const isotope = new NuclearIsotope(
      name,
      symbol,
      species.mass_number,
      species.atomic_number,
      atomic_mass_u
    );

    return this.engine.calculate(isotope);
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
      target.registrar_modulo('nuclear_binding_energy', this);
    }
    return {
      connected: true,
      engine: target?.nombre || 'MotorPrincipalPhotonic40x40',
    };
  }

  publish_event(event: unknown): { published: boolean; reason?: string } {
    if (!this.central_engine) {
      return { published: false, reason: 'Motor central no conectado' };
    }
    const target = this.central_engine as {
      receive_event?: (channel: string, event: unknown) => boolean;
    };
    if (typeof target.receive_event === 'function') {
      target.receive_event('NUCLEAR_BINDING', event);
      return { published: true };
    }
    return { published: false, reason: 'API receive_event no disponible' };
  }
}

export const globalBindingEngine = new NuclearBindingEnergyEngine();
export const globalPhotonicBinding = new PhotonicBindingInterface(globalBindingEngine);

// Precarga con masas atómicas verificadas (AME2020)
[
  'H-2',
  'H-3',
  'He-4',
  'B-11',
  'C-12',
  'C-14',
  'N-14',
  'O-16',
  'Fe-56',
  'Ni-62',
  'Th-234',
  'U-235',
  'U-238',
].forEach((sym) => {
  const ref = VERIFIED_ATOMIC_MASS_CATALOG.find((item) => item.symbol === sym);
  if (ref) {
    globalBindingEngine.calculate(
      new NuclearIsotope(
        ref.name,
        ref.symbol,
        ref.mass_number,
        ref.atomic_number,
        ref.atomic_mass_u
      )
    );
  }
});

globalPhotonicBinding.connect_central_engine(motorCentralPhotonic);
