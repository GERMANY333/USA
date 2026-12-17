/**
 * PHOTONIC 40x40
 * MOTOR ARTICULATORIO 7x5 + MOTOR SEMANTICO-FILOSOFICO
 * TypeScript implementation matching photonic_articulacion_7x5.py
 */

import { motorCentralPhotonic } from './photonicEngine';

export interface LexicoEntrada {
  categoria: string;
  significado: string;
}

export interface ArticulacionSeparacion {
  palabra: string;
  grupos_consonanticos: string[];
  grupos_vocalicos: string[];
  numero_consonantes: number;
  numero_vocales: number;
}

export interface ArticulacionValidacion extends ArticulacionSeparacion {
  estructura_7x5: boolean;
  limite_consonantes: number;
  limite_vocales: number;
}

export interface ReconocimientoPalabraResult extends ArticulacionValidacion {
  reconocida: boolean;
  significado: string | null;
  categoria: string | null;
}

export interface ElementoSemantico {
  palabra: string;
  significado: string;
}

export interface SintesisFilosoficaResult {
  palabras_analizadas: string[];
  grupos_semanticos: Record<string, ElementoSemantico[]>;
  conceptos_detectados: string[];
  sintesis: string;
}

export interface ProcesamientoArticulacion75Result {
  estructura: 'PHOTONIC 7x5';
  vocales_maximas: number;
  consonantes_maximas: number;
  palabras_reconocidas: string[];
  palabras_no_reconocidas: string[];
  detalles_palabras: ReconocimientoPalabraResult[];
  analisis: SintesisFilosoficaResult;
}

export const PALABRAS_DE_PRUEBA_75: readonly string[] = [
  'VIDA',
  'TIEMPO',
  'LUZ',
  'MENTE',
  'AMOR',
  'ENERGIA',
  'UNIVERSO',
  'ORDEN',
  'CAMBIO',
  'VERDAD',
  'EQUILIBRIO',
  'PAZ',
];

export class PhotonicArticulacion75Engine {
  public readonly n_vocales = 7;
  public readonly n_consonantes = 5;

  public readonly consonantes: readonly string[] = [
    'B', 'C', 'D', 'F', 'G', 'M', 'N',
    'P', 'R', 'S', 'T', 'V', 'L', 'H',
    'J', 'K', 'Q', 'X', 'Z', 'Y',
  ];

  public readonly vocales: readonly string[] = ['A', 'E', 'I', 'O', 'U'];

  public readonly lexico: Record<string, LexicoEntrada> = {
    VIDA: {
      categoria: 'existencia',
      significado: 'Existencia y desarrollo de un ser',
    },
    SER: {
      categoria: 'existencia',
      significado: 'Identidad y existencia',
    },
    TIEMPO: {
      categoria: 'tiempo',
      significado: 'Duracion y transformacion',
    },
    LUZ: {
      categoria: 'energia',
      significado: 'Iluminacion y conocimiento',
    },
    ENERGIA: {
      categoria: 'energia',
      significado: 'Capacidad de producir transformaciones',
    },
    MENTE: {
      categoria: 'conocimiento',
      significado: 'Pensamiento y procesamiento',
    },
    IDEA: {
      categoria: 'conocimiento',
      significado: 'Representacion mental o concepto',
    },
    AMOR: {
      categoria: 'relacion',
      significado: 'Vinculo afectivo y cuidado',
    },
    ORDEN: {
      categoria: 'estructura',
      significado: 'Organizacion de elementos',
    },
    CAOS: {
      categoria: 'estructura',
      significado: 'Estado sin orden aparente',
    },
    MATERIA: {
      categoria: 'naturaleza',
      significado: 'Realidad fisica',
    },
    UNIVERSO: {
      categoria: 'naturaleza',
      significado: 'Conjunto de la realidad fisica',
    },
    CAMBIO: {
      categoria: 'tiempo',
      significado: 'Transformacion de un estado',
    },
    VERDAD: {
      categoria: 'conocimiento',
      significado: 'Concordancia con los hechos',
    },
    PAZ: {
      categoria: 'relacion',
      significado: 'Estado de armonia',
    },
    EQUILIBRIO: {
      categoria: 'estructura',
      significado: 'Estabilidad entre fuerzas',
    },
  };

  private readonly vocalSet = new Set(this.vocales);
  private readonly emitToCentralBus: boolean;

  constructor(emitToCentralBus = false) {
    this.emitToCentralBus = emitToCentralBus;
  }

  public normalizar(texto: string): string {
    return texto
      .toUpperCase()
      .trim()
      .normalize('NFD')
      .replace(/\p{Mn}/gu, '');
  }

