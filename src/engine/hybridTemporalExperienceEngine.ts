/**
 * Hybrid Temporal Experience Engine (Module 3)
 * Experimental mathematical model matching hybrid_temporal_experience.py.
 * Not a measurement of actual subjective experience.
 */

export interface PerceivedTimeModelResult {
  physicalSeconds: number;
  perceptionFactor: number;
  modeledPerceivedSeconds: number;
}

export interface HybridTemporalUpdateResult {
  physicalTime: number;
  computationalCycles: number;
  physicalInterval: number;
  modeledPerceivedInterval: number;
  perceptionFactor: number;
  cumulativePerceivedTime: number;
}

export class HybridTemporalExperienceEngine {
  samplingHz: number;
  private startTimeS: number;
  private previousTimeS: number;
  physicalTime = 0.0;
  computationalCycles = 0;
  readonly experienceModel = 1.0;
  cumulativePerceivedTime = 0.0;
  history: HybridTemporalUpdateResult[] = [];

  constructor(samplingHz = 10) {
    if (!Number.isFinite(samplingHz) || samplingHz <= 0) {
      throw new Error('sampling_hz must be positive');
    }
    this.samplingHz = samplingHz;
    const now = this.nowSeconds();
    this.startTimeS = now;
    this.previousTimeS = now;
  }

  private nowSeconds(): number {
    return (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
  }

  reset(): void {
    const now = this.nowSeconds();
    this.startTimeS = now;
    this.previousTimeS = now;
    this.physicalTime = 0.0;
    this.computationalCycles = 0;
    this.cumulativePerceivedTime = 0.0;
    this.history = [];
  }

  measurePhysicalTime(): number {
    const now = this.nowSeconds();
    const delta = Math.max(0, now - this.previousTimeS);
    this.previousTimeS = now;
    this.physicalTime += delta;
    return delta;
  }

  measureComputationalTime(): number {
    this.computationalCycles += 1;
    return this.computationalCycles;
  }

  modelPerceivedTime(
    physicalInterval: number,
    attention = 1.0,
    emotionalIntensity = 1.0
  ): PerceivedTimeModelResult {
    if (!Number.isFinite(physicalInterval) || physicalInterval < 0) {
      throw new Error('Interval cannot be negative');
    }
    if (
      !Number.isFinite(attention) ||
      !Number.isFinite(emotionalIntensity) ||
      attention < 0 ||
      emotionalIntensity < 0
    ) {
      throw new Error('Factors cannot be negative');
    }

    const perceptionFactor =
      1.0 + 0.3 * attention + 0.7 * emotionalIntensity;
    const modeledPerceivedSeconds = physicalInterval * perceptionFactor;

    return {
      physicalSeconds: physicalInterval,
      perceptionFactor,
      modeledPerceivedSeconds,
    };
  }

  update(
    attention = 1.0,
    emotionalIntensity = 1.0,
    maxHistory = 120
  ): HybridTemporalUpdateResult {
    const delta = this.measurePhysicalTime();
    const cycles = this.measureComputationalTime();
    const perception = this.modelPerceivedTime(
      delta,
      attention,
      emotionalIntensity
    );
    this.cumulativePerceivedTime += perception.modeledPerceivedSeconds;

    const result: HybridTemporalUpdateResult = {
      physicalTime: this.physicalTime,
      computationalCycles: cycles,
      physicalInterval: delta,
      modeledPerceivedInterval: perception.modeledPerceivedSeconds,
      perceptionFactor: perception.perceptionFactor,
      cumulativePerceivedTime: this.cumulativePerceivedTime,
    };

    this.history.push(result);
    if (this.history.length > maxHistory) {
      this.history = this.history.slice(-maxHistory);
    }

    return result;
  }
}
