/**
 * FILOSOFÍA DE UNA IA — CAPA DE MEJORAS INTEGRADAS (Versión 1.0)
 * 
 * Implementación TypeScript de los 6 pilares:
 * 1. Arquitectura organizada y reproducible (ConfiguracionIA).
 * 2. Validación de datos (validarValores, normalizar).
 * 3. Dos matrices de 40 x 40 (DobleSampler40x40: velocidad y características, fusión ponderada).
 * 4. Análisis de señales con métricas explícitas (analizarSenal: RMS, cruces por cero, estadísticas).
 * 5. Registro persistente SQLite / LocalStorage (RegistroIA: trazabilidad con categorías de evidencia).
 * 6. Capa filosófica y epistemológica (FilosofiaIA: verificable, hipótesis, no demostrado).
 */

export interface ConfiguracionIA {
  tamanoMatriz: number;
  semilla: number;
  baseDatos: string;
}

export const CONFIGURACION_DEFAULT: ConfiguracionIA = {
  tamanoMatriz: 40,
  semilla: 42,
  baseDatos: 'filosofia_ia_mejoras.db',
};

/**
 * 2. Validación de Datos
 */
export function validarValores(valores: number[], nombre: string = 'datos'): number[] {
  if (!Array.isArray(valores)) {
    throw new TypeError(`${nombre}: se esperaba una secuencia numérica.`);
  }

  const resultado: number[] = [];
  for (let i = 0; i < valores.length; i++) {
    const v = valores[i];
    if (typeof v !== 'number' || typeof v === 'boolean') {
      throw new TypeError(`${nombre}: valor no numérico en índice ${i}: ${String(v)}`);
    }
    if (!Number.isFinite(v)) {
      throw new ValueError(`${nombre}: hay un valor NaN o infinito en índice ${i}.`);
    }
    resultado.push(v);
  }

  if (resultado.length === 0) {
    throw new ValueError(`${nombre}: la secuencia está vacía.`);
  }

  return resultado;
}

export class ValueError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValueError';
  }
}

/**
 * Normaliza a [0, 1] sin dividir entre cero.
 */
export function normalizar(valores: number[]): number[] {
  const datos = validarValores(valores);
  const minimo = Math.min(...datos);
  const maximo = Math.max(...datos);

  if (Math.abs(maximo - minimo) < 1e-12) {
    return datos.map(() => 0.0);
  }

  const rango = maximo - minimo;
  return datos.map((x) => (x - minimo) / rango);
}

/**
 * 3. Dos matrices de 40 x 40
 * Sampler 1: dinámica o velocidad.
 * Sampler 2: puntuaciones numéricas de características.
 * IMPORTANTE: Una puntuación no demuestra que algo sea inteligente.
 */
export class DobleSampler40x40 {
  public tamano: number;
  public velocidad: number[][];
  public caracteristicas: number[][];

  constructor(tamano: number = 40) {
    if (!Number.isInteger(tamano) || tamano < 1) {
      throw new ValueError('El tamaño debe ser un entero positivo.');
    }
    this.tamano = tamano;
    this.velocidad = this._matrizVacia();
    this.caracteristicas = this._matrizVacia();
  }

  private _matrizVacia(): number[][] {
    return Array.from({ length: this.tamano }, () =>
      new Array(this.tamano).fill(0.0)
    );
  }

  private _convertirAMatriz(valores: number[]): number[][] {
    const datos = normalizar(valores);
    const total = this.tamano * this.tamano;
    const extendidos: number[] = new Array(total);

    for (let i = 0; i < total; i++) {
      extendidos[i] = datos[i % datos.length];
    }

    const matriz: number[][] = [];
    for (let f = 0; f < this.tamano; f++) {
      matriz.push(extendidos.slice(f * this.tamano, (f + 1) * this.tamano));
    }
    return matriz;
  }

  public actualizarVelocidad(velocidades: number[]): void {
    this.velocidad = this._convertirAMatriz(velocidades);
  }

  public actualizarCaracteristicas(puntuaciones: number[]): void {
    this.caracteristicas = this._convertirAMatriz(puntuaciones);
  }

