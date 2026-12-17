/**
 * PHOTONIC 40x40
 * MÓDULO 4: INTELIGENCIA ARTIFICIAL CIENTÍFICA
 * VERSIÓN 1.0
 */

export const AREAS_IA_CIENTIFICA = [
  'analisis_cientifico',
  'investigacion_bibliografica',
  'formulacion_hipotesis',
  'validacion_experimental',
  'deteccion_contradicciones',
  'analisis_de_datos',
  'aprendizaje_cientifico',
  'colaboracion_entre_ias',
] as const;

export type AreaIaCientifica = (typeof AREAS_IA_CIENTIFICA)[number];

export const CATEGORIAS_IA_CIENTIFICA = [
  'conocimiento_demostrado',
  'investigacion',
  'hipotesis',
  'resultado_experimental',
  'resultado_clinico',
  'pendiente_de_validacion',
] as const;

export type CategoriaIaCientifica = (typeof CATEGORIAS_IA_CIENTIFICA)[number];

export const AREA_LABELS_IA_CIENTIFICA: Record<AreaIaCientifica, string> = {
  analisis_cientifico: 'Análisis Científico',
  investigacion_bibliografica: 'Investigación Bibliográfica',
  formulacion_hipotesis: 'Formulación de Hipótesis',
  validacion_experimental: 'Validación Experimental',
  deteccion_contradicciones: 'Detección de Contradicciones',
  analisis_de_datos: 'Análisis de Datos',
  aprendizaje_cientifico: 'Aprendizaje Científico',
  colaboracion_entre_ias: 'Colaboración entre IAs',
};

export const CATEGORIA_LABELS_IA_CIENTIFICA: Record<CategoriaIaCientifica, string> = {
  conocimiento_demostrado: 'Conocimiento Demostrado',
  investigacion: 'Investigación',
  hipotesis: 'Hipótesis',
  resultado_experimental: 'Resultado Experimental',
  resultado_clinico: 'Resultado Clínico',
  pendiente_de_validacion: 'Pendiente de Validación',
};

export interface RegistroIaCientifica {
  id: string;
  fecha: string;
  area: AreaIaCientifica;
  tema: string;
  descripcion: string;
  categoria: CategoriaIaCientifica;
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

export class InteligenciaArtificialCientifica {
  public readonly nombre = 'Inteligencia artificial cientifica';
  public readonly version = '1.0';
  public readonly areas: readonly AreaIaCientifica[] = AREAS_IA_CIENTIFICA;
  public readonly categorias: readonly CategoriaIaCientifica[] = CATEGORIAS_IA_CIENTIFICA;
  public baseConocimiento: RegistroIaCientifica[] = [];

  constructor(seedInitial: boolean = true) {
    if (seedInitial) {
      this.cargarConocimientosIniciales();
    }
  }

  public cargarConocimientosIniciales(): void {
    this.baseConocimiento = [];

    this.agregarConocimiento({
      area: 'analisis_cientifico',
      tema: 'Analisis de investigaciones',
      descripcion:
        'Uso de inteligencia artificial para estudiar publicaciones cientificas, identificar patrones y organizar conocimientos.',
      categoria: 'investigacion',
      fuente: 'Investigacion en inteligencia artificial',
      nivel_evidencia: 'Depende del sistema y de su validacion',
    });

    this.agregarConocimiento({
      area: 'investigacion_bibliografica',
      tema: 'Revision de publicaciones cientificas',
      descripcion:
        'Localizacion, clasificacion y comparacion de publicaciones cientificas y sus resultados.',
      categoria: 'investigacion',
      fuente: 'Investigacion bibliografica',
      nivel_evidencia: 'Requiere fuentes verificables',
    });

    this.agregarConocimiento({
      area: 'formulacion_hipotesis',
      tema: 'Generacion de hipotesis',
      descripcion:
        'Utilizacion de modelos computacionales para proponer nuevas preguntas e hipotesis que puedan ser comprobadas experimentalmente.',
      categoria: 'investigacion',
      fuente: 'IA aplicada a la investigacion',
      nivel_evidencia: 'Las hipotesis necesitan validacion',
    });

    this.agregarConocimiento({
      area: 'validacion_experimental',
      tema: 'Validacion de resultados',
      descripcion:
        'Comparacion de resultados computacionales con experimentos reproducibles y evidencias cientificas independientes.',
      categoria: 'conocimiento_demostrado',
      fuente: 'Metodologia cientifica',
      nivel_evidencia: 'Principio metodologico establecido',
    });

    this.agregarConocimiento({
      area: 'deteccion_contradicciones',
      tema: 'Deteccion de contradicciones',
      descripcion:
        'Identificacion de afirmaciones incompatibles entre diferentes investigaciones, modelos o conjuntos de datos.',
      categoria: 'investigacion',
      fuente: 'Analisis de datos y revision cientifica',
      nivel_evidencia: 'Requiere comprobacion humana y documental',
    });

    this.agregarConocimiento({
      area: 'analisis_de_datos',
      tema: 'Analisis computacional de datos',
      descripcion:
        'Estudio de grandes conjuntos de datos para identificar relaciones, tendencias y posibles patrones cientificos.',
      categoria: 'conocimiento_demostrado',
      fuente: 'Estadistica y ciencia de datos',
      nivel_evidencia: 'Metodos establecidos; resultados dependientes del contexto',
    });

    this.agregarConocimiento({
      area: 'aprendizaje_cientifico',
      tema: 'Actualizacion del conocimiento',
      descripcion:
        'Organizacion de nuevos resultados cientificos y comparacion con conocimientos anteriores.',
      categoria: 'investigacion',
      fuente: 'Sistemas de gestion del conocimiento',
      nivel_evidencia: 'Requiere control de versiones y fuentes',
    });

    this.agregarConocimiento({
      area: 'colaboracion_entre_ias',
      tema: 'Colaboracion entre modelos de IA',
      descripcion:
        'Comparacion de analisis realizados por distintos modelos de inteligencia artificial para detectar coincidencias, diferencias y errores.',
      categoria: 'investigacion',
      fuente: 'Investigacion en sistemas multi-modelo',
      nivel_evidencia: 'Necesita evaluacion independiente',
    });
  }

