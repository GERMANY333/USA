/**
 * PHOTONIC 40x40 - MODULE 59
 * UNIVERSAL KNOWLEDGE LIBRARY ENGINE (TypeScript Client & Types)
 * Version 2.0.0
 *
 * Mirrors photonic_knowledge_library_59.py and communicates with the
 * real SQLite + FTS5 knowledge repository and external source adapters.
 */

export const MODULE_59_ID = 'photonic_knowledge_library_59' as const;
export const MODULE_59_VERSION = '2.0.0' as const;
export const MODULE_59_DATABASE = 'photonic_knowledge.db' as const;

export type KnowledgeSourceId59 =
  | 'wikipedia'
  | 'pubchem'
  | 'europepmc'
  | 'uniprot'
  | 'arxiv';

export interface KnowledgeSourceDescriptor59 {
  id: KnowledgeSourceId59;
  name: string;
  domain: string;
  evidenceType: string;
  endpoint: string;
  defaultTopics: string[];
  description: string;
}

export const KNOWLEDGE_SOURCE_CATALOG_59: KnowledgeSourceDescriptor59[] = [
  {
    id: 'wikipedia',
    name: 'Wikipedia API',
    domain: 'general',
    evidenceType: 'encyclopedic_reference',
    endpoint: 'https://en.wikipedia.org/w/api.php',
    defaultTopics: ['science', 'chemistry'],
    description: 'Resúmenes introductorios y URLs canónicas de referencia enciclopédica.',
  },
  {
    id: 'pubchem',
    name: 'PubChem PUG REST',
    domain: 'chemistry',
    evidenceType: 'chemical_database',
    endpoint: 'https://pubchem.ncbi.nlm.nih.gov/rest/pug/',
    defaultTopics: ['water', 'glucose'],
    description: 'Fórmula molecular, masa molar y nomenclatura IUPAC de compuestos químicos.',
  },
  {
    id: 'europepmc',
    name: 'Europe PMC',
    domain: 'biomedicine',
    evidenceType: 'biomedical_publication',
    endpoint: 'https://www.ebi.ac.uk/europepmc/webservices/rest/search',
    defaultTopics: ['molecular biology'],
    description: 'Publicaciones biomédicas con DOI, autores, fecha e indicador Open Access.',
  },
  {
    id: 'uniprot',
    name: 'UniProtKB',
    domain: 'biology',
    evidenceType: 'protein_database',
    endpoint: 'https://rest.uniprot.org/uniprotkb/search',
    defaultTopics: ['human insulin'],
    description: 'Base de datos proteómica con accesión primaria y descripción funcional.',
  },
  {
    id: 'arxiv',
    name: 'arXiv Atom API',
    domain: 'scientific',
    evidenceType: 'scientific_preprint',
    endpoint: 'https://export.arxiv.org/api/query',
    defaultTopics: ['quantum physics'],
    description: 'Preprints científicos en física, matemáticas, biología cuantitativa y computación.',
  },
];

export interface KnowledgeSourceCount59 {
  source: string;
  total: number;
}

export interface KnowledgeDatabaseStatus59 {
  database: string;
  total_records: number;
  total_versions?: number;
  database_size_bytes: number;
  sources: KnowledgeSourceCount59[];
}

export interface Module59EngineStatus {
  module: string;
  version: string;
  status: string;
  database: KnowledgeDatabaseStatus59;
}

export interface KnowledgeSyncState59 {
  source: string;
  query: string;
  last_sync: number;
  last_status: string;
  records_received: number;
  error: string | null;
}

export interface KnowledgeRecord59 {
  id: number;
  source: string;
  source_id: string;
  category: string;
  query: string;
  title: string;
  content: string;
  url: string;
  evidence_type: string;
  metadata: string | Record<string, unknown>;
  content_hash: string;
  retrieved_at: number;
  updated_at: number;
}

