import { motorCentralPhotonic } from './photonicEngine';
import { globalBindingEngine } from './nuclearBindingEngine';
import { globalDecayEngine } from './nuclearDecayEngine';
import { globalPhotonicChemistry } from './molecularChemistryEngine';

// ============================================================
// 1. ESCALAS Y RELACIONES MULTIESCALA
// ============================================================

export enum Scale {
  NUCLEAR = 'nuclear',
  ATOMIC = 'atomic',
  MOLECULAR = 'molecular',
  CELLULAR = 'cellular',
  BIOMEDICAL = 'biomedical',
}

export const ALL_SCALES: Scale[] = [
  Scale.NUCLEAR,
  Scale.ATOMIC,
  Scale.MOLECULAR,
  Scale.CELLULAR,
  Scale.BIOMEDICAL,
];

export const SCALE_LABELS: Record<Scale, string> = {
  [Scale.NUCLEAR]: 'Nuclear',
  [Scale.ATOMIC]: 'Atómica',
  [Scale.MOLECULAR]: 'Molecular',
  [Scale.CELLULAR]: 'Celular',
  [Scale.BIOMEDICAL]: 'Biomédica',
};

export enum Relation {
  CONTAINS = 'contains',
  COMPOSED_OF = 'composed_of',
  BONDED_TO = 'bonded_to',
  INTERACTS_WITH = 'interacts_with',
  PARTICIPATES_IN = 'participates_in',
  REGULATES = 'regulates',
  TRANSFORMS_INTO = 'transforms_into',
  ASSOCIATED_WITH = 'associated_with',
}

export const ALL_RELATIONS: Relation[] = [
  Relation.CONTAINS,
  Relation.COMPOSED_OF,
  Relation.BONDED_TO,
  Relation.INTERACTS_WITH,
  Relation.PARTICIPATES_IN,
  Relation.REGULATES,
  Relation.TRANSFORMS_INTO,
  Relation.ASSOCIATED_WITH,
];

// ============================================================
// 2. ESTRUCTURAS DE DATOS
// ============================================================

export interface EnergyRecord {
  energy_type: string;
  value: number;
  unit: string;
  source: string;
  validated: boolean;
}

export interface GraphNode {
  node_id: string;
  name: string;
  scale: Scale;
  category: string;
  properties: Record<string, unknown>;
  energies: EnergyRecord[];
}

export interface GraphEdge {
  edge_id: string;
  source: string;
  target: string;
  relation: Relation;
  properties: Record<string, unknown>;
}

export interface Modification {
  modification_id: string;
  timestamp: number;
  operation: string;
  target_id: string;
  previous_state: unknown;
  new_state: unknown;
}

export interface CommonPropertyComparison {
  first: unknown;
  second: unknown;
  equal: boolean;
}

export interface EnergyComparisonEntry {
  energy_type: string;
  unit: string;
  first: number;
  second: number;
  difference: number;
  direct_comparison: boolean;
}

export interface NodeComparisonResult {
  first: string;
  second: string;
  first_scale: Scale;
  second_scale: Scale;
  common_properties: Record<string, CommonPropertyComparison>;
  energy_comparisons: EnergyComparisonEntry[];
}

export interface RelatedNodeEntry {
  direction: 'outgoing' | 'incoming';
  relation: Relation;
  node: string;
  node_id: string;
  scale: Scale;
}

export interface MultiscaleGraphExport {
  module: 'PHOTONIC_MULTISCALE_ENGINE';
  version: '1.0';
  nodes: GraphNode[];
  edges: GraphEdge[];
  history: Modification[];
}

export interface PropertyDiffEntry {
  property: string;
  change: 'ADDED' | 'REMOVED' | 'MODIFIED';
  before: unknown;
  after: unknown;
}

export interface NodeDiffEntry {
  node_id: string;
  name: string;
  metadata_changes: Record<string, { before: unknown; after: unknown }>;
  property_changes: PropertyDiffEntry[];
  energies_changed: boolean;
}

