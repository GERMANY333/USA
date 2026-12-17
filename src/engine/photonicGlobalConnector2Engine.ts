/**
 * PHOTONIC 40x40
 * UNIVERSAL GLOBAL CONNECTOR 2.0 (TypeScript Client & Types)
 *
 * Mirrors the structures of photonic_global_connector.py and communicates
 * with the real Python 3 PhotonicGlobalConnector coordinator via /api/global-connector-2/*.
 */

export const CONNECTOR_2_PROJECT_NAME = 'PHOTONIC 40x40' as const;
export const CONNECTOR_2_VERSION = '2.0' as const;
export const CONNECTOR_2_PROTECTED_IDS = ['ethics_58'] as const;
export const CONNECTOR_2_OUTPUT_DIR = '.photonic_integration' as const;

export type DiscoveredRuntime2 = 'python' | 'typescript' | 'javascript';

export interface PythonInspection2 {
  valid_syntax: boolean;
  classes?: string[];
  functions?: string[];
  error?: string;
}

export interface DiscoveredFile2 {
  path: string;
  runtime: DiscoveredRuntime2;
  size: number;
  sha256: string;
  inspection?: PythonInspection2;
}

export interface PhotonicInventory2 {
  project: string;
  version: string;
  discovered_files: number;
  files: DiscoveredFile2[];
}

export interface PhotonicModuleConfig2 {
  module_id: string;
  name?: string;
  runtime: 'python' | 'typescript';
  file: string;
  command?: string[];
  operations: string[];
  dependencies?: string[];
  timeout?: number;
  metadata?: Record<string, unknown>;
}

export interface ConnectorConfig2 {
  modules: PhotonicModuleConfig2[];
  typescript_bridges: Record<string, unknown>;
}

export interface ConnectionReportItem2 {
  module: string;
  status: 'CONNECTED' | 'ERROR';
  error?: string;
}

export interface RegistryModuleEntry2 {
  name: string;
  runtime: string;
  source: string;
  status: string;
  protected: boolean;
  operations: string[];
  dependencies: string[];
}

export interface PhotonicAuditRecord2 {
  timestamp: number;
  event: string;
  module_id: string | null;
  status: string;
  details: Record<string, unknown>;
}

export interface ProtectionCheckItem2 {
  id: string;
  label: string;
  passed: boolean;
  detail: string;
}

export interface Connector2ExecutionResult {
  success: boolean;
  module: string;
  operation?: string;
  result?: unknown;
  error?: string;
}

export interface Connector2QuickPreset {
  label: string;
  moduleId: string;
  operation: string;
  payload: Record<string, unknown>;
}

export const CONNECTOR_2_QUICK_PRESETS: Connector2QuickPreset[] = [
  {
    label: 'Módulo 59 · Status (SQLite)',
    moduleId: 'photonic_knowledge_library_59',
    operation: 'status',
    payload: {},
  },
  {
    label: 'Módulo 59 · PubChem Glucose (sync)',
    moduleId: 'photonic_knowledge_library_59',
    operation: 'sync',
    payload: { source: 'pubchem', query: 'glucose' },
  },
  {
    label: 'Módulo 59 · Buscar Glucose (search)',
    moduleId: 'photonic_knowledge_library_59',
    operation: 'search',
    payload: { query: 'glucose', limit: 10 },
  },
  {
    label: 'Motor Central TS · Registrar M59',
    moduleId: 'ts_central_engine',
    operation: 'register_module',
    payload: { name: 'photonic_knowledge_library_59' },
  },
  {
    label: 'Módulo 58 (TS Bridge) · process_request',
    moduleId: 'ethics_58',
    operation: 'process_request',
    payload: {
      module_id: 'connector_2_probe',
      action: 'analyze',
      confidence: 0.96,
      impact: 'low',
    },
  },
  {
    label: 'Python · Fonético 7+5 (analyze: fotónica)',
    moduleId: 'py_phonetic_7_5',
    operation: 'execute',
    payload: {
      operation: 'analyze',
      word: 'fotónica',
    },
  },
  {
    label: 'Python · Semántico-Filosófico (process)',
    moduleId: 'py_articulated_semantic_philosophical',
    operation: 'execute',
    payload: {
      operation: 'process',
      text: 'vida tiempo luz mente armonia etica universo',
    },
  },
  {
    label: 'TS Bridge · Reloj Subatómico (tick)',
    moduleId: 'ts_hybrid_subatomic_clock',
    operation: 'tick',
    payload: { operations: 2 },
  },
  {
    label: 'TS Bridge · Enlace Nuclear (H-2 vs He-4)',
    moduleId: 'ts_nuclear_binding',
    operation: 'compare',
    payload: { first_symbol: 'H-2', second_symbol: 'He-4' },
  },
  {
    label: 'TS Bridge · Central Médica (mitocondria)',
    moduleId: 'ts_central_medica',
    operation: 'buscar_global',
    payload: { termino: 'mitocondria' },
  },
];

export interface Connector2StateResponse {
  success: boolean;
  configExists: boolean;
  config: ConnectorConfig2 | null;
  inventory: PhotonicInventory2 | null;
  connectionReport: ConnectionReportItem2[] | null;
  registry: Record<string, RegistryModuleEntry2> | null;
  audit: PhotonicAuditRecord2[] | null;
}

export async function fetchConnector2State(): Promise<Connector2StateResponse> {
  const res = await fetch('/api/global-connector-2/state');
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Error obteniendo estado de Connector 2.0');
  }
  return data;
}

export async function runConnector2Scan(): Promise<{
  configExists: boolean;
  config: ConnectorConfig2;
  inventory: PhotonicInventory2;
  audit: PhotonicAuditRecord2[];
}> {
  const res = await fetch('/api/global-connector-2/scan', { method: 'POST' });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Error ejecutando escaneo');
  }
  return data;
}

export async function saveConnector2Config(
  payload: { preset: 'recommended' } | ConnectorConfig2
): Promise<{ config: ConnectorConfig2 }> {
  const res = await fetch('/api/global-connector-2/config', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Error guardando configuración');
  }
  return data;
}

export async function runConnector2Connect(): Promise<{
  config: ConnectorConfig2;
  inventory: PhotonicInventory2;
  connectionReport: ConnectionReportItem2[];
  registry: Record<string, RegistryModuleEntry2>;
  audit: PhotonicAuditRecord2[];
  exportInfo: { registry: string; audit: string; output: string };
}> {
  const res = await fetch('/api/global-connector-2/connect', { method: 'POST' });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Error conectando módulos');
  }
  return data;
}

export async function runConnector2Execute(
  moduleId: string,
  operation: string,
  payload: Record<string, unknown>
): Promise<{
  execution: Connector2ExecutionResult;
  connectionReport: ConnectionReportItem2[];
  registry: Record<string, RegistryModuleEntry2>;
  audit: PhotonicAuditRecord2[];
}> {
  const res = await fetch('/api/global-connector-2/execute', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ moduleId, operation, payload }),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Error ejecutando operación');
  }
  return data;
}

export async function runConnector2ProtectionTests(): Promise<{
  checks: ProtectionCheckItem2[];
  allPassed: boolean;
}> {
  const res = await fetch('/api/global-connector-2/test-protection', {
    method: 'POST',
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Error ejecutando pruebas de protección');
  }
  return data;
}