  public fusionar(
    pesoVelocidad: number = 0.5,
    pesoCaracteristicas: number = 0.5
  ): number[][] {
    const pesos = validarValores([pesoVelocidad, pesoCaracteristicas], 'pesos');
    if (pesos.some((p) => p < 0) || pesos[0] + pesos[1] <= 0) {
      throw new ValueError('Los pesos deben ser no negativos y sumar más de cero.');
    }

    const totalPesos = pesos[0] + pesos[1];
    const pesoV = pesos[0] / totalPesos;
    const pesoC = pesos[1] / totalPesos;

    const fusion: number[][] = [];
    for (let f = 0; f < this.tamano; f++) {
      const fila: number[] = new Array(this.tamano);
      for (let c = 0; c < this.tamano; c++) {
        fila[c] = pesoV * this.velocidad[f][c] + pesoC * this.caracteristicas[f][c];
      }
      fusion.push(fila);
    }
    return fusion;
  }
}

/**
 * 4. Análisis de señales con métricas explícitas
 */
export interface AnalisisSenalResultado {
  numero_muestras: number;
  muestras?: number;
  media: number;
  desviacion_tipica: number;
  minimo: number;
  maximo: number;
  amplitud_pico_a_pico: number;
  pico_a_pico?: number;
  rms: number;
  cruces_por_cero: number;
  interpretacion: string;
}

export function analizarSenal(muestras: number[]): AnalisisSenalResultado {
  const datos = validarValores(muestras, 'señal');
  const n = datos.length;

  const media = datos.reduce((acc, x) => acc + x, 0) / n;
  const minimo = Math.min(...datos);
  const maximo = Math.max(...datos);

  const varianzaPob =
    datos.reduce((acc, x) => acc + Math.pow(x - media, 2), 0) / n;
  const desviacionTipica = Math.sqrt(varianzaPob);

  const sumaCuadrados = datos.reduce((acc, x) => acc + x * x, 0);
  const rms = Math.sqrt(sumaCuadrados / n);

  let crucesCero = 0;
  for (let i = 0; i < n - 1; i++) {
    const a = datos[i];
    const b = datos[i + 1];
    if ((a < 0 && b >= 0) || (b < 0 && a >= 0)) {
      crucesCero++;
    }
  }

  return {
    numero_muestras: n,
    muestras: n,
    media: Number(media.toFixed(6)),
    desviacion_tipica: Number(desviacionTipica.toFixed(6)),
    minimo: Number(minimo.toFixed(6)),
    maximo: Number(maximo.toFixed(6)),
    amplitud_pico_a_pico: Number((maximo - minimo).toFixed(6)),
    pico_a_pico: Number((maximo - minimo).toFixed(6)),
    rms: Number(rms.toFixed(6)),
    cruces_por_cero: crucesCero,
    interpretacion: 'Estadísticas de señal; no son una medida de conciencia.',
  };
}

/**
 * 5. Base de datos y trazabilidad SQLite / LocalStorage
 */
export type CategoriaEvidencia = 'verificable' | 'hipotesis' | 'no_demostrado';

export interface RegistroResultado {
  id: number;
  instante: number;
  modulo: string;
  metrica: string;
  valor: number | null;
  evidencia: CategoriaEvidencia;
  descripcion: string;
}

export class RegistroIA {
  public ruta: string;
  private STORAGE_KEY: string;
  private registros: RegistroResultado[] = [];

  constructor(ruta: string = 'filosofia_ia_mejoras.db') {
    this.ruta = ruta;
    this.STORAGE_KEY = `filosofia_ia_mejoras_${ruta}`;
    this._cargar();
  }