export interface EdgeSummary {
  edge_id: string;
  source: string;
  source_name: string;
  target: string;
  target_name: string;
  relation: Relation;
  properties: Record<string, unknown>;
}

export interface RelationDiffEntry {
  edge_id: string;
  changed_fields: string[];
  before: EdgeSummary;
  after: EdgeSummary;
}

export interface GraphStateDiff {
  nodes_added: GraphNode[];
  nodes_removed: GraphNode[];
  nodes_modified: NodeDiffEntry[];
  relations_added: EdgeSummary[];
  relations_removed: EdgeSummary[];
  relations_modified: RelationDiffEntry[];
  history_delta: {
    before_count: number;
    after_count: number;
    new_operations: Modification[];
  };
}

function generateUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function cloneValue<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

// ============================================================
// 3. MOTOR MULTIESCALA DE ENERGIA Y GRAFOS
// ============================================================

export class PhotonicMultiscaleEngine {
  public readonly nodes: Map<string, GraphNode> = new Map();
  public readonly edges: Map<string, GraphEdge> = new Map();
  public readonly history: Modification[] = [];
  private listeners: Set<() => void> = new Set();

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(): void {
    this.listeners.forEach((fn) => fn());
  }

  // -------------------------------------------------
  // NODE MANAGEMENT
  // -------------------------------------------------

  add_node(
    name: string,
    scale: Scale,
    category: string,
    properties: Record<string, unknown> = {}
  ): string {
    const cleanName = name.trim();
    if (!cleanName) {
      throw new Error('El nombre del nodo es obligatorio.');
    }
    const cleanCategory = category.trim() || 'structure';
    const node_id = generateUuid();

    const node: GraphNode = {
      node_id,
      name: cleanName,
      scale,
      category: cleanCategory,
      properties: cloneValue(properties),
      energies: [],
    };

    this.nodes.set(node_id, node);
    this._record('ADD_NODE', node_id, null, cloneValue(node));
    this.notify();
    return node_id;
  }

  // -------------------------------------------------
  // RELATION MANAGEMENT
  // -------------------------------------------------

  add_relation(
    source_id: string,
    target_id: string,
    relation: Relation,
    properties: Record<string, unknown> = {}
  ): string {
    if (!this.nodes.has(source_id)) {
      throw new Error('El nodo origen no existe.');
    }
    if (!this.nodes.has(target_id)) {
      throw new Error('El nodo destino no existe.');
    }
    if (source_id === target_id) {
      throw new Error('No se permite autorrelación directa sobre el mismo nodo.');
    }

    const edge_id = generateUuid();
    const edge: GraphEdge = {
      edge_id,
      source: source_id,
      target: target_id,
      relation,
      properties: cloneValue(properties),
    };

    this.edges.set(edge_id, edge);
    this._record('ADD_RELATION', edge_id, null, cloneValue(edge));
    this.notify();
    return edge_id;
  }

  // -------------------------------------------------
  // ENERGY MANAGEMENT
  // -------------------------------------------------

  add_energy(
    node_id: string,
    energy_type: string,
    value: number,
    unit: string,
    source: string,
    validated = false
  ): void {
    const node = this.nodes.get(node_id);
    if (!node) {
      throw new Error('Nodo desconocido.');
    }
    if (!Number.isFinite(value)) {
      throw new TypeError('El valor de energía debe ser numérico y finito.');
    }
    if (!unit.trim()) {
      throw new Error('La unidad de energía es obligatoria.');
    }
    if (!energy_type.trim()) {
      throw new Error('El tipo de energía es obligatorio.');
    }

    const previous = cloneValue(node.energies);
    const record: EnergyRecord = {
      energy_type: energy_type.trim(),
      value: Number(value),
      unit: unit.trim(),
      source: source.trim() || 'Registro manual',
      validated: Boolean(validated),
    };

    node.energies.push(record);
    this._record('ADD_ENERGY', node_id, previous, cloneValue(node.energies));
    this.notify();
  }

