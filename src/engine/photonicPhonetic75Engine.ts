/**
 * PHOTONIC 40x40
 * MODULO FONETICO 7+5 (TypeScript Mirror)
 * 7 GRUPOS VOCALICOS + 5 GRUPOS CONSONANTICOS
 *
 * Matches photonic_phonetic_7_5.py exactly without altering its independent logic.
 */

export type PhoneticCategory = 'vocalic' | 'consonantic';

export interface PhoneticGroup75 {
  readonly identifier: string;
  readonly name: string;
  readonly elements: readonly string[];
  readonly category: PhoneticCategory;
}

export interface PhoneticMatch {
  readonly group: string;
  readonly name: string;
  readonly element: string;
}

export interface PhoneticClassificationResult {
  readonly input: string;
  readonly vocalic_matches: PhoneticMatch[];
  readonly consonantic_matches: PhoneticMatch[];
}

export interface PhoneticInventoryResult {
  readonly engine: string;
  readonly version: string;
  readonly total_groups: number;
  readonly vocalic_groups: Record<string, readonly string[]>;
  readonly consonantic_groups: Record<string, readonly string[]>;
}

export interface PhoneticWordAnalysisResult {
  readonly word: string;
  readonly vocalic_groups_detected: PhoneticMatch[];
  readonly consonantic_groups_detected: PhoneticMatch[];
  readonly status: 'ANALYZED';
}

export type PhoneticExecutePayload = {
  operation?: 'inventory' | 'classify' | 'analyze' | string;
  text?: string;
  word?: string;
};

export const VOCALIC_DEFINITIONS_7_5: ReadonlyArray<
  readonly [string, string, readonly string[]]
> = [
  ['V1', 'VOCAL_A', ['a', 'á']],
  ['V2', 'VOCAL_E', ['e', 'é']],
  ['V3', 'VOCAL_I', ['i', 'í']],
  ['V4', 'VOCAL_O', ['o', 'ó']],
  ['V5', 'VOCAL_U', ['u', 'ú', 'ü']],
  [
    'V6',
    'DIPTONGOS',
    ['ai', 'ei', 'oi', 'au', 'eu', 'ia', 'ie', 'io', 'ua', 'ue', 'uo'],
  ],
  ['V7', 'HIATOS', ['aí', 'aú', 'ía', 'íe', 'ío', 'úa', 'úe', 'úo']],
];

export const CONSONANTIC_DEFINITIONS_7_5: ReadonlyArray<
  readonly [string, string, readonly string[]]
> = [
  ['C1', 'OCLUSIVAS', ['p', 'b', 't', 'd', 'k', 'g']],
  ['C2', 'FRICATIVAS', ['f', 's', 'j', 'z']],
  ['C3', 'NASALES', ['m', 'n', 'ñ']],
  ['C4', 'LATERALES', ['l', 'll']],
  ['C5', 'VIBRANTES', ['r', 'rr']],
];

export const PHONETIC_TEST_WORDS_7_5: readonly string[] = [
  'fotónica',
  'armonía',
  'ciencia',
  'universo',
  'latido',
  'luz',
  'resonancia',
  'tierra',
  'lluvia',
  'mañana',
];

export class PhotonicPhoneticEngineTS {
  public readonly name = 'Photonic Phonetic Engine';
  public readonly version = '1.0';
  public readonly vocalic_groups: Record<string, PhoneticGroup75> = {};
  public readonly consonantic_groups: Record<string, PhoneticGroup75> = {};

  constructor() {
    this.initializeVowels();
    this.initializeConsonants();
  }

  private initializeVowels(): void {
    for (const [identifier, name, elements] of VOCALIC_DEFINITIONS_7_5) {
      this.vocalic_groups[identifier] = {
        identifier,
        name,
        elements,
        category: 'vocalic',
      };
    }
  }

  private initializeConsonants(): void {
    for (const [identifier, name, elements] of CONSONANTIC_DEFINITIONS_7_5) {
      this.consonantic_groups[identifier] = {
        identifier,
        name,
        elements,
        category: 'consonantic',
      };
    }
  }

  public classify(text: string): PhoneticClassificationResult {
    const normalized = String(text ?? '').toLowerCase().trim();
    const vowels: PhoneticMatch[] = [];
    const consonants: PhoneticMatch[] = [];

    for (const group of Object.values(this.vocalic_groups)) {
      for (const element of group.elements) {
        if (normalized.includes(element)) {
          vowels.push({
            group: group.identifier,
            name: group.name,
            element,
          });
        }
      }
    }

    for (const group of Object.values(this.consonantic_groups)) {
      for (const element of group.elements) {
        if (normalized.includes(element)) {
          consonants.push({
            group: group.identifier,
            name: group.name,
            element,
          });
        }
      }
    }

    return {
      input: normalized,
      vocalic_matches: vowels,
      consonantic_matches: consonants,
    };
  }

  public getInventory(): PhoneticInventoryResult {
    const vocalic_groups: Record<string, readonly string[]> = {};
    for (const [key, group] of Object.entries(this.vocalic_groups)) {
      vocalic_groups[key] = group.elements;
    }

    const consonantic_groups: Record<string, readonly string[]> = {};
    for (const [key, group] of Object.entries(this.consonantic_groups)) {
      consonantic_groups[key] = group.elements;
    }

    return {
      engine: this.name,
      version: this.version,
      total_groups: 12,
      vocalic_groups,
      consonantic_groups,
    };
  }

  public analyzeWord(word: string): PhoneticWordAnalysisResult {
    const result = this.classify(word);

    return {
      word,
      vocalic_groups_detected: result.vocalic_matches,
      consonantic_groups_detected: result.consonantic_matches,
      status: 'ANALYZED',
    };
  }

  public execute(
    payload: PhoneticExecutePayload = {}
  ):
    | PhoneticInventoryResult
    | PhoneticClassificationResult
    | PhoneticWordAnalysisResult {
    const safePayload = payload ?? {};
    const operation = safePayload.operation ?? 'inventory';

    if (operation === 'inventory') {
      return this.getInventory();
    }

    if (operation === 'classify') {
      return this.classify(String(safePayload.text ?? ''));
    }

    if (operation === 'analyze') {
      return this.analyzeWord(String(safePayload.word ?? ''));
    }

    throw new Error(`Operacion desconocida: ${operation}`);
  }
}

export const globalPhotonicPhonetic75 = new PhotonicPhoneticEngineTS();
