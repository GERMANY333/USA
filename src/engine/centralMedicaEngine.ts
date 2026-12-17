/**
 * PHOTONIC 40x40
 * INTEGRACIÓN DE LOS CINCO MÓDULOS DE MEDICINA
 * CENTRAL MÉDICA PHOTONIC 40x40
 */

import {
  MedicinaPredictivaPersonalizada,
  globalMedicinaPredictiva,
} from './medicinaPredictivaEngine';
import {
  MedicinaRegenerativa,
  globalMedicinaRegenerativa,
} from './medicinaRegenerativaEngine';
import {
  EnvejecimientoSaludable,
  globalEnvejecimientoSaludable,
} from './envejecimientoSaludableEngine';
import {
  InteligenciaArtificialCientifica,
  globalIaCientifica,
} from './iaCientificaEngine';
import {
  FotonicaBiomedica,
  globalFotonicaBiomedica,
} from './fotonicaBiomedicaEngine';

export const MODULO_CENTRAL_KEYS = [
  'medicina_predictiva',
  'medicina_regenerativa',
  'envejecimiento_saludable',
  'inteligencia_artificial_cientifica',
  'fotonica_biomedica',
] as const;

export type ModuloCentralKey = (typeof MODULO_CENTRAL_KEYS)[number];

export interface RegistroUnificadoCentral {
  id: string;
  fecha: string;
  area: string;
  tema: string;
  descripcion: string;
  categoria: string;
  fuente: string;
  nivel_evidencia: string;
}

export interface ModuloCentralAdapter {
  key: ModuloCentralKey;
  numero: number;
  tituloCorto: string;
  nombre: string;
  version: string;
  areas: readonly string[];
  categorias: readonly string[];
  consultarConocimientos: (area?: string | null) => RegistroUnificadoCentral[];
  getResumenPorArea: () => Record<string, number>;
  formatMostrarResumen: () => string;
  formatMostrarTodo: () => string;
}

export interface BusquedaModuloResultado {
  modulo: ModuloCentralKey;
  tituloCorto: string;
  resultados: RegistroUnificadoCentral[];
}

export class CentralMedicaPhotonic40x40 {
  public readonly modulos: Record<ModuloCentralKey, ModuloCentralAdapter>;
  public readonly logInicializacion: string[];

  constructor(instances?: {
    medicina_predictiva?: MedicinaPredictivaPersonalizada;
    medicina_regenerativa?: MedicinaRegenerativa;
    envejecimiento_saludable?: EnvejecimientoSaludable;
    inteligencia_artificial_cientifica?: InteligenciaArtificialCientifica;
    fotonica_biomedica?: FotonicaBiomedica;
  }) {
    const m1 = instances?.medicina_predictiva ?? globalMedicinaPredictiva;
    const m2 = instances?.medicina_regenerativa ?? globalMedicinaRegenerativa;
    const m3 = instances?.envejecimiento_saludable ?? globalEnvejecimientoSaludable;
    const m4 = instances?.inteligencia_artificial_cientifica ?? globalIaCientifica;
    const m5 = instances?.fotonica_biomedica ?? globalFotonicaBiomedica;

    this.modulos = {
      medicina_predictiva: {
        key: 'medicina_predictiva',
        numero: 1,
        tituloCorto: 'Módulo 1: Medicina Predictiva y Personalizada',
        nombre: m1.nombre,
        version: m1.version,
        areas: m1.areas,
        categorias: m1.categorias,
        consultarConocimientos: (a) => m1.consultarConocimientos(a),
        getResumenPorArea: () => m1.getResumenPorArea(),
        formatMostrarResumen: () => m1.formatMostrarResumen(),
        formatMostrarTodo: () => m1.formatMostrarTodo(),
      },
      medicina_regenerativa: {
        key: 'medicina_regenerativa',
        numero: 2,
        tituloCorto: 'Módulo 2: Regeneración de Tejidos y Órganos',
        nombre: m2.nombre,
        version: m2.version,
        areas: m2.areas,
        categorias: m2.categorias,
        consultarConocimientos: (a) => m2.consultarConocimientos(a),
        getResumenPorArea: () => m2.getResumenPorArea(),
        formatMostrarResumen: () => m2.formatMostrarResumen(),
        formatMostrarTodo: () => m2.formatMostrarTodo(),
      },
      envejecimiento_saludable: {
        key: 'envejecimiento_saludable',
        numero: 3,
        tituloCorto: 'Módulo 3: Envejecimiento Saludable',
        nombre: m3.nombre,
        version: m3.version,
        areas: m3.areas,
        categorias: m3.categorias,
        consultarConocimientos: (a) => m3.consultarConocimientos(a),
        getResumenPorArea: () => m3.getResumenPorArea(),
        formatMostrarResumen: () => m3.formatMostrarResumen(),
        formatMostrarTodo: () => m3.formatMostrarTodo(),
      },
      inteligencia_artificial_cientifica: {
        key: 'inteligencia_artificial_cientifica',
        numero: 4,
        tituloCorto: 'Módulo 4: Inteligencia Artificial Científica',
        nombre: m4.nombre,
        version: m4.version,
        areas: m4.areas,
        categorias: m4.categorias,
        consultarConocimientos: (a) => m4.consultarConocimientos(a),
        getResumenPorArea: () => m4.getResumenPorArea(),
        formatMostrarResumen: () => m4.formatMostrarResumen(),
        formatMostrarTodo: () => m4.formatMostrarTodo(),
      },
      fotonica_biomedica: {
        key: 'fotonica_biomedica',
        numero: 5,
        tituloCorto: 'Módulo 5: Fotónica Biomédica',
        nombre: m5.nombre,
        version: m5.version,
        areas: m5.areas,
        categorias: m5.categorias,
        consultarConocimientos: (a) => m5.consultarConocimientos(a),
        getResumenPorArea: () => m5.getResumenPorArea(),
        formatMostrarResumen: () => m5.formatMostrarResumen(),
        formatMostrarTodo: () => m5.formatMostrarTodo(),
      },
    };

    this.logInicializacion = [
      'Central medica Photonic 40x40 inicializada.',
      'Cinco modulos registrados correctamente.',
    ];
  }

