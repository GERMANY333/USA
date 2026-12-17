/**
 * PHOTONIC 40x40
 * MÓDULO 5: FOTÓNICA BIOMÉDICA
 * VERSIÓN 1.0
 */

export const AREAS_FOTONICA_BIOMEDICA = [
  'biofotonica',
  'microscopia_optica',
  'laseres_medicos',
  'sensores_opticos',
  'diagnostico_optico',
  'espectroscopia_biomedica',
  'interaccion_luz_tejidos',
] as const;

export type AreaFotonicaBiomedica = (typeof AREAS_FOTONICA_BIOMEDICA)[number];

export const CATEGORIAS_FOTONICA_BIOMEDICA = [
  'conocimiento_demostrado',
  'investigacion',
  'hipotesis',
  'resultado_experimental',
  'resultado_clinico',
  'pendiente_de_validacion',
] as const;

export type CategoriaFotonicaBiomedica = (typeof CATEGORIAS_FOTONICA_BIOMEDICA)[number];

export const AREA_LABELS_FOTONICA_BIOMEDICA: Record<AreaFotonicaBiomedica, string> = {
  biofotonica: 'Biofotónica',
  microscopia_optica: 'Microscopía Óptica',
  laseres_medicos: 'Láseres Médicos',
  sensores_opticos: 'Sensores Ópticos',
  diagnostico_optico: 'Diagnóstico Óptico',
  espectroscopia_biomedica: 'Espectroscopía Biomédica',
  interaccion_luz_tejidos: 'Interacción Luz-Tejidos',
};

export const CATEGORIA_LABELS_FOTONICA_BIOMEDICA: Record<CategoriaFotonicaBiomedica, string> = {
  conocimiento_demostrado: 'Conocimiento Demostrado',
  investigacion: 'Investigación',
  hipotesis: 'Hipótesis',
  resultado_experimental: 'Resultado Experimental',
  resultado_clinico: 'Resultado Clínico',
  pendiente_de_validacion: 'Pendiente de Validación',
};

export interface RegistroFotonicaBiomedica {
  id: string;
  fecha: string;
  area: AreaFotonicaBiomedica;
  tema: string;
  descripcion: string;
  categoria: CategoriaFotonicaBiomedica;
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

export class FotonicaBiomedica {
  public readonly nombre = 'Fotonica biomedica';
  public readonly version = '1.0';
  public readonly areas: readonly AreaFotonicaBiomedica[] = AREAS_FOTONICA_BIOMEDICA;
  public readonly categorias: readonly CategoriaFotonicaBiomedica[] =
    CATEGORIAS_FOTONICA_BIOMEDICA;
  public baseConocimiento: RegistroFotonicaBiomedica[] = [];

  constructor(seedInitial: boolean = true) {
    if (seedInitial) {
      this.cargarConocimientosIniciales();
    }
  }

  public cargarConocimientosIniciales(): void {
    this.baseConocimiento = [];

    this.agregarConocimiento({
      area: 'biofotonica',
      tema: 'Biofotonica',
      descripcion:
        'Estudio de la interaccion entre la luz y los sistemas biologicos para investigar procesos celulares y biologicos.',
      categoria: 'conocimiento_demostrado',
      fuente: 'Biofotonica',
      nivel_evidencia: 'Campo cientifico establecido',
    });

    this.agregarConocimiento({
      area: 'microscopia_optica',
      tema: 'Microscopia optica avanzada',
      descripcion:
        'Uso de tecnicas opticas para observar celulas, tejidos y estructuras biologicas con diferentes niveles de resolucion.',
      categoria: 'conocimiento_demostrado',
      fuente: 'Microscopia biologica',
      nivel_evidencia: 'Tecnologias establecidas',
    });

    this.agregarConocimiento({
      area: 'laseres_medicos',
      tema: 'Aplicaciones medicas del laser',
      descripcion:
        'Investigacion del uso de radiacion laser en diagnostico, cirugia y tratamientos medicos especializados.',
      categoria: 'conocimiento_demostrado',
      fuente: 'Fotomedicina',
      nivel_evidencia: 'Aplicaciones clinicas establecidas segun tecnica',
    });

    this.agregarConocimiento({
      area: 'sensores_opticos',
      tema: 'Sensores opticos y biosensores',
      descripcion:
        'Desarrollo de sensores que utilizan propiedades de la luz para detectar sustancias y cambios biologicos.',
      categoria: 'investigacion',
      fuente: 'Ingenieria fotonica y biomedica',
      nivel_evidencia: 'Aplicaciones experimentales y comerciales',
    });

    this.agregarConocimiento({
      area: 'diagnostico_optico',
      tema: 'Diagnostico mediante luz',
      descripcion:
        'Investigacion de metodos de diagnostico basados en la interaccion de la luz con tejidos y estructuras biologicas.',
      categoria: 'investigacion',
      fuente: 'Diagnostico optico',
      nivel_evidencia: 'Variable segun tecnologia',
    });

    this.agregarConocimiento({
      area: 'espectroscopia_biomedica',
      tema: 'Espectroscopia biologica',
      descripcion:
        'Analisis de la absorcion, reflexion y dispersion de la luz para estudiar la composicion de muestras biologicas.',
      categoria: 'conocimiento_demostrado',
      fuente: 'Espectroscopia y biofotonica',
      nivel_evidencia: 'Tecnicas establecidas; aplicaciones variables',
    });

    this.agregarConocimiento({
      area: 'interaccion_luz_tejidos',
      tema: 'Interaccion entre luz y tejidos',
      descripcion:
        'Estudio de la absorcion, dispersion, penetracion y efectos de diferentes longitudes de onda en tejidos biologicos.',
      categoria: 'conocimiento_demostrado',
      fuente: 'Optica biologica',
      nivel_evidencia: 'Fundamentos fisicos establecidos',
    });
  }

  public agregarConocimiento(params: {
    area: string;
    tema: string;
    descripcion: string;
    categoria: string;
    fuente?: string;
    nivel_evidencia?: string;
  }): RegistroFotonicaBiomedica {
    if (!this.areas.includes(params.area as AreaFotonicaBiomedica)) {
      throw new Error('Area de investigacion no reconocida');
    }
    if (!this.categorias.includes(params.categoria as CategoriaFotonicaBiomedica)) {
      throw new Error('Categoria cientifica no reconocida');
    }
    if (!params.tema.trim() || !params.descripcion.trim()) {
      throw new Error('El tema y la descripcion son obligatorios');
    }

    const registro: RegistroFotonicaBiomedica = {
      id: generateUuidV4(),
      fecha: formatIsoSeconds(),
      area: params.area as AreaFotonicaBiomedica,
      tema: params.tema.trim(),
      descripcion: params.descripcion.trim(),
      categoria: params.categoria as CategoriaFotonicaBiomedica,
      fuente: params.fuente?.trim() || 'Pendiente de documentar',
      nivel_evidencia: params.nivel_evidencia?.trim() || 'No evaluado',
    };

    this.baseConocimiento.push(registro);
    return registro;
  }

  public consultarConocimientos(area?: string | null): RegistroFotonicaBiomedica[] {
    if (!area) {
      return [...this.baseConocimiento];
    }
    if (!this.areas.includes(area as AreaFotonicaBiomedica)) {
      throw new Error('Area desconocida');
    }
    return this.baseConocimiento.filter((r) => r.area === area);
  }

  public getResumenPorArea(): Record<AreaFotonicaBiomedica, number> {
    const counts = {} as Record<AreaFotonicaBiomedica, number>;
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

export const globalFotonicaBiomedica = new FotonicaBiomedica(true);
