/**
 * PHOTONIC 40x40
 * MÓDULO 3: ENVEJECIMIENTO SALUDABLE
 * BIOLOGÍA MITOCONDRIAL Y LONGEVIDAD
 * VERSIÓN 1.0
 */

export const AREAS_ENVEJECIMIENTO_SALUDABLE = [
  'funcion_mitocondrial',
  'estres_oxidativo',
  'reparacion_celular',
  'mitofagia',
  'metabolismo',
  'senescencia_celular',
  'biomarcadores_envejecimiento',
] as const;

export type AreaEnvejecimientoSaludable = (typeof AREAS_ENVEJECIMIENTO_SALUDABLE)[number];

export const CATEGORIAS_ENVEJECIMIENTO_SALUDABLE = [
  'conocimiento_demostrado',
  'investigacion',
  'hipotesis',
  'resultado_experimental',
  'resultado_clinico',
] as const;

export type CategoriaEnvejecimientoSaludable = (typeof CATEGORIAS_ENVEJECIMIENTO_SALUDABLE)[number];

export const AREA_LABELS_ENVEJECIMIENTO: Record<AreaEnvejecimientoSaludable, string> = {
  funcion_mitocondrial: 'Función Mitocondrial',
  estres_oxidativo: 'Estrés Oxidativo',
  reparacion_celular: 'Reparación Celular',
  mitofagia: 'Mitofagia',
  metabolismo: 'Metabolismo',
  senescencia_celular: 'Senescencia Celular',
  biomarcadores_envejecimiento: 'Biomarcadores de Envejecimiento',
};

export const CATEGORIA_LABELS_ENVEJECIMIENTO: Record<CategoriaEnvejecimientoSaludable, string> = {
  conocimiento_demostrado: 'Conocimiento Demostrado',
  investigacion: 'Investigación',
  hipotesis: 'Hipótesis',
  resultado_experimental: 'Resultado Experimental',
  resultado_clinico: 'Resultado Clínico',
};

export interface RegistroConocimientoLongevidad {
  id: string;
  fecha: string;
  area: AreaEnvejecimientoSaludable;
  tema: string;
  descripcion: string;
  categoria: CategoriaEnvejecimientoSaludable;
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

export class EnvejecimientoSaludable {
  public readonly nombre = 'Envejecimiento saludable';
  public readonly version = '1.0';
  public readonly areas: readonly AreaEnvejecimientoSaludable[] = AREAS_ENVEJECIMIENTO_SALUDABLE;
  public readonly categorias: readonly CategoriaEnvejecimientoSaludable[] =
    CATEGORIAS_ENVEJECIMIENTO_SALUDABLE;
  public baseConocimiento: RegistroConocimientoLongevidad[] = [];

  constructor(seedInitial: boolean = true) {
    if (seedInitial) {
      this.cargarConocimientosIniciales();
    }
  }

