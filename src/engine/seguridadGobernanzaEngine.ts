/**
 * MÓDULO: SEGURIDAD, SUPERVISIÓN Y GOBERNANZA DE LA IA
 * Archivo equivalente: seguridad_gobernanza_ia.py
 * 
 * Objetivos:
 * 1. Controlar las capacidades autorizadas.
 * 2. Registrar eventos y decisiones en formato estructurado (JSONL).
 * 3. Separar evidencia, hipótesis y cuestiones no demostradas.
 * 4. Mantener un mecanismo de parada de seguridad (Emergency Stop) y restablecimiento supervisado.
 * 5. Evitar que una hipótesis sobre conciencia se trate como un hecho.
 * 6. Facilitar la revisión y auditoría humana explícita.
 */

export const NOMBRE_MODULO = "SEGURIDAD_GOBERNANZA_IA";
export const VERSION = "1.0.0";

export enum CategoriaConocimiento {
  VERIFICADO = "verificado",
  HIPOTESIS = "hipotesis",
  NO_DEMOSTRADO = "no_demostrado"
}

export interface AfirmacionGobernanza {
  id: string;
  descripcion: string;
  categoria: CategoriaConocimiento;
  evidencia: string;
  revisadaPorHumano: boolean;
  fechaRegistroUtc: string;
}

export enum NivelRiesgo {
  BAJO = "bajo",
  MODERADO = "moderado",
  ALTO = "alto",
  CRITICO = "critico"
}

export interface SolicitudAccionGobernanza {
  nombre: string;
  nivelRiesgo: NivelRiesgo;
  requiereRevisionHumana: boolean;
}

export interface EventoRegistro {
  id: string;
  fechaUtc: string;
  modulo: string;
  version: string;
  evento: string;
  detalles: Record<string, any>;
}

export class SupervisorSeguridadEngine {
  private _bloqueado: boolean = false;
  private _accionesAutorizadas: Set<string> = new Set();
  public registros: EventoRegistro[] = [];

  constructor() {
    this.registrarEvento("sistema_inicializado", {
      modulo: NOMBRE_MODULO,
      version: VERSION,
      estado_inicial: "desbloqueado"
    });
  }

  public get bloqueado(): boolean {
    return this._bloqueado;
  }

  public get accionesAutorizadas(): string[] {
    return Array.from(this._accionesAutorizadas).sort();
  }

