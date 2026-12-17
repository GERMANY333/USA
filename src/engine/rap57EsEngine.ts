/**
 * PHOTONIC 40x40 - MODULO 57
 * MOTOR DE RIMA, ARTICULACION Y CONTEXTO EN ESPANOL
 * TypeScript implementation matching photonic_rap57_es.py
 */

import { motorCentralPhotonic } from './photonicEngine';

export const MAX_CONSONANT_GROUPS_ES = 7;
export const MAX_VOWEL_GROUPS_ES = 5;
export const DATA_FILE_ES = 'photonic_rap57_es.json';

const VOWELS_ES = new Set(['a', 'e', 'i', 'o', 'u']);
export const SPECIAL_CONSONANTS_ES = ['ch', 'll', 'rr'] as const;

export type ArticulationGroupTuple = ['C' | 'V', string];

export interface Rap57EsWordEntry {
  word: string;
  tags: string[];
}

export interface Rap57EsWordAnalysis {
  word: string;
  tokens: string[];
  consonants: string[];
  vowels: string[];
  sequence: ArticulationGroupTuple[];
  syllables: number;
  ending: string;
  valid: boolean;
}

export interface Rap57EsRhymeResult {
  word: string;
  score: number;
  phonetic: number;
  semantic: number;
  rhythm: number;
  syllables: number;
  tags: string[];
}

export const DEFAULT_WORDS_ES: Rap57EsWordEntry[] = [
  { word: 'universo', tags: ['cosmos', 'ciencia', 'espacio'] },
  { word: 'diverso', tags: ['cosmos', 'vida', 'pluralidad'] },
  { word: 'proceso', tags: ['ciencia', 'energia', 'tiempo'] },
  { word: 'progreso', tags: ['futuro', 'conocimiento'] },
  { word: 'pensamiento', tags: ['mente', 'filosofia'] },
  { word: 'movimiento', tags: ['energia', 'tiempo', 'fisica'] },
  { word: 'elemento', tags: ['materia', 'quimica'] },
  { word: 'conocimiento', tags: ['ciencia', 'mente', 'futuro'] },
  { word: 'frecuencia', tags: ['energia', 'sonido', 'fisica'] },
  { word: 'resonancia', tags: ['sonido', 'energia', 'fisica'] },
  { word: 'vibracion', tags: ['energia', 'sonido'] },
  { word: 'armonia', tags: ['musica', 'equilibrio'] },
  { word: 'geometria', tags: ['matematicas', 'espacio'] },
  { word: 'materia', tags: ['fisica', 'universo'] },
  { word: 'memoria', tags: ['mente', 'tiempo'] },
  { word: 'teoria', tags: ['ciencia', 'conocimiento'] },
  { word: 'energia', tags: ['fisica', 'universo'] },
  { word: 'poesia', tags: ['arte', 'lenguaje'] },
  { word: 'realidad', tags: ['filosofia', 'existencia'] },
  { word: 'verdad', tags: ['filosofia', 'conocimiento'] },
];

export function clean_word_es(word: string): string {
  return word.trim().toLowerCase().replace(/[^a-záéíóúüñ]/g, '');
}

export function normalize_accents_es(text: string): string {
  return text.normalize('NFD').replace(/\p{Mn}/gu, '');
}

export function is_vowel_es(char: string): boolean {
  if (!char) return false;
  const normalized = normalize_accents_es(char.toLowerCase());
  return VOWELS_ES.has(normalized);
}

export function tokenize_letters_es(word: string): string[] {
  const cleaned = clean_word_es(word);
  const tokens: string[] = [];
  let i = 0;

  while (i < cleaned.length) {
    const pair = cleaned.slice(i, i + 2);
    if (
      pair === SPECIAL_CONSONANTS_ES[0] ||
      pair === SPECIAL_CONSONANTS_ES[1] ||
      pair === SPECIAL_CONSONANTS_ES[2]
    ) {
      tokens.push(pair);
      i += 2;
    } else {
      tokens.push(cleaned[i]);
      i += 1;
    }
  }

  return tokens;
}

export function segment_groups_es(word: string): {
  tokens: string[];
  consonants: string[];
  vowels: string[];
  sequence: ArticulationGroupTuple[];
} {
  const tokens = tokenize_letters_es(word);
  const consonants: string[] = [];
  const vowels: string[] = [];
  const sequence: ArticulationGroupTuple[] = [];

  let current = '';
  let currentType: 'C' | 'V' | null = null;

  for (const token of tokens) {
    const tokenType: 'C' | 'V' = is_vowel_es(token[0]) ? 'V' : 'C';

    if (currentType === null) {
      current = token;
      currentType = tokenType;
    } else if (tokenType === currentType) {
      current += token;
    } else {
      sequence.push([currentType, current]);
      if (currentType === 'C') {
        consonants.push(current);
      } else {
        vowels.push(current);
      }
      current = token;
      currentType = tokenType;
    }
  }

  if (current && currentType !== null) {
    sequence.push([currentType, current]);
    if (currentType === 'C') {
      consonants.push(current);
    } else {
      vowels.push(current);
    }
  }

  return { tokens, consonants, vowels, sequence };
}

export function approximate_syllables_es(word: string): number {
  const cleaned = normalize_accents_es(clean_word_es(word));
  if (!cleaned) return 0;

  const groups = cleaned.match(/[aeiou]+/g);
  let count = groups ? groups.length : 0;

  const diphthongs = [
    'ai', 'ei', 'oi', 'ui', 'au', 'eu', 'ou',
    'ia', 'ie', 'io', 'ua', 'ue', 'uo',
  ];

  for (const diphthong of diphthongs) {
    let idx = cleaned.indexOf(diphthong);
    while (idx !== -1) {
      count -= 1;
      idx = cleaned.indexOf(diphthong, idx + diphthong.length);
    }
  }

  return Math.max(1, count);
}

