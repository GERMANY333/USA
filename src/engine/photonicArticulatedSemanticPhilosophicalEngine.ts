/**
 * PHOTONIC 40x40
 * MOTOR ARTICULADO DEL SISTEMA SEMANTICO-FILOSOFICO (v1.1)
 * CORRECCION DE ESTRUCTURA ARTICULATORIA:
 * - 7 grupos vocalicos (V1-V7)
 * - 5 grupos consonanticos (C1-C5: Oclusivas, Fricativas, Africadas, Nasales, Liquidas)
 * - 12 grupos en total (limites <= 7 vocales, <= 5 consonantes)
 */

import {
  PhoneticMatch,
  VOCALIC_DEFINITIONS_7_5,
} from './photonicPhonetic75Engine';

export interface AspGroupDefinition {
  readonly name: string;
  readonly elements: readonly string[];
}

export interface AspStructureValidation {
  readonly valid: boolean;
  readonly vocalic_groups: number;
  readonly consonantic_groups: number;
  readonly total_groups: number;
  readonly status: 'STRUCTURE_VALID' | 'STRUCTURE_ERROR';
}

export interface SemanticConceptASP {
  readonly word: string;
  readonly domain: string;
  readonly meaning: string;
}

export interface ArticulatedWordAnalysis {
  readonly word: string;
  readonly normalized: string;
  readonly vowel_nuclei: string[];
  readonly consonant_clusters: string[];
  readonly vowel_count: number;
  readonly consonant_count: number;
  readonly within_7x5_bounds: boolean;
  readonly phonetic_7_5: {
    readonly vocalic_matches: PhoneticMatch[];
    readonly consonantic_matches: PhoneticMatch[];
  };
}

export interface SemanticDomainEntry {
  readonly word: string;
  readonly meaning: string;
}

export interface SemanticAnalysisASP {
  readonly recognized_words: SemanticConceptASP[];
  readonly unrecognized_words: string[];
  readonly semantic_domains: Record<string, SemanticDomainEntry[]>;
  readonly domains_detected: string[];
}

export interface PhilosophicalSynthesisASP {
  readonly domains_detected: string[];
  readonly propositions: string[];
  readonly synthesis: string;
}

export interface ArticulatedSemanticPhilosophicalResult {
  readonly module: string;
  readonly version: string;
  readonly validation: AspStructureValidation;
  readonly total_words: number;
  readonly articulated_analysis: ArticulatedWordAnalysis[];
  readonly semantic_analysis: SemanticAnalysisASP;
  readonly philosophical_synthesis: PhilosophicalSynthesisASP;
  readonly status: 'PROCESSED';
}

export interface ArticulatedSemanticPhilosophicalInventory {
  readonly module: string;
  readonly version: string;
  readonly limits: {
    readonly max_vowels: number;
    readonly max_consonants: number;
  };
  readonly vocalic_groups: Record<string, AspGroupDefinition>;
  readonly consonantic_groups: Record<string, AspGroupDefinition>;
  readonly validation: AspStructureValidation;
  readonly lexicon_size: number;
  readonly domains: string[];
}

export const ASP_VOCALIC_GROUPS_V11: Record<string, AspGroupDefinition> = {
  V1: { name: 'VOCAL_A', elements: ['a', 'á'] },
  V2: { name: 'VOCAL_E', elements: ['e', 'é'] },
  V3: { name: 'VOCAL_I', elements: ['i', 'í'] },
  V4: { name: 'VOCAL_O', elements: ['o', 'ó'] },
  V5: { name: 'VOCAL_U', elements: ['u', 'ú', 'ü'] },
  V6: {
    name: 'DIPTONGOS',
    elements: ['ai', 'ei', 'oi', 'au', 'eu', 'ia', 'ie', 'io', 'ua', 'ue', 'uo'],
  },
  V7: {
    name: 'HIATOS',
    elements: ['aí', 'aú', 'ía', 'íe', 'ío', 'úa', 'úe', 'úo'],
  },
};

