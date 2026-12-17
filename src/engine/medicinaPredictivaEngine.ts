/**
 * PHOTONIC 40x40
 * MÓDULO 1: MEDICINA PREDICTIVA Y PERSONALIZADA
 * VERSIÓN 1.0
 */

export const AREAS_MEDICINA_PREDICTIVA = [
  'genetica_medica',
  'biomarcadores',
  'medicina_preventiva',
  'prediccion_de_riesgos',
  'medicina_personalizada',
  'biologia_computacional',
  'farmacogenomica',
] as const;

export type AreaMedicinaPredictiva = (typeof AREAS_MEDICINA_PREDICTIVA)[number];

export const CATEGORIAS_CIENTIFICAS_MEDICINA = [
  'conocimiento_demostrado',
  'investigacion',
  'hipotesis',
  'resultado_experimental',
  'resultado_clinico',
] as const;

export type CategoriaCientificaMedicina = (typeof CATEGORIAS_CIENTIFICAS_MEDICINA)[number];

export const AREA_LABELS_MEDICINA: Record<AreaMedicinaPredictiva, string> = {
  genetica_medica: 'Genética Médica',
  biomarcadores: 'Biomarcadores',
  medicina_preventiva: 'Medicina Preventiva',
  prediccion_de_riesgos: 'Predicción de Riesgos',
  medicina_personalizada: 'Medicina Personalizada',
  biologia_computacional: 'Biología Computacional',
  farmacogenomica: 'Farmacogenómica',
};

export const CATEGORIA_LABELS_MEDICINA: Record<CategoriaCientificaMedicina, string> = {
  conocimiento_demostrado: 'Conocimiento Demostrado',
  investigacion: 'Investigación',
  hipotesis: 'Hipótesis',
  resultado_experimental: 'Resultado Experimental',
  resultado_clinico: 'Resultado Clínico',
};

export interface RegistroConocimientoMedico {
  id: string;
  fecha: string;
  area: AreaMedicinaPredictiva;
  tema: string;
  descripcion: string;
  categoria: CategoriaCientificaMedicina;
  fuente: string;
  nivel_evidencia: string;
}