export function ending_sound_es(word: string): string {
  const cleaned = normalize_accents_es(clean_word_es(word));
  if (!cleaned) return '';

  let lastVowel = -1;
  for (let i = 0; i < cleaned.length; i++) {
    if (/[aeiou]/.test(cleaned[i])) {
      lastVowel = i;
    }
  }

  if (lastVowel === -1) {
    return cleaned.slice(-3);
  }

  return cleaned.slice(lastVowel);
}

export function rhyme_similarity_es(wordA: string, wordB: string): number {
  const a = ending_sound_es(wordA);
  const b = ending_sound_es(wordB);
  if (!a || !b) return 0;

  let common = 0;
  const minLen = Math.min(a.length, b.length);
  for (let i = 0; i < minLen; i++) {
    if (a[a.length - 1 - i] === b[b.length - 1 - i]) {
      common += 1;
    } else {
      break;
    }
  }

  const maxLen = Math.max(a.length, b.length);
  return maxLen > 0 ? common / maxLen : 0;
}

export function context_similarity_es(
  tagsA: string[],
  tagsB: string[]
): number {
  const a = new Set(tagsA);
  const b = new Set(tagsB);
  if (a.size === 0 || b.size === 0) return 0;

  let intersection = 0;
  for (const tag of a) {
    if (b.has(tag)) intersection += 1;
  }
  const union = new Set([...a, ...b]).size;
  return union > 0 ? intersection / union : 0;
}

export class PhotonicRap57EsEngine {
  private words: Rap57EsWordEntry[];
  private readonly emitToCentralBus: boolean;

  constructor(emitToCentralBus = false) {
    this.emitToCentralBus = emitToCentralBus;
    this.words = DEFAULT_WORDS_ES.map((entry) => ({
      word: entry.word,
      tags: [...entry.tags],
    }));
  }

  public getWords(): Rap57EsWordEntry[] {
    return this.words.map((entry) => ({
      word: entry.word,
      tags: [...entry.tags],
    }));
  }

  public resetWords(): void {
    this.words = DEFAULT_WORDS_ES.map((entry) => ({
      word: entry.word,
      tags: [...entry.tags],
    }));
  }

  public add_word(word: string, tags: string[]): boolean {
    const cleaned = clean_word_es(word);
    if (!cleaned) return false;

    const cleanTags = tags
      .map((t) => normalize_accents_es(t.trim().toLowerCase()))
      .filter((t) => t.length > 0);

    const existing = this.words.find((item) => item.word === cleaned);
    if (existing) {
      existing.tags = cleanTags;
    } else {
      this.words.push({ word: cleaned, tags: cleanTags });
    }

    if (this.emitToCentralBus) {
      motorCentralPhotonic.receive_event('RAP_57_ES', {
        type: 'ADD_WORD',
        word: cleaned,
        tags: cleanTags,
      });
    }

    return true;
  }

  public analyze_word(word: string): Rap57EsWordAnalysis {
    const cleaned = clean_word_es(word);
    const { tokens, consonants, vowels, sequence } = segment_groups_es(cleaned);

    return {
      word: cleaned,
      tokens,
      consonants,
      vowels,
      sequence,
      syllables: approximate_syllables_es(cleaned),
      ending: ending_sound_es(cleaned),
      valid:
        consonants.length <= MAX_CONSONANT_GROUPS_ES &&
        vowels.length <= MAX_VOWEL_GROUPS_ES,
    };
  }

  public find_rhymes(
    target: string,
    contextTags: string[] = [],
    bpm = 90
  ): Rap57EsRhymeResult[] {
    const cleanedTarget = clean_word_es(target);
    const normalizedContext = contextTags
      .map((t) => normalize_accents_es(t.trim().toLowerCase()))
      .filter((t) => t.length > 0);

    const targetAnalysis = this.analyze_word(cleanedTarget);
    if (!targetAnalysis.valid || !cleanedTarget) {
      return [];
    }

    const results: Rap57EsRhymeResult[] = [];

    for (const item of this.words) {
      const candidate = clean_word_es(item.word);
      if (!candidate || candidate === cleanedTarget) continue;

      const analysis = this.analyze_word(candidate);
      if (!analysis.valid) continue;

      const phonetic = rhyme_similarity_es(cleanedTarget, candidate);
      const semantic = context_similarity_es(
        normalizedContext,
        item.tags ?? []
      );
      const syllableDifference = Math.abs(
        targetAnalysis.syllables - analysis.syllables
      );
      const rhythm = Math.max(0, 1 - syllableDifference / 5);

      const score = (phonetic * 0.65 + semantic * 0.2 + rhythm * 0.15) * 100;

      results.push({
        word: candidate,
        score,
        phonetic: phonetic * 100,
        semantic: semantic * 100,
        rhythm: rhythm * 100,
        syllables: analysis.syllables,
        tags: [...(item.tags ?? [])],
      });
    }

    results.sort((a, b) => b.score - a.score);

    if (this.emitToCentralBus) {
      motorCentralPhotonic.receive_event('RAP_57_ES', {
        type: 'SEARCH_RHYMES',
        target: cleanedTarget,
        bpm,
        matches: results.length,
        topMatch: results[0]?.word ?? null,
      });
    }

    return results;
  }
}

export const globalRap57Es = new PhotonicRap57EsEngine(true);
motorCentralPhotonic.registrar_modulo('rap_57_es', globalRap57Es);