export const ASP_CONSONANTIC_GROUPS_V11: Record<string, AspGroupDefinition> = {
  C1: { name: 'OCLUSIVAS', elements: ['p', 'b', 't', 'd', 'k', 'g'] },
  C2: { name: 'FRICATIVAS', elements: ['f', 's', 'z', 'j'] },
  C3: { name: 'AFRICADAS', elements: ['ch'] },
  C4: { name: 'NASALES', elements: ['m', 'n', 'ñ'] },
  C5: { name: 'LIQUIDAS', elements: ['l', 'll', 'r', 'rr'] },
};

export const DEFAULT_ASP_SAMPLE_TEXT =
  'vida tiempo luz mente amor armonia etica universo';

export const ASP_LEXICON: Record<string, SemanticConceptASP> = {
  VIDA: {
    word: 'VIDA',
    domain: 'existence',
    meaning: 'Existencia y desarrollo continuo de un ser',
  },
  SER: {
    word: 'SER',
    domain: 'existence',
    meaning: 'Identidad fundamental y presencia',
  },
  TIEMPO: {
    word: 'TIEMPO',
    domain: 'time',
    meaning: 'Duracion, secuencia y transformacion',
  },
  CAMBIO: {
    word: 'CAMBIO',
    domain: 'time',
    meaning: 'Transicion de un estado a otro',
  },
  LUZ: {
    word: 'LUZ',
    domain: 'energy',
    meaning: 'Iluminacion, radiacion y claridad cognitiva',
  },
  ENERGIA: {
    word: 'ENERGIA',
    domain: 'energy',
    meaning: 'Capacidad de producir transformaciones',
  },
  MENTE: {
    word: 'MENTE',
    domain: 'knowledge',
    meaning: 'Pensamiento, percepcion y procesamiento',
  },
  IDEA: {
    word: 'IDEA',
    domain: 'knowledge',
    meaning: 'Representacion conceptual estructurada',
  },
  VERDAD: {
    word: 'VERDAD',
    domain: 'knowledge',
    meaning: 'Concordancia verificable con los hechos',
  },
  AMOR: {
    word: 'AMOR',
    domain: 'relation',
    meaning: 'Vinculo afectivo, cuidado y reciprocidad',
  },
  PAZ: {
    word: 'PAZ',
    domain: 'relation',
    meaning: 'Estado de armonia y ausencia de conflicto',
  },
  ORDEN: {
    word: 'ORDEN',
    domain: 'structure',
    meaning: 'Organizacion coherente de elementos',
  },
  CAOS: {
    word: 'CAOS',
    domain: 'structure',
    meaning: 'Estado dinamico sin orden aparente',
  },
  EQUILIBRIO: {
    word: 'EQUILIBRIO',
    domain: 'structure',
    meaning: 'Estabilidad entre fuerzas opuestas',
  },
  MATERIA: {
    word: 'MATERIA',
    domain: 'nature',
    meaning: 'Realidad fisica observable',
  },
  UNIVERSO: {
    word: 'UNIVERSO',
    domain: 'nature',
    meaning: 'Totalidad de la realidad fisica',
  },
  FOTONICA: {
    word: 'FOTONICA',
    domain: 'resonance',
    meaning: 'Ciencia de la modulacion coherente de la luz',
  },
  RESONANCIA: {
    word: 'RESONANCIA',
    domain: 'resonance',
    meaning: 'Acoplamiento armonico entre frecuencias',
  },
  ARMONIA: {
    word: 'ARMONIA',
    domain: 'resonance',
    meaning: 'Proporcion equilibrada entre partes',
  },
  ETICA: {
    word: 'ETICA',
    domain: 'ethics',
    meaning: 'Criterio de responsabilidad y limite autonomo',
  },
};

export const ASP_PHILOSOPHICAL_PRINCIPLES: Record<string, string> = {
  existence:
    'La existencia constituye el punto de partida ontologico de toda observacion.',
  time: 'El tiempo introduce duracion, memoria y transformacion irreversible.',
  energy: 'La energia articula la capacidad real de cambio en el sistema.',
  knowledge:
    'El conocimiento permite interpretar la realidad mediante evidencia y estructura.',
  relation:
    'Las relaciones vinculan los elementos aislados en una comunidad coherente.',
  structure:
    'El orden y el equilibrio hacen inteligible la complejidad sin anular el dinamismo.',
  nature:
    'La naturaleza provee el marco fisico compartido donde emerge la experiencia.',
  resonance:
    'La resonancia conecta la articulacion del sonido y la luz con el significado.',
  ethics:
    'La etica orienta la accion responsable y fija limites prudentes a la autonomia.',
};

