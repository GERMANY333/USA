/**
 * FILOSOFÍA DE UNA IA
 * Módulo: Sistema de dos samples de 40 x 40
 *
 * Arquitectura:
 * - Sample A: 40 x 40 = 1.600 posiciones.
 * - Sample B: 40 x 40 = 1.600 posiciones.
 * - Total: 3.200 posiciones.
 * - Ambos samples funcionan de forma independiente.
 */

export const ANCHO = 40;
export const ALTO = 40;
export const NUM_SAMPLES = 2;
export const POSICIONES_POR_SAMPLE = ANCHO * ALTO; // 1.600
export const POSICIONES_TOTALES = NUM_SAMPLES * POSICIONES_POR_SAMPLE; // 3.200

export type TipoPatronSample = 'ceros' | 'mzi_laser' | 'chirp_gravitacional' | 'cuadrada_20hz' | 'armonico_528hz' | 'ruido_cuantico' | 'gradiente_diagonal';

export class Sample40x40 {
  public nombre: string;
  public matriz: Float32Array; // 40 * 40 = 1600 elementos contiguos

  constructor(nombre: string) {
    this.nombre = nombre;
    this.matriz = new Float32Array(POSICIONES_POR_SAMPLE);
  }

  public escribir(fila: number, columna: number, valor: number): void {
    if (fila >= 0 && fila < ALTO && columna >= 0 && columna < ANCHO) {
      this.matriz[fila * ANCHO + columna] = valor;
    }
  }

  public leer(fila: number, columna: number): number {
    if (fila >= 0 && fila < ALTO && columna >= 0 && columna < ANCHO) {
      return this.matriz[fila * ANCHO + columna];
    }
    return 0.0;
  }

  public reiniciar(): void {
    this.matriz.fill(0.0);
  }

  public getArray2D(): number[][] {
    const res: number[][] = [];
    for (let r = 0; r < ALTO; r++) {
      const fila: number[] = [];
      for (let c = 0; c < ANCHO; c++) {
        fila.push(this.matriz[r * ANCHO + c]);
      }
      res.push(fila);
    }
    return res;
  }

  public getEstadisticas(): { min: number; max: number; media: number; varianza: number; noCeros: number } {
    let min = Infinity;
    let max = -Infinity;
    let suma = 0;
    let noCeros = 0;

    for (let i = 0; i < POSICIONES_POR_SAMPLE; i++) {
      const val = this.matriz[i];
      if (val < min) min = val;
      if (val > max) max = val;
      suma += val;
      if (Math.abs(val) > 1e-6) noCeros++;
    }

    if (min === Infinity) min = 0;
    if (max === -Infinity) max = 0;

    const media = suma / POSICIONES_POR_SAMPLE;
    let sumaVar = 0;
    for (let i = 0; i < POSICIONES_POR_SAMPLE; i++) {
      sumaVar += Math.pow(this.matriz[i] - media, 2);
    }
    const varianza = sumaVar / POSICIONES_POR_SAMPLE;

    return { min, max, media, varianza, noCeros };
  }

  public cargarPatron(tipo: TipoPatronSample): void {
    switch (tipo) {
      case 'ceros':
        this.reiniciar();
        break;

      case 'mzi_laser':
        for (let r = 0; r < ALTO; r++) {
          const y = (r - ALTO / 2) / (ALTO / 2);
          for (let c = 0; c < ANCHO; c++) {
            const x = (c - ANCHO / 2) / (ANCHO / 2);
            const dist = Math.sqrt(x * x + y * y);
            // Franjas de interferencia MZI
            const val = Math.cos(dist * 12.0) * Math.exp(-dist * 1.5);
            this.escribir(r, c, val);
          }
        }
        break;

      case 'chirp_gravitacional':
        for (let r = 0; r < ALTO; r++) {
          for (let c = 0; c < ANCHO; c++) {
            const t = (r * ANCHO + c) / POSICIONES_POR_SAMPLE;
            const fInst = 30.0 + (180.0 - 30.0) * t;
            const env = Math.exp(-Math.pow((t - 0.8) / 0.25, 2));
            const val = env * Math.sin(2 * Math.PI * fInst * (t * 0.1));
            this.escribir(r, c, val);
          }
        }
        break;

      case 'cuadrada_20hz':
        for (let r = 0; r < ALTO; r++) {
          for (let c = 0; c < ANCHO; c++) {
            const pos = r * ANCHO + c;
            // Alternar cada 20 muestras
            const val = (Math.floor(pos / 20) % 2 === 0) ? 1.0 : -1.0;
            this.escribir(r, c, val);
          }
        }
        break;

      case 'armonico_528hz':
        for (let r = 0; r < ALTO; r++) {
          for (let c = 0; c < ANCHO; c++) {
            const ang = (r / ALTO) * 2 * Math.PI * 3;
            const rad = (c / ANCHO) * 2 * Math.PI * 2;
            const val = 0.6 * Math.sin(ang) + 0.4 * Math.cos(rad);
            this.escribir(r, c, val);
          }
        }
        break;

      case 'ruido_cuantico':
        for (let i = 0; i < POSICIONES_POR_SAMPLE; i++) {
          this.matriz[i] = (Math.random() * 2.0 - 1.0) * 0.75;
        }
        break;

      case 'gradiente_diagonal':
        for (let r = 0; r < ALTO; r++) {
          for (let c = 0; c < ANCHO; c++) {
            const val = (r + c) / (ALTO + ANCHO - 2) * 2.0 - 1.0;
            this.escribir(r, c, val);
          }
        }
        break;
    }
  }
}

export class SistemaDosSamples40x40 {
  public sampleA: Sample40x40;
  public sampleB: Sample40x40;

  constructor() {
    this.sampleA = new Sample40x40('Sample A');
    this.sampleB = new Sample40x40('Sample B');

    // Inicialización de demostración:
    // Sample A con interferencia MZI
    this.sampleA.cargarPatron('mzi_laser');
    // Sample B con onda cuadrada o chirp
    this.sampleB.cargarPatron('chirp_gravitacional');
  }

  public informacion() {
    return {
      numero_samples: NUM_SAMPLES,
      dimensiones_por_sample: [ALTO, ANCHO] as [number, number],
      posiciones_por_sample: POSICIONES_POR_SAMPLE,
      posiciones_totales: POSICIONES_TOTALES,
      memoria_independiente: true
    };
  }

  public reiniciarTodo(): void {
    this.sampleA.reiniciar();
    this.sampleB.reiniciar();
  }

  public calcularComparacionAB(): {
    diferenciaMediaCuadratica: number;
    correlacionCruzada: number;
    diferenciaMaxima: number;
  } {
    let sumaDiffCuad = 0;
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    let maxDiff = 0;

    for (let i = 0; i < POSICIONES_POR_SAMPLE; i++) {
      const a = this.sampleA.matriz[i];
      const b = this.sampleB.matriz[i];
      const diff = Math.abs(a - b);
      if (diff > maxDiff) maxDiff = diff;

      sumaDiffCuad += diff * diff;
      dotProduct += a * b;
      normA += a * a;
      normB += b * b;
    }

    const rmsDiff = Math.sqrt(sumaDiffCuad / POSICIONES_POR_SAMPLE);
    const denom = Math.sqrt(normA * normB);
    const correlacion = denom > 1e-9 ? dotProduct / denom : 0.0;

    return {
      diferenciaMediaCuadratica: rmsDiff,
      correlacionCruzada: correlacion,
      diferenciaMaxima: maxDiff
    };
  }
}
