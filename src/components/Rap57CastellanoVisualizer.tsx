import React, { useMemo, useState } from 'react';
import { BookOpen, Code, Plus, RotateCcw, Search } from 'lucide-react';
import {
  globalRap57Castellano,
  MAX_CONSONANTES_CASTELLANO,
  MAX_VOCALES_CASTELLANO,
} from '../engine/rap57CastellanoEngine';

interface Rap57CastellanoVisualizerProps {
  onOpenPythonModal: () => void;
}

const PRESETS_CASTELLANO = [
  { palabra: 'universo', contexto: 'verso cosmos materia infinito' },
  { palabra: 'energía', contexto: 'armonia luz frecuencia ciencia' },
  { palabra: 'conocimiento', contexto: 'pensamiento fundamento ciencia' },
  { palabra: 'fotónico', contexto: 'armonico atomico magnetico' },
  { palabra: 'evolución', contexto: 'transformacion conciencia vida' },
  { palabra: 'caminando', contexto: 'imaginando despertando creando' },
];

export const Rap57CastellanoVisualizer: React.FC<
  Rap57CastellanoVisualizerProps
> = ({ onOpenPythonModal }) => {
  const [palabra, setPalabra] = useState<string>('universo');
  const [contexto, setContexto] = useState<string>(
    'verso cosmos materia infinito'
  );
  const [bpm, setBpm] = useState<number>(90);
  const [libRevision, setLibRevision] = useState<number>(0);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const searchResult = useMemo(() => {
    void libRevision;
    return globalRap57Castellano.search(palabra, contexto, bpm);
  }, [palabra, contexto, bpm, libRevision]);

  const bibliotecaCount = useMemo(() => {
    void libRevision;
    return globalRap57Castellano.getBiblioteca().length;
  }, [libRevision]);

  const { articulacion, terminacion, resultados } = searchResult;
  const beatSeconds = 60 / (bpm > 0 ? bpm : 90);

  const handleAddWord = () => {
    const res = globalRap57Castellano.addWord(palabra);
    if (res.status === 'added') {
      setLibRevision((r) => r + 1);
      setStatusMsg(`Palabra añadida: ${res.word}`);
    } else if (res.status === 'exists') {
      setStatusMsg(`Ya existe en biblioteca: ${res.word}`);
    } else if (res.status === 'invalid_limits') {
      setStatusMsg('Excede límites articulatorios 7C / 5V');
    } else {
      setStatusMsg('Introduce una palabra válida.');
    }
  };

  const handleReset = () => {
    globalRap57Castellano.resetBiblioteca();
    setLibRevision((r) => r + 1);
    setStatusMsg('Biblioteca restablecida (51 palabras)');
  };

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-cyan-400 shrink-0" />
            <h2 className="text-lg font-semibold text-slate-100 tracking-tight">
              Módulo 57 — Articulación, Fonemas Aproximados y Rimas en Castellano
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span>Niveles sonoros: 100 / 75 / 65 / 40</span>
            <span aria-hidden="true">·</span>
            <span>Bono contextual: 0–30 pts (máx. 130)</span>
            <span aria-hidden="true">·</span>
            <span>Biblioteca inicial de {bibliotecaCount} voces</span>
            <span aria-hidden="true">·</span>
            <span
              className={`font-mono ${
                articulacion?.valida ? 'text-emerald-400' : 'text-amber-400'
              }`}
            >
              {articulacion?.valida
                ? '● Dentro de límites 7/5'
                : '▲ Sin palabra o excede 7/5'}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
            <span>Restablecer Biblioteca</span>
          </button>

          <button
            type="button"
            onClick={onOpenPythonModal}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Code className="w-3.5 h-3.5" />
            <span>Python 57 Castellano</span>
          </button>
        </div>
      </div>

      {/* 4-KPI Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-1">
          <span className="text-[11px] uppercase tracking-wider text-slate-400">
            Palabra Analizada
          </span>
          <div className="flex items-baseline">
            <span className="text-xl font-mono font-semibold tabular-nums text-cyan-400 truncate">
              {(articulacion?.palabra || '—').toUpperCase()}
            </span>
          </div>
          <span className="text-xs font-mono text-slate-400">
            Terminación: -{terminacion || '—'}
          </span>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-1">
          <span className="text-[11px] uppercase tracking-wider text-slate-400">
            Grupos Consonánticos / Vocálicos
          </span>
          <div className="flex items-baseline">
            <span className="text-2xl font-mono font-semibold tabular-nums text-slate-100">
              {articulacion?.total_consonantes ?? 0}C ·{' '}
              {articulacion?.total_vocales ?? 0}V
            </span>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-400">
            Máximo: {MAX_CONSONANTES_CASTELLANO}C / {MAX_VOCALES_CASTELLANO}V
          </span>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-1">
          <span className="text-[11px] uppercase tracking-wider text-slate-400">
            Tempo BPM de Referencia
          </span>
          <div className="flex items-baseline">
            <span className="text-2xl font-mono font-semibold tabular-nums text-emerald-400">
              {searchResult.bpm}
            </span>
            <span className="text-xs uppercase font-mono text-slate-400 ml-1.5">
              BPM
            </span>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-400">
            Pulso: {beatSeconds.toFixed(4)} s · Compás {(beatSeconds * 4).toFixed(3)} s
          </span>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-1">
          <span className="text-[11px] uppercase tracking-wider text-slate-400">
            Rimas Compatibles
          </span>
          <div className="flex items-baseline">
            <span className="text-2xl font-mono font-semibold tabular-nums text-slate-100">
              {resultados.length}
            </span>
            <span className="text-xs uppercase font-mono text-slate-400 ml-1.5">
              / {bibliotecaCount} voces
            </span>
          </div>
          <span className="text-xs font-mono text-slate-400 truncate">
            Líder: {resultados[0]?.palabra ?? '—'} ({resultados[0]?.total ?? 0}{' '}
            pts)
          </span>
        </div>
      </div>

      {/* Controls + Breakdown + Results */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <label className="flex flex-col gap-1 sm:col-span-2">
                <span className="text-slate-400">Palabra de entrada</span>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={palabra}
                    onChange={(e) => setPalabra(e.target.value)}
                    placeholder="Ej: universo, energía, fotónico"
                    className="w-full bg-slate-900 border border-slate-700 focus:border-cyan-500 rounded-lg pl-8 pr-3 py-2 font-mono text-slate-100 focus:outline-none"
                  />
                </div>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-slate-400">Tempo BPM</span>
                <input
                  type="number"
                  min={40}
                  max={240}
                  step={1}
                  value={bpm}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (Number.isFinite(v) && v > 0) setBpm(v);
                  }}
                  className="bg-slate-900 border border-slate-700 focus:border-cyan-500 rounded-lg px-2.5 py-2 font-mono tabular-nums text-slate-100 focus:outline-none"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1 text-xs">
              <span className="text-slate-400">
                Contexto / significado / tema
              </span>
              <input
                type="text"
                value={contexto}
                onChange={(e) => setContexto(e.target.value)}
                placeholder="Ej: verso cosmos materia infinito"
                className="w-full bg-slate-900 border border-slate-700 focus:border-cyan-500 rounded-lg px-3 py-2 font-mono text-slate-100 focus:outline-none"
              />
            </label>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {PRESETS_CASTELLANO.map((preset) => (
                <button
                  key={preset.palabra}
                  type="button"
                  onClick={() => {
                    setPalabra(preset.palabra);
                    setContexto(preset.contexto);
                  }}
                  className={`px-2.5 py-1 rounded-md text-xs font-mono border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    palabra.trim().toLowerCase() === preset.palabra
                      ? 'bg-cyan-950/70 border-cyan-700 text-cyan-200'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {preset.palabra}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={handleAddWord}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Añadir a biblioteca</span>
              </button>

              {statusMsg && (
                <span className="text-[11px] font-mono text-emerald-400 truncate">
                  {statusMsg}
                </span>
              )}
            </div>
          </div>

          {/* Articulatory Breakdown */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-3 text-xs">
            <span className="font-medium text-slate-200">
              Desglose Articulatorio (C | V)
            </span>

            <div className="flex flex-col gap-2 font-mono">
              <div>
                <span className="text-slate-400">Grupos consonánticos: </span>
                <span className="text-cyan-300">
                  {articulacion?.consonantes.join(' | ') || '—'}
                </span>
              </div>
              <div>
                <span className="text-slate-400">Grupos vocálicos: </span>
                <span className="text-emerald-300">
                  {articulacion?.vocales.join(' | ') || '—'}
                </span>
              </div>
            </div>

            <div className="border-t border-slate-800 pt-2 text-[11px] text-slate-400">
              Escala sonora: <span className="font-mono text-slate-200">100</span>{' '}
              terminación idéntica ·{' '}
              <span className="font-mono text-slate-200">75</span> sufijo común ·{' '}
              <span className="font-mono text-slate-200">65</span> asonancia exacta ·{' '}
              <span className="font-mono text-slate-200">40</span> vocal final.
            </div>
          </div>
        </div>

        {/* Results Table */}
        <div className="lg:col-span-7 bg-slate-950 border border-slate-800 rounded-xl overflow-x-auto max-h-[420px] overflow-y-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="sticky top-0 bg-slate-900 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-2.5 px-3 font-medium">#</th>
                <th className="py-2.5 px-3 font-medium">Palabra</th>
                <th className="py-2.5 px-3 font-medium text-right">Sonido /100</th>
                <th className="py-2.5 px-3 font-medium text-right">Contexto /30</th>
                <th className="py-2.5 px-3 font-medium text-right">Total</th>
                <th className="py-2.5 px-3 font-medium">Grupos C</th>
                <th className="py-2.5 px-3 font-medium">Grupos V</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {resultados.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-8 px-3 text-center text-slate-400"
                  >
                    No se han encontrado coincidencias válidas dentro de los límites 7/5.
                  </td>
                </tr>
              ) : (
                resultados.map((item, idx) => (
                  <tr
                    key={item.palabra}
                    onClick={() => setPalabra(item.palabra)}
                    title="Clic para analizar esta palabra"
                    className="hover:bg-slate-900/70 cursor-pointer transition-colors"
                  >
                    <td className="py-2 px-3 font-mono tabular-nums text-slate-500">
                      {idx + 1}
                    </td>
                    <td className="py-2 px-3 font-mono font-semibold text-slate-100">
                      {item.palabra}
                    </td>
                    <td className="py-2 px-3 font-mono tabular-nums text-right text-cyan-300">
                      {item.rima}
                    </td>
                    <td className="py-2 px-3 font-mono tabular-nums text-right text-emerald-300">
                      {item.contexto}
                    </td>
                    <td className="py-2 px-3 font-mono tabular-nums text-right font-semibold text-slate-100">
                      {item.total}
                    </td>
                    <td className="py-2 px-3 font-mono text-cyan-300/90">
                      {item.articulacion.consonantes.join(' | ')}
                    </td>
                    <td className="py-2 px-3 font-mono text-emerald-300/90">
                      {item.articulacion.vocales.join(' | ')}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
