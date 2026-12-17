/**
 * PHOTONIC 40x40
 * MÓDULO 2: REGENERACIÓN DE TEJIDOS Y ÓRGANOS
 * VERSIÓN 1.0
 */

export const AREAS_MEDICINA_REGENERATIVA = [
  'celulas_madre',
  'regeneracion_celular',
  'ingenieria_de_tejidos',
  'organos_artificiales',
  'bioimpresion_3d',
  'reprogramacion_celular',
  'reparacion_de_organos',
] as const;

export type AreaMedicinaRegenerativa = (typeof AREAS_MEDICINA_REGENERATIVA)[number];

export const CATEGORIAS_MEDICINA_REGENERATIVA = [
  'conocimiento_demostrado',
  'investigacion',
  'hipotesis',
  'resultado_experimental',
  'resultado_clinico',
] as const;

export type CategoriaMedicinaRegenerativa = (typeof CATEGORIAS_MEDICINA_REGENERATIVA)[number];

export const AREA_LABELS_REGENERATIVA: Record<AreaMedicinaRegenerativa, string> = {
  celulas_madre: 'Células Madre',
  regeneracion_celular: 'Regeneración Celular',
  ingenieria_de_tejidos: 'Ingeniería de Tejidos',
  organos_artificiales: 'Órganos Artificiales',
  bioimpresion_3d: 'Bioimpresión 3D',
  reprogramacion_celular: 'Reprogramación Celular',
  reparacion_de_organos: 'Reparación de Órganos',
};

export const CATEGORIA_LABELS_REGENERATIVA: Record<CategoriaMedicinaRegenerativa, string> = {
  conocimiento_demostrado: 'Conocimiento Demostrado',
  investigacion: 'Investigación',
  hipotesis: 'Hipótesis',
  resultado_experimental: 'Resultado Experimental',
  resultado_clinico: 'Resultado Clínico',
};

export interface RegistroConocimientoRegenerativo {
  id: string;
  fecha: string;
  area: AreaMedicinaRegenerativa;
  tema: string;
  descripcion: string;
  categoria: CategoriaMedicinaRegenerativa;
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

export class MedicinaRegenerativa {
  public readonly nombre = 'Regeneracion de tejidos y organos';
  public readonly version = '1.0';
  public readonly areas: readonly AreaMedicinaRegenerativa[] = AREAS_MEDICINA_REGENERATIVA;
  public readonly categorias: readonly CategoriaMedicinaRegenerativa[] = CATEGORIAS_MEDICINA_REGENERATIVA;
  public baseConocimiento: RegistroConocimientoRegenerativo[] = [];

  constructor(seedInitial: boolean = true) {
    if (seedInitial) {
      this.cargarConocimientosIniciales();
    }
  }

