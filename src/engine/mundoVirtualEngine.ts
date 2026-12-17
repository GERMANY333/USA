/**
 * MUNDO VIRTUAL INTEGRADO - Motor de Simulación en TypeScript
 * Implementa NPC con memoria persistente, reglas conversacionales,
 * economía de créditos ficticios, ciclo de turnos autónomos, parada de seguridad
 * y clasificador epistemológico filosófico.
 */

export interface NPCData {
  nombre: string;
  rol: string;
  objetivo: string;
  limite_memoria: number;
  memoria: string[];
  puntuacion: number;
  creditos: number;
  activo: boolean;
}

export class NPC {
  nombre: string;
  rol: string;
  objetivo: string;
  limite_memoria: number;
  memoria: string[];
  puntuacion: number;
  creditos: number;
  activo: boolean;

  constructor(
    nombre: string,
    rol: string,
    objetivo: string,
    limite_memoria: number = 100,
    memoria: string[] = [],
    puntuacion: number = 0,
    creditos: number = 0,
    activo: boolean = true
  ) {
    this.nombre = nombre;
    this.rol = rol;
    this.objetivo = objetivo;
    this.limite_memoria = limite_memoria;
    this.memoria = [...memoria];
    this.puntuacion = puntuacion;
    this.creditos = creditos;
    this.activo = activo;
  }

  recordar(texto: string): void {
    this.memoria.push(texto);
    if (this.memoria.length > this.limite_memoria) {
      this.memoria = this.memoria.slice(-this.limite_memoria);
    }
  }

  responder(mensaje: string): string {
    if (!this.activo) {
      return `${this.nombre} no está activo.`;
    }

    this.recordar(`Jugador: ${mensaje}`);
    const texto = mensaje.toLowerCase();

    let respuesta: string;
    if (texto.includes('hola')) {
      respuesta = `Hola, soy ${this.nombre}.`;
    } else if (texto.includes('objetivo') || texto.includes('misión') || texto.includes('mision')) {
      respuesta = this.objetivo;
    } else if (texto.includes('recuerdas')) {
      respuesta =
        this.memoria.length >= 2
          ? this.memoria[this.memoria.length - 2]
          : 'Todavía no tengo recuerdos anteriores.';
    } else {
      respuesta = `${this.nombre} ha recibido el mensaje. Este prototipo utiliza reglas básicas.`;
    }

    this.recordar(`Respuesta: ${respuesta}`);
    return respuesta;
  }

  aprender(resultado_positivo: boolean): void {
    this.puntuacion += resultado_positivo ? 1 : -1;
    this.recordar(`Resultado evaluado. Puntuación: ${this.puntuacion}`);
  }

  toJSON(): NPCData {
    return {
      nombre: this.nombre,
      rol: this.rol,
      objetivo: this.objetivo,
      limite_memoria: this.limite_memoria,
      memoria: this.memoria,
      puntuacion: this.puntuacion,
      creditos: this.creditos,
      activo: this.activo
    };
  }
}

export interface EventoMundo {
  fecha_utc: string;
  descripcion: string;
}

export interface FilosofiaMundo {
  verificado: string[];
  hipotesis: string[];
  no_demostrado: string[];
}

export class MundoVirtualEngine {
  nombre: string;
  acciones_autorizadas: Set<string>;
  npcs: Map<string, NPC>;
  detenido: boolean;
  saldos: Record<string, number>;
  eventos: EventoMundo[];
  filosofia: FilosofiaMundo;

  static readonly ACCIONES_DEFAULT = [
    'conversar',
    'explorar',
    'comerciar',
    'reparar',
    'orientar',
    'esperar'
  ];

  constructor(nombre: string = 'Mundo virtual') {
    this.nombre = nombre;
    this.acciones_autorizadas = new Set(MundoVirtualEngine.ACCIONES_DEFAULT);
    this.npcs = new Map();
    this.detenido = false;
    this.saldos = {};
    this.eventos = [];
    this.filosofia = {
      verificado: [
        'El código permite guardar recuerdos y acontecimientos.',
        'La economía de créditos ficticios se balancea mediante conservación estricta (débito = crédito).',
        'La parada de emergencia desconecta de inmediato las acciones y turnos de los NPC.'
      ],
      hipotesis: [
        'Una memoria más amplia podría mejorar las decisiones de los NPC en entornos complejos.',
        'El aprendizaje por refuerzo básico orientará al NPC hacia patrones de cooperación estables.'
      ],
      no_demostrado: [
        'Los NPC poseen conciencia o experiencias subjetivas.',
        'Las reglas conversacionales implican comprensión semántica real o fenomenología.'
      ]
    };

    this.inicializarMundoDemo();
  }

