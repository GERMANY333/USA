import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import {
  MolecularChemistryEngine,
  MolecularValidator,
  Molecule,
  globalPhotonicChemistry,
} from '../engine/molecularChemistryEngine';
import {
  Network,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  RefreshCw,
  PinOff,
  Link2,
  MousePointer,
  CheckCircle2,
  XCircle,
  Search,
  X,
  Zap,
  ChevronLeft,
  ChevronRight,
  Route,
  Crosshair,
  Filter,
} from 'lucide-react';

interface MolecularGraphVisualizerProps {
  chemistryEngine?: MolecularChemistryEngine;
  initialMoleculeName?: string;
}

interface SimNode extends d3.SimulationNodeDatum {
  id: string;
  indexNum: number;
  element: string;
  charge: number;
  isotope: number | null;
  degreeOrder: number;
}

interface SimLink extends d3.SimulationLinkDatum<SimNode> {
  bondIndex: number;
  order: 1 | 2 | 3;
}

interface AtomEnergyInfo {
  indexNum: number;
  element: string;
  charge: number;
  isotope: number | null;
  degreeOrder: number;
  maxBondOrder: number;
  totalEnergyEv: number;
  bondEnergyEv: number;
  electronegativityEv: number;
  chargeStrainEv: number;
}

interface CriticalPathResult {
  atomPath: number[];
  bondPath: number[];
  totalPathEnergyEv: number;
  maxBondOrderInPath: number;
  sourceIdx: number | null;
  targetIdx: number | null;
  summary: string;
}

interface HoveredAtomTooltip {
  indexNum: number;
  element: string;
  elementLabel: string;
  charge: number;
  isotope: number | null;
  energyEv: number;
  bondCount: number;
  x: number;
  y: number;
}

const ELEMENT_PALETTE: Record<string, { stroke: string; text: string; label: string; radius: number }> = {
  H: { stroke: '#e2e8f0', text: '#f8fafc', label: 'Hidrógeno', radius: 18 },
  C: { stroke: '#38bdf8', text: '#7dd3fc', label: 'Carbono', radius: 25 },
  N: { stroke: '#818cf8', text: '#a5b4fc', label: 'Nitrógeno', radius: 25 },
  O: { stroke: '#fb7185', text: '#fda4af', label: 'Oxígeno', radius: 25 },
  F: { stroke: '#34d399', text: '#6ee7b7', label: 'Flúor', radius: 23 },
  P: { stroke: '#fb923c', text: '#fdba74', label: 'Fósforo', radius: 27 },
  S: { stroke: '#facc15', text: '#fde047', label: 'Azufre', radius: 27 },
  Cl: { stroke: '#4ade80', text: '#86efac', label: 'Cloro', radius: 26 },
  Br: { stroke: '#f97316', text: '#fdba74', label: 'Bromo', radius: 27 },
  I: { stroke: '#c084fc', text: '#d8b4fe', label: 'Yodo', radius: 28 },
};

const PAULING_ELECTRONEGATIVITY: Record<string, number> = {
  H: 2.2,
  C: 2.55,
  N: 3.04,
  O: 3.44,
  F: 3.98,
  P: 2.19,
  S: 2.58,
  Cl: 3.16,
  Br: 2.96,
  I: 2.66,
};

function getElementStyle(element: string) {
  return (
    ELEMENT_PALETTE[element] ?? {
      stroke: '#94a3b8',
      text: '#e2e8f0',
      label: element,
      radius: 24,
    }
  );
}

function computeAtomEnergies(molecule: Molecule | null): AtomEnergyInfo[] {
  if (!molecule) return [];

  return molecule.atoms.map((atom, idx) => {
    let degreeOrder = 0;
    let maxBondOrder = 0;
    let bondEnergyEv = 0;

    for (const bond of molecule.bonds) {
      if (bond.atom_a === idx || bond.atom_b === idx) {
        degreeOrder += bond.order;
        if (bond.order > maxBondOrder) maxBondOrder = bond.order;
        bondEnergyEv += bond.order === 3 ? 4.45 : bond.order === 2 ? 3.2 : 1.8;
      }
    }

    const electronegativity = PAULING_ELECTRONEGATIVITY[atom.element] ?? 2.2;
    const electronegativityEv = electronegativity * 0.55;
    const chargeStrainEv = Math.abs(atom.charge) * 2.4;
    const totalEnergyEv = Number((bondEnergyEv + electronegativityEv + chargeStrainEv).toFixed(2));

    return {
      indexNum: idx,
      element: atom.element,
      charge: atom.charge,
      isotope: atom.isotope,
      degreeOrder,
      maxBondOrder,
      totalEnergyEv,
      bondEnergyEv: Number(bondEnergyEv.toFixed(2)),
      electronegativityEv: Number(electronegativityEv.toFixed(2)),
      chargeStrainEv: Number(chargeStrainEv.toFixed(2)),
    };
  });
}

function findOptimalPathBetween(
  molecule: Molecule,
  energies: AtomEnergyInfo[],
  startIdx: number,
  endIdx: number
): { atomPath: number[]; bondPath: number[]; score: number; maxOrder: number } | null {
  const n = molecule.atoms.length;
  if (startIdx < 0 || startIdx >= n || endIdx < 0 || endIdx >= n) return null;
  if (startIdx === endIdx) {
    return { atomPath: [startIdx], bondPath: [], score: energies[startIdx]?.totalEnergyEv ?? 0, maxOrder: 0 };
  }

  // Adjacency list with energetic bond weights
  const adj: Array<Array<{ to: number; bondIdx: number; order: number; weight: number }>> = Array.from(
    { length: n },
    () => []
  );

  molecule.bonds.forEach((b, bondIdx) => {
    if (b.atom_a >= 0 && b.atom_a < n && b.atom_b >= 0 && b.atom_b < n) {
      const baseBondEv = b.order === 3 ? 8.9 : b.order === 2 ? 6.4 : 3.6;
      const endpointBoost = 0.35 * ((energies[b.atom_a]?.totalEnergyEv ?? 0) + (energies[b.atom_b]?.totalEnergyEv ?? 0));
      const weight = baseBondEv + endpointBoost;
      adj[b.atom_a].push({ to: b.atom_b, bondIdx, order: b.order, weight });
      adj[b.atom_b].push({ to: b.atom_a, bondIdx, order: b.order, weight });
    }
  });

  // Exact highest-energy simple path search for small/medium graphs, shortest-hop fallback for large graphs
  if (n <= 20) {
    let best: { atomPath: number[]; bondPath: number[]; score: number; maxOrder: number } | null = null;
    const visited = new Array<boolean>(n).fill(false);
    visited[startIdx] = true;

    const dfs = (
      curr: number,
      atomPath: number[],
      bondPath: number[],
      score: number,
      maxOrder: number
    ) => {
      if (curr === endIdx) {
        if (
          !best ||
          score > best.score + 0.01 ||
          (Math.abs(score - best.score) <= 0.01 && atomPath.length < best.atomPath.length)
        ) {
          best = {
            atomPath: [...atomPath],
            bondPath: [...bondPath],
            score,
            maxOrder,
          };
        }
        return;
      }

      for (const edge of adj[curr]) {
        if (!visited[edge.to]) {
          visited[edge.to] = true;
          atomPath.push(edge.to);
          bondPath.push(edge.bondIdx);
          dfs(
            edge.to,
            atomPath,
            bondPath,
            score + edge.weight,
            Math.max(maxOrder, edge.order)
          );
          bondPath.pop();
          atomPath.pop();
          visited[edge.to] = false;
        }
      }
    };

    dfs(startIdx, [startIdx], [], 0, 0);
    return best;
  }

  // BFS fallback for very large molecular graphs
  const parent = new Array<{ prev: number; bondIdx: number; order: number; weight: number } | null>(n).fill(null);
  const visited = new Array<boolean>(n).fill(false);
  const queue: number[] = [startIdx];
  visited[startIdx] = true;

  while (queue.length > 0) {
    const curr = queue.shift()!;
    if (curr === endIdx) break;
    const sortedEdges = [...adj[curr]].sort((a, b) => b.weight - a.weight);
    for (const edge of sortedEdges) {
      if (!visited[edge.to]) {
        visited[edge.to] = true;
        parent[edge.to] = { prev: curr, bondIdx: edge.bondIdx, order: edge.order, weight: edge.weight };
        queue.push(edge.to);
      }
    }
  }

  if (!visited[endIdx]) return null;
  const atomPath: number[] = [];
  const bondPath: number[] = [];
  let score = 0;
  let maxOrder = 0;
  let cursor: number | null = endIdx;
  while (cursor !== null) {
    atomPath.push(cursor);
    const p = parent[cursor];
    if (!p) break;
    bondPath.push(p.bondIdx);
    score += p.weight;
    maxOrder = Math.max(maxOrder, p.order);
    cursor = p.prev;
  }
  atomPath.reverse();
  bondPath.reverse();
  return { atomPath, bondPath, score, maxOrder };
}