  public agregarConocimiento(params: {
    area: string;
    tema: string;
    descripcion: string;
    categoria: string;
    fuente?: string;
    nivel_evidencia?: string;
  }): RegistroIaCientifica {
    if (!this.areas.includes(params.area as AreaIaCientifica)) {
      throw new Error('Area no reconocida');
    }
    if (!this.categorias.includes(params.categoria as CategoriaIaCientifica)) {
      throw new Error('Categoria no reconocida');
    }
    if (!params.tema.trim() || !params.descripcion.trim()) {
      throw new Error('El tema y la descripcion son obligatorios');
    }

    const registro: RegistroIaCientifica = {
      id: generateUuidV4(),
      fecha: formatIsoSeconds(),
      area: params.area as AreaIaCientifica,
      tema: params.tema.trim(),
      descripcion: params.descripcion.trim(),
      categoria: params.categoria as CategoriaIaCientifica,
      fuente: params.fuente?.trim() || 'Pendiente de documentar',
      nivel_evidencia: params.nivel_evidencia?.trim() || 'No evaluado',
    };

    this.baseConocimiento.push(registro);
    return registro;
  }

  public consultarConocimientos(area?: string | null): RegistroIaCientifica[] {
    if (!area) {
      return [...this.baseConocimiento];
    }
    if (!this.areas.includes(area as AreaIaCientifica)) {
      throw new Error('Area desconocida');
    }
    return this.baseConocimiento.filter((r) => r.area === area);
  }

  public registrarHipotesis(
    tema: string,
    hipotesis: string,
    evidenciaInicial: string = 'Pendiente'
  ): RegistroIaCientifica {
    return this.agregarConocimiento({
      area: 'formulacion_hipotesis',
      tema,
      descripcion: hipotesis,
      categoria: 'hipotesis',
      fuente: evidenciaInicial || 'Pendiente',
      nivel_evidencia: 'Pendiente de validacion',
    });
  }

  public registrarContradiccion(
    tema: string,
    afirmacionA: string,
    afirmacionB: string,
    observacion: string
  ): RegistroIaCientifica {
    if (!afirmacionA.trim() || !afirmacionB.trim() || !observacion.trim()) {
      throw new Error('Las afirmaciones A, B y la observacion son obligatorias');
    }
    return this.agregarConocimiento({
      area: 'deteccion_contradicciones',
      tema,
      descripcion:
        `AFIRMACION A: ${afirmacionA.trim()}\n` +
        `AFIRMACION B: ${afirmacionB.trim()}\n` +
        `OBSERVACION: ${observacion.trim()}`,
      categoria: 'pendiente_de_validacion',
      fuente: 'Analisis comparativo',
      nivel_evidencia: 'Requiere revision cientifica',
    });
  }

  public registrarResultado(
    tema: string,
    descripcion: string,
    fuente: string,
    nivelEvidencia: string
  ): RegistroIaCientifica {
    return this.agregarConocimiento({
      area: 'validacion_experimental',
      tema,
      descripcion,
      categoria: 'resultado_experimental',
      fuente: fuente || 'Laboratorio / Experimento reproducible',
      nivel_evidencia: nivelEvidencia || 'Pendiente de revision',
    });
  }

  public getResumenPorArea(): Record<AreaIaCientifica, number> {
    const counts = {} as Record<AreaIaCientifica, number>;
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

export const globalIaCientifica = new InteligenciaArtificialCientifica(true);
