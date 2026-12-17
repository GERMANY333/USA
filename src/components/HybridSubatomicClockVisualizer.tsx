import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  StepForward,
  Layers,
  ClipboardCheck,
  Code,
  Atom,
} from 'lucide-react';
import {
  globalHybridSubatomicClock,
  type HybridSubatomicClockEngine,
  type SubatomicClockRecord,
  type SubatomicClockAudit,
} from '../engine/hybridSubatomicClockEngine';

interface HybridSubatomicClockVisualizerProps {
  onOpenPythonModal: () => void;
}

export const HybridSubatomicClockVisualizer: React.FC<
  HybridSubatomicClockVisualizerProps
> = ({ onOpenPythonModal }) => {
  const engineRef = useRef<HybridSubatomicClockEngine>(
    globalHybridSubatomicClock
  );

  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [operationsPerTick, setOperationsPerTick] = useState<number>(1);
  const [cadenceHz, setCadenceHz] = useState<number>(2);
  const [records, setRecords] = useState<SubatomicClockRecord[]>(() => {
    if (engineRef.current.records.length === 0) {
      return engineRef.current.runBatch(10, 1);
    }
    return [...engineRef.current.records];
  });
  const [auditResult, setAuditResult] = useState<SubatomicClockAudit>(() =>
    engineRef.current.audit()
  );

  const syncFromEngine = () => {
    setRecords([...engineRef.current.records]);
    setAuditResult(engineRef.current.audit());
  };

  useEffect(() => {
    return engineRef.current.subscribe(() => {
      setRecords([...engineRef.current.records]);
      setAuditResult(engineRef.current.audit());
    });
  }, []);

  useEffect(() => {
    if (!isRunning) return;
    const intervalMs = Math.max(50, Math.round(1000 / cadenceHz));
    const id = window.setInterval(() => {
      engineRef.current.tick(operationsPerTick);
      syncFromEngine();
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [isRunning, cadenceHz, operationsPerTick]);

  const handleSingleTick = () => {
    engineRef.current.tick(operationsPerTick);
    syncFromEngine();
  };

  const handleBatch10Ticks = () => {
    engineRef.current.runBatch(10, operationsPerTick);
    syncFromEngine();
  };

  const handleRunAudit = () => {
    setAuditResult(engineRef.current.audit());
  };

  const handleReset = () => {
    setIsRunning(false);
    engineRef.current.reset();
    syncFromEngine();
  };

  const latestRecord =
    records.length > 0 ? records[records.length - 1] : null;

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2.5">
            <Atom className="w-5 h-5 text-cyan-400 shrink-0" />
            <h2 className="text-lg font-semibold text-slate-100 tracking-tight">
              Reloj Híbrido Subatómico (HybridSubatomicClock)
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span>Referencia física perf_counter</span>
            <span aria-hidden="true">·</span>
            <span>Ciclos computacionales discretos</span>
            <span aria-hidden="true">·</span>
            <span>Auditoría temporal UTC</span>
            <span aria-hidden="true">·</span>
            <span
              className={`font-mono ${
                isRunning ? 'text-emerald-400' : 'text-slate-400'
              }`}
            >
              {isRunning
                ? `● Muestreo activo (${cadenceHz} Hz)`
                : '○ En espera'}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsRunning((prev) => !prev)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {isRunning ? (
              <Pause className="w-3.5 h-3.5 text-amber-400" />
            ) : (
              <Play className="w-3.5 h-3.5 text-emerald-400" />
            )}
            <span>{isRunning ? 'Pausar flujo' : 'Iniciar flujo'}</span>
          </button>

          <button
            type="button"
            onClick={handleSingleTick}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <StepForward className="w-3.5 h-3.5 text-cyan-400" />
            <span>Tick (+{operationsPerTick})</span>
          </button>

          <button
            type="button"
            onClick={handleBatch10Ticks}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Layers className="w-3.5 h-3.5 text-cyan-400" />
            <span>Ejecutar 10 ticks</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
            <span>Reiniciar</span>
          </button>

          <button
            type="button"
            onClick={onOpenPythonModal}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-cyan-950 hover:bg-cyan-900 text-cyan-200 border border-cyan-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Code className="w-3.5 h-3.5 text-cyan-400" />
            <span>Ver script Python</span>
          </button>
        </div>
      </div>

      {/* Main Split Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Control & Audit Column */}
        <div className="lg:col-span-4 bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-5">
          <div className="flex flex-col gap-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Parámetros de Tick y Frecuencia
            </h3>

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300">Operaciones por tick</span>
                <span className="font-mono tabular-nums text-cyan-300">
                  {operationsPerTick} ops
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {[1, 5, 10, 40].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setOperationsPerTick(val)}
                    className={`py-1.5 rounded-lg text-xs font-mono tabular-nums transition-colors cursor-pointer border ${
                      operationsPerTick === val
                        ? 'bg-cyan-950 text-cyan-200 border-cyan-700'
                        : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                    }`}
                  >
                    +{val}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300">Cadencia automática</span>
                <span className="font-mono tabular-nums text-slate-200">
                  {cadenceHz} Hz
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {[1, 2, 10].map((hz) => (
                  <button
                    key={hz}
                    type="button"
                    onClick={() => setCadenceHz(hz)}
                    className={`py-1.5 rounded-lg text-xs font-mono tabular-nums transition-colors cursor-pointer border ${
                      cadenceHz === hz
                        ? 'bg-slate-800 text-slate-100 border-slate-600'
                        : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                    }`}
                  >
                    {hz} Hz
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Temporal Audit Panel */}
          <div className="pt-4 border-t border-slate-800 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Auditoría Temporal (audit)
              </h3>
              <button
                type="button"
                onClick={handleRunAudit}
                className="flex items-center gap-1.5 px-3 py-1 rounded-md text-[11px] font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <ClipboardCheck className="w-3 h-3 text-emerald-400" />
                <span>Actualizar</span>
              </button>
            </div>

            <pre className="bg-slate-900 border border-slate-800 rounded-lg p-3 text-[11px] font-mono tabular-nums text-emerald-300 overflow-x-auto leading-relaxed">
              {JSON.stringify(auditResult, null, 2)}
            </pre>
          </div>
        </div>

        {/* Right Records Table & Latest JSON Payload */}
        <div className="lg:col-span-8 bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Registro de Ticks Recientes (máx. 10 últimos visibles)
              </h3>
              <span className="text-xs font-mono tabular-nums text-slate-400">
                Total almacenados: {records.length}
              </span>
            </div>

            {records.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-500 border border-dashed border-slate-800 rounded-lg">
                Sin registros tras reinicio. Pulsa Tick o Ejecutar 10 ticks para muestrear.
              </div>
            ) : (
              <div className="overflow-x-auto border border-slate-800 rounded-lg">
                <table className="w-full text-left text-xs font-mono tabular-nums">
                  <thead className="bg-slate-900/70">
                    <tr className="text-[11px] uppercase text-slate-500 border-b border-slate-800">
                      <th className="py-2 px-3 font-medium">Ciclos</th>
                      <th className="py-2 px-3 font-medium">Tiempo Físico (s)</th>
                      <th className="py-2 px-3 font-medium">Unidades Internas</th>
                      <th className="py-2 px-3 font-medium">Timestamp UTC</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {records
                      .slice(-10)
                      .reverse()
                      .map((rec, idx) => (
                        <tr
                          key={`${rec.computational_cycles}-${rec.timestamp}-${idx}`}
                          className="text-slate-200"
                        >
                          <td className="py-2 px-3 text-cyan-300 font-semibold">
                            {rec.computational_cycles}
                          </td>
                          <td className="py-2 px-3 text-emerald-300">
                            {rec.physical_time_seconds.toFixed(6)} s
                          </td>
                          <td className="py-2 px-3 text-slate-300">
                            {rec.internal_time_units}
                          </td>
                          <td className="py-2 px-3 text-slate-400">
                            {rec.timestamp}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="border-t border-slate-800 pt-3 flex flex-col gap-2">
            <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
              Último registro JSON emitido por tick()
            </span>
            <pre className="bg-slate-900 border border-slate-800 rounded-lg p-3 text-[11px] font-mono tabular-nums text-cyan-200 overflow-x-auto">
              {latestRecord
                ? JSON.stringify(latestRecord, null, 2)
                : '{"status": "NO_DATA"}'}
            </pre>
          </div>
        </div>
      </div>

      {/* Bottom Precision Telemetry Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
          <span className="text-xs uppercase tracking-wider text-slate-400 block">
            Ciclos Computacionales
          </span>
          <div className="mt-1 flex items-baseline">
            <span className="text-xl font-mono tabular-nums font-semibold text-cyan-300">
              {auditResult.status === 'AUDIT_COMPLETE'
                ? auditResult.total_cycles
                : 0}
            </span>
            <span className="text-xs uppercase font-mono text-slate-400 ml-1.5">
              ciclos
            </span>
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
          <span className="text-xs uppercase tracking-wider text-slate-400 block">
            Tiempo Físico Transcurrido
          </span>
          <div className="mt-1 flex items-baseline">
            <span className="text-xl font-mono tabular-nums font-semibold text-emerald-300">
              {auditResult.status === 'AUDIT_COMPLETE'
                ? auditResult.physical_elapsed_seconds.toFixed(6)
                : '0.000000'}
            </span>
            <span className="text-xs uppercase font-mono text-slate-400 ml-1.5">
              s
            </span>
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
          <span className="text-xs uppercase tracking-wider text-slate-400 block">
            Unidades Internas
          </span>
          <div className="mt-1 flex items-baseline">
            <span className="text-xl font-mono tabular-nums font-semibold text-slate-100">
              {auditResult.status === 'AUDIT_COMPLETE'
                ? auditResult.internal_time_units
                : 0}
            </span>
            <span className="text-xs uppercase font-mono text-slate-400 ml-1.5">
              u.i.
            </span>
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
          <span className="text-xs uppercase tracking-wider text-slate-400 block">
            Estado de Auditoría
          </span>
          <div
            className={`mt-1 text-xl font-mono font-semibold ${
              auditResult.status === 'AUDIT_COMPLETE'
                ? 'text-emerald-400'
                : 'text-amber-400'
            }`}
          >
            {auditResult.status}
          </div>
        </div>
      </div>
    </section>
  );
};
