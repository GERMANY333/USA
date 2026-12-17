import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Code,
  Download,
  Music,
  Play,
  RotateCcw,
  Square,
} from 'lucide-react';
import {
  DEFAULT_RAP_PHRASE_57,
  RapDistributionEvent,
  RapTimeFlow57Engine,
  RapWordEvent,
} from '../engine/rapTimeFlow57Engine';
import { safeCloseAudioContext } from '../engine/audioSynth';

interface RapTimeFlow57VisualizerProps {
  onOpenPythonModal: () => void;
}

const FLOW_PRESETS: Array<{ label: string; bpm: number; durationBeats: number; phrase: string }> = [
  {
    label: 'Estándar 90 BPM',
    bpm: 90,
    durationBeats: 8,
    phrase: DEFAULT_RAP_PHRASE_57,
  },
  {
    label: 'Double-Time 132 BPM',
    bpm: 132,
    durationBeats: 8,
    phrase: 'Every syllable lands inside the grid, keeping cadence steady when the tempo flips',
  },
  {
    label: 'Pausas Sincopadas',
    bpm: 96,
    durationBeats: 8,
    phrase: 'Step inside, catch the beat; hold the line, feel the heat.',
  },
];

function isWordEvent(ev: RapDistributionEvent): ev is RapWordEvent {
  return 'word' in ev;
}

export const RapTimeFlow57Visualizer: React.FC<
  RapTimeFlow57VisualizerProps
