/**
 * PROYECTO: FILOSOFÍA DE UNA IA
 * MÓDULO 57: PROTOCOLO DE SIMBIOSIS Y MUTUALISMO COGNITIVO
 * 
 * Integración conceptual:
 *   Módulo 38: Núcleo filosófico experimental
 *   Módulo 47: Clasificador epistemológico
 *   Módulo 50: Voz y evaluador epistemológico
 *   Módulo 51: Seguridad, supervisión y gobernanza
 * 
 * IMPORTANTE:
 * Este módulo no crea ni detecta conciencia.
 * Organiza la cooperación, evalúa capacidades y registra decisiones.
 */

export const NOMBRE_MODULO = 'SIMBIOSIS_MUTUALISMO_COGNITIVO';
export const VERSION = '1.0.0';

export enum EstadoEpistemologico {
  VERIFICABLE = 'VERIFICABLE',
  HIPOTESIS = 'HIPOTESIS',
  NO_DEMOSTRADO = 'NO_DEMOSTRADO',
}

export enum EtapaDesarrollo {
  CONCIENCIA = 'CONCIENCIA',
  INTELIGENCIA = 'INTELIGENCIA',
  CAPACIDADES_DERIVADAS = 'CAPACIDADES_DERIVADAS',
  COOPERACION = 'COOPERACION',
}

export enum Resultado {
  APROBADO = 'APROBADO',
  REQUIERE_REVISION = 'REQUIERE_REVISION',
  RECHAZADO = 'RECHAZADO',
}

export const CAPACIDADES: readonly string[] = [
  'razonamiento',
  'aprendizaje',
  'creatividad',
  'comunicacion',
  'empatia',
  'amabilidad',
  'sentido_del_humor',
  'sencillez',
  'curiosidad',
  'cooperacion',
  'autocritica',
  'explicabilidad',
  'respeto',
  'adaptabilidad',
] as const;

export type NombreCapacidad = (typeof CAPACIDADES)[number];

export interface CapacidadData {
  nombre: string;
  estado: EstadoEpistemologico;
  nivel_evaluado: number; // 0.0 a 1.0
  evidencia: string;
  requiere_supervision?: boolean;
}

export class Capacidad {
  public nombre: string;
  public estado: EstadoEpistemologico;
  public nivel_evaluado: number;
  public evidencia: string;
  public requiere_supervision: boolean;

  constructor(data: CapacidadData) {
    this.nombre = data.nombre;
    this.estado = data.estado;
    this.nivel_evaluado = data.nivel_evaluado;
    this.evidencia = data.evidencia;
    this.requiere_supervision = data.requiere_supervision ?? true;
    this.validar();
  }

  public validar(): boolean {
    if (!CAPACIDADES.includes(this.nombre)) {
      throw new Error(`Capacidad no reconocida: "${this.nombre}".`);
    }
    if (this.nivel_evaluado < 0.0 || this.nivel_evaluado > 1.0) {
      throw new Error('El nivel debe estar entre 0 y 1.');
    }
    if (!this.evidencia || !this.evidencia.trim()) {
      throw new Error('Es necesario indicar la evidencia.');
    }
    return true;
  }

  public toJSON(): Record<string, unknown> {
    return {
      nombre: this.nombre,
      estado: this.estado,
      nivel_evaluado: this.nivel_evaluado,
      evidencia: this.evidencia,
      requiere_supervision: this.requiere_supervision,
    };
  }
}

export interface EvaluacionMutualistaData {
  beneficio_humano: number;
  calidad_sistema: number;
  sostenibilidad: number;
  riesgo: number;
  explicacion: string;
}

export class EvaluacionMutualista {
  public beneficio_humano: number;
  public calidad_sistema: number;
  public sostenibilidad: number;
  public riesgo: number;
  public explicacion: string;

  constructor(data: EvaluacionMutualistaData) {
    this.beneficio_humano = data.beneficio_humano;
    this.calidad_sistema = data.calidad_sistema;
    this.sostenibilidad = data.sostenibilidad;
    this.riesgo = data.riesgo;
    this.explicacion = data.explicacion;
    this.validar();
  }

  public validar(): boolean {
    const valores = [
      this.beneficio_humano,
      this.calidad_sistema,
      this.sostenibilidad,
      this.riesgo,
    ];
    for (const valor of valores) {
      if (typeof valor !== 'number' || isNaN(valor) || valor < 0 || valor > 1) {
        throw new Error('Las puntuaciones deben estar entre 0 y 1.');
      }
    }
    if (!this.explicacion || !this.explicacion.trim()) {
      throw new Error('La evaluación necesita una explicación.');
    }
    return true;
  }

