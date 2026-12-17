import React, { useMemo, useState } from 'react';
import {
  CentralMedicaPhotonic40x40,
  MODULO_CENTRAL_KEYS,
  ModuloCentralKey,
} from '../engine/centralMedicaEngine';
import { generateCentralMedicaPhotonic40x40Script } from '../engine/pythonScriptGenerator';
import {
  Stethoscope,
  Search,
  Layers,
  Database,
  Terminal,
  Download,
  Copy,
  Check,
  FileJson,
  Eye,
  ArrowRight,
  CheckCircle2,
  X,
} from 'lucide-react';

interface CentralMedicaVisualizerProps {
  onOpenPythonModal?: () => void;
}

const MODULO_BADGE_COLORS: Record<ModuloCentralKey, string> = {
  medicina_predictiva: 'bg-teal-950/80 text-teal-300 border-teal-500/40',
  medicina_regenerativa: 'bg-rose-950/80 text-rose-300 border-rose-500/40',
  envejecimiento_saludable: 'bg-amber-950/80 text-amber-300 border-amber-500/40',
  inteligencia_artificial_cientifica: 'bg-indigo-950/80 text-indigo-300 border-indigo-500/40',
  fotonica_biomedica: 'bg-sky-950/80 text-sky-300 border-sky-500/40',
};

const QUICK_QUERIES = [
  'luz',
  'celula',
  'mitocondria',
  'hipotesis',
  'genetica',
  'laser',
  'conocimiento_demostrado',
];

