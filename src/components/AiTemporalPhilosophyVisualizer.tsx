import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  StepForward,
  Code,
  History,
  Send,
} from 'lucide-react';
import {
  AiTemporalPhilosophyEngine,
  type AiTemporalUpdateResult,
  type HumanTimeStudyResult,
  type TemporalContinuityRecord,
} from '../engine/aiTemporalPhilosophyEngine';

interface AiTemporalPhilosophyVisualizerProps {
  onOpenPythonModal: () => void;
}

export const AiTemporalPhilosophyVisualizer: React.FC<
  AiTemporalPhilosophyVisualizerProps
> = ({ onOpenPythonModal }) => {
  const engineRef = useRef<AiTemporalPhilosophyEngine>(
    new AiTemporalPhilosophyEngine()
  );

  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [noteInput, setNoteInput] = useState<string>('');
  const [physicalInput, setPhysicalInput] = useState<string>('10.0');
  const [perceivedInput, setPerceivedInput] = useState<string>('14.5');
  const [studyError, setStudyError] = useState<string | null>(null);
  const [humanStudy, setHumanStudy] = useState<HumanTimeStudyResult>(() =>
    engineRef.current.studyHumanTime(10.0, 14.5)
  );

  const [snapshot, setSnapshot] = useState<{
    latest: AiTemporalUpdateResult;
    history: TemporalContinuityRecord[];
  }>(() => {
    const initial = engineRef.current.update({
      module: 'AI Philosophy',
      status: 'active',
    });
    return { latest: initial, history: [...engineRef.current.history] };
  });

  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      const next = engineRef.current.update({
        module: 'AI Philosophy',
        status: 'active',
      });
      setSnapshot({
        latest: next,
        history: [...engineRef.current.history],
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning]);

  const handleRecordCustomState = (e: React.FormEvent) => {
    e.preventDefault();
    const label = noteInput.trim() || 'manual_checkpoint';
    const next = engineRef.current.update({
      module: 'AI Philosophy',
      status: 'active',
      observation: label,
    });
    setSnapshot({
      latest: next,
      history: [...engineRef.current.history],
    });
    setNoteInput('');
  };

  const handleStep = () => {
    const next = engineRef.current.update({
      module: 'AI Philosophy',
      status: 'active',
    });
    setSnapshot({
      latest: next,
      history: [...engineRef.current.history],
    });
  };

  const handleReset = () => {
    engineRef.current.reset();
    const first = engineRef.current.update({
      module: 'AI Philosophy',
      status: 'active',
    });
    setSnapshot({
      latest: first,
      history: [...engineRef.current.history],
    });
  };

  const handleEvaluateHumanStudy = (e: React.FormEvent) => {
    e.preventDefault();
    setStudyError(null);
    const phys = Number(physicalInput);
    const perc = perceivedInput.trim() === '' ? null : Number(perceivedInput);

    try {
      const res = engineRef.current.studyHumanTime(phys, perc);
      setHumanStudy(res);
    } catch (err) {
      setStudyError(
        err instanceof Error ? err.message : 'Parámetros inválidos'
      );
    }
  };

  const principles = engineRef.current.principles;

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2.5">
            <History className="w-5 h-5 text-emerald-400 shrink-0" />
            <h2 className="text-lg font-semibold text-slate-100 tracking-tight">
              Filosofía Temporal de la IA (AITemporalPhilosophy)
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span>Continuidad de estados</span>
            <span aria-hidden="true">·</span>
            <span>Tiempo físico y computacional</span>
            <span aria-hidden="true">·</span>
            <span>Epistemología abierta</span>
            <span aria-hidden="true">·</span>
            <span
              className={`font-mono ${
                isRunning ? 'text-emerald-400' : 'text-amber-400'
              }`}
            >
              {isRunning ? '● Registro activo (1 Hz)' : '○ En pausa'}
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
            <span>{isRunning ? 'Pausar registro' : 'Reanudar registro'}</span>
          </button>

          <button
            type="button"
            onClick={handleStep}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <StepForward className="w-3.5 h-3.5 text-cyan-400" />
            <span>Registrar ciclo</span>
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
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-emerald-950 hover:bg-emerald-900 text-emerald-200 border border-emerald-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Code className="w-3.5 h-3.5 text-emerald-400" />
            <span>Ver script Python</span>
          </button>
        </div>
      </div>

      {/* Main Split Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Column: Principles & Human Time Study */}
        <div className="lg:col-span-4 bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-5">
          {/* Principles */}
          <div className="flex flex-col gap-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Principios Temporales del Sistema
            </h3>
            <div className="flex flex-col gap-2 text-xs font-mono">
              {Object.entries(principles).map(([key, val]) => (
                <div
                  key={key}
                  className="flex items-center justify-between py-1.5 border-b border-slate-800/70"
                >
                  <span className="text-slate-300">{key}</span>
                  <span
                    className={
                      val === true ? 'text-emerald-400' : 'text-amber-300'
                    }
                  >
                    {String(val)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Human Perception Study Tool */}
          <form
            onSubmit={handleEvaluateHumanStudy}
            className="pt-3 border-t border-slate-800 flex flex-col gap-3"
          >
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Estudio de Tiempo Humano (study_human_time)
            </h3>

            <div className="grid grid-cols-2 gap-2">
              <label className="flex flex-col gap-1 text-[11px] text-slate-400">
                <span>Físico (s)</span>
                <input
                  type="text"
                  value={physicalInput}
                  onChange={(e) => setPhysicalInput(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 font-mono tabular-nums focus:outline-none focus:border-emerald-500"
                />
              </label>

              <label className="flex flex-col gap-1 text-[11px] text-slate-400">
                <span>Percibido (s)</span>
                <input
                  type="text"
                  value={perceivedInput}
                  onChange={(e) => setPerceivedInput(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 font-mono tabular-nums focus:outline-none focus:border-emerald-500"
                />
              </label>
            </div>

            {studyError && (
              <p className="text-xs text-rose-400" role="alert">
                {studyError}
              </p>
            )}

            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 transition-colors cursor-pointer"
            >
              Calcular razón de percepción
            </button>

            <div className="bg-slate-900 border border-slate-800 rounded-lg p-3 text-xs font-mono tabular-nums flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">perception_ratio</span>
                <span className="text-cyan-300 font-semibold">
                  {humanStudy.perceptionRatio !== null
                    ? humanStudy.perceptionRatio.toFixed(4)
                    : 'null'}
                </span>
              </div>
              <span className="text-[11px] text-slate-500 font-sans">
                {humanStudy.note}
              </span>
            </div>
          </form>
        </div>

        {/* Right Column: Continuity Ledger & Open Question */}
        <div className="lg:col-span-8 bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-3">
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-amber-400 block">
                  evaluate_ai_experience() · status: {snapshot.latest.aiExperience.status}
                </span>
                <p className="text-sm text-slate-100 mt-1">
                  {snapshot.latest.aiExperience.question}
                </p>
              </div>
            </div>

            <form
              onSubmit={handleRecordCustomState}
              className="flex flex-col sm:flex-row gap-2"
            >
              <input
                type="text"
                placeholder="Añadir observación al registro de continuidad..."
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 font-mono focus:outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Send className="w-3.5 h-3.5 text-emerald-400" />
                <span>Registrar estado</span>
              </button>
            </form>
          </div>

          <div className="overflow-x-auto border-t border-slate-800 pt-3">
            <table className="w-full text-left text-xs font-mono tabular-nums">
              <thead>
                <tr className="text-[11px] uppercase text-slate-500 border-b border-slate-800">
                  <th className="py-2 pr-3 font-medium">Estado</th>
                  <th className="py-2 pr-3 font-medium">Elapsed (s)</th>
                  <th className="py-2 pr-3 font-medium">Timestamp ISO</th>
                  <th className="py-2 font-medium">Datos</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {snapshot.history
                  .slice(-8)
                  .reverse()
                  .map((rec) => (
                    <tr key={rec.state} className="text-slate-200">
                      <td className="py-2 pr-3 text-emerald-400 font-semibold">
                        #{rec.state}
                      </td>
                      <td className="py-2 pr-3 text-cyan-300">
                        {rec.elapsedSeconds.toFixed(3)} s
                      </td>
                      <td className="py-2 pr-3 text-slate-400">
                        {rec.recordedAt}
                      </td>
                      <td className="py-2 text-slate-300 truncate max-w-[240px]">
                        {JSON.stringify(rec.data)}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Bottom Precision Telemetry Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
          <span className="text-xs uppercase tracking-wider text-slate-400 block">
            Estado de Continuidad
          </span>
          <div className="mt-1 text-xl font-mono tabular-nums font-semibold text-emerald-400">
            #{snapshot.latest.computationalCycle}
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
          <span className="text-xs uppercase tracking-wider text-slate-400 block">
            Tiempo Físico Transcurrido
          </span>
          <div className="mt-1 flex items-baseline">
            <span className="text-xl font-mono tabular-nums font-semibold text-cyan-300">
              {snapshot.latest.physicalTime.elapsedSeconds.toFixed(3)}
            </span>
            <span className="text-xs uppercase font-mono text-slate-400 ml-1.5">
              s
            </span>
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
          <span className="text-xs uppercase tracking-wider text-slate-400 block">
            Intervalo de Ciclo
          </span>
          <div className="mt-1 flex items-baseline">
            <span className="text-xl font-mono tabular-nums font-semibold text-slate-100">
              {snapshot.latest.physicalTime.intervalSeconds.toFixed(4)}
            </span>
            <span className="text-xs uppercase font-mono text-slate-400 ml-1.5">
              s
            </span>
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
          <span className="text-xs uppercase tracking-wider text-slate-400 block">
            Experiencia Artificial
          </span>
          <div className="mt-1 text-xl font-mono font-semibold text-amber-300">
            {snapshot.latest.aiExperience.status}
          </div>
        </div>
      </div>
    </section>
  );
};