  public separar_grupos(palabra: string): ArticulacionSeparacion {
    const norm = this.normalizar(palabra);
    const consonantes: string[] = [];
    const vocales: string[] = [];
    let grupoActual = '';

    for (const letra of norm) {
      if (this.vocalSet.has(letra)) {
        if (grupoActual) {
          consonantes.push(grupoActual);
          grupoActual = '';
        }
        vocales.push(letra);
      } else {
        grupoActual += letra;
      }
    }

    if (grupoActual) {
      consonantes.push(grupoActual);
    }

    return {
      palabra: norm,
      grupos_consonanticos: consonantes,
      grupos_vocalicos: vocales,
      numero_consonantes: consonantes.length,
      numero_vocales: vocales.length,
    };
  }

  public validar_estructura(palabra: string): ArticulacionValidacion {
    const estructura = this.separar_grupos(palabra);
    return {
      ...estructura,
      estructura_7x5:
        estructura.numero_vocales <= 7 && estructura.numero_consonantes <= 5,
      limite_vocales: 7,
      limite_consonantes: 5,
    };
  }

  public reconocer_palabra(palabra: string): ReconocimientoPalabraResult {
    const norm = this.normalizar(palabra);
    const validacion = this.validar_estructura(norm);
    const entrada = Object.prototype.hasOwnProperty.call(this.lexico, norm)
      ? this.lexico[norm]
      : undefined;

    return {
      ...validacion,
      reconocida: Boolean(entrada),
      significado: entrada ? entrada.significado : null,
      categoria: entrada ? entrada.categoria : null,
    };
  }

  public agrupar_significados(
    palabras: string[]
  ): Record<string, ElementoSemantico[]> {
    const grupos: Record<string, ElementoSemantico[]> = {};

    for (const raw of palabras) {
      const palabra = this.normalizar(raw);
      if (Object.prototype.hasOwnProperty.call(this.lexico, palabra)) {
        const entrada = this.lexico[palabra];
        if (!grupos[entrada.categoria]) {
          grupos[entrada.categoria] = [];
        }
        grupos[entrada.categoria].push({
          palabra,
          significado: entrada.significado,
        });
      }
    }

    return grupos;
  }

  public sintetizar_filosofia(palabras: string[]): SintesisFilosoficaResult {
    const grupos = this.agrupar_significados(palabras);
    const conceptos = new Set(Object.keys(grupos));
    const frases: string[] = [];

    if (conceptos.has('existencia')) {
      frases.push('La existencia constituye el punto de partida.');
    }
    if (conceptos.has('tiempo')) {
      frases.push('El tiempo introduce duracion y transformacion.');
    }
    if (conceptos.has('conocimiento')) {
      frases.push('El conocimiento permite interpretar la realidad.');
    }
    if (conceptos.has('energia')) {
      frases.push('La energia representa la capacidad de cambio.');
    }
    if (conceptos.has('relacion')) {
      frases.push('Las relaciones conectan los elementos del sistema.');
    }
    if (conceptos.has('estructura')) {
      frases.push('El orden y el equilibrio permiten organizar la complejidad.');
    }
    if (conceptos.has('naturaleza')) {
      frases.push('La naturaleza proporciona el marco de la existencia.');
    }

    if (frases.length === 0) {
      frases.push(
        'No se han encontrado suficientes conceptos reconocidos para construir una sintesis.'
      );
    }

    return {
      palabras_analizadas: [...palabras],
      grupos_semanticos: grupos,
      conceptos_detectados: Array.from(conceptos).sort(),
      sintesis: frases.join(' '),
    };
  }

  public procesar(palabras: string[]): ProcesamientoArticulacion75Result {
    const reconocidas: string[] = [];
    const desconocidas: string[] = [];
    const detalles: ReconocimientoPalabraResult[] = [];

    for (const palabra of palabras) {
      const resultado = this.reconocer_palabra(palabra);
      detalles.push(resultado);
      if (resultado.reconocida) {
        reconocidas.push(resultado.palabra);
      } else {
        desconocidas.push(resultado.palabra);
      }
    }

    const filosofia = this.sintetizar_filosofia(reconocidas);

    const salida: ProcesamientoArticulacion75Result = {
      estructura: 'PHOTONIC 7x5',
      vocales_maximas: 7,
      consonantes_maximas: 5,
      palabras_reconocidas: reconocidas,
      palabras_no_reconocidas: desconocidas,
      detalles_palabras: detalles,
      analisis: filosofia,
    };

    if (this.emitToCentralBus) {
      motorCentralPhotonic.receive_event('PHOTONIC_ARTICULACION_75', {
        total_palabras: palabras.length,
        reconocidas: reconocidas.length,
        conceptos: filosofia.conceptos_detectados,
      });
    }

    return salida;
  }
}

export const globalArticulacion75 = new PhotonicArticulacion75Engine(true);
motorCentralPhotonic.registrar_modulo('articulacion_7x5', globalArticulacion75);
