/**
 * PHOTONIC 40x40 - MODULE 57
 * AMERICAN RAP TIME FLOW ENGINE
 * TypeScript implementation matching photonic_rap_timeflow_57.py
 */

import { motorCentralPhotonic } from './photonicEngine';

export interface RapClockInfo {
  module: number;
  name: string;
  bpm: number;
  beat_seconds: number;
  bar_seconds: number;
  subdivision_seconds: number;
  beats_per_bar: number;
  subdivisions: number;
}

export interface RapTokenAnalysis {
  token: string;
  type: 'word' | 'pause';
  syllables: number;
}

export interface RapTextAnalysis {
  text: string;
  tokens: RapTokenAnalysis[];
  total_syllables: number;
}

export interface RapSyllableTiming {
  syllable_position: number;
  onset_seconds: number;
  duration_seconds: number;
  beat_position: number;
}

export interface RapPauseEvent {
  token: string;
  type: 'pause';
  time_seconds: number;
}

export interface RapWordEvent {
  word: string;
  syllables: number;
  start_seconds: number;
  end_seconds: number;
  duration_seconds: number;
  start_beat: number;
  end_beat: number;
  syllable_timing: RapSyllableTiming[];
}

export type RapDistributionEvent = RapPauseEvent | RapWordEvent;

export interface RapDistributionResult {
  module?: string;
  bpm?: number;
  duration_beats?: number;
  duration_seconds?: number;
  analysis: RapTextAnalysis;
  events: RapDistributionEvent[];
}

export interface RapDensityResult {
  words: number;
  syllables: number;
  beats: number;
  words_per_beat: number;
  syllables_per_beat: number;
}

export const DEFAULT_RAP_PHRASE_57 =
  'I keep moving through the night and never lose my mind';

function roundTo(val: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(val * factor) / factor;
}

export class RapTimeFlow57Engine {
  public readonly bpm: number;
  public readonly beats_per_bar: number;
  public readonly subdivisions: number;
  public readonly beat_seconds: number;
  public readonly bar_seconds: number;
  public readonly subdivision_seconds: number;
  private readonly emitToCentralBus: boolean;

  constructor(
    bpm = 90,
    beats_per_bar = 4,
    subdivisions = 16,
    emitToCentralBus = false
  ) {
    this.bpm = Number(bpm);
    this.beats_per_bar = Math.trunc(beats_per_bar);
    this.subdivisions = Math.trunc(subdivisions);
    this.emitToCentralBus = emitToCentralBus;

    if (!Number.isFinite(this.bpm) || this.bpm <= 0) {
      throw new Error('BPM must be greater than zero');
    }
    if (!Number.isFinite(this.beats_per_bar) || this.beats_per_bar <= 0) {
      throw new Error('beats_per_bar must be greater than zero');
    }
    if (!Number.isFinite(this.subdivisions) || this.subdivisions <= 0) {
      throw new Error('subdivisions must be greater than zero');
    }

    this.beat_seconds = 60.0 / this.bpm;
    this.bar_seconds = this.beat_seconds * this.beats_per_bar;
    this.subdivision_seconds = this.beat_seconds / this.subdivisions;
  }

  public clock(): RapClockInfo {
    return {
      module: 57,
      name: 'American Rap TimeFlow',
      bpm: this.bpm,
      beat_seconds: roundTo(this.beat_seconds, 6),
      bar_seconds: roundTo(this.bar_seconds, 6),
      subdivision_seconds: roundTo(this.subdivision_seconds, 6),
      beats_per_bar: this.beats_per_bar,
      subdivisions: this.subdivisions,
    };
  }

  public syllables(rawWord: string): number {
    const clean = rawWord.toLowerCase().trim().replace(/[^a-z]/g, '');
    if (!clean) return 0;

    const groups = clean.match(/[aeiouy]+/g);
    let count = groups ? groups.length : 0;

    if (clean.endsWith('e') && count > 1) {
      if (!clean.endsWith('le') && !clean.endsWith('ye')) {
        count -= 1;
      }
    }

    if (clean.endsWith('le') && clean.length > 2) {
      const charBeforeLe = clean[clean.length - 3];
      if (!'aeiouy'.includes(charBeforeLe)) {
        count += 1;
      }
    }

    return Math.max(1, count);
  }

