import React, { useEffect, useMemo, useState } from 'react';
import {
  Molecule,
  ChemAtom,
  ChemBond,
  ReactionEvaluationResult,
  globalPhotonicChemistry,
} from '../engine/molecularChemistryEngine';
import { motorCentralPhotonic } from '../engine/photonicEngine';
import { generateMotorQuimicaMolecularScript } from '../engine/pythonScriptGenerator';
import {
  FlaskConical,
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
  ShieldCheck,
  History,
  Database,
  Scale,
} from 'lucide-react';

interface MolecularChemistryVisualizerProps {
  onOpenPythonModal?: () => void;
}

export const MolecularChemistryVisualizer: React.FC<MolecularChemistryVisualizerProps> = ({
  onOpenPythonModal,
}) => {
  const iface = globalPhotonicChemistry;
  const engine = iface.chemistry;

  const [tick, setTick] = useState<number>(0);
  const [selectedRxnId, setSelectedRxnId] = useState<string>(
    () => engine.registry.list_reactions()[0] ?? 'RXN_COMBUSTION_METANO'
  );
  const [latestEval, setLatestEval] = useState<ReactionEvaluationResult | null>(() => {
    const first = engine.registry.list_reactions()[0];
    return first ? engine.evaluate_reaction(first) : null;
  });
  const [statusFeedback, setStatusFeedback] = useState<{ ok: boolean; text: string } | null>(
    null
  );
  const [activeTab, setActiveTab] = useState<
    'balance' | 'moleculas' | 'historial' | 'estado'
  >('balance');
  const [stateExport, setStateExport] = useState<{
    state: unknown;
    sha256: string;
  } | null>(null);

  // Builders
  const [builderMode, setBuilderMode] = useState<'none' | 'molecule' | 'reaction'>('none');

  // New Molecule draft
  const [molName, setMolName] = useState<string>('Amoniaco_NH3');
  const [molAtoms, setMolAtoms] = useState<ChemAtom[]>([
    { element: 'N', charge: 0, isotope: 14 },
    { element: 'H', charge: 0, isotope: 1 },
    { element: 'H', charge: 0, isotope: 1 },
    { element: 'H', charge: 0, isotope: 1 },
  ]);
  const [molBonds, setMolBonds] = useState<ChemBond[]>([
    { atom_a: 0, atom_b: 1, order: 1 },
    { atom_a: 0, atom_b: 2, order: 1 },
    { atom_a: 0, atom_b: 3, order: 1 },
  ]);
  const [draftEl, setDraftEl] = useState<string>('H');
  const [draftCharge, setDraftCharge] = useState<number>(0);
  const [draftIsotope, setDraftIsotope] = useState<string>('1');
  const [draftBondA, setDraftBondA] = useState<number>(0);
  const [draftBondB, setDraftBondB] = useState<number>(1);
  const [draftBondOrder, setDraftBondOrder] = useState<1 | 2 | 3>(1);

  // New Reaction draft
  const [rxnId, setRxnId] = useState<string>('RXN_CUSTOM_01');
  const [rxnReactants, setRxnReactants] = useState<string[]>(['Hidrogeno_H2', 'Oxigeno_O2']);
  const [rxnProducts, setRxnProducts] = useState<string[]>(['Agua_H2O']);
  const [rxnTempK, setRxnTempK] = useState<string>('298');
  const [rxnCatalyst, setRxnCatalyst] = useState<string>('Fotónico 528 nm');
  const [rxnDesc, setRxnDesc] = useState<string>('Reacción personalizada para verificación de masa y carga');
  const [pickReactant, setPickReactant] = useState<string>('Hidrogeno_H2');
  const [pickProduct, setPickProduct] = useState<string>('Agua_H2O');

  const [copiedPy, setCopiedPy] = useState<boolean>(false);
  const [exportedJson, setExportedJson] = useState<boolean>(false);

  const moleculeNames = useMemo(() => {
    void tick;
    return Array.from(engine.molecules.keys());
  }, [engine, tick]);

  const reactionIds = useMemo(() => {
    void tick;
    return engine.registry.list_reactions();
  }, [engine, tick]);

  const selectedRxn = useMemo(() => {
    void tick;
    return engine.registry.get(selectedRxnId) ?? null;
  }, [engine, selectedRxnId, tick]);

  const chemistryEvents = useMemo(() => {
    void tick;
    return motorCentralPhotonic
      .listar_eventos()
      .filter((e) => e.channel === 'CHEMISTRY');
  }, [tick]);

  useEffect(() => {
    return engine.subscribe(() => {
      setTick((v) => v + 1);
    });
  }, [engine]);

  useEffect(() => {
    let active = true;
    engine.export_state().then((res) => {
      if (active) setStateExport(res);
    });
    return () => {
      active = false;
    };
  }, [engine, tick]);

  const handleEvaluate = (id: string = selectedRxnId) => {
    const res = engine.evaluate_reaction(id);
    setLatestEval(res);
    setTick((v) => v + 1);
    if (res.status === 'BALANCED') {
      setStatusFeedback({
        ok: true,
        text: `${id}: BALANCED · Masa y carga conservadas.`,
      });
    } else if (res.status === 'UNBALANCED') {
      setStatusFeedback({
        ok: false,
        text: `${id}: UNBALANCED · Revisa estequiometría o balance de cargas.`,
      });
    } else {
      setStatusFeedback({
        ok: false,
        text: res.reason ?? 'Reacción no encontrada.',
      });
    }
  };

  const handlePublishEvent = () => {
    const payload = latestEval ?? engine.evaluate_reaction(selectedRxnId);
    const pub = iface.publish_event(payload);
    setTick((v) => v + 1);
    if (pub.published) {
      setStatusFeedback({
        ok: true,
        text: `Evento publicado en motor central (canal CHEMISTRY): ${payload.reaction_id ?? 'estado'}.`,
      });
    } else {
      setStatusFeedback({
        ok: false,
        text: pub.reason ?? 'No se pudo publicar el evento.',
      });
    }
  };

  const handleRegisterMolecule = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const m = new Molecule(molName.trim() || 'Molecula_Custom', molAtoms, molBonds);
      const res = engine.register_molecule(m);
      setBuilderMode('none');
      setTick((v) => v + 1);
      setStatusFeedback({
        ok: true,
        text: `Molécula registrada: ${res.name} (${res.formula}) · ${res.message}`,
      });
    } catch (err) {
      setStatusFeedback({
        ok: false,
        text: err instanceof Error ? err.message : 'Error registrando molécula.',
      });
    }
  };

  const handleRegisterReaction = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const id = rxnId.trim();
      if (!id) throw new Error('reaction_id requerido');
      engine.register_reaction({
        reaction_id: id,
        reactants: rxnReactants,
        products: rxnProducts,
        conditions: {
          temperatura_K: Number(rxnTempK) || 298,
          catalizador: rxnCatalyst || 'Ninguno',
        },
        description: rxnDesc,
      });
      setSelectedRxnId(id);
      setBuilderMode('none');
      const res = engine.evaluate_reaction(id);
      setLatestEval(res);
      setTick((v) => v + 1);
      setStatusFeedback({
        ok: true,
        text: `Reacción ${id} registrada y evaluada (${res.status}).`,
      });
    } catch (err) {
      setStatusFeedback({
        ok: false,
        text: err instanceof Error ? err.message : 'Error registrando reacción.',
      });
    }
  };

  const handleCopyPython = async () => {
    await navigator.clipboard.writeText(generateMotorQuimicaMolecularScript());
    setCopiedPy(true);
    setTimeout(() => setCopiedPy(false), 2000);
  };

  const handleDownloadPython = () => {
    const code = generateMotorQuimicaMolecularScript();
    const blob = new Blob([code], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'motor_quimica_molecular.py';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportJson = async () => {
    const exported = await engine.export_state();
    const blob = new Blob([JSON.stringify(exported, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `motor_quimica_molecular_${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setExportedJson(true);
    setTimeout(() => setExportedJson(false), 2500);
  };

  // All elements present across reactants and products in latest evaluation
  const comparisonElements = useMemo(() => {
    if (!latestEval?.balance) return [];
    const set = new Set<string>([
      ...Object.keys(latestEval.balance.reactants),
      ...Object.keys(latestEval.balance.products),
    ]);
    const preferred = ['C', 'H', 'N', 'O', 'P', 'S'];
    return Array.from(set).sort((a, b) => {
      const ia = preferred.indexOf(a);
      const ib = preferred.indexOf(b);
      const pa = ia >= 0 ? ia : 99;
      const pb = ib >= 0 ? ib : 99;
      return pa !== pb ? pa - pb : a.localeCompare(b);
    });
  }, [latestEval]);

  const formatSpeciesList = (names: string[]) => {
    const counts = new Map<string, number>();
    names.forEach((n) => counts.set(n, (counts.get(n) ?? 0) + 1));
    return Array.from(counts.entries())
      .map(([n, c]) => {
        const rep = engine.molecular_report(n);
        const formula = rep?.formula ?? n;
        return c > 1 ? `${c} ${formula}` : formula;
      })
      .join(' + ');
  };

  return (
    <section
      id="molecular-chemistry-visualizer-container"
      className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-slate-100 space-y-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-emerald-400 shrink-0">
            <FlaskConical className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg md:text-xl font-bold tracking-tight text-slate-100">
              Motor Central de Química Molecular — PhotonicChemistryInterface
            </h2>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mt-1 font-mono tabular-nums">
              <span>Validación estructural de grafos</span>
              <span aria-hidden="true">·</span>
              <span>Balance estequiométrico y carga</span>
              <span aria-hidden="true">·</span>
              <span>Estado SHA-256 verificable</span>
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
            {copiedPy ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-emerald-400" />}
            <span>{copiedPy ? 'Copiado' : 'Copiar Python'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPython}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-mono bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>motor_quimica_molecular.py</span>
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
            Moléculas Registradas
          </span>
          <span className="text-2xl font-bold text-slate-100 block mt-1">
            {moleculeNames.length}
            <span className="text-xs font-normal text-slate-400 ml-1.5">especies</span>
          </span>
          <span className="text-[11px] text-slate-400 block mt-1">
            MolecularValidator activo
          </span>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
          <span className="text-[11px] text-slate-400 block uppercase tracking-wider">
            Reacciones en Registro
          </span>
          <span className="text-2xl font-bold text-cyan-300 block mt-1">
            {reactionIds.length}
            <span className="text-xs font-normal text-slate-400 ml-1.5">rutas</span>
          </span>
          <span className="text-[11px] text-slate-400 block mt-1">
            ReactionRegistry
          </span>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
          <span className="text-[11px] text-slate-400 block uppercase tracking-wider">
            Estado Estequiométrico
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
            {latestEval?.reaction_id ?? '—'}
          </span>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
          <span className="text-[11px] text-slate-400 block uppercase tracking-wider">
            Canal CHEMISTRY (Motor Central)
          </span>
          <span className="text-sm font-bold text-emerald-400 flex items-center gap-1.5 mt-1.5">
            <PlugZap className="w-4 h-4 shrink-0" />
            <span>
              {iface.central_engine ? `● ${chemistryEvents.length} eventos` : '○ Sin enlace'}
            </span>
          </span>
          <span className="text-[11px] text-slate-400 block mt-1 truncate">
            SHA-256: {stateExport ? `${stateExport.sha256.slice(0, 12)}…` : 'calculando'}
          </span>
        </div>
      </div>

      {/* Builder Toolbar */}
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
                  ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/40 font-semibold'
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
            onClick={() => setBuilderMode((m) => (m === 'molecule' ? 'none' : 'molecule'))}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-950 hover:bg-slate-800 text-cyan-300 border border-slate-700 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Nueva Molécula</span>
          </button>
          <button
            type="button"
            onClick={() => setBuilderMode((m) => (m === 'reaction' ? 'none' : 'reaction'))}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-950 hover:bg-slate-800 text-emerald-300 border border-slate-700 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Nueva Reacción</span>
          </button>
        </div>
      </div>

      {/* Optional Molecule Builder */}
      {builderMode === 'molecule' && (
        <form
          onSubmit={handleRegisterMolecule}
          className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-4 text-xs font-mono"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <span className="text-sm font-bold text-slate-100">
              register_molecule(Molecule) · Validación Estructural
            </span>
            <input
              type="text"
              value={molName}
              onChange={(e) => setMolName(e.target.value)}
              placeholder="Nombre de molécula"
              className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-100"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="text-slate-400 uppercase text-[11px]">
                Átomos por Índice ({molAtoms.length})
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={draftEl}
                  onChange={(e) => setDraftEl(e.target.value)}
                  placeholder="Elemento"
                  className="w-20 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-slate-100"
                />
                <input
                  type="number"
                  value={draftCharge}
                  onChange={(e) => setDraftCharge(Number(e.target.value))}
                  placeholder="Carga"
                  className="w-20 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-slate-100"
                />
                <input
                  type="text"
                  value={draftIsotope}
                  onChange={(e) => setDraftIsotope(e.target.value)}
                  placeholder="Isótopo"
                  className="w-20 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-slate-100"
                />
                <button
                  type="button"
                  onClick={() => {
                    const el = draftEl.trim();
                    if (!el) return;
                    const iso = draftIsotope.trim() ? Number(draftIsotope) : null;
                    setMolAtoms((prev) => [
                      ...prev,
                      {
                        element: el,
                        charge: draftCharge || 0,
                        isotope: iso !== null && !Number.isNaN(iso) ? iso : null,
                      },
                    ]);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 cursor-pointer whitespace-nowrap shrink-0"
                >
                  Añadir Átomo
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {molAtoms.map((a, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setMolAtoms((prev) => prev.filter((_, i) => i !== idx));
                      setMolBonds((prev) =>
                        prev.filter((b) => b.atom_a !== idx && b.atom_b !== idx)
                      );
                    }}
                    className="px-2 py-1 rounded bg-slate-900 border border-slate-700 text-slate-200 hover:border-rose-500/60 cursor-pointer"
                  >
                    [{idx}] {a.element}
                    {a.charge !== 0 ? `(${a.charge > 0 ? `+${a.charge}` : a.charge})` : ''}
                    {a.isotope ? ` · ${a.isotope}` : ''} ×
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-slate-400 uppercase text-[11px]">
                Enlaces por Índice ({molBonds.length})
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="number"
                  value={draftBondA}
                  onChange={(e) => setDraftBondA(Number(e.target.value))}
                  className="w-16 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-slate-100"
                  title="Índice atom_a"
                />
                <input
                  type="number"
                  value={draftBondB}
                  onChange={(e) => setDraftBondB(Number(e.target.value))}
                  className="w-16 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-slate-100"
                  title="Índice atom_b"
                />
                <select
                  value={draftBondOrder}
                  onChange={(e) => setDraftBondOrder(Number(e.target.value) as 1 | 2 | 3)}
                  className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-slate-100"
                >
                  <option value={1}>Orden 1</option>
                  <option value={2}>Orden 2</option>
                  <option value={3}>Orden 3</option>
                </select>
                <button
                  type="button"
                  onClick={() =>
                    setMolBonds((prev) => [
                      ...prev,
                      { atom_a: draftBondA, atom_b: draftBondB, order: draftBondOrder },
                    ])
                  }
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 cursor-pointer whitespace-nowrap shrink-0"
                >
                  Añadir Enlace
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {molBonds.map((b, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setMolBonds((prev) => prev.filter((_, i) => i !== idx))}
                    className="px-2 py-1 rounded bg-slate-900 border border-slate-700 text-slate-200 hover:border-rose-500/60 cursor-pointer"
                  >
                    [{b.atom_a}]—({b.order})—[{b.atom_b}] ×
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2 border-t border-slate-800">
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs cursor-pointer whitespace-nowrap shrink-0"
            >
              Validar y Registrar Molécula
            </button>
          </div>
        </form>
      )}

      {/* Optional Reaction Builder */}
      {builderMode === 'reaction' && (
        <form
          onSubmit={handleRegisterReaction}
          className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-4 text-xs font-mono"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 border-b border-slate-800 pb-3">
            <input
              type="text"
              value={rxnId}
              onChange={(e) => setRxnId(e.target.value)}
              placeholder="ID reacción (ej. RXN_02)"
              className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-100"
            />
            <input
              type="text"
              value={rxnTempK}
              onChange={(e) => setRxnTempK(e.target.value)}
              placeholder="Temp (K)"
              className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-100"
            />
            <input
              type="text"
              value={rxnCatalyst}
              onChange={(e) => setRxnCatalyst(e.target.value)}
              placeholder="Catalizador / Condición"
              className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-100"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="text-slate-400 uppercase text-[11px]">Reactivos</div>
              <div className="flex items-center gap-2">
                <select
                  value={pickReactant}
                  onChange={(e) => setPickReactant(e.target.value)}
                  className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-slate-100"
                >
                  {moleculeNames.map((n) => (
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
              <div className="text-slate-400 uppercase text-[11px]">Productos</div>
              <div className="flex items-center gap-2">
                <select
                  value={pickProduct}
                  onChange={(e) => setPickProduct(e.target.value)}
                  className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-slate-100"
                >
                  {moleculeNames.map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setRxnProducts((prev) => [...prev, pickProduct])}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-slate-700 cursor-pointer whitespace-nowrap shrink-0"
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
            placeholder="Descripción de la reacción"
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-100"
          />

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs cursor-pointer whitespace-nowrap shrink-0"
            >
              Registrar y Evaluar Reacción
            </button>
          </div>
        </form>
      )}

      {/* Asymmetric Split Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Control Column */}
        <div className="lg:col-span-5 bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-4 text-xs font-mono tabular-nums">
          <div className="text-emerald-300 font-bold flex items-center gap-1.5 border-b border-slate-800 pb-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Reacción Activa · {selectedRxnId}</span>
          </div>

          {selectedRxn && (
            <div className="space-y-3">
              <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-1.5">
                <div className="text-[11px] text-slate-400 uppercase">Ecuación Química</div>
                <div className="text-sm font-bold text-slate-100 leading-relaxed">
                  {formatSpeciesList(selectedRxn.reactants)}{' '}
                  <span className="text-cyan-400">→</span>{' '}
                  {formatSpeciesList(selectedRxn.products)}
                </div>
                {selectedRxn.description && (
                  <p className="text-[11px] text-slate-400">{selectedRxn.description}</p>
                )}
              </div>

              <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-1">
                <div className="text-[11px] text-slate-400 uppercase">Condiciones</div>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  {Object.entries(selectedRxn.conditions).map(([k, v]) => (
                    <div key={k} className="text-[11px]">
                      <span className="text-slate-400">{k}: </span>
                      <span className="text-slate-200 font-semibold">{String(v)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {statusFeedback && (
            <div
              className={`p-3 rounded-lg border text-[11px] leading-relaxed ${
                statusFeedback.ok
                  ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
                  : 'bg-rose-950/50 border-rose-500/40 text-rose-200'
              }`}
            >
              {statusFeedback.ok ? '✓ ' : '✖ '}
              {statusFeedback.text}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-2 pt-1">
            <button
              type="button"
              onClick={() => handleEvaluate(selectedRxnId)}
              className="flex-1 py-2.5 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Evaluar Balance</span>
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
                  ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/50 font-semibold'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <Scale className="w-3.5 h-3.5" />
              <span>Balance Atómico y Carga</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('moleculas')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'moleculas'
                  ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/50 font-semibold'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <FlaskConical className="w-3.5 h-3.5" />
              <span>Moléculas ({moleculeNames.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('historial')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'historial'
                  ? 'bg-amber-500/20 text-amber-200 border border-amber-500/50 font-semibold'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>Historial ({engine.history.length})</span>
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
            <div className="space-y-4 text-xs font-mono tabular-nums">
              <div className="border border-slate-800 rounded-xl overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-slate-900 text-[11px] uppercase text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="px-4 py-2.5">Magnitud / Elemento</th>
                      <th className="px-4 py-2.5 text-right">Reactivos</th>
                      <th className="px-4 py-2.5 text-right">Productos</th>
                      <th className="px-4 py-2.5 text-right">Delta (Δ)</th>
                      <th className="px-4 py-2.5 text-right">Conservación</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparisonElements.map((el) => {
                      const before = latestEval.balance!.reactants[el] ?? 0;
                      const after = latestEval.balance!.products[el] ?? 0;
                      const delta = after - before;
                      const eq = delta === 0;
                      return (
                        <tr key={el} className="border-b border-slate-800/70">
                          <td className="px-4 py-2.5 font-bold text-slate-100">{el}</td>
                          <td className="px-4 py-2.5 text-right text-cyan-300">{before}</td>
                          <td className="px-4 py-2.5 text-right text-emerald-300">{after}</td>
                          <td
                            className={`px-4 py-2.5 text-right ${
                              eq ? 'text-slate-400' : 'text-rose-400 font-bold'
                            }`}
                          >
                            {delta > 0 ? `+${delta}` : delta}
                          </td>
                          <td
                            className={`px-4 py-2.5 text-right font-semibold ${
                              eq ? 'text-emerald-400' : 'text-rose-400'
                            }`}
                          >
                            {eq ? '✓ Conservado' : '✖ Desbalanceado'}
                          </td>
                        </tr>
                      );
                    })}
                    <tr className="bg-slate-900/60">
                      <td className="px-4 py-2.5 font-bold text-amber-300">Carga Eléctrica Total</td>
                      <td className="px-4 py-2.5 text-right text-cyan-300">
                        {latestEval.balance.charge_before > 0
                          ? `+${latestEval.balance.charge_before}`
                          : latestEval.balance.charge_before}
                      </td>
                      <td className="px-4 py-2.5 text-right text-emerald-300">
                        {latestEval.balance.charge_after > 0
                          ? `+${latestEval.balance.charge_after}`
                          : latestEval.balance.charge_after}
                      </td>
                      <td className="px-4 py-2.5 text-right text-slate-300">
                        {latestEval.balance.charge_after - latestEval.balance.charge_before}
                      </td>
                      <td
                        className={`px-4 py-2.5 text-right font-semibold ${
                          latestEval.balance.charge_conserved
                            ? 'text-emerald-400'
                            : 'text-rose-400'
                        }`}
                      >
                        {latestEval.balance.charge_conserved ? '✓ Conservada' : '✖ Desbalanceada'}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'moleculas' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[340px] overflow-y-auto text-xs font-mono tabular-nums">
              {moleculeNames.map((name) => {
                const rep = engine.molecular_report(name);
                if (!rep) return null;
                return (
                  <div
                    key={name}
                    className="p-3 rounded-xl bg-slate-900/70 border border-slate-800 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-100">{rep.name}</span>
                      <span className="text-cyan-300 font-bold">{rep.formula}</span>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {rep.atoms} átomos · {rep.bonds} enlaces · carga {rep.charge}
                    </div>
                    <div className="text-[11px] text-slate-300">
                      Composición: {JSON.stringify(rep.composition)}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'historial' && (
            <div className="space-y-2.5 max-h-[340px] overflow-y-auto text-xs font-mono tabular-nums">
              {[...engine.history].reverse().map((ev, idx) => (
                <div
                  key={`${ev.reaction_id}-${idx}`}
                  className="p-3 rounded-xl bg-slate-900/70 border border-slate-800 flex items-center justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <div className="text-slate-100 font-semibold">{ev.reaction_id}</div>
                    <div className="text-[11px] text-slate-400">
                      Átomos: {ev.balance?.atoms_conserved ? '✓' : '✖'} · Carga:{' '}
                      {ev.balance?.charge_conserved ? '✓' : '✖'}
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
              {chemistryEvents.length > 0 && (
                <div className="pt-2 border-t border-slate-800 text-[11px] text-cyan-300">
                  Eventos recibidos por motorCentralPhotonic (canal CHEMISTRY):{' '}
                  {chemistryEvents.length}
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
              <pre className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-[11px] font-mono text-cyan-300 max-h-[300px] overflow-y-auto leading-relaxed whitespace-pre-wrap">
                {JSON.stringify(stateExport ?? {}, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
