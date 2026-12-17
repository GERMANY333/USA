import React, { useMemo, useState } from 'react';
import {
  AudioWaveform,
  Code,
  Play,
  RotateCcw,
  Terminal,
} from 'lucide-react';
import {
  CONSONANTIC_DEFINITIONS_7_5,
  PHONETIC_TEST_WORDS_7_5,
  VOCALIC_DEFINITIONS_7_5,
  globalPhotonicPhonetic75,
} from '../engine/photonicPhonetic75Engine';

interface PhotonicPhonetic75VisualizerProps {
  onOpenPythonModal: () => void;
}

type PhoneticOperation = 'analyze' | 'classify' | 'inventory';

export const PhotonicPhonetic75Visualizer: React.FC<
  PhotonicPhonetic75VisualizerProps
> = ({ onOpenPythonModal }) => {
  const [inputText, setInputText] = useState<string>('fotónica');
  const [operation, setOperation] = useState<PhoneticOperation>('analyze');
  const [isRunningPython, setIsRunningPython] = useState<boolean>(false);
  const [pythonResponse, setPythonResponse] = useState<{
    ok: boolean;
    payload: unknown;
    error?: string;
  } | null>(null);

  const inventory = useMemo(() => globalPhotonicPhonetic75.getInventory(), []);

  const classification = useMemo(() => {
    return globalPhotonicPhonetic75.classify(inputText);
  }, [inputText]);

  const executePreview = useMemo(() => {
    if (operation === 'inventory') {
      return globalPhotonicPhonetic75.execute({ operation: 'inventory' });
    }
    if (operation === 'classify') {
      return globalPhotonicPhonetic75.execute({
        operation: 'classify',
        text: inputText,
      });
    }
    return globalPhotonicPhonetic75.execute({
      operation: 'analyze',
      word: inputText,
    });
  }, [operation, inputText]);

  const activeVocalicGroupIds = useMemo(() => {
    return new Set(classification.vocalic_matches.map((m) => m.group));
  }, [classification.vocalic_matches]);

  const activeConsonanticGroupIds = useMemo(() => {
    return new Set(classification.consonantic_matches.map((m) => m.group));
  }, [classification.consonantic_matches]);

  const matchedVocalicElementsByGroup = useMemo(() => {
    const map = new Map<string, Set<string>>();
    for (const match of classification.vocalic_matches) {
      if (!map.has(match.group)) map.set(match.group, new Set());
      map.get(match.group)!.add(match.element);
    }
    return map;
  }, [classification.vocalic_matches]);

  const matchedConsonanticElementsByGroup = useMemo(() => {
    const map = new Map<string, Set<string>>();
    for (const match of classification.consonantic_matches) {
      if (!map.has(match.group)) map.set(match.group, new Set());
      map.get(match.group)!.add(match.element);
    }
    return map;
  }, [classification.consonantic_matches]);

  const handleRunPythonBackend = async () => {
    setIsRunningPython(true);
    setPythonResponse(null);
    try {
      const opMap: Record<PhoneticOperation, string> = {
        inventory: 'get_inventory',
        classify: 'classify',
        analyze: 'analyze_word',
      };
      const payload =
        operation === 'inventory'
          ? {}
          : operation === 'classify'
          ? { text: inputText }
          : { word: inputText };

      const res = await fetch('/api/universal-motor/execute-python', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          modulePath: 'photonic_phonetic_7_5',
          moduleId: 'py_phonetic_7_5',
          name: 'Módulo Fonético 7+5',
          operation: opMap[operation],
          payload,
        }),
      });
      const data = await res.json();
      if (!res.ok || data.success === false) {
        setPythonResponse({
          ok: false,
          payload: data,
          error: data.error || 'Error al ejecutar photonic_phonetic_7_5.py',
        });
      } else {
        setPythonResponse({
          ok: true,
          payload: data.result ?? data,
        });
      }
    } catch (err) {
      setPythonResponse({
        ok: false,
        payload: null,
        error: err instanceof Error ? err.message : 'Error de red',
      });
    } finally {
      setIsRunningPython(false);
    }
  };

  const handleReset = () => {
    setInputText('fotónica');
    setOperation('analyze');
    setPythonResponse(null);
  };

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2.5">
            <AudioWaveform className="w-5 h-5 text-cyan-400 shrink-0" />
            <h2 className="text-lg font-semibold text-slate-100 tracking-tight">
              Módulo Fonético 7+5 — Clasificación Vocálica y Consonántica
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span>{inventory.engine}</span>
            <span aria-hidden="true">·</span>
            <span>7 grupos vocálicos (V1–V7)</span>
            <span aria-hidden="true">·</span>
            <span>5 grupos consonánticos (C1–C5)</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-emerald-400">
              ● {inventory.total_groups} grupos operativos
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
            <span>Ver Python 7+5</span>
          </button>
        </div>
      </div>

      {/* 4-KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-1">
          <span className="text-xs font-medium text-slate-400">
            Entrada Normalizada
          </span>
          <div className="flex items-baseline">
            <span className="text-xl font-mono font-semibold tabular-nums text-cyan-400 truncate">
              {classification.input || '—'}
            </span>
          </div>
          <span className="text-xs font-mono text-slate-400">
            Estado: {classification.input ? 'ANALYZED' : 'SIN ENTRADA'}
          </span>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-1">
          <span className="text-xs font-medium text-slate-400">
            Coincidencias Vocálicas
          </span>
          <div className="flex items-baseline">
            <span className="text-2xl font-mono font-semibold tabular-nums text-emerald-400">
              {classification.vocalic_matches.length}
            </span>
            <span className="text-xs font-mono text-slate-400 ml-1.5">
              elementos
            </span>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-400">
            Grupos activos: {activeVocalicGroupIds.size} / 7
          </span>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-1">
          <span className="text-xs font-medium text-slate-400">
            Coincidencias Consonánticas
          </span>
          <div className="flex items-baseline">
            <span className="text-2xl font-mono font-semibold tabular-nums text-amber-400">
              {classification.consonantic_matches.length}
            </span>
            <span className="text-xs font-mono text-slate-400 ml-1.5">
              elementos
            </span>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-400">
            Grupos activos: {activeConsonanticGroupIds.size} / 5
          </span>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-1">
          <span className="text-xs font-medium text-slate-400">
            Inventario Estructural
          </span>
          <div className="flex items-baseline">
            <span className="text-2xl font-mono font-semibold tabular-nums text-slate-100">
              {inventory.total_groups}
            </span>
            <span className="text-xs font-mono text-slate-400 ml-1.5">
              grupos (7 + 5)
            </span>
          </div>
          <span className="text-xs font-mono text-slate-400">
            Versión {inventory.version} · Motor independiente
          </span>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Input Controls + Universal execute(payload) Inspector */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label
                htmlFor="phonetic-7-5-input"
                className="text-xs font-medium text-slate-300"
              >
                Palabra o texto para análisis fonético
              </label>
              <input
                id="phonetic-7-5-input"
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Ej: fotónica, armonía, lluvia..."
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-sm text-slate-100 font-mono focus:outline-none focus:ring-1 focus:ring-cyan-500"
              />
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-xs font-medium text-slate-400">
                Muestras rápidas de prueba
              </span>
              <div className="flex flex-wrap gap-1.5">
                {PHONETIC_TEST_WORDS_7_5.map((word) => {
                  const isActive =
                    inputText.trim().toLowerCase() === word.toLowerCase();
                  return (
                    <button
                      key={word}
                      type="button"
                      onClick={() => setInputText(word)}
                      className={`px-2.5 py-1 rounded-md text-xs font-mono transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        isActive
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

            <div className="flex flex-col gap-2 pt-2 border-t border-slate-800">
              <span className="text-xs font-medium text-slate-400">
                Operación del contrato execute(payload)
              </span>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-900 border border-slate-800 rounded-lg">
                {(['analyze', 'classify', 'inventory'] as const).map((op) => (
                  <button
                    key={op}
                    type="button"
                    onClick={() => setOperation(op)}
                    className={`px-2.5 py-1.5 rounded-md text-xs font-mono font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      operation === op
                        ? 'bg-slate-800 text-cyan-300 border border-slate-700'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {op}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Live JSON Output of execute(payload) */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-medium text-slate-300">
                Salida estructurada ({operation})
              </span>
              <span className="font-mono">JSON</span>
            </div>
            <pre className="text-xs font-mono text-slate-300 bg-slate-900 border border-slate-800 rounded-lg p-3 max-h-64 overflow-auto leading-relaxed">
              {JSON.stringify(executePreview, null, 2)}
            </pre>
          </div>

          {/* Real Python 3 Execution Result */}
          {pythonResponse && (
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 font-medium text-slate-200">
                  <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Respuesta real Python 3 (photonic_phonetic_7_5.py)</span>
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
                  {JSON.stringify(pythonResponse.payload, null, 2)}
                </pre>
              )}
            </div>
          )}
        </div>

        {/* Right Column: 7 Vocalic + 5 Consonantic Inventory & Detection Matrix */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          {/* Vocalic Groups V1-V7 */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <h3 className="text-sm font-semibold text-slate-200">
                7 Grupos Vocálicos (V1–V7)
              </h3>
              <span className="text-xs font-mono tabular-nums text-slate-400">
                Detectados: {activeVocalicGroupIds.size} de 7
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {VOCALIC_DEFINITIONS_7_5.map(([id, name, elements]) => {
                const matchedSet = matchedVocalicElementsByGroup.get(id);
                const isGroupActive = Boolean(matchedSet && matchedSet.size > 0);

                return (
                  <div
                    key={id}
                    className={`rounded-lg p-3 border transition-colors ${
                      isGroupActive
                        ? 'bg-slate-900 border-emerald-500/50'
                        : 'bg-slate-900/40 border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-mono font-semibold text-slate-100">
                        {id} · {name}
                      </span>
                      <span
                        className={`text-[11px] font-mono ${
                          isGroupActive ? 'text-emerald-400' : 'text-slate-500'
                        }`}
                      >
                        {isGroupActive ? '● Detectado' : 'Inactivo'}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {elements.map((el) => {
                        const hit = matchedSet?.has(el) ?? false;
                        return (
                          <span
                            key={el}
                            className={`px-2 py-0.5 rounded text-xs font-mono ${
                              hit
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-semibold'
                                : 'bg-slate-950 text-slate-400 border border-slate-800'
                            }`}
                          >
                            {el}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Consonantic Groups C1-C5 */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <h3 className="text-sm font-semibold text-slate-200">
                5 Grupos Consonánticos (C1–C5)
              </h3>
              <span className="text-xs font-mono tabular-nums text-slate-400">
                Detectados: {activeConsonanticGroupIds.size} de 5
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {CONSONANTIC_DEFINITIONS_7_5.map(([id, name, elements]) => {
                const matchedSet = matchedConsonanticElementsByGroup.get(id);
                const isGroupActive = Boolean(matchedSet && matchedSet.size > 0);

                return (
                  <div
                    key={id}
                    className={`rounded-lg p-3 border transition-colors ${
                      isGroupActive
                        ? 'bg-slate-900 border-amber-500/50'
                        : 'bg-slate-900/40 border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-mono font-semibold text-slate-100">
                        {id} · {name}
                      </span>
                      <span
                        className={`text-[11px] font-mono ${
                          isGroupActive ? 'text-amber-400' : 'text-slate-500'
                        }`}
                      >
                        {isGroupActive ? '● Detectado' : 'Inactivo'}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {elements.map((el) => {
                        const hit = matchedSet?.has(el) ?? false;
                        return (
                          <span
                            key={el}
                            className={`px-2 py-0.5 rounded text-xs font-mono ${
                              hit
                                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 font-semibold'
                                : 'bg-slate-950 text-slate-400 border border-slate-800'
                            }`}
                          >
                            {el}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Detection Summary Table */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="text-sm font-semibold text-slate-200">
                Detalle de Coincidencias Detectadas
              </h3>
              <span className="text-xs font-mono tabular-nums text-slate-400">
                Total:{' '}
                {classification.vocalic_matches.length +
                  classification.consonantic_matches.length}
              </span>
            </div>

            {classification.vocalic_matches.length === 0 &&
            classification.consonantic_matches.length === 0 ? (
              <p className="text-xs text-slate-400 py-2">
                Introduce una palabra o frase en castellano para inspeccionar
                los elementos fonéticos detectados en los 12 grupos.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs font-mono">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-1.5 pr-3 font-medium">Categoría</th>
                      <th className="py-1.5 pr-3 font-medium">Grupo</th>
                      <th className="py-1.5 pr-3 font-medium">Nombre</th>
                      <th className="py-1.5 font-medium">Elemento</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {classification.vocalic_matches.map((m, idx) => (
                      <tr key={`v-${m.group}-${m.element}-${idx}`}>
                        <td className="py-1.5 pr-3 text-emerald-400">vocalic</td>
                        <td className="py-1.5 pr-3 text-slate-200">{m.group}</td>
                        <td className="py-1.5 pr-3 text-slate-300">{m.name}</td>
                        <td className="py-1.5 text-emerald-300 font-semibold">
                          "{m.element}"
                        </td>
                      </tr>
                    ))}
                    {classification.consonantic_matches.map((m, idx) => (
                      <tr key={`c-${m.group}-${m.element}-${idx}`}>
                        <td className="py-1.5 pr-3 text-amber-400">
                          consonantic
                        </td>
                        <td className="py-1.5 pr-3 text-slate-200">{m.group}</td>
                        <td className="py-1.5 pr-3 text-slate-300">{m.name}</td>
                        <td className="py-1.5 text-amber-300 font-semibold">
                          "{m.element}"
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