  // -------------------------------------------------
  // CONTROLLED MODIFICATION
  // -------------------------------------------------

  modify_property(node_id: string, property_name: string, new_value: unknown): void {
    const node = this.nodes.get(node_id);
    if (!node) {
      throw new Error('Nodo desconocido.');
    }
    const cleanKey = property_name.trim();
    if (!cleanKey) {
      throw new Error('El nombre de la propiedad es obligatorio.');
    }

    const previous = cloneValue(node.properties);
    node.properties[cleanKey] = new_value;
    this._record('MODIFY_PROPERTY', node_id, previous, cloneValue(node.properties));
    this.notify();
  }

  remove_property(node_id: string, property_name: string): void {
    const node = this.nodes.get(node_id);
    if (!node) {
      throw new Error('Nodo desconocido.');
    }
    const cleanKey = property_name.trim();
    if (!Object.prototype.hasOwnProperty.call(node.properties, cleanKey)) {
      throw new Error(`La propiedad '${cleanKey}' no existe en el nodo.`);
    }

    const previous = cloneValue(node.properties);
    delete node.properties[cleanKey];
    this._record('REMOVE_PROPERTY', node_id, previous, cloneValue(node.properties));
    this.notify();
  }

  modify_node(
    node_id: string,
    updates: {
      name?: string;
      scale?: Scale;
      category?: string;
      properties?: Record<string, unknown>;
    }
  ): GraphNode {
    const node = this.nodes.get(node_id);
    if (!node) {
      throw new Error('Nodo desconocido.');
    }

    const previous = cloneValue(node);

    if (updates.name !== undefined) {
      const cleanName = updates.name.trim();
      if (!cleanName) {
        throw new Error('El nombre del nodo no puede quedar vacío.');
      }
      node.name = cleanName;
    }
    if (updates.scale !== undefined) {
      node.scale = updates.scale;
    }
    if (updates.category !== undefined) {
      const cleanCategory = updates.category.trim();
      if (cleanCategory) {
        node.category = cleanCategory;
      }
    }
    if (updates.properties !== undefined) {
      node.properties = cloneValue(updates.properties);
    }

    const nextState = cloneValue(node);
    this._record('MODIFY_NODE', node_id, previous, nextState);
    this.notify();
    return nextState;
  }

  modify_relation(
    edge_id: string,
    updates: {
      relation?: Relation;
      source?: string;
      target?: string;
      properties?: Record<string, unknown>;
    }
  ): GraphEdge {
    const edge = this.edges.get(edge_id);
    if (!edge) {
      throw new Error('Relación desconocida.');
    }

    const nextSource = updates.source !== undefined ? updates.source : edge.source;
    const nextTarget = updates.target !== undefined ? updates.target : edge.target;

    if (!this.nodes.has(nextSource)) {
      throw new Error('El nodo origen no existe.');
    }
    if (!this.nodes.has(nextTarget)) {
      throw new Error('El nodo destino no existe.');
    }
    if (nextSource === nextTarget) {
      throw new Error('No se permite autorrelación directa sobre el mismo nodo.');
    }

    const previous = cloneValue(edge);
    edge.source = nextSource;
    edge.target = nextTarget;
    if (updates.relation !== undefined) {
      edge.relation = updates.relation;
    }
    if (updates.properties !== undefined) {
      edge.properties = cloneValue(updates.properties);
    }

    const nextState = cloneValue(edge);
    this._record('MODIFY_RELATION', edge_id, previous, nextState);
    this.notify();
    return nextState;
  }

  remove_relation(edge_id: string): GraphEdge {
    const existing = this.edges.get(edge_id);
    if (!existing) {
      throw new Error('Relación desconocida.');
    }

    const previous = cloneValue(existing);
    this.edges.delete(edge_id);
    this._record('REMOVE_RELATION', edge_id, previous, null);
    this.notify();
    return previous;
  }