  public cargarConocimientosIniciales(): void {
    this.baseConocimiento = [];

    this.agregarConocimiento({
      area: 'funcion_mitocondrial',
      tema: 'Produccion de energia celular',
      descripcion:
        'Estudio de las mitocondrias y su funcion en la produccion de ATP mediante la respiracion celular.',
      categoria: 'conocimiento_demostrado',
      fuente: 'Biologia celular y bioenergetica',
      nivel_evidencia: 'Mecanismo biologico establecido',
    });

    this.agregarConocimiento({
      area: 'estres_oxidativo',
      tema: 'Especies reactivas de oxigeno',
      descripcion:
        'Estudio del papel de las especies reactivas de oxigeno en el daño celular y en la señalizacion biologica.',
      categoria: 'conocimiento_demostrado',
      fuente: 'Biologia molecular',
      nivel_evidencia: 'Mecanismos establecidos; efectos dependientes del contexto',
    });

    this.agregarConocimiento({
      area: 'reparacion_celular',
      tema: 'Mecanismos de reparacion celular',
      descripcion:
        'Investigacion de los mecanismos que permiten detectar y reparar daños en el ADN, las proteinas y otras estructuras celulares.',
      categoria: 'conocimiento_demostrado',
      fuente: 'Biologia molecular y genetica',
      nivel_evidencia: 'Mecanismos biologicos establecidos',
    });

    this.agregarConocimiento({
      area: 'mitofagia',
      tema: 'Control de calidad mitocondrial',
      descripcion:
        'Estudio de la mitofagia, proceso mediante el cual las celulas eliminan mitocondrias dañadas o que funcionan incorrectamente.',
      categoria: 'conocimiento_demostrado',
      fuente: 'Investigacion mitocondrial',
      nivel_evidencia: 'Proceso biologico establecido',
    });

    this.agregarConocimiento({
      area: 'metabolismo',
      tema: 'Metabolismo y longevidad',
      descripcion:
        'Estudio de la relacion entre metabolismo, nutricion, actividad fisica y envejecimiento.',
      categoria: 'investigacion',
      fuente: 'Metabolismo y biologia del envejecimiento',
      nivel_evidencia: 'Evidencia variable segun la intervencion',
    });

    this.agregarConocimiento({
      area: 'senescencia_celular',
      tema: 'Senescencia celular',
      descripcion:
        'Estudio de las celulas que dejan de dividirse y de los cambios que producen en los tejidos durante el envejecimiento.',
      categoria: 'conocimiento_demostrado',
      fuente: 'Biologia del envejecimiento',
      nivel_evidencia: 'Mecanismo biologico establecido',
    });

    this.agregarConocimiento({
      area: 'biomarcadores_envejecimiento',
      tema: 'Biomarcadores de envejecimiento biologico',
      descripcion:
        'Investigacion de indicadores que permiten estudiar cambios biologicos asociados al envejecimiento.',
      categoria: 'investigacion',
      fuente: 'Gerontologia y biologia computacional',
      nivel_evidencia: 'Validacion variable segun biomarcador',
    });
  }

  public agregarConocimiento(params: {
    area: string;
    tema: string;
    descripcion: string;
    categoria: string;
    fuente?: string;
    nivel_evidencia?: string;
  }): RegistroConocimientoLongevidad {
    if (!this.areas.includes(params.area as AreaEnvejecimientoSaludable)) {
      throw new Error('Area de investigacion no reconocida');
    }
    if (!this.categorias.includes(params.categoria as CategoriaEnvejecimientoSaludable)) {
      throw new Error('Categoria no reconocida');
    }
    if (!params.tema.trim() || !params.descripcion.trim()) {
      throw new Error('El tema y la descripcion son obligatorios');
    }

    const registro: RegistroConocimientoLongevidad = {
      id: generateUuidV4(),
      fecha: formatIsoSeconds(),
      area: params.area as AreaEnvejecimientoSaludable,
      tema: params.tema.trim(),
      descripcion: params.descripcion.trim(),
      categoria: params.categoria as CategoriaEnvejecimientoSaludable,
      fuente: params.fuente?.trim() || 'Pendiente de documentar',
      nivel_evidencia: params.nivel_evidencia?.trim() || 'No evaluado',
    };

    this.baseConocimiento.push(registro);
    return registro;
  }

  public consultarConocimientos(area?: string | null): RegistroConocimientoLongevidad[] {
    if (!area) {
      return [...this.baseConocimiento];
    }
    if (!this.areas.includes(area as AreaEnvejecimientoSaludable)) {
      throw new Error('Area desconocida');
    }
    return this.baseConocimiento.filter((r) => r.area === area);
  }

  public getResumenPorArea(): Record<AreaEnvejecimientoSaludable, number> {
    const counts = {} as Record<AreaEnvejecimientoSaludable, number>;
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

export const globalEnvejecimientoSaludable = new EnvejecimientoSaludable(true);