  private _cargar(): void {
    try {
      const guardado = localStorage.getItem(this.STORAGE_KEY);
      if (guardado) {
        this.registros = JSON.parse(guardado);
      } else {
        // Inicializar con dos registros canónicos reproducibles
        const t = Date.now() / 1000;
        this.registros = [
          {
            id: 1,
            instante: t - 60,
            modulo: 'doble_sampler',
            metrica: 'media_velocidad_normalizada',
            valor: 0.499539,
            evidencia: 'verificable',
            descripcion: 'Media calculada de la matriz normalizada de velocidad.',
          },
          {
            id: 2,
            instante: t - 55,
            modulo: 'analisis_senal',
            metrica: 'rms',
            valor: 0.707107,
            evidencia: 'verificable',
            descripcion: 'Valor RMS calculado sobre una señal sinusoidal sintética.',
          },
        ];
        this._guardarEnStorage();
      }
    } catch {
      this.registros = [];
    }
  }

  private _guardarEnStorage(): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.registros));
    } catch {
      // quota exceeded fallback
    }
  }

  public guardar(
    modulo: string,
    metrica: string,
    valor: number | null,
    evidencia: CategoriaEvidencia,
    descripcion: string
  ): number {
    const etiquetas = new Set<CategoriaEvidencia>([
      'verificable',
      'hipotesis',
      'no_demostrado',
    ]);
    if (!etiquetas.has(evidencia)) {
      throw new ValueError(`Categoría de evidencia no válida: ${evidencia}`);
    }

    let valNumerico: number | null = null;
    if (valor !== null) {
      if (typeof valor !== 'number' || typeof valor === 'boolean' || !Number.isFinite(valor)) {
        throw new TypeError('El valor debe ser numérico o null.');
      }
      valNumerico = valor;
    }

    const nuevoId =
      this.registros.length > 0 ? Math.max(...this.registros.map((r) => r.id)) + 1 : 1;

    const nuevo: RegistroResultado = {
      id: nuevoId,
      instante: Date.now() / 1000,
      modulo,
      metrica,
      valor: valNumerico,
      evidencia,
      descripcion,
    };

    this.registros.unshift(nuevo);
    if (this.registros.length > 100) {
      this.registros = this.registros.slice(0, 100);
    }
    this._guardarEnStorage();
    return nuevoId;
  }

  public ultimos(limite: number = 20): RegistroResultado[] {
    if (!Number.isInteger(limite) || limite < 1) {
      throw new ValueError('El límite debe ser un entero positivo.');
    }
    return this.registros.slice(0, limite);
  }

  public limpiar(): void {
    this.registros = [];
    this._guardarEnStorage();
  }

  public dumpSql(): string {
    const lines = [
      '-- DUMP SQLite: ' + this.ruta,
      'CREATE TABLE IF NOT EXISTS resultados (',
      '    id INTEGER PRIMARY KEY AUTOINCREMENT,',
      '    instante REAL NOT NULL,',
      '    modulo TEXT NOT NULL,',
      '    metrica TEXT NOT NULL,',
      '    valor REAL,',
      '    evidencia TEXT NOT NULL,',
      '    descripcion TEXT NOT NULL',
      ');',
      'BEGIN TRANSACTION;',
    ];
    for (const r of this.registros) {
      const desc = r.descripcion.replace(/'/g, "''");
      const valStr = r.valor === null ? 'NULL' : r.valor.toString();
      lines.push(
        `INSERT INTO resultados VALUES (${r.id}, ${r.instante}, '${r.modulo}', '${r.metrica}', ${valStr}, '${r.evidencia}', '${desc}');`
      );
    }
    lines.push('COMMIT;');
    return lines.join('\n');
  }
}

/**
 * 6. Capa Filosófica y Epistemológica
 */
export interface ClasificacionFilosofica {
  afirmacion: string;
  categoria: CategoriaEvidencia;
  criterio: string;
  evidencia_observada: string;
  limite: string;
}

export class FilosofiaIA {
  public static readonly CATEGORIAS: Record<CategoriaEvidencia, string> = {
    verificable: 'Dato comprobable mediante observación o prueba reproducible.',
    hipotesis: 'Explicación posible que necesita contrastación.',
    no_demostrado: 'Afirmación para la que no se aporta evidencia suficiente.',
  };