  clone_engine(): PhotonicMultiscaleEngine {
    const cloned = new PhotonicMultiscaleEngine();
    for (const [id, node] of this.nodes.entries()) {
      cloned.nodes.set(id, cloneValue(node));
    }
    for (const [id, edge] of this.edges.entries()) {
      cloned.edges.set(id, cloneValue(edge));
    }
    for (const mod of this.history) {
      cloned.history.push(cloneValue(mod));
    }
    return cloned;
  }

  static compare_graph_states(
    beforeState: MultiscaleGraphExport,
    afterState: MultiscaleGraphExport
  ): GraphStateDiff {
    const beforeNodes = new Map(beforeState.nodes.map((n) => [n.node_id, n]));
    const afterNodes = new Map(afterState.nodes.map((n) => [n.node_id, n]));

    const nodes_added: GraphNode[] = [];
    for (const [nid, node] of afterNodes.entries()) {
      if (!beforeNodes.has(nid)) nodes_added.push(cloneValue(node));
    }

    const nodes_removed: GraphNode[] = [];
    for (const [nid, node] of beforeNodes.entries()) {
      if (!afterNodes.has(nid)) nodes_removed.push(cloneValue(node));
    }

    const nodes_modified: NodeDiffEntry[] = [];
    for (const [nid, bNode] of beforeNodes.entries()) {
      const aNode = afterNodes.get(nid);
      if (!aNode) continue;

      const metadata_changes: Record<string, { before: unknown; after: unknown }> = {};
      if (bNode.name !== aNode.name) {
        metadata_changes.name = { before: bNode.name, after: aNode.name };
      }
      if (bNode.scale !== aNode.scale) {
        metadata_changes.scale = { before: bNode.scale, after: aNode.scale };
      }
      if (bNode.category !== aNode.category) {
        metadata_changes.category = { before: bNode.category, after: aNode.category };
      }

      const allKeys = Array.from(
        new Set([...Object.keys(bNode.properties), ...Object.keys(aNode.properties)])
      ).sort();

      const property_changes: PropertyDiffEntry[] = [];
      for (const key of allKeys) {
        const inB = Object.prototype.hasOwnProperty.call(bNode.properties, key);
        const inA = Object.prototype.hasOwnProperty.call(aNode.properties, key);
        if (!inB && inA) {
          property_changes.push({
            property: key,
            change: 'ADDED',
            before: null,
            after: aNode.properties[key],
          });
        } else if (inB && !inA) {
          property_changes.push({
            property: key,
            change: 'REMOVED',
            before: bNode.properties[key],
            after: null,
          });
        } else if (
          JSON.stringify(bNode.properties[key]) !== JSON.stringify(aNode.properties[key])
        ) {
          property_changes.push({
            property: key,
            change: 'MODIFIED',
            before: bNode.properties[key],
            after: aNode.properties[key],
          });
        }
      }

      const energies_changed =
        JSON.stringify(bNode.energies) !== JSON.stringify(aNode.energies);

      if (
        Object.keys(metadata_changes).length > 0 ||
        property_changes.length > 0 ||
        energies_changed
      ) {
        nodes_modified.push({
          node_id: nid,
          name: aNode.name,
          metadata_changes,
          property_changes,
          energies_changed,
        });
      }
    }

    const describeEdge = (edge: GraphEdge, nodeMap: Map<string, GraphNode>): EdgeSummary => ({
      edge_id: edge.edge_id,
      source: edge.source,
      source_name: nodeMap.get(edge.source)?.name ?? edge.source,
      target: edge.target,
      target_name: nodeMap.get(edge.target)?.name ?? edge.target,
      relation: edge.relation,
      properties: cloneValue(edge.properties),
    });

    const beforeEdges = new Map(beforeState.edges.map((e) => [e.edge_id, e]));
    const afterEdges = new Map(afterState.edges.map((e) => [e.edge_id, e]));

    const relations_added: EdgeSummary[] = [];
    for (const [eid, edge] of afterEdges.entries()) {
      if (!beforeEdges.has(eid)) relations_added.push(describeEdge(edge, afterNodes));
    }

    const relations_removed: EdgeSummary[] = [];
    for (const [eid, edge] of beforeEdges.entries()) {
      if (!afterEdges.has(eid)) relations_removed.push(describeEdge(edge, beforeNodes));
    }

    const relations_modified: RelationDiffEntry[] = [];
    for (const [eid, bEdge] of beforeEdges.entries()) {
      const aEdge = afterEdges.get(eid);
      if (!aEdge) continue;
      const changed_fields: string[] = [];
      if (bEdge.source !== aEdge.source) changed_fields.push('source');
      if (bEdge.target !== aEdge.target) changed_fields.push('target');
      if (bEdge.relation !== aEdge.relation) changed_fields.push('relation');
      if (JSON.stringify(bEdge.properties) !== JSON.stringify(aEdge.properties)) {
        changed_fields.push('properties');
      }
      if (changed_fields.length > 0) {
        relations_modified.push({
          edge_id: eid,
          changed_fields,
          before: describeEdge(bEdge, beforeNodes),
          after: describeEdge(aEdge, afterNodes),
        });
      }
    }

    return {
      nodes_added,
      nodes_removed,
      nodes_modified,
      relations_added,
      relations_removed,
      relations_modified,
      history_delta: {
        before_count: beforeState.history.length,
        after_count: afterState.history.length,
        new_operations: cloneValue(afterState.history.slice(beforeState.history.length)),
      },
    };
  }