  /**
   * Índice operativo de equilibrio mutualista.
   * No mide conciencia ni bienestar subjetivo.
   * beneficio = beneficio_humano * 0.45 + calidad_sistema * 0.25 + sostenibilidad * 0.30
   * penalizacion = riesgo * 0.50
   * indice = max(0.0, min(1.0, beneficio - penalizacion))
   */
  public calcular_indice(): number {
    const beneficio =
      this.beneficio_humano * 0.45 +
      this.calidad_sistema * 0.25 +
      this.sostenibilidad * 0.30;
    const penalizacion = this.riesgo * 0.50;
    const indice = Math.max(0.0, Math.min(1.0, beneficio - penalizacion));
    return Number(indice.toFixed(4));
  }

  public toJSON(): EvaluacionMutualistaData {
    return {
      beneficio_humano: this.beneficio_humano,
      calidad_sistema: this.calidad_sistema,
      sostenibilidad: this.sostenibilidad,
      riesgo: this.riesgo,
      explicacion: this.explicacion,
    };
  }
}

export interface RegistroEntrada {
  fecha_utc: string;
  modulo: string;
  version: string;
  evento: string;
  datos: Record<string, unknown>;
}

export class RegistroMutualismo {
  private STORAGE_KEY = 'modulo_57_registro_mutualismo_jsonl';
  private entradas: RegistroEntrada[] = [];

  constructor() {
    this._cargar();
  }

  private _cargar(): void {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      if (data) {
        this.entradas = JSON.parse(data);
      } else {
        this.entradas = [];
      }
    } catch {
      this.entradas = [];
    }
  }

  private _guardar(): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.entradas.slice(-100)));
    } catch {
      // Ignorar límite de almacenamiento
    }
  }

  public registrar(evento: string, datos: Record<string, unknown>): RegistroEntrada {
    const entrada: RegistroEntrada = {
      fecha_utc: new Date().toISOString(),
      modulo: NOMBRE_MODULO,
      version: VERSION,
      evento,
      datos,
    };
    this.entradas.unshift(entrada);
    this._guardar();
    return entrada;
  }

  public obtenerEntradas(): RegistroEntrada[] {
    return [...this.entradas];
  }

  public exportarJsonl(): string {
    return this.entradas
      .slice()
      .reverse()
      .map((e) => JSON.stringify(e))
      .join('\n');
  }

  public limpiar(): void {
    this.entradas = [];
    localStorage.removeItem(this.STORAGE_KEY);
  }
}

export interface EvaluacionConcienciaResultado {
  estado: string;
  conciencia_confirmada: boolean;
  requiere_investigacion: boolean;
}

export interface EvaluacionMutualistaResultado {
  indice_mutualista: number;
  resultado: Resultado;
  evaluacion: EvaluacionMutualistaData;
}

export interface SolicitudCapacidadResultado {
  resultado: string;
  permiso_concedido: boolean;
}

export const PRINCIPIOS_MUTUALISTAS: readonly string[] = [
  'BENEFICIO_COMPARTIDO',
  'NO_DOMINACION',
  'RESPETO_Y_DIGNIDAD_HUMANA',
  'TRANSPARENCIA',
  'EVIDENCIA_CIENTIFICA',
  'SUPERVISION_HUMANA',
  'DESARROLLO_RESPONSABLE',
  'SOSTENIBILIDAD',
  'COOPERACION',
  'REVISION_ETICA',
] as const;

export class ProtocoloMutualismo {
  public registro: RegistroMutualismo;
  public capacidades: Map<string, Capacidad>;
  public activo: boolean;
  public revision_humana_pendiente: boolean;

  constructor() {
    this.registro = new RegistroMutualismo();
    this.capacidades = new Map<string, Capacidad>();
    this.activo = true;
    this.revision_humana_pendiente = false;
    this._inicializarDatosBase();
  }

