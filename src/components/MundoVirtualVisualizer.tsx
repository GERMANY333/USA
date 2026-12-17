import React, { useState, useMemo } from 'react';
import {
  MundoVirtualEngine,
  NPC,
  NPCData
} from '../engine/mundoVirtualEngine';
import {
  Users,
  ShieldAlert,
  ShieldCheck,
  Play,
  RotateCcw,
  MessageSquare,
  Coins,
  Brain,
  FileCode,
  Download,
  Copy,
  Check,
  Plus,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  History,
  Send,
  Sparkles,
  ArrowRightLeft,
  Lock,
  Unlock,
  BookOpen
} from 'lucide-react';

interface MundoVirtualVisualizerProps {
  onOpenPythonModal: () => void;
}

export const MundoVirtualVisualizer: React.FC<MundoVirtualVisualizerProps> = ({
  onOpenPythonModal
}) => {
  const engine = useMemo(() => new MundoVirtualEngine(), []);
  const [, setTick] = useState(0);
  const refresh = () => setTick((t) => t + 1);

  // Estados locales de interacción
  const [selectedNpcName, setSelectedNpcName] = useState<string>('Luna');
  const [chatInput, setChatInput] = useState<string>('Hola');
  const [chatLog, setChatLog] = useState<Array<{ sender: string; text: string; time: string }>>([
    {
      sender: 'Sistema',
      text: 'Mundo virtual activo. Selecciona un NPC para interactuar o ejecutar turnos autónomos.',
      time: new Date().toLocaleTimeString()
    }
  ]);
  const [motivoParada, setMotivoParada] = useState<string>('Comprobación de límites éticos y control humano.');
  const [revisionHumanaConfirmada, setRevisionHumanaConfirmada] = useState<boolean>(false);
  const [transferOrigen, setTransferOrigen] = useState<string>('Nico');
  const [transferDestino, setTransferDestino] = useState<string>('Luna');
  const [transferCantidad, setTransferCantidad] = useState<number>(25);
  const [transferFeedback, setTransferFeedback] = useState<{ exito: boolean; mensaje: string } | null>(null);
  const [turnoResultado, setTurnoResultado] = useState<Record<string, string> | null>(null);
  const [copiedLog, setCopiedLog] = useState<boolean>(false);

  // Modal para ver memoria completa de NPC
  const [viewingMemoryNpc, setViewingMemoryNpc] = useState<NPC | null>(null);

  // Formulario para crear nuevo NPC
  const [isCreatingNpc, setIsCreatingNpc] = useState<boolean>(false);
  const [nuevoNombre, setNuevoNombre] = useState<string>('');
  const [nuevoRol, setNuevoRol] = useState<string>('explorador');
  const [nuevoObjetivo, setNuevoObjetivo] = useState<string>('');
  const [nuevosCreditos, setNuevosCreditos] = useState<number>(100);

  const npcsList: NPC[] = Array.from(engine.npcs.values()) as NPC[];
  const selectedNpc: NPC | undefined = engine.npcs.get(selectedNpcName) || npcsList[0];

  // Enviar mensaje al NPC seleccionado
  const handleEnviarMensaje = (mensajeAEnviar?: string) => {
    const texto = mensajeAEnviar !== undefined ? mensajeAEnviar : chatInput;
    if (!texto.trim() || !selectedNpc) return;

    const time = new Date().toLocaleTimeString();
    const respuesta = engine.conversar(selectedNpc.nombre, texto);

    setChatLog((prev) => [
      ...prev,
      { sender: 'Jugador (Tú)', text: texto, time },
      { sender: selectedNpc.nombre, text: respuesta, time: new Date().toLocaleTimeString() }
    ]);

    if (mensajeAEnviar === undefined) {
      setChatInput('');
    }
    refresh();
  };

  // Evaluar experiencia (aprendizaje básico)
  const handleEvaluarExperiencia = (positiva: boolean) => {
    if (!selectedNpc) return;
    engine.evaluar_experiencia(selectedNpc.nombre, positiva);
    const time = new Date().toLocaleTimeString();
    setChatLog((prev) => [
      ...prev,
      {
        sender: 'Sistema',
        text: `Aprendizaje registrado para ${selectedNpc.nombre}: ${positiva ? '+1 (Refuerzo positivo)' : '-1 (Refuerzo negativo)'}. Puntuación actual: ${selectedNpc.puntuacion}`,
        time
      }
    ]);
    refresh();
  };

  // Ejecutar turno del mundo
  const handleEjecutarTurno = () => {
    const res = engine.ejecutar_turno();
    setTurnoResultado(res);
    refresh();
  };

  // Parada de seguridad
  const handleParadaSeguridad = () => {
    engine.parada_seguridad(motivoParada || 'Parada inmediata por el operador');
    setRevisionHumanaConfirmada(false);
    refresh();
  };

  // Reanudar mundo
  const handleReanudar = () => {
    if (!revisionHumanaConfirmada) return;
    engine.reanudar(true);
    setRevisionHumanaConfirmada(false);
    refresh();
  };

  // Transferencia económica ficticia
  const handleTransferirCreditos = () => {
    const resultado = engine.transferir_creditos(transferOrigen, transferDestino, Number(transferCantidad));
    setTransferFeedback({ exito: resultado.exito, mensaje: resultado.motivo });
    refresh();
    setTimeout(() => setTransferFeedback(null), 4000);
  };

  // Crear nuevo NPC
  const handleCrearNpc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nuevoNombre.trim()) return;
    try {
      const nuevo = new NPC(
        nuevoNombre.trim(),
        nuevoRol.trim(),
        nuevoObjetivo.trim() || `Objetivo asignado para ${nuevoNombre}`,
        100,
        [`Iniciación de memoria del NPC ${nuevoNombre}`],
        0,
        Math.max(0, nuevosCreditos),
        true
      );
      engine.añadir_npc(nuevo);
      setSelectedNpcName(nuevo.nombre);
      setIsCreatingNpc(false);
      setNuevoNombre('');
      setNuevoObjetivo('');
      refresh();
    } catch (err: any) {
      alert(err.message || 'Error al añadir NPC');
    }
  };

  // Descargas de datos
  const handleDownloadMemoria = () => {
    const jsonStr = engine.exportarMemoriaJson();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'memoria_mundo_virtual.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadEventos = () => {
    const jsonlStr = engine.exportarEventosJsonl();
    const blob = new Blob([jsonlStr], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'eventos_mundo_virtual.jsonl';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopyEventos = () => {
    navigator.clipboard.writeText(engine.exportarEventosJsonl());
    setCopiedLog(true);
    setTimeout(() => setCopiedLog(false), 2000);
  };

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
      {/* Header del Módulo */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <span className="p-2 rounded-xl bg-purple-950/70 border border-purple-800 text-purple-400">
              <Users className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                <span>Mundo Virtual Integrado</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-purple-900/60 text-purple-300 border border-purple-700">
                  MÓDULO 52 • PYTHON 3.10+
                </span>
                {engine.detenido ? (
                  <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-950 text-rose-300 border border-rose-700 animate-pulse">
                    <ShieldAlert className="w-3.5 h-3.5" /> DETENIDO POR SEGURIDAD
                  </span>
                ) : (
                  <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-700">
                    <ShieldCheck className="w-3.5 h-3.5" /> MUNDO ACTIVO & SEGURO
                  </span>
                )}
              </h2>
              <p className="text-xs text-slate-400">
                NPCs autónomos, memoria episódica persistente, aprendizaje por refuerzo básico, economía de créditos virtuales y salvaguardas de gobernanza.
              </p>
            </div>
          </div>
        </div>

        {/* Acciones de Encabezado */}
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenPythonModal}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-purple-300 border border-purple-700/60 transition-colors"
          >
            <FileCode className="w-4 h-4 text-purple-400" />
            <span>Ver Script Python (Módulo 52)</span>
          </button>

          <button
            onClick={() => {
              engine.inicializarMundoDemo();
              setTurnoResultado(null);
              refresh();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
            title="Reiniciar mundo a configuración demo"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo</span>
          </button>
        </div>
      </div>

      {/* Barra de Control de Seguridad y Turnos */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-950/70 p-4 rounded-xl border border-slate-800/80">
        {/* Parada de Seguridad / Reanudación */}
        <div className="md:col-span-2 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-amber-400" />
              <span>Gobernanza y Parada de Seguridad</span>
            </span>
            <span className="text-[11px] text-slate-400">
              Estado: <strong className={engine.detenido ? 'text-rose-400' : 'text-emerald-400'}>{engine.detenido ? 'BLOQUEADO' : 'OPERATIVO'}</strong>
            </span>
          </div>

          {engine.detenido ? (
            <div className="p-3 bg-rose-950/40 border border-rose-800/80 rounded-lg space-y-2">
              <p className="text-xs text-rose-300 font-medium flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                El mundo virtual se encuentra detenido. Las conversaciones, transferencias y turnos están bloqueados.
              </p>
              <div className="flex items-center gap-2 pt-1">
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={revisionHumanaConfirmada}
                    onChange={(e) => setRevisionHumanaConfirmada(e.target.checked)}
                    className="rounded border-slate-700 text-emerald-500 focus:ring-emerald-400 bg-slate-800"
                  />
                  <span>Confirmo revisión humana técnica completada (revision_humana = True)</span>
                </label>
                <button
                  disabled={!revisionHumanaConfirmada}
                  onClick={handleReanudar}
                  className={`ml-auto px-3 py-1 rounded text-xs font-bold flex items-center gap-1.5 transition-all ${
                    revisionHumanaConfirmada
                      ? 'bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer shadow-lg shadow-emerald-950'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                  }`}
                >
                  <Unlock className="w-3.5 h-3.5" /> Reanudar Sistema
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={motivoParada}
                onChange={(e) => setMotivoParada(e.target.value)}
                placeholder="Motivo de la parada preventiva..."
                className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-rose-500"
              />
              <button
                onClick={handleParadaSeguridad}
                className="px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-900/80 hover:bg-rose-800 text-rose-100 border border-rose-700 flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
              >
                <Lock className="w-3.5 h-3.5" /> Parada Inmediata
              </button>
            </div>
          )}
        </div>

        {/* Ejecución de Turno Autónomo */}
        <div className="flex flex-col justify-between bg-slate-900/90 p-3 rounded-lg border border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <Play className="w-3.5 h-3.5 text-cyan-400" /> Turno Autónomo (Tick)
            </span>
            <span className="text-[10px] text-slate-400">Preferencias de Rol</span>
          </div>

          <button
            onClick={handleEjecutarTurno}
            disabled={engine.detenido}
            className={`w-full py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all ${
              engine.detenido
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                : 'bg-cyan-700 hover:bg-cyan-600 text-white shadow-md shadow-cyan-950 cursor-pointer'
            }`}
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Ejecutar Turno de Todos los NPCs</span>
          </button>

          {turnoResultado && (
            <div className="text-[11px] font-mono text-cyan-300 bg-slate-950 p-1.5 rounded border border-cyan-900/50 truncate">
              {JSON.stringify(turnoResultado)}
            </div>
          )}
        </div>
      </div>

      {/* Grid Central: Lista de NPCs a la izquierda, Consola de Diálogo e Interacción a la derecha */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Panel Izquierdo: Lista de NPCs y Acciones Autorizadas (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <Users className="w-4 h-4 text-purple-400" />
              <span>Entidades NPC en el Mundo ({npcsList.length})</span>
            </h3>
            <button
              onClick={() => setIsCreatingNpc(!isCreatingNpc)}
              className="text-xs text-purple-300 hover:text-purple-200 font-semibold flex items-center gap-1 bg-purple-950/60 border border-purple-800 px-2 py-0.5 rounded cursor-pointer"
            >
              <Plus className="w-3 h-3" /> Añadir NPC
            </button>
          </div>

          {/* Formulario Crear NPC */}
          {isCreatingNpc && (
            <form onSubmit={handleCrearNpc} className="bg-slate-950 p-3 rounded-xl border border-purple-800/80 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-purple-300">Nuevo Personaje No Jugador</span>
                <button
                  type="button"
                  onClick={() => setIsCreatingNpc(false)}
                  className="text-xs text-slate-500 hover:text-slate-300"
                >
                  ✕
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-slate-400">Nombre</label>
                  <input
                    type="text"
                    required
                    value={nuevoNombre}
                    onChange={(e) => setNuevoNombre(e.target.value)}
                    placeholder="Ej. Gaia"
                    className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-slate-200"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400">Rol</label>
                  <select
                    value={nuevoRol}
                    onChange={(e) => setNuevoRol(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-slate-200"
                  >
                    <option value="guía">Guía (orientar)</option>
                    <option value="comerciante">Comerciante (comerciar)</option>
                    <option value="explorador">Explorador (explorar)</option>
                    <option value="mecánico">Mecánico (reparar)</option>
                    <option value="observador">Observador (conversar)</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-[10px] text-slate-400">Objetivo</label>
                <input
                  type="text"
                  value={nuevoObjetivo}
                  onChange={(e) => setNuevoObjetivo(e.target.value)}
                  placeholder="Misión o meta del NPC en el mundo..."
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-slate-200"
                />
              </div>
              <div className="flex items-center justify-between">
                <div className="w-28">
                  <label className="text-[10px] text-slate-400">Créditos</label>
                  <input
                    type="number"
                    min={0}
                    value={nuevosCreditos}
                    onChange={(e) => setNuevosCreditos(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-slate-200"
                  />
                </div>
                <button
                  type="submit"
                  className="mt-3 px-3 py-1 bg-purple-700 hover:bg-purple-600 text-white rounded text-xs font-bold cursor-pointer"
                >
                  Registrar NPC
                </button>
              </div>
            </form>
          )}

          {/* Tarjetas de NPCs */}
          <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
            {npcsList.map((npc) => {
              const isSelected = selectedNpc?.nombre === npc.nombre;
              return (
                <div
                  key={npc.nombre}
                  onClick={() => setSelectedNpcName(npc.nombre)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer flex flex-col gap-2 ${
                    isSelected
                      ? 'bg-purple-950/40 border-purple-600 ring-1 ring-purple-500/50'
                      : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-700 to-indigo-800 flex items-center justify-center font-bold text-white text-xs shadow">
                        {npc.nombre.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-100 flex items-center gap-2">
                          <span>{npc.nombre}</span>
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-purple-300 font-normal">
                            {npc.rol}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 line-clamp-1">{npc.objetivo}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          npc.activo = !npc.activo;
                          refresh();
                        }}
                        className={`px-1.5 py-0.5 rounded text-[10px] font-semibold border ${
                          npc.activo
                            ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                            : 'bg-slate-800 text-slate-400 border-slate-700'
                        }`}
                        title="Activar/Desactivar NPC"
                      >
                        {npc.activo ? 'Activo' : 'Inactivo'}
                      </button>

                      {npc.nombre !== 'Luna' && npc.nombre !== 'Nico' && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            engine.eliminar_npc(npc.nombre);
                            if (selectedNpcName === npc.nombre) {
                              setSelectedNpcName('Luna');
                            }
                            refresh();
                          }}
                          className="text-slate-500 hover:text-rose-400 p-1"
                          title="Eliminar NPC"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-1 border-t border-slate-800/60 text-[11px]">
                    <div className="flex items-center gap-1 text-amber-300">
                      <Coins className="w-3.5 h-3.5 text-amber-400" />
                      <span>{npc.creditos} cr</span>
                    </div>
                    <div className="flex items-center gap-1 text-cyan-300">
                      <Brain className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Punt: {npc.puntuacion}</span>
                    </div>
                    <div className="flex items-center justify-end">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setViewingMemoryNpc(npc);
                        }}
                        className="text-[10px] text-purple-400 hover:text-purple-300 underline flex items-center gap-1"
                      >
                        <History className="w-3 h-3" /> Memoria ({npc.memoria.length})
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Acciones del Mundo Autorizadas (Whitelist) */}
          <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800/80 space-y-2">
            <span className="text-xs font-semibold text-slate-300 flex items-center justify-between">
              <span>Acciones Autorizadas en el Sistema ({engine.acciones_autorizadas.size})</span>
              <span className="text-[10px] text-slate-400 font-normal">Filtro de Seguridad</span>
            </span>
            <div className="flex flex-wrap gap-1.5">
              {MundoVirtualEngine.ACCIONES_DEFAULT.map((accion) => {
                const autorizada = engine.acciones_autorizadas.has(accion);
                return (
                  <button
                    key={accion}
                    onClick={() => {
                      engine.toggleAccionAutorizada(accion);
                      refresh();
                    }}
                    className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-all cursor-pointer border ${
                      autorizada
                        ? 'bg-purple-950/70 text-purple-300 border-purple-700'
                        : 'bg-slate-900 text-slate-500 border-slate-800 line-through'
                    }`}
                  >
                    {accion}
                  </button>
                );
              })}
            </div>
            <p className="text-[10px] text-slate-400 leading-tight">
              Si un NPC intenta ejecutar una acción no autorizada en su turno, recurre automáticamente a &quot;esperar&quot;.
            </p>
          </div>
        </div>

        {/* Panel Derecho: Interacción y Consola Conversacional con NPC (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          {selectedNpc ? (
            <div className="bg-slate-950 rounded-xl border border-slate-800 overflow-hidden flex flex-col h-full min-h-[460px]">
              {/* Header del Chat con NPC */}
              <div className="p-3 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-purple-700 flex items-center justify-center font-bold text-white text-xs">
                    {selectedNpc.nombre.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-100 flex items-center gap-2">
                      <span>Conversando con {selectedNpc.nombre}</span>
                      <span className="text-[10px] text-purple-400 font-normal">({selectedNpc.rol})</span>
                    </h4>
                    <p className="text-[10px] text-slate-400">Objetivo: {selectedNpc.objetivo}</p>
                  </div>
                </div>

                {/* Botones de Aprendizaje Rápido */}
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleEvaluarExperiencia(true)}
                    disabled={engine.detenido}
                    className="px-2 py-1 rounded text-[11px] font-semibold bg-emerald-950/80 text-emerald-300 hover:bg-emerald-900 border border-emerald-800 transition-colors flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    title="Añadir refuerzo positivo (+1)"
                  >
                    <span>+1 Positivo</span>
                  </button>
                  <button
                    onClick={() => handleEvaluarExperiencia(false)}
                    disabled={engine.detenido}
                    className="px-2 py-1 rounded text-[11px] font-semibold bg-rose-950/80 text-rose-300 hover:bg-rose-900 border border-rose-800 transition-colors flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    title="Añadir refuerzo negativo (-1)"
                  >
                    <span>-1 Negativo</span>
                  </button>
                </div>
              </div>

              {/* Sugerencias Rápidas */}
              <div className="px-3 py-2 bg-slate-900/40 border-b border-slate-800 flex items-center gap-1.5 overflow-x-auto text-[11px]">
                <span className="text-slate-500 shrink-0 text-[10px]">Sugerencias:</span>
                <button
                  onClick={() => handleEnviarMensaje('Hola')}
                  className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 shrink-0"
                >
                  &quot;Hola&quot;
                </button>
                <button
                  onClick={() => handleEnviarMensaje('¿Cuál es tu objetivo o misión?')}
                  className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 shrink-0"
                >
                  &quot;¿Cuál es tu objetivo?&quot;
                </button>
                <button
                  onClick={() => handleEnviarMensaje('¿Qué recuerdas?')}
                  className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 shrink-0"
                >
                  &quot;¿Qué recuerdas?&quot;
                </button>
                <button
                  onClick={() => handleEnviarMensaje('¿Cómo van los canales fotónicos 528 Hz?')}
                  className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 shrink-0"
                >
                  &quot;Canales fotónicos&quot;
                </button>
              </div>

              {/* Registro de Diálogo */}
              <div className="flex-1 p-3 overflow-y-auto space-y-2.5 max-h-[300px] text-xs">
                {chatLog.map((item, idx) => {
                  const isPlayer = item.sender.includes('Jugador');
                  const isSystem = item.sender === 'Sistema';
                  return (
                    <div
                      key={idx}
                      className={`flex flex-col ${isPlayer ? 'items-end' : isSystem ? 'items-center' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-xl p-2.5 space-y-1 ${
                          isPlayer
                            ? 'bg-purple-900/60 text-purple-100 border border-purple-700'
                            : isSystem
                            ? 'bg-slate-900 text-slate-400 border border-slate-800 text-[11px] text-center'
                            : 'bg-slate-900 text-slate-200 border border-slate-800'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3 text-[10px] text-slate-400 font-semibold">
                          <span>{item.sender}</span>
                          <span className="text-slate-500">{item.time}</span>
                        </div>
                        <p className="leading-relaxed whitespace-pre-wrap">{item.text}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Input de Mensaje */}
              <div className="p-3 bg-slate-900/90 border-t border-slate-800">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleEnviarMensaje();
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    disabled={engine.detenido}
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder={
                      engine.detenido
                        ? 'Sistema detenido por seguridad.'
                        : `Escribe un mensaje para ${selectedNpc.nombre}...`
                    }
                    className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500 disabled:opacity-50"
                  />
                  <button
                    type="submit"
                    disabled={engine.detenido || !chatInput.trim()}
                    className="px-4 py-2 bg-purple-700 hover:bg-purple-600 disabled:bg-slate-800 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Enviar</span>
                  </button>
                </form>
              </div>
            </div>
          ) : (
            <div className="bg-slate-950 p-8 rounded-xl border border-slate-800 text-center text-slate-400 text-xs">
              Selecciona o crea un NPC para interactuar.
            </div>
          )}
        </div>
      </div>

      {/* Sección Inferior 1: Transferencias de Economía Virtual Ficticia */}
      <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Coins className="w-4 h-4 text-amber-400" />
            <h3 className="text-xs font-bold text-slate-200">
              Economía Virtual Ficticia & Transferencia de Créditos
            </h3>
            <span className="text-[10px] text-amber-300/80 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800">
              Conservación de Saldo (Sin Inflación Ficticia)
            </span>
          </div>
          <span className="text-[11px] text-slate-400 font-mono">
            Masa Monetaria Total: {(Object.values(engine.saldos) as number[]).reduce((a: number, b: number) => a + b, 0)} cr
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
          <div>
            <label className="text-[10px] text-slate-400">Origen (Deudor)</label>
            <select
              value={transferOrigen}
              onChange={(e) => setTransferOrigen(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200"
            >
              {npcsList.map((n) => (
                <option key={n.nombre} value={n.nombre}>
                  {n.nombre} ({n.creditos} cr)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[10px] text-slate-400">Destino (Acreedor)</label>
            <select
              value={transferDestino}
              onChange={(e) => setTransferDestino(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200"
            >
              {npcsList.map((n) => (
                <option key={n.nombre} value={n.nombre}>
                  {n.nombre} ({n.creditos} cr)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[10px] text-slate-400">Cantidad de Créditos</label>
            <input
              type="number"
              min={1}
              value={transferCantidad}
              onChange={(e) => setTransferCantidad(Number(e.target.value))}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200"
            />
          </div>

          <button
            onClick={handleTransferirCreditos}
            disabled={engine.detenido}
            className="w-full py-2 rounded-lg text-xs font-bold bg-amber-600 hover:bg-amber-500 disabled:bg-slate-800 text-white flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            <ArrowRightLeft className="w-3.5 h-3.5" />
            <span>Transferir Créditos</span>
          </button>
        </div>

        {transferFeedback && (
          <div
            className={`p-2 rounded text-xs flex items-center gap-2 ${
              transferFeedback.exito
                ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-800'
                : 'bg-rose-950/60 text-rose-300 border border-rose-800'
            }`}
          >
            {transferFeedback.exito ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-400" />
            )}
            <span>{transferFeedback.mensaje}</span>
          </div>
        )}
      </div>

      {/* Sección Inferior 2: Clasificación Epistemológica del Mundo Virtual */}
      <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-3">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-cyan-400" />
          <h3 className="text-xs font-bold text-slate-200">
            Marco Epistemológico del Mundo Virtual (Filosofía de una IA)
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Verificado */}
          <div className="p-3 bg-emerald-950/20 border border-emerald-800/60 rounded-xl space-y-2">
            <span className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" /> Verificado (Comprobado)
            </span>
            <ul className="space-y-1 text-[11px] text-emerald-200/90 list-disc list-inside">
              {engine.filosofia.verificado.map((v, i) => (
                <li key={i}>{v}</li>
              ))}
            </ul>
          </div>

          {/* Hipótesis */}
          <div className="p-3 bg-amber-950/20 border border-amber-800/60 rounded-xl space-y-2">
            <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Hipótesis (Por Contrastar)
            </span>
            <ul className="space-y-1 text-[11px] text-amber-200/90 list-disc list-inside">
              {engine.filosofia.hipotesis.map((h, i) => (
                <li key={i}>{h}</li>
              ))}
            </ul>
          </div>

          {/* No Demostrado */}
          <div className="p-3 bg-slate-900/60 border border-slate-700/60 rounded-xl space-y-2">
            <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-rose-400" /> No Demostrado (Límite Científico)
            </span>
            <ul className="space-y-1 text-[11px] text-slate-300/90 list-disc list-inside">
              {engine.filosofia.no_demostrado.map((nd, i) => (
                <li key={i}>{nd}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Sección Inferior 3: Registro de Eventos JSONL y Exportaciones */}
      <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-purple-400" />
            <h3 className="text-xs font-bold text-slate-200">
              Registro de Eventos en Tiempo Real (eventos.jsonl • {engine.eventos.length} eventos)
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyEventos}
              className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs flex items-center gap-1 cursor-pointer"
            >
              {copiedLog ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedLog ? 'Copiado' : 'Copiar JSONL'}</span>
            </button>

            <button
              onClick={handleDownloadEventos}
              className="px-2.5 py-1 rounded bg-purple-900/70 hover:bg-purple-800 text-purple-200 text-xs flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>eventos.jsonl</span>
            </button>

            <button
              onClick={handleDownloadMemoria}
              className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>memoria.json</span>
            </button>
          </div>
        </div>

        <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 max-h-36 overflow-y-auto font-mono text-[11px] text-slate-300 space-y-1">
          {engine.eventos.slice(0, 30).map((ev, i) => (
            <div key={i} className="flex items-start gap-2 border-b border-slate-800/40 pb-0.5">
              <span className="text-slate-500 shrink-0 text-[10px]">{ev.fecha_utc.slice(11, 19)} UTC</span>
              <span className="text-purple-300">»</span>
              <span className="leading-tight">{ev.descripcion}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Modal Inspector de Memoria Episódica del NPC */}
      {viewingMemoryNpc && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-2xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Brain className="w-5 h-5 text-purple-400" />
                <div>
                  <h4 className="text-sm font-bold text-slate-100">
                    Memoria Episódica de {viewingMemoryNpc.nombre}
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    Límite circular: {viewingMemoryNpc.limite_memoria} entradas | Total actual: {viewingMemoryNpc.memoria.length}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setViewingMemoryNpc(null)}
                className="text-slate-400 hover:text-slate-200 text-sm font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 max-h-72 overflow-y-auto space-y-2 font-mono text-xs">
              {viewingMemoryNpc.memoria.map((recuerdo, i) => (
                <div key={i} className="flex items-start gap-2 text-slate-300 border-b border-slate-900 pb-1">
                  <span className="text-slate-500 text-[10px] shrink-0">#{i + 1}</span>
                  <span className="text-purple-400">›</span>
                  <span className="leading-snug">{recuerdo}</span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-[11px] text-slate-400">
                Puntuación actual: <strong className="text-cyan-300">{viewingMemoryNpc.puntuacion}</strong> | Créditos: <strong className="text-amber-300">{viewingMemoryNpc.creditos}</strong>
              </span>
              <button
                onClick={() => setViewingMemoryNpc(null)}
                className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-xs font-semibold cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
