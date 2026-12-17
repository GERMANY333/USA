/**
 * Hybrid Subatomic Clock Engine
 * TypeScript implementation matching hybrid_subatomic_clock.py
 */

import { motorCentralPhotonic } from './photonicEngine';

export interface SubatomicClockRecord {
  timestamp: string;
  physical_time_seconds: number;
  computational_cycles: number;
  internal_time_units: number;
}

export type SubatomicClockAudit =
  | {
      status: 'NO_DATA';
    }
  | {
      total_cycles: number;
      physical_elapsed_seconds: number;
      internal_time_units: number;
      records: number;
      status: 'AUDIT_COMPLETE';
    };

export class HybridSubatomicClockEngine {
  private startTimeS: number;
  cycles = 0;
  records: SubatomicClockRecord[] = [];
  private readonly maxStoredRecords: number;
  private readonly emitToCentralBus: boolean;
  private listeners = new Set<() => void>();

  constructor(maxStoredRecords = 500, emitToCentralBus = false) {
    this.maxStoredRecords = maxStoredRecords;
    this.emitToCentralBus = emitToCentralBus;
    this.startTimeS = this.perfCounter();
  }

  private perfCounter(): number {
    return (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(): void {
    this.listeners.forEach((fn) => fn());
  }

  reset(): { reset: boolean; status: SubatomicClockAudit['status'] } {
    this.startTimeS = this.perfCounter();
    this.cycles = 0;
    this.records = [];
    if (this.emitToCentralBus) {
      motorCentralPhotonic.receive_event('HYBRID_SUBATOMIC_CLOCK', {
        type: 'RESET',
        status: 'NO_DATA',
      });
    }
    this.notify();
    return { reset: true, status: 'NO_DATA' };
  }

  tick(operations = 1): SubatomicClockRecord {
    const ops = Math.max(1, Math.floor(Number.isFinite(operations) ? operations : 1));
    this.cycles += ops;

    const elapsed = Math.max(0, this.perfCounter() - this.startTimeS);

    const record: SubatomicClockRecord = {
      timestamp: new Date().toISOString(),
      physical_time_seconds: elapsed,
      computational_cycles: this.cycles,
      internal_time_units: this.cycles,
    };

    this.records.push(record);
    if (this.records.length > this.maxStoredRecords) {
      this.records = this.records.slice(-this.maxStoredRecords);
    }

    if (this.emitToCentralBus) {
      motorCentralPhotonic.receive_event('HYBRID_SUBATOMIC_CLOCK', {
        type: 'TICK',
        operations: ops,
        record,
      });
    }

    this.notify();
    return record;
  }

  runBatch(ticks = 10, operationsPerTick = 1): SubatomicClockRecord[] {
    const count = Math.max(1, Math.min(100, Math.floor(ticks)));
    const batch: SubatomicClockRecord[] = [];
    for (let i = 0; i < count; i++) {
      batch.push(this.tick(operationsPerTick));
    }
    return batch;
  }

  getRecords(limit = 10): SubatomicClockRecord[] {
    if (!Number.isFinite(limit) || limit <= 0) {
      return [...this.records];
    }
    return this.records.slice(-Math.floor(limit));
  }

  audit(): SubatomicClockAudit {
    if (this.records.length === 0) {
      return { status: 'NO_DATA' };
    }

    const latest = this.records[this.records.length - 1];
    const report: SubatomicClockAudit = {
      total_cycles: this.cycles,
      physical_elapsed_seconds: latest.physical_time_seconds,
      internal_time_units: this.cycles,
      records: this.records.length,
      status: 'AUDIT_COMPLETE',
    };

    if (this.emitToCentralBus) {
      motorCentralPhotonic.receive_event('HYBRID_SUBATOMIC_CLOCK', {
        type: 'AUDIT',
        audit: report,
      });
    }

    return report;
  }
}

export const globalHybridSubatomicClock = new HybridSubatomicClockEngine(500, true);
motorCentralPhotonic.registrar_modulo('hybrid_subatomic_clock', globalHybridSubatomicClock);