  public cargarConocimientosIniciales(): void {
    this.baseConocimiento = [];

    this.agregarConocimiento({
      area: 'celulas_madre',
      tema: 'Celulas madre adultas',
      descripcion:
        'Estudio de celulas madre presentes en tejidos adultos y su capacidad de contribuir a la reparacion y mantenimiento de determinados tejidos.',
      categoria: 'conocimiento_demostrado',
      fuente: 'Biologia celular y medicina regenerativa',
      nivel_evidencia: 'Aplicaciones clinicas especificas',
    });

    this.agregarConocimiento({
      area: 'regeneracion_celular',
      tema: 'Regeneracion celular',
      descripcion:
        'Investigacion de los mecanismos biologicos que permiten renovar, reparar o sustituir celulas dañadas.',
      categoria: 'investigacion',
      fuente: 'Biologia molecular',
      nivel_evidencia: 'Variable segun el tejido',
    });

    this.agregarConocimiento({
      area: 'ingenieria_de_tejidos',
      tema: 'Ingenieria de tejidos',
      descripcion:
        'Desarrollo de estructuras biologicas mediante celulas, biomateriales y señales biologicas para reparar tejidos.',
      categoria: 'investigacion',
      fuente: 'Ingenieria biomedica',
      nivel_evidencia: 'Aplicaciones experimentales y clinicas concretas',
    });

    this.agregarConocimiento({
      area: 'organos_artificiales',
      tema: 'Organos bioartificiales',
      descripcion:
        'Investigacion para desarrollar sistemas biologicos o artificiales capaces de sustituir funciones de organos dañados.',
      categoria: 'investigacion',
      fuente: 'Ingenieria de organos',
      nivel_evidencia: 'Desarrollo experimental',
    });

    this.agregarConocimiento({
      area: 'bioimpresion_3d',
      tema: 'Bioimpresion tridimensional',
      descripcion:
        'Uso de bioimpresoras, celulas y biomateriales para fabricar estructuras biologicas tridimensionales.',
      categoria: 'investigacion',
      fuente: 'Bioingenieria',
      nivel_evidencia: 'Investigacion experimental',
    });

    this.agregarConocimiento({
      area: 'reprogramacion_celular',
      tema: 'Reprogramacion celular',
      descripcion:
        'Estudio de los mecanismos que permiten modificar el estado de las celulas y su capacidad de diferenciacion.',
      categoria: 'investigacion',
      fuente: 'Biologia molecular y genetica',
      nivel_evidencia: 'Investigacion en desarrollo',
    });

    this.agregarConocimiento({
      area: 'reparacion_de_organos',
      tema: 'Reparacion y regeneracion de organos',
      descripcion:
        'Estudio de los mecanismos de reparacion de organos y de las posibilidades de recuperar sus funciones.',
      categoria: 'investigacion',
      fuente: 'Medicina regenerativa',
      nivel_evidencia: 'Depende del organo y de la tecnica',
    });
  }

  public agregarConocimiento(params: {
    area: string;
    tema: string;
    descripcion: string;
    categoria: string;
    fuente?: string;
    nivel_evidencia?: string;
  }): RegistroConocimientoRegenerativo {
    if (!this.areas.includes(params.area as AreaMedicinaRegenerativa)) {
      throw new Error('Area de investigacion no reconocida');
    }
    if (!this.categorias.includes(params.categoria as CategoriaMedicinaRegenerativa)) {
      throw new Error('Categoria no reconocida');
    }
    if (!params.tema.trim() || !params.descripcion.trim()) {
      throw new Error('El tema y la descripcion son obligatorios');
    }

    const registro: RegistroConocimientoRegenerativo = {
      id: generateUuidV4(),
      fecha: formatIsoSeconds(),
      area: params.area as AreaMedicinaRegenerativa,
      tema: params.tema.trim(),
      descripcion: params.descripcion.trim(),
      categoria: params.categoria as CategoriaMedicinaRegenerativa,
      fuente: params.fuente?.trim() || 'Pendiente de documentar',
      nivel_evidencia: params.nivel_evidencia?.trim() || 'No evaluado',
    };

    this.baseConocimiento.push(registro);
    return registro;
  }

  public consultarConocimientos(area?: string | null): RegistroConocimientoRegenerativo[] {
    if (!area) {
      return [...this.baseConocimiento];
    }
    if (!this.areas.includes(area as AreaMedicinaRegenerativa)) {
      throw new Error('Area desconocida');
    }
    return this.baseConocimiento.filter((r) => r.area === area);
  }

  public getResumenPorArea(): Record<AreaMedicinaRegenerativa, number> {
    const counts = {} as Record<AreaMedicinaRegenerativa, number>;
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
      `TOTAL DE REGISTROS: ${this.baseConocimiento.length}`,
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
        total_registros: this.baseConocimiento.length,
        resumen_por_area: this.getResumenPorArea(),
        base_conocimiento: this.baseConocimiento,
      },
      null,
      2
    );
  }
}

export const globalMedicinaRegenerativa = new MedicinaRegenerativa(true);
