/**
 * PHOTONIC 40x40
 * MODULO 27: SUBJETIVIDAD Y PODER
 * Implementación TypeScript exacta de modulo_27_subjetividad_y_poder.py
 */

export interface CentroGravedad27 {
  centro: number;
  valor: number;
}

export interface Photonic27Resultado {
  centros: number;
  dimension: number;
  subjetividad: number;
  poder: number;
  equilibrio: number;
  fecha: string;
}

export class Photonic27 {
  public centros: CentroGravedad27[];
  public subjetividad: number = 0.0;
  public poder: number = 0.0;
  public resultado: Photonic27Resultado | null = null;

  constructor() {
    this.centros = Array.from({ length: 26 }, (_, i) => ({
      centro: i + 1,
      valor: 0.0,
    }));
  }

  public evaluar(subjetividad: number, poder: number): Photonic27Resultado {
    // Valores normalizados entre 0 y 1
    this.subjetividad = Math.max(0, Math.min(1, Number(subjetividad) || 0));
    this.poder = Math.max(0, Math.min(1, Number(poder) || 0));

    const diferencia = Math.abs(this.subjetividad - this.poder);
    const equilibrio = Number((1 - diferencia).toFixed(6));

    // Distribuir acoplamiento armónico ligero en los 26 centros para visualización
    this.centros = this.centros.map((c, idx) => {
      const angulo = (idx / 26) * Math.PI * 2;
      const proj =
        0.5 * this.subjetividad * (0.5 + 0.5 * Math.cos(angulo)) +
        0.5 * this.poder * (0.5 + 0.5 * Math.sin(angulo));
      return {
        centro: c.centro,
        valor: Number((proj * equilibrio + (1 - equilibrio) * Math.abs(this.subjetividad - this.poder) * 0.4).toFixed(4)),
      };
    });

    this.resultado = {
      centros: 26,
      dimension: 27,
      subjetividad: Number(this.subjetividad.toFixed(4)),
      poder: Number(this.poder.toFixed(4)),
      equilibrio: Number(equilibrio.toFixed(4)),
      fecha: new Date().toISOString(),
    };

    return this.resultado;
  }

  public formatVisualizacion(): string {
    const sep = '='.repeat(45);
    const lines: string[] = [
      sep,
      '       PHOTONIC 40x40',
      '     DIMENSION 27',
      sep,
      '',
      'ESTRUCTURA:',
      '26 centros de gravedad',
      ...this.centros.map((c) => `Centro ${String(c.centro).padStart(2, '0')} (valor: ${c.valor.toFixed(3)})`),
      '',
      'DIMENSION 27:',
      'Subjetividad individual',
      'Influencia y relacion de poder',
    ];

    if (this.resultado) {
      lines.push(`centros: ${this.resultado.centros}`);
      lines.push(`dimension: ${this.resultado.dimension}`);
      lines.push(`subjetividad: ${this.resultado.subjetividad}`);
      lines.push(`poder: ${this.resultado.poder}`);
      lines.push(`equilibrio: ${this.resultado.equilibrio}`);
      lines.push(`fecha: ${this.resultado.fecha}`);
    }

    lines.push('');
    lines.push(sep);
    return lines.join('\n');
  }

  public toJsonExport(): string {
    return JSON.stringify(this.resultado ?? {}, null, 4);
  }
}

export const globalPhotonic27 = new Photonic27();