export class PhotonicArticulatedSemanticPhilosophicalEngineTS {
  public readonly name =
    'Motor Articulado del Sistema Semantico-Filosofico';
  public readonly version = '1.1';
  public readonly max_vowels = 7;
  public readonly max_consonants = 5;
  public readonly vocalic_groups = ASP_VOCALIC_GROUPS_V11;
  public readonly consonantic_groups = ASP_CONSONANTIC_GROUPS_V11;
  public status: 'INITIALIZED' | 'STRUCTURE_VALID' | 'STRUCTURE_ERROR' =
    'INITIALIZED';

  private readonly vowelSet = new Set(['A', 'E', 'I', 'O', 'U']);

  constructor() {
    this.validateStructure();
  }

  public validateStructure(): AspStructureValidation {
    const vocalicCount = Object.keys(this.vocalic_groups).length;
    const consonanticCount = Object.keys(this.consonantic_groups).length;
    const valid =
      vocalicCount === 7 &&
      consonanticCount === 5 &&
      vocalicCount + consonanticCount === 12;

    this.status = valid ? 'STRUCTURE_VALID' : 'STRUCTURE_ERROR';

    if (!valid) {
      throw new Error('Distribucion articulatoria incorrecta');
    }

    return {
      valid: true,
      vocalic_groups: vocalicCount,
      consonantic_groups: consonanticCount,
      total_groups: vocalicCount + consonanticCount,
      status: this.status,
    };
  }

  public normalizeUpper(text: string): string {
    return String(text ?? '')
      .toUpperCase()
      .trim()
      .normalize('NFD')
      .replace(/\p{Mn}/gu, '');
  }

  public articulateWord(word: string): ArticulatedWordAnalysis {
    const rawLower = String(word ?? '').toLowerCase().trim();
    const normUpper = this.normalizeUpper(word);

    const vowelNuclei: string[] = [];
    const consonantClusters: string[] = [];
    let currentConsonant = '';

    for (const ch of normUpper) {
      if (!/[A-ZÑ]/.test(ch)) continue;
      if (this.vowelSet.has(ch)) {
        if (currentConsonant) {
          consonantClusters.push(currentConsonant);
          currentConsonant = '';
        }
        vowelNuclei.push(ch);
      } else {
        currentConsonant += ch;
      }
    }

    if (currentConsonant) {
      consonantClusters.push(currentConsonant);
    }

    const vocalicMatches: PhoneticMatch[] = [];
    for (const [groupId, groupData] of Object.entries(this.vocalic_groups)) {
      for (const el of groupData.elements) {
        if (rawLower.includes(el)) {
          vocalicMatches.push({
            group: groupId,
            name: groupData.name,
            element: el,
          });
        }
      }
    }

    const consonanticMatches: PhoneticMatch[] = [];
    for (const [groupId, groupData] of Object.entries(
      this.consonantic_groups
    )) {
      for (const el of groupData.elements) {
        if (rawLower.includes(el)) {
          consonanticMatches.push({
            group: groupId,
            name: groupData.name,
            element: el,
          });
        }
      }
    }

    const within7x5 =
      vowelNuclei.length <= this.max_vowels &&
      consonantClusters.length <= this.max_consonants;

    return {
      word,
      normalized: normUpper,
      vowel_nuclei: vowelNuclei,
      consonant_clusters: consonantClusters,
      vowel_count: vowelNuclei.length,
      consonant_count: consonantClusters.length,
      within_7x5_bounds: within7x5,
      phonetic_7_5: {
        vocalic_matches: vocalicMatches,
        consonantic_matches: consonanticMatches,
      },
    };
  }

