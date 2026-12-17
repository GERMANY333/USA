import React, { useMemo, useState } from 'react';
import {
  Code,
  Download,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  globalRapIntelligence57,
  MAX_CONSONANT_GROUPS,
  MAX_VOWEL_GROUPS,
} from '../engine/rapIntelligence57Engine';

interface RapIntelligence57VisualizerProps {
  onOpenPythonModal: () => void;
}

const SAMPLE_TARGETS = [
  { word: 'mind', context: 'thought consciousness reason' },
  { word: 'night', context: 'darkness dream time' },
  { word: 'magnetofono', context: 'physics energy sound' },
  { word: 'light', context: 'vision clarity hope' },
  { word: 'energy', context: 'power physics motion' },
  { word: 'cosmos', context: 'space universe science' },
];

export const RapIntelligence57Visualizer: React.FC<
  RapIntelligence57VisualizerProps
> = ({ onOpenPythonModal }) => {
  const [targetWord, setTargetWord] = useState<string>('mind');
  const [contextInput, setContextInput] = useState<string>(
    'thought consciousness reason'
  );
  const [bpm, setBpm] = useState<number>(90);

  const [newWordInput, setNewWordInput] = useState<string>('');
  const [newTagsInput, setNewTagsInput] = useState<string>('');
  const [vocabRevision, setVocabRevision] = useState<number>(0);
  const [vocabMessage, setVocabMessage] = useState<string | null>(null);

  const analysis = useMemo(() => {
    void vocabRevision;
    return globalRapIntelligence57.analyze(
      targetWord || 'mind',
      contextInput,
      bpm
    );
  }, [targetWord, contextInput, bpm, vocabRevision]);

  const vocabularyCount = useMemo(() => {
    void vocabRevision;
    return Object.keys(globalRapIntelligence57.getVocabulary()).length;
  }, [vocabRevision]);

  const handleAddWord = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newWordInput.trim().toLowerCase();
    if (!trimmed) return;
    const tags = newTagsInput
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter((t) => t.length > 0);
    globalRapIntelligence57.addWord(trimmed, tags);
    setVocabRevision((v) => v + 1);
    setVocabMessage(`Añadida: ${trimmed}`);
    setNewWordInput('');
    setNewTagsInput('');
  };

  const handleResetVocabulary = () => {
    globalRapIntelligence57.resetVocabulary();
    setVocabRevision((v) => v + 1);
    setVocabMessage('Vocabulario restablecido (35 términos base)');
  };

  const handleSaveVocabularyJson = () => {
    const jsonText = JSON.stringify(
      globalRapIntelligence57.getVocabulary(),
      null,
      4
    );
    const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'photonic_rap57_vocabulary.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setVocabMessage('Exportado photonic_rap57_vocabulary.json');
  };

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-cyan-400 shrink-0" />
            <h2 className="text-lg font-semibold text-slate-100 tracking-tight">
              Módulo 57 — Rap Intelligence (Grupos Fonéticos y Rima Contextual)
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span>Agrupación C/V flexible (7C / 5V máx.)</span>
            <span aria-hidden="true">·</span>
            <span>Puntuación fonética 50V / 30C / 20G</span>
            <span aria-hidden="true">·</span>
            <span>Afinidad semántica por contexto</span>
            <span aria-hidden="true">·</span>
            <span
              className={`font-mono ${
                analysis.target.valid ? 'text-emerald-400' : 'text-amber-400'
              }`}
            >
              {analysis.target.valid
                ? '● Estructura 7/5 válida'
                : '▲ Excede límite 7/5'}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleSaveVocabularyJson}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>Guardar Vocabulario JSON</span>
          </button>

          <button
            type="button"
            onClick={handleResetVocabulary}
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
            <span>Python 57</span>
          </button>
        </div>
      </div>

      {/* 4-KPI Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-1">
          <span className="text-[11px] uppercase tracking-wider text-slate-400">
            Palabra Objetivo
          </span>
          <div className="flex items-baseline">
            <span className="text-xl font-mono font-semibold tabular-nums text-cyan-400 truncate">
              {(analysis.target.word || '—').toUpperCase()}
            </span>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-400">
            {analysis.targetSyllables} síl ·{' '}
            {analysis.target.valid ? 'VALID' : 'EXCEEDS 7/5'}
          </span>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-1">
          <span className="text-[11px] uppercase tracking-wider text-slate-400">
            Grupos Articulatorios
          </span>
          <div className="flex items-baseline">
            <span className="text-2xl font-mono font-semibold tabular-nums text-slate-100">
              {analysis.target.consonant_count}C · {analysis.target.vowel_count}V
            </span>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-400">
            Límite: {MAX_CONSONANT_GROUPS}C / {MAX_VOWEL_GROUPS}V
          </span>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-1">
          <span className="text-[11px] uppercase tracking-wider text-slate-400">
            Reloj Musical BPM
          </span>
          <div className="flex items-baseline">
            <span className="text-2xl font-mono font-semibold tabular-nums text-emerald-400">
              {analysis.beatSeconds.toFixed(4)}
            </span>
            <span className="text-xs uppercase font-mono text-slate-400 ml-1.5">
              s/beat
            </span>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-400">
            Compás 4/4: {analysis.barSeconds.toFixed(4)} s ({analysis.bpm} BPM)
          </span>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-1">
          <span className="text-[11px] uppercase tracking-wider text-slate-400">
            Candidatos de Rima
          </span>
          <div className="flex items-baseline">
            <span className="text-2xl font-mono font-semibold tabular-nums text-slate-100">
              {analysis.candidates.length}
            </span>
            <span className="text-xs uppercase font-mono text-slate-400 ml-1.5">
              / {vocabularyCount} términos
            </span>
          </div>
          <span className="text-xs font-mono text-slate-400 truncate">
            Mejor: {analysis.candidates[0]?.word ?? '—'} (
            {analysis.candidates[0]?.score.toFixed(1) ?? '0.0'}%)
          </span>
        </div>
      </div>

      {/* Inputs + Group Sequence */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <label className="flex flex-col gap-1 sm:col-span-2">
                <span className="text-slate-400">Palabra objetivo</span>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={targetWord}
                    onChange={(e) => setTargetWord(e.target.value)}
                    placeholder="Ej: mind, night, magnetofono"
                    className="w-full bg-slate-900 border border-slate-700 focus:border-cyan-500 rounded-lg pl-8 pr-3 py-1.5 font-mono text-slate-100 focus:outline-none"
                  />
                </div>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-slate-400">BPM</span>
                <input
                  type="number"
                  min={20}
                  max={300}
                  step={1}
                  value={bpm}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (Number.isFinite(v) && v > 0) setBpm(v);
                  }}
                  className="bg-slate-900 border border-slate-700 focus:border-cyan-500 rounded-lg px-2.5 py-1.5 font-mono tabular-nums text-slate-100 focus:outline-none"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1 text-xs">
              <span className="text-slate-400">
                Significado / contexto (etiquetas en inglés)
              </span>
              <input
                type="text"
                value={contextInput}
                onChange={(e) => setContextInput(e.target.value)}
                placeholder="Ej: thought consciousness physics universe"
                className="w-full bg-slate-900 border border-slate-700 focus:border-cyan-500 rounded-lg px-3 py-1.5 font-mono text-slate-100 focus:outline-none"
              />
            </label>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {SAMPLE_TARGETS.map((sample) => (
                <button
                  key={sample.word}
                  type="button"
                  onClick={() => {
                    setTargetWord(sample.word);
                    setContextInput(sample.context);
                  }}
                  className={`px-2.5 py-1 rounded-md text-xs font-mono border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    targetWord.toLowerCase() === sample.word
                      ? 'bg-cyan-950/70 border-cyan-700 text-cyan-200'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {sample.word}
                </button>
              ))}
            </div>
          </div>

          {/* Add Vocabulary Form */}
          <form
            onSubmit={handleAddWord}
            className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-3"
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-200">
                Añadir palabra al diccionario
              </span>
              {vocabMessage && (
                <span className="font-mono text-emerald-400">{vocabMessage}</span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 text-xs">
              <input
                type="text"
                value={newWordInput}
                onChange={(e) => setNewWordInput(e.target.value)}
                placeholder="Word (ej. rhythm)"
                className="sm:col-span-4 bg-slate-900 border border-slate-700 focus:border-cyan-500 rounded-lg px-2.5 py-1.5 font-mono text-slate-100 focus:outline-none"
              />
              <input
                type="text"
                value={newTagsInput}
                onChange={(e) => setNewTagsInput(e.target.value)}
                placeholder="Tags: music, flow, wave"
                className="sm:col-span-5 bg-slate-900 border border-slate-700 focus:border-cyan-500 rounded-lg px-2.5 py-1.5 font-mono text-slate-100 focus:outline-none"
              />
              <button
                type="submit"
                className="sm:col-span-3 flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg font-medium bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Añadir</span>
              </button>
            </div>
          </form>
        </div>

        {/* Sequential Phonetic Groups Breakdown */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-medium text-slate-200">
                Secuencia de Grupos Fonéticos Flexibles (C / V)
              </span>
              <span className="font-mono text-slate-400">
                {analysis.target.groups.map((g) => g.group).join(' - ') || '—'}
              </span>
            </div>

            {analysis.target.groups.length === 0 ? (
              <div className="text-xs text-slate-400 py-4">
                Introduce una palabra alfabética para agrupar consonantes y vocales consecutivas.
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {analysis.target.groups.map((token, idx) => (
                  <div
                    key={`${token.group}-${idx}`}
                    className={`px-3 py-2 rounded-lg border flex flex-col items-center min-w-[46px] font-mono ${
                      token.type === 'V'
                        ? 'bg-emerald-950/30 border-emerald-800/80 text-emerald-300'
                        : 'bg-cyan-950/30 border-cyan-800/80 text-cyan-300'
                    }`}
                  >
                    <span className="text-sm font-semibold">{token.group}</span>
                    <span className="text-[10px] text-slate-400">
                      {token.type}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-slate-800 pt-3 text-xs font-mono">
              <div className="text-slate-300">
                <span className="text-slate-400">Grupos C: </span>
                <span className="text-cyan-300">
                  {analysis.target.consonants.join(' · ') || '—'}
                </span>{' '}
                <span className="text-slate-500">
                  ({analysis.target.consonant_count}/{MAX_CONSONANT_GROUPS})
                </span>
              </div>
              <div className="text-slate-300">
                <span className="text-slate-400">Grupos V: </span>
                <span className="text-emerald-300">
                  {analysis.target.vowels.join(' · ') || '—'}
                </span>{' '}
                <span className="text-slate-500">
                  ({analysis.target.vowel_count}/{MAX_VOWEL_GROUPS})
                </span>
              </div>
            </div>
          </div>

          {/* Rhyme Candidates Table */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-x-auto max-h-80 overflow-y-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="sticky top-0 bg-slate-900 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-2.5 px-3 font-medium">Palabra</th>
                  <th className="py-2.5 px-3 font-medium text-right">Rima %</th>
                  <th className="py-2.5 px-3 font-medium">Grupos C</th>
                  <th className="py-2.5 px-3 font-medium">Grupos V</th>
                  <th className="py-2.5 px-3 font-medium text-right">Síl</th>
                  <th className="py-2.5 px-3 font-medium">Contexto</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {analysis.candidates.map((item) => (
                  <tr
                    key={item.word}
                    onClick={() => setTargetWord(item.word)}
                    title="Clic para analizar esta palabra como nuevo objetivo"
                    className="hover:bg-slate-900/70 cursor-pointer transition-colors"
                  >
                    <td className="py-2 px-3 font-mono font-semibold text-slate-100">
                      {item.word}
                    </td>
                    <td className="py-2 px-3 font-mono tabular-nums text-right">
                      <span
                        className={
                          item.score >= 50
                            ? 'text-emerald-400 font-semibold'
                            : item.score >= 25
                            ? 'text-cyan-300'
                            : 'text-slate-400'
                        }
                      >
                        {item.score.toFixed(1)}%
                      </span>
                    </td>
                    <td className="py-2 px-3 font-mono text-cyan-300">
                      {item.data.consonants.join(' - ')}
                    </td>
                    <td className="py-2 px-3 font-mono text-emerald-300">
                      {item.data.vowels.join(' - ')}
                    </td>
                    <td className="py-2 px-3 font-mono tabular-nums text-right text-slate-300">
                      {item.syllables}
                    </td>
                    <td className="py-2 px-3 text-slate-400">{item.tagsText}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};
