import React, { useMemo, useState } from 'react';
import {
  Code,
  Download,
  Languages,
  Plus,
  RotateCcw,
  Search,
} from 'lucide-react';
import {
  globalRap57Es,
  MAX_CONSONANT_GROUPS_ES,
  MAX_VOWEL_GROUPS_ES,
  SPECIAL_CONSONANTS_ES,
} from '../engine/rap57EsEngine';

interface Rap57EsVisualizerProps {
  onOpenPythonModal: () => void;
}

const SAMPLE_TARGETS_ES = [
  { word: 'universo', context: 'cosmos, ciencia, espacio' },
  { word: 'frecuencia', context: 'energia, sonido, fisica' },
  { word: 'pensamiento', context: 'mente, filosofia' },
  { word: 'armonia', context: 'musica, equilibrio' },
  { word: 'chispazo', context: 'energia, fisica' },
  { word: 'realidad', context: 'filosofia, existencia' },
];

export const Rap57EsVisualizer: React.FC<Rap57EsVisualizerProps> = ({
  onOpenPythonModal,
}) => {
  const [targetWord, setTargetWord] = useState<string>('universo');
  const [contextInput, setContextInput] = useState<string>(
    'cosmos, ciencia, espacio, energia'
  );
  const [bpm, setBpm] = useState<number>(90);
  const [dictRevision, setDictRevision] = useState<number>(0);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const contextTags = useMemo(() => {
    return contextInput
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter((t) => t.length > 0);
  }, [contextInput]);

  const analysis = useMemo(() => {
    void dictRevision;
    return globalRap57Es.analyze_word(targetWord || 'universo');
  }, [targetWord, dictRevision]);

  const rhymeResults = useMemo(() => {
    void dictRevision;
    return globalRap57Es.find_rhymes(
      targetWord || 'universo',
      contextTags,
      bpm
    );
  }, [targetWord, contextTags, bpm, dictRevision]);

  const totalDictionaryWords = useMemo(() => {
    void dictRevision;
    return globalRap57Es.getWords().length;
  }, [dictRevision]);

  const beatSeconds = 60 / bpm;
  const barSeconds = beatSeconds * 4;

  const handleAddOrUpdateWord = () => {
    const trimmed = targetWord.trim();
    if (!trimmed) {
      setFeedbackMessage('Introduce una palabra válida para añadir.');
      return;
    }
    const ok = globalRap57Es.add_word(trimmed, contextTags);
    if (ok) {
      setDictRevision((r) => r + 1);
      setFeedbackMessage(`Añadida / actualizada: ${trimmed.toLowerCase()}`);
    }
  };

  const handleResetDictionary = () => {
    globalRap57Es.resetWords();
    setDictRevision((r) => r + 1);
    setFeedbackMessage('Diccionario base restablecido (20 palabras)');
  };

  const handleExportJson = () => {
    const jsonText = JSON.stringify(globalRap57Es.getWords(), null, 2);
    const blob = new Blob([jsonText], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'photonic_rap57_es.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setFeedbackMessage('Exportado photonic_rap57_es.json');
  };

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2.5">
            <Languages className="w-5 h-5 text-cyan-400 shrink-0" />
            <h2 className="text-lg font-semibold text-slate-100 tracking-tight">
              Módulo 57 — Motor de Rima, Articulación y Contexto en Español
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span>Dígrafos preservados: {SPECIAL_CONSONANTS_ES.join(', ').toUpperCase()}</span>
            <span aria-hidden="true">·</span>
            <span>Ponderación 65% Sonido / 20% Contexto / 15% Ritmo</span>
            <span aria-hidden="true">·</span>
            <span>Diptongos e hiatos españoles</span>
            <span aria-hidden="true">·</span>
            <span
              className={`font-mono ${
                analysis.valid ? 'text-emerald-400' : 'text-amber-400'
              }`}
            >
              {analysis.valid
                ? '● Límites 7C/5V válidos'
                : '▲ Límites 7C/5V excedidos'}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportJson}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>Exportar JSON ES</span>
          </button>

          <button
            type="button"
            onClick={handleResetDictionary}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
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
            <span>Python 57 ES</span>
          </button>
        </div>
      </div>

      {/* 4-KPI Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-1">
          <span className="text-[11px] uppercase tracking-wider text-slate-400">
            Palabra Limpia
          </span>
          <div className="flex items-baseline">
            <span className="text-xl font-mono font-semibold tabular-nums text-cyan-400 truncate">
              {(analysis.word || '—').toUpperCase()}
            </span>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-400">
            Terminación: -{analysis.ending || '—'}
          </span>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-1">
          <span className="text-[11px] uppercase tracking-wider text-slate-400">
            Articulación y Sílabas
          </span>
          <div className="flex items-baseline">
            <span className="text-2xl font-mono font-semibold tabular-nums text-slate-100">
              {analysis.consonants.length}C · {analysis.vowels.length}V
            </span>
            <span className="text-xs uppercase font-mono text-slate-400 ml-1.5">
              ({analysis.syllables} síl)
            </span>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-400">
            Máx: {MAX_CONSONANT_GROUPS_ES}C / {MAX_VOWEL_GROUPS_ES}V
          </span>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-1">
          <span className="text-[11px] uppercase tracking-wider text-slate-400">
            Ritmo Musical
          </span>
          <div className="flex items-baseline">
            <span className="text-2xl font-mono font-semibold tabular-nums text-emerald-400">
              {bpm}
            </span>
            <span className="text-xs uppercase font-mono text-slate-400 ml-1.5">
              BPM
            </span>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-400">
            Beat: {beatSeconds.toFixed(3)} s · 4/4: {barSeconds.toFixed(3)} s
          </span>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-1">
          <span className="text-[11px] uppercase tracking-wider text-slate-400">
            Rimas Evaluadas
          </span>
          <div className="flex items-baseline">
            <span className="text-2xl font-mono font-semibold tabular-nums text-slate-100">
              {rhymeResults.length}
            </span>
            <span className="text-xs uppercase font-mono text-slate-400 ml-1.5">
              / {totalDictionaryWords} términos
            </span>
          </div>
          <span className="text-xs font-mono text-slate-400 truncate">
            Mejor: {rhymeResults[0]?.word ?? '—'} (
            {rhymeResults[0] ? rhymeResults[0].score.toFixed(1) : '0.0'}%)
          </span>
        </div>
      </div>

      {/* Asymmetric Split Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Controls */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-3.5">
            <label className="flex flex-col gap-1 text-xs">
              <span className="text-slate-400">Palabra objetivo</span>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={targetWord}
                  onChange={(e) => setTargetWord(e.target.value)}
                  placeholder="Ej: universo, frecuencia, chispazo"
                  className="w-full bg-slate-900 border border-slate-700 focus:border-cyan-500 rounded-lg pl-8 pr-3 py-2 font-mono text-slate-100 focus:outline-none"
                />
              </div>
            </label>

            <label className="flex flex-col gap-1 text-xs">
              <span className="text-slate-400">
                Contexto semántico (separado por comas)
              </span>
              <input
                type="text"
                value={contextInput}
                onChange={(e) => setContextInput(e.target.value)}
                placeholder="ciencia, universo, energia, tiempo, filosofia"
                className="w-full bg-slate-900 border border-slate-700 focus:border-cyan-500 rounded-lg px-3 py-2 font-mono text-slate-100 focus:outline-none"
              />
            </label>

            <div className="flex flex-col gap-1.5 text-xs">
              <div className="flex items-center justify-between text-slate-400">
                <span>Ritmo (BPM)</span>
                <span className="font-mono tabular-nums text-cyan-300">
                  {bpm} BPM
                </span>
              </div>
              <input
                type="range"
                min={50}
                max={180}
                step={1}
                value={bpm}
                onChange={(e) => setBpm(Number(e.target.value))}
                className="w-full accent-cyan-500 cursor-pointer"
              />
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {SAMPLE_TARGETS_ES.map((sample) => (
                <button
                  key={sample.word}
                  type="button"
                  onClick={() => {
                    setTargetWord(sample.word);
                    setContextInput(sample.context);
                  }}
                  className={`px-2.5 py-1 rounded-md text-xs font-mono border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    targetWord.trim().toLowerCase() === sample.word
                      ? 'bg-cyan-950/70 border-cyan-700 text-cyan-200'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {sample.word}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={handleAddOrUpdateWord}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Añadir / Actualizar palabra</span>
              </button>

              {feedbackMessage && (
                <span className="text-[11px] font-mono text-emerald-400 truncate">
                  {feedbackMessage}
                </span>
              )}
            </div>
          </div>

          {/* Tokenized Orthographic Units (CH, LL, RR) */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-2 text-xs">
            <span className="font-medium text-slate-200">
              Unidades Ortográficas Tokenizadas
            </span>
            <div className="flex flex-wrap gap-1.5 font-mono">
              {analysis.tokens.length === 0 ? (
                <span className="text-slate-500">Sin tokens</span>
              ) : (
                analysis.tokens.map((tok, idx) => (
                  <span
                    key={`${tok}-${idx}`}
                    className={`px-2 py-0.5 rounded border ${
                      tok.length > 1
                        ? 'bg-amber-950/40 border-amber-700/70 text-amber-300'
                        : 'bg-slate-900 border-slate-800 text-slate-300'
                    }`}
                  >
                    {tok.toUpperCase()}
                  </span>
                ))
              )}
            </div>
            <div className="text-[11px] text-slate-400 pt-1">
              Los dígrafos <span className="font-mono text-amber-300">CH</span>,{' '}
              <span className="font-mono text-amber-300">LL</span> y{' '}
              <span className="font-mono text-amber-300">RR</span> se conservan
              como unidades consonánticas indivisibles.
            </div>
          </div>
        </div>

        {/* Right Sequence + Rhyme Results Table */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-medium text-slate-200">
                Secuencia Articulatoria C / V
              </span>
              <span className="font-mono text-slate-400">
                {analysis.sequence
                  .map(([t, g]) => `${t}:${g}`)
                  .join(' · ') || '—'}
              </span>
            </div>

            {analysis.sequence.length === 0 ? (
              <div className="text-xs text-slate-400 py-3">
                Introduce una palabra en español para segmentar grupos consonánticos y vocálicos.
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {analysis.sequence.map(([type, group], idx) => (
                  <div
                    key={`${type}-${group}-${idx}`}
                    className={`px-3 py-2 rounded-lg border flex flex-col items-center min-w-[46px] font-mono ${
                      type === 'V'
                        ? 'bg-emerald-950/30 border-emerald-800/80 text-emerald-300'
                        : 'bg-cyan-950/30 border-cyan-800/80 text-cyan-300'
                    }`}
                  >
                    <span className="text-sm font-semibold">{group}</span>
                    <span className="text-[10px] text-slate-400">{type}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-slate-800 pt-3 text-xs font-mono">
              <div className="text-slate-300">
                <span className="text-slate-400">Consonantes: </span>
                <span className="text-cyan-300">
                  {analysis.consonants.join(' · ') || '—'}
                </span>{' '}
                <span className="text-slate-500">
                  ({analysis.consonants.length}/{MAX_CONSONANT_GROUPS_ES})
                </span>
              </div>
              <div className="text-slate-300">
                <span className="text-slate-400">Vocales: </span>
                <span className="text-emerald-300">
                  {analysis.vowels.join(' · ') || '—'}
                </span>{' '}
                <span className="text-slate-500">
                  ({analysis.vowels.length}/{MAX_VOWEL_GROUPS_ES})
                </span>
              </div>
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-x-auto max-h-80 overflow-y-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="sticky top-0 bg-slate-900 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-2.5 px-3 font-medium">Palabra</th>
                  <th className="py-2.5 px-3 font-medium text-right">Total</th>
                  <th className="py-2.5 px-3 font-medium text-right">Sonido</th>
                  <th className="py-2.5 px-3 font-medium text-right">Contexto</th>
                  <th className="py-2.5 px-3 font-medium text-right">Ritmo</th>
                  <th className="py-2.5 px-3 font-medium text-right">Síl</th>
                  <th className="py-2.5 px-3 font-medium">Etiquetas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {rhymeResults.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="py-6 px-3 text-center text-slate-400"
                    >
                      No hay coincidencias válidas (verifica que la palabra no exceda 7C / 5V).
                    </td>
                  </tr>
                ) : (
                  rhymeResults.slice(0, 30).map((item) => (
                    <tr
                      key={item.word}
                      onClick={() => setTargetWord(item.word)}
                      title="Clic para analizar esta palabra"
                      className="hover:bg-slate-900/70 cursor-pointer transition-colors"
                    >
                      <td className="py-2 px-3 font-mono font-semibold text-slate-100">
                        {item.word}
                      </td>
                      <td className="py-2 px-3 font-mono tabular-nums text-right">
                        <span
                          className={
                            item.score >= 55
                              ? 'text-emerald-400 font-semibold'
                              : item.score >= 30
                              ? 'text-cyan-300'
                              : 'text-slate-400'
                          }
                        >
                          {item.score.toFixed(1)}%
                        </span>
                      </td>
                      <td className="py-2 px-3 font-mono tabular-nums text-right text-cyan-300">
                        {item.phonetic.toFixed(1)}%
                      </td>
                      <td className="py-2 px-3 font-mono tabular-nums text-right text-emerald-300">
                        {item.semantic.toFixed(1)}%
                      </td>
                      <td className="py-2 px-3 font-mono tabular-nums text-right text-slate-300">
                        {item.rhythm.toFixed(1)}%
                      </td>
                      <td className="py-2 px-3 font-mono tabular-nums text-right text-slate-300">
                        {item.syllables}
                      </td>
                      <td className="py-2 px-3 text-slate-400">
                        {item.tags.join(', ')}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};
