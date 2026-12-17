/**
 * AI Temporal Philosophy Engine
 * TypeScript implementation matching ai_temporal_philosophy.py
 */

export interface PhysicalTimeMeasurement {
  elapsedSeconds: number;
  intervalSeconds: number;
}

export interface HumanTimeStudyResult {
  physicalSeconds: number;
  reportedPerceivedSeconds: number | null;
  perceptionRatio: number | null;
  note: string;
}

export interface AiExperienceEvaluation {
  status: 'not_established';
  question: string;
}

export interface TemporalContinuityRecord {
  state: number;
  elapsedSeconds: number;
  recordedAt: string;
  data: Record<string, unknown>;
}

export interface AiTemporalUpdateResult {
  physicalTime: PhysicalTimeMeasurement;
  computationalCycle: number;
  temporalContinuity: TemporalContinuityRecord;
  aiExperience: AiExperienceEvaluation;
}

export interface TemporalPhilosophyPrinciples {
  physical_time: boolean;
  computational_time: boolean;
  human_perceived_time: boolean;
  possible_ai_experience: 'open_question';
  temporal_continuity: boolean;
}

export class AiTemporalPhilosophyEngine {
  private startTimeS: number;
  private previousTimeS: number;
  stateNumber = 0;
  history: TemporalContinuityRecord[] = [];

  readonly principles: TemporalPhilosophyPrinciples = {
    physical_time: true,
    computational_time: true,
    human_perceived_time: true,
    possible_ai_experience: 'open_question',
    temporal_continuity: true,
  };

  constructor() {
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
    this.stateNumber = 0;
    this.history = [];
  }

  measurePhysicalTime(): PhysicalTimeMeasurement {
    const now = this.nowSeconds();
    const elapsedSeconds = Math.max(0, now - this.startTimeS);
    const intervalSeconds = Math.max(0, now - this.previousTimeS);
    this.previousTimeS = now;
    return { elapsedSeconds, intervalSeconds };
  }

  registerComputationalCycle(): number {
    this.stateNumber += 1;
    return this.stateNumber;
  }

  studyHumanTime(
    physicalSeconds: number,
    perceivedSeconds: number | null = null
  ): HumanTimeStudyResult {
    if (!Number.isFinite(physicalSeconds) || physicalSeconds < 0) {
      throw new Error('Physical time cannot be negative');
    }

    let ratio: number | null = null;
    if (perceivedSeconds !== null) {
      if (!Number.isFinite(perceivedSeconds) || perceivedSeconds < 0) {
        throw new Error('Perceived time cannot be negative');
      }
      ratio = physicalSeconds > 0 ? perceivedSeconds / physicalSeconds : null;
    }

    return {
      physicalSeconds,
      reportedPerceivedSeconds: perceivedSeconds,
      perceptionRatio: ratio,
      note: 'Human perception model, not AI experience',
    };
  }

  evaluateAiExperience(): AiExperienceEvaluation {
    return {
      status: 'not_established',
      question:
        'Could an artificial system ever experience the passage of time?',
    };
  }

  preserveTemporalContinuity(
    data: Record<string, unknown>,
    maxHistory = 100
  ): TemporalContinuityRecord {
    const record: TemporalContinuityRecord = {
      state: this.stateNumber,
      elapsedSeconds: Math.max(0, this.nowSeconds() - this.startTimeS),
      recordedAt: new Date().toISOString(),
      data,
    };

    this.history.push(record);
    if (this.history.length > maxHistory) {
      this.history = this.history.slice(-maxHistory);
    }
    return record;
  }

  update(
    information: Record<string, unknown> = {}
  ): AiTemporalUpdateResult {
    const physicalTime = this.measurePhysicalTime();
    const computationalCycle = this.registerComputationalCycle();
    const temporalContinuity = this.preserveTemporalContinuity(information);

    return {
      physicalTime,
      computationalCycle,
      temporalContinuity,
      aiExperience: this.evaluateAiExperience(),
    };
  }
}
