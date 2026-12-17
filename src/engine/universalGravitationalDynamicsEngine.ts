/**
 * Universal Gravitational Dynamics Engine (Module 2)
 * TypeScript implementation matching universal_gravitational_dynamics.py
 */

export interface MassSource {
  massKg: number;
  distanceM: number;
}

export interface GravitationalRegionResult {
  potentialM2S2: number;
  timeFactor: number;
  elapsedReferenceS: number;
  estimatedLocalTimeS: number;
  timeShiftFraction: number; // potential / C^2
}

export interface RegionComparisonResult {
  regionA: string;
  regionB: string;
  factorA: number;
  factorB: number;
  relativeDifference: number;
  driftMicrosecondsPerDay: number;
}

export interface GravitationalRegionPreset {
  name: string;
  label: string;
  masses: MassSource[];
}

export const DEFAULT_GRAVITATIONAL_REGIONS: GravitationalRegionPreset[] = [
  {
    name: 'Earth_Surface',
    label: 'Superficie Terrestre (r = 6 371 km)',
    masses: [{ massKg: 5.9722e24, distanceM: 6.371e6 }],
  },
  {
    name: 'Earth_Orbit',
    label: 'Órbita Terrestre alrededor del Sol (1 UA)',
    masses: [{ massKg: 1.98847e30, distanceM: 1.496e11 }],
  },
  {
    name: 'GPS_Altitude',
    label: 'Órbita Satélite GPS (26 560 km)',
    masses: [{ massKg: 5.9722e24, distanceM: 2.656e7 }],
  },
  {
    name: 'Lunar_Surface',
    label: 'Superficie Lunar (r = 1 737.4 km)',
    masses: [{ massKg: 7.342e22, distanceM: 1.7374e6 }],
  },
];

export class UniversalGravitationalDynamicsEngine {
  static readonly G = 6.67430e-11;
  static readonly C = 299792458.0;

  private regions: Map<string, MassSource[]> = new Map();
  readonly referencePotential = 0.0;
  private lastUpdateMs: number;

  constructor(initialRegions: GravitationalRegionPreset[] = DEFAULT_GRAVITATIONAL_REGIONS.slice(0, 2)) {
    this.lastUpdateMs =
      typeof performance !== 'undefined' ? performance.now() : Date.now();
    for (const region of initialRegions) {
      this.addRegion(region.name, region.masses);
    }
  }

  addRegion(name: string, masses: MassSource[]): void {
    const trimmed = name.trim();
    if (!trimmed) {
      throw new Error('El nombre de la región no puede estar vacío.');
    }
    const validated: MassSource[] = masses.map((src) => {
      const mass = Number(src.massKg);
      const distance = Number(src.distanceM);
      if (!Number.isFinite(mass) || !Number.isFinite(distance) || mass <= 0 || distance <= 0) {
        throw new Error('Mass and distance must be positive');
      }
      return { massKg: mass, distanceM: distance };
    });
    if (validated.length === 0) {
      throw new Error('La región debe incluir al menos una fuente de masa.');
    }
    this.regions.set(trimmed, validated);
  }

  removeRegion(name: string): void {
    this.regions.delete(name);
  }

  listRegionNames(): string[] {
    return Array.from(this.regions.keys());
  }

  getRegionMasses(name: string): MassSource[] {
    return this.regions.get(name) ?? [];
  }

  calculatePotential(name: string): number {
    const sources = this.regions.get(name);
    if (!sources) {
      throw new Error(`Unknown region: ${name}`);
    }
    let potential = 0.0;
    for (const source of sources) {
      potential -=
        (UniversalGravitationalDynamicsEngine.G * source.massKg) /
        source.distanceM;
    }
    return potential;
  }

  calculateTimeFactor(name: string): number {
    const potential = this.calculatePotential(name);
    const c2 = UniversalGravitationalDynamicsEngine.C ** 2;
    return 1.0 + potential / c2;
  }

  compareRegions(regionA: string, regionB: string): RegionComparisonResult {
    const factorA = this.calculateTimeFactor(regionA);
    const factorB = this.calculateTimeFactor(regionB);
    const relativeDifference = factorA - factorB;
    return {
      regionA,
      regionB,
      factorA,
      factorB,
      relativeDifference,
      driftMicrosecondsPerDay: relativeDifference * 86400 * 1e6,
    };
  }

  update(): Record<string, GravitationalRegionResult> {
    const now =
      typeof performance !== 'undefined' ? performance.now() : Date.now();
    const delta = Math.max(0, (now - this.lastUpdateMs) / 1000);
    this.lastUpdateMs = now;

    const c2 = UniversalGravitationalDynamicsEngine.C ** 2;
    const results: Record<string, GravitationalRegionResult> = {};

    for (const name of this.regions.keys()) {
      const potential = this.calculatePotential(name);
      const timeShiftFraction = potential / c2;
      const factor = 1.0 + timeShiftFraction;

      results[name] = {
        potentialM2S2: potential,
        timeFactor: factor,
        elapsedReferenceS: delta,
        estimatedLocalTimeS: delta * factor,
        timeShiftFraction,
      };
    }

    return results;
  }
}