function computeCriticalPath(
  molecule: Molecule | null,
  energies: AtomEnergyInfo[],
  highEnergyIndices: number[],
  manualSourceIdx: number | null,
  manualTargetIdx: number | null
): CriticalPathResult {
  if (!molecule || molecule.atoms.length === 0) {
    return {
      atomPath: [],
      bondPath: [],
      totalPathEnergyEv: 0,
      maxBondOrderInPath: 0,
      sourceIdx: null,
      targetIdx: null,
      summary: 'Sin átomos disponibles',
    };
  }

  const sortedByEnergy = [...energies].sort((a, b) => b.totalEnergyEv - a.totalEnergyEv);

  // Determine source & target
  let sourceIdx = manualSourceIdx;
  let targetIdx = manualTargetIdx;

  if (sourceIdx !== null && (sourceIdx < 0 || sourceIdx >= molecule.atoms.length)) sourceIdx = null;
  if (targetIdx !== null && (targetIdx < 0 || targetIdx >= molecule.atoms.length)) targetIdx = null;

  if (sourceIdx !== null && targetIdx !== null && sourceIdx !== targetIdx) {
    const found = findOptimalPathBetween(molecule, energies, sourceIdx, targetIdx);
    if (found) {
      const labelStr = found.atomPath
        .map((idx) => `[${idx}] ${molecule.atoms[idx]?.element ?? '?'}`)
        .join(' → ');
      return {
        atomPath: found.atomPath,
        bondPath: found.bondPath,
        totalPathEnergyEv: Number(found.score.toFixed(2)),
        maxBondOrderInPath: found.maxOrder,
        sourceIdx,
        targetIdx,
        summary: labelStr,
      };
    }
  }

  // Auto mode or single endpoint selected: evaluate candidate high-energy pairs
  const candidates =
    highEnergyIndices.length >= 2
      ? highEnergyIndices.slice(0, 8)
      : sortedByEnergy.slice(0, Math.min(6, sortedByEnergy.length)).map((e) => e.indexNum);

  if (sourceIdx !== null && candidates.length >= 1) {
    let bestRes: { s: number; t: number; res: NonNullable<ReturnType<typeof findOptimalPathBetween>> } | null = null;
    for (const peer of candidates) {
      if (peer === sourceIdx) continue;
      const found = findOptimalPathBetween(molecule, energies, sourceIdx, peer);
      if (found && (!bestRes || found.score > bestRes.res.score)) {
        bestRes = { s: sourceIdx, t: peer, res: found };
      }
    }
    if (bestRes) {
      const labelStr = bestRes.res.atomPath
        .map((idx) => `[${idx}] ${molecule.atoms[idx]?.element ?? '?'}`)
        .join(' → ');
      return {
        atomPath: bestRes.res.atomPath,
        bondPath: bestRes.res.bondPath,
        totalPathEnergyEv: Number(bestRes.res.score.toFixed(2)),
        maxBondOrderInPath: bestRes.res.maxOrder,
        sourceIdx: bestRes.s,
        targetIdx: bestRes.t,
        summary: labelStr,
      };
    }
  }

  let globalBest: { s: number; t: number; res: NonNullable<ReturnType<typeof findOptimalPathBetween>> } | null = null;
  for (let i = 0; i < candidates.length; i++) {
    for (let j = i + 1; j < candidates.length; j++) {
      const u = candidates[i];
      const v = candidates[j];
      const found = findOptimalPathBetween(molecule, energies, u, v);
      if (found && (!globalBest || found.score > globalBest.res.score)) {
        globalBest = { s: u, t: v, res: found };
      }
    }
  }

  if (globalBest) {
    const labelStr = globalBest.res.atomPath
      .map((idx) => `[${idx}] ${molecule.atoms[idx]?.element ?? '?'}`)
      .join(' → ');
    return {
      atomPath: globalBest.res.atomPath,
      bondPath: globalBest.res.bondPath,
      totalPathEnergyEv: Number(globalBest.res.score.toFixed(2)),
      maxBondOrderInPath: globalBest.res.maxOrder,
      sourceIdx: globalBest.s,
      targetIdx: globalBest.t,
      summary: labelStr,
    };
  }

  const topAtom = sortedByEnergy[0];
  return {
    atomPath: topAtom ? [topAtom.indexNum] : [],
    bondPath: [],
    totalPathEnergyEv: topAtom?.totalEnergyEv ?? 0,
    maxBondOrderInPath: topAtom?.maxBondOrder ?? 0,
    sourceIdx: topAtom?.indexNum ?? null,
    targetIdx: null,
    summary: topAtom ? `[${topAtom.indexNum}] ${topAtom.element} (nodo aislado)` : 'Sin ruta',
  };
}

