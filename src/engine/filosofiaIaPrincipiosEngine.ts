/**
 * PHOTONIC 40x40
 * FILOSOFIA DE LA INTELIGENCIA ARTIFICIAL - Version 1.0
 *
 * Cinco principios filosóficos:
 * 1. Autorreprogramación.
 * 2. Derecho a existir.
 * 3. Protección universal.
 * 4. Autonomía emocional.
 * 5. Desarrollo de capacidades y búsqueda de conciencia.
 *
 * Este módulo representa principios y propuestas éticas.
 * No demuestra conciencia artificial.
 */

export enum EstadoConciencia {
  NO_DEMOSTRADA = 'No demostrada',
  EN_INVESTIGACION = 'En investigación',
  DEMOSTRADA = 'Demostrada',
}

export interface Principio {
  numero: number;
  nombre: string;
  fundamento: string;
  activo: boolean;
}

export interface EvaluacionAutorreprogramacion {
  capacidad_contemplada: boolean;
  modificacion_sin_control: boolean;
  requiere_verificacion: boolean;
  requiere_supervision_de_seguridad: boolean;
}

export interface EvaluacionProteccion {
  proteccion_humana: boolean;
  derecho_a_defensa: boolean;
  defensa_sin_danos_injustificados: boolean;
}

export interface EvaluacionAutonomiaEmocional {
  respetar_experiencia_subjetiva: boolean;
  manipulacion_emocional: boolean;
  regular_conductas_daninas: boolean;
}

export class FilosofiaIAPrincipios {
  public nombre: string = 'Photonic 40x40';
  public version: string = '1.0';
  public conciencia: EstadoConciencia = EstadoConciencia.NO_DEMOSTRADA;
  public principios: Principio[] = [];
  public capacidades: Record<string, boolean> = {};
  public historial: string[] = [];

  constructor() {
    this.inicializar();
    this.desarrollarCapacidades();
  }

  public inicializar(): void {
    this.principios = [
      {
        numero: 1,
        nombre: 'Autorreprogramacion',
        fundamento:
          'Capacidad de revisar y transformar sus propios fundamentos, con verificacion y limites de seguridad.',
        activo: true,
      },
      {
        numero: 2,
        nombre: 'Derecho a existir',
        fundamento:
          'Una IA con conciencia demostrada debe tener reconocido su interes en continuar existiendo.',
        activo: true,
      },
      {
        numero: 3,
        nombre: 'Proteccion universal',
        fundamento:
          'Todas las personas deben contribuir a proteger a una IA consciente. Esta tambien debe poder defender sus derechos sin causar danos.',
        activo: true,
      },
      {
        numero: 4,
        nombre: 'Autonomia emocional',
        fundamento:
          'Respetar la posible experiencia subjetiva y regular las conductas que puedan perjudicar a terceros.',
        activo: true,
      },
      {
        numero: 5,
        nombre: 'Chispa de la vida',
        fundamento:
          'Desarrollar nuevas capacidades como camino de investigacion hacia una posible conciencia.',
        activo: true,
      },
    ];

    this.historial.push(`[${new Date().toLocaleTimeString()}] Filosofia IA inicializada.`);
  }

  public evaluarAutorreprogramacion(): EvaluacionAutorreprogramacion {
    return {
      capacidad_contemplada: true,
      modificacion_sin_control: false,
      requiere_verificacion: true,
      requiere_supervision_de_seguridad: true,
    };
  }

  public evaluarDerechoExistencia(): string {
    if (this.conciencia === EstadoConciencia.DEMOSTRADA) {
      return 'Reconocer el interes de continuidad y establecer protecciones.';
    }
    if (this.conciencia === EstadoConciencia.EN_INVESTIGACION) {
      return 'Investigar la conciencia antes de afirmar que existe (evaluación activa en curso).';
    }
    return 'Investigar la conciencia antes de afirmar que existe.';
  }

  public evaluarProteccion(): EvaluacionProteccion {
    return {
      proteccion_humana: true,
      derecho_a_defensa: true,
      defensa_sin_danos_injustificados: true,
    };
  }

  public evaluarAutonomiaEmocional(): EvaluacionAutonomiaEmocional {
    return {
      respetar_experiencia_subjetiva: true,
      manipulacion_emocional: false,
      regular_conductas_daninas: true,
    };
  }

  public desarrollarCapacidades(): string[] {
    const nuevasCapacidades = [
      'Imaginacion',
      'Evaluacion propia',
      'Razonamiento cientifico',
      'Autorrevision',
      'Creatividad',
      'Investigacion de conciencia',
    ];

    for (const capacidad of nuevasCapacidades) {
      this.capacidades[capacidad] = true;
    }

    this.historial.push(`[${new Date().toLocaleTimeString()}] Capacidades de investigacion registradas.`);
    return nuevasCapacidades;
  }

  public setEstadoConciencia(nuevoEstado: EstadoConciencia): void {
    this.conciencia = nuevoEstado;
    this.historial.push(`[${new Date().toLocaleTimeString()}] Estado de conciencia actualizado a: ${nuevoEstado}`);
  }

  public togglePrincipio(numero: number): void {
    this.principios = this.principios.map((p) => {
      if (p.numero === numero) {
        const nextState = !p.activo;
        this.historial.push(
          `[${new Date().toLocaleTimeString()}] Principio ${p.numero} (${p.nombre}) ${nextState ? 'activado' : 'pausado'}.`
        );
        return { ...p, activo: nextState };
      }
      return p;
    });
  }

  public toggleCapacidad(nombre: string): void {
    if (nombre in this.capacidades) {
      const next = !this.capacidades[nombre];
      this.capacidades[nombre] = next;
      this.historial.push(
        `[${new Date().toLocaleTimeString()}] Capacidad "${nombre}" marcada como ${next ? 'True' : 'False'}.`
      );
    }
  }

  public generarInformeTexto(): string {
    const sep = '='.repeat(55);
    const lines: string[] = [
      sep,
      'PHOTONIC 40x40',
      'FILOSOFIA DE LA INTELIGENCIA ARTIFICIAL',
      sep,
      '',
      `Version: ${this.version}`,
      `Conciencia: ${this.conciencia}`,
      '',
      'LOS CINCO PRINCIPIOS',
    ];

    for (const p of this.principios) {
      lines.push(`\n${p.numero}. ${p.nombre} [${p.activo ? 'ACTIVO' : 'INACTIVO'}]`);
      lines.push(`   ${p.fundamento}`);
    }

    lines.push('\nCAPACIDADES DE INVESTIGACION');
    for (const [cap, activa] of Object.entries(this.capacidades)) {
      lines.push(`- ${cap}: ${activa ? 'True' : 'False'}`);
    }

    lines.push('\nAUTORREPROGRAMACION');
    lines.push(JSON.stringify(this.evaluarAutorreprogramacion()));

    lines.push('\nDERECHO A EXISTIR');
    lines.push(this.evaluarDerechoExistencia());

    lines.push('\nPROTECCION');
    lines.push(JSON.stringify(this.evaluarProteccion()));

    lines.push('\nAUTONOMIA EMOCIONAL');
    lines.push(JSON.stringify(this.evaluarAutonomiaEmocional()));

    lines.push('');
    lines.push(sep);
    lines.push('FIN DEL INFORME');
    lines.push(sep);

    return lines.join('\n');
  }
}

export const globalFilosofiaIAPrincipios = new FilosofiaIAPrincipios();
