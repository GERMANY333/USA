import React, { useEffect, useMemo, useState } from 'react';
import {
  NuclearSpecies,
  NuclearEvaluationResult,
  globalPhotonicNuclear,
} from '../engine/nuclearPhysicsEngine';
import { motorCentralPhotonic } from '../engine/photonicEngine';
import { generateMotorFisicaNuclearScript } from '../engine/pythonScriptGenerator';
import {
  Radiation,
  CheckCircle2,
  XCircle,
  Play,
  Plus,
  Send,
  Download,
  Copy,
  Check,
  FileJson,
  Eye,
  PlugZap,
  Scale,
  History,
  Database,
  Atom,
} from 'lucide-react';

interface NuclearPhysicsVisualizerProps {
  onOpenPythonModal?: () => void;
}

export const NuclearPhysicsVisualizer: React.FC<NuclearPhysicsVisualizerProps> = ({
  onOpenPythonModal,
}) => {
  const iface = globalPhotonicNuclear;
  const nuclear = iface.nuclear;

  const [tick, setTick] = useState<number>(0);
  const [selectedRxnId, setSelectedRxnId] = useState<string>(
    () => Array.from(nuclear.reactions.keys())[0] ?? 'BETA_C14'
  );
  const [latestEval, setLatestEval] = useState<NuclearEvaluationResult | null>(() => {
    const first = Array.from(nuclear.reactions.keys())[0];
    return first ? nuclear.evaluate_reaction(first) : null;
  });
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [activeTab, setActiveTab] = useState<'balance' | 'especies' | 'historial' | 'estado'>(
    'balance'
  );
  const [stateExport, setStateExport] = useState<{
    state: unknown;
    sha256: string;
  } | null>(null);

  // Builders
  const [builderMode, setBuilderMode] = useState<'none' | 'isotope' | 'reaction'>('none');

  // Isotope form
  const [isoName, setIsoName] = useState<string>('Cobalto-60');
  const [isoMass, setIsoMass] = useState<number>(60);
  const [isoAtomic, setIsoAtomic] = useState<number>(27);
  const [isoCharge, setIsoCharge] = useState<number>(27);
  const [isoHalfLife, setIsoHalfLife] = useState<string>('5.27 años');

  // Reaction form
  const [rxnId, setRxnId] = useState<string>('BETA_CUSTOM_01');
  const [rxnProcess, setRxnProcess] = useState<string>('BETA_MINUS');
  const [rxnReactants, setRxnReactants] = useState<string[]>(['Carbono-14']);
  const [rxnProducts, setRxnProducts] = useState<string[]>([
    'Nitrogeno-14',
    'electron',
    'antineutrino',
  ]);
  const [rxnDesc, setRxnDesc] = useState<string>('Reacción nuclear teórica registrada desde estudio');
  const [pickReactant, setPickReactant] = useState<string>('Carbono-14');
  const [pickProduct, setPickProduct] = useState<string>('alpha');

  const [copiedPy, setCopiedPy] = useState<boolean>(false);
  const [exportedJson, setExportedJson] = useState<boolean>(false);

  useEffect(() => {
    return nuclear.subscribe(() => {
      setTick((v) => v + 1);
    });
  }, [nuclear]);

  useEffect(() => {
    let active = true;
    nuclear.export_state().then((res) => {
      if (active) setStateExport(res);
    });
    return () => {
      active = false;
    };
  }, [nuclear, tick]);

  const isotopeList = useMemo(() => {
    void tick;
    return nuclear.isotopes.list();
  }, [nuclear, tick]);

  const particleList = useMemo(() => nuclear.catalog.list(), [nuclear]);

  const allSpeciesNames = useMemo(
    () => [...isotopeList.map((i) => i.name), ...particleList.map((p) => p.name)],
    [isotopeList, particleList]
  );

  const reactionIds = useMemo(() => {
    void tick;
    return Array.from(nuclear.reactions.keys());
  }, [nuclear, tick]);

  const selectedRxn = useMemo(() => {
    void tick;
    return nuclear.reactions.get(selectedRxnId) ?? null;
  }, [nuclear, selectedRxnId, tick]);

  const nuclearEvents = useMemo(() => {
    void tick;
    return motorCentralPhotonic
      .listar_eventos()
      .filter((e) => e.channel === 'NUCLEAR_PHYSICS');
  }, [tick]);

  const handleEvaluate = (id: string = selectedRxnId) => {
    const res = nuclear.evaluate_reaction(id);
    setLatestEval(res);
    setTick((v) => v + 1);
    if (res.status === 'BALANCED') {
      setFeedback({
        ok: true,
        text: `${id}: BALANCED · Número másico A y carga Z/Q conservados.`,
      });
    } else if (res.status === 'UNBALANCED') {
      setFeedback({
        ok: false,
        text: `${id}: UNBALANCED · Desajuste en número másico o conservación de carga.`,
      });
    } else {
      setFeedback({
        ok: false,
        text: res.reason ?? 'Error al evaluar la reacción nuclear.',
      });
    }
  };

  const handlePublishEvent = () => {
    const payload = latestEval ?? nuclear.evaluate_reaction(selectedRxnId);
    const pub = iface.publish_event(payload);
    setTick((v) => v + 1);
    if (pub.published) {
      setFeedback({
        ok: true,
        text: `Evento publicado al motor central (canal NUCLEAR_PHYSICS): ${payload.reaction_id ?? 'estado'}.`,
      });
    } else {
      setFeedback({
        ok: false,
        text: pub.reason ?? 'No se pudo publicar el evento.',
      });
    }
  };

  const handleRegisterIsotope = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const sp = new NuclearSpecies(
        isoName.trim() || 'Isotopo_Custom',
        Number(isoMass),
        Number(isoCharge),
        Number(isoAtomic),
        'nucleus',
        isoHalfLife.trim() || null
      );
      const res = nuclear.register_isotope(sp);
      setBuilderMode('none');
      setFeedback({
        ok: true,
        text: `Isótopo registrado: ${res.isotope} (${res.protons} protones, ${res.neutrons} neutrones).`,
      });
    } catch (err) {
      setFeedback({
        ok: false,
        text: err instanceof Error ? err.message : 'Isótopo inválido.',
      });
    }
  };

  const handleRegisterReaction = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const id = rxnId.trim();
      if (!id) throw new Error('reaction_id requerido');
      nuclear.register_reaction({
        reaction_id: id,
        reactants: rxnReactants,
        products: rxnProducts,
        process: rxnProcess.trim() || 'NUCLEAR_PROCESS',
        description: rxnDesc.trim(),
      });
      setSelectedRxnId(id);
      setBuilderMode('none');
      const res = nuclear.evaluate_reaction(id);
      setLatestEval(res);
      setFeedback({
        ok: true,
        text: `Reacción nuclear ${id} registrada y evaluada (${res.status ?? res.reason}).`,
      });
    } catch (err) {
      setFeedback({
        ok: false,
        text: err instanceof Error ? err.message : 'Error registrando reacción nuclear.',
      });
    }
  };

  const handleCopyPython = async () => {
    await navigator.clipboard.writeText(generateMotorFisicaNuclearScript());
    setCopiedPy(true);
    setTimeout(() => setCopiedPy(false), 2000);
  };

  const handleDownloadPython = () => {
    const code = generateMotorFisicaNuclearScript();
    const blob = new Blob([code], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'motor_fisica_nuclear.py';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportJson = async () => {
    const exported = await nuclear.export_state();
    const blob = new Blob([JSON.stringify(exported, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `motor_fisica_nuclear_${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setExportedJson(true);
    setTimeout(() => setExportedJson(false), 2500);
  };

  const formatSpeciesBadge = (name: string) => {
    const sp = nuclear.resolve_species(name);
    if (!sp) return name;
    if (sp.kind === 'nucleus' && sp.atomic_number !== null) {
      return `${sp.name} (A=${sp.mass_number}, Z=${sp.atomic_number})`;
    }
    return `${sp.name} (A=${sp.mass_number}, Q=${sp.charge > 0 ? `+${sp.charge}` : sp.charge})`;
  };

  return (
    <section
      id="nuclear-physics-visualizer-container"
      className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-slate-100 space-y-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-amber-400 shrink-0">
            <Radiation className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg md:text-xl font-bold tracking-tight text-slate-100">
              Motor de Física Nuclear — PhotonicNuclearInterface
            </h2>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mt-1 font-mono tabular-nums">
              <span>Conservación de número másico (A) y carga eléctrica (Z/Q)</span>
              <span aria-hidden="true">·</span>
              <span>Catálogo de partículas e isótopos</span>
              <span aria-hidden="true">·</span>
              <span>Estado SHA-256</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={handleExportJson}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-mono bg-slate-950 hover:bg-slate-800 text-emerald-300 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {exportedJson ? <Check className="w-3.5 h-3.5" /> : <FileJson className="w-3.5 h-3.5" />}
            <span>{exportedJson ? 'JSON Exportado' : 'Exportar Estado JSON'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyPython}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-mono bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {copiedPy ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-amber-400" />}
            <span>{copiedPy ? 'Copiado' : 'Copiar Python'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPython}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-mono bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>motor_fisica_nuclear.py</span>
          </button>

          {onOpenPythonModal && (
            <button
              type="button"
              onClick={onOpenPythonModal}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-mono bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Eye className="w-3.5 h-3.5 text-slate-400" />
              <span>Modal</span>
            </button>
          )}
        </div>
      </div>

      {/* 4-Column Telemetry Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono tabular-nums">
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
          <span className="text-[11px] text-slate-400 block uppercase tracking-wider">
            Isótopos Registrados
          </span>
          <span className="text-2xl font-bold text-slate-100 block mt-1">
            {isotopeList.length}
            <span className="text-xs font-normal text-slate-400 ml-1.5">núcleos</span>
          </span>
          <span className="text-[11px] text-slate-400 block mt-1">
            {particleList.length} partículas en ParticleCatalog
          </span>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
          <span className="text-[11px] text-slate-400 block uppercase tracking-wider">
            Reacciones Nucleares
          </span>
          <span className="text-2xl font-bold text-amber-300 block mt-1">
            {reactionIds.length}
            <span className="text-xs font-normal text-slate-400 ml-1.5">procesos</span>
          </span>
          <span className="text-[11px] text-slate-400 block mt-1">
            β⁻ · β⁺ · α · Fusión
          </span>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
          <span className="text-[11px] text-slate-400 block uppercase tracking-wider">
            Conservación Nuclear
          </span>
          <span
            className={`text-lg font-bold flex items-center gap-1.5 mt-1.5 ${
              latestEval?.status === 'BALANCED'
                ? 'text-emerald-400'
                : latestEval?.status === 'UNBALANCED'
                ? 'text-rose-400'
                : 'text-slate-400'
            }`}
          >
            {latestEval?.status === 'BALANCED' ? (
              <>
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>✓ BALANCED</span>
              </>
            ) : latestEval?.status === 'UNBALANCED' ? (
              <>
                <XCircle className="w-4 h-4 shrink-0" />
                <span>✖ UNBALANCED</span>
              </>
            ) : (
              <span>Pendiente</span>
            )}
          </span>
          <span className="text-[11px] text-slate-400 block mt-1 truncate">
            {latestEval?.process ?? '—'}
          </span>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
          <span className="text-[11px] text-slate-400 block uppercase tracking-wider">
            Canal NUCLEAR_PHYSICS
          </span>
          <span className="text-sm font-bold text-emerald-400 flex items-center gap-1.5 mt-1.5">
            <PlugZap className="w-4 h-4 shrink-0" />
            <span>
              {iface.central_engine ? `● ${nuclearEvents.length} eventos` : '○ Sin enlace'}
            </span>
          </span>
          <span className="text-[11px] text-slate-400 block mt-1 truncate">
            SHA-256: {stateExport ? `${stateExport.sha256.slice(0, 12)}…` : 'calculando'}
          </span>
        </div>
      </div>

      {/* Reaction Selector & Builder Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-950 border border-slate-800 rounded-lg">
          {reactionIds.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setSelectedRxnId(id);
                handleEvaluate(id);
              }}
              className={`px-3 py-1.5 text-xs font-mono rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                selectedRxnId === id
                  ? 'bg-amber-500/20 text-amber-200 border border-amber-500/40 font-semibold'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              {id}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setBuilderMode((m) => (m === 'isotope' ? 'none' : 'isotope'))}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-950 hover:bg-slate-800 text-cyan-300 border border-slate-700 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Nuevo Isótopo</span>
          </button>
          <button
            type="button"
            onClick={() => setBuilderMode((m) => (m === 'reaction' ? 'none' : 'reaction'))}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-950 hover:bg-slate-800 text-amber-300 border border-slate-700 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Nueva Reacción</span>
          </button>
        </div>
      </div>

      {/* Isotope Registration Drawer */}
      {builderMode === 'isotope' && (
        <form
          onSubmit={handleRegisterIsotope}
          className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-4 text-xs font-mono"
        >
          <div className="text-sm font-bold text-slate-100 border-b border-slate-800 pb-2">
            IsotopeRegistry.register(NuclearSpecies)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Nombre</label>
              <input
                type="text"
                value={isoName}
                onChange={(e) => setIsoName(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-100"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Número Másico (A)</label>
              <input
                type="number"
                value={isoMass}
                onChange={(e) => setIsoMass(Number(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-100"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Número Atómico (Z)</label>
              <input
                type="number"
                value={isoAtomic}
                onChange={(e) => {
                  const z = Number(e.target.value);
                  setIsoAtomic(z);
                  setIsoCharge(z);
                }}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-100"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Carga Nuclear (Q)</label>
              <input
                type="number"
                value={isoCharge}
                onChange={(e) => setIsoCharge(Number(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-100"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Semivida (half_life)</label>
              <input
                type="text"
                value={isoHalfLife}
                onChange={(e) => setIsoHalfLife(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-100"
              />
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold cursor-pointer whitespace-nowrap shrink-0"
            >
              Registrar Isótopo
            </button>
          </div>
        </form>
      )}

      {/* Reaction Registration Drawer */}
      {builderMode === 'reaction' && (
        <form
          onSubmit={handleRegisterReaction}
          className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-4 text-xs font-mono"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 border-b border-slate-800 pb-3">
            <input
              type="text"
              value={rxnId}
              onChange={(e) => setRxnId(e.target.value)}
              placeholder="reaction_id"
              className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-100"
            />
            <input
              type="text"
              value={rxnProcess}
              onChange={(e) => setRxnProcess(e.target.value)}
              placeholder="process (BETA_MINUS, ALPHA_DECAY, FUSION...)"
              className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-100"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="text-slate-400 uppercase text-[11px]">Reactivos Nucleares</div>
              <div className="flex items-center gap-2">
                <select
                  value={pickReactant}
                  onChange={(e) => setPickReactant(e.target.value)}
                  className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-slate-100"
                >
                  {allSpeciesNames.map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setRxnReactants((prev) => [...prev, pickReactant])}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 cursor-pointer whitespace-nowrap shrink-0"
                >
                  Agregar
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {rxnReactants.map((r, i) => (
                  <button
                    key={`${r}-${i}`}
                    type="button"
                    onClick={() => setRxnReactants((prev) => prev.filter((_, idx) => idx !== i))}
                    className="px-2 py-1 rounded bg-slate-900 border border-slate-700 text-slate-200 cursor-pointer"
                  >
                    {r} ×
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-slate-400 uppercase text-[11px]">Productos Nucleares</div>
              <div className="flex items-center gap-2">
                <select
                  value={pickProduct}
                  onChange={(e) => setPickProduct(e.target.value)}
                  className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-slate-100"
                >
                  {allSpeciesNames.map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setRxnProducts((prev) => [...prev, pickProduct])}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 cursor-pointer whitespace-nowrap shrink-0"
                >
                  Agregar
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {rxnProducts.map((p, i) => (
                  <button
                    key={`${p}-${i}`}
                    type="button"
                    onClick={() => setRxnProducts((prev) => prev.filter((_, idx) => idx !== i))}
                    className="px-2 py-1 rounded bg-slate-900 border border-slate-700 text-slate-200 cursor-pointer"
                  >
                    {p} ×
                  </button>
                ))}
              </div>
            </div>
          </div>

          <input
            type="text"
            value={rxnDesc}
            onChange={(e) => setRxnDesc(e.target.value)}
            placeholder="Descripción"
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-100"
          />

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold cursor-pointer whitespace-nowrap shrink-0"
            >
              Registrar y Evaluar Reacción
            </button>
          </div>
        </form>
      )}

      {/* Asymmetric Split Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Reaction Summary & Execution */}
        <div className="lg:col-span-5 bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-4 text-xs font-mono tabular-nums">
          <div className="text-amber-300 font-bold flex items-center gap-1.5 border-b border-slate-800 pb-2">
            <Radiation className="w-4 h-4 text-amber-400" />
            <span>Proceso Nuclear Activo · {selectedRxnId}</span>
          </div>

          {selectedRxn && (
            <div className="space-y-3">
              <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-2">
                <div className="text-[11px] text-slate-400 uppercase">
                  Transformación · {selectedRxn.process}
                </div>
                <div className="space-y-1 text-slate-200 leading-relaxed">
                  <div>
                    <span className="text-cyan-300">Reactivos: </span>
                    {selectedRxn.reactants.map(formatSpeciesBadge).join(' + ')}
                  </div>
                  <div>
                    <span className="text-emerald-300">Productos: </span>
                    {selectedRxn.products.map(formatSpeciesBadge).join(' + ')}
                  </div>
                </div>
                {selectedRxn.description && (
                  <p className="text-[11px] text-slate-400 pt-1 border-t border-slate-800">
                    {selectedRxn.description}
                  </p>
                )}
              </div>
            </div>
          )}

          {feedback && (
            <div
              className={`p-3 rounded-lg border text-[11px] leading-relaxed ${
                feedback.ok
                  ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
                  : 'bg-rose-950/50 border-rose-500/40 text-rose-200'
              }`}
            >
              {feedback.ok ? '✓ ' : '✖ '}
              {feedback.text}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-2 pt-1">
            <button
              type="button"
              onClick={() => handleEvaluate(selectedRxnId)}
              className="flex-1 py-2.5 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Evaluar Reacción</span>
            </button>

            <button
              type="button"
              onClick={handlePublishEvent}
              className="flex-1 py-2.5 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-slate-700 font-semibold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Publicar al Motor</span>
            </button>
          </div>
        </div>

        {/* Right Inspection Stage */}
        <div className="lg:col-span-7 bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col space-y-4">
          <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-800 pb-3">
            <button
              type="button"
              onClick={() => setActiveTab('balance')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'balance'
                  ? 'bg-amber-500/20 text-amber-200 border border-amber-500/50 font-semibold'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <Scale className="w-3.5 h-3.5" />
              <span>Balance Nuclear (A y Carga)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('especies')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'especies'
                  ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/50 font-semibold'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <Atom className="w-3.5 h-3.5" />
              <span>Isótopos y Partículas</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('historial')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'historial'
                  ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/50 font-semibold'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>Historial ({nuclear.history.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('estado')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'estado'
                  ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/50 font-semibold'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span>export_state()</span>
            </button>
          </div>

          {activeTab === 'balance' && latestEval?.balance && (
            <div className="border border-slate-800 rounded-xl overflow-hidden text-xs font-mono tabular-nums">
              <table className="w-full text-left">
                <thead className="bg-slate-900 text-[11px] uppercase text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="px-4 py-2.5">Ley de Conservación</th>
                    <th className="px-4 py-2.5 text-right">Inicial</th>
                    <th className="px-4 py-2.5 text-right">Final</th>
                    <th className="px-4 py-2.5 text-right">Delta (Δ)</th>
                    <th className="px-4 py-2.5 text-right">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-slate-800/70">
                    <td className="px-4 py-3 font-bold text-slate-100">
                      Número Másico (A — Nucleones)
                    </td>
                    <td className="px-4 py-3 text-right text-cyan-300 font-bold">
                      {latestEval.balance.initial.mass_number}
                    </td>
                    <td className="px-4 py-3 text-right text-emerald-300 font-bold">
                      {latestEval.balance.final.mass_number}
                    </td>
                    <td
                      className={`px-4 py-3 text-right ${
                        latestEval.balance.mass_number_conserved
                          ? 'text-slate-400'
                          : 'text-rose-400 font-bold'
                      }`}
                    >
                      {latestEval.balance.final.mass_number -
                        latestEval.balance.initial.mass_number}
                    </td>
                    <td
                      className={`px-4 py-3 text-right font-semibold ${
                        latestEval.balance.mass_number_conserved
                          ? 'text-emerald-400'
                          : 'text-rose-400'
                      }`}
                    >
                      {latestEval.balance.mass_number_conserved
                        ? '✓ Conservado'
                        : '✖ No conservado'}
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-bold text-slate-100">
                      Carga Eléctrica Total (Z / Q)
                    </td>
                    <td className="px-4 py-3 text-right text-cyan-300 font-bold">
                      {latestEval.balance.initial.charge}
                    </td>
                    <td className="px-4 py-3 text-right text-emerald-300 font-bold">
                      {latestEval.balance.final.charge}
                    </td>
                    <td
                      className={`px-4 py-3 text-right ${
                        latestEval.balance.charge_conserved
                          ? 'text-slate-400'
                          : 'text-rose-400 font-bold'
                      }`}
                    >
                      {latestEval.balance.final.charge - latestEval.balance.initial.charge}
                    </td>
                    <td
                      className={`px-4 py-3 text-right font-semibold ${
                        latestEval.balance.charge_conserved
                          ? 'text-emerald-400'
                          : 'text-rose-400'
                      }`}
                    >
                      {latestEval.balance.charge_conserved
                        ? '✓ Conservada'
                        : '✖ No conservada'}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'especies' && (
            <div className="space-y-4 max-h-[340px] overflow-y-auto text-xs font-mono tabular-nums">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {isotopeList.map((iso) => {
                  const protons = iso.atomic_number ?? 0;
                  const neutrons = iso.mass_number - protons;
                  return (
                    <div
                      key={iso.name}
                      className="p-3 rounded-xl bg-slate-900/70 border border-slate-800 space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-100">{iso.name}</span>
                        <span className="text-amber-300 font-bold">A={iso.mass_number}</span>
                      </div>
                      <div className="text-[11px] text-slate-300">
                        Protones (Z): {protons} · Neutrones (N): {neutrons}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Semivida: {iso.half_life ?? 'No especificada'}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="border-t border-slate-800 pt-3">
                <div className="text-[11px] uppercase text-slate-400 mb-2">
                  ParticleCatalog ({particleList.length})
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {particleList.map((p) => (
                    <div
                      key={p.name}
                      className="p-2 rounded-lg bg-slate-900/50 border border-slate-800 text-[11px]"
                    >
                      <div className="font-bold text-cyan-300">{p.name}</div>
                      <div className="text-slate-400">
                        A={p.mass_number} · Q={p.charge > 0 ? `+${p.charge}` : p.charge}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'historial' && (
            <div className="space-y-2.5 max-h-[340px] overflow-y-auto text-xs font-mono tabular-nums">
              {[...nuclear.history].reverse().map((ev, idx) => (
                <div
                  key={`${ev.reaction_id}-${idx}`}
                  className="p-3 rounded-xl bg-slate-900/70 border border-slate-800 flex items-center justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <div className="text-slate-100 font-semibold">
                      {ev.reaction_id} · {ev.process}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      A: {ev.balance?.initial.mass_number} → {ev.balance?.final.mass_number} · Z/Q:{' '}
                      {ev.balance?.initial.charge} → {ev.balance?.final.charge}
                    </div>
                  </div>
                  <span
                    className={`font-bold ${
                      ev.status === 'BALANCED' ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {ev.status === 'BALANCED' ? '✓ BALANCED' : '✖ UNBALANCED'}
                  </span>
                </div>
              ))}
              {nuclearEvents.length > 0 && (
                <div className="pt-2 border-t border-slate-800 text-[11px] text-cyan-300">
                  Eventos publicados en motorCentralPhotonic (canal NUCLEAR_PHYSICS):{' '}
                  {nuclearEvents.length}
                </div>
              )}
            </div>
          )}

          {activeTab === 'estado' && (
            <div className="space-y-3">
              {stateExport && (
                <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-[11px] font-mono text-emerald-300 break-all">
                  SHA-256: {stateExport.sha256}
                </div>
              )}
              <pre className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-[11px] font-mono text-amber-300 max-h-[300px] overflow-y-auto leading-relaxed whitespace-pre-wrap">
                {JSON.stringify(stateExport ?? {}, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