export interface SyncChangeEntry59 {
  source: string;
  source_id: string;
  operation: 'inserted' | 'updated' | 'unchanged';
  version_number?: number;
  changed_fields: string[];
  previous_hash?: string | null;
  content_hash: string;
}

export interface SyncSourceResult59 {
  status: 'success' | 'error';
  source?: string;
  query?: string;
  received?: number;
  inserted?: number;
  updated?: number;
  unchanged?: number;
  changes?: SyncChangeEntry59[];
  duration?: number;
  error?: string;
}

export interface KnowledgeVersionEntry59 {
  id: number;
  source: string;
  source_id: string;
  version_number: number;
  operation: 'inserted' | 'updated' | 'restored';
  category: string;
  query: string;
  title: string;
  content: string;
  url: string;
  evidence_type: string;
  metadata: string | Record<string, unknown>;
  content_hash: string;
  changed_fields: string[];
  created_at: number;
}

export interface Module59StatusResponse {
  success: boolean;
  status: Module59EngineStatus;
  sources: KnowledgeSourceId59[];
  syncStates: KnowledgeSyncState59[];
  recentRecords: KnowledgeRecord59[];
  timestamp: string;
}

export async function fetchModule59Status(): Promise<Module59StatusResponse> {
  const res = await fetch('/api/module59/status');
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Error obteniendo estado del Módulo 59');
  }
  return data;
}

export async function syncModule59Source(
  source: KnowledgeSourceId59,
  query: string
): Promise<{
  syncResult: SyncSourceResult59;
  status: Module59EngineStatus;
  syncStates: KnowledgeSyncState59[];
  recentRecords: KnowledgeRecord59[];
}> {
  const res = await fetch('/api/module59/sync', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ source, query }),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Error sincronizando fuente externa');
  }
  return data;
}

export async function syncModule59Batch(
  mode: 'sync_all' | 'update_due',
  options?: { topics?: Record<string, string[]>; interval?: number }
): Promise<{
  mode: string;
  results: SyncSourceResult59[];
  status: Module59EngineStatus;
  syncStates: KnowledgeSyncState59[];
  recentRecords: KnowledgeRecord59[];
}> {
  const res = await fetch('/api/module59/sync-all', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mode, ...(options ?? {}) }),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Error ejecutando sincronización múltiple');
  }
  return data;
}

export async function searchModule59Local(
  query: string,
  limit = 30,
  source?: KnowledgeSourceId59 | 'all'
): Promise<{
  query: string;
  count: number;
  results: KnowledgeRecord59[];
}> {
  const res = await fetch('/api/module59/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query,
      limit,
      ...(source && source !== 'all' ? { source } : {}),
    }),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Error ejecutando búsqueda local FTS5');
  }
  return data;
}

export async function invokeModule59JsonBridge(
  operation: string,
  payload: Record<string, unknown>
): Promise<{
  request: { operation: string; payload: Record<string, unknown> };
  response: unknown;
}> {
  const res = await fetch('/api/module59/bridge', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ operation, payload }),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Error invocando puente JSON del Módulo 59');
  }
  return data;
}

export async function fetchModule59History(
  source: string,
  sourceId: string
): Promise<{ versions: KnowledgeVersionEntry59[] }> {
  const res = await fetch('/api/module59/history', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ source, sourceId }),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Error obteniendo historial de versiones');
  }
  return data;
}

export async function restoreModule59Version(
  source: string,
  sourceId: string,
  versionNumber: number
): Promise<{
  restoreResult: Record<string, unknown>;
  status: Module59EngineStatus;
  syncStates: KnowledgeSyncState59[];
  recentRecords: KnowledgeRecord59[];
  versions: KnowledgeVersionEntry59[];
}> {
  const res = await fetch('/api/module59/restore', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ source, sourceId, versionNumber }),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Error restaurando versión local');
  }
  return data;
}

// =====================================================
// MODULE 59 - MOLECULAR + RAE KNOWLEDGE CONNECTORS
// =====================================================

export interface M59ConnectorsStatus {
  database: string;
  molecules: number;
  molecular_versions: number;
  rae_terms: number;
  rae_versions: number;
  concordance_candidates: number;
}

