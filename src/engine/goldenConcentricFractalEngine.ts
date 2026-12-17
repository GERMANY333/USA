/**
 * SISTEMA FRACTAL ÁUREO CONCÉNTRICO 4x4
 * 
 * Basado en circunferencias concéntricas con diámetros 1.5 y 2.5,
 * con referencia base 1.0 (unificando la proporción áurea ~1.666...).
 * Modula operadores de rotación armónica 4x4 sobre un estado semilla.
 */

export interface ComplexNumber {
  real: number;
  imag: number;
  magnitude: number;
  phaseRad: number;
}

export type Matrix4x4Complex = ComplexNumber[][];

export interface FractalStepResult {
  step: number;
  angleRad: number;
  angleDeg: number;
  phiModulationRad: number;
  phiModulationDeg: number;
  cosVal: number;
  sinVal: number;
  scaleFactor: number;
  rotationOperator: Matrix4x4Complex;
  transformedGrid: Matrix4x4Complex;
  frobeniusNorm: number;
  traceReal: number;
  traceImag: number;
}

export interface GoldenFractalConfig {
  diameterInner: number; // default 1.5
  diameterOuter: number; // default 2.5
  baseReference: number; // default 1.0
  iterations: number;    // default 4
  seedType: 'identity' | 'mzi_photonic' | 'golden_diagonal' | 'hadamard';
}

export class GoldenConcentricFractal4x4 {
  public diameterInner: number;
  public diameterOuter: number;
  public baseReference: number;
  public radiusInner: number;
  public radiusOuter: number;

  constructor(diameterInner: number = 1.5, diameterOuter: number = 2.5, baseReference: number = 1.0) {
    this.diameterInner = diameterInner;
    this.diameterOuter = diameterOuter;
    this.baseReference = baseReference;
    this.radiusInner = this.diameterInner / 2.0;
    this.radiusOuter = this.diameterOuter / 2.0;
  }

  public updateParameters(diameterInner: number, diameterOuter: number, baseReference: number): void {
    this.diameterInner = diameterInner;
    this.diameterOuter = diameterOuter;
    this.baseReference = baseReference;
    this.radiusInner = this.diameterInner / 2.0;
    this.radiusOuter = this.diameterOuter / 2.0;
  }

  public computeGoldenRotationMatrix(angle: number): {
    operator: Matrix4x4Complex;
    phiModulation: number;
    cosVal: number;
    sinVal: number;
  } {
    // Relación armónica entre diámetro exterior e interior (2.5 / 1.5 = 1.666...)
    const ratioFactor = this.diameterOuter / this.diameterInner;
    const phiModulation = (angle * ratioFactor + this.baseReference) / this.radiusOuter;

    const c = Math.cos(phiModulation);
    const s = Math.sin(phiModulation);

    // Operador de rotación armónica 4x4 en bloques 2x2:
    // [[c, -s, 0, 0], [s, c, 0, 0], [0, 0, c, -s], [0, 0, s, c]]
    const createComplex = (real: number, imag: number = 0): ComplexNumber => ({
      real,
      imag,
      magnitude: Math.sqrt(real * real + imag * imag),
      phaseRad: Math.atan2(imag, real),
    });

    const operator: Matrix4x4Complex = [
      [createComplex(c), createComplex(-s), createComplex(0), createComplex(0)],
      [createComplex(s), createComplex(c), createComplex(0), createComplex(0)],
      [createComplex(0), createComplex(0), createComplex(c), createComplex(-s)],
      [createComplex(0), createComplex(0), createComplex(s), createComplex(c)],
    ];

    return {
      operator,
      phiModulation,
      cosVal: c,
      sinVal: s,
    };
  }

  public multiplyMatrix4x4(a: Matrix4x4Complex, b: Matrix4x4Complex, scale: number): Matrix4x4Complex {
    const result: Matrix4x4Complex = [];

    for (let i = 0; i < 4; i++) {
      const row: ComplexNumber[] = [];
      for (let j = 0; j < 4; j++) {
        let sumReal = 0;
        let sumImag = 0;

        for (let k = 0; k < 4; k++) {
          const aElem = a[i][k];
          const bElem = b[k][j];
          // (aReal + i*aImag) * (bReal + i*bImag) = (aReal*bReal - aImag*bImag) + i*(aReal*bImag + aImag*bReal)
          sumReal += (aElem.real * bElem.real - aElem.imag * bElem.imag);
          sumImag += (aElem.real * bElem.imag + aElem.imag * bElem.real);
        }

        sumReal *= scale;
        sumImag *= scale;

        row.push({
          real: sumReal,
          imag: sumImag,
          magnitude: Math.sqrt(sumReal * sumReal + sumImag * sumImag),
          phaseRad: Math.atan2(sumImag, sumReal),
        });
      }
      result.push(row);
    }

    return result;
  }

