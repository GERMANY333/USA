export interface EngineLatencySample {
  timestamp: number;
  durationMs: number;
  numSamples: number;
  sampleRate: number;
  throughputKps: number;
  source: 'pipeline' | 'benchmark';
}

export interface EnginePerformanceSnapshot {
  lastLatencyMs: number;
  avgLatencyMs: number;
  minLatencyMs: number;
  maxLatencyMs: number;
  p95LatencyMs: number;
  executionCount: number;
  lastNumSamples: number;
  lastSampleRate: number;
  lastThroughputKps: number;
  latencyHistory: number[];
  lastUpdatedAt: number | null;
}

const MAX_HISTORY = 36;

export class EnginePerformanceTelemetry {
  private samples: EngineLatencySample[] = [];
  private executionCount = 0;
  private minLatencyMs = Infinity;
  private maxLatencyMs = 0;
  private totalLatencyMs = 0;
  private listeners = new Set<() => void>();
  private notifyScheduled = false;

  public recordPipelineExecution(
    durationMs: number,
    numSamples: number,
    sampleRate: number,
    source: 'pipeline' | 'benchmark' = 'pipeline'
  ): EngineLatencySample {
    const safeDuration = Number.isFinite(durationMs) ? Math.max(0.01, durationMs) : 0.01;
    const safeSamples = Math.max(1, numSamples);
    const throughputKps = safeSamples / safeDuration; // samples / ms == kilo-samples / sec

    const entry: EngineLatencySample = {
      timestamp: Date.now(),
      durationMs: safeDuration,
      numSamples: safeSamples,
      sampleRate: sampleRate || 44100,
      throughputKps,
      source,
    };

    this.executionCount += 1;
    this.totalLatencyMs += safeDuration;
    if (safeDuration < this.minLatencyMs) this.minLatencyMs = safeDuration;
    if (safeDuration > this.maxLatencyMs) this.maxLatencyMs = safeDuration;

    this.samples.push(entry);
    if (this.samples.length > MAX_HISTORY) {
      this.samples.shift();
    }

    this.scheduleNotify();
    return entry;
  }

  private scheduleNotify(): void {
    if (this.notifyScheduled) return;
    this.notifyScheduled = true;
    const flush = () => {
      this.notifyScheduled = false;
      this.listeners.forEach((listener) => listener());
    };
    if (typeof queueMicrotask === 'function') {
      queueMicrotask(flush);
    } else {
      Promise.resolve().then(flush);
    }
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public reset(): void {
    this.samples = [];
    this.executionCount = 0;
    this.minLatencyMs = Infinity;
    this.maxLatencyMs = 0;
    this.totalLatencyMs = 0;
    this.scheduleNotify();
  }

  public getSnapshot(): EnginePerformanceSnapshot {
    if (this.samples.length === 0) {
      return {
        lastLatencyMs: 0,
        avgLatencyMs: 0,
        minLatencyMs: 0,
        maxLatencyMs: 0,
        p95LatencyMs: 0,
        executionCount: 0,
        lastNumSamples: 0,
        lastSampleRate: 44100,
        lastThroughputKps: 0,
        latencyHistory: [],
        lastUpdatedAt: null,
      };
    }

    const latest = this.samples[this.samples.length - 1];
    const sorted = this.samples.map((s) => s.durationMs).sort((a, b) => a - b);
    const p95Index = Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95));

    return {
      lastLatencyMs: latest.durationMs,
      avgLatencyMs: this.totalLatencyMs / Math.max(1, this.executionCount),
      minLatencyMs: this.minLatencyMs === Infinity ? latest.durationMs : this.minLatencyMs,
      maxLatencyMs: this.maxLatencyMs,
      p95LatencyMs: sorted[p95Index],
      executionCount: this.executionCount,
      lastNumSamples: latest.numSamples,
      lastSampleRate: latest.sampleRate,
      lastThroughputKps: latest.throughputKps,
      latencyHistory: this.samples.map((s) => s.durationMs),
      lastUpdatedAt: latest.timestamp,
    };
  }
}

export const engineTelemetry = new EnginePerformanceTelemetry();