export interface M59MoleculeRecord {
  cid: number;
  preferred_name: string | null;
  formula: string | null;
  molecular_weight: number | null;
  smiles: string | null;
  inchi: string | null;
  inchikey: string | null;
  iupac_name: string | null;
  synonyms_json: string | null;
  source: string;
  content_hash: string;
  updated_at: string;
}

export interface M59RaeTermRecord {
  term_key: string;
  term: string;
  definition: string | null;
  source_id: string | null;
  edition: string | null;
  content_hash: string;
  updated_at: string;
}

export interface M59ConcordanceCandidate {
  id: number;
  cid: number;
  term_key: string;
  relation: string;
  confidence: string;
  review_status: 'PENDING_REVIEW' | 'PENDING' | 'APPROVED' | 'REJECTED';
  created_at: string;
  molecule_name: string | null;
  molecule_formula: string | null;
  rae_term: string | null;
  rae_definition: string | null;
  rae_edition: string | null;
}

export interface M59ConnectorHistoryEntry {
  id: number;
  source: string;
  operation: string;
  status: string;
  records: number;
  details: string | null;
  executed_at: string;
}

export interface M59ConnectorsSnapshot {
  success: boolean;
  status: M59ConnectorsStatus;
  molecules: M59MoleculeRecord[];
  raeTerms: M59RaeTermRecord[];
  concordances: M59ConcordanceCandidate[];
  connectorHistory: M59ConnectorHistoryEntry[];
  timestamp?: string;
}

export async function fetchM59ConnectorsStatus(): Promise<M59ConnectorsSnapshot> {
  const res = await fetch('/api/module59/connectors/status');
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Error obteniendo estado de conectores Moleculares + RAE');
  }
  return data;
}

export async function syncM59PubChem(
  moleculeName: string
): Promise<M59ConnectorsSnapshot & { syncResult: { status: string; records?: number; message?: string } }> {
  const res = await fetch('/api/module59/connectors/pubchem', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ moleculeName }),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Error sincronizando molécula con PubChem PUG-REST');
  }
  return data;
}

export async function importM59Rae(
  content: string,
  format: 'csv' | 'json' | 'jsonl',
  edition: string
): Promise<M59ConnectorsSnapshot & { importResult: { status: string; records: number } }> {
  const res = await fetch('/api/module59/connectors/rae-import', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content, format, edition }),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Error importando datos autorizados RAE');
  }
  return data;
}

export async function detectM59Concordance(): Promise<
  M59ConnectorsSnapshot & { candidates: number }
> {
  const res = await fetch('/api/module59/connectors/concordance', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Error detectando concordancia molecular/RAE');
  }
  return data;
}

export async function searchM59Connectors(query: string): Promise<{
  query: string;
  molecules: M59MoleculeRecord[];
  raeTerms: M59RaeTermRecord[];
}> {
  const res = await fetch('/api/module59/connectors/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Error buscando en conectores M59');
  }
  return data;
}

export async function reviewM59Concordance(
  id: number,
  reviewStatus: 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED'
): Promise<M59ConnectorsSnapshot> {
  const res = await fetch('/api/module59/connectors/review', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, reviewStatus }),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Error actualizando revisión de concordancia');
  }
  return data;
}

// =====================================================
// MODULE 59 - BIOLOGY KNOWLEDGE CONNECTORS
// =====================================================

export type M59BiologySourceId = 'uniprot' | 'ncbi_gene' | 'europepmc';

export interface M59BiologyStatus {
  database: string;
  proteins: number;
  protein_versions: number;
  genes: number;
  gene_versions: number;
  publications: number;
  publication_versions: number;
  bio_concordance_candidates: number;
}

export interface M59ProteinRecord {
  accession: string;
  entry_name: string | null;
  protein_name: string | null;
  gene_name: string | null;
  organism: string | null;
  tax_id: number | null;
  sequence_length: number | null;
  function_summary: string | null;
  ec_numbers_json: string | null;
  go_terms_json: string | null;
  source: string;
  content_hash: string;
  updated_at: string;
}

