import React, { useEffect, useMemo, useState } from 'react';
import {
  ALL_RELATIONS,
  ALL_SCALES,
  GraphNode,
  NodeComparisonResult,
  Relation,
  SCALE_LABELS,
  Scale,
  globalPhotonicMultiscale,
} from '../engine/multiscaleGraphEngine';
import { motorCentralPhotonic } from '../engine/photonicEngine';
import { generateMultiscaleEnergyGraphScript } from '../engine/pythonScriptGenerator';
import {
  ArrowLeftRight,
  Check,
  Copy,
  Download,
  FileJson,
  GitBranch,
  History,
  Layers,
  Plus,
  RefreshCw,
  Scale as ScaleIcon,
  Send,
  Trash2,
  Zap,
} from 'lucide-react';

interface MultiscaleGraphVisualizerProps {
  onOpenPythonModal?: () => void;
}

const SCALE_STROKE: Record<Scale, string> = {
  [Scale.NUCLEAR]: '#fbbf24',
  [Scale.ATOMIC]: '#38bdf8',
  [Scale.MOLECULAR]: '#34d399',
  [Scale.CELLULAR]: '#a78bfa',
  [Scale.BIOMEDICAL]: '#fb7185',
};

const SCALE_TEXT: Record<Scale, string> = {
  [Scale.NUCLEAR]: 'text-amber-300',
  [Scale.ATOMIC]: 'text-sky-300',
  [Scale.MOLECULAR]: 'text-emerald-300',
  [Scale.CELLULAR]: 'text-violet-300',
  [Scale.BIOMEDICAL]: 'text-rose-300',
};