export const CentralMedicaVisualizer: React.FC<CentralMedicaVisualizerProps> = ({
  onOpenPythonModal,
}) => {
  const central = useMemo(() => new CentralMedicaPhotonic40x40(), []);

  const [activeTab, setActiveTab] = useState<'modulos' | 'modulo_detalle' | 'consola'>('modulos');
  const [selectedModulo, setSelectedModulo] = useState<ModuloCentralKey>('medicina_predictiva');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedPy, setCopiedPy] = useState<boolean>(false);
  const [exportedJson, setExportedJson] = useState<boolean>(false);

  const modulosResumen = useMemo(() => central.listarModulos(), [central]);
  const totales = useMemo(() => central.getTotalesGenerales(), [central]);
  const moduloDetalle = useMemo(
    () => central.consultarModulo(selectedModulo),
    [central, selectedModulo]
  );
  const resultadosBusqueda = useMemo(
    () => central.buscarConocimiento(searchQuery),
    [central, searchQuery]
  );
  const totalCoincidencias = useMemo(
    () => resultadosBusqueda.reduce((acc, grp) => acc + grp.resultados.length, 0),
    [resultadosBusqueda]
  );

  const consolaGeneralTexto = useMemo(() => central.formatConsultarTodos(), [central]);

  const handleInspectModulo = (key: ModuloCentralKey) => {
    setSelectedModulo(key);
    setActiveTab('modulo_detalle');
  };

  const handleCopyPython = async () => {
    await navigator.clipboard.writeText(generateCentralMedicaPhotonic40x40Script());
    setCopiedPy(true);
    setTimeout(() => setCopiedPy(false), 2000);
  };

  const handleDownloadPython = () => {
    const code = generateCentralMedicaPhotonic40x40Script();
    const blob = new Blob([code], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'central_medica_photonic_40x40.py';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportJson = () => {
    const jsonTexto = central.toJsonExport();
    const blob = new Blob([jsonTexto], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `central_medica_photonic_40x40_${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setExportedJson(true);
    setTimeout(() => setExportedJson(false), 2500);
  };

  return (
    <div
      id="central-medica-visualizer-container"
      className="bg-slate-900 border border-emerald-800/60 rounded-2xl p-6 text-slate-100 shadow-2xl space-y-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <Stethoscope className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg md:text-xl font-bold tracking-tight text-emerald-300 flex flex-wrap items-center gap-2">
              <span>Central Médica Photonic 40x40</span>
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800">
                Integración 5 Módulos • {totales.totalAreas} Áreas • {totales.totalRegistros} Registros
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Orquestador unificado (`CentralMedicaPhotonic40x40`): listado, consulta individual, resumen general y búsqueda transversal entre los Módulos 1 al 5.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={handleExportJson}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono border transition-colors cursor-pointer ${
              exportedJson
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                : 'bg-emerald-950/70 hover:bg-emerald-900/80 text-emerald-300 border-emerald-700/60'
            }`}
          >
            {exportedJson ? <Check className="w-3.5 h-3.5" /> : <FileJson className="w-3.5 h-3.5" />}
            <span>{exportedJson ? '¡JSON Exportado!' : 'Exportar JSON'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyPython}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer"
          >
            {copiedPy ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-emerald-400" />}
            <span>{copiedPy ? '¡Copiado!' : 'Copiar Python'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPython}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>central_medica.py</span>
          </button>

          {onOpenPythonModal && (
            <button
              type="button"
              onClick={onOpenPythonModal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 text-slate-400" />
              <span>Modal</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs font-mono">
        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
          <span className="text-[10px] text-slate-400 block uppercase">Módulos Registrados</span>
          <span className="text-emerald-300 font-bold text-base">{totales.totalModulos} / 5</span>
          <span className="text-[10px] text-emerald-400/90 flex items-center gap-1 mt-0.5">
            <CheckCircle2 className="w-3 h-3" /> Central activa
          </span>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
          <span className="text-[10px] text-slate-400 block uppercase">Registros Integrados</span>
          <span className="text-cyan-300 font-bold text-base">{totales.totalRegistros}</span>
          <span className="text-[10px] text-slate-400 block mt-0.5">Base unificada M1–M5</span>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
          <span className="text-[10px] text-slate-400 block uppercase">Áreas Científicas</span>
          <span className="text-sky-300 font-bold text-base">{totales.totalAreas}</span>
          <span className="text-[10px] text-slate-400 block mt-0.5">Dominios interconectados</span>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
          <span className="text-[10px] text-slate-400 block uppercase">Búsqueda Transversal</span>
          <span className="text-amber-300 font-bold text-base">
            {searchQuery.trim() ? `${totalCoincidencias} hallazgos` : 'Lista'}
          </span>
          <span className="text-[10px] text-slate-400 block mt-0.5">buscar_conocimiento()</span>
        </div>
      </div>

      {/* Cross-Module Search Box: buscar_conocimiento(texto) */}
      <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-mono font-bold text-emerald-300 uppercase flex items-center gap-1.5">
            <Search className="w-4 h-4 text-emerald-400" />
            <span>Búsqueda Transversal — buscar_conocimiento(texto)</span>
          </span>
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-[11px] font-mono text-slate-400 hover:text-slate-200 flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Limpiar</span>
            </button>
          )}
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar en los 5 módulos por área exacta, tema, descripción, fuente o evidencia (ej: luz, mitocondria, genetica, biofotonica)..."
            className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-xs font-mono text-slate-100 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
          <span className="text-slate-400 mr-1">Consultas rápidas:</span>
          {QUICK_QUERIES.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => setSearchQuery(q)}
              className={`px-2 py-0.5 rounded border transition-colors cursor-pointer ${
                searchQuery.trim().toLowerCase() === q
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 font-bold'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
              }`}
            >
              {q}
            </button>
          ))}
        </div>

        {searchQuery.trim() && (
          <div className="pt-2 border-t border-slate-800/80 space-y-3 max-h-[340px] overflow-y-auto pr-1">
            {resultadosBusqueda.length === 0 ? (
              <div className="p-4 rounded-lg bg-slate-900/60 border border-slate-800 text-center text-xs font-mono text-slate-400">
                Sin coincidencias para &ldquo;{searchQuery}&rdquo; en los 5 módulos.
              </div>
            ) : (
              resultadosBusqueda.map((grupo) => (
                <div key={grupo.modulo} className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className={`px-2 py-0.5 rounded border font-bold ${MODULO_BADGE_COLORS[grupo.modulo]}`}>
                      {grupo.tituloCorto} ({grupo.modulo})
                    </span>
                    <span className="text-slate-400">{grupo.resultados.length} coincidencia(s)</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {grupo.resultados.map((reg) => (
                      <div
                        key={reg.id}
                        className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-100">{reg.tema}</span>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                            {reg.area}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-300 leading-relaxed whitespace-pre-line">
                          {reg.descripcion}
                        </p>
                        <div className="text-[10px] font-mono text-slate-400">
                          Categoría: <strong className="text-emerald-300">{reg.categoria}</strong> • Fuente:{' '}
                          <strong className="text-slate-300">{reg.fuente}</strong>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Navigation Tabs */}
      <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-4">
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-3">
          <button
            type="button"
            onClick={() => setActiveTab('modulos')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono cursor-pointer transition-colors ${
              activeTab === 'modulos'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50 font-bold'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Módulos Activos (listar_modulos)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('modulo_detalle')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono cursor-pointer transition-colors ${
              activeTab === 'modulo_detalle'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 font-bold'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>Consultar Módulo (consultar_modulo)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('consola')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono cursor-pointer transition-colors ${
              activeTab === 'consola'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50 font-bold'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Consulta General (consultar_todos)</span>
          </button>
        </div>

        {/* Tab 1: Active Modules Overview */}
        {activeTab === 'modulos' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {modulosResumen.map((mod) => (
              <div
                key={mod.key}
                className="p-4 rounded-xl bg-slate-900/75 border border-slate-800 hover:border-emerald-500/40 transition-colors flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded border font-bold ${MODULO_BADGE_COLORS[mod.key]}`}>
                      Módulo {mod.numero} • v{mod.version}
                    </span>
                    <span className="text-[11px] font-mono text-slate-400">
                      {mod.totalRegistros} registros
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-100">{mod.tituloCorto}</h3>
                  <p className="text-[11px] font-mono text-slate-400">Clave: {mod.key}</p>
                  <div className="flex flex-wrap gap-1 pt-1">
                    {mod.areas.map((area) => (
                      <span
                        key={area}
                        className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-300"
                      >
                        {area}: {mod.resumenPorArea[area] ?? 0}
                      </span>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleInspectModulo(mod.key)}
                  className="w-full py-1.5 px-3 rounded-lg bg-slate-800 hover:bg-emerald-500/20 text-emerald-300 border border-slate-700 hover:border-emerald-500/40 text-xs font-mono transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <span>consultar_modulo(&ldquo;{mod.key}&rdquo;)</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Tab 2: Single Module Inspection */}
        {activeTab === 'modulo_detalle' && moduloDetalle && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {MODULO_CENTRAL_KEYS.map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedModulo(key)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-mono border cursor-pointer transition-colors ${
                    selectedModulo === key
                      ? MODULO_BADGE_COLORS[key] + ' font-bold'
                      : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                  }`}
                >
                  {key}
                </button>
              ))}
            </div>

            <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
              {moduloDetalle.registros.map((reg) => (
                <div
                  key={reg.id}
                  className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-sm font-bold text-slate-100">{reg.tema}</h4>
                    <div className="flex items-center gap-1.5 text-[10px] font-mono">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                        {reg.area}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-emerald-950/70 text-emerald-300 border border-emerald-500/40">
                        {reg.categoria}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">
                    {reg.descripcion}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-800/80 text-[10px] font-mono text-slate-400">
                    <span>
                      Fuente: <strong className="text-slate-300">{reg.fuente}</strong> • Evidencia:{' '}
                      <strong className="text-cyan-300">{reg.nivel_evidencia}</strong>
                    </span>
                    <span className="text-slate-500">
                      {reg.fecha} • {reg.id.slice(0, 8)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Python Console Output */}
        {activeTab === 'consola' && (
          <pre className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-[11px] font-mono text-emerald-300 max-h-[440px] overflow-y-auto leading-relaxed whitespace-pre-wrap">
            {consolaGeneralTexto}
          </pre>
        )}
      </div>
    </div>
  );
};