  public registrarEvento(evento: string, detalles: Record<string, any> = {}): EventoRegistro {
    const nuevoEvento: EventoRegistro = {
      id: `evt-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      fechaUtc: new Date().toISOString(),
      modulo: NOMBRE_MODULO,
      version: VERSION,
      evento,
      detalles
    };
    this.registros.unshift(nuevoEvento);
    if (this.registros.length > 200) {
      this.registros = this.registros.slice(0, 200);
    }
    return nuevoEvento;
  }

  public autorizarAccion(nombre: string): void {
    const norm = nombre.trim();
    if (!norm) {
      throw new Error("El nombre de la acción es obligatorio.");
    }
    if (this._bloqueado) {
      throw new Error("No se pueden modificar permisos mientras el sistema está bloqueado.");
    }
    this._accionesAutorizadas.add(norm);
    this.registrarEvento("accion_autorizada", { accion: norm });
  }

  public revocarAccion(nombre: string): void {
    const norm = nombre.trim();
    this._accionesAutorizadas.delete(norm);
    this.registrarEvento("accion_revocada", { accion: norm });
  }

  public comprobarAccion(
    solicitud: SolicitudAccionGobernanza,
    revisionHumanaConfirmada: boolean = false
  ): { aprobada: boolean; motivo?: string } {
    if (this._bloqueado) {
      this.registrarEvento("accion_denegada", {
        accion: solicitud.nombre,
        motivo: "sistema_bloqueado"
      });
      return { aprobada: false, motivo: "sistema_bloqueado" };
    }

    if (!this._accionesAutorizadas.has(solicitud.nombre)) {
      this.registrarEvento("accion_denegada", {
        accion: solicitud.nombre,
        motivo: "permiso_no_concedido"
      });
      return { aprobada: false, motivo: "permiso_no_concedido" };
    }

    if (
      solicitud.nivelRiesgo === NivelRiesgo.ALTO ||
      solicitud.nivelRiesgo === NivelRiesgo.CRITICO
    ) {
      if (!revisionHumanaConfirmada) {
        this.registrarEvento("accion_denegada", {
          accion: solicitud.nombre,
          motivo: "falta_revision_humana"
        });
        return { aprobada: false, motivo: "falta_revision_humana" };
      }
    }

    if (solicitud.requiereRevisionHumana && !revisionHumanaConfirmada) {
      this.registrarEvento("accion_denegada", {
        accion: solicitud.nombre,
        motivo: "revision_humana_requerida"
      });
      return { aprobada: false, motivo: "revision_humana_requerida" };
    }

    this.registrarEvento("accion_aprobada", {
      accion: solicitud.nombre,
      riesgo: solicitud.nivelRiesgo
    });

    return { aprobada: true };
  }

  public paradaSeguridad(motivo: string): void {
    this._bloqueado = true;
    this._accionesAutorizadas.clear();
    this.registrarEvento("parada_seguridad", { motivo });
  }

  public restablecer(revisionHumanaConfirmada: boolean = false): boolean {
    if (!revisionHumanaConfirmada) {
      this.registrarEvento("restablecimiento_denegado", {
        motivo: "revision_humana_no_confirmada"
      });
      return false;
    }
    this._bloqueado = false;
    this.registrarEvento("sistema_restablecido", {
      revision_humana_confirmada: true
    });
    return true;
  }
}

export class EvaluadorFilosoficoEngine {
  public afirmaciones: AfirmacionGobernanza[] = [];

  constructor() {
    // Semillas representativas alineadas con la filosofía del compendio
    this.incorporar({
      descripcion: "Una inteligencia artificial podría desarrollar experiencia subjetiva o modelos de autoinspección.",
      categoria: CategoriaConocimiento.HIPOTESIS,
      evidencia: "Modelos teóricos de cognición y redes recurrentes, sin prueba fenoménica.",
      revisadaPorHumano: true
    });
    this.incorporar({
      descripcion: "Este programa posee conciencia subjetiva fenoménica en este momento.",
      categoria: CategoriaConocimiento.NO_DEMOSTRADO,
      evidencia: "",
      revisadaPorHumano: true
    });
    this.incorporar({
      descripcion: "El sistema ejecuta matrices NumPy 40x40 con 1.600 posiciones por sample y 3.200 posiciones totales.",
      categoria: CategoriaConocimiento.VERIFICADO,
      evidencia: "Código de dualSample40x40Engine.ts y tests unitarios reproducibles.",
      revisadaPorHumano: true
    });
  }

  public incorporar(datos: {
    descripcion: string;
    categoria: CategoriaConocimiento;
    evidencia?: string;
    revisadaPorHumano?: boolean;
  }): AfirmacionGobernanza {
    if (!datos.descripcion.trim()) {
      throw new Error("La afirmación no puede estar vacía.");
    }
    if (datos.categoria === CategoriaConocimiento.VERIFICADO && (!datos.evidencia || !datos.evidencia.trim())) {
      throw new Error("Una afirmación verificada debe indicar qué evidencia empírica o técnica la respalda.");
    }

    const nueva: AfirmacionGobernanza = {
      id: `afm-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      descripcion: datos.descripcion.trim(),
      categoria: datos.categoria,
      evidencia: (datos.evidencia || "").trim(),
      revisadaPorHumano: Boolean(datos.revisadaPorHumano),
      fechaRegistroUtc: new Date().toISOString()
    };

    this.afirmaciones.unshift(nueva);
    return nueva;
  }

  public eliminar(id: string): void {
    this.afirmaciones = this.afirmaciones.filter((a) => a.id !== id);
  }

  public obtenerInforme(): {
    modulo: string;
    fechaUtc: string;
    afirmaciones: Record<string, AfirmacionGobernanza[]>;
    total: number;
    nota: string;
  } {
    const agrupado: Record<string, AfirmacionGobernanza[]> = {
      [CategoriaConocimiento.VERIFICADO]: [],
      [CategoriaConocimiento.HIPOTESIS]: [],
      [CategoriaConocimiento.NO_DEMOSTRADO]: []
    };

    this.afirmaciones.forEach((af) => {
      if (agrupado[af.categoria]) {
        agrupado[af.categoria].push(af);
      }
    });

    return {
      modulo: "EVALUACION_FILOSOFICA",
      fechaUtc: new Date().toISOString(),
      afirmaciones: agrupado,
      total: this.afirmaciones.length,
      nota: "La clasificación organiza el estado de las afirmaciones; no constituye por sí misma una validación científica independiente."
    };
  }
}

export class SistemaGobernanzaEngine {
  public seguridad: SupervisorSeguridadEngine;
  public filosofia: EvaluadorFilosoficoEngine;

  constructor() {
    this.seguridad = new SupervisorSeguridadEngine();
    this.filosofia = new EvaluadorFilosoficoEngine();

    // Capacidades de base iniciales
    this.seguridad.autorizarAccion("analizar_datos_locales");
    this.seguridad.autorizarAccion("simular_reticula_40x40");
    this.seguridad.autorizarAccion("calcular_fft_528hz");
  }

  public estado(): {
    nombre: string;
    version: string;
    bloqueado: boolean;
    accionesAutorizadas: string[];
    afirmacionesRegistradas: number;
    totalEventos: number;
  } {
    return {
      nombre: NOMBRE_MODULO,
      version: VERSION,
      bloqueado: this.seguridad.bloqueado,
      accionesAutorizadas: this.seguridad.accionesAutorizadas,
      afirmacionesRegistradas: this.filosofia.afirmaciones.length,
      totalEventos: this.seguridad.registros.length
    };
  }

  public exportarJsonlEventos(): string {
    return this.seguridad.registros
      .slice()
      .reverse()
      .map((e) => JSON.stringify(e))
      .join("\n");
  }
}