export const MultiscaleGraphVisualizer: React.FC<MultiscaleGraphVisualizerProps> = ({
  onOpenPythonModal,
}) => {
  const iface = globalPhotonicMultiscale;
  const engine = iface.engine;

  const [tick, setTick] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<
    'grafo' | 'gestion' | 'comparacion' | 'historial' | 'informe'
  >('grafo');

  const [selectedNodeId, setSelectedNodeId] = useState<string>(() => {
    return Array.from(engine.nodes.keys())[0] ?? '';
  });

  // Inline property modification & energy form for selected node
  const [modPropKey, setModPropKey] = useState<string>('molecule_type');
  const [modPropVal, setModPropVal] = useState<string>('RNA - updated');
  const [inlineEnergyType, setInlineEnergyType] = useState<string>('binding_energy');
  const [inlineEnergyVal, setInlineEnergyVal] = useState<string>('10.5');
  const [inlineEnergyUnit, setInlineEnergyUnit] = useState<string>('kJ/mol');
  const [inlineEnergySource, setInlineEnergySource] = useState<string>('Photonic 40x40');
  const [inlineEnergyValidated, setInlineEnergyValidated] = useState<boolean>(true);

  // Management forms
  const [newName, setNewName] = useState<string>('ATP Molecule');
  const [newScale, setNewScale] = useState<Scale>(Scale.MOLECULAR);
  const [newCategory, setNewCategory] = useState<string>('cofactor');
  const [newPropsText, setNewPropsText] = useState<string>('formula=C10H16N5O13P3, charge=-4');

  const [relSourceId, setRelSourceId] = useState<string>(() => Array.from(engine.nodes.keys())[0] ?? '');
  const [relTargetId, setRelTargetId] = useState<string>(() => Array.from(engine.nodes.keys())[1] ?? '');
  const [relType, setRelType] = useState<Relation>(Relation.INTERACTS_WITH);

  // Comparison state (default: RNA nucleotide vs Cellular RNA)
  const [compFirstId, setCompFirstId] = useState<string>(() => {
    const arr = Array.from(engine.nodes.values());
    return arr.find((n) => n.name === 'RNA nucleotide')?.node_id ?? arr[0]?.node_id ?? '';
  });
  const [compSecondId, setCompSecondId] = useState<string>(() => {
    const arr = Array.from(engine.nodes.values());
    return arr.find((n) => n.name === 'Cellular RNA')?.node_id ?? arr[1]?.node_id ?? '';
  });

  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [copiedJson, setCopiedJson] = useState<boolean>(false);

  useEffect(() => {
    const unsub = engine.subscribe(() => setTick((t) => t + 1));
    return unsub;
  }, [engine]);

  const nodesList = useMemo(() => {
    void tick;
    return Array.from(engine.nodes.values());
  }, [engine, tick]);

  const edgesList = useMemo(() => {
    void tick;
    return Array.from(engine.edges.values());
  }, [engine, tick]);

  const historyList = useMemo(() => {
    void tick;
    return [...engine.history].reverse();
  }, [engine, tick]);

  const totalEnergies = useMemo(() => {
    let total = 0;
    let validated = 0;
    for (const node of nodesList) {
      total += node.energies.length;
      validated += node.energies.filter((e) => e.validated).length;
    }
    return { total, validated };
  }, [nodesList]);

  const selectedNode: GraphNode | null = useMemo(() => {
    void tick;
    return engine.nodes.get(selectedNodeId) ?? nodesList[0] ?? null;
  }, [engine, selectedNodeId, nodesList, tick]);

  const relatedEntries = useMemo(() => {
    void tick;
    if (!selectedNode) return [];
    try {
      return engine.get_related(selectedNode.node_id);
    } catch {
      return [];
    }
  }, [engine, selectedNode, tick]);

  const comparisonResult: NodeComparisonResult | null = useMemo(() => {
    void tick;
    if (!compFirstId || !compSecondId) return null;
    if (!engine.nodes.has(compFirstId) || !engine.nodes.has(compSecondId)) return null;
    try {
      return engine.compare_nodes(compFirstId, compSecondId);
    } catch {
      return null;
    }
  }, [engine, compFirstId, compSecondId, tick]);

  // SVG Stratified Layout by Scale (5 columns)
  const svgW = 860;
  const svgH = 380;
  const lanePadX = 24;
  const laneWidth = (svgW - lanePadX * 2) / ALL_SCALES.length;

  const nodePositions = useMemo(() => {
    const pos = new Map<string, { x: number; y: number }>();
    ALL_SCALES.forEach((scale, colIdx) => {
      const colNodes = nodesList.filter((n) => n.scale === scale);
      const cx = lanePadX + colIdx * laneWidth + laneWidth / 2;
      const usableH = svgH - 76;
      colNodes.forEach((node, rowIdx) => {
        const step = usableH / (colNodes.length + 1);
        const cy = 54 + step * (rowIdx + 1);
        pos.set(node.node_id, { x: cx, y: cy });
      });
    });
    return pos;
  }, [nodesList, laneWidth]);

  const handleSyncEcosystem = () => {
    const res = iface.syncFromPhotonicEcosystem();
    setFeedback({
      ok: true,
      text: `Sincronización completada: +${res.addedNodes} nodos y +${res.addedEdges} relaciones desde Módulos 2, 3 y Química Molecular.`,
    });
  };

  const handlePublishToCentral = () => {
    const graphSnapshot = iface.report();
    const res = iface.publish_event({
      module: 'MULTISCALE_GRAPH',
      node_count: graphSnapshot.nodes.length,
      edge_count: graphSnapshot.edges.length,
      history_count: graphSnapshot.history.length,
      timestamp: Date.now() / 1000,
    });
    setFeedback({
      ok: res.published,
      text: res.published
        ? `Grafo multiescala publicado en ${motorCentralPhotonic.nombre} (canal MULTISCALE_GRAPH).`
        : `No se pudo publicar: ${res.reason ?? 'error desconocido'}`,
    });
  };

  const handleModifySelectedProperty = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedNode) return;
    try {
      let parsedVal: unknown = modPropVal;
      if (modPropVal === 'true') parsedVal = true;
      else if (modPropVal === 'false') parsedVal = false;
      else if (modPropVal.trim() !== '' && !Number.isNaN(Number(modPropVal))) {
        parsedVal = Number(modPropVal);
      }
      engine.modify_property(selectedNode.node_id, modPropKey, parsedVal);
      setFeedback({
        ok: true,
        text: `Propiedad '${modPropKey}' actualizada en ${selectedNode.name} y registrada en el historial.`,
      });
    } catch (err) {
      setFeedback({
        ok: false,
        text: err instanceof Error ? err.message : 'Error al modificar propiedad.',
      });
    }
  };

  const handleAddInlineEnergy = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedNode) return;
    try {
      engine.add_energy(
        selectedNode.node_id,
        inlineEnergyType,
        Number(inlineEnergyVal),
        inlineEnergyUnit,
        inlineEnergySource,
        inlineEnergyValidated
      );
      setFeedback({
        ok: true,
        text: `Energía ${inlineEnergyType} (${inlineEnergyVal} ${inlineEnergyUnit}) añadida a ${selectedNode.name}.`,
      });
    } catch (err) {
      setFeedback({
        ok: false,
        text: err instanceof Error ? err.message : 'Error al agregar registro energético.',
      });
    }
  };

  const handleRemoveSelectedNode = () => {
    if (!selectedNode) return;
    if (nodesList.length <= 1) {
      setFeedback({
        ok: false,
        text: 'Conserva al menos un nodo en el grafo multiescala.',
      });
      return;
    }
    const removedName = selectedNode.name;
    engine.remove_node(selectedNode.node_id);
    const remaining = Array.from(engine.nodes.keys())[0] ?? '';
    setSelectedNodeId(remaining);
    setFeedback({
      ok: true,
      text: `Nodo '${removedName}' y sus relaciones eliminados con respaldo en el historial de auditoría.`,
    });
  };

  const handleCreateNode = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const props: Record<string, unknown> = {};
      newPropsText
        .split(',')
        .map((part) => part.trim())
        .filter(Boolean)
        .forEach((pair) => {
          const idx = pair.indexOf('=');
          if (idx > 0) {
            const k = pair.slice(0, idx).trim();
            const raw = pair.slice(idx + 1).trim();
            if (raw === 'true') props[k] = true;
            else if (raw === 'false') props[k] = false;
            else if (!Number.isNaN(Number(raw)) && raw !== '') props[k] = Number(raw);
            else props[k] = raw;
          }
        });
      const nid = iface.register_structure(newName, newScale, newCategory, props);
      setSelectedNodeId(nid);
      setFeedback({
        ok: true,
        text: `Estructura '${newName}' registrada en escala ${SCALE_LABELS[newScale]}.`,
      });
    } catch (err) {
      setFeedback({
        ok: false,
        text: err instanceof Error ? err.message : 'Error al registrar estructura.',
      });
    }
  };

  const handleCreateRelation = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      iface.connect_structures(relSourceId, relTargetId, relType);
      const srcName = engine.nodes.get(relSourceId)?.name ?? relSourceId;
      const dstName = engine.nodes.get(relTargetId)?.name ?? relTargetId;
      setFeedback({
        ok: true,
        text: `Relación creada: ${srcName} —[${relType}]→ ${dstName}.`,
      });
    } catch (err) {
      setFeedback({
        ok: false,
        text: err instanceof Error ? err.message : 'Error al conectar estructuras.',
      });
    }
  };

  const handleModifyRelationType = (edgeId: string, newRel: Relation) => {
    try {
      engine.modify_relation(edgeId, { relation: newRel });
      setFeedback({
        ok: true,
        text: `Relación '${edgeId.slice(0, 8)}…' actualizada a '${newRel}' y registrada en auditoría.`,
      });
    } catch (err) {
      setFeedback({
        ok: false,
        text: err instanceof Error ? err.message : 'Error al modificar relación.',
      });
    }
  };

  const handleRemoveRelation = (edgeId: string) => {
    try {
      const removed = engine.remove_relation(edgeId);
      setFeedback({
        ok: true,
        text: `Relación '${removed.relation}' eliminada sin borrar nodos y registrada en auditoría.`,
      });
    } catch (err) {
      setFeedback({
        ok: false,
        text: err instanceof Error ? err.message : 'Error al eliminar relación.',
      });
    }
  };

  const jsonReport = useMemo(() => {
    void tick;
    return engine.export_json();
  }, [engine, tick]);

  const handleCopyJson = () => {
    navigator.clipboard.writeText(jsonReport);
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 1800);
  };

  const handleDownloadJson = () => {
    const blob = new Blob([jsonReport], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'photonic_multiscale_graph.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadPy = () => {
    const code = generateMultiscaleEnergyGraphScript();
    const blob = new Blob([code], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'multiscale_energy_graph.py';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <section
      id="multiscale-graph-visualizer"
      className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-slate-100 space-y-5"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-violet-400 shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg md:text-xl font-bold tracking-tight text-slate-100">
              Módulo 4: Motor Multiescala de Energía y Grafos
            </h2>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mt-1 font-mono tabular-nums">
              <span>PhotonicMultiscaleEngine</span>
              <span aria-hidden="true">·</span>
              <span>Nuclear → Atómica → Molecular → Celular → Biomédica</span>
              <span aria-hidden="true">·</span>
              <span>Auditoría de modificaciones</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSyncEcosystem}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 border border-emerald-500/40 cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />
            <span>Sincronizar Ecosistema</span>
          </button>
          <button
            type="button"
            onClick={handlePublishToCentral}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-violet-500/15 hover:bg-violet-500/25 text-violet-200 border border-violet-500/40 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Send className="w-3.5 h-3.5 text-violet-400" />
            <span>Publicar MULTISCALE_GRAPH</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadPy}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-700 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>Descargar .py</span>
          </button>
          {onOpenPythonModal && (
            <button
              type="button"
              onClick={onOpenPythonModal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-950 hover:bg-slate-800 text-cyan-300 border border-slate-700 cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Ver Compendio Python</span>
            </button>
          )}
        </div>
      </div>

      {/* 4-Column Telemetry Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 font-mono tabular-nums">
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">
            Nodos Multiescala
          </div>
          <div className="text-2xl font-bold text-slate-100 mt-1">{nodesList.length}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">5 escalas físicas y biológicas</div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">
            Relaciones Dirigidas
          </div>
          <div className="text-2xl font-bold text-cyan-300 mt-1">{edgesList.length}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">8 tipos de relación semántica</div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">
            Registros de Energía
          </div>
          <div className="text-2xl font-bold text-amber-300 mt-1">
            {totalEnergies.total}
            <span className="text-xs text-slate-400 ml-1.5">
              ({totalEnergies.validated} validados)
            </span>
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">MeV · eV · kJ/mol · ATP</div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">
            Historial de Auditoría
          </div>
          <div className="text-2xl font-bold text-violet-300 mt-1">{historyList.length}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Trazabilidad estado previo → nuevo</div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-950 border border-slate-800 rounded-lg w-fit font-mono text-xs">
        <button
          type="button"
          onClick={() => setActiveTab('grafo')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'grafo'
              ? 'bg-violet-500/20 text-violet-200 border border-violet-500/40 font-semibold'
              : 'text-slate-400 hover:text-slate-200 border border-transparent'
          }`}
        >
          <GitBranch className="w-3.5 h-3.5" />
          <span>Grafo Multiescala</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('gestion')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'gestion'
              ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/40 font-semibold'
              : 'text-slate-400 hover:text-slate-200 border border-transparent'
          }`}
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Estructuras y Enlaces</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('comparacion')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'comparacion'
              ? 'bg-amber-500/20 text-amber-200 border border-amber-500/40 font-semibold'
              : 'text-slate-400 hover:text-slate-200 border border-transparent'
          }`}
        >
          <ScaleIcon className="w-3.5 h-3.5" />
          <span>Comparación Multiescala</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('historial')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'historial'
              ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/40 font-semibold'
              : 'text-slate-400 hover:text-slate-200 border border-transparent'
          }`}
        >
          <History className="w-3.5 h-3.5" />
          <span>Auditoría ({historyList.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('informe')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'informe'
              ? 'bg-slate-800 text-slate-100 border border-slate-700 font-semibold'
              : 'text-slate-400 hover:text-slate-200 border border-transparent'
          }`}
        >
          <FileJson className="w-3.5 h-3.5" />
          <span>Informe JSON</span>
        </button>
      </div>

      {feedback && (
        <div
          className={`px-3.5 py-2.5 rounded-lg border text-xs font-mono ${
            feedback.ok
              ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
              : 'bg-rose-950/40 border-rose-500/40 text-rose-200'
          }`}
        >
          {feedback.ok ? '✓ ' : '✖ '}
          {feedback.text}
        </div>
      )}

      {/* TAB 1: MULTISCALE STRATIFIED GRAPH + INSPECTOR */}
      {activeTab === 'grafo' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch font-mono text-xs tabular-nums">
          {/* Stratified SVG Graph (7 cols) */}
          <div className="lg:col-span-7 bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-bold text-violet-300">
                Topología Estratificada por Escala (Nuclear → Biomédica)
              </div>
              <div className="text-[11px] text-slate-400">
                Haz clic en cualquier nodo para inspeccionar energía, relaciones y propiedades
              </div>
            </div>

            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="w-full h-auto bg-slate-900/60 border border-slate-800 rounded-lg"
              role="img"
              aria-label="Grafo multiescala de energía y estructuras"
            >
              <defs>
                <marker
                  id="multiscale-arrow"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#64748b" />
                </marker>
                <marker
                  id="multiscale-arrow-active"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6.5"
                  markerHeight="6.5"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#22d3ee" />
                </marker>
              </defs>

              {/* 5 Scale Lanes */}
              {ALL_SCALES.map((scale, idx) => {
                const x = lanePadX + idx * laneWidth;
                return (
                  <g key={scale}>
                    <rect
                      x={x + 4}
                      y={12}
                      width={laneWidth - 8}
                      height={svgH - 24}
                      rx={8}
                      fill="#0b1120"
                      stroke="#1e293b"
                      strokeWidth="1"
                    />
                    <text
                      x={x + laneWidth / 2}
                      y={32}
                      textAnchor="middle"
                      fill={SCALE_STROKE[scale]}
                      fontSize="11"
                      fontWeight="700"
                      fontFamily="monospace"
                    >
                      {SCALE_LABELS[scale].toUpperCase()}
                    </text>
                  </g>
                );
              })}

              {/* Directed Edges */}
              {edgesList.map((edge) => {
                const p1 = nodePositions.get(edge.source);
                const p2 = nodePositions.get(edge.target);
                if (!p1 || !p2) return null;

                const isConnected =
                  selectedNode &&
                  (edge.source === selectedNode.node_id || edge.target === selectedNode.node_id);

                const dx = p2.x - p1.x;
                const dy = p2.y - p1.y;
                const curveOffset = Math.abs(dy) < 12 ? -26 : 0;
                const cx = (p1.x + p2.x) / 2;
                const cy = (p1.y + p2.y) / 2 + curveOffset;
                const pathD =
                  Math.abs(dx) < 8
                    ? `M ${p1.x} ${p1.y} Q ${p1.x + 36} ${(p1.y + p2.y) / 2} ${p2.x} ${p2.y}`
                    : `M ${p1.x} ${p1.y} Q ${cx} ${cy} ${p2.x} ${p2.y}`;

                return (
                  <g key={edge.edge_id}>
                    <path
                      d={pathD}
                      fill="none"
                      stroke={isConnected ? '#22d3ee' : '#475569'}
                      strokeWidth={isConnected ? 2.1 : 1.3}
                      strokeOpacity={isConnected ? 0.95 : 0.65}
                      markerEnd={
                        isConnected ? 'url(#multiscale-arrow-active)' : 'url(#multiscale-arrow)'
                      }
                    />
                    {isConnected && (
                      <text
                        x={cx}
                        y={cy - 6}
                        textAnchor="middle"
                        fill="#a5f3fc"
                        fontSize="9"
                        fontFamily="monospace"
                      >
                        {edge.relation}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Nodes */}
              {nodesList.map((node) => {
                const p = nodePositions.get(node.node_id);
                if (!p) return null;
                const isSelected = selectedNode?.node_id === node.node_id;
                const isNeighbor = relatedEntries.some((r) => r.node_id === node.node_id);
                const strokeColor = SCALE_STROKE[node.scale];

                return (
                  <g
                    key={node.node_id}
                    className="cursor-pointer"
                    onClick={() => setSelectedNodeId(node.node_id)}
                  >
                    {isSelected && (
                      <rect
                        x={p.x - 66}
                        y={p.y - 24}
                        width={132}
                        height={48}
                        rx={10}
                        fill="none"
                        stroke="#22d3ee"
                        strokeWidth="1.6"
                        strokeDasharray="4 2"
                      />
                    )}
                    <rect
                      x={p.x - 61}
                      y={p.y - 19}
                      width={122}
                      height={38}
                      rx={8}
                      fill={isSelected ? '#162033' : isNeighbor ? '#131d31' : '#0f172a'}
                      stroke={isSelected ? '#22d3ee' : strokeColor}
                      strokeWidth={isSelected ? 1.8 : 1.2}
                    />
                    <text
                      x={p.x}
                      y={p.y - 2}
                      textAnchor="middle"
                      fill="#f1f5f9"
                      fontSize="10"
                      fontWeight="700"
                      fontFamily="monospace"
                    >
                      {node.name.length > 17 ? `${node.name.slice(0, 16)}…` : node.name}
                    </text>
                    <text
                      x={p.x}
                      y={p.y + 11}
                      textAnchor="middle"
                      fill="#94a3b8"
                      fontSize="8.5"
                      fontFamily="monospace"
                    >
                      {node.category} · {node.energies.length}E
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Scale legend */}
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 pt-1">
              {ALL_SCALES.map((s) => (
                <span key={s} className="inline-flex items-center gap-1.5">
                  <span
                    className="inline-block w-2.5 h-2.5 rounded-sm"
                    style={{ backgroundColor: SCALE_STROKE[s] }}
                  />
                  <span>
                    {SCALE_LABELS[s]} ({nodesList.filter((n) => n.scale === s).length})
                  </span>
                </span>
              ))}
            </div>
          </div>

          {/* Selected Node Inspector & Controlled Modification (5 cols) */}
          <div className="lg:col-span-5 bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-4">
            {selectedNode ? (
              <>
                <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-2.5">
                  <div>
                    <div className={`text-sm font-bold ${SCALE_TEXT[selectedNode.scale]}`}>
                      {selectedNode.name}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      Escala: {SCALE_LABELS[selectedNode.scale]} · Categoría: {selectedNode.category}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveSelectedNode}
                    title="Eliminar nodo y registrar en auditoría"
                    className="flex items-center gap-1 px-2.5 py-1 rounded bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-200 text-[11px] cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Eliminar</span>
                  </button>
                </div>

                {/* Properties */}
                <div className="space-y-1.5">
                  <div className="text-[11px] text-slate-400 font-semibold">
                    Propiedades actuales
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 space-y-1 max-h-28 overflow-y-auto">
                    {Object.keys(selectedNode.properties).length === 0 ? (
                      <div className="text-slate-500 text-[11px]">Sin propiedades registradas.</div>
                    ) : (
                      Object.entries(selectedNode.properties).map(([k, v]) => (
                        <div key={k} className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="text-slate-400">{k}</span>
                          <span className="text-slate-100 font-semibold truncate max-w-[200px]">
                            {String(v)}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Energy Records */}
                <div className="space-y-1.5">
                  <div className="text-[11px] text-slate-400 font-semibold flex items-center gap-1">
                    <Zap className="w-3 h-3 text-amber-400" />
                    <span>Energías asociadas ({selectedNode.energies.length})</span>
                  </div>
                  <div className="space-y-1 max-h-28 overflow-y-auto">
                    {selectedNode.energies.length === 0 ? (
                      <div className="p-2 rounded bg-slate-900 border border-slate-800 text-slate-500 text-[11px]">
                        Sin registros energéticos.
                      </div>
                    ) : (
                      selectedNode.energies.map((en, idx) => (
                        <div
                          key={idx}
                          className="p-2 rounded bg-slate-900 border border-slate-800 flex items-center justify-between gap-2 text-[11px]"
                        >
                          <div>
                            <div className="text-slate-100 font-semibold">{en.energy_type}</div>
                            <div className="text-slate-400">
                              {en.source} · {en.validated ? 'Validado' : 'Modelo'}
                            </div>
                          </div>
                          <div className="text-amber-300 font-bold whitespace-nowrap">
                            {en.value} {en.unit}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Graph Search: get_related */}
                <div className="space-y-1.5">
                  <div className="text-[11px] text-slate-400 font-semibold">
                    Conexiones del grafo — get_related() ({relatedEntries.length})
                  </div>
                  <div className="space-y-1 max-h-24 overflow-y-auto">
                    {relatedEntries.map((rel, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedNodeId(rel.node_id)}
                        className="w-full text-left px-2.5 py-1.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 flex items-center justify-between gap-2 text-[11px] cursor-pointer"
                      >
                        <span className="text-slate-300">
                          {rel.direction === 'outgoing' ? '→' : '←'} {rel.relation}
                        </span>
                        <span className="text-cyan-300 font-semibold truncate">{rel.node}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Controlled Modification Forms */}
                <form
                  onSubmit={handleModifySelectedProperty}
                  className="pt-2 border-t border-slate-800 space-y-2"
                >
                  <div className="text-[11px] text-cyan-300 font-semibold">
                    Modificación Controlada (modify_property)
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={modPropKey}
                      onChange={(e) => setModPropKey(e.target.value)}
                      placeholder="propiedad"
                      aria-label="Nombre de propiedad"
                      className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[11px] text-slate-100"
                    />
                    <input
                      type="text"
                      value={modPropVal}
                      onChange={(e) => setModPropVal(e.target.value)}
                      placeholder="nuevo valor"
                      aria-label="Nuevo valor de propiedad"
                      className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[11px] text-slate-100"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-1.5 rounded bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-200 font-semibold cursor-pointer text-[11px]"
                  >
                    Aplicar Modificación
                  </button>
                </form>

                <form
                  onSubmit={handleAddInlineEnergy}
                  className="pt-2 border-t border-slate-800 space-y-2"
                >
                  <div className="text-[11px] text-amber-300 font-semibold">
                    Agregar Energía (add_energy)
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    <input
                      type="text"
                      value={inlineEnergyType}
                      onChange={(e) => setInlineEnergyType(e.target.value)}
                      placeholder="tipo"
                      aria-label="Tipo de energía"
                      className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[11px] text-slate-100"
                    />
                    <input
                      type="number"
                      step="any"
                      value={inlineEnergyVal}
                      onChange={(e) => setInlineEnergyVal(e.target.value)}
                      placeholder="valor"
                      aria-label="Valor numérico de energía"
                      className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[11px] text-slate-100"
                    />
                    <input
                      type="text"
                      value={inlineEnergyUnit}
                      onChange={(e) => setInlineEnergyUnit(e.target.value)}
                      placeholder="unidad"
                      aria-label="Unidad de energía"
                      className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[11px] text-slate-100"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="text"
                      value={inlineEnergySource}
                      onChange={(e) => setInlineEnergySource(e.target.value)}
                      placeholder="fuente"
                      aria-label="Fuente del dato energético"
                      className="flex-1 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[11px] text-slate-100"
                    />
                    <label className="inline-flex items-center gap-1 text-[11px] text-slate-300 whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={inlineEnergyValidated}
                        onChange={(e) => setInlineEnergyValidated(e.target.checked)}
                      />
                      <span>Validado</span>
                    </label>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-1.5 rounded bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-200 font-semibold cursor-pointer text-[11px]"
                  >
                    Registrar Energía en Nodo
                  </button>
                </form>
              </>
            ) : (
              <div className="text-slate-400">No hay nodos registrados en el grafo.</div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: REGISTER STRUCTURES & RELATIONS */}
      {activeTab === 'gestion' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 font-mono text-xs tabular-nums">
          <form
            onSubmit={handleCreateNode}
            className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3"
          >
            <div className="text-sm font-bold text-emerald-300 border-b border-slate-800 pb-2">
              Registrar Nueva Estructura (register_structure)
            </div>
            <div>
              <label htmlFor="ms-node-name" className="block text-[11px] text-slate-400 mb-1">
                Nombre de Estructura
              </label>
              <input
                id="ms-node-name"
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-md px-3 py-1.5 text-slate-100"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="ms-node-scale" className="block text-[11px] text-slate-400 mb-1">
                  Escala
                </label>
                <select
                  id="ms-node-scale"
                  value={newScale}
                  onChange={(e) => setNewScale(e.target.value as Scale)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-md px-3 py-1.5 text-slate-100"
                >
                  {ALL_SCALES.map((sc) => (
                    <option key={sc} value={sc}>
                      {SCALE_LABELS[sc]} ({sc})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="ms-node-cat" className="block text-[11px] text-slate-400 mb-1">
                  Categoría
                </label>
                <input
                  id="ms-node-cat"
                  type="text"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-md px-3 py-1.5 text-slate-100"
                />
              </div>
            </div>
            <div>
              <label htmlFor="ms-node-props" className="block text-[11px] text-slate-400 mb-1">
                Propiedades (clave=valor separadas por comas)
              </label>
              <input
                id="ms-node-props"
                type="text"
                value={newPropsText}
                onChange={(e) => setNewPropsText(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-md px-3 py-1.5 text-slate-100"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2 px-4 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/50 text-emerald-200 font-semibold cursor-pointer"
            >
              Agregar Estructura al Grafo
            </button>
          </form>

          <form
            onSubmit={handleCreateRelation}
            className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3"
          >
            <div className="text-sm font-bold text-cyan-300 border-b border-slate-800 pb-2">
              Conectar Estructuras (connect_structures)
            </div>
            <div>
              <label htmlFor="ms-rel-src" className="block text-[11px] text-slate-400 mb-1">
                Nodo Origen
              </label>
              <select
                id="ms-rel-src"
                value={relSourceId}
                onChange={(e) => setRelSourceId(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-md px-3 py-1.5 text-slate-100"
              >
                {nodesList.map((n) => (
                  <option key={n.node_id} value={n.node_id}>
                    [{SCALE_LABELS[n.scale]}] {n.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ms-rel-type" className="block text-[11px] text-slate-400 mb-1">
                Tipo de Relación
              </label>
              <select
                id="ms-rel-type"
                value={relType}
                onChange={(e) => setRelType(e.target.value as Relation)}
                className="w-full bg-slate-900 border border-slate-700 rounded-md px-3 py-1.5 text-slate-100"
              >
                {ALL_RELATIONS.map((rel) => (
                  <option key={rel} value={rel}>
                    {rel}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ms-rel-dst" className="block text-[11px] text-slate-400 mb-1">
                Nodo Destino
              </label>
              <select
                id="ms-rel-dst"
                value={relTargetId}
                onChange={(e) => setRelTargetId(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-md px-3 py-1.5 text-slate-100"
              >
                {nodesList.map((n) => (
                  <option key={n.node_id} value={n.node_id}>
                    [{SCALE_LABELS[n.scale]}] {n.name}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="w-full py-2 px-4 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/50 text-cyan-200 font-semibold cursor-pointer"
            >
              Crear Relación Dirigida
            </button>
          </form>

          {/* Active Relations List: Modify or Remove */}
          <div className="lg:col-span-2 bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
              <div className="text-sm font-bold text-amber-300">
                Relaciones Activas: Modificar o Eliminar (modify_relation / remove_relation)
              </div>
              <span className="text-[11px] text-slate-400">
                {edgesList.length} enlaces dirigidos en el grafo
              </span>
            </div>
            {edgesList.length === 0 ? (
              <div className="text-slate-500 text-[11px] py-4 text-center">
                No hay relaciones activas en el grafo.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-[11px]">
                  <thead className="border-b border-slate-800 text-slate-400">
                    <tr>
                      <th className="py-2 pr-3">Origen</th>
                      <th className="py-2 pr-3">Tipo de Relación</th>
                      <th className="py-2 pr-3">Destino</th>
                      <th className="py-2 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {edgesList.map((edge) => {
                      const srcName = engine.nodes.get(edge.source)?.name ?? edge.source;
                      const dstName = engine.nodes.get(edge.target)?.name ?? edge.target;
                      return (
                        <tr key={edge.edge_id} className="hover:bg-slate-900/50">
                          <td className="py-2 pr-3 text-slate-200 font-semibold">{srcName}</td>
                          <td className="py-2 pr-3">
                            <select
                              value={edge.relation}
                              onChange={(e) =>
                                handleModifyRelationType(
                                  edge.edge_id,
                                  e.target.value as Relation
                                )
                              }
                              aria-label={`Tipo de relación ${srcName} a ${dstName}`}
                              className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[11px] text-cyan-200"
                            >
                              {ALL_RELATIONS.map((rel) => (
                                <option key={rel} value={rel}>
                                  {rel}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-2 pr-3 text-slate-200 font-semibold">{dstName}</td>
                          <td className="py-2 text-right">
                            <button
                              type="button"
                              onClick={() => handleRemoveRelation(edge.edge_id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-200 cursor-pointer whitespace-nowrap"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Eliminar Relación</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: MULTISCALE COMPARISON */}
      {activeTab === 'comparacion' && (
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-4 font-mono text-xs tabular-nums">
          <div className="flex flex-wrap items-end gap-3 border-b border-slate-800 pb-3">
            <div className="flex-1 min-w-[200px]">
              <label htmlFor="ms-comp-1" className="block text-[11px] text-slate-400 mb-1">
                Primera Estructura
              </label>
              <select
                id="ms-comp-1"
                value={compFirstId}
                onChange={(e) => setCompFirstId(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
              >
                {nodesList.map((n) => (
                  <option key={n.node_id} value={n.node_id}>
                    [{SCALE_LABELS[n.scale]}] {n.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => {
                const tmp = compFirstId;
                setCompFirstId(compSecondId);
                setCompSecondId(tmp);
              }}
              aria-label="Intercambiar estructuras"
              className="px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 cursor-pointer shrink-0"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>

            <div className="flex-1 min-w-[200px]">
              <label htmlFor="ms-comp-2" className="block text-[11px] text-slate-400 mb-1">
                Segunda Estructura
              </label>
              <select
                id="ms-comp-2"
                value={compSecondId}
                onChange={(e) => setCompSecondId(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
              >
                {nodesList.map((n) => (
                  <option key={n.node_id} value={n.node_id}>
                    [{SCALE_LABELS[n.scale]}] {n.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {comparisonResult && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                  <div className="text-[11px] text-slate-400">Estructura 1</div>
                  <div className="text-sm font-bold text-amber-300 mt-0.5">
                    {comparisonResult.first}
                  </div>
                  <div className="text-[11px] text-slate-300 mt-0.5">
                    Escala: {SCALE_LABELS[comparisonResult.first_scale]} ({comparisonResult.first_scale})
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                  <div className="text-[11px] text-slate-400">Estructura 2</div>
                  <div className="text-sm font-bold text-cyan-300 mt-0.5">
                    {comparisonResult.second}
                  </div>
                  <div className="text-[11px] text-slate-300 mt-0.5">
                    Escala: {SCALE_LABELS[comparisonResult.second_scale]} ({comparisonResult.second_scale})
                  </div>
                </div>
              </div>

              {/* Common Properties */}
              <div className="p-3.5 rounded-lg bg-slate-900 border border-slate-800 space-y-2">
                <div className="font-bold text-slate-200">
                  Propiedades en Común ({Object.keys(comparisonResult.common_properties).length})
                </div>
                {Object.keys(comparisonResult.common_properties).length === 0 ? (
                  <div className="text-slate-400 text-[11px]">
                    No comparten claves de propiedad idénticas.
                  </div>
                ) : (
                  <div className="overflow-x-auto border border-slate-800 rounded">
                    <table className="w-full text-left border-collapse text-[11px]">
                      <thead className="bg-slate-950 text-slate-400">
                        <tr>
                          <th className="py-2 px-3">Propiedad</th>
                          <th className="py-2 px-3">{comparisonResult.first}</th>
                          <th className="py-2 px-3">{comparisonResult.second}</th>
                          <th className="py-2 px-3">Coincidencia</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800">
                        {Object.entries(comparisonResult.common_properties).map(([key, row]) => (
                          <tr key={key}>
                            <td className="py-2 px-3 text-slate-300 font-semibold">{key}</td>
                            <td className="py-2 px-3 text-amber-300">{String(row.first)}</td>
                            <td className="py-2 px-3 text-cyan-300">{String(row.second)}</td>
                            <td className="py-2 px-3">
                              <span
                                className={
                                  row.equal ? 'text-emerald-300 font-bold' : 'text-rose-300'
                                }
                              >
                                {row.equal ? 'Equivalente' : 'Diferente'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Direct Energy Comparisons */}
              <div className="p-3.5 rounded-lg bg-slate-900 border border-slate-800 space-y-2">
                <div className="font-bold text-amber-300">
                  Comparaciones Energéticas Directas ({comparisonResult.energy_comparisons.length})
                </div>
                {comparisonResult.energy_comparisons.length === 0 ? (
                  <div className="text-slate-400 text-[11px]">
                    Sin registros energéticos con igual tipo y unidad entre ambas estructuras (puedes añadir energías homologables en la pestaña Grafo Multiescala).
                  </div>
                ) : (
                  <div className="overflow-x-auto border border-slate-800 rounded">
                    <table className="w-full text-left border-collapse text-[11px]">
                      <thead className="bg-slate-950 text-slate-400">
                        <tr>
                          <th className="py-2 px-3">Tipo de Energía</th>
                          <th className="py-2 px-3">Unidad</th>
                          <th className="py-2 px-3">{comparisonResult.first}</th>
                          <th className="py-2 px-3">{comparisonResult.second}</th>
                          <th className="py-2 px-3">Diferencia (1 − 2)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800">
                        {comparisonResult.energy_comparisons.map((ec, idx) => (
                          <tr key={idx}>
                            <td className="py-2 px-3 font-semibold text-slate-200">
                              {ec.energy_type}
                            </td>
                            <td className="py-2 px-3 text-slate-400">{ec.unit}</td>
                            <td className="py-2 px-3 text-amber-300">{ec.first.toFixed(4)}</td>
                            <td className="py-2 px-3 text-cyan-300">{ec.second.toFixed(4)}</td>
                            <td className="py-2 px-3 font-bold text-emerald-300">
                              {ec.difference >= 0 ? `+${ec.difference.toFixed(4)}` : ec.difference.toFixed(4)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: AUDIT HISTORY */}
      {activeTab === 'historial' && (
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3 font-mono text-xs tabular-nums">
          <div className="font-bold text-cyan-300 border-b border-slate-800 pb-2">
            Registro Inmutable de Modificaciones ({historyList.length})
          </div>
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {historyList.map((mod) => (
              <div
                key={mod.modification_id}
                className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-amber-300">{mod.operation}</span>
                  <span className="text-[11px] text-slate-400">
                    Objetivo: {mod.target_id.slice(0, 12)}… ·{' '}
                    {new Date(mod.timestamp * 1000).toLocaleTimeString()}
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px]">
                  <div className="p-2 rounded bg-slate-950 border border-slate-800 text-slate-400 overflow-x-auto">
                    <div className="text-slate-500 mb-0.5">Estado previo:</div>
                    <pre className="whitespace-pre-wrap break-all">
                      {JSON.stringify(mod.previous_state)}
                    </pre>
                  </div>
                  <div className="p-2 rounded bg-slate-950 border border-slate-800 text-slate-300 overflow-x-auto">
                    <div className="text-slate-500 mb-0.5">Estado nuevo:</div>
                    <pre className="whitespace-pre-wrap break-all">
                      {JSON.stringify(mod.new_state)}
                    </pre>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: JSON REPORT */}
      {activeTab === 'informe' && (
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3 font-mono text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold text-slate-200">
              engine.export_json() — Grafo Multiescala Completo
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyJson}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 cursor-pointer whitespace-nowrap shrink-0"
              >
                {copiedJson ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Copiar JSON</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleDownloadJson}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-amber-300 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Descargar .json</span>
              </button>
            </div>
          </div>

          <pre className="max-h-72 overflow-y-auto p-3 rounded-lg bg-slate-900 border border-slate-800 text-[11px] text-slate-300 leading-relaxed">
            {jsonReport}
          </pre>
        </div>
      )}
    </section>
  );
};
