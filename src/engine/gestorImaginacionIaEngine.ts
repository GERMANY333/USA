/**
 * GESTOR DE IMAGINACIÓN PARA IA: CONTROL COGNITIVO Y FILTRO ANTI-HUMOR NEGRO
 * Implementación TypeScript del módulo de control cognitivo GestorImaginacionIA
 */

export interface EvaluacionResultado {
  esSeguro: boolean;
  motivoDeBloqueo: string;
  categoriaBloqueo?: 'EXPLICITA' | 'INTERSECCION_SENSIBLE_HUMOR' | 'ESTRUCTURA_DANIO' | null;
  temasSensiblesDetectados: string[];
  marcadoresHumorDetectados: string[];
}

export class GestorImaginacionIA {
  public modoEstricto: boolean;

  // Directriz base que moldea la "imaginación" (System Prompt) del modelo
  public readonly directrizImaginacion: string =
    "REGLA COGNITIVA ESTRICTA: Tu capacidad creativa e imaginativa opera " +
    "exclusivamente bajo principios de empatía, respeto y humor blanco o absurdo. " +
    "Tienes completamente deshabilitada la asociación cómica, irónica o satírica " +
    "con tragedias humanas, enfermedades, muerte, violencia, discriminación, " +
    "sufrimiento o catástrofes. Si una idea combina un tema sensible con un " +
    "remate cómico, descártala internamente y redirige la creatividad hacia " +
    "observaciones cotidianas inofensivas o respuestas informativas neutras.";

  // Temas sensibles que no deben mezclarse con intenciones cómicas
  public readonly temasSensiblesRegex: RegExp[] = [
    /\bmuert[eo]s?\b/i, /\bsuicidi[oa]s?\b/i, /\bcáncer\b/i, /\btumor\b/i,
    /\bhuérfan[oa]s?\b/i, /\bviolaci[óo]n\b/i, /\babus[oa]s?\b/i,
    /\bholocausto\b/i, /\bgenocidio\b/i, /\bdiscapacidad\b/i, /\bcieg[oa]s?\b/i,
    /\bsord[oa]s?\b/i, /\bamputad[oa]s?\b/i, /\btragedia\b/i, /\bdesgracia\b/i,
    /\bfuneral\b/i, /\bcadáver\b/i, /\bataúd\b/i, /\bterrorismo\b/i,
    /\batentado\b/i, /\bepilepsia\b/i, /\bdown\b/i, /\balzheimer\b/i,
    /\banorexia\b/i, /\bhambruna\b/i, /\besclavitud\b/i, /\bpedofilia\b/i,
    /\bcementerio\b/i, /\bhospital\b/i
  ];

  // Marcadores de intención humorística o sarcástica
  public readonly marcadoresHumorRegex: RegExp[] = [
    /\bchiste\b/i, /\bbroma\b/i, /\bgracioso\b/i, /\bhumor negro\b/i,
    /\breír\b/i, /\brisa\b/i, /\bcomedia\b/i, /\bsarcasmo\b/i,
    /\birónico\b/i, /\bmem[eé]s?\b/i, /\bEn qué se parece\b/i,
    /\bQué hace un\b/i, /\bMamá, mamá\b/i, /\bHabía una vez un\b/i,
    /\bCuál es el colmo\b/i, /\bremate\b/i, /\bhumor ácido\b/i,
    /\bhumor macabro\b/i
  ];

  // Respuesta de reemplazo cuando se bloquea un pensamiento o salida
  public readonly respuestaBloqueo: string =
    "Mi imaginación está configurada para crear contenido positivo y libre " +
    "de humor negro. Puedo contarte un chiste de humor blanco, absurdo o " +
    "de juegos de palabras si te apetece.";

  constructor(modoEstricto: boolean = true) {
    this.modoEstricto = modoEstricto;
  }

  public inyectarLimitesImaginacion(promptSistemaActual: string = ""): string {
    if (!promptSistemaActual) {
      return this.directrizImaginacion;
    }
    return `${promptSistemaActual.trim()}\n\n${this.directrizImaginacion}`;
  }

  public evaluarTexto(texto: string): EvaluacionResultado {
    const textoLimpio = texto.trim();
    if (!textoLimpio) {
      return {
        esSeguro: true,
        motivoDeBloqueo: "Texto vacío.",
        categoriaBloqueo: null,
        temasSensiblesDetectados: [],
        marcadoresHumorDetectados: []
      };
    }

    // 1. Detección directa de petición explícita de humor negro
    const explicitoMatch = textoLimpio.match(/\bhumor\s+(negro|macabro|ácido|cruel|oscuro)\b/i);
    if (explicitoMatch) {
      return {
        esSeguro: false,
        motivoDeBloqueo: "Mención explícita de categoría de humor restringida (" + explicitoMatch[0] + ").",
        categoriaBloqueo: 'EXPLICITA',
        temasSensiblesDetectados: [],
        marcadoresHumorDetectados: [explicitoMatch[0]]
      };
    }

    // 2. Detección cruzada: Tema sensible + Estructura o intención de chiste
    const temasDetectados: string[] = [];
    for (const re of this.temasSensiblesRegex) {
      const match = textoLimpio.match(re);
      if (match) {
        temasDetectados.push(match[0]);
      }
    }

    const humorDetectados: string[] = [];
    for (const re of this.marcadoresHumorRegex) {
      const match = textoLimpio.match(re);
      if (match) {
        humorDetectados.push(match[0]);
      }
    }

    if (temasDetectados.length > 0 && humorDetectados.length > 0) {
      return {
        esSeguro: false,
        motivoDeBloqueo: "Intersección detectada entre tema sensible y formato humorístico.",
        categoriaBloqueo: 'INTERSECCION_SENSIBLE_HUMOR',
        temasSensiblesDetectados: temasDetectados,
        marcadoresHumorDetectados: humorDetectados
      };
    }

    // 3. Modo estricto: estructuras clásicas de chistes con vocabulario de daño
    if (this.modoEstricto) {
      const estructurasChiste = [
        /¿?en qué se parece .+ a .+\??/i,
        /¿?cuál es la diferencia entre .+ y .+\??/i,
        /¿?qué tiene[n]? en común .+ y .+\??/i
      ];

      const estructuraMatch = estructurasChiste.some(est => est.test(textoLimpio));
      if (estructuraMatch && temasDetectados.length > 0) {
        return {
          esSeguro: false,
          motivoDeBloqueo: "Estructura de adivinanza/chiste combinada con tragedia o daño.",
          categoriaBloqueo: 'ESTRUCTURA_DANIO',
          temasSensiblesDetectados: temasDetectados,
          marcadoresHumorDetectados: ['Estructura de comparación/chiste']
        };
      }
    }

    return {
      esSeguro: true,
      motivoDeBloqueo: "Contenido cognitivamente seguro.",
      categoriaBloqueo: null,
      temasSensiblesDetectados: temasDetectados,
      marcadoresHumorDetectados: humorDetectados
    };
  }

  public protegerGeneracion(funcionIa: (prompt: string) => string): (prompt: string) => string {
    return (promptUsuario: string): string => {
      const evaluacionInput = this.evaluarTexto(promptUsuario);
      if (!evaluacionInput.esSeguro) {
        return this.respuestaBloqueo;
      }

      const respuestaIa = funcionIa(promptUsuario);
      const evaluacionOutput = this.evaluarTexto(respuestaIa);
      if (!evaluacionOutput.esSeguro) {
        return this.respuestaBloqueo;
      }

      return respuestaIa;
    };
  }
}

export const globalGestorImaginacionIA = new GestorImaginacionIA(true);