  remove_node(node_id: string): void {
    const existing = this.nodes.get(node_id);
    if (!existing) {
      throw new Error('Nodo desconocido.');
    }

    const previous_node = cloneValue(existing);
    const previous_edges: Record<string, GraphEdge> = {};

    for (const [edgeId, edge] of this.edges.entries()) {
      if (edge.source === node_id || edge.target === node_id) {
        previous_edges[edgeId] = cloneValue(edge);
        this.edges.delete(edgeId);
      }
    }

    this.nodes.delete(node_id);
    this._record(
      'REMOVE_NODE',
      node_id,
      { node: previous_node, edges: previous_edges },
      null
    );
    this.notify();
  }

  // -------------------------------------------------
  // COMPARISON ENGINE
  // -------------------------------------------------

  compare_nodes(first_id: string, second_id: string): NodeComparisonResult {
    const first = this.nodes.get(first_id);
    const second = this.nodes.get(second_id);
    if (!first || !second) {
      throw new Error('Ambos nodos deben existir para realizar la comparación.');
    }

    const common_properties: Record<string, CommonPropertyComparison> = {};
    for (const key of Object.keys(first.properties)) {
      if (Object.prototype.hasOwnProperty.call(second.properties, key)) {
        const valA = first.properties[key];
        const valB = second.properties[key];
        common_properties[key] = {
          first: valA,
          second: valB,
          equal: JSON.stringify(valA) === JSON.stringify(valB),
        };
      }
    }

    const energy_comparisons: EnergyComparisonEntry[] = [];
    for (const energyA of first.energies) {
      for (const energyB of second.energies) {
        if (energyA.energy_type === energyB.energy_type && energyA.unit === energyB.unit) {
          energy_comparisons.push({
            energy_type: energyA.energy_type,
            unit: energyA.unit,
            first: energyA.value,
            second: energyB.value,
            difference: energyA.value - energyB.value,
            direct_comparison: true,
          });
        }
      }
    }

    return {
      first: first.name,
      second: second.name,
      first_scale: first.scale,
      second_scale: second.scale,
      common_properties,
      energy_comparisons,
    };
  }

