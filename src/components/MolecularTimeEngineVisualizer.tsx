import React, { useMemo, useState } from 'react';
import {
  VALENCE_LIMITS,
  ELEMENT_METADATA,
  MolecularGraph,
  MoleculeDescription,
  globalPhotonicMolecularInterface,
} from '../engine/molecularTimeEngine';
import { motorCentralPhotonic } from '../engine/photonicEngine';
import { generateMolecularTimeEngineScript } from '../engine/pythonScriptGenerator';
import {
  Atom as AtomIcon,
  RotateCcw,
  Play,
  Plus,
  Trash2,
  Download,
  Copy,
  Check,
  FileJson,
  Eye,
  PlugZap,
  CheckCircle2,
  XCircle,
  Layers,
  History,
  Table2,
  GitBranch,
} from 'lucide-react';

interface MolecularTimeEngineVisualizerProps {
  onOpenPythonModal?: () => void;
}

interface PositionedAtom {
  id: string;
  element: string;
  charge: number;
  valence: number;
  limit: number;
  x: number;
  y: number;
}

/**
 * Computes deterministic 2D coordinates for a molecular graph using
 * a lightweight spring-repulsion relaxation so atoms & multiple bonds
 * stay crisp, legible, and non-overlapping without external layout deps.
 */
function computeMolecularLayout(desc: MoleculeDescription | null): PositionedAtom[] {
  if (!desc || desc.atoms.length === 0) return [];

  const W = 640;
  const H = 360;
  const cx = W / 2;
  const cy = H / 2;
  const n = desc.atoms.length;

  // Deterministic initial placement: heavy atoms near center, hydrogens radially outward
  const pos = desc.atoms.map((atom, idx) => {
    const angle = (2 * Math.PI * idx) / Math.max(1, n) - Math.PI / 2;
    const radius = atom.element === 'H' ? 118 : n <= 2 ? 78 : 72;
    return {
      ...atom,
      x: cx + radius * Math.cos(angle),
      y: cy + radius * Math.sin(angle),
    };
  });

  const indexMap = new Map<string, number>();
  pos.forEach((a, i) => indexMap.set(a.id, i));

  // Force-directed relaxation (90 deterministic steps)
  const kRepel = 3800;
  const idealBondLen = 88;
  for (let iter = 0; iter < 90; iter++) {
    const fx = new Array<number>(n).fill(0);
    const fy = new Array<number>(n).fill(0);

    // Pairwise repulsion
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const dx = pos[i].x - pos[j].x;
        const dy = pos[i].y - pos[j].y;
        const distSq = dx * dx + dy * dy + 16;
        const dist = Math.sqrt(distSq);
        const force = kRepel / distSq;
        const ux = dx / dist;
        const uy = dy / dist;
        fx[i] += ux * force;
        fy[i] += uy * force;
        fx[j] -= ux * force;
        fy[j] -= uy * force;
      }
    }

    // Bond springs
    for (const bond of desc.bonds) {
      const ia = indexMap.get(bond.a);
      const ib = indexMap.get(bond.b);
      if (ia === undefined || ib === undefined) continue;
      const dx = pos[ib].x - pos[ia].x;
      const dy = pos[ib].y - pos[ia].y;
      const dist = Math.sqrt(dx * dx + dy * dy) || 1;
      const target = idealBondLen - (bond.order - 1) * 10;
      const spring = (dist - target) * 0.085;
      const ux = dx / dist;
      const uy = dy / dist;
      fx[ia] += ux * spring;
      fy[ia] += uy * spring;
      fx[ib] -= ux * spring;
      fy[ib] -= uy * spring;
    }

    // Gentle centering gravity
    for (let i = 0; i < n; i++) {
      fx[i] += (cx - pos[i].x) * 0.02;
      fy[i] += (cy - pos[i].y) * 0.02;
    }

    // Apply clamped step
    const damping = 0.65;
    for (let i = 0; i < n; i++) {
      pos[i].x = Math.max(46, Math.min(W - 46, pos[i].x + fx[i] * damping));
      pos[i].y = Math.max(46, Math.min(H - 46, pos[i].y + fy[i] * damping));
    }
  }

  return pos;
}