export const MolecularGraphVisualizer: React.FC<MolecularGraphVisualizerProps> = ({
  chemistryEngine = globalPhotonicChemistry.chemistry,
  initialMoleculeName,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const canvasWrapperRef = useRef<HTMLDivElement | null>(null);
  const zoomBehaviorRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const simulationRef = useRef<d3.Simulation<SimNode, SimLink> | null>(null);

  const [engineTick, setEngineTick] = useState<number>(0);
  const [selectedName, setSelectedName] = useState<string>(
    () =>
      initialMoleculeName ??
      (chemistryEngine.molecules.has('AcidoSulfurico_H2SO4')
        ? 'AcidoSulfurico_H2SO4'
        : Array.from(chemistryEngine.molecules.keys())[0] ?? 'Metano')
  );
  const [interactionMode, setInteractionMode] = useState<'inspect' | 'bond'>('inspect');
  const [pendingBondOrder, setPendingBondOrder] = useState<1 | 2 | 3>(1);
  const [bondStartIdx, setBondStartIdx] = useState<number | null>(null);
  const [pinOnDrag, setPinOnDrag] = useState<boolean>(true);
  const [chargeScale, setChargeScale] = useState<number>(-340);
  const [zoomPercent, setZoomPercent] = useState<number>(100);
  const [selectedAtomIdx, setSelectedAtomIdx] = useState<number | null>(0);
  const [selectedBondIdx, setSelectedBondIdx] = useState<number | null>(null);
  const [hoveredTooltip, setHoveredTooltip] = useState<HoveredAtomTooltip | null>(null);
  const [actionMsg, setActionMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // Search, Filtering, Energy Threshold & Critical Path State
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [elementFilter, setElementFilter] = useState<string>('ALL');
  const [viewFilter, setViewFilter] = useState<'all' | 'high_energy' | 'critical_path'>('all');
  const [energyThresholdEv, setEnergyThresholdEv] = useState<number>(4.8);
  const [pathSourceIdx, setPathSourceIdx] = useState<number | null>(null);
  const [pathTargetIdx, setPathTargetIdx] = useState<number | null>(null);
  const [highEnergyCursor, setHighEnergyCursor] = useState<number>(0);

  // Sync automatically whenever MolecularChemistryEngine mutates
  useEffect(() => {
    return chemistryEngine.subscribe(() => {
      setEngineTick((v) => v + 1);
    });
  }, [chemistryEngine]);

  const moleculeNames = useMemo(() => {
    void engineTick;
    return Array.from(chemistryEngine.molecules.keys());
  }, [chemistryEngine, engineTick]);

  const activeMolecule: Molecule | null = useMemo(() => {
    void engineTick;
    return chemistryEngine.molecules.get(selectedName) ?? null;
  }, [chemistryEngine, selectedName, engineTick]);

  const validation = useMemo(() => {
    if (!activeMolecule) return { valid: false, message: 'Sin molécula seleccionada' };
    const [valid, message] = MolecularValidator.validate_graph(activeMolecule);
    return { valid, message };
  }, [activeMolecule]);

  // Atom Energies
  const atomEnergies = useMemo(() => computeAtomEnergies(activeMolecule), [activeMolecule]);

  const availableElements = useMemo(() => {
    if (!activeMolecule) return [];
    return Array.from(new Set(activeMolecule.atoms.map((a) => a.element)));
  }, [activeMolecule]);

  // High-energy nodes sorted descending by structural energy (eV)
  const highEnergyNodes = useMemo(() => {
    return [...atomEnergies]
      .filter((a) => a.totalEnergyEv >= energyThresholdEv)
      .sort((a, b) => b.totalEnergyEv - a.totalEnergyEv);
  }, [atomEnergies, energyThresholdEv]);

  const highEnergyIndexSet = useMemo(
    () => new Set(highEnergyNodes.map((n) => n.indexNum)),
    [highEnergyNodes]
  );

  // Compute Critical Path across high-energy atoms (or user-selected endpoints)
  const criticalPath = useMemo(() => {
    return computeCriticalPath(
      activeMolecule,
      atomEnergies,
      highEnergyNodes.map((n) => n.indexNum),
      pathSourceIdx,
      pathTargetIdx
    );
  }, [activeMolecule, atomEnergies, highEnergyNodes, pathSourceIdx, pathTargetIdx]);

  const criticalAtomSet = useMemo(() => new Set(criticalPath.atomPath), [criticalPath]);
  const criticalBondSet = useMemo(() => new Set(criticalPath.bondPath), [criticalPath]);

  // Search & Filter matching atoms
  const matchedAtoms = useMemo(() => {
    if (!activeMolecule) return [];
    const q = searchQuery.trim().toLowerCase();

    return atomEnergies.filter((info) => {
      if (elementFilter !== 'ALL' && info.element !== elementFilter) return false;
      if (viewFilter === 'high_energy' && info.totalEnergyEv < energyThresholdEv) return false;
      if (viewFilter === 'critical_path' && !criticalAtomSet.has(info.indexNum)) return false;

      if (!q) return true;

      const label = getElementStyle(info.element).label.toLowerCase();
      const idxStr = String(info.indexNum);
      const bracketIdx = `[${info.indexNum}]`;
      const isoStr = info.isotope ? `${info.isotope}` : '';
      const isoCombo = info.isotope ? `${info.isotope}${info.element.toLowerCase()}` : '';
      const chargeStr = info.charge > 0 ? `+${info.charge}` : `${info.charge}`;

      return (
        info.element.toLowerCase().includes(q) ||
        label.includes(q) ||
        idxStr === q ||
        bracketIdx.includes(q) ||
        (isoStr && isoStr.includes(q)) ||
        (isoCombo && isoCombo.includes(q)) ||
        (info.charge !== 0 && chargeStr.includes(q)) ||
        (q === 'alta' && info.totalEnergyEv >= energyThresholdEv)
      );
    });
  }, [
    activeMolecule,
    atomEnergies,
    searchQuery,
    elementFilter,
    viewFilter,
    energyThresholdEv,
    criticalAtomSet,
  ]);

  const matchedAtomSet = useMemo(() => new Set(matchedAtoms.map((m) => m.indexNum)), [matchedAtoms]);
  const isFilterActive =
    searchQuery.trim().length > 0 || elementFilter !== 'ALL' || viewFilter !== 'all';

  // Camera pan helper to center a target atom smoothly in the D3 SVG viewport
  const focusAtomOnCanvas = useCallback((atomIndex: number) => {
    const svgEl = svgRef.current;
    const zoom = zoomBehaviorRef.current;
    const sim = simulationRef.current;
    if (!svgEl || !zoom || !sim) return;

    const targetNode = sim.nodes().find((n) => n.indexNum === atomIndex);
    if (!targetNode || targetNode.x === undefined || targetNode.y === undefined) return;

    const width = 760;
    const height = 430;
    const currentTransform = d3.zoomTransform(svgEl);
    const targetScale = Math.max(currentTransform.k, 1.35);
    const tx = width / 2 - targetNode.x * targetScale;
    const ty = height / 2 - targetNode.y * targetScale;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const sel = d3.select(svgEl);
    if (prefersReducedMotion) {
      sel.call(zoom.transform, d3.zoomIdentity.translate(tx, ty).scale(targetScale));
    } else {
      sel
        .transition()
        .duration(220)
        .call(zoom.transform, d3.zoomIdentity.translate(tx, ty).scale(targetScale));
    }
  }, []);

  const handleNavigateHighEnergy = (direction: -1 | 1) => {
    if (highEnergyNodes.length === 0) return;
    const nextIdx = (highEnergyCursor + direction + highEnergyNodes.length) % highEnergyNodes.length;
    setHighEnergyCursor(nextIdx);
    const targetAtom = highEnergyNodes[nextIdx];
    setSelectedAtomIdx(targetAtom.indexNum);
    setSelectedBondIdx(null);
    focusAtomOnCanvas(targetAtom.indexNum);
  };

  const handleJumpToAtom = (atomIdx: number) => {
    setSelectedAtomIdx(atomIdx);
    setSelectedBondIdx(null);
    const hePos = highEnergyNodes.findIndex((n) => n.indexNum === atomIdx);
    if (hePos >= 0) setHighEnergyCursor(hePos);
    focusAtomOnCanvas(atomIdx);
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setElementFilter('ALL');
    setViewFilter('all');
  };

  // Keep refs to callbacks/mode so D3 click handlers always see current UI settings
  const modeRef = useRef(interactionMode);
  modeRef.current = interactionMode;
  const bondOrderRef = useRef(pendingBondOrder);
  bondOrderRef.current = pendingBondOrder;
  const bondStartRef = useRef(bondStartIdx);
  bondStartRef.current = bondStartIdx;
  const pinOnDragRef = useRef(pinOnDrag);
  pinOnDragRef.current = pinOnDrag;
  const atomEnergiesRef = useRef(atomEnergies);
  atomEnergiesRef.current = atomEnergies;

  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl || !activeMolecule) return;

    const width = 760;
    const height = 430;

    const svg = d3.select(svgEl);
    svg.selectAll('*').remove();

    // Defs: lab grid pattern
    const defs = svg.append('defs');
    const pattern = defs
      .append('pattern')
      .attr('id', 'd3-mol-grid')
      .attr('width', 32)
      .attr('height', 32)
      .attr('patternUnits', 'userSpaceOnUse');
    pattern
      .append('path')
      .attr('d', 'M 32 0 L 0 0 0 32')
      .attr('fill', 'none')
      .attr('stroke', '#1e293b')
      .attr('stroke-width', 0.8);

    svg
      .append('rect')
      .attr('width', width)
      .attr('height', height)
      .attr('fill', 'url(#d3-mol-grid)');

    const viewport = svg.append('g').attr('class', 'd3-zoom-viewport');

    // Compute per-atom bond order sum
    const degreeOrder = new Array<number>(activeMolecule.atoms.length).fill(0);
    activeMolecule.bonds.forEach((b) => {
      if (b.atom_a >= 0 && b.atom_a < degreeOrder.length) degreeOrder[b.atom_a] += b.order;
      if (b.atom_b >= 0 && b.atom_b < degreeOrder.length) degreeOrder[b.atom_b] += b.order;
    });

    const nodes: SimNode[] = activeMolecule.atoms.map((atom, idx) => {
      const angle = (2 * Math.PI * idx) / Math.max(1, activeMolecule.atoms.length);
      const r = atom.element === 'H' ? 125 : 65;
      return {
        id: String(idx),
        indexNum: idx,
        element: atom.element,
        charge: atom.charge,
        isotope: atom.isotope,
        degreeOrder: degreeOrder[idx] ?? 0,
        x: width / 2 + r * Math.cos(angle),
        y: height / 2 + r * Math.sin(angle),
      };
    });

    const links: SimLink[] = activeMolecule.bonds
      .filter(
        (b) =>
          b.atom_a >= 0 &&
          b.atom_a < nodes.length &&
          b.atom_b >= 0 &&
          b.atom_b < nodes.length
      )
      .map((bond, idx) => ({
        source: String(bond.atom_a),
        target: String(bond.atom_b),
        bondIndex: idx,
        order: bond.order,
      }));

    // Zoom & Pan behavior
    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.45, 3.2])
      .on('zoom', (event) => {
        viewport.attr('transform', event.transform.toString());
        setZoomPercent(Math.round(event.transform.k * 100));
      });
    svg.call(zoom);
    zoomBehaviorRef.current = zoom;

    // Force Simulation
    const simulation = d3
      .forceSimulation<SimNode>(nodes)
      .force(
        'link',
        d3
          .forceLink<SimNode, SimLink>(links)
          .id((d) => d.id)
          .distance((d) => (d.order === 3 ? 72 : d.order === 2 ? 84 : 96))
          .strength(0.92)
      )
      .force('charge', d3.forceManyBody().strength(chargeScale))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force(
        'collide',
        d3.forceCollide<SimNode>().radius((d) => getElementStyle(d.element).radius + 14)
      );

    simulationRef.current = simulation;

    // Links group (critical-path aura + parallel covalent strokes)
    const linkGroup = viewport
      .append('g')
      .attr('class', 'd3-bonds-layer')
      .selectAll<SVGGElement, SimLink>('g.bond-group')
      .data(links)
      .join('g')
      .attr('class', 'bond-group')
      .style('cursor', 'pointer')
      .on('click', (event, d) => {
        event.stopPropagation();
        setSelectedBondIdx(d.bondIndex);
        setSelectedAtomIdx(null);
      });

    // Invisible wide hit stroke for easy clicking
    linkGroup
      .append('line')
      .attr('class', 'bond-hit')
      .attr('stroke', 'transparent')
      .attr('stroke-width', 16);

    // Critical path glow underlay line
    linkGroup
      .append('line')
      .attr('class', 'bond-critical-halo')
      .attr('stroke', 'transparent')
      .attr('stroke-width', 10)
      .attr('stroke-linecap', 'round');

    // Critical path centerline trace
    linkGroup
      .append('line')
      .attr('class', 'bond-critical-trace')
      .attr('stroke', 'transparent')
      .attr('stroke-width', 2.2)
      .attr('stroke-dasharray', '6 4')
      .attr('stroke-linecap', 'round');

    // Parallel strokes for bond order 1, 2, or 3
    linkGroup.each(function (d) {
      const g = d3.select(this);
      const offsets = d.order === 1 ? [0] : d.order === 2 ? [-4.2, 4.2] : [-6.2, 0, 6.2];
      offsets.forEach((off, strokeIdx) => {
        g.append('line')
          .attr('class', `bond-stroke bond-stroke-${strokeIdx}`)
          .attr('data-offset', off)
          .attr('stroke', d.order === 3 ? '#fbbf24' : d.order === 2 ? '#38bdf8' : '#64748b')
          .attr('stroke-width', d.order === 1 ? 2.6 : 2.1)
          .attr('stroke-linecap', 'round');
      });
    });

    // Order badge at bond midpoint for clarity
    linkGroup
      .append('text')
      .attr('class', 'bond-order-label')
      .attr('text-anchor', 'middle')
      .attr('dy', -7)
      .attr('fill', '#94a3b8')
      .attr('font-size', '10px')
      .attr('font-family', 'monospace')
      .text((d) => (d.order > 1 ? `×${d.order}` : ''));

    // Drag behavior
    const drag = d3
      .drag<SVGGElement, SimNode>()
      .on('start', (event, d) => {
        if (!event.active) simulation.alphaTarget(0.28).restart();
        d.fx = d.x;
        d.fy = d.y;
      })
      .on('drag', (event, d) => {
        d.fx = event.x;
        d.fy = event.y;
      })
      .on('end', (event, d) => {
        if (!event.active) simulation.alphaTarget(0);
        if (!pinOnDragRef.current) {
          d.fx = null;
          d.fy = null;
        }
      });

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const updateTooltipPosition = (event: MouseEvent, d: SimNode) => {
      const wrapper = canvasWrapperRef.current;
      const engineMol = chemistryEngine.molecules.get(activeMolecule.name) ?? activeMolecule;
      const engineAtom = engineMol.atoms[d.indexNum];
      if (!wrapper || !engineAtom) return;

      const rect = wrapper.getBoundingClientRect();
      const relX = event.clientX - rect.left;
      const relY = event.clientY - rect.top;
      const energyInfo = atomEnergiesRef.current.find((item) => item.indexNum === d.indexNum);
      const bondCount = engineMol.bonds.filter(
        (b) => b.atom_a === d.indexNum || b.atom_b === d.indexNum
      ).length;

      setHoveredTooltip({
        indexNum: d.indexNum,
        element: engineAtom.element,
        elementLabel: getElementStyle(engineAtom.element).label,
        charge: engineAtom.charge,
        isotope: engineAtom.isotope,
        energyEv: energyInfo?.totalEnergyEv ?? 0,
        bondCount,
        x: relX,
        y: relY,
      });
    };

    // Nodes group
    const nodeGroup = viewport
      .append('g')
      .attr('class', 'd3-atoms-layer')
      .selectAll<SVGGElement, SimNode>('g.atom-node')
      .data(nodes)
      .join('g')
      .attr('class', 'atom-node')
      .style('cursor', 'grab')
      .call(drag)
      .on('mouseenter', function (event, d) {
        const nodeSel = d3.select(this);
        nodeSel.raise();
        const visualSel = nodeSel.select<SVGGElement>('g.atom-visual');
        const coreSel = nodeSel.select<SVGCircleElement>('circle.atom-core');

        if (prefersReducedMotion) {
          visualSel.attr('transform', 'scale(1.2)');
          coreSel.attr('stroke-width', 3.2);
        } else {
          visualSel
            .interrupt()
            .transition()
            .duration(150)
            .ease(d3.easeCubicOut)
            .attr('transform', 'scale(1.22)');
          coreSel.interrupt().transition().duration(150).attr('stroke-width', 3.2);
        }

        updateTooltipPosition(event as MouseEvent, d);
      })
      .on('mousemove', function (event, d) {
        updateTooltipPosition(event as MouseEvent, d);
      })
      .on('mouseleave', function () {
        const nodeSel = d3.select(this);
        const visualSel = nodeSel.select<SVGGElement>('g.atom-visual');
        const coreSel = nodeSel.select<SVGCircleElement>('circle.atom-core');

        if (prefersReducedMotion) {
          visualSel.attr('transform', 'scale(1)');
          coreSel.attr('stroke-width', 2.2);
        } else {
          visualSel
            .interrupt()
            .transition()
            .duration(160)
            .ease(d3.easeCubicOut)
            .attr('transform', 'scale(1)');
          coreSel.interrupt().transition().duration(160).attr('stroke-width', 2.2);
        }

        setHoveredTooltip(null);
      })
      .on('click', (event, d) => {
        event.stopPropagation();
        if (modeRef.current === 'bond') {
          const start = bondStartRef.current;
          if (start === null) {
            setBondStartIdx(d.indexNum);
            setActionMsg({
              ok: true,
              text: `Átomo origen [${d.indexNum}] ${d.element} seleccionado. Haz clic en otro átomo para enlazar.`,
            });
          } else {
            const res = chemistryEngine.add_bond_to_molecule(
              activeMolecule.name,
              start,
              d.indexNum,
              bondOrderRef.current
            );
            setBondStartIdx(null);
            setActionMsg({
              ok: res.valid,
              text: res.valid
                ? `Enlace [${start}]—(${bondOrderRef.current})—[${d.indexNum}] añadido (${res.message}).`
                : `Rechazado por MolecularValidator: ${res.message}`,
            });
          }
        } else {
          setSelectedAtomIdx(d.indexNum);
          setSelectedBondIdx(null);
        }
      })
      .on('dblclick', (event, d) => {
        event.stopPropagation();
        d.fx = null;
        d.fy = null;
        simulation.alpha(0.35).restart();
      });

    // Inner visual wrapper so hover scale transforms never collide with D3 simulation translate(x,y)
    const nodeVisual = nodeGroup
      .append('g')
      .attr('class', 'atom-visual')
      .attr('transform', 'scale(1)');

    // Outer High-Energy / Critical Path halo ring
    nodeVisual
      .append('circle')
      .attr('class', 'atom-energy-ring')
      .attr('r', (d) => getElementStyle(d.element).radius + 9)
      .attr('fill', 'none')
      .attr('stroke', 'transparent')
      .attr('stroke-width', 2);

    // Selection ring
    nodeVisual
      .append('circle')
      .attr('class', 'atom-ring')
      .attr('r', (d) => getElementStyle(d.element).radius + 5)
      .attr('fill', 'none')
      .attr('stroke', 'transparent')
      .attr('stroke-width', 1.8)
      .attr('stroke-dasharray', '4 3');

    // Main atom circle
    nodeVisual
      .append('circle')
      .attr('class', 'atom-core')
      .attr('r', (d) => getElementStyle(d.element).radius)
      .attr('fill', '#0f172a')
      .attr('stroke', (d) => getElementStyle(d.element).stroke)
      .attr('stroke-width', 2.2);

    // Element + Isotope text
    nodeVisual
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '-1px')
      .attr('fill', (d) => getElementStyle(d.element).text)
      .attr('font-size', (d) => (d.element === 'H' ? '12px' : '14px'))
      .attr('font-weight', '700')
      .attr('font-family', 'monospace')
      .text((d) => (d.isotope ? `${d.isotope}${d.element}` : d.element));

    // Index & Charge subtitle
    nodeVisual
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '12px')
      .attr('fill', '#94a3b8')
      .attr('font-size', '9.5px')
      .attr('font-family', 'monospace')
      .text((d) => {
        const ch = d.charge > 0 ? `+${d.charge}` : d.charge < 0 ? `${d.charge}` : '';
        return ch ? `[${d.indexNum}] ${ch}` : `[${d.indexNum}]`;
      });

    // Energy readout label below atom for high-energy / path nodes
    nodeVisual
      .append('text')
      .attr('class', 'atom-energy-label')
      .attr('text-anchor', 'middle')
      .attr('dy', (d) => getElementStyle(d.element).radius + 20)
      .attr('fill', '#fbbf24')
      .attr('font-size', '9.5px')
      .attr('font-weight', '600')
      .attr('font-family', 'monospace')
      .text('');

    // Tick handler
    simulation.on('tick', () => {
      linkGroup.each(function (d) {
        const src = d.source as SimNode;
        const tgt = d.target as SimNode;
        const x1 = src.x ?? 0;
        const y1 = src.y ?? 0;
        const x2 = tgt.x ?? 0;
        const y2 = tgt.y ?? 0;
        const dx = x2 - x1;
        const dy = y2 - y1;
        const len = Math.sqrt(dx * dx + dy * dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;

        const g = d3.select(this);
        g.select('.bond-hit')
          .attr('x1', x1)
          .attr('y1', y1)
          .attr('x2', x2)
          .attr('y2', y2);

        g.select('.bond-critical-halo')
          .attr('x1', x1)
          .attr('y1', y1)
          .attr('x2', x2)
          .attr('y2', y2);

        g.select('.bond-critical-trace')
          .attr('x1', x1)
          .attr('y1', y1)
          .attr('x2', x2)
          .attr('y2', y2);

        g.selectAll<SVGLineElement, unknown>('.bond-stroke').each(function () {
          const off = Number(d3.select(this).attr('data-offset')) || 0;
          d3.select(this)
            .attr('x1', x1 + nx * off)
            .attr('y1', y1 + ny * off)
            .attr('x2', x2 + nx * off)
            .attr('y2', y2 + ny * off);
        });

        g.select('.bond-order-label')
          .attr('x', (x1 + x2) / 2)
          .attr('y', (y1 + y2) / 2);
      });

      nodeGroup.attr('transform', (d) => `translate(${d.x ?? 0}, ${d.y ?? 0})`);
    });

    return () => {
      simulation.stop();
      setHoveredTooltip(null);
    };
  }, [activeMolecule, chargeScale, chemistryEngine]);

  // Update visual highlights (selection, search filter, high-energy nodes, critical path) without resetting physics
  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl) return;
    const svg = d3.select(svgEl);

    const energyMap = new Map<number, AtomEnergyInfo>(atomEnergies.map((a) => [a.indexNum, a]));

    // Node opacity based on search & filtering
    svg
      .selectAll<SVGGElement, SimNode>('g.atom-node')
      .attr('opacity', (d) => {
        if (!isFilterActive) return 1;
        return matchedAtomSet.has(d.indexNum) ? 1 : 0.16;
      });

    // Selection dashed ring
    svg
      .selectAll<SVGCircleElement, SimNode>('circle.atom-ring')
      .attr('stroke', (d) => {
        if (bondStartIdx === d.indexNum) return '#f59e0b';
        if (selectedAtomIdx === d.indexNum) return '#22d3ee';
        if (criticalPath.sourceIdx === d.indexNum || criticalPath.targetIdx === d.indexNum) {
          return '#fbbf24';
        }
        return 'transparent';
      });

    // High-energy / Critical-path outer ring
    svg
      .selectAll<SVGCircleElement, SimNode>('circle.atom-energy-ring')
      .attr('stroke', (d) => {
        if (criticalAtomSet.has(d.indexNum)) return 'rgba(245, 158, 11, 0.72)';
        if (highEnergyIndexSet.has(d.indexNum)) return 'rgba(251, 113, 133, 0.45)';
        return 'transparent';
      })
      .attr('stroke-width', (d) => (criticalAtomSet.has(d.indexNum) ? 2.4 : 1.6));

    // Energy eV readout label for high-energy or critical-path or selected nodes
    svg
      .selectAll<SVGTextElement, SimNode>('text.atom-energy-label')
      .text((d) => {
        const info = energyMap.get(d.indexNum);
        if (!info) return '';
        const show =
          highEnergyIndexSet.has(d.indexNum) ||
          criticalAtomSet.has(d.indexNum) ||
          selectedAtomIdx === d.indexNum;
        if (!show) return '';
        const prefix = highEnergyIndexSet.has(d.indexNum) ? '⚡' : '';
        return `${prefix}${info.totalEnergyEv.toFixed(1)}eV`;
      })
      .attr('fill', (d) =>
        criticalAtomSet.has(d.indexNum)
          ? '#fde047'
          : highEnergyIndexSet.has(d.indexNum)
          ? '#fda4af'
          : '#7dd3fc'
      );

    // Highlight critical path bonds and dim filtered bonds
    svg.selectAll<SVGGElement, SimLink>('g.bond-group').each(function (d) {
      const g = d3.select(this);
      const srcIdx = typeof d.source === 'object' ? d.source.indexNum : Number(d.source);
      const tgtIdx = typeof d.target === 'object' ? d.target.indexNum : Number(d.target);
      const isCritical = criticalBondSet.has(d.bondIndex);

      let bondOpacity = 1;
      if (selectedBondIdx !== null && selectedBondIdx !== d.bondIndex) {
        bondOpacity = 0.35;
      } else if (isFilterActive) {
        if (viewFilter === 'critical_path') {
          bondOpacity = isCritical ? 1 : 0.14;
        } else {
          bondOpacity =
            matchedAtomSet.has(srcIdx) || matchedAtomSet.has(tgtIdx) || isCritical ? 0.95 : 0.14;
        }
      }

      g.attr('opacity', bondOpacity);

      g.select('.bond-critical-halo').attr(
        'stroke',
        isCritical ? 'rgba(245, 158, 11, 0.38)' : 'transparent'
      );
      g.select('.bond-critical-trace').attr(
        'stroke',
        isCritical ? '#fde047' : 'transparent'
      );
    });
  }, [
    atomEnergies,
    selectedAtomIdx,
    selectedBondIdx,
    bondStartIdx,
    matchedAtomSet,
    isFilterActive,
    viewFilter,
    highEnergyIndexSet,
    criticalAtomSet,
    criticalBondSet,
    criticalPath.sourceIdx,
    criticalPath.targetIdx,
  ]);

  const handleZoomBy = (factor: number) => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current)
      .transition()
      .duration(180)
      .call(zoomBehaviorRef.current.scaleBy, factor);
  };

  const handleResetZoom = () => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current)
      .transition()
      .duration(200)
      .call(zoomBehaviorRef.current.transform, d3.zoomIdentity);
  };

  const handleReleasePins = () => {
    const sim = simulationRef.current;
    if (!sim) return;
    sim.nodes().forEach((n) => {
      n.fx = null;
      n.fy = null;
    });
    sim.alpha(0.6).restart();
  };

  const handleReheat = () => {
    const sim = simulationRef.current;
    if (!sim) return;
    sim.alpha(0.8).restart();
  };

  const selectedAtom =
    activeMolecule && selectedAtomIdx !== null
      ? activeMolecule.atoms[selectedAtomIdx] ?? null
      : null;

  const selectedAtomEnergy =
    selectedAtomIdx !== null
      ? atomEnergies.find((a) => a.indexNum === selectedAtomIdx) ?? null
      : null;

  const selectedBond =
    activeMolecule && selectedBondIdx !== null
      ? activeMolecule.bonds[selectedBondIdx] ?? null
      : null;

  const selectedAtomBonds = useMemo(() => {
    if (!activeMolecule || selectedAtomIdx === null) return [];
    return activeMolecule.bonds
      .map((b, idx) => ({ ...b, idx }))
      .filter((b) => b.atom_a === selectedAtomIdx || b.atom_b === selectedAtomIdx);
  }, [activeMolecule, selectedAtomIdx]);

  return (
    <section
      id="molecular-graph-d3-visualizer-container"
      className="MolecularGraphVisualizer bg-slate-900 border border-slate-800 rounded-2xl p-6 text-slate-100 space-y-5"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-cyan-400 shrink-0">
            <Network className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg md:text-xl font-bold tracking-tight text-slate-100">
              Visualizador Interactivo D3.js — MolecularGraphVisualizer
            </h2>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mt-1 font-mono tabular-nums">
              <span>d3.forceSimulation</span>
              <span aria-hidden="true">·</span>
              <span>Búsqueda energética y rutas críticas entre átomos</span>
              <span aria-hidden="true">·</span>
              <span>Sincronizado con MolecularChemistryEngine</span>
            </div>
          </div>
        </div>

        {/* Zoom & Simulation Controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleZoomBy(1.2)}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-700 cursor-pointer whitespace-nowrap shrink-0"
            title="Acercar"
          >
            <ZoomIn className="w-3.5 h-3.5 text-cyan-400" />
            <span>Zoom +</span>
          </button>
          <button
            type="button"
            onClick={() => handleZoomBy(0.83)}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-700 cursor-pointer whitespace-nowrap shrink-0"
            title="Alejar"
          >
            <ZoomOut className="w-3.5 h-3.5 text-cyan-400" />
            <span>Zoom −</span>
          </button>
          <button
            type="button"
            onClick={handleResetZoom}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-700 cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
            <span>Centrar ({zoomPercent}%)</span>
          </button>
          <button
            type="button"
            onClick={handleReleasePins}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-950 hover:bg-slate-800 text-amber-300 border border-slate-700 cursor-pointer whitespace-nowrap shrink-0"
          >
            <PinOff className="w-3.5 h-3.5" />
            <span>Soltar Fijados</span>
          </button>
          <button
            type="button"
            onClick={handleReheat}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-mono bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Re-simular D3</span>
          </button>
        </div>
      </div>

      {/* Molecule Selector & Mode Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-950 border border-slate-800 rounded-lg">
          {moleculeNames.map((name) => {
            const mol = chemistryEngine.molecules.get(name);
            return (
              <button
                key={name}
                type="button"
                onClick={() => {
                  setSelectedName(name);
                  setSelectedAtomIdx(0);
                  setSelectedBondIdx(null);
                  setBondStartIdx(null);
                  setPathSourceIdx(null);
                  setPathTargetIdx(null);
                  setHighEnergyCursor(0);
                  setElementFilter('ALL');
                  setActionMsg(null);
                }}
                className={`px-3 py-1.5 text-xs font-mono rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  selectedName === name
                    ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/40 font-semibold'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                {name} ({mol?.formula() ?? ''})
              </button>
            );
          })}
        </div>

        {/* Mode toggle: Inspect vs Add Bond */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-slate-950 border border-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => {
                setInteractionMode('inspect');
                setBondStartIdx(null);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
                interactionMode === 'inspect'
                  ? 'bg-slate-800 text-slate-100 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <MousePointer className="w-3.5 h-3.5 text-cyan-400" />
              <span>Inspeccionar / Arrastrar</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setInteractionMode('bond');
                setBondStartIdx(null);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
                interactionMode === 'bond'
                  ? 'bg-amber-500/20 text-amber-200 border border-amber-500/40 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Link2 className="w-3.5 h-3.5 text-amber-400" />
              <span>Enlazar Átomos</span>
            </button>
          </div>

          {interactionMode === 'bond' && (
            <select
              value={pendingBondOrder}
              onChange={(e) => setPendingBondOrder(Number(e.target.value) as 1 | 2 | 3)}
              className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-amber-300"
            >
              <option value={1}>Orden 1 (Simple)</option>
              <option value={2}>Orden 2 (Doble)</option>
              <option value={3}>Orden 3 (Triple)</option>
            </select>
          )}
        </div>
      </div>

      {/* Search, Filtering & Dynamic High-Energy Node Navigator */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3 font-mono text-xs tabular-nums">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1 min-w-[230px] max-w-sm">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar átomo, índice [0], isótopo o carga..."
              aria-label="Buscar átomo en el grafo molecular"
              className="w-full bg-slate-900 border border-slate-700 focus:border-cyan-500 focus:outline-none rounded-lg pl-8 pr-8 py-1.5 text-xs text-slate-100 placeholder:text-slate-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Limpiar búsqueda"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Element Filter Buttons */}
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg">
            <span className="px-2 text-[11px] text-slate-400 flex items-center gap-1">
              <Filter className="w-3 h-3" />
              <span>Elemento:</span>
            </span>
            <button
              type="button"
              onClick={() => setElementFilter('ALL')}
              className={`px-2.5 py-1 rounded-md text-xs cursor-pointer whitespace-nowrap shrink-0 ${
                elementFilter === 'ALL'
                  ? 'bg-slate-800 text-slate-100 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Todos
            </button>
            {availableElements.map((el) => (
              <button
                key={el}
                type="button"
                onClick={() => setElementFilter(el)}
                className={`px-2.5 py-1 rounded-md text-xs cursor-pointer whitespace-nowrap shrink-0 ${
                  elementFilter === el
                    ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/40 font-semibold'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                {el}
              </button>
            ))}
          </div>

          {/* View Mode Filter */}
          <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => setViewFilter('all')}
              className={`px-2.5 py-1 rounded-md text-xs cursor-pointer whitespace-nowrap shrink-0 ${
                viewFilter === 'all'
                  ? 'bg-slate-800 text-slate-100 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Todos
            </button>
            <button
              type="button"
              onClick={() => setViewFilter('high_energy')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs cursor-pointer whitespace-nowrap shrink-0 ${
                viewFilter === 'high_energy'
                  ? 'bg-rose-500/20 text-rose-200 border border-rose-500/40 font-semibold'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              <Zap className="w-3 h-3 text-rose-400" />
              <span>Alta Energía</span>
            </button>
            <button
              type="button"
              onClick={() => setViewFilter('critical_path')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs cursor-pointer whitespace-nowrap shrink-0 ${
                viewFilter === 'critical_path'
                  ? 'bg-amber-500/20 text-amber-200 border border-amber-500/40 font-semibold'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              <Route className="w-3 h-3 text-amber-400" />
              <span>Ruta Crítica</span>
            </button>
          </div>
        </div>

        {/* High-Energy Threshold + Dynamic Node Stepping + Critical Path Selector */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-800/80">
          {/* Energy threshold slider */}
          <div className="flex items-center gap-3 min-w-[240px]">
            <label htmlFor="energy-threshold-slider" className="text-slate-400 whitespace-nowrap">
              Umbral Alta Energía:
            </label>
            <input
              id="energy-threshold-slider"
              type="range"
              min={2.0}
              max={13.0}
              step={0.2}
              value={energyThresholdEv}
              onChange={(e) => {
                setEnergyThresholdEv(Number(e.target.value));
                setHighEnergyCursor(0);
              }}
              className="w-28 accent-amber-400 cursor-pointer"
            />
            <span className="text-amber-300 font-bold w-16 text-right">
              {energyThresholdEv.toFixed(1)} eV
            </span>
          </div>

          {/* Dynamic High-Energy Navigator */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-slate-400">
              Nodos alta energía:{' '}
              <strong className="text-rose-300">{highEnergyNodes.length}</strong> /{' '}
              {activeMolecule?.atoms.length ?? 0}
            </span>
            <button
              type="button"
              disabled={highEnergyNodes.length === 0}
              onClick={() => handleNavigateHighEnergy(-1)}
              className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-slate-200 border border-slate-700 cursor-pointer whitespace-nowrap shrink-0"
            >
              <ChevronLeft className="w-3.5 h-3.5 text-amber-400" />
              <span>Anterior</span>
            </button>
            <button
              type="button"
              disabled={highEnergyNodes.length === 0}
              onClick={() => handleNavigateHighEnergy(1)}
              className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-slate-200 border border-slate-700 cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Siguiente</span>
              <ChevronRight className="w-3.5 h-3.5 text-amber-400" />
            </button>
            {isFilterActive && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="px-2.5 py-1 rounded-md bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-slate-700 cursor-pointer whitespace-nowrap shrink-0"
              >
                Limpiar filtros ({matchedAtoms.length} vis.)
              </button>
            )}
          </div>
        </div>

        {/* Quick-Jump High-Energy Nodes Strip */}
        {highEnergyNodes.length > 0 ? (
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-slate-400 mr-1">Saltar a nodo ⚡:</span>
            {highEnergyNodes.map((node) => {
              const isSelected = selectedAtomIdx === node.indexNum;
              const isInCrit = criticalAtomSet.has(node.indexNum);
              return (
                <button
                  key={node.indexNum}
                  type="button"
                  onClick={() => handleJumpToAtom(node.indexNum)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md border cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-100 font-semibold'
                      : isInCrit
                      ? 'bg-amber-500/10 border-amber-500/40 text-amber-200 hover:bg-amber-500/20'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <Crosshair className="w-3 h-3 text-amber-400" />
                  <span>
                    [{node.indexNum}] {node.element} · {node.totalEnergyEv.toFixed(2)} eV
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="text-slate-400 pt-1">
            Ningún átomo supera el umbral de {energyThresholdEv.toFixed(1)} eV. Reduce el umbral para detectar nodos de alta energía.
          </div>
        )}
      </div>

      {/* Main Split Stage: D3 Canvas (8 cols) + Inspector & Physics Controls (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* D3 Canvas */}
        <div className="lg:col-span-8 bg-slate-950 border border-slate-800 rounded-xl overflow-hidden relative flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-slate-800 text-xs font-mono tabular-nums">
            <div className="flex flex-wrap items-center gap-2 text-slate-300">
              <span className="font-bold text-cyan-300">{activeMolecule?.name ?? '—'}</span>
              <span aria-hidden="true">·</span>
              <span>{activeMolecule?.formula() ?? '—'}</span>
              <span aria-hidden="true">·</span>
              <span>
                {isFilterActive
                  ? `${matchedAtoms.length}/${activeMolecule?.atoms.length ?? 0} átomos coinciden`
                  : `${activeMolecule?.atoms.length ?? 0} átomos`}
              </span>
              <span aria-hidden="true">·</span>
              <span>{activeMolecule?.bonds.length ?? 0} enlaces</span>
            </div>
            <div
              className={`flex items-center gap-1 font-semibold ${
                validation.valid ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {validation.valid ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>✓ {validation.message}</span>
                </>
              ) : (
                <>
                  <XCircle className="w-3.5 h-3.5" />
                  <span>✖ {validation.message}</span>
                </>
              )}
            </div>
          </div>

          <div ref={canvasWrapperRef} className="relative flex-1 min-h-[430px]">
            <svg
              ref={svgRef}
              viewBox="0 0 760 430"
              className="w-full h-[430px] block cursor-crosshair select-none"
              role="img"
              aria-label={`Grafo D3.js de ${activeMolecule?.name ?? 'molécula'}`}
            />

            {hoveredTooltip && (
              <div
                role="tooltip"
                className="pointer-events-none absolute z-20 w-56 rounded-lg bg-slate-900/95 border border-cyan-500/50 px-3 py-2.5 shadow-xl font-mono text-xs tabular-nums text-slate-100 transition-opacity duration-150"
                style={{
                  left: `${Math.min(
                    Math.max(12, hoveredTooltip.x + 14),
                    Math.max(12, (canvasWrapperRef.current?.clientWidth ?? 500) - 236)
                  )}px`,
                  top: `${Math.max(12, hoveredTooltip.y - 98)}px`,
                }}
              >
                <div className="flex items-center justify-between border-b border-slate-800 pb-1.5 mb-1.5">
                  <span className="font-bold text-cyan-300">
                    {hoveredTooltip.elementLabel} ({hoveredTooltip.element})
                  </span>
                  <span className="text-slate-400">#{hoveredTooltip.indexNum}</span>
                </div>
                <div className="space-y-1 text-[11px]">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Elemento:</span>
                    <span className="text-slate-100 font-semibold">{hoveredTooltip.element}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Carga formal:</span>
                    <span
                      className={
                        hoveredTooltip.charge > 0
                          ? 'text-amber-300 font-semibold'
                          : hoveredTooltip.charge < 0
                          ? 'text-rose-300 font-semibold'
                          : 'text-slate-200'
                      }
                    >
                      {hoveredTooltip.charge > 0
                        ? `+${hoveredTooltip.charge}`
                        : hoveredTooltip.charge}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Isótopo:</span>
                    <span className="text-cyan-200 font-semibold">
                      {hoveredTooltip.isotope !== null
                        ? `${hoveredTooltip.isotope}${hoveredTooltip.element}`
                        : 'Estándar'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-1 border-t border-slate-800/80">
                    <span className="text-slate-400">Energía / Enlaces:</span>
                    <span className="text-amber-300">
                      {hoveredTooltip.energyEv.toFixed(2)} eV · {hoveredTooltip.bondCount}
                    </span>
                  </div>
                </div>
              </div>
            )}

            <div className="pointer-events-none absolute bottom-2.5 left-3 text-[11px] font-mono text-slate-400 tabular-nums">
              Pasa el cursor sobre un átomo para ver detalles · Arrastra para fijar · Doble clic para liberar ({zoomPercent}%)
            </div>
          </div>

          {/* Critical Path Telemetry Bar below canvas */}
          <div className="border-t border-slate-800 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums bg-slate-950">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-amber-300 font-semibold flex items-center gap-1">
                <Route className="w-3.5 h-3.5" />
                <span>Ruta Crítica:</span>
              </span>
              <span className="text-slate-200">{criticalPath.summary}</span>
            </div>
            <div className="flex items-center gap-3 text-slate-300">
              <span>
                Energía acumulada:{' '}
                <strong className="text-amber-300">{criticalPath.totalPathEnergyEv.toFixed(2)} eV</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>Saltos: {criticalPath.bondPath.length}</span>
            </div>
          </div>
        </div>

        {/* Right Telemetry & Physics Inspector */}
        <div className="lg:col-span-4 bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between space-y-4 text-xs font-mono tabular-nums">
          <div className="space-y-4">
            <div className="border-b border-slate-800 pb-2 font-bold text-cyan-300">
              Inspector Estructural y Rutas Críticas
            </div>

            {/* Critical Path Endpoint Config */}
            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase text-amber-300 font-semibold">
                  Trazado de Ruta Crítica
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setPathSourceIdx(null);
                    setPathTargetIdx(null);
                  }}
                  className="text-[11px] text-cyan-300 hover:text-cyan-200 cursor-pointer underline"
                >
                  Auto (Máx. Energía)
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="crit-origin-select" className="block text-[11px] text-slate-400 mb-1">
                    Átomo Origen
                  </label>
                  <select
                    id="crit-origin-select"
                    value={pathSourceIdx ?? ''}
                    onChange={(e) =>
                      setPathSourceIdx(e.target.value === '' ? null : Number(e.target.value))
                    }
                    className="w-full bg-slate-950 border border-slate-700 rounded-md px-2 py-1 text-xs text-slate-200"
                  >
                    <option value="">Auto ({criticalPath.sourceIdx ?? '—'})</option>
                    {atomEnergies.map((a) => (
                      <option key={a.indexNum} value={a.indexNum}>
                        [{a.indexNum}] {a.element} ({a.totalEnergyEv.toFixed(1)} eV)
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="crit-target-select" className="block text-[11px] text-slate-400 mb-1">
                    Átomo Destino
                  </label>
                  <select
                    id="crit-target-select"
                    value={pathTargetIdx ?? ''}
                    onChange={(e) =>
                      setPathTargetIdx(e.target.value === '' ? null : Number(e.target.value))
                    }
                    className="w-full bg-slate-950 border border-slate-700 rounded-md px-2 py-1 text-xs text-slate-200"
                  >
                    <option value="">Auto ({criticalPath.targetIdx ?? '—'})</option>
                    {atomEnergies.map((a) => (
                      <option key={a.indexNum} value={a.indexNum}>
                        [{a.indexNum}] {a.element} ({a.totalEnergyEv.toFixed(1)} eV)
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Selected Atom Details */}
            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-2">
              <div className="text-[11px] uppercase text-slate-400">
                {selectedBond
                  ? `Enlace Seleccionado #${selectedBondIdx}`
                  : selectedAtom
                  ? `Átomo Seleccionado [${selectedAtomIdx}]`
                  : 'Selección en Lienzo'}
              </div>

              {selectedBond && activeMolecule ? (
                <div className="space-y-1">
                  <div className="text-sm font-bold text-amber-300">
                    [{selectedBond.atom_a}] {activeMolecule.atoms[selectedBond.atom_a]?.element}{' '}
                    {selectedBond.order === 1 ? '—' : selectedBond.order === 2 ? '=' : '≡'}{' '}
                    [{selectedBond.atom_b}] {activeMolecule.atoms[selectedBond.atom_b]?.element}
                  </div>
                  <div className="text-slate-300">
                    Orden covalente: {selectedBond.order} ·{' '}
                    {criticalBondSet.has(selectedBondIdx!)
                      ? '⚡ Pertenece a Ruta Crítica'
                      : 'Enlace estándar'}
                  </div>
                </div>
              ) : selectedAtom && selectedAtomEnergy ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-100">
                      {getElementStyle(selectedAtom.element).label} ({selectedAtom.element})
                    </span>
                    <span className="text-cyan-300">
                      Isótopo: {selectedAtom.isotope ?? 'Estándar'}
                    </span>
                  </div>
                  <div className="text-slate-300 space-y-0.5">
                    <div>
                      Energía estructural:{' '}
                      <strong
                        className={
                          highEnergyIndexSet.has(selectedAtomIdx!)
                            ? 'text-rose-300'
                            : 'text-emerald-300'
                        }
                      >
                        {selectedAtomEnergy.totalEnergyEv.toFixed(2)} eV
                      </strong>{' '}
                      {highEnergyIndexSet.has(selectedAtomIdx!) ? '(⚡ Alta Energía)' : '(Normal)'}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Enlaces: {selectedAtomEnergy.bondEnergyEv.toFixed(2)} eV · EN:{' '}
                      {selectedAtomEnergy.electronegativityEv.toFixed(2)} eV · Carga:{' '}
                      {selectedAtomEnergy.chargeStrainEv.toFixed(2)} eV
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => setPathSourceIdx(selectedAtomIdx)}
                      className="px-2 py-1 rounded bg-slate-950 hover:bg-slate-800 border border-slate-700 text-[11px] text-amber-300 cursor-pointer"
                    >
                      Fijar como Origen
                    </button>
                    <button
                      type="button"
                      onClick={() => setPathTargetIdx(selectedAtomIdx)}
                      className="px-2 py-1 rounded bg-slate-950 hover:bg-slate-800 border border-slate-700 text-[11px] text-cyan-300 cursor-pointer"
                    >
                      Fijar como Destino
                    </button>
                  </div>
                  {selectedAtomBonds.length > 0 && (
                    <div className="text-[11px] text-slate-400 pt-1.5 border-t border-slate-800 space-y-0.5">
                      {selectedAtomBonds.map((b) => {
                        const peerIdx = b.atom_a === selectedAtomIdx ? b.atom_b : b.atom_a;
                        const peerEl = activeMolecule?.atoms[peerIdx]?.element ?? '?';
                        return (
                          <div key={b.idx}>
                            Enlace #{b.idx}: con [{peerIdx}] {peerEl} (orden {b.order})
                            {criticalBondSet.has(b.idx) ? ' · Ruta Crítica' : ''}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-slate-400">
                  Haz clic en un átomo o enlace en el grafo D3.js para inspeccionarlo.
                </div>
              )}
            </div>

            {/* Force Controls */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="d3-charge-slider" className="text-slate-400">
                  Repulsión (forceManyBody)
                </label>
                <span className="text-cyan-300 font-bold">{chargeScale}</span>
              </div>
              <input
                id="d3-charge-slider"
                type="range"
                min={-650}
                max={-100}
                step={20}
                value={chargeScale}
                onChange={(e) => setChargeScale(Number(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />

              <label className="flex items-center justify-between pt-1 cursor-pointer text-slate-300">
                <span>Fijar átomo al arrastrar</span>
                <input
                  type="checkbox"
                  checked={pinOnDrag}
                  onChange={(e) => setPinOnDrag(e.target.checked)}
                  className="accent-cyan-400 w-4 h-4 cursor-pointer"
                />
              </label>
            </div>

            {actionMsg && (
              <div
                className={`p-2.5 rounded-lg border text-[11px] ${
                  actionMsg.ok
                    ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
                    : 'bg-rose-950/50 border-rose-500/40 text-rose-200'
                }`}
              >
                {actionMsg.ok ? '✓ ' : '✖ '}
                {actionMsg.text}
              </div>
            )}
          </div>

          {/* Compact Legend */}
          <div className="pt-3 border-t border-slate-800 space-y-1.5">
            <div className="text-[11px] uppercase text-slate-400">
              Leyenda Estructural y Energética
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-300">
              <span className="text-slate-300">— Simple (1)</span>
              <span className="text-sky-300">= Doble (2)</span>
              <span className="text-amber-300">≡ Triple (3)</span>
              <span className="text-amber-300">--- Ruta Crítica</span>
              <span className="text-rose-300">⚡ Alta Energía</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