  // -------------------------------------------------
  // GRAPH SEARCH
  // -------------------------------------------------

  get_related(node_id: string): RelatedNodeEntry[] {
    if (!this.nodes.has(node_id)) {
      throw new Error('Nodo desconocido.');
    }

    const results: RelatedNodeEntry[] = [];
    for (const edge of this.edges.values()) {
      if (edge.source === node_id) {
        const target = this.nodes.get(edge.target);
        if (target) {
          results.push({
            direction: 'outgoing',
            relation: edge.relation,
            node: target.name,
            node_id: target.node_id,
            scale: target.scale,
          });
        }
      } else if (edge.target === node_id) {
        const source = this.nodes.get(edge.source);
        if (source) {
          results.push({
            direction: 'incoming',
            relation: edge.relation,
            node: source.name,
            node_id: source.node_id,
            scale: source.scale,
          });
        }
      }
    }

    return results;
  }

  // -------------------------------------------------
  // MODIFICATION HISTORY & EXPORT
  // -------------------------------------------------

  private _record(
    operation: string,
    target_id: string,
    previous: unknown,
    nextState: unknown
  ): void {
    this.history.push({
      modification_id: generateUuid(),
      timestamp: Date.now() / 1000,
      operation,
      target_id,
      previous_state: previous,
      new_state: nextState,
    });
  }

  export_graph(): MultiscaleGraphExport {
    return {
      module: 'PHOTONIC_MULTISCALE_ENGINE',
      version: '1.0',
      nodes: cloneValue(Array.from(this.nodes.values())),
      edges: cloneValue(Array.from(this.edges.values())),
      history: cloneValue(this.history),
    };
  }

  export_json(): string {
    return JSON.stringify(this.export_graph(), null, 4);
  }
}

// ============================================================
// 4. INTERFAZ CENTRAL PHOTONIC
// ============================================================

export class PhotonicMultiscaleInterface {
  public readonly engine: PhotonicMultiscaleEngine;
  public central_engine: unknown = null;

  constructor(central_engine: unknown = null) {
    this.engine = new PhotonicMultiscaleEngine();
    this.central_engine = central_engine;
  }

  register_structure(
    name: string,
    scale: Scale,
    category: string,
    properties: Record<string, unknown> = {}
  ): string {
    return this.engine.add_node(name, scale, category, properties);
  }

  connect_structures(
    source_id: string,
    target_id: string,
    relation: Relation,
    properties: Record<string, unknown> = {}
  ): string {
    return this.engine.add_relation(source_id, target_id, relation, properties);
  }

  compare(first_id: string, second_id: string): NodeComparisonResult {
    return this.engine.compare_nodes(first_id, second_id);
  }

  report(): MultiscaleGraphExport {
    return this.engine.export_graph();
  }

  connect_central_engine(central_engine: unknown = motorCentralPhotonic): {
    connected: boolean;
    engine: string;
  } {
    this.central_engine = central_engine;
    const target = central_engine as {
      nombre?: string;
      registrar_modulo?: (name: string, mod: unknown) => boolean;
    };
    if (target && typeof target.registrar_modulo === 'function') {
      target.registrar_modulo('multiscale_graph', this);
    }
    return {
      connected: true,
      engine: target?.nombre || 'MotorPrincipalPhotonic40x40',
    };
  }

  publish_event(event: unknown): { published: boolean; reason?: string } {
    if (!this.central_engine) {
      return { published: false, reason: 'Motor central no conectado' };
    }
    const target = this.central_engine as {
      receive_event?: (channel: string, event: unknown) => boolean;
    };
    if (typeof target.receive_event === 'function') {
      target.receive_event('MULTISCALE_GRAPH', event);
      return { published: true };
    }
    return { published: false, reason: 'API receive_event no disponible' };
  }

