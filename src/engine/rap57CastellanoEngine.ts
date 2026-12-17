/**
 * PHOTONIC 40x40 - MODULO 57
 * ARTICULACION, FONEMAS APROXIMADOS Y RIMAS EN CASTELLANO
 * Maximo: 7 grupos consonanticos y 5 grupos vocalicos
 * TypeScript implementation matching photonic_rap57_castellano.py
 */

import { motorCentralPhotonic } from './photonicEngine';

export const MAX_CONSONANTES_CASTELLANO = 7;
export const MAX_VOCALES_CASTELLANO = 5;

const VOCALES_CASTELLANO = 'aeiouü';
const CONSONANTES_CASTELLANO = 'bcdfghjklmnñpqrstvwxyz';

export interface ArticulacionCastellanoResult {
  palabra: string;
  consonantes: string[];
  vocales: string[];
  total_consonantes: number;
  total_vocales: number;
  valida: boolean;
}

export interface RimaCastellanoResult {
  palabra: string;
  rima: number;
  contexto: number;
  total: number;
  articulacion: ArticulacionCastellanoResult;
}

export const BIBLIOTECA_CASTELLANO_INICIAL: string[] = [
  'universo', 'verso', 'diverso', 'converso',
  'energía', 'alegría', 'armonía', 'melodía',
  'frecuencia', 'ciencia', 'conciencia', 'paciencia',
  'resonancia', 'distancia', 'esperanza',
  'conocimiento', 'movimiento', 'pensamiento',
  'sentimiento', 'fundamento', 'elemento',
  'transformación', 'evolución', 'revolución',
  'luz', 'cruz', 'azul', 'virtud',
  'vida', 'herida', 'medida', 'salida',
  'materia', 'misterio', 'criterio',
  'atómico', 'sistemático', 'magnético',
  'fotónico', 'electrónico', 'armónico',
  'infinito', 'bonito', 'rito', 'mito',
  'caminando', 'imaginando', 'creando',
  'despertando', 'observando', 'pensando',
];

export function quitar_acentos_castellano(texto: string): string {
  return texto.normalize('NFD').replace(/\p{Mn}/gu, '');
}

export function normalizar_castellano(texto: string): string {
  return quitar_acentos_castellano(texto.toLowerCase().trim());
}

export function limpiar_palabra_castellano(palabra: string): string {
  return palabra.toLowerCase().replace(/[^a-záéíóúüñ]/g, '');
}

export function analizar_articulacion_castellano(
  palabra: string
): ArticulacionCastellanoResult | null {
  const original = limpiar_palabra_castellano(palabra);
  if (!original) return null;

  const gruposConsonantes: string[] = [];
  const gruposVocales: string[] = [];
  const palabraBase = normalizar_castellano(original);

  let i = 0;
  while (i < palabraBase.length) {
    const letra = palabraBase[i];

    if (VOCALES_CASTELLANO.includes(letra)) {
      let grupo = letra;
      i += 1;
      while (
        i < palabraBase.length &&
        VOCALES_CASTELLANO.includes(palabraBase[i])
      ) {
        grupo += palabraBase[i];
        i += 1;
      }
      gruposVocales.push(grupo);
    } else {
      let grupo = letra;
      i += 1;
      while (
        i < palabraBase.length &&
        CONSONANTES_CASTELLANO.includes(palabraBase[i])
      ) {
        grupo += palabraBase[i];
        i += 1;
      }
      gruposConsonantes.push(grupo);
    }
  }

  const valida =
    gruposConsonantes.length <= MAX_CONSONANTES_CASTELLANO &&
    gruposVocales.length <= MAX_VOCALES_CASTELLANO;

  return {
    palabra: original,
    consonantes: gruposConsonantes,
    vocales: gruposVocales,
    total_consonantes: gruposConsonantes.length,
    total_vocales: gruposVocales.length,
    valida,
  };
}

export function terminacion_rima_castellano(palabra: string): string {
  const cleaned = normalizar_castellano(limpiar_palabra_castellano(palabra));
  if (!cleaned) return '';

  let ultimaVocal = -1;
  for (let i = 0; i < cleaned.length; i++) {
    if (VOCALES_CASTELLANO.includes(cleaned[i])) {
      ultimaVocal = i;
    }
  }

  if (ultimaVocal === -1) return cleaned;
  return cleaned.slice(ultimaVocal);
}