> = ({ onOpenPythonModal }) => {
  const [bpm, setBpm] = useState<number>(90);
  const [beatsPerBar, setBeatsPerBar] = useState<number>(4);
  const [subdivisions, setSubdivisions] = useState<number>(16);
  const [durationBeats, setDurationBeats] = useState<number>(8);
  const [startBeat, setStartBeat] = useState<number>(0);
  const [phrase, setPhrase] = useState<string>(DEFAULT_RAP_PHRASE_57);
  const [selectedWordIndex, setSelectedWordIndex] = useState<number>(0);

  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playheadBeat, setPlayheadBeat] = useState<number | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const stopTimeoutRef = useRef<number | null>(null);

  const engine = useMemo(() => {
    return new RapTimeFlow57Engine(bpm, beatsPerBar, subdivisions, false);
  }, [bpm, beatsPerBar, subdivisions]);

  const clockInfo = useMemo(() => engine.clock(), [engine]);
  const distribution = useMemo(
    () => engine.distribute(phrase, durationBeats, startBeat),
    [engine, phrase, durationBeats, startBeat]
  );
  const densityInfo = useMemo(
    () => engine.density(phrase, durationBeats),
    [engine, phrase, durationBeats]
  );

  const wordEvents = useMemo(
    () => distribution.events.filter(isWordEvent),
    [distribution.events]
  );

  const activeWordEvent =
    wordEvents[Math.min(selectedWordIndex, Math.max(0, wordEvents.length - 1))] ??
    null;

  const stopPlayback = () => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (stopTimeoutRef.current !== null) {
      window.clearTimeout(stopTimeoutRef.current);
      stopTimeoutRef.current = null;
    }
    if (audioCtxRef.current) {
      safeCloseAudioContext(audioCtxRef.current);
      audioCtxRef.current = null;
    }
    setIsPlaying(false);
    setPlayheadBeat(null);
  };

  useEffect(() => {
    return () => {
      stopPlayback();
    };
  }, []);

  const handleTogglePlay = () => {
    if (isPlaying) {
      stopPlayback();
      return;
    }

    if (wordEvents.length === 0) return;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    audioCtxRef.current = ctx;

    const startAudioTime = ctx.currentTime + 0.04;
    const totalWindowSec = Math.max(0.25, durationBeats * engine.beat_seconds);
    const startSecOffset = startBeat * engine.beat_seconds;

    // Schedule beat click track
    for (let b = 0; b < Math.ceil(durationBeats); b++) {
      const clickTime = startAudioTime + b * engine.beat_seconds;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const isBarDownbeat = (Math.round(startBeat) + b) % beatsPerBar === 0;
      osc.frequency.setValueAtTime(isBarDownbeat ? 980 : 620, clickTime);
      gain.gain.setValueAtTime(isBarDownbeat ? 0.14 : 0.08, clickTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, clickTime + 0.06);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(clickTime);
      osc.stop(clickTime + 0.07);
    }

    // Schedule each syllable onset pulse
    for (const we of wordEvents) {
      for (const syl of we.syllable_timing) {
        const relSec = Math.max(0, syl.onset_seconds - startSecOffset);
        const sylTime = startAudioTime + relSec;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(
          syl.syllable_position === 1 ? 440 : 330,
          sylTime
        );
        gain.gain.setValueAtTime(
          syl.syllable_position === 1 ? 0.12 : 0.07,
          sylTime
        );
        gain.gain.exponentialRampToValueAtTime(0.0001, sylTime + 0.055);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(sylTime);
        osc.stop(sylTime + 0.06);
      }
    }

    setIsPlaying(true);

    const perfStart = performance.now() + 40;
    const updatePlayhead = () => {
      const elapsedSec = Math.max(0, (performance.now() - perfStart) / 1000);
      if (elapsedSec >= totalWindowSec) {
        stopPlayback();
        return;
      }
      setPlayheadBeat(startBeat + elapsedSec / engine.beat_seconds);
      rafRef.current = window.requestAnimationFrame(updatePlayhead);
    };
    rafRef.current = window.requestAnimationFrame(updatePlayhead);

    stopTimeoutRef.current = window.setTimeout(() => {
      stopPlayback();
    }, totalWindowSec * 1000 + 120);
  };

  const handleExportJson = () => {
    const jsonText = JSON.stringify(distribution, null, 4);
    const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'photonic_rap_timeflow_57.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    stopPlayback();
    setBpm(90);
    setBeatsPerBar(4);
    setSubdivisions(16);
    setDurationBeats(8);
    setStartBeat(0);
    setPhrase(DEFAULT_RAP_PHRASE_57);
    setSelectedWordIndex(0);
  };

  const timelineEndBeat = startBeat + durationBeats;

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2.5">
            <Music className="w-5 h-5 text-cyan-400 shrink-0" />
            <h2 className="text-lg font-semibold text-slate-100 tracking-tight">
              Módulo 57 — American Rap TimeFlow Engine
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span>Estimación silábica inglesa</span>
            <span aria-hidden="true">·</span>
            <span>Distribución temporal por beat</span>
            <span aria-hidden="true">·</span>
            <span>Rejilla de {subdivisions} subdivisiones</span>
            <span aria-hidden="true">·</span>
            <span
              className={`font-mono ${
                isPlaying ? 'text-emerald-400' : 'text-slate-400'
              }`}
            >
              {isPlaying ? '● Reproduciendo flow' : '○ En espera'}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleTogglePlay}
            disabled={wordEvents.length === 0}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-100 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {isPlaying ? (
              <Square className="w-3.5 h-3.5 text-amber-400 fill-current" />
            ) : (
              <Play className="w-3.5 h-3.5 text-emerald-400" />
            )}
            <span>{isPlaying ? 'Detener' : 'Audición Beat + Sílabas'}</span>
          </button>

          <button
            type="button"
            onClick={handleExportJson}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>Exportar JSON</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
            <span>Reiniciar</span>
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

      {/* 4-KPI Musical Clock & Flow Density Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-1">
          <span className="text-[11px] uppercase tracking-wider text-slate-400">
            Reloj Musical (Beat / Compás)
          </span>
          <div className="flex items-baseline">
            <span className="text-2xl font-mono font-semibold tabular-nums text-cyan-400">
              {clockInfo.beat_seconds.toFixed(4)}
            </span>
            <span className="text-xs uppercase font-mono text-slate-400 ml-1.5">
              s/beat
            </span>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-400">
            Compás ({beatsPerBar}/4): {clockInfo.bar_seconds.toFixed(4)} s
          </span>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-1">
          <span className="text-[11px] uppercase tracking-wider text-slate-400">
            Subdivisión Temporal
          </span>
          <div className="flex items-baseline">
            <span className="text-2xl font-mono font-semibold tabular-nums text-slate-100">
              {(clockInfo.subdivision_seconds * 1000).toFixed(2)}
            </span>
            <span className="text-xs uppercase font-mono text-slate-400 ml-1.5">
              ms/sub
            </span>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-400">
            1/{subdivisions} beat · {bpm} BPM
          </span>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-1">
          <span className="text-[11px] uppercase tracking-wider text-slate-400">
            Densidad de Flow
          </span>
          <div className="flex items-baseline">
            <span className="text-2xl font-mono font-semibold tabular-nums text-emerald-400">
              {densityInfo.syllables_per_beat.toFixed(3)}
            </span>
            <span className="text-xs uppercase font-mono text-slate-400 ml-1.5">
              síl/beat
            </span>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-400">
            {densityInfo.words_per_beat.toFixed(3)} palabras/beat
          </span>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-1">
          <span className="text-[11px] uppercase tracking-wider text-slate-400">
            Cómputo de Texto y Ventana
          </span>
          <div className="flex items-baseline">
            <span className="text-2xl font-mono font-semibold tabular-nums text-slate-100">
              {distribution.analysis.total_syllables}
            </span>
            <span className="text-xs uppercase font-mono text-slate-400 ml-1.5">
              sílabas
            </span>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-400">
            {densityInfo.words} palabras en {(distribution.duration_seconds ?? 0).toFixed(4)} s
          </span>
        </div>
      </div>

      {/* Controls + Verse Input */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="rap-timeflow-57-phrase"
                className="text-xs font-medium text-slate-300"
              >
                Línea / Verso para distribución rítmica
              </label>
              <span className="text-[11px] font-mono tabular-nums text-slate-400">
                {distribution.events.length} eventos
              </span>
            </div>
            <textarea
              id="rap-timeflow-57-phrase"
              rows={3}
              value={phrase}
              onChange={(e) => setPhrase(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-3.5 py-2.5 text-sm font-mono text-slate-100 focus:outline-none transition-colors"
            />
          </div>

          {/* Preset Phrase Buttons */}
          <div className="flex flex-wrap gap-1.5">
            {FLOW_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  stopPlayback();
                  setBpm(preset.bpm);
                  setDurationBeats(preset.durationBeats);
                  setPhrase(preset.phrase);
                  setSelectedWordIndex(0);
                }}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {preset.label}
              </button>
            ))}
          </div>

          {/* Numeric Parameters */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-950 border border-slate-800 rounded-xl p-3.5 text-xs">
            <label className="flex flex-col gap-1">
              <span className="text-slate-400">BPM</span>
              <input
                type="number"
                min={40}
                max={220}
                step={1}
                value={bpm}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  if (Number.isFinite(v) && v >= 20 && v <= 300) setBpm(v);
                }}
                className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 font-mono tabular-nums text-slate-100 focus:outline-none focus:border-cyan-500"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-slate-400">Duración (beats)</span>
              <input
                type="number"
                min={1}
                max={32}
                step={1}
                value={durationBeats}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  if (Number.isFinite(v) && v >= 1 && v <= 64) {
                    setDurationBeats(v);
                  }
                }}
                className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 font-mono tabular-nums text-slate-100 focus:outline-none focus:border-cyan-500"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-slate-400">Beat inicial</span>
              <input
                type="number"
                min={0}
                max={16}
                step={0.5}
                value={startBeat}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  if (Number.isFinite(v) && v >= 0 && v <= 32) {
                    setStartBeat(v);
                  }
                }}
                className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 font-mono tabular-nums text-slate-100 focus:outline-none focus:border-cyan-500"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-slate-400">Beats / compás</span>
              <input
                type="number"
                min={2}
                max={12}
                step={1}
                value={beatsPerBar}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  if (Number.isFinite(v) && v >= 1 && v <= 16) {
                    setBeatsPerBar(Math.trunc(v));
                  }
                }}
                className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 font-mono tabular-nums text-slate-100 focus:outline-none focus:border-cyan-500"
              />
            </label>

            <label className="flex flex-col gap-1 col-span-2">
              <span className="text-slate-400">Subdivisiones por beat</span>
              <select
                value={subdivisions}
                onChange={(e) => setSubdivisions(Number(e.target.value))}
                className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 font-mono tabular-nums text-slate-100 focus:outline-none focus:border-cyan-500 cursor-pointer"
              >
                <option value={4}>4 (Semicorcheas)</option>
                <option value={8}>8 (Fusas)</option>
                <option value={16}>16 (Micro-rejilla 16)</option>
                <option value={32}>32 (Alta resolución 32)</option>
              </select>
            </label>
          </div>
        </div>

        {/* Beat Timeline & Syllable Distribution */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-medium text-slate-200">
                Línea Temporal de Flow ({startBeat.toFixed(1)} →{' '}
                {timelineEndBeat.toFixed(1)} beats)
              </span>
              <span className="font-mono tabular-nums text-slate-400">
                1 sílaba ={' '}
                {distribution.analysis.total_syllables > 0
                  ? (
                      ((durationBeats * engine.beat_seconds) /
                        distribution.analysis.total_syllables) *
                      1000
                    ).toFixed(1)
                  : '0.0'}{' '}
                ms
              </span>
            </div>

            {wordEvents.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                Escribe palabras en inglés para calcular la distribución temporal por sílaba.
              </div>
            ) : (
              <div className="relative flex flex-col gap-2 pt-2">
                {/* Beat Ruler */}
                <div className="relative h-5 border-b border-slate-800 text-[10px] font-mono tabular-nums text-slate-400">
                  {Array.from({ length: Math.ceil(durationBeats) + 1 }).map(
                    (_, i) => {
                      const pct = Math.min(100, (i / durationBeats) * 100);
                      return (
                        <div
                          key={`ruler-${i}`}
                          style={{ left: `${pct}%` }}
                          className="absolute top-0 -translate-x-1/2 flex flex-col items-center"
                        >
                          <span>{(startBeat + i).toFixed(0)}</span>
                        </div>
                      );
                    }
                  )}
                </div>

                {/* Word Blocks Timeline */}
                <div className="relative h-20 bg-slate-900/70 border border-slate-800 rounded-lg overflow-hidden">
                  {/* Beat Grid Lines */}
                  {Array.from({ length: Math.ceil(durationBeats) }).map(
                    (_, i) => {
                      if (i === 0) return null;
                      const pct = (i / durationBeats) * 100;
                      const isBar = (Math.round(startBeat) + i) % beatsPerBar === 0;
                      return (
                        <div
                          key={`grid-${i}`}
                          style={{ left: `${pct}%` }}
                          className={`absolute top-0 bottom-0 w-px ${
                            isBar ? 'bg-slate-600' : 'bg-slate-800'
                          }`}
                        />
                      );
                    }
                  )}

                  {/* Word Span Bars */}
                  {wordEvents.map((ev, idx) => {
                    const leftPct =
                      ((ev.start_beat - startBeat) / durationBeats) * 100;
                    const widthPct = Math.max(
                      1.2,
                      ((ev.end_beat - ev.start_beat) / durationBeats) * 100
                    );
                    const isSelected = idx === selectedWordIndex;
                    const isPlayheadInside =
                      playheadBeat !== null &&
                      playheadBeat >= ev.start_beat &&
                      playheadBeat <= ev.end_beat;

                    return (
                      <button
                        key={`${ev.word}-${idx}`}
                        type="button"
                        onClick={() => setSelectedWordIndex(idx)}
                        style={{
                          left: `${leftPct}%`,
                          width: `${widthPct}%`,
                        }}
                        title={`${ev.word} (${ev.syllables} síl · ${ev.start_beat.toFixed(2)}–${ev.end_beat.toFixed(2)} beats)`}
                        className={`absolute top-2 bottom-2 rounded border px-1 flex flex-col justify-between items-start overflow-hidden text-left transition-colors cursor-pointer ${
                          isPlayheadInside
                            ? 'bg-emerald-950/90 border-emerald-400 text-emerald-100'
                            : isSelected
                            ? 'bg-cyan-950/80 border-cyan-500 text-cyan-100'
                            : 'bg-slate-800/90 border-slate-700 hover:border-slate-500 text-slate-200'
                        }`}
                      >
                        <span className="text-[11px] font-mono font-semibold truncate w-full">
                          {ev.word}
                        </span>
                        <span className="text-[10px] font-mono tabular-nums text-slate-400">
                          {ev.syllables}s
                        </span>
                      </button>
                    );
                  })}

                  {/* Live Playhead */}
                  {playheadBeat !== null && (
                    <div
                      style={{
                        left: `${Math.max(
                          0,
                          Math.min(
                            100,
                            ((playheadBeat - startBeat) / durationBeats) * 100
                          )
                        )}%`,
                      }}
                      className="absolute top-0 bottom-0 w-0.5 bg-amber-400 pointer-events-none"
                    />
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Selected Word Syllable Timing Detail */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-medium text-slate-200">
                Desglose Silábico:{' '}
                <span className="font-mono text-cyan-300">
                  {activeWordEvent ? activeWordEvent.word : '—'}
                </span>
              </span>
              {activeWordEvent && (
                <span className="font-mono tabular-nums text-slate-400">
                  {activeWordEvent.start_seconds.toFixed(4)} s →{' '}
                  {activeWordEvent.end_seconds.toFixed(4)} s · Beats{' '}
                  {activeWordEvent.start_beat.toFixed(2)}–
                  {activeWordEvent.end_beat.toFixed(2)}
                </span>
              )}
            </div>

            {activeWordEvent ? (
              <div className="flex flex-wrap gap-2">
                {activeWordEvent.syllable_timing.map((syl) => (
                  <div
                    key={syl.syllable_position}
                    className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs font-mono tabular-nums flex items-center gap-2"
                  >
                    <span className="text-cyan-400 font-semibold">
                      S{syl.syllable_position}
                    </span>
                    <span className="text-slate-400">·</span>
                    <span className="text-slate-200">
                      {syl.onset_seconds.toFixed(4)} s
                    </span>
                    <span className="text-slate-500">
                      (beat {syl.beat_position.toFixed(3)})
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400">
                Selecciona una palabra en la línea temporal o tabla inferior.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Full Events Distribution Table */}
      <div className="border-t border-slate-800 pt-5 flex flex-col gap-2.5">
        <h3 className="text-sm font-medium text-slate-200">
          Tabla de Eventos Temporales y Pausas
        </h3>
        {distribution.events.length === 0 ? (
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs text-slate-400">
            No hay tokens generados para el texto actual.
          </div>
        ) : (
          <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-x-auto max-h-72 overflow-y-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="sticky top-0 bg-slate-900 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-2.5 px-3 font-medium">Token</th>
                  <th className="py-2.5 px-3 font-medium">Tipo</th>
                  <th className="py-2.5 px-3 font-medium text-right">Sílabas</th>
                  <th className="py-2.5 px-3 font-medium text-right">
                    Inicio (s)
                  </th>
                  <th className="py-2.5 px-3 font-medium text-right">
                    Fin (s)
                  </th>
                  <th className="py-2.5 px-3 font-medium text-right">
                    Ventana Beat
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {distribution.events.map((ev, idx) => {
                  if (!isWordEvent(ev)) {
                    return (
                      <tr key={`pause-${idx}`} className="text-amber-300/90">
                        <td className="py-2 px-3 font-mono font-semibold">
                          "{ev.token}"
                        </td>
                        <td className="py-2 px-3 font-mono">pause</td>
                        <td className="py-2 px-3 font-mono tabular-nums text-right">
                          0
                        </td>
                        <td className="py-2 px-3 font-mono tabular-nums text-right">
                          {ev.time_seconds.toFixed(4)}
                        </td>
                        <td className="py-2 px-3 font-mono tabular-nums text-right">
                          —
                        </td>
                        <td className="py-2 px-3 font-mono tabular-nums text-right">
                          {(ev.time_seconds / engine.beat_seconds).toFixed(4)}
                        </td>
                      </tr>
                    );
                  }

                  const wordIdx = wordEvents.indexOf(ev);
                  return (
                    <tr
                      key={`word-${ev.word}-${idx}`}
                      onClick={() => setSelectedWordIndex(wordIdx)}
                      className={`cursor-pointer transition-colors ${
                        wordIdx === selectedWordIndex
                          ? 'bg-slate-800/60'
                          : 'hover:bg-slate-900/70'
                      }`}
                    >
                      <td className="py-2 px-3 font-mono font-semibold text-slate-100">
                        {ev.word}
                      </td>
                      <td className="py-2 px-3 font-mono text-cyan-300">word</td>
                      <td className="py-2 px-3 font-mono tabular-nums text-right text-emerald-300">
                        {ev.syllables}
                      </td>
                      <td className="py-2 px-3 font-mono tabular-nums text-right text-slate-300">
                        {ev.start_seconds.toFixed(4)}
                      </td>
                      <td className="py-2 px-3 font-mono tabular-nums text-right text-slate-300">
                        {ev.end_seconds.toFixed(4)}
                      </td>
                      <td className="py-2 px-3 font-mono tabular-nums text-right text-slate-300">
                        {ev.start_beat.toFixed(2)} – {ev.end_beat.toFixed(2)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};
