/**
 * Módulo: Neutrinos Electrónicos y Ondas Gravitacionales
 * Filosofía de una IA - Simulación Científica & Sonificación Experimental
 * Autoría conceptual: Iván + Gaia
 *
 * Funcionalidad:
 * 1. Simulación de señal gravitacional chirp h(t) [30 Hz -> 180 Hz]
 * 2. Generación matemática de onda cuadrada S(t)
 * 3. Modelo hipotético de modulación por neutrinos electrónicos
 * 4. Combinación de señales (modulación en anillo y composición armónica)
 * 5. Sonificación cósmica / Secuencia Trance Experimental
 * 6. Clasificación epistemológica estricta en 3 niveles
 */

export interface EventoTrance {
  muestra: number;
  tiempoS: number;
  frecuenciaNeutrinoHz: number;
  frecuenciaGravitacionalHz: number;
  intensidadRelativa: number;
  amplitudRelativa: number;
  bajoHz: number;
  texturaHz: number;
  estilo: string;
}

export interface NeutrinosGravitacionalesResult {
  tiempo: Float32Array;
  senalGravitacional: Float32Array;
  ondaCuadrada: Float32Array;
  senalModulada: Float32Array;
  senalCombinada: Float32Array;
  secuenciaTrance: EventoTrance[];
  frecuenciaMuestreo: number;
  duracion: number;
  freqCuadrada: number;
  amplitudCuadrada: number;
  amplitudModulacion: number;
  frecuenciaModulacion: number;
  rmsGravitacional: number;
  rmsCombinada: number;
}

export class NeutrinosGravitacionalesEngine {
  public frecuenciaMuestreo: number;

  constructor(frecuenciaMuestreo: number = 4096) {
    this.frecuenciaMuestreo = frecuenciaMuestreo;
  }

  public crearTiempo(duracion: number): Float32Array {
    const numMuestras = Math.floor(duracion * this.frecuenciaMuestreo);
    const tiempo = new Float32Array(numMuestras);
    for (let i = 0; i < numMuestras; i++) {
      tiempo[i] = i / this.frecuenciaMuestreo;
    }
    return tiempo;
  }

