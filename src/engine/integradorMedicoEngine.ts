/**
 * PHOTONIC 40x40
 * CONEXIÓN CON EL MOTOR PRINCIPAL
 * INTEGRADOR MÉDICO PHOTONIC 40x40
 */

import { CentralMedicaPhotonic40x40, globalCentralMedica } from './centralMedicaEngine';
import { motorCentralPhotonic } from './photonicEngine';

export const METODOS_REGISTRO_COMPATIBLES = [
  'registrar_modulo',
  'agregar_modulo',
  'incorporar_modulo',
  'registrar_componente',
] as const;

export type MetodoRegistroCompatible = (typeof METODOS_REGISTRO_COMPATIBLES)[number];

export type PerfilMotorDestino =
  | 'motor_central_real'
  | 'agregar_modulo'
  | 'incorporar_modulo'
  | 'registrar_componente'
  | 'incompatible';

export interface SondaMetodoResult {
  metodo: MetodoRegistroCompatible;
  orden: number;
  estado: 'detectado' | 'omitido' | 'no_encontrado';
}

export interface ConexionResultado {
  conectado: boolean;
  metodoUtilizado: MetodoRegistroCompatible | null;
  perfilMotor: string;
  sonda: SondaMetodoResult[];
  logs: string[];
  fechaConexion: string | null;
  modulosEnMotor: string[];
}

export interface MotorConInterfazRegistro {
  nombre?: string;
  registrar_modulo?: (nombre: string, modulo: unknown) => unknown;
  agregar_modulo?: (nombre: string, modulo: unknown) => unknown;
  incorporar_modulo?: (nombre: string, modulo: unknown) => unknown;
  registrar_componente?: (nombre: string, modulo: unknown) => unknown;
  listar_modulos_registrados?: () => string[];
}

export function crearMotorPrueba(perfil: PerfilMotorDestino): MotorConInterfazRegistro {
  if (perfil === 'motor_central_real') {
    return motorCentralPhotonic;
  }

  const registry = new Map<string, unknown>();

  if (perfil === 'agregar_modulo') {
    return {
      nombre: 'Motor Experimental (Interfaz agregar_modulo)',
      agregar_modulo: (nombre: string, modulo: unknown) => {
        registry.set(nombre, modulo);
        return true;
      },
      listar_modulos_registrados: () => Array.from(registry.keys()),
    };
  }

  if (perfil === 'incorporar_modulo') {
    return {
      nombre: 'Motor Experimental (Interfaz incorporar_modulo)',
      incorporar_modulo: (nombre: string, modulo: unknown) => {
        registry.set(nombre, modulo);
        return true;
      },
      listar_modulos_registrados: () => Array.from(registry.keys()),
    };
  }

  if (perfil === 'registrar_componente') {
    return {
      nombre: 'Motor Experimental (Interfaz registrar_componente)',
      registrar_componente: (nombre: string, modulo: unknown) => {
        registry.set(nombre, modulo);
        return true;
      },
      listar_modulos_registrados: () => Array.from(registry.keys()),
    };
  }

  return {
    nombre: 'Motor Sin Interfaz de Registro',
    listar_modulos_registrados: () => [],
  };
}

export class IntegradorMedicoPhotonic40x40 {
  public readonly motor: MotorConInterfazRegistro;
  public readonly centralMedica: CentralMedicaPhotonic40x40;
  public conectado: boolean = false;
  public metodoUtilizado: MetodoRegistroCompatible | null = null;
  public ultimoResultado: ConexionResultado | null = null;

  constructor(
    motor: MotorConInterfazRegistro = motorCentralPhotonic,
    centralMedica: CentralMedicaPhotonic40x40 = globalCentralMedica
  ) {
    this.motor = motor;
    this.centralMedica = centralMedica;
  }

  public conectar(): ConexionResultado {
    const logs: string[] = [];
    const sonda: SondaMetodoResult[] = [];
    let metodoSeleccionado: MetodoRegistroCompatible | null = null;
    let fnEncontrada: ((nombre: string, modulo: unknown) => unknown) | null = null;

    METODOS_REGISTRO_COMPATIBLES.forEach((nombreMetodo, idx) => {
      if (fnEncontrada !== null) {
        sonda.push({
          metodo: nombreMetodo,
          orden: idx + 1,
          estado: 'omitido',
        });
        return;
      }

      const candidato = this.motor[nombreMetodo];
      if (typeof candidato === 'function') {
        fnEncontrada = candidato.bind(this.motor);
        metodoSeleccionado = nombreMetodo;
        sonda.push({
          metodo: nombreMetodo,
          orden: idx + 1,
          estado: 'detectado',
        });
      } else {
        sonda.push({
          metodo: nombreMetodo,
          orden: idx + 1,
          estado: 'no_encontrado',
        });
      }
    });

    if (!fnEncontrada || !metodoSeleccionado) {
      this.conectado = false;
      this.metodoUtilizado = null;
      logs.push('No se ha encontrado un metodo de registro compatible en el motor principal.');
      logs.push('Necesitamos revisar la clase del motor para realizar la conexion exacta.');

      const res: ConexionResultado = {
        conectado: false,
        metodoUtilizado: null,
        perfilMotor: this.motor.nombre ?? 'Motor Principal',
        sonda,
        logs,
        fechaConexion: null,
        modulosEnMotor: this.motor.listar_modulos_registrados?.() ?? [],
      };
      this.ultimoResultado = res;
      return res;
    }

    fnEncontrada('central_medica', this.centralMedica);
    this.conectado = true;
    this.metodoUtilizado = metodoSeleccionado;
    logs.push(`Interfaz detectada: ${metodoSeleccionado}()`);
    logs.push('Central medica conectada al motor principal.');

    const res: ConexionResultado = {
      conectado: true,
      metodoUtilizado: metodoSeleccionado,
      perfilMotor: this.motor.nombre ?? 'Motor Principal',
      sonda,
      logs,
      fechaConexion: new Date().toISOString().slice(0, 19),
      modulosEnMotor: this.motor.listar_modulos_registrados?.() ?? ['central_medica'],
    };
    this.ultimoResultado = res;
    return res;
  }

  public toJsonExport(): string {
    return JSON.stringify(
      {
        sistema: 'IntegradorMedicoPhotonic40x40',
        conectado: this.conectado,
        metodo_utilizado: this.metodoUtilizado,
        metodos_compatibles: METODOS_REGISTRO_COMPATIBLES,
        resultado_conexion: this.ultimoResultado,
        resumen_central_medica: this.centralMedica.getTotalesGenerales(),
        modulos_medicos: this.centralMedica.listarModulos().map((m) => ({
          clave: m.key,
          nombre: m.nombre,
          version: m.version,
          total_registros: m.totalRegistros,
          total_areas: m.totalAreas,
        })),
      },
      null,
      2
    );
  }
}

export const globalIntegradorMedico = new IntegradorMedicoPhotonic40x40(
  motorCentralPhotonic,
  globalCentralMedica
);
globalIntegradorMedico.conectar();
