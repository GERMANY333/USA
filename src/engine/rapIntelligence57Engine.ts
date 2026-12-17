/**
 * PHOTONIC 40x40
 * MODULE 57 - RAP INTELLIGENCE
 * Flexible phonetic groups / Intelligent rhyme search
 * TypeScript implementation matching photonic_rap_intelligence_57.py
 */

import { motorCentralPhotonic } from './photonicEngine';

export const MAX_CONSONANT_GROUPS = 7;
export const MAX_VOWEL_GROUPS = 5;
export const VOWELS = 'aeiou';

export interface PhoneticGroupToken {
  type: 'C' | 'V';
  group: string;
}

export interface PhoneticGroupsResult {
  word: string;
  groups: PhoneticGroupToken[];
  consonants: string[];
  vowels: string[];
  consonant_count: number;
  vowel_count: number;
  valid: boolean;
}

export interface RhymeCandidateResult {
  word: string;
  score: number;
  phoneticScore: number;
  semanticScore: number;
  data: PhoneticGroupsResult;
  syllables: number;
  tags: string[];
  tagsText: string;
}

export interface RapIntelligenceAnalysisResult {
  target: PhoneticGroupsResult;
  targetSyllables: number;
  bpm: number;
  beatSeconds: number;
  barSeconds: number;
  candidates: RhymeCandidateResult[];
}

export const DEFAULT_RAP57_WORDS: Record<string, string[]> = {
  night: ['darkness', 'time', 'dream'],
  light: ['hope', 'vision', 'clarity'],
  mind: ['thought', 'reason', 'consciousness'],
  time: ['clock', 'life', 'change'],
  life: ['existence', 'growth', 'human'],
  dream: ['future', 'hope', 'vision'],
  fire: ['energy', 'passion', 'power'],
  heart: ['emotion', 'love', 'human'],
  sound: ['voice', 'music', 'wave'],
  flow: ['music', 'movement', 'rhythm'],
  brain: ['thought', 'science', 'mind'],
  space: ['universe', 'cosmos', 'distance'],
  star: ['space', 'light', 'universe'],
  motion: ['movement', 'physics', 'energy'],
  vision: ['future', 'dream', 'light'],
  reason: ['logic', 'mind', 'science'],
  science: ['knowledge', 'physics', 'truth'],
  truth: ['reality', 'knowledge', 'reason'],
  wave: ['sound', 'energy', 'physics'],
  magnet: ['physics', 'energy', 'force'],
  energy: ['power', 'physics', 'motion'],
  human: ['life', 'mind', 'emotion'],
  future: ['time', 'technology', 'dream'],
  knowledge: ['science', 'truth', 'learning'],
  freedom: ['life', 'human', 'choice'],
  peace: ['calm', 'human', 'balance'],
  change: ['time', 'life', 'movement'],
  power: ['energy', 'force', 'strength'],
  memory: ['mind', 'time', 'experience'],
  voice: ['sound', 'music', 'expression'],
  rhythm: ['music', 'movement', 'time'],
  universe: ['space', 'cosmos', 'science'],
  cosmos: ['space', 'universe', 'physics'],
  reality: ['truth', 'science', 'existence'],
  existence: ['life', 'reality', 'philosophy'],
};

export function normalize_word(word: string): string {
  const lowered = word.toLowerCase().trim().replace(/ü/g, 'u');
  return Array.from(lowered)
    .filter((c) => /\p{L}/u.test(c))
    .join('');
}

export function is_vowel(char: string): boolean {
  const base = char
    .normalize('NFD')
    .replace(/\p{Mn}/gu, '');
  return base.length > 0 && VOWELS.includes(base);
}

export function split_phonetic_groups(word: string): PhoneticGroupsResult {
  const normalized = normalize_word(word);
  const groups: PhoneticGroupToken[] = [];
  let current = '';
  let currentType: 'C' | 'V' | null = null;

  for (const char of normalized) {
    const charType: 'C' | 'V' = is_vowel(char) ? 'V' : 'C';
    if (currentType === null) {
      current = char;
      currentType = charType;
    } else if (charType === currentType) {
      current += char;
    } else {
      groups.push({ type: currentType, group: current.toUpperCase() });
      current = char;
      currentType = charType;
    }
  }

  if (current && currentType !== null) {
    groups.push({ type: currentType, group: current.toUpperCase() });
  }

  const consonants = groups.filter((g) => g.type === 'C').map((g) => g.group);
  const vowels = groups.filter((g) => g.type === 'V').map((g) => g.group);

  return {
    word: normalized,
    groups,
    consonants,
    vowels,
    consonant_count: consonants.length,
    vowel_count: vowels.length,
    valid:
      consonants.length <= MAX_CONSONANT_GROUPS &&
      vowels.length <= MAX_VOWEL_GROUPS,
  };
}

export function similarity(a: string, b: string): number {
  if (a === b) return 1.0;
  if (!a || !b) return 0.0;

  let common = 0;
  for (const ch of a) {
    if (b.includes(ch)) common += 1;
  }
  return common / Math.max(a.length, b.length);
}