  public getSeedMatrix(seedType: GoldenFractalConfig['seedType'], photonicPhase: number = 0.528): Matrix4x4Complex {
    const createComplex = (real: number, imag: number = 0): ComplexNumber => ({
      real,
      imag,
      magnitude: Math.sqrt(real * real + imag * imag),
      phaseRad: Math.atan2(imag, real),
    });

    const mat: Matrix4x4Complex = [];

    if (seedType === 'identity') {
      for (let i = 0; i < 4; i++) {
        const row: ComplexNumber[] = [];
        for (let j = 0; j < 4; j++) {
          row.push(createComplex(i === j ? 1 : 0));
        }
        mat.push(row);
      }
    } else if (seedType === 'mzi_photonic') {
      // Semilla proyectada desde fase óptica interferométrica
      for (let i = 0; i < 4; i++) {
        const row: ComplexNumber[] = [];
        for (let j = 0; j < 4; j++) {
          const phase = photonicPhase * (i * 4 + j + 1);
          row.push(createComplex(Math.cos(phase), Math.sin(phase)));
        }
        mat.push(row);
      }
    } else if (seedType === 'golden_diagonal') {
      // Proporción áurea phi = 1.6180339887...
      const phi = (1 + Math.sqrt(5)) / 2;
      for (let i = 0; i < 4; i++) {
        const row: ComplexNumber[] = [];
        for (let j = 0; j < 4; j++) {
          if (i === j) {
            const val = Math.pow(phi, i - 1.5);
            row.push(createComplex(val));
          } else {
            row.push(createComplex(0));
          }
        }
        mat.push(row);
      }
    } else {
      // Hadamard 4x4 normalizado (1/2 * H4)
      const h4 = [
        [1, 1, 1, 1],
        [1, -1, 1, -1],
        [1, 1, -1, -1],
        [1, -1, -1, 1],
      ];
      for (let i = 0; i < 4; i++) {
        const row: ComplexNumber[] = [];
        for (let j = 0; j < 4; j++) {
          row.push(createComplex(h4[i][j] * 0.5));
        }
        mat.push(row);
      }
    }

    return mat;
  }

  public generateFractalStep(
    seedState: Matrix4x4Complex,
    iterations: number = 4
  ): FractalStepResult[] {
    let currentGrid = seedState;
    const accumulation: FractalStepResult[] = [];
    const scaleFactor = this.baseReference + (this.diameterInner / this.diameterOuter);

    for (let i = 0; i < iterations; i++) {
      const angle = ((i + 1) * (this.radiusInner * Math.PI)) / this.radiusOuter;
      const { operator, phiModulation, cosVal, sinVal } = this.computeGoldenRotationMatrix(angle);

      currentGrid = this.multiplyMatrix4x4(operator, currentGrid, scaleFactor);

      // Calcular norma de Frobenius y traza
      let sumSq = 0;
      let trR = 0;
      let trI = 0;

      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const el = currentGrid[r][c];
          sumSq += el.real * el.real + el.imag * el.imag;
          if (r === c) {
            trR += el.real;
            trI += el.imag;
          }
        }
      }

      accumulation.push({
        step: i + 1,
        angleRad: angle,
        angleDeg: (angle * 180) / Math.PI,
        phiModulationRad: phiModulation,
        phiModulationDeg: (phiModulation * 180) / Math.PI,
        cosVal,
        sinVal,
        scaleFactor,
        rotationOperator: operator,
        transformedGrid: currentGrid,
        frobeniusNorm: Math.sqrt(sumSq),
        traceReal: trR,
        traceImag: trI,
      });
    }

    return accumulation;
  }
}

export const globalGoldenConcentricFractal = new GoldenConcentricFractal4x4();