export function comparar_rima_castellano(
  palabra1: string,
  palabra2: string
): number {
  const r1 = terminacion_rima_castellano(palabra1);
  const r2 = terminacion_rima_castellano(palabra2);

  if (r1 === r2) return 100;
  if (r1.endsWith(r2) || r2.endsWith(r1)) return 75;

  const vocales1 = Array.from(r1)
    .filter((c) => VOCALES_CASTELLANO.includes(c))
    .join('');
  const vocales2 = Array.from(r2)
    .filter((c) => VOCALES_CASTELLANO.includes(c))
    .join('');

  if (vocales1 === vocales2 && vocales1) return 65;
  if (vocales1 && vocales2 && vocales1[vocales1.length - 1] === vocales2[vocales2.length - 1]) {
    return 40;
  }

  return 0;
}

export function puntuacion_contexto_castellano(
  palabra: string,
  contexto: string
): number {
  const palabraBase = normalizar_castellano(palabra);
  const contextoBase = normalizar_castellano(contexto);
  if (!contextoBase) return 0;

  const palabras = contextoBase.split(/\s+/).filter(Boolean);
  if (palabras.includes(palabraBase)) return 30;

  let coincidencias = 0;
  for (const p of palabras) {
    if (p && (palabraBase.includes(p) || p.includes(palabraBase))) {
      coincidencias += 1;
    }
  }

  return Math.min(coincidencias * 10, 30);
}

export function buscar_rimas_castellano(
  palabra: string,
  biblioteca: string[],
  contexto = ''
): RimaCastellanoResult[] {
  const resultados: RimaCastellanoResult[] = [];
  const articulacionObjetivo = analizar_articulacion_castellano(palabra);

  if (!articulacionObjetivo || !articulacionObjetivo.valida) {
    return resultados;
  }

  const objetivoNorm = normalizar_castellano(palabra);

  for (const candidata of biblioteca) {
    if (normalizar_castellano(candidata) === objetivoNorm) continue;

    const articulacion = analizar_articulacion_castellano(candidata);
    if (!articulacion || !articulacion.valida) continue;

    const sonido = comparar_rima_castellano(palabra, candidata);
    if (sonido === 0) continue;

    const contextoScore = puntuacion_contexto_castellano(candidata, contexto);
    const total = sonido + contextoScore;

    resultados.push({
      palabra: candidata,
      rima: sonido,
      contexto: contextoScore,
      total,
      articulacion,
    });
  }

  resultados.sort((a, b) => b.total - a.total);
  return resultados;
}

export class Rap57CastellanoEngine {
  private biblioteca: string[];
  private readonly emitToCentralBus: boolean;

  constructor(emitToCentralBus = false) {
    this.emitToCentralBus = emitToCentralBus;
    this.biblioteca = [...BIBLIOTECA_CASTELLANO_INICIAL];
  }

  public getBiblioteca(): string[] {
    return [...this.biblioteca];
  }

  public resetBiblioteca(): void {
    this.biblioteca = [...BIBLIOTECA_CASTELLANO_INICIAL];
  }

  public addWord(
    palabra: string
  ): { status: 'added' | 'exists' | 'invalid_limits' | 'empty'; word: string } {
    const trimmed = palabra.trim();
    if (!trimmed) return { status: 'empty', word: '' };

    const datos = analizar_articulacion_castellano(trimmed);
    if (!datos) return { status: 'empty', word: '' };
    if (!datos.valida) return { status: 'invalid_limits', word: trimmed };

    const exists = this.biblioteca.some(
      (p) => p.toLowerCase() === trimmed.toLowerCase()
    );
    if (exists) {
      return { status: 'exists', word: trimmed };
    }

    this.biblioteca.push(trimmed);

    if (this.emitToCentralBus) {
      motorCentralPhotonic.receive_event('RAP_57_CASTELLANO', {
        type: 'ADD_WORD',
        word: trimmed,
        totalBiblioteca: this.biblioteca.length,
      });
    }

    return { status: 'added', word: trimmed };
  }

  public search(
    palabra: string,
    contexto = '',
    bpm = 90
  ): {
    articulacion: ArticulacionCastellanoResult | null;
    terminacion: string;
    resultados: RimaCastellanoResult[];
    bpm: number;
  } {
    const articulacion = analizar_articulacion_castellano(palabra);
    const terminacion = terminacion_rima_castellano(palabra);
    const resultados = buscar_rimas_castellano(
      palabra,
      this.biblioteca,
      contexto
    );

    if (this.emitToCentralBus && articulacion) {
      motorCentralPhotonic.receive_event('RAP_57_CASTELLANO', {
        type: 'SEARCH',
        word: articulacion.palabra,
        bpm,
        matches: resultados.length,
        topWord: resultados[0]?.palabra ?? null,
      });
    }

    return {
      articulacion,
      terminacion,
      resultados,
      bpm: Number.isFinite(bpm) && bpm > 0 ? bpm : 90,
    };
  }
}

export const globalRap57Castellano = new Rap57CastellanoEngine(true);
motorCentralPhotonic.registrar_modulo(
  'rap_57_castellano',
  globalRap57Castellano
);