export interface M59GeneRecord {
  gene_id: number;
  symbol: string | null;
  description: string | null;
  organism: string | null;
  tax_id: number | null;
  chromosome: string | null;
  map_location: string | null;
  summary: string | null;
  aliases_json: string | null;
  source: string;
  content_hash: string;
  updated_at: string;
}

export interface M59BioPublicationRecord {
  pub_key: string;
  pmid: string | null;
  pmcid: string | null;
  doi: string | null;
  title: string | null;
  authors: string | null;
  journal: string | null;
  pub_year: string | null;
  abstract_text: string | null;
  is_open_access: string | null;
  query: string | null;
  source: string;
  content_hash: string;
  updated_at: string;
}

export interface M59BioConcordanceCandidate {
  id: number;
  left_type: string;
  left_id: string;
  right_type: string;
  right_id: string;
  relation: string;
  confidence: string;
  review_status: 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED';
  created_at: string;
}

export interface M59BiologySnapshot {
  success: boolean;
  status: M59BiologyStatus;
  proteins: M59ProteinRecord[];
  genes: M59GeneRecord[];
  publications: M59BioPublicationRecord[];
  concordances: M59BioConcordanceCandidate[];
  connectorHistory: M59ConnectorHistoryEntry[];
  timestamp?: string;
}

export async function fetchM59BiologyStatus(): Promise<M59BiologySnapshot> {
  const res = await fetch('/api/module59/biology/status');
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Error obteniendo estado de conectores biológicos');
  }
  return data;
}

export async function syncM59BiologySource(
  source: M59BiologySourceId,
  query: string,
  limit = 5
): Promise<M59BiologySnapshot & { syncResult: { status: string; records?: number; message?: string } }> {
  const res = await fetch('/api/module59/biology/sync', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ source, query, limit }),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Error sincronizando fuente biológica');
  }
  return data;
}

export async function detectM59BioConcordance(): Promise<
  M59BiologySnapshot & { candidates: number }
> {
  const res = await fetch('/api/module59/biology/concordance', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Error detectando concordancia biológica');
  }
  return data;
}

export async function searchM59Biology(query: string): Promise<{
  query: string;
  proteins: M59ProteinRecord[];
  genes: M59GeneRecord[];
  publications: M59BioPublicationRecord[];
}> {
  const res = await fetch('/api/module59/biology/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Error buscando en conectores biológicos');
  }
  return data;
}

export async function reviewM59BioConcordance(
  id: number,
  reviewStatus: 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED'
): Promise<M59BiologySnapshot> {
  const res = await fetch('/api/module59/biology/review', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, reviewStatus }),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Error actualizando revisión biológica');
  }
  return data;
}

// =====================================================
// MODULE 59 - BIOLOGY + NUCLEAR MEDICINE CONNECTOR
// =====================================================

export const M59_BIOLOGY_ONTOLOGY_DOMAINS: Record<string, string> = {
  cell_biology: 'Biología celular',
  cell_structure: 'Estructura celular',
  cell_metabolism: 'Metabolismo celular',
  genetics: 'Genética y biología molecular',
  proteins: 'Proteínas y biomoléculas',
  cell_signaling: 'Señalización celular',
  nuclear_physics: 'Física nuclear',
  radioactivity: 'Radiactividad',
  radionuclides: 'Radionúclidos e isótopos',
  radiopharmacy: 'Radiofarmacia',
  nuclear_medicine: 'Medicina nuclear',
  medical_imaging: 'Imagen médica PET y SPECT',
  radiotherapy: 'Terapia con radionúclidos',
};

export interface M59BiologyOntologyTerm {
  id?: number;
  term_id: string;
  source: string;
  domain: string;
  preferred_label: string;
  definition: string;
  synonyms: string;
  language: string;
  version: string;
  is_current?: number;
  source_url: string;
  raw_json?: string;
  updated_at: string;
}