  syncFromPhotonicEcosystem(): { addedNodes: number; addedEdges: number } {
    let addedNodes = 0;
    let addedEdges = 0;

    const findByName = (name: string): GraphNode | undefined => {
      for (const n of this.engine.nodes.values()) {
        if (n.name.toLowerCase() === name.toLowerCase()) return n;
      }
      return undefined;
    };

    const hasEdge = (src: string, dst: string, rel: Relation): boolean => {
      for (const e of this.engine.edges.values()) {
        if (e.source === src && e.target === dst && e.relation === rel) return true;
      }
      return false;
    };

    // 1. Sync selected Module 2 nuclear binding results (He-4, C-12, Fe-56, Ni-62)
    for (const sym of ['He-4', 'C-12', 'Fe-56', 'Ni-62']) {
      const be = globalBindingEngine.results.get(sym);
      if (be && !findByName(be.symbol)) {
        const nid = this.register_structure(be.symbol, Scale.NUCLEAR, 'isotope', {
          isotope_name: be.isotope_name,
          atomic_number: be.atomic_number,
          mass_number: be.mass_number,
          neutron_number: be.neutron_number,
        });
        this.engine.add_energy(
          nid,
          'binding_energy_per_nucleon',
          Number(be.binding_energy_per_nucleon_mev.toFixed(6)),
          'MeV/nucleon',
          'Módulo 2 (AME2020)',
          true
        );
        this.engine.add_energy(
          nid,
          'binding_energy_total',
          Number(be.binding_energy_mev.toFixed(4)),
          'MeV',
          'Módulo 2 (AME2020)',
          true
        );
        addedNodes += 1;
      }
    }

    // 2. Sync Module 3 decay daughter link if C-14 & N-14 exist
    const c14Node = findByName('Carbon-14');
    const c14Decay = globalDecayEngine.history.get('carbono14_dos_semividas');
    if (c14Node && c14Decay) {
      let n14Node = findByName('Nitrogen-14');
      if (!n14Node) {
        const nid = this.register_structure('Nitrogen-14', Scale.NUCLEAR, 'isotope', {
          atomic_number: c14Decay.daughter_atomic_number,
          mass_number: c14Decay.daughter_mass_number,
          decay_origin: 'BETA_MINUS',
        });
        const n14Be = globalBindingEngine.results.get('N-14');
        if (n14Be) {
          this.engine.add_energy(
            nid,
            'binding_energy_per_nucleon',
            Number(n14Be.binding_energy_per_nucleon_mev.toFixed(6)),
            'MeV/nucleon',
            'Módulo 2 (AME2020)',
            true
          );
        }
        n14Node = this.engine.nodes.get(nid);
        addedNodes += 1;
      }
      if (n14Node && !hasEdge(c14Node.node_id, n14Node.node_id, Relation.TRANSFORMS_INTO)) {
        this.connect_structures(c14Node.node_id, n14Node.node_id, Relation.TRANSFORMS_INTO, {
          decay_mode: c14Decay.decay_mode,
          decay_constant_s: c14Decay.decay_constant_per_second,
        });
        addedEdges += 1;
      }
    }

    // 3. Sync molecules from MolecularChemistryEngine
    const molEntries = Array.from(globalPhotonicChemistry.chemistry.molecules.entries()).slice(0, 3);
    const cellRna = findByName('Cellular RNA');
    for (const [molName, mol] of molEntries) {
      let molNode = findByName(molName);
      if (!molNode) {
        const nid = this.register_structure(molName, Scale.MOLECULAR, 'molecule', {
          formula: mol.formula(),
          atom_count: mol.atoms.length,
          bond_count: mol.bonds.length,
          total_charge: mol.total_charge(),
        });
        molNode = this.engine.nodes.get(nid);
        addedNodes += 1;
      }
      if (molNode && cellRna && !hasEdge(molNode.node_id, cellRna.node_id, Relation.INTERACTS_WITH)) {
        this.connect_structures(molNode.node_id, cellRna.node_id, Relation.INTERACTS_WITH);
        addedEdges += 1;
      }
    }

    return { addedNodes, addedEdges };
  }
}

