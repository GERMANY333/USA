/**
 * SISTEMA 33 RESONANCIA — Motor de 33 Nodos & Qubit 7-Bit
 * 
 * Arquitectura:
 * - 7 Centros Energéticos (Frecuencias Solfeggio principales: 396, 417, 528, 639, 741, 852, 963 Hz)
 * - 26 Centros de Gravedad (Estructura de tensión espacial 26D centrada en 528 Hz)
 * - Trama de 7 bits [b0, b1, b2, CENTRO, b4, b5, b6]
 * - Los 6 bits del perímetro encriptan el bit central (posición 3)
 * - Mapeo a Qubit Cuántico |psi> = alpha|0> + beta|1> en la Esfera de Bloch
 * - Estado neutro 'C': (bit_centro == 1 && paridad_perimetro == 0) -> Dos unos que equivalen a 0 sin colapso
 */

export interface NodoResonancia {
  id: number;
  tipo: 'energia' | 'gravedad';
  nombre: string;
  frecuenciaBaseHz: number;
  faseRad: number;
  amplitudComplejaReal: number;
  amplitudComplejaImag: number;
  magnitud: number;
}

export interface Resultado33Resonancia {
  trama7bits: number[];
  perimetro6bits: number[];
  bitCentro: number;
  pesoEncriptacion: number; // 0 a 63
  paridadLados: number;     // 0 o 1
  thetaRad: number;         // [0, pi]
  thetaDeg: number;         // [0, 180]
  phiRad: number;           // 0 o pi
  alpha: number;            // cos(theta / 2)
  betaReal: number;         // cos(phi) * sin(theta / 2)
  betaImag: number;         // sin(phi) * sin(theta / 2)
  probabilidadEstado0: number; // |alpha|^2
  probabilidadEstado1: number; // |beta|^2
  estadoCNeutroActivo: boolean; // bit_centro == 1 && paridad == 0
  nodos: NodoResonancia[];
  resumenResonancia: {
    energiaMedia7: { real: number; imag: number; magnitud: number };
    gravedadMedia26: { real: number; imag: number; magnitud: number };
    frecuenciaPromedioTotalHz: number;
  };
}

export class Sistema33Resonancia {
  public readonly centrosGravedad: number = 26;
  public readonly centrosEnergia: number = 7;
  public readonly totalNodos: number = 33;
  public readonly frecuenciasEnergia: number[] = [396, 417, 528, 639, 741, 852, 963];
  public readonly nombresEnergia: string[] = [
    'Raíz (396 Hz - UT)',
    'Sacro (417 Hz - RE)',
    'Plexo Solar (528 Hz - MI)',
    'Corazón (639 Hz - FA)',
    'Garganta (741 Hz - SOL)',
    'Tercer Ojo (852 Hz - LA)',
    'Corona (963 Hz - SI)',
  ];
  public readonly matrizNodosBase: number[];

  constructor() {
    this.matrizNodosBase = new Array(this.totalNodos).fill(0);
    this.inicializarNodos();
  }

  private inicializarNodos(): void {
    // 7 Centros Energéticos
    for (let i = 0; i < this.centrosEnergia; i++) {
      this.matrizNodosBase[i] = this.frecuenciasEnergia[i];
    }

    // 26 Centros de Gravedad (Gradiente armónico espacial 26D basado en eje complejo y 528 Hz)
    for (let j = 0; j < this.centrosGravedad; j++) {
      this.matrizNodosBase[this.centrosEnergia + j] = 528.0 * (1.0 + (j - 13) / 26.0);
    }
  }

