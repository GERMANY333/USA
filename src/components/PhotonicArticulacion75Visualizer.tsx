import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Code,
  Layers,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  globalArticulacion75,
  PALABRAS_DE_PRUEBA_75,
  type ElementoSemantico,
} from '../engine/photonicArticulacion75Engine';

interface PhotonicArticulacion75VisualizerProps {
  onOpenPythonModal: () => void;
}

const DEFAULT_INPUT = PALABRAS_DE_PRUEBA_75.join(' ');

export const PhotonicArticulacion75Visualizer: React.FC<
  PhotonicArticulacion75VisualizerProps
> = ({ onOpenPythonModal }) => {
  const [rawInput, setRawInput] = useState<string>(DEFAULT_INPUT);
  const [selectedWord, setSelectedWord] = useState<string>('EQUILIBRIO');

  const palabras = useMemo(() => {
    return rawInput
      .split(/[\s,;.\n\r]+/)
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
  }, [rawInput]);

  const resultado = useMemo(() => {
    return globalArticulacion75.procesar(palabras);
  }, [palabras]);

  const lexiconEntries = useMemo(() => {
    return Object.entries(globalArticulacion75.lexico);
  }, []);

  const valid7x5Count = useMemo(() => {
    return resultado.detalles_palabras.filter((item) => item.estructura_7x5)
      .length;
  }, [resultado.detalles_palabras]);

  const inspectedDetail = useMemo(() => {
    const found = resultado.detalles_palabras.find(
      (item) => item.palabra === globalArticulacion75.normalizar(selectedWord)
    );
    if (found) return found;
    if (resultado.detalles_palabras.length > 0) {
      return resultado.detalles_palabras[0];
    }
    return globalArticulacion75.reconocer_palabra(selectedWord || 'VIDA');
  }, [resultado.detalles_palabras, selectedWord]);

  const handleToggleLexiconWord = (word: string) => {
    const normalizedTarget = globalArticulacion75.normalizar(word);
    const existingNormalized = palabras.map((p) =>
      globalArticulacion75.normalizar(p)
    );
    if (existingNormalized.includes(normalizedTarget)) {
      const next = palabras.filter(
        (p) => globalArticulacion75.normalizar(p) !== normalizedTarget
      );
      setRawInput(next.join(' '));
    } else {
      const next = [...palabras, word];
      setRawInput(next.join(' '));
    }
    setSelectedWord(word);
  };

  const handleAddSampleUnknown = () => {
    const candidates = ['CONSCIENCIA', 'RESONANCIA', 'FOTONICA'];
    const existing = new Set(
      palabras.map((p) => globalArticulacion75.normalizar(p))
    );
    const nextWord =
      candidates.find((c) => !existing.has(c)) ?? 'TRANSFORMACION';
    setRawInput((prev) => (prev.trim() ? `${prev.trim()} ${nextWord}` : nextWord));
    setSelectedWord(nextWord);
  };

  const handleLoadDefaults = () => {
    setRawInput(DEFAULT_INPUT);
    setSelectedWord('EQUILIBRIO');
  };

  const handleClear = () => {
    setRawInput('');
  };

  const categoryEntries: [string, ElementoSemantico[]][] = Object.entries(
    resultado.analisis.grupos_semanticos
  );

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-cyan-400 shrink-0" />
            <h2 className="text-lg font-semibold text-slate-100 tracking-tight">
              Motor Articulatorio 7×5 y Síntesis Semántico-Filosófica
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span>Hasta 7 grupos vocálicos y 5 consonánticos</span>
            <span aria-hidden="true">·</span>
            <span>Normalización NFD sin tildes</span>
            <span aria-hidden="true">·</span>
            <span>Léxico experimental de 16 conceptos</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-emerald-400">
              ● {resultado.estructura}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleLoadDefaults}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5 text-cyan-400" />
            <span>Cargar 12 de prueba</span>
          </button>

          <button
            type="button"
            onClick={handleAddSampleUnknown}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5 text-amber-400" />
            <span>Añadir no reconocida</span>
          </button>

          <button
            type="button"
            onClick={handleClear}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5 text-slate-400" />
            <span>Limpiar</span>
          </button>

          <button
            type="button"
            onClick={onOpenPythonModal}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Code className="w-3.5 h-3.5" />
            <span>Python 7×5</span>
          </button>
        </div>
      </div>

      {/* KPI Summary Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-1">
          <span className="text-[11px] uppercase tracking-wider text-slate-400">
            Palabras Reconocidas
          </span>
          <div className="flex items-baseline">
            <span className="text-2xl font-mono font-semibold tabular-nums text-emerald-400">
              {resultado.palabras_reconocidas.length}
            </span>
            <span className="text-xs uppercase font-mono text-slate-400 ml-1.5">
              / {palabras.length} entradas
            </span>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-400">
            No reconocidas: {resultado.palabras_no_reconocidas.length}
          </span>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-1">
          <span className="text-[11px] uppercase tracking-wider text-slate-400">
            Validación 7×5
          </span>
          <div className="flex items-baseline">
            <span className="text-2xl font-mono font-semibold tabular-nums text-cyan-400">
              {valid7x5Count}
            </span>
            <span className="text-xs uppercase font-mono text-slate-400 ml-1.5">
              / {palabras.length} válidas
            </span>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-400">
            Límite: ≤7 V · ≤5 C
          </span>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-1">
          <span className="text-[11px] uppercase tracking-wider text-slate-400">
            Conceptos Detectados
          </span>
          <div className="flex items-baseline">
            <span className="text-2xl font-mono font-semibold tabular-nums text-slate-100">
              {resultado.analisis.conceptos_detectados.length}
            </span>
            <span className="text-xs uppercase font-mono text-slate-400 ml-1.5">
              / 7 categorías
            </span>
          </div>
          <span className="text-xs text-slate-400 truncate">
            {resultado.analisis.conceptos_detectados.length > 0
              ? resultado.analisis.conceptos_detectados.join(' · ')
              : 'Sin categorías activas'}
          </span>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-1">
          <span className="text-[11px] uppercase tracking-wider text-slate-400">
            Palabra Inspeccionada
          </span>
          <div className="flex items-baseline">
            <span className="text-xl font-mono font-semibold tabular-nums text-slate-100 truncate">
              {inspectedDetail.palabra || '—'}
            </span>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-400">
            {inspectedDetail.numero_consonantes}C ·{' '}
            {inspectedDetail.numero_vocales}V{' '}
            {inspectedDetail.estructura_7x5 ? '(● 7×5 OK)' : '(▲ Excede)'}
          </span>
        </div>
      </div>

      {/* Input Editor & Interactive Lexicon Selector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 flex flex-col gap-3">
          <label
            htmlFor="articulacion-75-input"
            className="text-xs font-medium text-slate-300"
          >
            Secuencia de palabras de entrada (separadas por espacio o coma)
          </label>
          <textarea
            id="articulacion-75-input"
            rows={4}
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
            placeholder="Escribe palabras como VIDA, TIEMPO, LUZ, MENTE, EQUILIBRIO..."
            className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-3.5 py-2.5 text-sm font-mono text-slate-100 focus:outline-none transition-colors"
          />

          <div className="flex flex-col gap-2 pt-1">
            <span className="text-xs text-slate-400">
              Léxico integrado (clic para activar o quitar de la secuencia):
            </span>
            <div className="flex flex-wrap gap-1.5">
              {lexiconEntries.map(([word, info]) => {
                const isActive = palabras.some(
                  (p) => globalArticulacion75.normalizar(p) === word
                );
                return (
                  <button
                    key={word}
                    type="button"
                    onClick={() => handleToggleLexiconWord(word)}
                    title={`${info.categoria}: ${info.significado}`}
                    className={`px-2.5 py-1 rounded-md text-xs font-mono transition-colors cursor-pointer whitespace-nowrap shrink-0 border ${
                      isActive
                        ? 'bg-cyan-950/70 border-cyan-700 text-cyan-200'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                    }`}
                  >
                    {word}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 7x5 Articulatory Inspector & Philosophical Synthesis */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          {/* Single Word 7x5 Matrix Breakdown */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-cyan-400" />
                <span className="text-sm font-medium text-slate-200">
                  Descomposición Articulatoria 7×5:{' '}
                  <span className="font-mono text-cyan-300">
                    {inspectedDetail.palabra || '—'}
                  </span>
                </span>
              </div>
              <span
                className={`text-xs font-mono ${
                  inspectedDetail.estructura_7x5
                    ? 'text-emerald-400'
                    : 'text-amber-400'
                }`}
              >
                {inspectedDetail.estructura_7x5
                  ? '● Dentro de 7×5'
                  : '▲ Excede límite 7×5'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="flex flex-col gap-1.5">
                <span className="text-slate-400">
                  Grupos Vocálicos ({inspectedDetail.numero_vocales}/7)
                </span>
                <div className="grid grid-cols-7 gap-1 font-mono tabular-nums">
                  {Array.from({ length: 7 }).map((_, idx) => {
                    const vow = inspectedDetail.grupos_vocalicos[idx];
                    return (
                      <div
                        key={`v-${idx}`}
                        className={`h-8 flex items-center justify-center rounded border text-xs ${
                          vow
                            ? 'bg-slate-900 border-emerald-700/70 text-emerald-300 font-semibold'
                            : 'bg-slate-900/40 border-slate-800 text-slate-600'
                        }`}
                      >
                        {vow || '·'}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-slate-400">
                  Grupos Consonánticos ({inspectedDetail.numero_consonantes}/5)
                </span>
                <div className="grid grid-cols-5 gap-1 font-mono tabular-nums">
                  {Array.from({ length: 5 }).map((_, idx) => {
                    const grp = inspectedDetail.grupos_consonanticos[idx];
                    return (
                      <div
                        key={`c-${idx}`}
                        className={`h-8 flex items-center justify-center rounded border text-xs ${
                          grp
                            ? 'bg-slate-900 border-cyan-700/70 text-cyan-300 font-semibold'
                            : 'bg-slate-900/40 border-slate-800 text-slate-600'
                        }`}
                      >
                        {grp || '·'}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {inspectedDetail.reconocida ? (
              <div className="text-xs text-slate-300 border-t border-slate-800 pt-2.5 flex flex-wrap items-center gap-2">
                <span className="font-mono text-emerald-400">
                  ● Reconocida
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-slate-400">
                  [{inspectedDetail.categoria}]
                </span>
                <span aria-hidden="true">·</span>
                <span>{inspectedDetail.significado}</span>
              </div>
            ) : (
              <div className="text-xs text-slate-400 border-t border-slate-800 pt-2.5">
                ○ Palabra fuera del léxico experimental actual (sin categoría
                asignada).
              </div>
            )}
          </div>

          {/* Philosophical Synthesis */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-2">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span>Síntesis Semántico-Filosófica</span>
            </div>
            <p className="text-sm text-slate-200 leading-relaxed">
              {resultado.analisis.sintesis}
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Split: Word Breakdown Table + Semantic Category Grouping */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 border-t border-slate-800 pt-5">
        {/* Word Matrix Table */}
        <div className="lg:col-span-7 flex flex-col gap-2.5">
          <h3 className="text-sm font-medium text-slate-200">
            Registro Articulatorio por Palabra
          </h3>
          {resultado.detalles_palabras.length === 0 ? (
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs text-slate-400">
              Introduce al menos una palabra para analizar su estructura 7×5.
            </div>
          ) : (
            <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-x-auto max-h-72 overflow-y-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="sticky top-0 bg-slate-900 text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="py-2.5 px-3 font-medium">Palabra</th>
                    <th className="py-2.5 px-3 font-medium">Consonantes</th>
                    <th className="py-2.5 px-3 font-medium">Vocales</th>
                    <th className="py-2.5 px-3 font-medium text-right">
                      C / V
                    </th>
                    <th className="py-2.5 px-3 font-medium">Estructura</th>
                    <th className="py-2.5 px-3 font-medium">Léxico</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {resultado.detalles_palabras.map((row, index) => (
                    <tr
                      key={`${row.palabra}-${index}`}
                      onClick={() => setSelectedWord(row.palabra)}
                      className={`cursor-pointer transition-colors ${
                        inspectedDetail.palabra === row.palabra
                          ? 'bg-slate-800/60'
                          : 'hover:bg-slate-900/70'
                      }`}
                    >
                      <td className="py-2 px-3 font-mono font-semibold text-slate-100">
                        {row.palabra}
                      </td>
                      <td className="py-2 px-3 font-mono text-cyan-300">
                        {row.grupos_consonanticos.join(' · ') || '—'}
                      </td>
                      <td className="py-2 px-3 font-mono text-emerald-300">
                        {row.grupos_vocalicos.join(' · ') || '—'}
                      </td>
                      <td className="py-2 px-3 font-mono tabular-nums text-right text-slate-300">
                        {row.numero_consonantes} / {row.numero_vocales}
                      </td>
                      <td className="py-2 px-3 font-mono whitespace-nowrap">
                        <span
                          className={
                            row.estructura_7x5
                              ? 'text-emerald-400'
                              : 'text-amber-400'
                          }
                        >
                          {row.estructura_7x5 ? '● 7×5 OK' : '▲ Excede'}
                        </span>
                      </td>
                      <td className="py-2 px-3 whitespace-nowrap">
                        {row.reconocida ? (
                          <span className="font-mono text-cyan-300">
                            {row.categoria}
                          </span>
                        ) : (
                          <span className="text-slate-500">No reconocida</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Semantic Grouping */}
        <div className="lg:col-span-5 flex flex-col gap-2.5">
          <h3 className="text-sm font-medium text-slate-200">
            Agrupación Semántica por Categoría
          </h3>
          {categoryEntries.length === 0 ? (
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs text-slate-400">
              No hay palabras reconocidas para agrupar semánticamente.
            </div>
          ) : (
            <div className="bg-slate-950 border border-slate-800 rounded-xl divide-y divide-slate-800 max-h-72 overflow-y-auto">
              {categoryEntries.map(([categoria, elementos]) => (
                <div key={categoria} className="p-3.5 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-semibold text-cyan-300 uppercase">
                      {categoria}
                    </span>
                    <span className="font-mono tabular-nums text-slate-400">
                      {elementos.length}{' '}
                      {elementos.length === 1 ? 'término' : 'términos'}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    {elementos.map((el) => (
                      <div
                        key={el.palabra}
                        className="text-xs text-slate-300 flex flex-wrap items-baseline gap-1.5"
                      >
                        <span className="font-mono font-semibold text-slate-100">
                          {el.palabra}
                        </span>
                        <span className="text-slate-500" aria-hidden="true">
                          -&gt;
                        </span>
                        <span className="text-slate-400">{el.significado}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