  private registrar_evento(descripcion: string): void {
    const evento: EventoMundo = {
      fecha_utc: new Date().toISOString(),
      descripcion
    };
    this.eventos.unshift(evento);
    if (this.eventos.length > 500) {
      this.eventos.pop();
    }
  }

  inicializarMundoDemo(): void {
    this.npcs.clear();
    this.saldos = {};

    const luna = new NPC(
      'Luna',
      'guía',
      'Ayudar al jugador a explorar el mapa y coordinar las rutas fotónicas.',
      100,
      ['Iniciación del sistema. Rol asignado: guía exploradora.'],
      0,
      150,
      true
    );

    const nico = new NPC(
      'Nico',
      'comerciante',
      'Intercambiar objetos virtuales y créditos de forma justa y verificable.',
      100,
      ['Iniciación del sistema. Rol asignado: comerciante transparente.'],
      0,
      250,
      true
    );

    const orion = new NPC(
      'Orión',
      'explorador',
      'Reconocer el cuadrante 40x40 en busca de fluctuaciones ópticas.',
      100,
      ['Iniciación del sistema. Rol asignado: explorador perimetral.'],
      0,
      100,
      true
    );

    const hephaestus = new NPC(
      'Hefesto',
      'mecánico',
      'Reparar y calibrar los resonadores MZI y canales SDR 528 Hz.',
      100,
      ['Iniciación del sistema. Rol asignado: mantenimiento cuántico.'],
      0,
      120,
      true
    );

    this.añadir_npc(luna);
    this.añadir_npc(nico);
    this.añadir_npc(orion);
    this.añadir_npc(hephaestus);

    this.registrar_evento('Mundo virtual inicializado con 4 NPCs demo (Luna, Nico, Orión, Hefesto).');
  }

  añadir_npc(npc: NPC): void {
    if (this.npcs.has(npc.nombre)) {
      throw new Error(`El NPC '${npc.nombre}' ya existe en el mundo.`);
    }

    this.npcs.set(npc.nombre, npc);
    this.saldos[npc.nombre] = npc.creditos;
    this.registrar_evento(`NPC añadido: ${npc.nombre} (Rol: ${npc.rol}, Créditos: ${npc.creditos})`);
  }

  eliminar_npc(nombre: string): boolean {
    if (!this.npcs.has(nombre)) return false;
    this.npcs.delete(nombre);
    delete this.saldos[nombre];
    this.registrar_evento(`NPC eliminado del mundo: ${nombre}`);
    return true;
  }

  autorizar_accion(accion: string): boolean {
    return !this.detenido && this.acciones_autorizadas.has(accion);
  }

  toggleAccionAutorizada(accion: string): void {
    if (this.acciones_autorizadas.has(accion)) {
      this.acciones_autorizadas.delete(accion);
      this.registrar_evento(`Acción revocada de la lista autorizada: ${accion}`);
    } else {
      this.acciones_autorizadas.add(accion);
      this.registrar_evento(`Acción autorizada incorporada: ${accion}`);
    }
  }

  conversar(nombre: string, mensaje: string): string {
    if (this.detenido) {
      return 'Sistema detenido por seguridad.';
    }

    const npc = this.npcs.get(nombre);
    if (!npc) {
      return 'No existe ese NPC.';
    }

    if (!this.autorizar_accion('conversar')) {
      return 'Acción no autorizada.';
    }

    const respuesta = npc.responder(mensaje);
    this.registrar_evento(`Conversación con ${nombre}: "${mensaje.slice(0, 30)}..." -> "${respuesta.slice(0, 30)}..."`);
    return respuesta;
  }

  evaluar_experiencia(nombre: string, positiva: boolean): boolean {
    if (this.detenido) return false;
    const npc = this.npcs.get(nombre);
    if (!npc) return false;

    npc.aprender(positiva);
    this.registrar_evento(
      `Experiencia evaluada para ${nombre}: ${positiva ? '+1 (Positiva)' : '-1 (Negativa)'}. Nueva puntuación: ${npc.puntuacion}`
    );
    return true;
  }