export function ending_similarity(a: string[], b: string[]): number {
  if (!a.length || !b.length) return 0.0;

  const revA = [...a].reverse();
  const revB = [...b].reverse();
  const count = Math.min(revA.length, revB.length, 4);
  if (count === 0) return 0.0;

  let score = 0.0;
  let weightTotal = 0.0;
  for (let i = 0; i < count; i++) {
    const weight = 1.0 / (i + 1);
    score += similarity(revA[i], revB[i]) * weight;
    weightTotal += weight;
  }
  return score / weightTotal;
}

export function rhyme_score(target: string, candidate: string): number {
  const targetData = split_phonetic_groups(target);
  const candidateData = split_phonetic_groups(candidate);

  const vowelScore = ending_similarity(
    targetData.vowels,
    candidateData.vowels
  );
  const consonantScore = ending_similarity(
    targetData.consonants,
    candidateData.consonants
  );
  const fullScore = ending_similarity(
    targetData.groups.map((g) => g.group),
    candidateData.groups.map((g) => g.group)
  );

  const score = vowelScore * 50 + consonantScore * 30 + fullScore * 20;
  return Math.round(score * 100) / 100;
}

export function estimate_syllables(word: string): number {
  const normalized = normalize_word(word);
  if (!normalized) return 0;

  const groups = normalized.match(/[aeiouy]+/g);
  let count = groups ? groups.length : 0;

  if (normalized.endsWith('e') && count > 1) {
    count -= 1;
  }

  return Math.max(1, count);
}

export class RapIntelligence57Engine {
  private wordDatabase: Record<string, string[]>;
  private readonly emitToCentralBus: boolean;

  constructor(emitToCentralBus = false) {
    this.emitToCentralBus = emitToCentralBus;
    this.wordDatabase = Object.fromEntries(
      Object.entries(DEFAULT_RAP57_WORDS).map(([k, v]) => [k, [...v]])
    );
  }

  public getVocabulary(): Record<string, string[]> {
    return Object.fromEntries(
      Object.entries(this.wordDatabase).map(([k, v]) => [k, [...v]])
    );
  }

  public addWord(word: string, tags: string[]): boolean {
    const cleanWord = word.trim().toLowerCase();
    if (!cleanWord) return false;
    const cleanTags = tags
      .map((t) => t.trim().toLowerCase())
      .filter((t) => t.length > 0);
    this.wordDatabase[cleanWord] = cleanTags;

    if (this.emitToCentralBus) {
      motorCentralPhotonic.receive_event('RAP_INTELLIGENCE_57', {
        type: 'ADD_WORD',
        word: cleanWord,
        tags: cleanTags,
      });
    }
    return true;
  }

  public resetVocabulary(): void {
    this.wordDatabase = Object.fromEntries(
      Object.entries(DEFAULT_RAP57_WORDS).map(([k, v]) => [k, [...v]])
    );
  }

  public analyze(
    targetWord: string,
    context = '',
    bpm = 90
  ): RapIntelligenceAnalysisResult {
    const targetData = split_phonetic_groups(targetWord);
    const contextWords = new Set(context.toLowerCase().match(/[a-z]+/g) ?? []);
    const candidates: RhymeCandidateResult[] = [];

    for (const [candidate, tags] of Object.entries(this.wordDatabase)) {
      if (candidate.toLowerCase() === targetWord.trim().toLowerCase()) {
        continue;
      }

      const candidateData = split_phonetic_groups(candidate);
      if (!candidateData.valid) continue;

      const phoneticScore = rhyme_score(targetWord, candidate);
      const tagText = tags.join(' ').toLowerCase();
      const candidateTags = new Set(tagText.match(/[a-z]+/g) ?? []);

      let overlap = 0;
      for (const cw of contextWords) {
        if (candidateTags.has(cw)) overlap += 1;
      }

      const semanticScore = Math.min(overlap * 12, 30);
      const finalScore = Math.min(100, phoneticScore * 0.75 + semanticScore);

      candidates.push({
        word: candidate,
        score: Math.round(finalScore * 10) / 10,
        phoneticScore,
        semanticScore,
        data: candidateData,
        syllables: estimate_syllables(candidate),
        tags: [...tags],
        tagsText: tags.join(', '),
      });
    }

    candidates.sort((a, b) => b.score - a.score);
    const validBpm = Number.isFinite(bpm) && bpm > 0 ? bpm : 90;
    const beatSeconds = 60.0 / validBpm;

    const result: RapIntelligenceAnalysisResult = {
      target: targetData,
      targetSyllables: estimate_syllables(targetWord),
      bpm: validBpm,
      beatSeconds,
      barSeconds: beatSeconds * 4,
      candidates: candidates.slice(0, 50),
    };

    if (this.emitToCentralBus) {
      motorCentralPhotonic.receive_event('RAP_INTELLIGENCE_57', {
        type: 'ANALYZE',
        target: targetData.word,
        topCandidate: result.candidates[0]?.word ?? null,
        totalCandidates: result.candidates.length,
      });
    }

    return result;
  }
}

export const globalRapIntelligence57 = new RapIntelligence57Engine(true);
motorCentralPhotonic.registrar_modulo(
  'rap_intelligence_57',
  globalRapIntelligence57
);