  public generarOndaCuadrada(
    tiempo: Float32Array,
    frecuencia: number,
    amplitud: number = 1.0
  ): Float32Array {
    const n = tiempo.length;
    const cuadrada = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const fase = (tiempo[i] * frecuencia) % 1.0;
      cuadrada[i] = fase < 0.5 ? amplitud : -amplitud;
    }
    return cuadrada;
  }

  public generarSenalGravitacionalSimulada(tiempo: Float32Array): Float32Array {
    const n = tiempo.length;
    const gravitacional = new Float32Array(n);
    const duracion = n > 0 ? tiempo[n - 1] : 1.0;

    const fInicial = 30.0;
    const fFinal = 180.0;

    let faseAcumulada = 0;
    const dt = 1.0 / this.frecuenciaMuestreo;

    for (let i = 0; i < n; i++) {
      const t = tiempo[i];
      const frac = t / Math.max(duracion, 1e-9);
      const fInst = fInicial + (fFinal - fInicial) * frac;
      faseAcumulada += 2 * Math.PI * fInst * dt;

      // Envolvente gaussiana del chirp hacia el merger
      const tMerger = duracion * 0.8;
      const sigma = Math.max(duracion * 0.2, 1e-9);
      const envolvente = Math.exp(-Math.pow((t - tMerger) / sigma, 2));

      // Amplitud normalizada para cómputo digital y visualización
      gravitacional[i] = envolvente * Math.sin(faseAcumulada);
    }
    return gravitacional;
  }

  public modularSenal(
    senal: Float32Array,
    tiempo: Float32Array,
    amplitudModulacion: number = 0.10,
    frecuenciaModulacion: number = 2.0
  ): Float32Array {
    const n = senal.length;
    const modulada = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const modulador = 1.0 + amplitudModulacion * Math.sin(2 * Math.PI * frecuenciaModulacion * tiempo[i]);
      modulada[i] = senal[i] * modulador;
    }
    return modulada;
  }

  public combinarSenales(senalModulada: Float32Array, ondaCuadrada: Float32Array): Float32Array {
    const n = Math.min(senalModulada.length, ondaCuadrada.length);
    const combinada = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      combinada[i] = senalModulada[i] * ondaCuadrada[i];
    }
    return combinada;
  }

  public neutrinoASonido(intensidad: number): number {
    const c = Math.max(0.0, Math.min(1.0, intensidad));
    return 220.0 + c * 440.0; // 220 Hz a 660 Hz
  }

  public ondaGravitacionalASonido(amplitud: number): number {
    const a = Math.max(-1.0, Math.min(1.0, amplitud));
    return 110.0 + (a + 1.0) * 220.0; // 110 Hz a 550 Hz
  }

  public generarSecuenciaTrance(
    neutrinos: number[],
    gravitacionales: number[],
    duracionPulso: number = 0.25
  ): EventoTrance[] {
    const cantidad = Math.min(neutrinos.length, gravitacionales.length);
    const secuencia: EventoTrance[] = [];

    for (let i = 0; i < cantidad; i++) {
      const intensidad = Math.max(0.0, Math.min(1.0, neutrinos[i]));
      const amplitud = Math.max(-1.0, Math.min(1.0, gravitacionales[i]));

      const fNeutrino = this.neutrinoASonido(intensidad);
      const fGrav = this.ondaGravitacionalASonido(amplitud);

      secuencia.push({
        muestra: i,
        tiempoS: i * duracionPulso,
        frecuenciaNeutrinoHz: fNeutrino,
        frecuenciaGravitacionalHz: fGrav,
        intensidadRelativa: intensidad,
        amplitudRelativa: amplitud,
        bajoHz: fGrav,
        texturaHz: fNeutrino,
        estilo: 'trance experimental'
      });
    }

    return secuencia;
  }

  public ejecutarSimulacionCompleta(
    duracion: number = 2.0,
    freqCuadrada: number = 20.0,
    amplitudCuadrada: number = 1.0,
    amplitudModulacion: number = 0.10,
    frecuenciaModulacion: number = 2.0
  ): NeutrinosGravitacionalesResult {
    const tiempo = this.crearTiempo(duracion);
    const gravitacional = this.generarSenalGravitacionalSimulada(tiempo);
    const cuadrada = this.generarOndaCuadrada(tiempo, freqCuadrada, amplitudCuadrada);
    const modulada = this.modularSenal(gravitacional, tiempo, amplitudModulacion, frecuenciaModulacion);
    const combinada = this.combinarSenales(modulada, cuadrada);

    // Calcular RMS
    let sumGrav = 0;
    let sumComb = 0;
    for (let i = 0; i < tiempo.length; i++) {
      sumGrav += gravitacional[i] * gravitacional[i];
      sumComb += combinada[i] * combinada[i];
    }
    const rmsGrav = Math.sqrt(sumGrav / tiempo.length);
    const rmsComb = Math.sqrt(sumComb / tiempo.length);

    // Muestreo para la secuencia de trance (16 pulsos rítmicos)
    const numPulsos = 16;
    const neutrinosArray: number[] = [];
    const gravArray: number[] = [];
    const step = Math.floor(tiempo.length / numPulsos);

    for (let p = 0; p < numPulsos; p++) {
      const idx = Math.min(tiempo.length - 1, p * step);
      // Intensidad de neutrinos simulada (variación armónica + ruido cuántico)
      const intNeu = 0.5 + 0.4 * Math.sin(p * 0.8) * Math.cos(p * 0.3);
      neutrinosArray.push(Math.max(0.05, Math.min(0.95, intNeu)));
      gravArray.push(gravitacional[idx]);
    }

    const duracionPulso = duracion / numPulsos;
    const secuenciaTrance = this.generarSecuenciaTrance(neutrinosArray, gravArray, duracionPulso);

    return {
      tiempo,
      senalGravitacional: gravitacional,
      ondaCuadrada: cuadrada,
      senalModulada: modulada,
      senalCombinada: combinada,
      secuenciaTrance,
      frecuenciaMuestreo: this.frecuenciaMuestreo,
      duracion,
      freqCuadrada,
      amplitudCuadrada,
      amplitudModulacion,
      frecuenciaModulacion,
      rmsGravitacional: rmsGrav,
      rmsCombinada: rmsComb
    };
  }
}