  transferir_creditos(origen: string, destino: string, cantidad: number): { exito: boolean; motivo: string } {
    if (this.detenido) {
      return { exito: false, motivo: 'Sistema detenido por seguridad.' };
    }
    if (cantidad <= 0) {
      return { exito: false, motivo: 'La cantidad debe ser mayor que cero.' };
    }
    if (!this.npcs.has(origen) || !this.npcs.has(destino)) {
      return { exito: false, motivo: 'Origen o destino de NPC no válido.' };
    }
    if (origen === destino) {
      return { exito: false, motivo: 'No se puede transferir al mismo NPC.' };
    }
    if (!this.autorizar_accion('comerciar')) {
      return { exito: false, motivo: 'Acción "comerciar" no autorizada.' };
    }

    const saldoOrigen = this.saldos[origen] || 0;
    if (saldoOrigen < cantidad) {
      return {
        exito: false,
        motivo: `Saldo insuficiente: ${origen} posee ${saldoOrigen} créditos e intentó transferir ${cantidad}.`
      };
    }

    this.saldos[origen] -= cantidad;
    this.saldos[destino] = (this.saldos[destino] || 0) + cantidad;

    const npcOrigen = this.npcs.get(origen)!;
    const npcDestino = this.npcs.get(destino)!;
    npcOrigen.creditos = this.saldos[origen];
    npcDestino.creditos = this.saldos[destino];

    npcOrigen.recordar(`Transferencia enviada: ${cantidad} créditos a ${destino}.`);
    npcDestino.recordar(`Transferencia recibida: ${cantidad} créditos de ${origen}.`);

    this.registrar_evento(
      `Transferencia de créditos ficticios: ${cantidad} cr de ${origen} a ${destino}. [${origen}: ${npcOrigen.creditos}, ${destino}: ${npcDestino.creditos}]`
    );
    return { exito: true, motivo: 'Transferencia ejecutada con éxito.' };
  }

  ejecutar_turno(): Record<string, string> {
    if (this.detenido) {
      return { sistema: 'Turno bloqueado por seguridad.' };
    }

    const resultados: Record<string, string> = {};
    const preferencias: Record<string, string> = {
      guía: 'orientar',
      guia: 'orientar',
      comerciante: 'comerciar',
      explorador: 'explorar',
      mecánico: 'reparar',
      mecanico: 'reparar'
    };

    for (const [nombre, npc] of this.npcs.entries()) {
      if (!npc.activo) continue;

      let accion = preferencias[npc.rol.toLowerCase()] || 'conversar';
      if (!this.autorizar_accion(accion)) {
        accion = 'esperar';
      }

      resultados[nombre] = accion;
      npc.recordar(`Acción de turno autónomo: ${accion}`);
    }

    this.registrar_evento(`Turno ejecutado: ${JSON.stringify(resultados)}`);
    return resultados;
  }

  parada_seguridad(motivo: string = 'Intervención manual de seguridad'): void {
    this.detenido = true;
    this.registrar_evento(`PARADA DE SEGURIDAD: ${motivo}`);
  }

  reanudar(revision_humana: boolean = false): boolean {
    if (!revision_humana) {
      this.registrar_evento('Intento de reanudación RECHAZADO: falta confirmación de revisión humana.');
      return false;
    }
    this.detenido = false;
    this.registrar_evento('Reanudación confirmada por persona responsable tras revisión.');
    return true;
  }

  resumen(): {
    mundo: string;
    detenido: boolean;
    npcs: string[];
    creditos_ficticios: Record<string, number>;
    total_npcs: number;
    acciones_activas: string[];
  } {
    return {
      mundo: this.nombre,
      detenido: this.detenido,
      npcs: Array.from(this.npcs.keys()),
      creditos_ficticios: { ...this.saldos },
      total_npcs: this.npcs.size,
      acciones_activas: Array.from(this.acciones_autorizadas)
    };
  }

  exportarMemoriaJson(): string {
    const datos: Record<string, NPCData> = {};
    for (const [nombre, npc] of this.npcs.entries()) {
      datos[nombre] = npc.toJSON();
    }
    return JSON.stringify(datos, null, 2);
  }

  exportarEventosJsonl(): string {
    return this.eventos
      .slice()
      .reverse()
      .map((ev) => JSON.stringify(ev))
      .join('\n');
  }
}