  public procesarByte7Bits(trama7bits: number[]): Resultado33Resonancia {
    if (trama7bits.length !== 7) {
      throw new Error('La trama debe contener exactamente 7 bits.');
    }

    // Separar los 6 bits perimetrales del bit central (índice 3)
    const perimetro6bits = [
      trama7bits[0],
      trama7bits[1],
      trama7bits[2],
      trama7bits[4],
      trama7bits[5],
      trama7bits[6],
    ];
    const bitCentro = trama7bits[3];

    // Paridad y peso decimal del perímetro (Campo de contención)
    const paridadLados = perimetro6bits.reduce((acc, b) => acc + b, 0) % 2;
    const pesoEncriptacion = perimetro6bits.reduce(
      (acc, b, idx) => acc + b * Math.pow(2, idx),
      0
    ); // 0 a 63

    // 1. Mapeo a Qubit Cuántico: |psi> = alpha|0> + beta|1>
    const thetaRad = (pesoEncriptacion / 63.0) * Math.PI;
    const phiRad = paridadLados === 1 ? Math.PI : 0.0;

    const alpha = Math.cos(thetaRad / 2.0);
    const sinHalfTheta = Math.sin(thetaRad / 2.0);
    const betaReal = Math.cos(phiRad) * sinHalfTheta;
    const betaImag = Math.sin(phiRad) * sinHalfTheta;

    const probabilidadEstado0 = Math.pow(alpha, 2);
    const probabilidadEstado1 = Math.pow(betaReal, 2) + Math.pow(betaImag, 2);

    // 2. Lógica del estado neutro 'C' (Dos unos que equivalen a 0 sin colapso)
    const estadoCNeutroActivo = bitCentro === 1 && paridadLados === 0;

    // 3. Mapeo de resonancia sobre los 33 nodos
    // fase_sistema = exp(i * theta) * matriz_nodos
    const cosTheta = Math.cos(thetaRad);
    const sinTheta = Math.sin(thetaRad);

    const nodos: NodoResonancia[] = [];
    let sumRealEnergia = 0;
    let sumImagEnergia = 0;
    let sumRealGravedad = 0;
    let sumImagGravedad = 0;
    let sumFreqTotal = 0;

    for (let k = 0; k < this.totalNodos; k++) {
      const freq = this.matrizNodosBase[k];
      sumFreqTotal += freq;
      const real = freq * cosTheta;
      const imag = freq * sinTheta;
      const mag = freq; // |exp(i * theta) * freq| = freq
      const isEnergia = k < this.centrosEnergia;

      if (isEnergia) {
        sumRealEnergia += real;
        sumImagEnergia += imag;
      } else {
        sumRealGravedad += real;
        sumImagGravedad += imag;
      }

      nodos.push({
        id: k,
        tipo: isEnergia ? 'energia' : 'gravedad',
        nombre: isEnergia
          ? this.nombresEnergia[k]
          : `Nodo 26D Gravedad #${k - this.centrosEnergia + 1} (${freq.toFixed(1)} Hz)`,
        frecuenciaBaseHz: freq,
        faseRad: thetaRad,
        amplitudComplejaReal: real,
        amplitudComplejaImag: imag,
        magnitud: mag,
      });
    }

    const energiaMediaReal = sumRealEnergia / this.centrosEnergia;
    const energiaMediaImag = sumImagEnergia / this.centrosEnergia;
    const gravedadMediaReal = sumRealGravedad / this.centrosGravedad;
    const gravedadMediaImag = sumImagGravedad / this.centrosGravedad;

    return {
      trama7bits: [...trama7bits],
      perimetro6bits,
      bitCentro,
      pesoEncriptacion,
      paridadLados,
      thetaRad,
      thetaDeg: (thetaRad * 180) / Math.PI,
      phiRad,
      alpha,
      betaReal,
      betaImag,
      probabilidadEstado0,
      probabilidadEstado1,
      estadoCNeutroActivo,
      nodos,
      resumenResonancia: {
        energiaMedia7: {
          real: energiaMediaReal,
          imag: energiaMediaImag,
          magnitud: Math.sqrt(energiaMediaReal * energiaMediaReal + energiaMediaImag * energiaMediaImag),
        },
        gravedadMedia26: {
          real: gravedadMediaReal,
          imag: gravedadMediaImag,
          magnitud: Math.sqrt(gravedadMediaReal * gravedadMediaReal + gravedadMediaImag * gravedadMediaImag),
        },
        frecuenciaPromedioTotalHz: sumFreqTotal / this.totalNodos,
      },
    };
  }
}

export const globalSistema33Resonancia = new Sistema33Resonancia();