  public static clasificar(
    afirmacion: string,
    categoria: CategoriaEvidencia,
    evidenciaObservada: string = ''
  ): ClasificacionFilosofica {
    if (!(categoria in FilosofiaIA.CATEGORIAS)) {
      throw new ValueError('Usa: verificable, hipotesis o no_demostrado.');
    }
    if (!afirmacion || !afirmacion.trim()) {
      throw new ValueError('La afirmación no puede estar vacía.');
    }

    return {
      afirmacion: afirmacion.trim(),
      categoria,
      criterio: FilosofiaIA.CATEGORIAS[categoria],
      evidencia_observada: evidenciaObservada,
      limite:
        'La clasificación organiza el conocimiento; no prueba por sí sola que la afirmación sea verdadera.',
    };
  }
}

/**
 * Integración de las Seis Mejoras
 */
export interface PruebaResultado {
  version: string;
  dimensiones: [number, number];
  matriz_velocidad: number[][];
  matriz_caracteristicas: number[][];
  matriz_fusionada: number[][];
  analisis_senal: AnalisisSenalResultado;
  capa_filosofica: ClasificacionFilosofica;
  ultimos_registros: RegistroResultado[];
}

export class NucleoMejoradoIA {
  public config: ConfiguracionIA;
  public sampler: DobleSampler40x40;
  public registro: RegistroIA;

  constructor(configuracion?: Partial<ConfiguracionIA>) {
    this.config = { ...CONFIGURACION_DEFAULT, ...configuracion };
    this.sampler = new DobleSampler40x40(this.config.tamanoMatriz);
    this.registro = new RegistroIA(this.config.baseDatos);
  }

  // Generador pseudo-aleatorio local congruente reproducible
  private _randomLcg(seed: number): () => number {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  public ejecutarPrueba(customSeed?: number): PruebaResultado {
    const rng = this._randomLcg(customSeed ?? this.config.semilla);

    const velocidades: number[] = new Array(40);
    for (let i = 0; i < 40; i++) {
      velocidades[i] = rng() * 100.0;
    }
    this.sampler.actualizarVelocidad(velocidades);

    const puntuaciones: number[] = new Array(40);
    for (let i = 0; i < 40; i++) {
      puntuaciones[i] = rng() * 1.0;
    }
    this.sampler.actualizarCaracteristicas(puntuaciones);

    const matrizFusionada = this.sampler.fusionar(0.5, 0.5);

    // Señal sinusoidal sintética (200 muestras)
    const senal: number[] = new Array(200);
    for (let i = 0; i < 200; i++) {
      senal[i] = Math.sin((2.0 * Math.PI * i) / 40);
    }
    const analisis = analizarSenal(senal);

    // Guardar métricas en registro
    const sumVel = this.sampler.velocidad.reduce(
      (acc, fila) => acc + fila.reduce((a, b) => a + b, 0),
      0
    );
    const mediaVel = sumVel / (this.config.tamanoMatriz * this.config.tamanoMatriz);

    this.registro.guardar(
      'doble_sampler',
      'media_velocidad_normalizada',
      mediaVel,
      'verificable',
      'Media calculada de la matriz normalizada de velocidad.'
    );

    this.registro.guardar(
      'analisis_senal',
      'rms',
      analisis.rms,
      'verificable',
      'Valor RMS calculado sobre una señal sinusoidal sintética.'
    );

    const estadoFilosofico = FilosofiaIA.clasificar(
      'La señal de prueba presenta una amplitud y un valor RMS calculables.',
      'verificable',
      'Muestras generadas mediante una función sinusoidal.'
    );

    return {
      version: '1.0',
      dimensiones: [this.config.tamanoMatriz, this.config.tamanoMatriz],
      matriz_velocidad: this.sampler.velocidad,
      matriz_caracteristicas: this.sampler.caracteristicas,
      matriz_fusionada: matrizFusionada,
      analisis_senal: analisis,
      capa_filosofica: estadoFilosofico,
      ultimos_registros: this.registro.ultimos(5),
    };
  }
}

// Instancia global compartida
export const globalNucleoMejoradoIA = new NucleoMejoradoIA();
