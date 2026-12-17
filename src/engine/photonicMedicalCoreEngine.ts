/**
 * PHOTONIC 40x40
 * INTEGRACIÓN MÉDICA CON GEMINI
 * PHOTONIC MEDICAL CORE 1.0
 */

import {
  CentralMedicaPhotonic40x40,
  MODULO_CENTRAL_KEYS,
  ModuloCentralKey,
  ModuloCentralAdapter,
  RegistroUnificadoCentral,
  globalCentralMedica,
} from './centralMedicaEngine';

export interface ContextoMedicoGemini {
  sistema: string;
  version: string;
  consulta: string;
  modulos_medicos: Partial<Record<ModuloCentralKey, RegistroUnificadoCentral[]>>;
}

export interface InteraccionMedicaGemini {
  id: string;
  fecha: string;
  consulta: string;
  respuesta: string;
  modulosConsultados: ModuloCentralKey[];
  totalRegistrosContexto: number;
  modelo: string;
}

export class PhotonicMedicalCore {
  public readonly nombre = 'Photonic 40x40';
  public readonly version = 'Medical Core 1.0';
  public readonly modulos: Record<ModuloCentralKey, ModuloCentralAdapter>;
  public historial: InteraccionMedicaGemini[] = [];

  constructor(central: CentralMedicaPhotonic40x40 = globalCentralMedica) {
    this.modulos = central.modulos;
  }

  public listarModulos(): ModuloCentralKey[] {
    return [...MODULO_CENTRAL_KEYS];
  }

  public consultarModulo(nombre: ModuloCentralKey): string {
    const modulo = this.modulos[nombre];
    if (!modulo) {
      return 'Modulo no encontrado';
    }
    return modulo.formatMostrarTodo();
  }

  public recopilarConocimientos(
    consulta: string
  ): Partial<Record<ModuloCentralKey, RegistroUnificadoCentral[]>> {
    const resultados: Partial<Record<ModuloCentralKey, RegistroUnificadoCentral[]>> = {};
    const texto = consulta.trim().toLowerCase();
    const tokens = texto
      .split(/\s+/)
      .map((t) => t.replace(/[.,;:?!¿¡()[\]{}"']/g, ''))
      .filter((t) => t.length >= 3);

    for (const key of MODULO_CENTRAL_KEYS) {
      const modulo = this.modulos[key];
      let coincidencias: RegistroUnificadoCentral[] = [];

      if (texto && modulo.areas.includes(texto)) {
        coincidencias = modulo.consultarConocimientos(texto);
      } else {
        const todos = modulo.consultarConocimientos();
        if (tokens.length === 0) {
          coincidencias = todos;
        } else {
          coincidencias = todos.filter((reg) => {
            const haystack = `${reg.area} ${reg.tema} ${reg.descripcion} ${reg.categoria} ${reg.fuente} ${reg.nivel_evidencia}`.toLowerCase();
            return tokens.some((tok) => haystack.includes(tok));
          });
        }
      }

      if (coincidencias.length > 0) {
        resultados[key] = coincidencias;
      }
    }

    return resultados;
  }

  public prepararContexto(consulta: string): ContextoMedicoGemini {
    const conocimientos = this.recopilarConocimientos(consulta);
    return {
      sistema: this.nombre,
      version: this.version,
      consulta,
      modulos_medicos: conocimientos,
    };
  }

  public registrarInteraccion(
    consulta: string,
    respuesta: string,
    modulosConsultados: ModuloCentralKey[],
    totalRegistrosContexto: number,
    modelo: string
  ): InteraccionMedicaGemini {
    const entry: InteraccionMedicaGemini = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      fecha: new Date().toISOString().slice(0, 19),
      consulta,
      respuesta,
      modulosConsultados,
      totalRegistrosContexto,
      modelo,
    };
    this.historial.unshift(entry);
    return entry;
  }

  public async consultarGemini(consulta: string): Promise<{
    interaccion: InteraccionMedicaGemini;
    contexto: ContextoMedicoGemini;
  }> {
    const trimmed = consulta.trim();
    if (!trimmed) {
      throw new Error('La consulta médica científica no puede estar vacía.');
    }

    const contexto = this.prepararContexto(trimmed);
    const modulosConsultados = Object.keys(contexto.modulos_medicos) as ModuloCentralKey[];
    const totalRegistrosContexto = Object.values(contexto.modulos_medicos).reduce(
      (acc, list) => acc + (list?.length ?? 0),
      0
    );

    const response = await fetch('/api/medical/consultar-gemini', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        consulta: trimmed,
        contexto,
      }),
    });

    const data = await response.json();
    if (!response.ok || !data?.success) {
      throw new Error(data?.error || `Error HTTP ${response.status}`);
    }

    const interaccion = this.registrarInteraccion(
      trimmed,
      data.respuesta,
      modulosConsultados,
      totalRegistrosContexto,
      data.model || 'gemini-4-hydrogen'
    );

    return { interaccion, contexto };
  }

  public toJsonExport(): string {
    return JSON.stringify(
      {
        sistema: this.nombre,
        version: this.version,
        modulos_conectados: this.listarModulos(),
        fecha_exportacion: new Date().toISOString(),
        total_interacciones: this.historial.length,
        historial: this.historial,
      },
      null,
      2
    );
  }
}

export const globalPhotonicMedicalCore = new PhotonicMedicalCore(globalCentralMedica);