  public analyzeSemantics(words: readonly string[]): SemanticAnalysisASP {
    const recognized: SemanticConceptASP[] = [];
    const unrecognized: string[] = [];
    const domains: Record<string, SemanticDomainEntry[]> = {};

    for (const raw of words) {
      const norm = this.normalizeUpper(raw);
      if (!norm) continue;
      if (Object.prototype.hasOwnProperty.call(ASP_LEXICON, norm)) {
        const entry = ASP_LEXICON[norm];
        recognized.push(entry);
        if (!domains[entry.domain]) {
          domains[entry.domain] = [];
        }
        domains[entry.domain].push({
          word: entry.word,
          meaning: entry.meaning,
        });
      } else {
        unrecognized.push(norm);
      }
    }

    return {
      recognized_words: recognized,
      unrecognized_words: unrecognized,
      semantic_domains: domains,
      domains_detected: Object.keys(domains).sort(),
    };
  }

  public synthesizePhilosophy(
    words: readonly string[]
  ): PhilosophicalSynthesisASP {
    const semantics = this.analyzeSemantics(words);
    const domainsDetected = semantics.domains_detected;
    const propositions = domainsDetected
      .map((domain) => ASP_PHILOSOPHICAL_PRINCIPLES[domain])
      .filter((p): p is string => Boolean(p));

    const synthesis =
      propositions.length > 0
        ? propositions.join(' ')
        : 'No se detectaron conceptos semanticos reconocidos para articular una sintesis filosofica.';

    return {
      domains_detected: domainsDetected,
      propositions,
      synthesis,
    };
  }

  private parseInputWords(inputData: string | readonly string[]): string[] {
    if (typeof inputData === 'string') {
      return inputData
        .split(/[\s,;.\n\r!?()[\]{}"']+/)
        .map((w) => w.trim())
        .filter((w) => w.length > 0);
    }
    if (Array.isArray(inputData)) {
      return inputData.map((w) => String(w).trim()).filter((w) => w.length > 0);
    }
    return [];
  }

  public process(
    inputData: string | readonly string[]
  ): ArticulatedSemanticPhilosophicalResult {
    const words = this.parseInputWords(inputData);
    const articulated = words.map((w) => this.articulateWord(w));
    const semantics = this.analyzeSemantics(words);
    const philosophy = this.synthesizePhilosophy(words);

    return {
      module: this.name,
      version: this.version,
      validation: this.validateStructure(),
      total_words: words.length,
      articulated_analysis: articulated,
      semantic_analysis: semantics,
      philosophical_synthesis: philosophy,
      status: 'PROCESSED',
    };
  }

  public getInventory(): ArticulatedSemanticPhilosophicalInventory {
    void VOCALIC_DEFINITIONS_7_5;
    return {
      module: this.name,
      version: this.version,
      limits: {
        max_vowels: this.max_vowels,
        max_consonants: this.max_consonants,
      },
      vocalic_groups: this.vocalic_groups,
      consonantic_groups: this.consonantic_groups,
      validation: this.validateStructure(),
      lexicon_size: Object.keys(ASP_LEXICON).length,
      domains: Object.keys(ASP_PHILOSOPHICAL_PRINCIPLES).sort(),
    };
  }

  public execute(payload: {
    operation?: string;
    word?: string;
    text?: string;
    words?: string[] | string;
  } = {}): unknown {
    const op = payload.operation ?? 'validate';
    if (op === 'validate') return this.validateStructure();
    if (op === 'inventory') return this.getInventory();
    if (op === 'status') {
      return {
        module: this.name,
        version: this.version,
        status: this.status,
      };
    }
    if (op === 'articulate') return this.articulateWord(String(payload.word ?? ''));
    if (op === 'semantics') {
      const target = payload.words ?? payload.text ?? '';
      return this.analyzeSemantics(this.parseInputWords(target));
    }
    if (op === 'synthesize') {
      const target = payload.words ?? payload.text ?? '';
      return this.synthesizePhilosophy(this.parseInputWords(target));
    }
    if (op === 'process') {
      return this.process(payload.words ?? payload.text ?? '');
    }
    throw new Error(`Operacion no reconocida: ${op}`);
  }
}

export const globalArticulatedSemanticPhilosophical =
  new PhotonicArticulatedSemanticPhilosophicalEngineTS();