export const MolecularTimeEngineVisualizer: React.FC<MolecularTimeEngineVisualizerProps> = ({
  onOpenPythonModal,
}) => {
  const iface = globalPhotonicMolecularInterface;
  const engine = iface.engine;

  const [tick, setTick] = useState<number>(0);
  const [selectedName, setSelectedName] = useState<string>(
    () => engine.list_molecules()[0] ?? 'Etano_C2H6'
  );
  const [removeQueue, setRemoveQueue] = useState<Array<[string, string]>>([]);
  const [addQueue, setAddQueue] = useState<Array<[string, string, 1 | 2 | 3]>>([]);
  const [newBondA, setNewBondA] = useState<string>('');
  const [newBondB, setNewBondB] = useState<string>('');
  const [newBondOrder, setNewBondOrder] = useState<1 | 2 | 3>(1);
  const [canvasPickA, setCanvasPickA] = useState<string | null>(null);
  const [hoveredAtom, setHoveredAtom] = useState<PositionedAtom | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [activeTab, setActiveTab] = useState<'grafo' | 'tabla' | 'historial' | 'json'>('grafo');

  // Custom molecule builder state
  const [showBuilder, setShowBuilder] = useState<boolean>(false);
  const [customMolName, setCustomMolName] = useState<string>('Agua_H2O');
  const [customAtoms, setCustomAtoms] = useState<
    Array<{ id: string; element: string; charge: number }>
  >([
    { id: 'O1', element: 'O', charge: 0 },
    { id: 'H1', element: 'H', charge: 0 },
    { id: 'H2', element: 'H', charge: 0 },
  ]);
  const [customBonds, setCustomBonds] = useState<Array<[string, string, 1 | 2 | 3]>>([
    ['O1', 'H1', 1],
    ['O1', 'H2', 1],
  ]);
  const [draftAtomId, setDraftAtomId] = useState<string>('H3');
  const [draftAtomEl, setDraftAtomEl] = useState<string>('H');
  const [draftBondA, setDraftBondA] = useState<string>('O1');
  const [draftBondB, setDraftBondB] = useState<string>('H1');
  const [draftBondOrder, setDraftBondOrder] = useState<1 | 2 | 3>(1);

  const [copiedPy, setCopiedPy] = useState<boolean>(false);
  const [exportedJson, setExportedJson] = useState<boolean>(false);

  const moleculeNames = useMemo(() => {
    void tick;
    return engine.list_molecules();
  }, [engine, tick]);

  const activeDesc = useMemo(() => {
    void tick;
    return engine.inspect(selectedName);
  }, [engine, selectedName, tick]);

  const historyEntries = useMemo(() => {
    void tick;
    return engine.get_history_entries(selectedName);
  }, [engine, selectedName, tick]);

  const layoutAtoms = useMemo(() => computeMolecularLayout(activeDesc), [activeDesc]);
  const atomPosMap = useMemo(() => {
    const map = new Map<string, PositionedAtom>();
    layoutAtoms.forEach((a) => map.set(a.id, a));
    return map;
  }, [layoutAtoms]);

  const handleSelectMolecule = (name: string) => {
    setSelectedName(name);
    setRemoveQueue([]);
    setAddQueue([]);
    setCanvasPickA(null);
    setFeedback(null);
    const desc = engine.inspect(name);
    if (desc && desc.atoms.length >= 2) {
      setNewBondA(desc.atoms[0].id);
      setNewBondB(desc.atoms[1].id);
    }
  };

  const toggleRemoveBond = (a: string, b: string) => {
    const exists = removeQueue.some(
      ([x, y]) => (x === a && y === b) || (x === b && y === a)
    );
    if (exists) {
      setRemoveQueue((prev) =>
        prev.filter(([x, y]) => !((x === a && y === b) || (x === b && y === a)))
      );
    } else {
      setRemoveQueue((prev) => [...prev, [a, b]]);
    }
  };

  const handleQueueAddBond = () => {
    if (!newBondA || !newBondB) return;
    setAddQueue((prev) => [...prev, [newBondA, newBondB, newBondOrder]]);
  };

  const handleExecuteTransform = () => {
    if (removeQueue.length === 0 && addQueue.length === 0) {
      setFeedback({
        ok: false,
        text: 'Selecciona al menos un enlace a eliminar o añadir antes de transformar.',
      });
      return;
    }
    const res = engine.transform(selectedName, removeQueue, addQueue);
    if (res.success && res.result) {
      setFeedback({
        ok: true,
        text: `Transformación aplicada sobre ${selectedName} (${res.result.formula}, ${res.result.validation.bonds} enlaces). Estado previo guardado.`,
      });
      setRemoveQueue([]);
      setAddQueue([]);
      setCanvasPickA(null);
      setTick((v) => v + 1);
    } else {
      setFeedback({
        ok: false,
        text: `Reversión atómica segura — ${res.error ?? 'Error de validación'}`,
      });
    }
  };

  const handleQuickTransform = (
    label: string,
    rem: Array<[string, string]>,
    add: Array<[string, string, 1 | 2 | 3]>
  ) => {
    const res = engine.transform(selectedName, rem, add, label);
    if (res.success && res.result) {
      setFeedback({
        ok: true,
        text: `${label}: éxito (${res.result.formula}, ${res.result.validation.bonds} enlaces).`,
      });
      setTick((v) => v + 1);
    } else {
      setFeedback({
        ok: false,
        text: `${label} bloqueada por validación: ${res.error ?? 'Error'}`,
      });
    }
  };

  const handleReverseLast = () => {
    try {
      const res = engine.reverse_last(selectedName);
      if (res.success && res.restored_state) {
        setFeedback({
          ok: true,
          text: `reverse_last(): estado restaurado (${res.restored_state.formula}, ${res.restored_state.validation.bonds} enlaces).`,
        });
        setRemoveQueue([]);
        setAddQueue([]);
        setTick((v) => v + 1);
      } else {
        setFeedback({
          ok: false,
          text: res.message ?? 'No previous state',
        });
      }
    } catch (err) {
      setFeedback({
        ok: false,
        text: err instanceof Error ? err.message : 'Error en reverse_last()',
      });
    }
  };

  const handleCanvasAtomClick = (atomId: string) => {
    if (!canvasPickA) {
      setCanvasPickA(atomId);
      setNewBondA(atomId);
      return;
    }
    if (canvasPickA === atomId) {
      setCanvasPickA(null);
      return;
    }
    setNewBondA(canvasPickA);
    setNewBondB(atomId);
    setAddQueue((prev) => [...prev, [canvasPickA, atomId, newBondOrder]]);
    setCanvasPickA(null);
  };

  const handleRegisterCustomMolecule = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const g = new MolecularGraph(customMolName.trim() || 'custom_mol');
      for (const a of customAtoms) {
        g.add_atom(a.id, a.element, a.charge);
      }
      for (const [a, b, order] of customBonds) {
        g.add_bond(a, b, order);
      }
      engine.register(g);
      setSelectedName(g.name);
      setShowBuilder(false);
      setRemoveQueue([]);
      setAddQueue([]);
      setFeedback({
        ok: true,
        text: `MOLECULE REGISTERED: ${g.name} (${g.molecular_formula()})`,
      });
      setTick((v) => v + 1);
    } catch (err) {
      setFeedback({
        ok: false,
        text: `Registro rechazado: ${err instanceof Error ? err.message : String(err)}`,
      });
    }
  };

  const handleCopyPython = async () => {
    await navigator.clipboard.writeText(generateMolecularTimeEngineScript());
    setCopiedPy(true);
    setTimeout(() => setCopiedPy(false), 2000);
  };

  const handleDownloadPython = () => {
    const code = generateMolecularTimeEngineScript();
    const blob = new Blob([code], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'molecular_time_engine.py';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportJson = () => {
    const blob = new Blob([iface.toJsonExport(selectedName)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `molecular_time_engine_${selectedName}_${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setExportedJson(true);
    setTimeout(() => setExportedJson(false), 2500);
  };

  // Context-aware quick preset actions for active molecule
  const quickActions = useMemo(() => {
    if (!activeDesc) return [];
    const actions: Array<{
      label: string;
      rem: Array<[string, string]>;
      add: Array<[string, string, 1 | 2 | 3]>;
    }> = [];

    if (activeDesc.bonds.length > 0) {
      const firstBond = activeDesc.bonds[0];
      if (firstBond.order < 3) {
        actions.push({
          label: `Subir orden ${firstBond.a}–${firstBond.b} (${firstBond.order} → ${firstBond.order + 1})`,
          rem: [[firstBond.a, firstBond.b]],
          add: [[firstBond.a, firstBond.b, (firstBond.order + 1) as 1 | 2 | 3]],
        });
      }
      if (firstBond.order > 1) {
        actions.push({
          label: `Reducir orden ${firstBond.a}–${firstBond.b} (${firstBond.order} → ${firstBond.order - 1})`,
          rem: [[firstBond.a, firstBond.b]],
          add: [[firstBond.a, firstBond.b, (firstBond.order - 1) as 1 | 2 | 3]],
        });
      }
      actions.push({
        label: `Romper enlace ${firstBond.a}–${firstBond.b}`,
        rem: [[firstBond.a, firstBond.b]],
        add: [],
      });
    }

    // Add a safe valence violation probe if possible
    const saturatedAtom = activeDesc.atoms.find((a) => a.valence >= a.limit);
    const otherAtom = activeDesc.atoms.find(
      (a) =>
        saturatedAtom &&
        a.id !== saturatedAtom.id &&
        !activeDesc.bonds.some(
          (b) =>
            (b.a === saturatedAtom.id && b.b === a.id) ||
            (b.b === saturatedAtom.id && b.a === a.id)
        )
    );
    if (saturatedAtom && otherAtom) {
      actions.push({
        label: `Probar violación valencia (${saturatedAtom.id}–${otherAtom.id})`,
        rem: [],
        add: [[saturatedAtom.id, otherAtom.id, 1]],
      });
    }
    return actions;
  }, [activeDesc]);

  return (
    <section
      id="molecular-time-engine-visualizer-container"
      className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-slate-100 space-y-6"
    >
      {/* Header: Clean editorial layout, zero pill enclosures */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-cyan-400 shrink-0">
            <AtomIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg md:text-xl font-bold tracking-tight text-slate-100">
              Motor Molecular Temporal — MolecularTimeEngine
            </h2>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mt-1 font-mono tabular-nums">
              <span>PhotonicMolecularInterface 1.0</span>
              <span aria-hidden="true">·</span>
              <span>{moleculeNames.length} moléculas registradas</span>
              <span aria-hidden="true">·</span>
              <span>Conservación atómica y reversión temporal</span>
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
            <span>{exportedJson ? 'JSON Exportado' : 'Exportar JSON'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyPython}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-mono bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {copiedPy ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-cyan-400" />}
            <span>{copiedPy ? 'Copiado' : 'Copiar Python'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPython}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-mono bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>molecular_time_engine.py</span>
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

      {/* Telemetry Strip: Tabular Numerals & Non-Hue-Only State Signaling */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono tabular-nums">
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
          <span className="text-[11px] text-slate-400 block uppercase tracking-wider">
            Fórmula Molecular
          </span>
          <span className="text-2xl font-bold text-cyan-300 block mt-1">
            {activeDesc?.formula || '—'}
          </span>
          <span className="text-[11px] text-slate-400 block mt-1 truncate">
            {activeDesc?.name ?? 'Sin selección'}
          </span>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
          <span className="text-[11px] text-slate-400 block uppercase tracking-wider">
            Validación de Valencia
          </span>
          <span
            className={`text-lg font-bold flex items-center gap-1.5 mt-1.5 ${
              activeDesc?.validation.valid ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {activeDesc?.validation.valid ? (
              <>
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>✓ Válida</span>
              </>
            ) : (
              <>
                <XCircle className="w-4 h-4 shrink-0" />
                <span>✖ Excedida</span>
              </>
            )}
          </span>
          <span className="text-[11px] text-slate-400 block mt-1">
            {activeDesc?.atoms.length ?? 0} átomos · {activeDesc?.bonds.length ?? 0} enlaces
          </span>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
          <span className="text-[11px] text-slate-400 block uppercase tracking-wider">
            Pila Temporal Reversible
          </span>
          <span className="text-2xl font-bold text-amber-300 block mt-1">
            {historyEntries.length}
            <span className="text-xs font-normal text-slate-400 ml-1.5">estados</span>
          </span>
          <span className="text-[11px] text-slate-400 block mt-1">
            reverse_last() LIFO
          </span>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
          <span className="text-[11px] text-slate-400 block uppercase tracking-wider">
            Enlace Motor Central
          </span>
          <span className="text-sm font-bold text-emerald-400 flex items-center gap-1.5 mt-1.5">
            <PlugZap className="w-4 h-4 shrink-0" />
            <span>{iface.conectado ? '● Conectado' : '○ Desconectado'}</span>
          </span>
          <span className="text-[11px] text-slate-400 block mt-1 truncate">
            {motorCentralPhotonic.nombre}
          </span>
        </div>
      </div>

      {/* Molecule Selector & Builder Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-950 border border-slate-800 rounded-lg">
          {moleculeNames.map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => handleSelectMolecule(name)}
              className={`px-3 py-1.5 text-xs font-mono rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                selectedName === name
                  ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/40 font-semibold'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              {name}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowBuilder((v) => !v)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-mono bg-slate-950 hover:bg-slate-800 text-cyan-300 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{showBuilder ? 'Cerrar Constructor' : 'Nueva Molécula'}</span>
        </button>
      </div>

      {/* Custom Molecule Registration Drawer */}
      {showBuilder && (
        <form
          onSubmit={handleRegisterCustomMolecule}
          className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-4 text-xs font-mono"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <span className="text-sm font-bold text-slate-100">
              Constructor MolecularGraph · register(molecule)
            </span>
            <input
              type="text"
              value={customMolName}
              onChange={(e) => setCustomMolName(e.target.value)}
              placeholder="Nombre de molécula"
              className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Atoms builder */}
            <div className="space-y-2">
              <div className="text-slate-400 uppercase text-[11px]">
                1. Añadir Átomos ({customAtoms.length})
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={draftAtomId}
                  onChange={(e) => setDraftAtomId(e.target.value)}
                  placeholder="ID (ej. C3)"
                  className="w-24 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100"
                />
                <select
                  value={draftAtomEl}
                  onChange={(e) => setDraftAtomEl(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100"
                >
                  {Object.keys(VALENCE_LIMITS).map((el) => (
                    <option key={el} value={el}>
                      {el} (max {VALENCE_LIMITS[el]})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    const clean = draftAtomId.trim();
                    if (!clean || customAtoms.some((a) => a.id === clean)) return;
                    setCustomAtoms((prev) => [
                      ...prev,
                      { id: clean, element: draftAtomEl, charge: 0 },
                    ]);
                    setDraftAtomId(`${draftAtomEl}${customAtoms.length + 2}`);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 cursor-pointer whitespace-nowrap shrink-0"
                >
                  Añadir Átomo
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {customAtoms.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => {
                      setCustomAtoms((prev) => prev.filter((x) => x.id !== a.id));
                      setCustomBonds((prev) =>
                        prev.filter(([x, y]) => x !== a.id && y !== a.id)
                      );
                    }}
                    title="Clic para quitar átomo"
                    className="px-2 py-1 rounded bg-slate-900 border border-slate-700 text-slate-200 hover:border-rose-500/60 cursor-pointer"
                  >
                    {a.id}:{a.element} ×
                  </button>
                ))}
              </div>
            </div>

            {/* Bonds builder */}
            <div className="space-y-2">
              <div className="text-slate-400 uppercase text-[11px]">
                2. Añadir Enlaces ({customBonds.length})
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={draftBondA}
                  onChange={(e) => setDraftBondA(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-slate-100"
                >
                  {customAtoms.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.id}
                    </option>
                  ))}
                </select>
                <select
                  value={draftBondB}
                  onChange={(e) => setDraftBondB(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-slate-100"
                >
                  {customAtoms.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.id}
                    </option>
                  ))}
                </select>
                <select
                  value={draftBondOrder}
                  onChange={(e) => setDraftBondOrder(Number(e.target.value) as 1 | 2 | 3)}
                  className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-slate-100"
                >
                  <option value={1}>Orden 1 (Simple)</option>
                  <option value={2}>Orden 2 (Doble)</option>
                  <option value={3}>Orden 3 (Triple)</option>
                </select>
                <button
                  type="button"
                  onClick={() => {
                    if (!draftBondA || !draftBondB || draftBondA === draftBondB) return;
                    setCustomBonds((prev) => [...prev, [draftBondA, draftBondB, draftBondOrder]]);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 cursor-pointer whitespace-nowrap shrink-0"
                >
                  Añadir Enlace
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {customBonds.map(([a, b, order], idx) => (
                  <button
                    key={`${a}-${b}-${idx}`}
                    type="button"
                    onClick={() =>
                      setCustomBonds((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="px-2 py-1 rounded bg-slate-900 border border-slate-700 text-slate-200 hover:border-rose-500/60 cursor-pointer"
                  >
                    {a}({order}){b} ×
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2 border-t border-slate-800">
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Registrar Molécula
            </button>
          </div>
        </form>
      )}

      {/* Asymmetric Split Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Parameter & Transformation Column */}
        <div className="lg:col-span-5 bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-4 text-xs font-mono tabular-nums">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="text-cyan-300 font-bold flex items-center gap-1.5">
              <GitBranch className="w-4 h-4 text-cyan-400" />
              <span>Transformación Reversible</span>
            </span>
            <button
              type="button"
              onClick={handleReverseLast}
              disabled={historyEntries.length === 0}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 disabled:opacity-40 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Revertir Último</span>
            </button>
          </div>

          {/* Quick Chemistry Actions */}
          <div className="space-y-1.5">
            <span className="text-[11px] text-slate-400 uppercase block">
              Acciones Directas sobre {selectedName}
            </span>
            <div className="grid grid-cols-1 gap-1.5">
              {quickActions.map((act, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleQuickTransform(act.label, act.rem, act.add)}
                  className="text-left px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 transition-colors cursor-pointer truncate"
                >
                  {act.label}
                </button>
              ))}
            </div>
          </div>

          {/* Manual Remove Bonds */}
          <div className="space-y-1.5 pt-2 border-t border-slate-800">
            <span className="text-[11px] text-slate-400 uppercase block">
              1. Enlaces a Eliminar ({removeQueue.length} seleccionados)
            </span>
            <div className="max-h-32 overflow-y-auto space-y-1 pr-1">
              {(activeDesc?.bonds ?? []).map((b) => {
                const selected = removeQueue.some(
                  ([x, y]) => (x === b.a && y === b.b) || (x === b.b && y === b.a)
                );
                return (
                  <button
                    key={b.key}
                    type="button"
                    onClick={() => toggleRemoveBond(b.a, b.b)}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded border text-left transition-colors cursor-pointer ${
                      selected
                        ? 'bg-rose-950/60 border-rose-500/60 text-rose-200'
                        : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <span>
                      {b.a} {b.order === 1 ? '—' : b.order === 2 ? '=' : '≡'} {b.b}
                    </span>
                    <span className="text-[11px]">
                      {selected ? '✖ Eliminar' : `Orden ${b.order}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Manual Add Bonds */}
          <div className="space-y-2 pt-2 border-t border-slate-800">
            <span className="text-[11px] text-slate-400 uppercase block">
              2. Enlaces a Añadir ({addQueue.length} en cola)
            </span>
            <div className="grid grid-cols-3 gap-2">
              <select
                value={newBondA}
                onChange={(e) => setNewBondA(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-slate-100"
              >
                {(activeDesc?.atoms ?? []).map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.id} ({a.element})
                  </option>
                ))}
              </select>
              <select
                value={newBondB}
                onChange={(e) => setNewBondB(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-slate-100"
              >
                {(activeDesc?.atoms ?? []).map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.id} ({a.element})
                  </option>
                ))}
              </select>
              <select
                value={newBondOrder}
                onChange={(e) => setNewBondOrder(Number(e.target.value) as 1 | 2 | 3)}
                className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-slate-100"
              >
                <option value={1}>Orden 1</option>
                <option value={2}>Orden 2</option>
                <option value={3}>Orden 3</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleQueueAddBond}
                className="flex-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Encolar Enlace
              </button>
              {addQueue.length > 0 && (
                <button
                  type="button"
                  onClick={() => setAddQueue([])}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 border border-slate-800 cursor-pointer"
                  title="Vaciar cola"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            {addQueue.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {addQueue.map(([a, b, order], i) => (
                  <button
                    key={`${a}-${b}-${i}`}
                    type="button"
                    onClick={() => setAddQueue((prev) => prev.filter((_, idx) => idx !== i))}
                    className="px-2 py-1 rounded bg-cyan-950/60 border border-cyan-500/40 text-cyan-200 cursor-pointer"
                  >
                    +{a}({order}){b} ×
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Feedback banner */}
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

          <button
            type="button"
            onClick={handleExecuteTransform}
            className="w-full py-2.5 px-4 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Ejecutar Transformación</span>
          </button>
        </div>

        {/* Right Main Viewport: Interactive Molecular Graph & Inspection Tabs */}
        <div className="lg:col-span-7 bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setActiveTab('grafo')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'grafo'
                    ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/50 font-semibold'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                <AtomIcon className="w-3.5 h-3.5" />
                <span>Grafo Molecular</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('tabla')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'tabla'
                    ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/50 font-semibold'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                <Table2 className="w-3.5 h-3.5" />
                <span>Átomos y Enlaces</span>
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
                <span>Historial ({historyEntries.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('json')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'json'
                    ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/50 font-semibold'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>inspect()</span>
              </button>
            </div>

            <div className="text-[11px] font-mono text-slate-400 tabular-nums">
              {canvasPickA
                ? `Origen: ${canvasPickA} · clic en otro átomo para enlazar`
                : 'Clic en 2 átomos para añadir enlace'}
            </div>
          </div>

          {activeTab === 'grafo' && (
            <div className="relative rounded-xl border border-slate-800 bg-slate-900/50 overflow-hidden">
              {/* Top-left coordinate/atom readout HUD */}
              <div className="absolute top-2.5 left-3 z-10 text-[11px] font-mono text-slate-400 tabular-nums pointer-events-none">
                {hoveredAtom ? (
                  <span className="text-cyan-300">
                    {hoveredAtom.id} · {ELEMENT_METADATA[hoveredAtom.element]?.name ?? hoveredAtom.element} · Valencia {hoveredAtom.valence}/{hoveredAtom.limit} · ({Math.round(hoveredAtom.x)}, {Math.round(hoveredAtom.y)})
                  </span>
                ) : (
                  <span>
                    {activeDesc?.name} · {activeDesc?.formula} · Orden enlaces: 1 / 2 / 3
                  </span>
                )}
              </div>

              <svg
                viewBox="0 0 640 360"
                className="w-full h-[360px] cursor-crosshair select-none"
                role="img"
                aria-label={`Grafo molecular de ${activeDesc?.name ?? 'molécula'}`}
              >
                <defs>
                  <pattern
                    id="mol-grid"
                    width="32"
                    height="32"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M 32 0 L 0 0 0 32"
                      fill="none"
                      stroke="#1e293b"
                      strokeWidth="0.7"
                    />
                  </pattern>
                </defs>
                <rect width="640" height="360" fill="url(#mol-grid)" />

                {/* Bonds */}
                {(activeDesc?.bonds ?? []).map((bond) => {
                  const pa = atomPosMap.get(bond.a);
                  const pb = atomPosMap.get(bond.b);
                  if (!pa || !pb) return null;
                  const dx = pb.x - pa.x;
                  const dy = pb.y - pa.y;
                  const len = Math.sqrt(dx * dx + dy * dy) || 1;
                  const nx = -dy / len;
                  const ny = dx / len;
                  const isMarkedRemove = removeQueue.some(
                    ([x, y]) =>
                      (x === bond.a && y === bond.b) || (x === bond.b && y === bond.a)
                  );
                  const strokeColor = isMarkedRemove ? '#fb7185' : '#64748b';

                  const offsets =
                    bond.order === 1 ? [0] : bond.order === 2 ? [-4, 4] : [-6, 0, 6];

                  return (
                    <g
                      key={bond.key}
                      onClick={() => toggleRemoveBond(bond.a, bond.b)}
                      className="cursor-pointer"
                    >
                      {/* Invisible wider hit target */}
                      <line
                        x1={pa.x}
                        y1={pa.y}
                        x2={pb.x}
                        y2={pb.y}
                        stroke="transparent"
                        strokeWidth={14}
                      />
                      {offsets.map((off, idx) => (
                        <line
                          key={idx}
                          x1={pa.x + nx * off}
                          y1={pa.y + ny * off}
                          x2={pb.x + nx * off}
                          y2={pb.y + ny * off}
                          stroke={strokeColor}
                          strokeWidth={bond.order === 1 ? 2.5 : 2}
                          strokeDasharray={isMarkedRemove ? '5 4' : undefined}
                        />
                      ))}
                    </g>
                  );
                })}

                {/* Atoms */}
                {layoutAtoms.map((atom) => {
                  const meta = ELEMENT_METADATA[atom.element] ?? {
                    color: '#94a3b8',
                    name: atom.element,
                    mass: 0,
                  };
                  const isPicked = canvasPickA === atom.id;
                  const isOver = atom.valence > atom.limit;
                  const r = atom.element === 'H' ? 17 : 22;

                  return (
                    <g
                      key={atom.id}
                      transform={`translate(${atom.x}, ${atom.y})`}
                      onClick={() => handleCanvasAtomClick(atom.id)}
                      onMouseEnter={() => setHoveredAtom(atom)}
                      onMouseLeave={() => setHoveredAtom(null)}
                      className="cursor-pointer"
                    >
                      {isPicked && (
                        <circle
                          r={r + 6}
                          fill="none"
                          stroke="#22d3ee"
                          strokeWidth={2}
                          strokeDasharray="4 3"
                        />
                      )}
                      <circle
                        r={r}
                        fill="#0f172a"
                        stroke={isOver ? '#fb7185' : meta.color}
                        strokeWidth={2.2}
                      />
                      <text
                        textAnchor="middle"
                        dy="-1"
                        fill={meta.color}
                        fontSize={atom.element === 'H' ? '12' : '14'}
                        fontWeight="700"
                        fontFamily="monospace"
                      >
                        {atom.element}
                      </text>
                      <text
                        textAnchor="middle"
                        dy="12"
                        fill="#94a3b8"
                        fontSize="9"
                        fontFamily="monospace"
                      >
                        {atom.id} ({atom.valence}/{atom.limit})
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          )}

          {activeTab === 'tabla' && activeDesc && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono tabular-nums max-h-[360px] overflow-y-auto">
              <div className="border border-slate-800 rounded-xl overflow-hidden">
                <div className="bg-slate-900 px-3 py-2 text-[11px] uppercase text-slate-400 border-b border-slate-800">
                  Átomos ({activeDesc.atoms.length})
                </div>
                <table className="w-full text-left">
                  <thead className="bg-slate-950 text-[11px] text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="px-3 py-1.5">ID</th>
                      <th className="px-3 py-1.5">Elem</th>
                      <th className="px-3 py-1.5">Valencia</th>
                      <th className="px-3 py-1.5">Carga</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeDesc.atoms.map((a) => (
                      <tr key={a.id} className="border-b border-slate-800/60">
                        <td className="px-3 py-1.5 text-slate-100">{a.id}</td>
                        <td className="px-3 py-1.5 text-cyan-300">{a.element}</td>
                        <td className="px-3 py-1.5 text-slate-300">
                          {a.valence} / {a.limit}
                        </td>
                        <td className="px-3 py-1.5 text-slate-400">{a.charge}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="border border-slate-800 rounded-xl overflow-hidden">
                <div className="bg-slate-900 px-3 py-2 text-[11px] uppercase text-slate-400 border-b border-slate-800">
                  Enlaces ({activeDesc.bonds.length})
                </div>
                <table className="w-full text-left">
                  <thead className="bg-slate-950 text-[11px] text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="px-3 py-1.5">Átomo A</th>
                      <th className="px-3 py-1.5">Átomo B</th>
                      <th className="px-3 py-1.5">Orden</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeDesc.bonds.map((b) => (
                      <tr key={b.key} className="border-b border-slate-800/60">
                        <td className="px-3 py-1.5 text-slate-100">{b.a}</td>
                        <td className="px-3 py-1.5 text-slate-100">{b.b}</td>
                        <td className="px-3 py-1.5 text-amber-300">{b.order}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'historial' && (
            <div className="space-y-2 max-h-[360px] overflow-y-auto text-xs font-mono tabular-nums">
              {historyEntries.length === 0 ? (
                <div className="p-8 rounded-xl bg-slate-900/50 border border-slate-800 text-center text-slate-400">
                  Sin estados previos en `history[{selectedName}]`. Ejecuta una transformación válida para registrar un punto reversible.
                </div>
              ) : (
                [...historyEntries].reverse().map((entry) => (
                  <div
                    key={entry.step}
                    className="p-3 rounded-xl bg-slate-900/70 border border-slate-800 flex items-center justify-between gap-3"
                  >
                    <div className="space-y-0.5">
                      <div className="text-slate-100 font-semibold">
                        Paso #{entry.step} · {entry.action}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Snapshot: {entry.snapshot.formula} · {entry.snapshot.validation.bonds} enlaces · {entry.timestamp}
                      </div>
                    </div>
                    {entry.step === historyEntries.length && (
                      <button
                        type="button"
                        onClick={handleReverseLast}
                        className="px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        Restaurar
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'json' && (
            <pre className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-[11px] font-mono text-cyan-300 max-h-[360px] overflow-y-auto leading-relaxed whitespace-pre-wrap">
              {JSON.stringify(activeDesc, null, 2)}
            </pre>
          )}
        </div>
      </div>
    </section>
  );
};