export interface M59BiologyOntologySourceInfo {
  source: string;
  description: string;
  source_url: string;
  last_sync: string;
  dataset_version: string;
}

export interface M59BiologyOntologyStatus {
  total_current_terms: number;
  domains: Record<string, number>;
  sources: M59BiologyOntologySourceInfo[];
}

export interface M59BiologyOntologySnapshot {
  success: boolean;
  status: M59BiologyOntologyStatus;
  domains: Record<string, string>;
  terms: M59BiologyOntologyTerm[];
  totalVersions: number;
  timestamp?: string;
}

export async function fetchM59BiologyOntologyStatus(): Promise<M59BiologyOntologySnapshot> {
  const res = await fetch('/api/module59/biology-ontology/status');
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Error obteniendo estado de Biología + Medicina Nuclear');
  }
  return data;
}

export async function importM59BiologyOntology(
  content: string,
  format: 'csv' | 'json' | 'jsonl',
  source: string,
  version: string
): Promise<M59BiologyOntologySnapshot & { imported: number }> {
  const res = await fetch('/api/module59/biology-ontology/import', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content, format, source, version }),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Error importando términos de Biología + Medicina Nuclear');
  }
  return data;
}

export async function searchM59BiologyOntology(
  query: string,
  domain?: string,
  limit = 30
): Promise<{ query: string; domain: string | null; results: M59BiologyOntologyTerm[] }> {
  const res = await fetch('/api/module59/biology-ontology/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, domain: domain || undefined, limit }),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Error buscando en Biología + Medicina Nuclear');
  }
  return data;
}

export async function fetchM59BiologyOntologyHistory(
  termId: string,
  source?: string
): Promise<{ termId: string; versions: M59BiologyOntologyTerm[] }> {
  const params = source ? `?source=${encodeURIComponent(source)}` : '';
  const res = await fetch(
    `/api/module59/biology-ontology/history/${encodeURIComponent(termId)}${params}`
  );
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Error consultando historial del término');
  }
  return data;
}

// =====================================================
// MODULE 59 - QUANTUM PHYSICS & PROPAGATION (modulo_59_cuantica.py)
// =====================================================

export interface M59CuanticaConcepto {
  estado: string;
  descripcion: string;
  vinculos: string[];
  actualizado_en?: string;
}

export interface M59CuanticaCambio {
  fecha: string;
  clave: string;
  accion: string;
  estado_anterior: string | null;
  estado_nuevo: string;
}

export interface M59CuanticaData {
  modulo: number;
  actualizado_en: string;
  dominios_vinculados: string[];
  conceptos: Record<string, M59CuanticaConcepto>;
  historial_cambios: M59CuanticaCambio[];
}

export interface M59CuanticaPropagationEvent {
  concepto: string;
  estado: string;
  propagado_a: string[];
  timestamp: string;
}

export async function fetchM59CuanticaStatus(): Promise<{
  success: boolean;
  datos: M59CuanticaData;
  timestamp?: string;
}> {
  const res = await fetch('/api/module59/cuantica/status');
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Error obteniendo estado cuántico del Módulo 59');
  }
  return data;
}

export async function registerM59CuanticaConcept(payload: {
  clave: string;
  estado: string;
  descripcion: string;
  vinculos?: string[];
}): Promise<{
  success: boolean;
  event: M59CuanticaPropagationEvent;
  datos: M59CuanticaData;
  timestamp?: string;
}> {
  const res = await fetch('/api/module59/cuantica/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Error registrando concepto cuántico en Módulo 59');
  }
  return data;
}

export async function propagateM59CuanticaConcept(clave: string): Promise<{
  success: boolean;
  event: M59CuanticaPropagationEvent;
  datos: M59CuanticaData;
  timestamp?: string;
}> {
  const res = await fetch('/api/module59/cuantica/propagate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ clave }),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Error propagando concepto cuántico');
  }
  return data;
}