function generateUuidV4(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function formatIsoSeconds(date: Date = new Date()): string {
  return date.toISOString().slice(0, 19);
}

export class MedicinaPredictivaPersonalizada {
  public readonly nombre = 'Medicina predictiva y personalizada';
  public readonly version = '1.0';
  public readonly areas: readonly AreaMedicinaPredictiva[] = AREAS_MEDICINA_PREDICTIVA;
  public readonly categorias: readonly CategoriaCientificaMedicina[] = CATEGORIAS_CIENTIFICAS_MEDICINA;
  public baseConocimiento: RegistroConocimientoMedico[] = [];

  constructor(seedInitial: boolean = true) {
    if (seedInitial) {
      this.cargarConocimientosIniciales();
    }
  }

  public cargarConocimientosIniciales(): void {
    this.baseConocimiento = [];

    this.agregarConocimiento({
      area: 'genetica_medica',
      tema: 'Genetica personalizada',
      descripcion:
        'Estudio de las variaciones geneticas individuales y su relacion con la salud y la enfermedad.',
      categoria: 'conocimiento_demostrado',
      fuente: 'Genetica medica',
      nivel_evidencia: 'Aplicaciones clinicas establecidas en casos concretos',
    });

    this.agregarConocimiento({
      area: 'biomarcadores',
      tema: 'Biomarcadores biologicos',
      descripcion:
        'Indicadores biologicos que permiten estudiar procesos fisiologicos y detectar posibles alteraciones.',
      categoria: 'conocimiento_demostrado',
      fuente: 'Investigacion biomedica',
      nivel_evidencia: 'Variable segun el biomarcador y su validacion',
    });

    this.agregarConocimiento({
      area: 'medicina_preventiva',
      tema: 'Prevencion personalizada',
      descripcion:
        'Investigacion de estrategias preventivas adaptadas a las caracteristicas individuales.',
      categoria: 'investigacion',
      fuente: 'Medicina preventiva',
      nivel_evidencia: 'Depende de la intervencion estudiada',
    });

    this.agregarConocimiento({
      area: 'prediccion_de_riesgos',
      tema: 'Prediccion de riesgos de salud',
      descripcion:
        'Analisis de datos biologicos y clinicos para estimar probabilidades de determinados riesgos.',
      categoria: 'investigacion',
      fuente: 'Epidemiologia y bioestadistica',
      nivel_evidencia: 'Requiere validacion en poblaciones independientes',
    });

    this.agregarConocimiento({
      area: 'biologia_computacional',
      tema: 'Biologia computacional',
      descripcion:
        'Uso de modelos matematicos y computacionales para estudiar sistemas biologicos complejos.',
      categoria: 'investigacion',
      fuente: 'Biologia computacional',
      nivel_evidencia: 'Campo cientifico establecido',
    });

    this.agregarConocimiento({
      area: 'farmacogenomica',
      tema: 'Farmacogenomica',
      descripcion:
        'Estudio de como las variaciones geneticas pueden influir en la respuesta individual a determinados medicamentos.',
      categoria: 'conocimiento_demostrado',
      fuente: 'Farmacogenomica',
      nivel_evidencia: 'Utilidad clinica demostrada para medicamentos concretos',
    });
  }

  public agregarConocimiento(params: {
    area: string;
    tema: string;
    descripcion: string;
    categoria: string;
    fuente?: string;
    nivel_evidencia?: string;
  }): RegistroConocimientoMedico {
    if (!this.areas.includes(params.area as AreaMedicinaPredictiva)) {
      throw new Error('Area de investigacion no reconocida');
    }
    if (!this.categorias.includes(params.categoria as CategoriaCientificaMedicina)) {
      throw new Error('Categoria cientifica no reconocida');
    }
    if (!params.tema.trim() || !params.descripcion.trim()) {
      throw new Error('El tema y la descripcion son obligatorios');
    }

    const registro: RegistroConocimientoMedico = {
      id: generateUuidV4(),
      fecha: formatIsoSeconds(),
      area: params.area as AreaMedicinaPredictiva,
      tema: params.tema.trim(),
      descripcion: params.descripcion.trim(),
      categoria: params.categoria as CategoriaCientificaMedicina,
      fuente: params.fuente?.trim() || 'Pendiente de documentar',
      nivel_evidencia: params.nivel_evidencia?.trim() || 'No evaluado',
    };

    this.baseConocimiento.push(registro);
    return registro;
  }

  public consultarConocimientos(area?: string | null): RegistroConocimientoMedico[] {
    if (!area) {
      return [...this.baseConocimiento];
    }
    if (!this.areas.includes(area as AreaMedicinaPredictiva)) {
      throw new Error('Area desconocida');
    }
    return this.baseConocimiento.filter((r) => r.area === area);
  }

  public getResumenPorArea(): Record<AreaMedicinaPredictiva, number> {
    const counts = {} as Record<AreaMedicinaPredictiva, number>;
    for (const area of this.areas) {
      counts[area] = this.consultarConocimientos(area).length;
    }
    return counts;
  }

  public formatMostrarResumen(): string {
    const lines: string[] = [
      '',
      '================================',
      'PHOTONIC 40x40',
      `MODULO: ${this.nombre}`,
      `VERSION: ${this.version}`,
      '================================',
      '',
      `TOTAL DE CONOCIMIENTOS: ${this.baseConocimiento.length}`,
    ];
    for (const area of this.areas) {
      const cantidad = this.consultarConocimientos(area).length;
      lines.push(`${area} : ${cantidad}`);
    }
    return lines.join('\n');
  }

  public formatMostrarTodo(): string {
    const lines: string[] = [];
    for (const registro of this.baseConocimiento) {
      lines.push('');
      lines.push('--------------------------------');
      lines.push(`ID : ${registro.id}`);
      lines.push(`FECHA : ${registro.fecha}`);
      lines.push(`AREA : ${registro.area}`);
      lines.push(`TEMA : ${registro.tema}`);
      lines.push(`DESCRIPCION : ${registro.descripcion}`);
      lines.push(`CATEGORIA : ${registro.categoria}`);
      lines.push(`FUENTE : ${registro.fuente}`);
      lines.push(`NIVEL_EVIDENCIA : ${registro.nivel_evidencia}`);
    }
    return lines.join('\n');
  }

  public toJsonExport(): string {
    return JSON.stringify(
      {
        modulo: this.nombre,
        version: this.version,
        fecha_exportacion: new Date().toISOString(),
        total_conocimientos: this.baseConocimiento.length,
        resumen_por_area: this.getResumenPorArea(),
        base_conocimiento: this.baseConocimiento,
      },
      null,
      2
    );
  }
}

export const globalMedicinaPredictiva = new MedicinaPredictivaPersonalizada(true);
