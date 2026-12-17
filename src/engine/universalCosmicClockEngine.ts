/**
 * Universal Cosmic Clock Engine (FLRW Cosmological Model)
 * TypeScript implementation matching universal_cosmic_clock.py
 */

export interface CosmicClockMeasurement {
  cycle: number;
  elapsedSeconds: number;
  deltaSeconds: number;
  cosmicAgeSeconds: number;
  cosmicAgeYears: number;
  cosmicAgeBillionYears: number;
  expansionRate: number;
  timestamp: string;
}

export interface FlrwCurvePoint {
  a: number;
  redshift: number;
  ageSeconds: number;
  ageBillionYears: number;
  hubbleRatio: number; // H(a) / H0
  hubbleKmSMpc: number;
}

export interface FlrwParameters {
  h0KmSMpc: number;
  omegaM: number;
  omegaR: number;
}

export const DEFAULT_FLRW_PARAMS: FlrwParameters = {
  h0KmSMpc: 67.4,
  omegaM: 0.315,
  omegaR: 0.00009,
};

export class UniversalCosmicClockEngine {
  static readonly C = 299792458.0;
  static readonly MPC = 3.085677581491367e22;
  static readonly YEAR = 365.25 * 24 * 3600;

  readonly h0KmSMpc: number;
  readonly H0: number;
  readonly Omega_m: number;
  readonly Omega_r: number;
  readonly Omega_lambda: number;
  readonly universeAge: number;
  readonly universeAgeYears: number;
  readonly universeAgeGyr: number;

  private startMs: number;
  private previousMs: number;
  private cycles: number;

  constructor(params: Partial<FlrwParameters> = {}) {
    this.h0KmSMpc = params.h0KmSMpc ?? DEFAULT_FLRW_PARAMS.h0KmSMpc;
    this.H0 = (this.h0KmSMpc * 1000) / UniversalCosmicClockEngine.MPC;

    this.Omega_m = params.omegaM ?? DEFAULT_FLRW_PARAMS.omegaM;
    this.Omega_r = params.omegaR ?? DEFAULT_FLRW_PARAMS.omegaR;
    this.Omega_lambda = 1.0 - this.Omega_m - this.Omega_r;

    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    this.startMs = now;
    this.previousMs = now;
    this.cycles = 0;

    this.universeAge = this.calculateAge();
    this.universeAgeYears = this.universeAge / UniversalCosmicClockEngine.YEAR;
    this.universeAgeGyr = this.universeAgeYears / 1e9;
  }

  expansionRate(a: number): number {
    const safeA = Math.max(a, 1e-12);
    const term =
      this.Omega_r / Math.pow(safeA, 4) +
      this.Omega_m / Math.pow(safeA, 3) +
      Math.max(this.Omega_lambda, 0);
    return this.H0 * Math.sqrt(Math.max(term, 1e-18));
  }

  calculateAge(steps = 100000, aMin = 1e-6): number {
    const da = (1.0 - aMin) / steps;
    let total = 0.0;

    for (let i = 0; i < steps; i++) {
      const a = aMin + (i + 0.5) * da;
      total += da / (a * this.expansionRate(a));
    }

    return total;
  }

  sampleEvolutionCurve(samples = 80): FlrwCurvePoint[] {
    const points: FlrwCurvePoint[] = [];
    const subStepsPerBin = 250;
    const totalSteps = samples * subStepsPerBin;
    const aMin = 1e-4;
    const da = (1.0 - aMin) / totalSteps;

    let cumulativeSeconds = 0.0;

    for (let s = 0; s < samples; s++) {
      let aEnd = aMin;
      for (let k = 0; k < subStepsPerBin; k++) {
        const idx = s * subStepsPerBin + k;
        const aMid = aMin + (idx + 0.5) * da;
        cumulativeSeconds += da / (aMid * this.expansionRate(aMid));
        aEnd = aMin + (idx + 1) * da;
      }

      const hAtA = this.expansionRate(aEnd);
      const hRatio = hAtA / this.H0;
      const ageYears = cumulativeSeconds / UniversalCosmicClockEngine.YEAR;

      points.push({
        a: aEnd,
        redshift: Math.max(0, 1.0 / aEnd - 1.0),
        ageSeconds: cumulativeSeconds,
        ageBillionYears: ageYears / 1e9,
        hubbleRatio: hRatio,
        hubbleKmSMpc: hRatio * this.h0KmSMpc,
      });
    }

    return points;
  }

  resetTimer(): void {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    this.startMs = now;
    this.previousMs = now;
    this.cycles = 0;
  }

  measure(): CosmicClockMeasurement {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const elapsed = Math.max(0, (now - this.startMs) / 1000);
    const delta = Math.max(0, (now - this.previousMs) / 1000);

    this.previousMs = now;
    this.cycles += 1;

    const cosmicElapsed = this.universeAge + elapsed;
    const cosmicAgeYears = cosmicElapsed / UniversalCosmicClockEngine.YEAR;

    return {
      cycle: this.cycles,
      elapsedSeconds: elapsed,
      deltaSeconds: delta,
      cosmicAgeSeconds: cosmicElapsed,
      cosmicAgeYears,
      cosmicAgeBillionYears: cosmicAgeYears / 1e9,
      expansionRate: this.H0,
      timestamp: new Date().toISOString(),
    };
  }
}