export const globalPhotonicMultiscale = new PhotonicMultiscaleInterface();

// ============================================================
// 5. SEMILLA INICIAL EQUIVALENTE AL TEST + TELEMETRIA ENERGETICA
// ============================================================

const seedC14 = globalPhotonicMultiscale.register_structure(
  'Carbon-14',
  Scale.NUCLEAR,
  'isotope',
  { atomic_number: 6, mass_number: 14 }
);
const c14Binding = globalBindingEngine.results.get('C-14');
if (c14Binding) {
  globalPhotonicMultiscale.engine.add_energy(
    seedC14,
    'binding_energy_per_nucleon',
    Number(c14Binding.binding_energy_per_nucleon_mev.toFixed(6)),
    'MeV/nucleon',
    'Módulo 2 (AME2020)',
    true
  );
  globalPhotonicMultiscale.engine.add_energy(
    seedC14,
    'binding_energy_total',
    Number(c14Binding.binding_energy_mev.toFixed(4)),
    'MeV',
    'Módulo 2 (AME2020)',
    true
  );
}

const seedCarbonAtom = globalPhotonicMultiscale.register_structure(
  'Carbon Atom (14C)',
  Scale.ATOMIC,
  'atom',
  { element: 'C', atomic_number: 6, mass_number: 14, valence: 4 }
);
globalPhotonicMultiscale.engine.add_energy(
  seedCarbonAtom,
  'first_ionization_energy',
  11.2603,
  'eV',
  'NIST Atomic Spectra',
  true
);

const seedRnaNucleotide = globalPhotonicMultiscale.register_structure(
  'RNA nucleotide',
  Scale.MOLECULAR,
  'nucleotide',
  { contains_sugar: 'ribose', contains_phosphate: true }
);
globalPhotonicMultiscale.engine.add_energy(
  seedRnaNucleotide,
  'phosphodiester_hydrolysis',
  -30.5,
  'kJ/mol',
  'Bioquímica estándar (ΔG°′)',
  true
);

const seedCellRna = globalPhotonicMultiscale.register_structure(
  'Cellular RNA',
  Scale.CELLULAR,
  'biomolecule',
  { molecule_type: 'RNA', contains_sugar: 'ribose' }
);
globalPhotonicMultiscale.engine.add_energy(
  seedCellRna,
  'phosphodiester_hydrolysis',
  -28.9,
  'kJ/mol',
  'Modelo celular fisiológico',
  false
);

const seedGeneExpression = globalPhotonicMultiscale.register_structure(
  'Gene expression',
  Scale.BIOMEDICAL,
  'biological_process',
  { process: 'transcription' }
);
globalPhotonicMultiscale.engine.add_energy(
  seedGeneExpression,
  'atp_equivalents_per_codon',
  4.0,
  'ATP/aa',
  'Bioenergética celular',
  true
);

globalPhotonicMultiscale.connect_structures(seedC14, seedCarbonAtom, Relation.COMPOSED_OF);
globalPhotonicMultiscale.connect_structures(seedCarbonAtom, seedRnaNucleotide, Relation.COMPOSED_OF);
globalPhotonicMultiscale.connect_structures(seedC14, seedRnaNucleotide, Relation.COMPOSED_OF);
globalPhotonicMultiscale.connect_structures(seedRnaNucleotide, seedCellRna, Relation.CONTAINS);
globalPhotonicMultiscale.connect_structures(seedCellRna, seedGeneExpression, Relation.PARTICIPATES_IN);

// Controlled modification matching Python test
globalPhotonicMultiscale.engine.modify_property(
  seedCellRna,
  'molecule_type',
  'RNA - modified model'
);

globalPhotonicMultiscale.connect_central_engine(motorCentralPhotonic);