  public analyze_text(text: string): RapTextAnalysis {
    const tokens = text.match(/[A-Za-z']+|[.,!?;:]/g) ?? [];
    const result: RapTokenAnalysis[] = [];
    let total_syllables = 0;

    for (const token of tokens) {
      if (/^[.,!?;:]$/.test(token)) {
        result.push({
          token,
          type: 'pause',
          syllables: 0,
        });
        continue;
      }

      const count = this.syllables(token);
      total_syllables += count;
      result.push({
        token,
        type: 'word',
        syllables: count,
      });
    }

    return {
      text,
      tokens: result,
      total_syllables,
    };
  }

  public distribute(
    text: string,
    duration_beats = 8,
    start_beat = 0.0
  ): RapDistributionResult {
    const analysis = this.analyze_text(text);
    const total = analysis.total_syllables;

    if (total === 0) {
      return {
        analysis,
        events: [],
      };
    }

    const total_seconds = duration_beats * this.beat_seconds;
    const syllable_time = total_seconds / total;
    const start_seconds = start_beat * this.beat_seconds;

    const events: RapDistributionEvent[] = [];
    let syllable_index = 0;

    for (const token of analysis.tokens) {
      if (token.type === 'pause') {
        events.push({
          token: token.token,
          type: 'pause',
          time_seconds: roundTo(
            start_seconds + syllable_index * syllable_time,
            4
          ),
        });
        continue;
      }

      const word = token.token;
      const count = token.syllables;
      const word_start = start_seconds + syllable_index * syllable_time;
      const word_duration = count * syllable_time;

      const syllable_events: RapSyllableTiming[] = [];
      for (let i = 0; i < count; i++) {
        const onset = word_start + i * syllable_time;
        syllable_events.push({
          syllable_position: i + 1,
          onset_seconds: roundTo(onset, 4),
          duration_seconds: roundTo(syllable_time, 4),
          beat_position: roundTo(onset / this.beat_seconds, 4),
        });
      }

      events.push({
        word,
        syllables: count,
        start_seconds: roundTo(word_start, 4),
        end_seconds: roundTo(word_start + word_duration, 4),
        duration_seconds: roundTo(word_duration, 4),
        start_beat: roundTo(word_start / this.beat_seconds, 4),
        end_beat: roundTo((word_start + word_duration) / this.beat_seconds, 4),
        syllable_timing: syllable_events,
      });

      syllable_index += count;
    }

    const payload: RapDistributionResult = {
      module: 'Photonic Rap TimeFlow 57',
      bpm: this.bpm,
      duration_beats,
      duration_seconds: roundTo(total_seconds, 4),
      analysis,
      events,
    };

    if (this.emitToCentralBus) {
      motorCentralPhotonic.receive_event('RAP_TIMEFLOW_57', {
        bpm: this.bpm,
        duration_beats,
        total_syllables: total,
        events_count: events.length,
      });
    }

    return payload;
  }

  public density(text: string, duration_beats: number): RapDensityResult {
    const analysis = this.analyze_text(text);
    const words = analysis.tokens.filter((t) => t.type === 'word').length;
    const syllables = analysis.total_syllables;
    const safeBeats = Math.max(0.001, duration_beats);

    return {
      words,
      syllables,
      beats: duration_beats,
      words_per_beat: roundTo(words / safeBeats, 3),
      syllables_per_beat: roundTo(syllables / safeBeats, 3),
    };
  }
}

export const globalRapTimeFlow57 = new RapTimeFlow57Engine(90, 4, 16, true);
motorCentralPhotonic.registrar_modulo('rap_timeflow_57', globalRapTimeFlow57);