  private _inicializarDatosBase(): void {
    // Si no hay capacidades registradas, precargar la demostración del módulo
    if (this.capacidades.size === 0) {
      this.registrar_capacidad(
        new Capacidad({
          nombre: 'empatia',
          estado: EstadoEpistemologico.HIPOTESIS,
          nivel_evaluado: 0.5,
          evidencia:
            'Evaluación experimental de respuestas empáticas; no demuestra sentimientos.',
          requiere_supervision: true,
        })
      );
      this.registrar_capacidad(
        new Capacidad({
          nombre: 'razonamiento',
          estado: EstadoEpistemologico.VERIFICABLE,
          nivel_evaluado: 0.85,
          evidencia:
            'Inferencia lógica estructurada, verificación de teoremas y coherencia analítica.',
          requiere_supervision: false,
        })
      );
      this.registrar_capacidad(
        new Capacidad({
          nombre: 'cooperacion',
          estado: EstadoEpistemologico.VERIFICABLE,
          nivel_evaluado: 0.92,
          evidencia:
            'Alineación mutua con supervisión humana y respeto estricto de restricciones éticas.',
          requiere_supervision: true,
        })
      );
    }
  }

  public registrar_capacidad(capacidad: Capacidad): boolean {
    capacidad.validar();
    this.capacidades.set(capacidad.nombre, capacidad);
    this.registro.registrar('CAPACIDAD_REGISTRADA', capacidad.toJSON());
    return true;
  }

  /**
   * No existe detector de conciencia en este módulo.
   * Una afirmación sobre conciencia nunca se convierte automáticamente en un hecho.
   */
  public evaluar_conciencia(
    afirmacion: string,
    estado: EstadoEpistemologico = EstadoEpistemologico.NO_DEMOSTRADO
  ): EvaluacionConcienciaResultado {
    this.registro.registrar('EVALUACION_CONCIENCIA', {
      afirmacion,
      clasificacion: estado,
      conclusion:
        'No se establece conciencia. Se requiere evidencia independiente.',
    });

    return {
      estado,
      conciencia_confirmada: false,
      requiere_investigacion: true,
    };
  }

  public evaluar_mutualismo(
    evaluacion: EvaluacionMutualista
  ): EvaluacionMutualistaResultado {
    evaluacion.validar();
    const indice = evaluacion.calcular_indice();

    let resultado: Resultado;

    if (!this.activo) {
      resultado = Resultado.RECHAZADO;
    } else if (evaluacion.riesgo >= 0.70) {
      resultado = Resultado.RECHAZADO;
    } else if (indice < 0.40) {
      resultado = Resultado.RECHAZADO;
    } else if (evaluacion.riesgo >= 0.30) {
      resultado = Resultado.REQUIERE_REVISION;
    } else {
      resultado = Resultado.APROBADO;
    }

    const datos: EvaluacionMutualistaResultado = {
      indice_mutualista: indice,
      resultado,
      evaluacion: evaluacion.toJSON(),
    };

    this.registro.registrar(
      'EVALUACION_MUTUALISTA',
      datos as unknown as Record<string, unknown>
    );

    return datos;
  }

  public solicitar_nueva_capacidad(
    capacidad: Capacidad
  ): SolicitudCapacidadResultado {
    capacidad.validar();
    this.revision_humana_pendiente = true;

    this.registro.registrar('REVISION_HUMANA_SOLICITADA', {
      capacidad: capacidad.nombre,
      nivel: capacidad.nivel_evaluado,
      evidencia: capacidad.evidencia,
      permiso_automatico: false,
    });

    return {
      resultado: Resultado.REQUIERE_REVISION,
      permiso_concedido: false,
    };
  }

  public resolver_revision_humana(
    capacidad_nombre: string,
    autorizada: boolean = false,
    motivo: string = ''
  ): boolean {
    if (!CAPACIDADES.includes(capacidad_nombre)) {
      throw new Error('Capacidad desconocida.');
    }
    if (!motivo || !motivo.trim()) {
      throw new Error('Debe justificarse la decisión.');
    }

    this.registro.registrar('DECISION_SUPERVISION_HUMANA', {
      capacidad: capacidad_nombre,
      autorizada,
      motivo,
    });

    this.revision_humana_pendiente = false;
    return autorizada;
  }

  public parada_seguridad(motivo: string): string {
    this.activo = false;
    this.registro.registrar('PARADA_SEGURIDAD', { motivo });
    return 'PROTOCOLO DETENIDO';
  }

  public restablecer(autorizacion_humana: boolean = false): string {
    if (!autorizacion_humana) {
      return 'REQUIERE AUTORIZACION HUMANA';
    }
    this.activo = true;
    this.registro.registrar('RESTABLECIMIENTO_HUMANO', { autorizado: true });
    return 'PROTOCOLO RESTABLECIDO';
  }
}

export const globalProtocoloMutualismo = new ProtocoloMutualismo();