  public listarModulos(): Array<{
    key: ModuloCentralKey;
    numero: number;
    tituloCorto: string;
    nombre: string;
    version: string;
    totalRegistros: number;
    totalAreas: number;
    areas: readonly string[];
    resumenPorArea: Record<string, number>;
  }> {
    return MODULO_CENTRAL_KEYS.map((key) => {
      const mod = this.modulos[key];
      const registros = mod.consultarConocimientos();
      return {
        key,
        numero: mod.numero,
        tituloCorto: mod.tituloCorto,
        nombre: mod.nombre,
        version: mod.version,
        totalRegistros: registros.length,
        totalAreas: mod.areas.length,
        areas: mod.areas,
        resumenPorArea: mod.getResumenPorArea(),
      };
    });
  }

  public consultarModulo(nombre: ModuloCentralKey): {
    modulo: ModuloCentralAdapter;
    registros: RegistroUnificadoCentral[];
    resumenPorArea: Record<string, number>;
    textoMostrarTodo: string;
  } | null {
    const modulo = this.modulos[nombre];
    if (!modulo) {
      return null;
    }
    return {
      modulo,
      registros: modulo.consultarConocimientos(),
      resumenPorArea: modulo.getResumenPorArea(),
      textoMostrarTodo: modulo.formatMostrarTodo(),
    };
  }

  public buscarConocimiento(texto: string): BusquedaModuloResultado[] {
    const termino = texto.trim().toLowerCase();
    if (!termino) {
      return [];
    }

    const resultados: BusquedaModuloResultado[] = [];

    for (const key of MODULO_CENTRAL_KEYS) {
      const modulo = this.modulos[key];
      let coincidencias: RegistroUnificadoCentral[] = [];

      if (modulo.areas.includes(termino)) {
        coincidencias = modulo.consultarConocimientos(termino);
      } else {
        const todos = modulo.consultarConocimientos();
        coincidencias = todos.filter(
          (reg) =>
            reg.area.toLowerCase().includes(termino) ||
            reg.tema.toLowerCase().includes(termino) ||
            reg.descripcion.toLowerCase().includes(termino) ||
            reg.categoria.toLowerCase().includes(termino) ||
            reg.fuente.toLowerCase().includes(termino) ||
            reg.nivel_evidencia.toLowerCase().includes(termino)
        );
      }

      if (coincidencias.length > 0) {
        resultados.push({
          modulo: key,
          tituloCorto: modulo.tituloCorto,
          resultados: coincidencias,
        });
      }
    }

    return resultados;
  }

  public getTotalesGenerales(): {
    totalModulos: number;
    totalRegistros: number;
    totalAreas: number;
  } {
    const lista = this.listarModulos();
    return {
      totalModulos: lista.length,
      totalRegistros: lista.reduce((acc, m) => acc + m.totalRegistros, 0),
      totalAreas: lista.reduce((acc, m) => acc + m.totalAreas, 0),
    };
  }

  public formatListarModulos(): string {
    const lines = ['', '--- MODULOS ACTIVOS ---'];
    for (const key of MODULO_CENTRAL_KEYS) {
      lines.push(`- ${key}`);
    }
    return lines.join('\n');
  }

  public formatConsultarTodos(): string {
    const lines: string[] = [
      ...this.logInicializacion,
      this.formatListarModulos(),
      '',
      '================================',
      'CONSULTA GENERAL PHOTONIC 40x40',
      '================================',
    ];

    for (const key of MODULO_CENTRAL_KEYS) {
      const modulo = this.modulos[key];
      lines.push('');
      lines.push(`MODULO: ${key}`);
      lines.push(modulo.formatMostrarResumen());
    }

    return lines.join('\n');
  }

  public toJsonExport(): string {
    const modulosResumen = this.listarModulos();
    const basesPorModulo = Object.fromEntries(
      MODULO_CENTRAL_KEYS.map((key) => [
        key,
        this.modulos[key].consultarConocimientos(),
      ])
    );

    return JSON.stringify(
      {
        sistema: 'Central medica Photonic 40x40',
        fecha_exportacion: new Date().toISOString(),
        totales: this.getTotalesGenerales(),
        modulos_activos: modulosResumen,
        bases_conocimiento: basesPorModulo,
      },
      null,
      2
    );
  }
}

export const globalCentralMedica = new CentralMedicaPhotonic40x40();
