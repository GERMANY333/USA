import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Code,
  Layers,
  Play,
  RotateCcw,
  Terminal,
} from 'lucide-react';
import {
  ASP_LEXICON,
  DEFAULT_ASP_SAMPLE_TEXT,
  type AspGroupDefinition,
  type SemanticDomainEntry,
  globalArticulatedSemanticPhilosophical,
} from '../engine/photonicArticulatedSemanticPhilosophicalEngine';

interface PhotonicArticulatedSemanticPhilosophicalVisualizerProps {
  onOpenPythonModal: () => void;
}

export const PhotonicArticulatedSemanticPhilosophicalVisualizer: React.FC<
  PhotonicArticulatedSemanticPhilosophicalVisualizerProps
> = ({ onOpenPythonModal }) => {
  const [textInput, setTextInput] = useState<string>(DEFAULT_ASP_SAMPLE_TEXT);
  const [selectedWordIndex, setSelectedWordIndex] = useState<number>(0);
  const [isRunningPython, setIsRunningPython] = useState<boolean>(false);
  const [pythonResponse, setPythonResponse] = useState<{
    ok: boolean;
    result: unknown;
    error?: string;
  } | null>(null);

  const inventory = useMemo(
    () => globalArticulatedSemanticPhilosophical.getInventory(),
    []
  );

  const result = useMemo(
    () => globalArticulatedSemanticPhilosophical.process(textInput),
    [textInput]
  );

  const within7x5Count = useMemo(
    () =>
      result.articulated_analysis.filter((item) => item.within_7x5_bounds)
        .length,
    [result.articulated_analysis]
  );

  const activeWordDetail = useMemo(() => {
    if (result.articulated_analysis.length === 0) return null;
    const safeIdx = Math.min(
      selectedWordIndex,
      result.articulated_analysis.length - 1
    );
    return result.articulated_analysis[safeIdx];
  }, [result.articulated_analysis, selectedWordIndex]);

  const lexiconWords = useMemo(() => Object.keys(ASP_LEXICON), []);

  const currentNormalizedSet = useMemo(() => {
    return new Set(
      result.articulated_analysis.map((item) => item.normalized)
    );
  }, [result.articulated_analysis]);

  const handleToggleConceptWord = (word: string) => {
    const tokens = textInput
      .split(/\s+/)
      .map((t) => t.trim())
      .filter((t) => t.length > 0);
    const normTarget = globalArticulatedSemanticPhilosophical.normalizeUpper(word);
    const exists = tokens.some(
      (t) => globalArticulatedSemanticPhilosophical.normalizeUpper(t) === normTarget
    );
    if (exists) {
      const next = tokens.filter(
        (t) =>
          globalArticulatedSemanticPhilosophical.normalizeUpper(t) !== normTarget
      );
      setTextInput(next.join(' '));
    } else {
      setTextInput([...tokens, word.toLowerCase()].join(' '));
    }
  };

  const handleRunPythonBackend = async () => {
    setIsRunningPython(true);
    setPythonResponse(null);
    try {
      const res = await fetch('/api/universal-motor/execute-python', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          modulePath: 'photonic_articulated_semantic_philosophical',
          moduleId: 'py_articulated_semantic_philosophical',
          name: 'Articulado Semántico-Filosófico',
          operation: 'process',
          payload: { text_or_words: textInput },
        }),
      });
      const data = await res.json();
      if (!res.ok || data.success === false) {
        setPythonResponse({
          ok: false,
          result: data,
          error:
            data.error ||
            'Error ejecutando photonic_articulated_semantic_philosophical.py',
        });
      } else {
        setPythonResponse({
          ok: true,
          result: data.result ?? data,
        });
      }
    } catch (err) {
      setPythonResponse({
        ok: false,
        result: null,
        error: err instanceof Error ? err.message : 'Error de conexión',
      });
    } finally {
      setIsRunningPython(false);
    }
  };

  const handleReset = () => {
    setTextInput(DEFAULT_ASP_SAMPLE_TEXT);
    setSelectedWordIndex(0);
    setPythonResponse(null);
  };

  const semanticDomainEntries: [string, SemanticDomainEntry[]][] =
    Object.entries(result.semantic_analysis.semantic_domains);

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-cyan-400 shrink-0" />
            <h2 className="text-lg font-semibold text-slate-100 tracking-tight">
              Motor Articulado, Semántico y Filosófico
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span>{inventory.module}</span>
            <span aria-hidden="true">·</span>
            <span>7 grupos vocálicos (V1–V7) y 5 consonánticos (C1–C5)</span>
            <span aria-hidden="true">·</span>
            <span>{inventory.lexicon_size} conceptos en {inventory.domains.length} dominios</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-emerald-400">
              ● {result.validation.status} ({result.validation.total_groups} grupos)
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleRunPythonBackend}
            disabled={isRunningPython}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-cyan-600 hover:bg-cyan-500 disabled:opacity-60 text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Play className="w-3.5 h-3.5" />
            <span>
              {isRunningPython ? 'Ejecutando...' : 'Ejecutar en Python 3'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
            <span>Restablecer</span>
          </button>

          <button
            type="button"
            onClick={onOpenPythonModal}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Code className="w-3.5 h-3.5" />
            <span>Ver Python ASP</span>
          </button>
        </div>
      </div>

      {/* 4-KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-1">
          <span className="text-xs font-medium text-slate-400">
            Palabras Analizadas
          </span>
          <div className="flex items-baseline">
            <span className="text-2xl font-mono font-semibold tabular-nums text-cyan-400">
              {result.total_words}
            </span>
            <span className="text-xs font-mono text-slate-400 ml-1.5">
              términos
            </span>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-400">
            No reconocidas: {result.semantic_analysis.unrecognized_words.length}
          </span>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-1">
          <span className="text-xs font-medium text-slate-400">
            Validación Articulatoria 7×5
          </span>
          <div className="flex items-baseline">
            <span className="text-2xl font-mono font-semibold tabular-nums text-emerald-400">
              {within7x5Count}
            </span>
            <span className="text-xs font-mono text-slate-400 ml-1.5">
              / {result.total_words} válidas
            </span>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-400">
            Máximo: ≤{inventory.limits.max_vowels} V · ≤
            {inventory.limits.max_consonants} C
          </span>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-1">
          <span className="text-xs font-medium text-slate-400">
            Dominios Semánticos
          </span>
          <div className="flex items-baseline">
            <span className="text-2xl font-mono font-semibold tabular-nums text-amber-400">
              {result.semantic_analysis.domains_detected.length}
            </span>
            <span className="text-xs font-mono text-slate-400 ml-1.5">
              / {inventory.domains.length} activos
            </span>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-400">
            Reconocidas: {result.semantic_analysis.recognized_words.length}
          </span>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-1">
          <span className="text-xs font-medium text-slate-400">
            Proposiciones Filosóficas
          </span>
          <div className="flex items-baseline">
            <span className="text-2xl font-mono font-semibold tabular-nums text-slate-100">
              {result.philosophical_synthesis.propositions.length}
            </span>
            <span className="text-xs font-mono text-slate-400 ml-1.5">
              axiomas
            </span>
          </div>
          <span className="text-xs font-mono text-slate-400">
            Versión {result.version} · Motor independiente
          </span>
        </div>
      </div>

      {/* Main Asymmetric Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Input + Lexicon Selector + Philosophical Synthesis */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label
                htmlFor="asp-text-input"
                className="text-xs font-medium text-slate-300"
              >
                Secuencia de palabras o frase conceptual
              </label>
              <textarea
                id="asp-text-input"
                rows={3}
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Introduce palabras como vida, tiempo, luz, mente, armonia, etica..."
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-sm text-slate-100 font-mono focus:outline-none focus:ring-1 focus:ring-cyan-500 resize-y"
              />
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-xs font-medium text-slate-400">
                Léxico conceptual (clic para incluir o retirar)
              </span>
              <div className="flex flex-wrap gap-1.5">
                {lexiconWords.map((word) => {
                  const active = currentNormalizedSet.has(word);
                  return (
                    <button
                      key={word}
                      type="button"
                      onClick={() => handleToggleConceptWord(word)}
                      className={`px-2 py-1 rounded-md text-[11px] font-mono transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-cyan-600 text-white'
                          : 'bg-slate-900 text-slate-300 border border-slate-800 hover:border-slate-600'
                      }`}
                    >
                      {word}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Stage 3: Philosophical Synthesis */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="flex items-center gap-1.5 text-sm font-semibold text-slate-200">
                <Layers className="w-4 h-4 text-cyan-400" />
                <span>Síntesis Filosófica Estructurada</span>
              </span>
              <span className="text-xs font-mono tabular-nums text-slate-400">
                {result.philosophical_synthesis.propositions.length} principios
              </span>
            </div>

            <p className="text-sm text-slate-200 leading-relaxed">
              {result.philosophical_synthesis.synthesis}
            </p>

            {result.philosophical_synthesis.propositions.length > 0 && (
              <div className="flex flex-col gap-2 pt-2 border-t border-slate-800">
                {result.philosophical_synthesis.domains_detected.map(
                  (domain, idx) => (
                    <div
                      key={domain}
                      className="flex flex-col gap-0.5 text-xs bg-slate-900/60 border border-slate-800 rounded-lg p-2.5"
                    >
                      <span className="font-mono text-cyan-400 font-semibold">
                        {String(idx + 1).padStart(2, '0')}. {domain}
                      </span>
                      <span className="text-slate-300">
                        {result.philosophical_synthesis.propositions[idx]}
                      </span>
                    </div>
                  )
                )}
              </div>
            )}
          </div>

          {/* Python 3 Real Backend Output */}
          {pythonResponse && (
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 font-medium text-slate-200">
                  <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                  <span>
                    Ejecución real Python 3 (photonic_articulated_semantic_philosophical.py)
                  </span>
                </span>
                <span
                  className={`font-mono ${
                    pythonResponse.ok ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {pythonResponse.ok ? '● OK' : '✖ ERROR'}
                </span>
              </div>
              {pythonResponse.error ? (
                <div className="text-xs font-mono text-rose-300 bg-slate-900 border border-slate-800 rounded-lg p-3">
                  {pythonResponse.error}
                </div>
              ) : (
                <pre className="text-xs font-mono text-emerald-300 bg-slate-900 border border-slate-800 rounded-lg p-3 max-h-56 overflow-auto leading-relaxed">
                  {JSON.stringify(pythonResponse.result, null, 2)}
                </pre>
              )}
            </div>
          )}
        </div>

        {/* Right Column: Articulated Layer (7x5 & 7+5) + Semantic Domains */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          {/* Articulated Table & Word Inspector */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <h3 className="text-sm font-semibold text-slate-200">
                Capa Articulada — Estructura 7×5 y Grupos 7+5
              </h3>
              <span className="text-xs font-mono tabular-nums text-slate-400">
                Clic en una fila para inspeccionar fonética
              </span>
            </div>

            {result.articulated_analysis.length === 0 ? (
              <p className="text-xs text-slate-400 py-3">
                Introduce palabras en el panel izquierdo para analizar su
                articulación consonántica, vocálica y semántica.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs font-mono">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-1.5 pr-3 font-medium">Palabra</th>
                      <th className="py-1.5 pr-3 font-medium">Vocales (7)</th>
                      <th className="py-1.5 pr-3 font-medium">Consonantes (5)</th>
                      <th className="py-1.5 pr-3 font-medium">7×5</th>
                      <th className="py-1.5 font-medium">7+5 (V / C)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {result.articulated_analysis.map((item, idx) => {
                      const isSelected =
                        activeWordDetail?.normalized === item.normalized &&
                        idx === selectedWordIndex;
                      return (
                        <tr
                          key={`${item.normalized}-${idx}`}
                          onClick={() => setSelectedWordIndex(idx)}
                          className={`cursor-pointer transition-colors ${
                            isSelected
                              ? 'bg-slate-900 text-cyan-300'
                              : 'hover:bg-slate-900/50 text-slate-300'
                          }`}
                        >
                          <td className="py-2 pr-3 font-semibold text-slate-100">
                            {item.normalized}
                          </td>
                          <td className="py-2 pr-3 tabular-nums">
                            {item.vowel_count} ({item.vowel_nuclei.join(', ') || '—'})
                          </td>
                          <td className="py-2 pr-3 tabular-nums">
                            {item.consonant_count} ({item.consonant_clusters.join(', ') || '—'})
                          </td>
                          <td className="py-2 pr-3">
                            <span
                              className={
                                item.within_7x5_bounds
                                  ? 'text-emerald-400'
                                  : 'text-amber-400'
                              }
                            >
                              {item.within_7x5_bounds ? '● Válida' : '▲ Excede'}
                            </span>
                          </td>
                          <td className="py-2 tabular-nums text-slate-400">
                            {item.phonetic_7_5.vocalic_matches.length}V ·{' '}
                            {item.phonetic_7_5.consonantic_matches.length}C
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Selected Word Phonetic Breakdown */}
            {activeWordDetail && (
              <div className="mt-1 pt-3 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-3 flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-emerald-400">
                    Grupos Vocálicos 7+5 en {activeWordDetail.normalized}
                  </span>
                  {activeWordDetail.phonetic_7_5.vocalic_matches.length === 0 ? (
                    <span className="text-xs font-mono text-slate-500">
                      Sin coincidencias vocálicas
                    </span>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {activeWordDetail.phonetic_7_5.vocalic_matches.map(
                        (m, i) => (
                          <span
                            key={`${m.group}-${m.element}-${i}`}
                            className="px-2 py-0.5 rounded text-[11px] font-mono bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                          >
                            {m.group} ({m.element})
                          </span>
                        )
                      )}
                    </div>
                  )}
                </div>

                <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-3 flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-amber-400">
                    Grupos Consonánticos 7+5 en {activeWordDetail.normalized}
                  </span>
                  {activeWordDetail.phonetic_7_5.consonantic_matches.length ===
                  0 ? (
                    <span className="text-xs font-mono text-slate-500">
                      Sin coincidencias consonánticas
                    </span>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {activeWordDetail.phonetic_7_5.consonantic_matches.map(
                        (m, i) => (
                          <span
                            key={`${m.group}-${m.element}-${i}`}
                            className="px-2 py-0.5 rounded text-[11px] font-mono bg-amber-500/15 text-amber-300 border border-amber-500/30"
                          >
                            {m.group} ({m.element})
                          </span>
                        )
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Corrected 12-Group Structural Reference (7V + 5C) */}
            <div className="pt-3 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px] font-mono">
              <div className="bg-slate-900/40 border border-slate-800 rounded-lg p-2.5 flex flex-col gap-1">
                <span className="text-emerald-400 font-semibold">
                  7 Grupos Vocálicos (V1–V7)
                </span>
                {(
                  Object.entries(inventory.vocalic_groups) as [
                    string,
                    AspGroupDefinition,
                  ][]
                ).map(([id, grp]) => (
                  <div key={id} className="text-slate-300">
                    <span className="text-slate-400">{id}</span> · {grp.name}:{' '}
                    <span className="text-emerald-300">{grp.elements.join(', ')}</span>
                  </div>
                ))}
              </div>
              <div className="bg-slate-900/40 border border-slate-800 rounded-lg p-2.5 flex flex-col gap-1">
                <span className="text-amber-400 font-semibold">
                  5 Grupos Consonánticos (C1–C5)
                </span>
                {(
                  Object.entries(inventory.consonantic_groups) as [
                    string,
                    AspGroupDefinition,
                  ][]
                ).map(([id, grp]) => (
                  <div key={id} className="text-slate-300">
                    <span className="text-slate-400">{id}</span> · {grp.name}:{' '}
                    <span className="text-amber-300">{grp.elements.join(', ')}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Semantic Grouping Panel */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <h3 className="text-sm font-semibold text-slate-200">
                Capa Semántica — Agrupación por Dominios
              </h3>
              <span className="text-xs font-mono tabular-nums text-slate-400">
                {semanticDomainEntries.length} dominios detectados
              </span>
            </div>

            {semanticDomainEntries.length === 0 ? (
              <p className="text-xs text-slate-400 py-2">
                Ninguna de las palabras ingresadas pertenece aún al léxico
                semántico base de 20 conceptos.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {semanticDomainEntries.map(([domain, entries]) => (
                  <div
                    key={domain}
                    className="bg-slate-900/60 border border-slate-800 rounded-lg p-3 flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-semibold text-cyan-300">
                        {domain}
                      </span>
                      <span className="text-[11px] font-mono tabular-nums text-slate-400">
                        {entries.length} concepto{entries.length > 1 ? 's' : ''}
                      </span>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      {entries.map((entry) => (
                        <div
                          key={entry.word}
                          className="text-xs text-slate-300 flex flex-col"
                        >
                          <span className="font-mono font-semibold text-slate-100">
                            {entry.word}
                          </span>
                          <span className="text-slate-400">{entry.meaning}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {result.semantic_analysis.unrecognized_words.length > 0 && (
              <div className="pt-2 border-t border-slate-800 text-xs text-slate-400 font-mono">
                Fuera de léxico base:{' '}
                <span className="text-slate-300">
                  {result.semantic_analysis.unrecognized_words.join(', ')}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
