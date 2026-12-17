import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  SistemaDosSamples40x40,
  Sample40x40,
  TipoPatronSample,
  ANCHO,
  ALTO,
  POSICIONES_POR_SAMPLE,
  POSICIONES_TOTALES
} from '../engine/dualSample40x40Engine';
import {
  Grid,
  Layers,
  Activity,
  FileCode,
  Copy,
  Check,
  RefreshCw,
  RotateCcw,
  Sliders,
  CheckCircle2,
  Cpu,
  Info,
  Maximize2,
  Binary,
  ArrowRightLeft
} from 'lucide-react';

interface DualSample40x40VisualizerProps {
  onOpenPythonModal?: () => void;
}

export const DualSample40x40Visualizer: React.FC<DualSample40x40VisualizerProps> = ({
  onOpenPythonModal
}) => {
  // Motor del sistema de 2 samples
  const sistema = useMemo(() => new SistemaDosSamples40x40(), []);

  // Forzar re-render al actualizar matrices
  const [renderTrigger, setRenderTrigger] = useState<number>(0);
  const triggerUpdate = () => setRenderTrigger((prev) => prev + 1);

  // Estados interactivos para lectura/escritura puntual
  const [editFila, setEditFila] = useState<number>(10);
  const [editCol, setEditCol] = useState<number>(20);
  const [editValA, setEditValA] = useState<number>(1.0);
  const [editValB, setEditValB] = useState<number>(-1.0);

  // Hovers para inspección
  const [hoverA, setHoverA] = useState<{ fila: number; col: number; val: number } | null>(null);
  const [hoverB, setHoverB] = useState<{ fila: number; col: number; val: number } | null>(null);

  // Pincel interactivo con clic o arrastre
  const [brushVal, setBrushVal] = useState<number>(1.0);
  const [isMouseDownA, setIsMouseDownA] = useState<boolean>(false);
  const [isMouseDownB, setIsMouseDownB] = useState<boolean>(false);

  // Copiado de código Python
  const [copiedCode, setCopiedCode] = useState<boolean>(false);

  // Referencias a los lienzos
  const canvasRefA = useRef<HTMLCanvasElement | null>(null);
  const canvasRefB = useRef<HTMLCanvasElement | null>(null);

  // Dibujar Canvas para una muestra de 40x40
  const renderCanvas = (
    canvas: HTMLCanvasElement | null,
    sample: Sample40x40,
    theme: 'cyan' | 'emerald'
  ) => {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const cellW = w / ANCHO;
    const cellH = h / ALTO;

    for (let r = 0; r < ALTO; r++) {
      for (let c = 0; c < ANCHO; c++) {
        const val = sample.leer(r, c);
        const x = c * cellW;
        const y = r * cellH;

        // Normalizar para colormap (-1 a 1 -> 0 a 1)
        const norm = Math.max(-1.0, Math.min(1.0, val));

        if (theme === 'cyan') {
          // Tema Sample A: Cian / Azul / Blanco
          if (norm >= 0) {
            const int = Math.floor(norm * 255);
            ctx.fillStyle = `rgb(${Math.floor(int * 0.2)}, ${Math.floor(int * 0.8 + 20)}, ${Math.floor(int * 0.9 + 40)})`;
          } else {
            const int = Math.floor(Math.abs(norm) * 255);
            ctx.fillStyle = `rgb(${Math.floor(int * 0.9 + 30)}, ${Math.floor(int * 0.2)}, ${Math.floor(int * 0.5)})`;
          }
        } else {
          // Tema Sample B: Esmeralda / Ámbar / Violeta
          if (norm >= 0) {
            const int = Math.floor(norm * 255);
            ctx.fillStyle = `rgb(${Math.floor(int * 0.2)}, ${Math.floor(int * 0.9 + 30)}, ${Math.floor(int * 0.5 + 20)})`;
          } else {
            const int = Math.floor(Math.abs(norm) * 255);
            ctx.fillStyle = `rgb(${Math.floor(int * 0.8 + 40)}, ${Math.floor(int * 0.4)}, ${Math.floor(int * 0.8 + 40)})`;
          }
        }

        ctx.fillRect(x, y, cellW, cellH);

        // Borde fino de celda
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
        ctx.lineWidth = 0.5;
        ctx.strokeRect(x, y, cellW, cellH);
      }
    }
  };

  useEffect(() => {
    renderCanvas(canvasRefA.current, sistema.sampleA, 'cyan');
    renderCanvas(canvasRefB.current, sistema.sampleB, 'emerald');
  }, [renderTrigger, sistema]);

  // Manejadores de interacción en lienzo Sample A
  const handleCanvasInteraction = (
    e: React.MouseEvent<HTMLCanvasElement>,
    sample: Sample40x40,
    setHover: React.Dispatch<React.SetStateAction<{ fila: number; col: number; val: number } | null>>,
    shouldWrite: boolean
  ) => {
    const canvas = e.currentTarget;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const col = Math.floor((x / rect.width) * ANCHO);
    const fila = Math.floor((y / rect.height) * ALTO);

    if (fila >= 0 && fila < ALTO && col >= 0 && col < ANCHO) {
      if (shouldWrite) {
        sample.escribir(fila, col, brushVal);
        triggerUpdate();
      }
      setHover({ fila, col, val: sample.leer(fila, col) });
    }
  };

  // Escribir valores específicos desde el panel interactivo
  const handleEscribirA = () => {
    sistema.sampleA.escribir(editFila, editCol, editValA);
    triggerUpdate();
  };

  const handleEscribirB = () => {
    sistema.sampleB.escribir(editFila, editCol, editValB);
    triggerUpdate();
  };

  const statsA = useMemo(() => sistema.sampleA.getEstadisticas(), [sistema.sampleA, renderTrigger]);
  const statsB = useMemo(() => sistema.sampleB.getEstadisticas(), [sistema.sampleB, renderTrigger]);
  const comparacion = useMemo(() => sistema.calcularComparacionAB(), [sistema, renderTrigger]);

  // Copiar código Python
  const handleCopyPython = () => {
    const code = `"""
FILOSOFÍA DE UNA IA
Módulo: Sistema de dos samples de 40 x 40

Arquitectura:
- Sample A: 40 x 40 = 1.600 posiciones.
- Sample B: 40 x 40 = 1.600 posiciones.
- Total: 3.200 posiciones.
- Ambos samples funcionan de forma independiente.
"""

import numpy as np


# ==========================================
# CONFIGURACIÓN DEL SISTEMA
# ==========================================

ANCHO = 40
ALTO = 40
NUM_SAMPLES = 2

POSICIONES_POR_SAMPLE = ANCHO * ALTO
POSICIONES_TOTALES = NUM_SAMPLES * POSICIONES_POR_SAMPLE


# ==========================================
# CREACIÓN DE LOS DOS SAMPLES
# ==========================================

class Sample40x40:

    def __init__(self, nombre):
        self.nombre = nombre

        # Matriz de 40 filas por 40 columnas
        self.matriz = np.zeros(
            (ALTO, ANCHO),
            dtype=float
        )

    def escribir(self, fila, columna, valor):
        """Escribe un valor en una posición."""
        self.matriz[fila, columna] = valor

    def leer(self, fila, columna):
        """Lee el valor de una posición."""
        return self.matriz[fila, columna]

    def reiniciar(self):
        """Reinicia todas las posiciones."""
        self.matriz.fill(0.0)


# ==========================================
# SISTEMA PRINCIPAL
# ==========================================

class SistemaDosSamples:

    def __init__(self):
        self.sample_A = Sample40x40("Sample A")
        self.sample_B = Sample40x40("Sample B")

    def informacion(self):
        return {
            "numero_samples": NUM_SAMPLES,
            "dimensiones_por_sample": (ALTO, ANCHO),
            "posiciones_por_sample": POSICIONES_POR_SAMPLE,
            "posiciones_totales": POSICIONES_TOTALES
        }

    def reiniciar_todo(self):
        self.sample_A.reiniciar()
        self.sample_B.reiniciar()


# ==========================================
# PRUEBA DEL MÓDULO
# ==========================================

if __name__ == "__main__":

    sistema = SistemaDosSamples()

    # Ejemplo de escritura independiente
    sistema.sample_A.escribir(10, 20, 1.0)
    sistema.sample_B.escribir(10, 20, -1.0)

    print("FILOSOFÍA DE UNA IA")
    print("===================")
    print("Arquitectura:", sistema.informacion())

    print("Sample A [10, 20]:",
          sistema.sample_A.leer(10, 20))

    print("Sample B [10, 20]:",
          sistema.sample_B.leer(10, 20))
`;
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="bg-slate-900 border border-cyan-500/30 rounded-xl p-5 shadow-2xl relative overflow-hidden my-6">
      {/* Luz de fondo sutil */}
      <div className="absolute -top-24 -right-24 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Cabecera del Módulo */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-slate-800 gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500/20 via-blue-500/20 to-emerald-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-300 shadow-lg">
            <Grid className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-slate-100 tracking-wide">
                Sistema de Dos Samples de 40×40
              </h2>
              <span className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800/80">
                2 × 1.600 = 3.200 Posiciones
              </span>
              <span className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800/80">
                Memoria Independiente
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Arquitectura dual de dos matrices fotónicas de 40 filas por 40 columnas con memoria y direccionamiento autónomos
            </p>
          </div>
        </div>

        {/* Acciones de Cabecera */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              sistema.reiniciarTodo();
              triggerUpdate();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-800/60 transition cursor-pointer"
            title="Reiniciar las 3.200 posiciones a 0.0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reiniciar Todo</span>
          </button>

          <button
            onClick={handleCopyPython}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer"
            title="Copiar código en Python"
          >
            {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedCode ? 'Copiado' : 'Script Python'}</span>
          </button>

          {onOpenPythonModal && (
            <button
              onClick={onOpenPythonModal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border border-cyan-700/60 transition cursor-pointer"
            >
              <FileCode className="w-3.5 h-3.5" />
              <span>Compendio Maestro</span>
            </button>
          )}
        </div>
      </div>

      {/* Telemetría de la Arquitectura */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 my-4">
        <div className="bg-slate-950/70 border border-slate-800 p-2.5 rounded-lg">
          <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
            <Layers className="w-3 h-3 text-cyan-400" />
            <span>SAMPLE A</span>
          </div>
          <div className="text-sm font-mono font-bold text-cyan-300 mt-0.5">40 × 40 = 1.600 pos</div>
          <div className="text-[9px] text-slate-500">
            No ceros: {statsA.noCeros} | Media: {statsA.media.toFixed(3)}
          </div>
        </div>

        <div className="bg-slate-950/70 border border-slate-800 p-2.5 rounded-lg">
          <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
            <Layers className="w-3 h-3 text-emerald-400" />
            <span>SAMPLE B</span>
          </div>
          <div className="text-sm font-mono font-bold text-emerald-300 mt-0.5">40 × 40 = 1.600 pos</div>
          <div className="text-[9px] text-slate-500">
            No ceros: {statsB.noCeros} | Media: {statsB.media.toFixed(3)}
          </div>
        </div>

        <div className="bg-slate-950/70 border border-slate-800 p-2.5 rounded-lg">
          <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
            <Cpu className="w-3 h-3 text-violet-400" />
            <span>TOTAL POSICIONES</span>
          </div>
          <div className="text-sm font-mono font-bold text-violet-300 mt-0.5">3.200 Registros</div>
          <div className="text-[9px] text-slate-500">Memoria dual independiente</div>
        </div>

        <div className="bg-slate-950/70 border border-slate-800 p-2.5 rounded-lg">
          <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
            <ArrowRightLeft className="w-3 h-3 text-pink-400" />
            <span>CORRELACIÓN A - B</span>
          </div>
          <div className="text-sm font-mono font-bold text-pink-300 mt-0.5">
            r = {comparacion.correlacionCruzada.toFixed(3)}
          </div>
          <div className="text-[9px] text-slate-500">
            RMS Diff: {comparacion.diferenciaMediaCuadratica.toFixed(3)}
          </div>
        </div>
      </div>

      {/* Visualización de Ambos Samples Lado a Lado */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Sample A */}
        <div className="bg-slate-950/80 p-3.5 rounded-lg border border-cyan-800/40 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
              <h3 className="text-xs font-mono font-bold text-cyan-200">SAMPLE A (1.600 Posiciones)</h3>
            </div>
            <div className="text-[10px] font-mono text-slate-400">
              {hoverA ? `[F:${hoverA.fila}, C:${hoverA.col}] = ${hoverA.val.toFixed(2)}` : 'Pasa el ratón para leer'}
            </div>
          </div>

          <div className="flex justify-center bg-slate-950 p-2 rounded border border-slate-800/80">
            <canvas
              ref={canvasRefA}
              width={280}
              height={280}
              onMouseDown={(e) => {
                setIsMouseDownA(true);
                handleCanvasInteraction(e, sistema.sampleA, setHoverA, true);
              }}
              onMouseUp={() => setIsMouseDownA(false)}
              onMouseLeave={() => {
                setIsMouseDownA(false);
                setHoverA(null);
              }}
              onMouseMove={(e) => handleCanvasInteraction(e, sistema.sampleA, setHoverA, isMouseDownA)}
              className="w-full max-w-[280px] aspect-square rounded cursor-crosshair border border-cyan-900/50"
            />
          </div>

          {/* Selector de Patrones y Reinicio para Sample A */}
          <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1">
            <div className="flex flex-wrap gap-1 text-[10px] font-mono">
              <span className="text-slate-500 self-center mr-1">Patrón:</span>
              <button
                onClick={() => {
                  sistema.sampleA.cargarPatron('mzi_laser');
                  triggerUpdate();
                }}
                className="px-2 py-0.5 rounded bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border border-cyan-800 cursor-pointer"
              >
                MZI Láser
              </button>
              <button
                onClick={() => {
                  sistema.sampleA.cargarPatron('armonico_528hz');
                  triggerUpdate();
                }}
                className="px-2 py-0.5 rounded bg-blue-950 hover:bg-blue-900 text-blue-300 border border-blue-800 cursor-pointer"
              >
                528 Hz
              </button>
              <button
                onClick={() => {
                  sistema.sampleA.cargarPatron('ceros');
                  triggerUpdate();
                }}
                className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 cursor-pointer"
              >
                Ceros (0.0)
              </button>
            </div>

            <button
              onClick={() => {
                sistema.sampleA.reiniciar();
                triggerUpdate();
              }}
              className="text-[10px] font-mono text-rose-400 hover:text-rose-300 cursor-pointer flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Limpiar A</span>
            </button>
          </div>
        </div>

        {/* Sample B */}
        <div className="bg-slate-950/80 p-3.5 rounded-lg border border-emerald-800/40 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <h3 className="text-xs font-mono font-bold text-emerald-200">SAMPLE B (1.600 Posiciones)</h3>
            </div>
            <div className="text-[10px] font-mono text-slate-400">
              {hoverB ? `[F:${hoverB.fila}, C:${hoverB.col}] = ${hoverB.val.toFixed(2)}` : 'Pasa el ratón para leer'}
            </div>
          </div>

          <div className="flex justify-center bg-slate-950 p-2 rounded border border-slate-800/80">
            <canvas
              ref={canvasRefB}
              width={280}
              height={280}
              onMouseDown={(e) => {
                setIsMouseDownB(true);
                handleCanvasInteraction(e, sistema.sampleB, setHoverB, true);
              }}
              onMouseUp={() => setIsMouseDownB(false)}
              onMouseLeave={() => {
                setIsMouseDownB(false);
                setHoverB(null);
              }}
              onMouseMove={(e) => handleCanvasInteraction(e, sistema.sampleB, setHoverB, isMouseDownB)}
              className="w-full max-w-[280px] aspect-square rounded cursor-crosshair border border-emerald-900/50"
            />
          </div>

          {/* Selector de Patrones y Reinicio para Sample B */}
          <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1">
            <div className="flex flex-wrap gap-1 text-[10px] font-mono">
              <span className="text-slate-500 self-center mr-1">Patrón:</span>
              <button
                onClick={() => {
                  sistema.sampleB.cargarPatron('chirp_gravitacional');
                  triggerUpdate();
                }}
                className="px-2 py-0.5 rounded bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-800 cursor-pointer"
              >
                Chirp Grav
              </button>
              <button
                onClick={() => {
                  sistema.sampleB.cargarPatron('cuadrada_20hz');
                  triggerUpdate();
                }}
                className="px-2 py-0.5 rounded bg-amber-950 hover:bg-amber-900 text-amber-300 border border-amber-800 cursor-pointer"
              >
                Cuadrada 20Hz
              </button>
              <button
                onClick={() => {
                  sistema.sampleB.cargarPatron('ceros');
                  triggerUpdate();
                }}
                className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 cursor-pointer"
              >
                Ceros (0.0)
              </button>
            </div>

            <button
              onClick={() => {
                sistema.sampleB.reiniciar();
                triggerUpdate();
              }}
              className="text-[10px] font-mono text-rose-400 hover:text-rose-300 cursor-pointer flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Limpiar B</span>
            </button>
          </div>
        </div>
      </div>

      {/* Panel de Prueba Interactiva de Escritura y Lectura Indudable */}
      <div className="mt-4 bg-slate-950/70 p-4 rounded-lg border border-slate-800 space-y-3 font-mono text-xs">
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
          <span className="font-bold text-slate-200 flex items-center gap-2">
            <Binary className="w-4 h-4 text-cyan-400" />
            Consola de Acceso y Escritura Independiente (Ejemplo Oficial: Sample A [10, 20] = 1.0 | Sample B [10, 20] = -1.0)
          </span>
          <span className="text-[10px] text-slate-500">Mapeo fila [0..39], columna [0..39]</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 items-end">
          <div>
            <label className="text-[10px] text-slate-400 block mb-1">Fila [0..39]:</label>
            <input
              type="number"
              min="0"
              max="39"
              value={editFila}
              onChange={(e) => setEditFila(Math.max(0, Math.min(39, parseInt(e.target.value) || 0)))}
              className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100 outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <label className="text-[10px] text-slate-400 block mb-1">Columna [0..39]:</label>
            <input
              type="number"
              min="0"
              max="39"
              value={editCol}
              onChange={(e) => setEditCol(Math.max(0, Math.min(39, parseInt(e.target.value) || 0)))}
              className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100 outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <label className="text-[10px] text-cyan-400 block mb-1">Valor en Sample A:</label>
            <div className="flex gap-1.5">
              <input
                type="number"
                step="0.1"
                value={editValA}
                onChange={(e) => setEditValA(parseFloat(e.target.value) || 0)}
                className="w-full bg-slate-900 border border-cyan-800 rounded px-2 py-1.5 text-cyan-200 outline-none"
              />
              <button
                onClick={handleEscribirA}
                className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded font-bold cursor-pointer transition shrink-0"
              >
                Escribir A
              </button>
            </div>
          </div>

          <div>
            <label className="text-[10px] text-emerald-400 block mb-1">Valor en Sample B:</label>
            <div className="flex gap-1.5">
              <input
                type="number"
                step="0.1"
                value={editValB}
                onChange={(e) => setEditValB(parseFloat(e.target.value) || 0)}
                className="w-full bg-slate-900 border border-emerald-800 rounded px-2 py-1.5 text-emerald-200 outline-none"
              />
              <button
                onClick={handleEscribirB}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-bold cursor-pointer transition shrink-0"
              >
                Escribir B
              </button>
            </div>
          </div>
        </div>

        {/* Lectura en Tiempo Real de la posición seleccionada */}
        <div className="bg-slate-900 p-2.5 rounded border border-slate-800 flex flex-wrap items-center justify-between text-xs">
          <div className="flex items-center gap-4">
            <span className="text-slate-400">
              Posición activa: <strong className="text-slate-200">[{editFila}, {editCol}]</strong>
            </span>
            <span className="text-cyan-300">
              Sample A: <strong>{sistema.sampleA.leer(editFila, editCol).toFixed(4)}</strong>
            </span>
            <span className="text-emerald-300">
              Sample B: <strong>{sistema.sampleB.leer(editFila, editCol).toFixed(4)}</strong>
            </span>
          </div>

          <div className="text-[11px] text-slate-500">
            Diferencia absoluta: |A - B| = {(Math.abs(sistema.sampleA.leer(editFila, editCol) - sistema.sampleB.leer(editFila, editCol))).toFixed(4)}
          </div>
        </div>
      </div>
    </div>
  );
};
