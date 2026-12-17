import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Atom,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  CloudDownload,
  Database,
  Dna,
  Download,
  ExternalLink,
  GitCompare,
  Globe,
  History,
  RefreshCw,
  RotateCcw,
  Search,
  Share2,
  Sparkles,
  Terminal,
  Upload,
  X,
} from 'lucide-react';
import {
  M59_BIOLOGY_ONTOLOGY_DOMAINS,
  M59BiologyOntologySnapshot,
  M59BiologyOntologySourceInfo,
  M59BiologyOntologyStatus,
  M59BiologyOntologyTerm,
  M59CuanticaConcepto,
  M59CuanticaData,
  M59CuanticaPropagationEvent,
  KNOWLEDGE_SOURCE_CATALOG_59,
  KnowledgeRecord59,
  KnowledgeSourceId59,
  KnowledgeSyncState59,
  KnowledgeVersionEntry59,
  M59BioConcordanceCandidate,
  M59BioPublicationRecord,
  M59BiologySourceId,
  M59BiologyStatus,
  M59ConcordanceCandidate,
  M59ConnectorHistoryEntry,
  M59ConnectorsStatus,
  M59GeneRecord,
  M59MoleculeRecord,
  M59ProteinRecord,
  M59RaeTermRecord,
  MODULE_59_DATABASE,
  MODULE_59_ID,
  MODULE_59_VERSION,
  Module59EngineStatus,
  SyncSourceResult59,
  detectM59BioConcordance,
  detectM59Concordance,
  fetchM59BiologyOntologyHistory,
  fetchM59BiologyOntologyStatus,
  fetchM59BiologyStatus,
  fetchM59ConnectorsStatus,
  fetchM59CuanticaStatus,
  fetchModule59History,
  fetchModule59Status,
  importM59BiologyOntology,
  importM59Rae,
  invokeModule59JsonBridge,
  propagateM59CuanticaConcept,
  registerM59CuanticaConcept,
  restoreModule59Version,
  reviewM59BioConcordance,
  reviewM59Concordance,
  searchM59Biology,
  searchM59BiologyOntology,
  searchM59Connectors,
  searchModule59Local,
  syncM59BiologySource,
  syncM59PubChem,
  syncModule59Batch,
  syncModule59Source,
} from '../engine/module59KnowledgeEngine';

interface Module59KnowledgeVisualizerProps {
  onOpenPythonModal?: () => void;
}

type Module59Tab =
  | 'sincronizacion'
  | 'conectores'
  | 'biologia'
  | 'biologia_nuclear'
  | 'cuantica'
  | 'busqueda'
  | 'fuentes'
  | 'bridge';

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatEpoch(ts?: number | null): string {
  if (!ts) return '—';
  return new Date(ts * 1000).toLocaleString();
}

function parseMetadata(meta: string | Record<string, unknown>): Record<string, unknown> {
  if (meta && typeof meta === 'object') return meta;
  if (typeof meta === 'string' && meta.trim()) {
    try {
      return JSON.parse(meta);
    } catch {
      return { raw: meta };
    }
  }
  return {};
}

export const Module59KnowledgeVisualizer: React.FC<
  Module59KnowledgeVisualizerProps
> = () => {
  const [activeTab, setActiveTab] = useState<Module59Tab>('sincronizacion');

  const [engineStatus, setEngineStatus] = useState<Module59EngineStatus | null>(null);
  const [syncStates, setSyncStates] = useState<KnowledgeSyncState59[]>([]);
  const [recentRecords, setRecentRecords] = useState<KnowledgeRecord59[]>([]);

  const [isLoadingStatus, setIsLoadingStatus] = useState(false);
  const [isSyncingSource, setIsSyncingSource] = useState(false);
  const [isBatchSyncing, setIsBatchSyncing] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [isCallingBridge, setIsCallingBridge] = useState(false);

  // Sync form state
  const [selectedSource, setSelectedSource] =
    useState<KnowledgeSourceId59>('wikipedia');
  const [syncQuery, setSyncQuery] = useState('photonics');
  const [lastSyncReports, setLastSyncReports] = useState<SyncSourceResult59[]>([]);

  // Local search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchSourceFilter, setSearchSourceFilter] = useState<
    KnowledgeSourceId59 | 'all'
  >('all');
  const [searchResults, setSearchResults] = useState<KnowledgeRecord59[] | null>(
    null
  );
  const [selectedRecord, setSelectedRecord] = useState<KnowledgeRecord59 | null>(
    null
  );
  const [recordVersions, setRecordVersions] = useState<KnowledgeVersionEntry59[]>([]);
  const [isLoadingVersions, setIsLoadingVersions] = useState(false);
  const [isRestoringVersion, setIsRestoringVersion] = useState(false);

  // Bridge console state
  const [bridgeOp, setBridgeOp] = useState<string>('status');
  const [bridgePayloadText, setBridgePayloadText] = useState<string>('{}');
  const [bridgeOutput, setBridgeOutput] = useState<unknown>(null);

  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(
    null
  );

  // Molecular + RAE Connectors state
  const [connectorsStatus, setConnectorsStatus] = useState<M59ConnectorsStatus | null>(null);
  const [m59Molecules, setM59Molecules] = useState<M59MoleculeRecord[]>([]);
  const [m59RaeTerms, setM59RaeTerms] = useState<M59RaeTermRecord[]>([]);
  const [m59Concordances, setM59Concordances] = useState<M59ConcordanceCandidate[]>([]);
  const [m59History, setM59History] = useState<M59ConnectorHistoryEntry[]>([]);
  const [moleculeQuery, setMoleculeQuery] = useState('aspirin');
  const [isSyncingMolecule, setIsSyncingMolecule] = useState(false);
  const [raeFormat, setRaeFormat] = useState<'csv' | 'json' | 'jsonl'>('csv');
  const [raeEdition, setRaeEdition] = useState('DLE 23.7');
  const [raeContent, setRaeContent] = useState(
    'term,definition,source_id\naspirina,Ácido acetilsalicílico usado como analgésico y antiinflamatorio.,rae_001\ncafeína,Alcaloide estimulante del sistema nervioso central.,rae_002'
  );
  const [isImportingRae, setIsImportingRae] = useState(false);
  const [isDetectingConcordance, setIsDetectingConcordance] = useState(false);
  const [connectorSearchQuery, setConnectorSearchQuery] = useState('');
  const [connectorSearchResults, setConnectorSearchResults] = useState<{
    molecules: M59MoleculeRecord[];
    raeTerms: M59RaeTermRecord[];
  } | null>(null);
  const [isSearchingConnectors, setIsSearchingConnectors] = useState(false);
  const raeFileInputRef = useRef<HTMLInputElement | null>(null);

  // Biology Connectors state
  const [bioStatus, setBioStatus] = useState<M59BiologyStatus | null>(null);
  const [bioProteins, setBioProteins] = useState<M59ProteinRecord[]>([]);
  const [bioGenes, setBioGenes] = useState<M59GeneRecord[]>([]);
  const [bioPublications, setBioPublications] = useState<M59BioPublicationRecord[]>([]);
  const [bioConcordances, setBioConcordances] = useState<M59BioConcordanceCandidate[]>([]);
  const [bioHistory, setBioHistory] = useState<M59ConnectorHistoryEntry[]>([]);
  const [bioSource, setBioSource] = useState<M59BiologySourceId>('uniprot');
  const [bioQuery, setBioQuery] = useState('human insulin');
  const [bioLimit, setBioLimit] = useState(5);
  const [isSyncingBio, setIsSyncingBio] = useState(false);
  const [isDetectingBioConcordance, setIsDetectingBioConcordance] = useState(false);
  const [bioSearchQuery, setBioSearchQuery] = useState('');
  const [bioSearchResults, setBioSearchResults] = useState<{
    proteins: M59ProteinRecord[];
    genes: M59GeneRecord[];
    publications: M59BioPublicationRecord[];
  } | null>(null);
  const [isSearchingBio, setIsSearchingBio] = useState(false);

  // Biology + Nuclear Medicine Ontology Connector state
  const [bioOntStatus, setBioOntStatus] = useState<M59BiologyOntologyStatus | null>(null);
  const [bioOntDomains, setBioOntDomains] = useState<Record<string, string>>(
    M59_BIOLOGY_ONTOLOGY_DOMAINS
  );
  const [bioOntTerms, setBioOntTerms] = useState<M59BiologyOntologyTerm[]>([]);
  const [bioOntTotalVersions, setBioOntTotalVersions] = useState(0);
  const [bioOntFormat, setBioOntFormat] = useState<'csv' | 'json' | 'jsonl'>('csv');
  const [bioOntSource, setBioOntSource] = useState('photonic_bio_nuclear');
  const [bioOntVersion, setBioOntVersion] = useState('2026.1');
  const [bioOntContent, setBioOntContent] = useState(
    'term_id,domain,preferred_label,definition,synonyms,language\n' +
      'GO:0005739,cell_structure,Mitocondria,Orgánulo encargado de la síntesis de ATP mediante fosforilación oxidativa.,mitochondrion|condrioma,es\n' +
      'NM:FDG18,radiopharmacy,Fluorodesoxiglucosa (18F-FDG),Radiofármaco análogo de glucosa marcado con flúor-18 para tomografía PET.,FDG|18F-FDG|Fludeoxyglucose F18,es\n' +
      'NM:TC99M,radionuclides,Tecnecio-99m,Isómero nuclear metaestable emisor gamma utilizado en gammagrafía SPECT.,Tc-99m|99mTc,es'
  );
  const [isImportingBioOnt, setIsImportingBioOnt] = useState(false);
  const [bioOntSearchQuery, setBioOntSearchQuery] = useState('');
  const [bioOntDomainFilter, setBioOntDomainFilter] = useState('');
  const [bioOntSearchResults, setBioOntSearchResults] = useState<
    M59BiologyOntologyTerm[] | null
  >(null);
  const [isSearchingBioOnt, setIsSearchingBioOnt] = useState(false);
  const [selectedBioOntTerm, setSelectedBioOntTerm] =
    useState<M59BiologyOntologyTerm | null>(null);
  const [bioOntHistory, setBioOntHistory] = useState<M59BiologyOntologyTerm[]>([]);
  const [isLoadingBioOntHistory, setIsLoadingBioOntHistory] = useState(false);
  const bioOntFileInputRef = useRef<HTMLInputElement | null>(null);

  // Quantum Physics & Cross-Domain Propagation state (modulo_59_cuantica.py)
  const [cuanticaData, setCuanticaData] = useState<M59CuanticaData | null>(null);
  const [cuanticaClave, setCuanticaClave] = useState('gravedad_cuantica_de_bucles');
  const [cuanticaEstado, setCuanticaEstado] = useState<'confirmado' | 'hipotesis' | 'en_revision'>('hipotesis');
  const [cuanticaDescripcion, setCuanticaDescripcion] = useState(
    'Cuantización del espacio-tiempo en redes de espín discretas.'
  );
  const [cuanticaVinculos, setCuanticaVinculos] = useState<string[]>([
    'fisica_nuclear',
    'estructuras_moleculares',
    'linguistica',
  ]);
  const [lastCuanticaEvent, setLastCuanticaEvent] =
    useState<M59CuanticaPropagationEvent | null>(null);
  const [isSavingCuantica, setIsSavingCuantica] = useState(false);
  const [propagatingClave, setPropagatingClave] = useState<string | null>(null);

  const applyConnectorsSnapshot = (snap: {
    status: M59ConnectorsStatus;
    molecules: M59MoleculeRecord[];
    raeTerms: M59RaeTermRecord[];
    concordances: M59ConcordanceCandidate[];
    connectorHistory: M59ConnectorHistoryEntry[];
  }) => {
    setConnectorsStatus(snap.status);
    setM59Molecules(snap.molecules);
    setM59RaeTerms(snap.raeTerms);
    setM59Concordances(snap.concordances);
    setM59History(snap.connectorHistory);
  };

  const applyBiologySnapshot = (snap: {
    status: M59BiologyStatus;
    proteins: M59ProteinRecord[];
    genes: M59GeneRecord[];
    publications: M59BioPublicationRecord[];
    concordances: M59BioConcordanceCandidate[];
    connectorHistory: M59ConnectorHistoryEntry[];
  }) => {
    setBioStatus(snap.status);
    setBioProteins(snap.proteins);
    setBioGenes(snap.genes);
    setBioPublications(snap.publications);
    setBioConcordances(snap.concordances);
    setBioHistory(snap.connectorHistory);
  };

  const applyBiologyOntologySnapshot = (snap: M59BiologyOntologySnapshot) => {
    setBioOntStatus(snap.status);
    if (snap.domains && Object.keys(snap.domains).length > 0) {
      setBioOntDomains(snap.domains);
    }
    setBioOntTerms(snap.terms);
    setBioOntTotalVersions(snap.totalVersions);
  };

  const refreshStatus = async () => {
    setIsLoadingStatus(true);
    try {
      const [data, connData, bioData, bioOntData, cuanticaResp] = await Promise.all([
        fetchModule59Status(),
        fetchM59ConnectorsStatus().catch(() => null),
        fetchM59BiologyStatus().catch(() => null),
        fetchM59BiologyOntologyStatus().catch(() => null),
        fetchM59CuanticaStatus().catch(() => null),
      ]);
      setEngineStatus(data.status);
      setSyncStates(data.syncStates);
      setRecentRecords(data.recentRecords);
      if (!selectedRecord && data.recentRecords.length > 0) {
        setSelectedRecord(data.recentRecords[0]);
      }
      if (connData) {
        applyConnectorsSnapshot(connData);
      }
      if (bioData) {
        applyBiologySnapshot(bioData);
      }
      if (bioOntData) {
        applyBiologyOntologySnapshot(bioOntData);
      }
      if (cuanticaResp?.datos) {
        setCuanticaData(cuanticaResp.datos);
      }
    } catch {
      // Backend might still be initializing
    } finally {
      setIsLoadingStatus(false);
    }
  };

  useEffect(() => {
    void refreshStatus();
  }, []);

  useEffect(() => {
    if (!selectedRecord) {
      setRecordVersions([]);
      return;
    }
    let active = true;
    setIsLoadingVersions(true);
    fetchModule59History(selectedRecord.source, selectedRecord.source_id)
      .then((data) => {
        if (active) setRecordVersions(data.versions);
      })
      .catch(() => {
        if (active) setRecordVersions([]);
      })
      .finally(() => {
        if (active) setIsLoadingVersions(false);
      });
    return () => {
      active = false;
    };
  }, [selectedRecord?.source, selectedRecord?.source_id, selectedRecord?.updated_at]);

  const totalRecords = engineStatus?.database?.total_records ?? 0;
  const totalVersions = engineStatus?.database?.total_versions ?? 0;
  const dbSizeBytes = engineStatus?.database?.database_size_bytes ?? 0;
  const sourceCounts = engineStatus?.database?.sources ?? [];

  const sourceCountMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const s of sourceCounts) {
      map[s.source] = s.total;
    }
    return map;
  }, [sourceCounts]);

  const displayedRecords = useMemo(() => {
    const list = searchResults !== null ? searchResults : recentRecords;
    if (searchSourceFilter === 'all') return list;
    return list.filter((r) => r.source === searchSourceFilter);
  }, [searchResults, recentRecords, searchSourceFilter]);

  const handleSyncSource = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = syncQuery.trim();
    if (!clean) {
      setFeedback({
        ok: false,
        text: 'Ingresa una consulta válida para sincronizar la fuente externa.',
      });
      return;
    }
    setIsSyncingSource(true);
    setFeedback(null);
    try {
      const data = await syncModule59Source(selectedSource, clean);
      setEngineStatus(data.status);
      setSyncStates(data.syncStates);
      setRecentRecords(data.recentRecords);
      setLastSyncReports([data.syncResult]);
      if (data.recentRecords.length > 0) {
        setSelectedRecord(data.recentRecords[0]);
      }
      setFeedback({
        ok: data.syncResult.status === 'success',
        text:
          data.syncResult.status === 'success'
            ? `Sincronizado ${selectedSource} ('${clean}'): ${data.syncResult.received ?? 0} recibidos · ${data.syncResult.inserted ?? 0} nuevos · ${data.syncResult.updated ?? 0} actualizados · ${data.syncResult.unchanged ?? 0} sin cambios.`
            : `Error en ${selectedSource}: ${data.syncResult.error || 'Fallo de red'}`,
      });
    } catch (err) {
      setFeedback({
        ok: false,
        text: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setIsSyncingSource(false);
    }
  };

  const handleBatchSync = async (mode: 'update_due' | 'sync_all') => {
    setIsBatchSyncing(true);
    setFeedback(null);
    try {
      const data = await syncModule59Batch(mode);
      setEngineStatus(data.status);
      setSyncStates(data.syncStates);
      setRecentRecords(data.recentRecords);
      setLastSyncReports(data.results);
      if (data.recentRecords.length > 0) {
        setSelectedRecord(data.recentRecords[0]);
      }
      const okCount = data.results.filter((r) => r.status === 'success').length;
      setFeedback({
        ok: okCount > 0 || data.results.length === 0,
        text:
          data.results.length === 0
            ? 'Todas las fuentes y temas predeterminados ya están actualizados dentro del intervalo (86400s).'
            : `Sincronización ${mode} completada: ${okCount}/${data.results.length} consultas exitosas.`,
      });
    } catch (err) {
      setFeedback({
        ok: false,
        text: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setIsBatchSyncing(false);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = searchQuery.trim();
    if (!clean) {
      setSearchResults(null);
      return;
    }
    setIsSearching(true);
    setFeedback(null);
    try {
      const data = await searchModule59Local(clean, 30, searchSourceFilter);
      setSearchResults(data.results);
      setSelectedRecord(data.results[0] ?? null);
      setFeedback({
        ok: true,
        text: `Búsqueda FTS5 '${clean}': ${data.count} registro(s) recuperado(s) de ${MODULE_59_DATABASE}.`,
      });
    } catch (err) {
      setFeedback({
        ok: false,
        text: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setIsSearching(false);
    }
  };

  const handleRestoreVersion = async (versionNumber: number) => {
    if (!selectedRecord) return;
    setIsRestoringVersion(true);
    setFeedback(null);
    try {
      const data = await restoreModule59Version(
        selectedRecord.source,
        selectedRecord.source_id,
        versionNumber
      );
      setEngineStatus(data.status);
      setSyncStates(data.syncStates);
      setRecentRecords(data.recentRecords);
      setRecordVersions(data.versions);
      const updated = data.recentRecords.find(
        (r) =>
          r.source === selectedRecord.source &&
          r.source_id === selectedRecord.source_id
      );
      if (updated) setSelectedRecord(updated);
      setFeedback({
        ok: true,
        text: `Versión local v${versionNumber} restaurada sin perder historial (nueva versión registrada en SQLite).`,
      });
    } catch (err) {
      setFeedback({
        ok: false,
        text: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setIsRestoringVersion(false);
    }
  };

  const handleInvokeBridge = async () => {
    setIsCallingBridge(true);
    setFeedback(null);
    try {
      let parsed: Record<string, unknown> = {};
      if (bridgePayloadText.trim()) {
        const raw = JSON.parse(bridgePayloadText);
        if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
          throw new Error('El payload del puente debe ser un objeto JSON.');
        }
        parsed = raw as Record<string, unknown>;
      }
      const data = await invokeModule59JsonBridge(bridgeOp, parsed);
      setBridgeOutput(data);
      setFeedback({
        ok: true,
        text: `Puente JSON stdin/stdout ejecutado: operation='${bridgeOp}'.`,
      });
    } catch (err) {
      setFeedback({
        ok: false,
        text: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setIsCallingBridge(false);
    }
  };

  const handleExportSnapshot = () => {
    const snapshot = {
      module: MODULE_59_ID,
      version: MODULE_59_VERSION,
      database: engineStatus?.database ?? null,
      sync_states: syncStates,
      records: displayedRecords,
      exported_at: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(snapshot, null, 4)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `photonic_knowledge_59_snapshot.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSyncMolecule = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = moleculeQuery.trim();
    if (!clean) {
      setFeedback({ ok: false, text: 'Ingresa el nombre de una molécula para consultar PubChem.' });
      return;
    }
    setIsSyncingMolecule(true);
    setFeedback(null);
    try {
      const data = await syncM59PubChem(clean);
      applyConnectorsSnapshot(data);
      const ok = data.syncResult.status === 'success';
      setFeedback({
        ok,
        text: ok
          ? `PubChem PUG-REST ('${clean}'): ${data.syncResult.records ?? 0} molécula(s) sincronizada(s) con historial SHA-256 en m59_molecule.`
          : `Error PubChem ('${clean}'): ${data.syncResult.message || 'No encontrado'}`,
      });
    } catch (err) {
      setFeedback({ ok: false, text: err instanceof Error ? err.message : String(err) });
    } finally {
      setIsSyncingMolecule(false);
    }
  };

  const handleRaeFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (ext === 'csv' || ext === 'json' || ext === 'jsonl' || ext === 'ndjson') {
      setRaeFormat(ext === 'ndjson' ? 'jsonl' : ext);
    }
    const text = await file.text();
    setRaeContent(text);
    setFeedback({ ok: true, text: `Archivo RAE cargado: ${file.name} (${text.length} caracteres).` });
  };

  const handleImportRae = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!raeContent.trim()) {
      setFeedback({ ok: false, text: 'Proporciona datos CSV, JSON o JSONL autorizados para importar.' });
      return;
    }
    setIsImportingRae(true);
    setFeedback(null);
    try {
      const data = await importM59Rae(raeContent, raeFormat, raeEdition);
      applyConnectorsSnapshot(data);
      setFeedback({
        ok: true,
        text: `Importación RAE completada (${raeFormat.toUpperCase()}, edición '${raeEdition}'): ${data.importResult.records} término(s) guardados en m59_rae_term.`,
      });
    } catch (err) {
      setFeedback({ ok: false, text: err instanceof Error ? err.message : String(err) });
    } finally {
      setIsImportingRae(false);
    }
  };

  const handleDetectConcordance = async () => {
    setIsDetectingConcordance(true);
    setFeedback(null);
    try {
      const data = await detectM59Concordance();
      applyConnectorsSnapshot(data);
      setFeedback({
        ok: true,
        text: `Escaneo de concordancia molecular/RAE completado: ${data.candidates} candidato(s) detectado(s) en m59_concordance.`,
      });
    } catch (err) {
      setFeedback({ ok: false, text: err instanceof Error ? err.message : String(err) });
    } finally {
      setIsDetectingConcordance(false);
    }
  };

  const handleReviewConcordance = async (
    id: number,
    reviewStatus: 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED'
  ) => {
    try {
      const data = await reviewM59Concordance(id, reviewStatus);
      applyConnectorsSnapshot(data);
    } catch (err) {
      setFeedback({ ok: false, text: err instanceof Error ? err.message : String(err) });
    }
  };

  const handleSearchConnectors = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = connectorSearchQuery.trim();
    if (!clean) {
      setConnectorSearchResults(null);
      return;
    }
    setIsSearchingConnectors(true);
    setFeedback(null);
    try {
      const data = await searchM59Connectors(clean);
      setConnectorSearchResults({ molecules: data.molecules, raeTerms: data.raeTerms });
    } catch (err) {
      setFeedback({ ok: false, text: err instanceof Error ? err.message : String(err) });
    } finally {
      setIsSearchingConnectors(false);
    }
  };

  const handleSyncBio = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = bioQuery.trim();
    if (!clean) {
      setFeedback({ ok: false, text: 'Ingresa una consulta biológica válida.' });
      return;
    }
    setIsSyncingBio(true);
    setFeedback(null);
    try {
      const data = await syncM59BiologySource(bioSource, clean, bioLimit);
      applyBiologySnapshot(data);
      const ok = data.syncResult.status === 'success';
      setFeedback({
        ok,
        text: ok
          ? `Conector Biología (${bioSource}, '${clean}'): ${data.syncResult.records ?? 0} registro(s) persistido(s) en photonic_knowledge.db.`
          : `Error en ${bioSource}: ${data.syncResult.message || 'Fallo de red'}`,
      });
    } catch (err) {
      setFeedback({ ok: false, text: err instanceof Error ? err.message : String(err) });
    } finally {
      setIsSyncingBio(false);
    }
  };

  const handleDetectBioConcordance = async () => {
    setIsDetectingBioConcordance(true);
    setFeedback(null);
    try {
      const data = await detectM59BioConcordance();
      applyBiologySnapshot(data);
      setFeedback({
        ok: true,
        text: `Escaneo de concordancia biológica completado: ${data.candidates} nuevo(s) candidato(s) en m59_bio_concordance.`,
      });
    } catch (err) {
      setFeedback({ ok: false, text: err instanceof Error ? err.message : String(err) });
    } finally {
      setIsDetectingBioConcordance(false);
    }
  };

  const handleReviewBioConcordance = async (
    id: number,
    reviewStatus: 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED'
  ) => {
    try {
      const data = await reviewM59BioConcordance(id, reviewStatus);
      applyBiologySnapshot(data);
    } catch (err) {
      setFeedback({ ok: false, text: err instanceof Error ? err.message : String(err) });
    }
  };

  const handleSearchBio = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = bioSearchQuery.trim();
    if (!clean) {
      setBioSearchResults(null);
      return;
    }
    setIsSearchingBio(true);
    setFeedback(null);
    try {
      const data = await searchM59Biology(clean);
      setBioSearchResults({
        proteins: data.proteins,
        genes: data.genes,
        publications: data.publications,
      });
    } catch (err) {
      setFeedback({ ok: false, text: err instanceof Error ? err.message : String(err) });
    } finally {
      setIsSearchingBio(false);
    }
  };

  const handleBioOntFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (ext === 'csv' || ext === 'json' || ext === 'jsonl' || ext === 'ndjson') {
      setBioOntFormat(ext === 'ndjson' ? 'jsonl' : ext);
    }
    const text = await file.text();
    setBioOntContent(text);
    setFeedback({
      ok: true,
      text: `Archivo Biología/Medicina Nuclear cargado: ${file.name} (${text.length} caracteres).`,
    });
  };

  const handleImportBioOnt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bioOntContent.trim()) {
      setFeedback({
        ok: false,
        text: 'Proporciona registros CSV, JSON o JSONL para importar.',
      });
      return;
    }
    if (!bioOntSource.trim() || !bioOntVersion.trim()) {
      setFeedback({
        ok: false,
        text: 'Especifica fuente y versión del dataset.',
      });
      return;
    }
    setIsImportingBioOnt(true);
    setFeedback(null);
    try {
      const data = await importM59BiologyOntology(
        bioOntContent,
        bioOntFormat,
        bioOntSource.trim(),
        bioOntVersion.trim()
      );
      applyBiologyOntologySnapshot(data);
      setBioOntSearchResults(null);
      setFeedback({
        ok: true,
        text: `Importación completada (${bioOntSource.trim()} @ ${bioOntVersion.trim()}): ${data.imported} término(s) guardado(s) en m59_biology_term conservando versiones anteriores.`,
      });
    } catch (err) {
      setFeedback({ ok: false, text: err instanceof Error ? err.message : String(err) });
    } finally {
      setIsImportingBioOnt(false);
    }
  };

  const handleSearchBioOnt = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = bioOntSearchQuery.trim();
    if (!clean && !bioOntDomainFilter) {
      setBioOntSearchResults(null);
      return;
    }
    setIsSearchingBioOnt(true);
    setFeedback(null);
    try {
      const data = await searchM59BiologyOntology(clean, bioOntDomainFilter || undefined, 50);
      setBioOntSearchResults(data.results);
    } catch (err) {
      setFeedback({ ok: false, text: err instanceof Error ? err.message : String(err) });
    } finally {
      setIsSearchingBioOnt(false);
    }
  };

  const handleInspectBioOntHistory = async (term: M59BiologyOntologyTerm) => {
    setSelectedBioOntTerm(term);
    setIsLoadingBioOntHistory(true);
    try {
      const data = await fetchM59BiologyOntologyHistory(term.term_id, term.source);
      setBioOntHistory(data.versions);
    } catch (err) {
      setBioOntHistory([]);
      setFeedback({ ok: false, text: err instanceof Error ? err.message : String(err) });
    } finally {
      setIsLoadingBioOntHistory(false);
    }
  };

  const handleToggleCuanticaVinculo = (dominio: string) => {
    setCuanticaVinculos((prev) =>
      prev.includes(dominio) ? prev.filter((d) => d !== dominio) : [...prev, dominio]
    );
  };

  const handleRegisterCuantica = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cuanticaClave.trim() || !cuanticaDescripcion.trim()) {
      setFeedback({
        ok: false,
        text: 'Ingresa clave y descripción para registrar el concepto cuántico.',
      });
      return;
    }
    setIsSavingCuantica(true);
    setFeedback(null);
    try {
      const res = await registerM59CuanticaConcept({
        clave: cuanticaClave.trim(),
        estado: cuanticaEstado,
        descripcion: cuanticaDescripcion.trim(),
        vinculos: cuanticaVinculos,
      });
      setCuanticaData(res.datos);
      setLastCuanticaEvent(res.event);
      setFeedback({
        ok: true,
        text: `Concepto '${res.event.concepto}' (${res.event.estado}) guardado y propagado a ${res.event.propagado_a.length} dominio(s).`,
      });
    } catch (err) {
      setFeedback({ ok: false, text: err instanceof Error ? err.message : String(err) });
    } finally {
      setIsSavingCuantica(false);
    }
  };

  const handlePropagateCuantica = async (clave: string) => {
    setPropagatingClave(clave);
    setFeedback(null);
    try {
      const res = await propagateM59CuanticaConcept(clave);
      setCuanticaData(res.datos);
      setLastCuanticaEvent(res.event);
      setFeedback({
        ok: true,
        text: `Propagación emitida para '${res.event.concepto}' → [${res.event.propagado_a.join(', ')}].`,
      });
    } catch (err) {
      setFeedback({ ok: false, text: err instanceof Error ? err.message : String(err) });
    } finally {
      setPropagatingClave(null);
    }
  };

  return (
    <section
      id="module-59-knowledge-library"
      className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
            <span>PHOTONIC 40x40</span>
            <span aria-hidden="true">·</span>
            <span>MODULE 59</span>
            <span aria-hidden="true">·</span>
            <span>v{MODULE_59_VERSION}</span>
            <span aria-hidden="true">·</span>
            <span>{MODULE_59_DATABASE}</span>
          </div>
          <h2 className="text-xl font-semibold text-slate-100 tracking-tight">
            Universal Knowledge Library Engine (SQLite WAL + FTS5)
          </h2>
          <p className="text-sm text-slate-400 max-w-3xl">
            Repositorio científico persistente con sincronización incremental de fuentes
            externas verificables (Wikipedia, PubChem, Europe PMC, UniProt, arXiv),
            trazabilidad por SHA-256 e indexación local de texto completo.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={refreshStatus}
            disabled={isLoadingStatus}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isLoadingStatus ? 'animate-spin' : ''}`}
            />
            <span>Actualizar Estado</span>
          </button>

          <button
            type="button"
            onClick={() => handleBatchSync('update_due')}
            disabled={isBatchSyncing}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 transition-colors cursor-pointer disabled:opacity-50"
          >
            <CloudDownload className="w-3.5 h-3.5" />
            <span>
              {isBatchSyncing ? 'Sincronizando...' : 'Actualizar Pendientes (update_due)'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleExportSnapshot}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Exportar JSON</span>
          </button>
        </div>
      </div>

      {/* Telemetry Strip (Tabular Numerals, Zero Pills) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-b border-slate-800 pb-5">
        <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3.5">
          <div className="text-[11px] text-slate-400 font-mono">Registros Almacenados</div>
          <div className="mt-1 text-2xl font-mono font-semibold text-slate-100 tabular-nums">
            {totalRecords}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-500 font-mono tabular-nums">
            {totalVersions} versiones históricas guardadas
          </div>
        </div>

        <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3.5">
          <div className="text-[11px] text-slate-400 font-mono">Base de Datos SQLite</div>
          <div className="mt-1 text-2xl font-mono font-semibold text-cyan-300 tabular-nums">
            {formatBytes(dbSizeBytes)}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-500 font-mono">
            WAL + índice FTS5 activo
          </div>
        </div>

        <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3.5">
          <div className="text-[11px] text-slate-400 font-mono">Fuentes con Datos</div>
          <div className="mt-1 text-2xl font-mono font-semibold text-emerald-400 tabular-nums">
            {sourceCounts.length}
            <span className="text-xs font-normal text-slate-500 ml-1.5">/ 5</span>
          </div>
          <div className="mt-0.5 text-[11px] text-slate-500 font-mono">
            {syncStates.length} consultas registradas
          </div>
        </div>

        <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3.5">
          <div className="text-[11px] text-slate-400 font-mono">Estado del Motor</div>
          <div className="mt-1 text-base font-mono font-semibold text-emerald-400">
            ● {(engineStatus?.status ?? 'ready').toUpperCase()}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-500 font-mono truncate">
            {MODULE_59_ID}
          </div>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`flex items-start justify-between gap-3 px-4 py-3 rounded-lg border text-xs ${
            feedback.ok
              ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-200'
              : 'bg-rose-950/40 border-rose-500/30 text-rose-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.ok ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-slate-400 hover:text-slate-200 font-mono cursor-pointer"
          >
            cerrar
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
        {[
          {
            id: 'sincronizacion' as const,
            label: 'Sincronización Externa',
            icon: CloudDownload,
          },
          {
            id: 'conectores' as const,
            label: 'Conectores Moleculares + RAE',
            icon: Atom,
          },
          {
            id: 'biologia' as const,
            label: 'Conectores Biología',
            icon: Dna,
          },
          {
            id: 'biologia_nuclear' as const,
            label: 'Biología + Medicina Nuclear',
            icon: Atom,
          },
          {
            id: 'cuantica' as const,
            label: 'Física Cuántica',
            icon: Sparkles,
          },
          {
            id: 'busqueda' as const,
            label: 'Búsqueda Local FTS5 y Trazabilidad',
            icon: Search,
          },
          {
            id: 'fuentes' as const,
            label: 'Adaptadores de Fuentes (5)',
            icon: Globe,
          },
          {
            id: 'bridge' as const,
            label: 'Puente JSON stdin/stdout',
            icon: Terminal,
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-slate-800 text-cyan-300 border border-cyan-500/40'
                  : 'bg-slate-950/50 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: SINCRONIZACIÓN EXTERNA */}
      {activeTab === 'sincronizacion' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 bg-slate-950/60 border border-slate-800 rounded-lg p-4 space-y-4">
            <div className="text-xs font-semibold text-slate-200 border-b border-slate-800 pb-2">
              Sincronizar Fuente Específica
            </div>

            <form onSubmit={handleSyncSource} className="space-y-3">
              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">
                  Fuente Externa
                </label>
                <select
                  value={selectedSource}
                  onChange={(e) => {
                    const next = e.target.value as KnowledgeSourceId59;
                    setSelectedSource(next);
                    const desc = KNOWLEDGE_SOURCE_CATALOG_59.find((s) => s.id === next);
                    if (desc?.defaultTopics[0]) {
                      setSyncQuery(desc.defaultTopics[0]);
                    }
                  }}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-slate-200"
                >
                  {KNOWLEDGE_SOURCE_CATALOG_59.map((src) => (
                    <option key={src.id} value={src.id}>
                      {src.id} — {src.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">
                  Consulta / Tópico Científico
                </label>
                <input
                  type="text"
                  value={syncQuery}
                  onChange={(e) => setSyncQuery(e.target.value)}
                  placeholder="ej: quantum photonics, water, insulin..."
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-cyan-500/50"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {[
                  { s: 'wikipedia' as const, q: 'photonics' },
                  { s: 'pubchem' as const, q: 'glucose' },
                  { s: 'europepmc' as const, q: 'molecular biology' },
                  { s: 'uniprot' as const, q: 'human insulin' },
                  { s: 'arxiv' as const, q: 'quantum physics' },
                ].map((preset) => (
                  <button
                    key={`${preset.s}-${preset.q}`}
                    type="button"
                    onClick={() => {
                      setSelectedSource(preset.s);
                      setSyncQuery(preset.q);
                    }}
                    className="px-2 py-1 rounded text-[11px] font-mono bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 cursor-pointer"
                  >
                    {preset.s}: {preset.q}
                  </button>
                ))}
              </div>

              <button
                type="submit"
                disabled={isSyncingSource}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 cursor-pointer disabled:opacity-50"
              >
                <CloudDownload className="w-3.5 h-3.5" />
                <span>
                  {isSyncingSource
                    ? `Consultando ${selectedSource}...`
                    : 'Ejecutar sync_source()'}
                </span>
              </button>
            </form>

            <div className="pt-3 border-t border-slate-800 space-y-2">
              <div className="text-[11px] font-mono text-slate-400">
                Sincronización Completa Predeterminada:
              </div>
              <button
                type="button"
                onClick={() => handleBatchSync('sync_all')}
                disabled={isBatchSyncing}
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer disabled:opacity-50"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${isBatchSyncing ? 'animate-spin' : ''}`}
                />
                <span>Ejecutar sync_all() (5 fuentes)</span>
              </button>
            </div>
          </div>

          {/* Sync State & Latest Sync Results */}
          <div className="lg:col-span-2 space-y-4">
            {lastSyncReports.length > 0 && (
              <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-4 space-y-2">
                <div className="text-xs font-mono font-semibold text-cyan-300">
                  Resultado de Última Sincronización
                </div>
                <div className="divide-y divide-slate-800/80">
                  {lastSyncReports.map((rep, idx) => (
                    <div
                      key={`${rep.source}-${rep.query}-${idx}`}
                      className="py-2 flex flex-wrap items-center justify-between gap-2 text-xs font-mono"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={
                            rep.status === 'success'
                              ? 'text-emerald-400'
                              : 'text-rose-400'
                          }
                        >
                          ● {rep.status.toUpperCase()}
                        </span>
                        <span className="text-slate-200">{rep.source}</span>
                        <span className="text-slate-500">"{rep.query}"</span>
                      </div>
                      {rep.status === 'success' ? (
                        <div className="text-[11px] text-slate-400 tabular-nums">
                          {rep.received} recibidos · +{rep.inserted} ins · ~{rep.updated} act ·{' '}
                          {rep.unchanged} igual ({rep.duration}s)
                        </div>
                      ) : (
                        <div className="text-[11px] text-rose-400">{rep.error}</div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-slate-950/60 border border-slate-800 rounded-lg overflow-hidden">
              <div className="px-4 py-2.5 border-b border-slate-800 flex items-center justify-between text-xs font-mono text-slate-300">
                <span>Historial de Estado (tabla sync_state)</span>
                <span className="tabular-nums">{syncStates.length} entradas</span>
              </div>
              {syncStates.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500">
                  Aún no hay sincronizaciones registradas en{' '}
                  <span className="font-mono">{MODULE_59_DATABASE}</span>. Ejecuta{' '}
                  <span className="text-emerald-300 font-mono">sync_source()</span> para
                  recuperar registros científicos reales.
                </div>
              ) : (
                <div className="max-h-72 overflow-y-auto divide-y divide-slate-800/70">
                  {syncStates.map((st) => (
                    <div
                      key={`${st.source}-${st.query}`}
                      className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-2 font-mono">
                          <span
                            className={
                              st.last_status === 'success'
                                ? 'text-emerald-400'
                                : 'text-rose-400'
                            }
                          >
                            {st.last_status}
                          </span>
                          <span className="text-slate-200 font-semibold">
                            {st.source}
                          </span>
                          <span className="text-cyan-300">"{st.query}"</span>
                        </div>
                        {st.error && (
                          <div className="text-[11px] text-rose-400 font-mono mt-0.5">
                            {st.error}
                          </div>
                        )}
                      </div>
                      <div className="text-right font-mono text-[11px] text-slate-400 tabular-nums">
                        <div>{st.records_received} registros</div>
                        <div className="flex items-center gap-1 text-slate-500">
                          <Clock className="w-3 h-3" />
                          <span>{formatEpoch(st.last_sync)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: BÚSQUEDA LOCAL FTS5 Y TRAZABILIDAD */}
      {activeTab === 'busqueda' && (
        <div className="space-y-4">
          <form
            onSubmit={handleSearch}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
          >
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar en FTS5 (título, contenido, categoría, fuente)..."
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
              />
            </div>

            <select
              value={searchSourceFilter}
              onChange={(e) =>
                setSearchSourceFilter(e.target.value as KnowledgeSourceId59 | 'all')
              }
              className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono text-slate-200"
            >
              <option value="all">Todas las fuentes</option>
              {KNOWLEDGE_SOURCE_CATALOG_59.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.id}
                </option>
              ))}
            </select>

            <button
              type="submit"
              disabled={isSearching}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 cursor-pointer disabled:opacity-50"
            >
              {isSearching ? 'Buscando...' : 'Buscar FTS5'}
            </button>

            {searchResults !== null && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSearchResults(null);
                  setSelectedRecord(recentRecords[0] ?? null);
                }}
                className="px-3 py-2 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 cursor-pointer"
              >
                Ver Recientes
              </button>
            )}
          </form>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Results list */}
            <div className="lg:col-span-1 bg-slate-950/60 border border-slate-800 rounded-lg overflow-hidden">
              <div className="px-4 py-2.5 border-b border-slate-800 flex items-center justify-between text-xs font-mono text-slate-400">
                <span>
                  {searchResults !== null ? 'Resultados FTS5' : 'Registros Recientes'} (
                  {displayedRecords.length})
                </span>
                <Database className="w-3.5 h-3.5 text-cyan-400" />
              </div>

              {displayedRecords.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500">
                  No hay registros almacenados que coincidan. Sincroniza una fuente en la
                  pestaña <span className="text-cyan-300">Sincronización Externa</span>.
                </div>
              ) : (
                <div className="max-h-96 overflow-y-auto divide-y divide-slate-800/70">
                  {displayedRecords.map((rec) => {
                    const active = selectedRecord?.id === rec.id &&
                      selectedRecord?.source_id === rec.source_id;
                    return (
                      <button
                        key={`${rec.source}-${rec.source_id}`}
                        type="button"
                        onClick={() => setSelectedRecord(rec)}
                        className={`w-full text-left px-4 py-3 transition-colors cursor-pointer ${
                          active ? 'bg-slate-800/70' : 'hover:bg-slate-900/80'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                          <span className="text-cyan-300">{rec.source}</span>
                          <span className="text-slate-500">{rec.category}</span>
                        </div>
                        <div className="mt-1 text-xs font-medium text-slate-100 line-clamp-2">
                          {rec.title || rec.source_id}
                        </div>
                        <div className="mt-1 text-[11px] font-mono text-slate-500 truncate">
                          {rec.evidence_type} · {rec.source_id}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Detail & Traceability Panel */}
            <div className="lg:col-span-2 bg-slate-950/60 border border-slate-800 rounded-lg p-4 space-y-4">
              {selectedRecord ? (
                <>
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-slate-800 pb-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-slate-400">
                        <span className="text-cyan-300 font-semibold">
                          {selectedRecord.source}
                        </span>
                        <span>·</span>
                        <span>{selectedRecord.evidence_type}</span>
                        <span>·</span>
                        <span>ID: {selectedRecord.source_id}</span>
                      </div>
                      <h3 className="text-base font-semibold text-slate-100">
                        {selectedRecord.title || selectedRecord.source_id}
                      </h3>
                    </div>

                    {selectedRecord.url && (
                      <a
                        href={selectedRecord.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 shrink-0"
                      >
                        <span>Fuente Original</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[11px] font-mono">
                    <div className="bg-slate-900/80 border border-slate-800 rounded p-2.5">
                      <div className="text-slate-500">Consulta Origen</div>
                      <div className="text-slate-200 mt-0.5 truncate">
                        {selectedRecord.query || '—'}
                      </div>
                    </div>
                    <div className="bg-slate-900/80 border border-slate-800 rounded p-2.5">
                      <div className="text-slate-500">Actualizado</div>
                      <div className="text-slate-200 mt-0.5">
                        {formatEpoch(selectedRecord.updated_at)}
                      </div>
                    </div>
                    <div className="bg-slate-900/80 border border-slate-800 rounded p-2.5">
                      <div className="text-slate-500">Content SHA-256</div>
                      <div className="text-emerald-400 mt-0.5 truncate">
                        {selectedRecord.content_hash}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-[11px] font-mono text-slate-400">
                      Contenido Recuperado
                    </div>
                    <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-200 whitespace-pre-wrap max-h-56 overflow-y-auto leading-relaxed">
                      {selectedRecord.content || '(Sin extracto textual)'}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-[11px] font-mono text-slate-400">
                      Metadatos y Trazabilidad
                    </div>
                    <pre className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-[11px] font-mono text-cyan-200 overflow-x-auto max-h-40">
                      {JSON.stringify(parseMetadata(selectedRecord.metadata), null, 2)}
                    </pre>
                  </div>

                  {/* Version History & Local Restoration */}
                  <div className="space-y-2 pt-3 border-t border-slate-800">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-[11px] font-mono text-slate-300">
                        <History className="w-3.5 h-3.5 text-cyan-400" />
                        <span>
                          Historial de Versiones Locales ({recordVersions.length})
                        </span>
                      </div>
                      <span className="text-[11px] font-mono text-slate-500">
                        Restauración local ≠ descarga externa
                      </span>
                    </div>

                    {isLoadingVersions ? (
                      <div className="text-xs font-mono text-slate-500">
                        Cargando versiones...
                      </div>
                    ) : recordVersions.length === 0 ? (
                      <div className="text-xs font-mono text-slate-500">
                        Sin copias históricas todavía.
                      </div>
                    ) : (
                      <div className="max-h-48 overflow-y-auto divide-y divide-slate-800/80 border border-slate-800 rounded-lg bg-slate-900/60">
                        {recordVersions.map((ver) => (
                          <div
                            key={`${ver.version_number}-${ver.created_at}`}
                            className="p-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono"
                          >
                            <div className="space-y-0.5">
                              <div className="flex items-center gap-2">
                                <span className="text-cyan-300 font-semibold">
                                  v{ver.version_number}
                                </span>
                                <span
                                  className={
                                    ver.operation === 'inserted'
                                      ? 'text-emerald-400'
                                      : ver.operation === 'restored'
                                      ? 'text-amber-300'
                                      : 'text-cyan-300'
                                  }
                                >
                                  {ver.operation}
                                </span>
                                <span className="text-slate-500">
                                  {formatEpoch(ver.created_at)}
                                </span>
                              </div>
                              <div className="text-slate-400">
                                Campos: {ver.changed_fields.join(', ') || 'ninguno'} · sha256:
                                {ver.content_hash.slice(0, 10)}
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={isRestoringVersion}
                              onClick={() => handleRestoreVersion(ver.version_number)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 cursor-pointer disabled:opacity-50"
                            >
                              <RotateCcw className="w-3 h-3" />
                              <span>Restaurar v{ver.version_number}</span>
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="py-12 text-center text-xs text-slate-500 space-y-2">
                  <BookOpen className="w-7 h-7 text-slate-600 mx-auto" />
                  <div>
                    Selecciona un registro para inspeccionar su contenido, fuente y hash
                    SHA-256.
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: ADAPTADORES DE FUENTES */}
      {activeTab === 'fuentes' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {KNOWLEDGE_SOURCE_CATALOG_59.map((src) => {
            const count = sourceCountMap[src.id] ?? 0;
            return (
              <div
                key={src.id}
                className="bg-slate-950/60 border border-slate-800 rounded-lg p-4 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-100">
                      {src.name}
                    </span>
                    <span className="text-xs font-mono text-cyan-300 tabular-nums">
                      {count} reg.
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-slate-400">
                    {src.id} · {src.domain} · {src.evidenceType}
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {src.description}
                  </p>
                  <div className="text-[11px] font-mono text-slate-500 break-all">
                    {src.endpoint}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
                  <div className="text-[11px] font-mono text-slate-400 truncate">
                    Default: {src.defaultTopics.join(', ')}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSource(src.id);
                      setSyncQuery(src.defaultTopics[0] ?? 'science');
                      setActiveTab('sincronizacion');
                    }}
                    className="px-2.5 py-1 rounded text-[11px] font-mono bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 cursor-pointer shrink-0"
                  >
                    Sincronizar
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: CONECTORES MOLECULARES + RAE */}
      {activeTab === 'conectores' && (
        <div className="space-y-6">
          {/* Connectors Telemetry Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3">
              <div className="text-[11px] font-mono text-slate-400">Moléculas (PubChem)</div>
              <div className="mt-1 text-xl font-mono font-semibold text-cyan-300 tabular-nums">
                {connectorsStatus?.molecules ?? 0}
              </div>
              <div className="text-[10px] font-mono text-slate-500 tabular-nums">
                {connectorsStatus?.molecular_versions ?? 0} versiones
              </div>
            </div>
            <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3">
              <div className="text-[11px] font-mono text-slate-400">Términos RAE</div>
              <div className="mt-1 text-xl font-mono font-semibold text-emerald-400 tabular-nums">
                {connectorsStatus?.rae_terms ?? 0}
              </div>
              <div className="text-[10px] font-mono text-slate-500 tabular-nums">
                {connectorsStatus?.rae_versions ?? 0} versiones
              </div>
            </div>
            <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3">
              <div className="text-[11px] font-mono text-slate-400">Concordancias</div>
              <div className="mt-1 text-xl font-mono font-semibold text-amber-300 tabular-nums">
                {connectorsStatus?.concordance_candidates ?? 0}
              </div>
              <div className="text-[10px] font-mono text-slate-500">m59_concordance</div>
            </div>
            <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3 col-span-2">
              <div className="text-[11px] font-mono text-slate-400">Base Compartida (Aditiva)</div>
              <div className="mt-1 text-xs font-mono text-slate-200 truncate">
                {connectorsStatus?.database ?? MODULE_59_DATABASE}
              </div>
              <div className="mt-1 text-[10px] font-mono text-slate-500">
                photonic_m59_connectors.py · Sin borrado de registros
              </div>
            </div>
          </div>

          {/* PubChem Sync & RAE Importer */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 1. PubChem Molecular Library */}
            <form
              onSubmit={handleSyncMolecule}
              className="bg-slate-950/60 border border-slate-800 rounded-lg p-4 space-y-3"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <div className="text-xs font-semibold text-slate-200 flex items-center gap-2">
                  <Atom className="w-3.5 h-3.5 text-cyan-400" />
                  <span>1. Conector PubChem PUG-REST (m59_molecule)</span>
                </div>
                <span className="text-[10px] font-mono text-slate-500">SMILES · InChIKey · Sinónimos</span>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={moleculeQuery}
                  onChange={(e) => setMoleculeQuery(e.target.value)}
                  placeholder="ej: aspirin, caffeine, glucose, serotonin..."
                  className="flex-1 px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-cyan-500/50"
                />
                <button
                  type="submit"
                  disabled={isSyncingMolecule}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 cursor-pointer disabled:opacity-50"
                >
                  <CloudDownload className="w-3.5 h-3.5" />
                  <span>{isSyncingMolecule ? 'Sincronizando...' : 'sync_pubchem()'}</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {['aspirin', 'caffeine', 'glucose', 'water', 'dopamine', 'melatonin'].map((mol) => (
                  <button
                    key={mol}
                    type="button"
                    onClick={() => setMoleculeQuery(mol)}
                    className="px-2 py-1 rounded text-[11px] font-mono bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 cursor-pointer"
                  >
                    {mol}
                  </button>
                ))}
              </div>
            </form>

            {/* 2. RAE Authorized Data Import */}
            <form
              onSubmit={handleImportRae}
              className="bg-slate-950/60 border border-slate-800 rounded-lg p-4 space-y-3"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <div className="text-xs font-semibold text-slate-200 flex items-center gap-2">
                  <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
                  <span>2. Importador Autorizado RAE (m59_rae_term)</span>
                </div>
                <input
                  ref={raeFileInputRef}
                  type="file"
                  accept=".csv,.json,.jsonl,.ndjson"
                  onChange={handleRaeFileUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => raeFileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-mono bg-slate-900 hover:bg-slate-800 text-emerald-300 border border-slate-700 cursor-pointer"
                >
                  <Upload className="w-3 h-3" />
                  <span>Subir CSV/JSON/JSONL</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-mono text-slate-400 mb-1">Formato</label>
                  <select
                    value={raeFormat}
                    onChange={(e) => setRaeFormat(e.target.value as 'csv' | 'json' | 'jsonl')}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-slate-200"
                  >
                    <option value="csv">CSV (term,definition,source_id)</option>
                    <option value="jsonl">JSONL / NDJSON</option>
                    <option value="json">JSON</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-mono text-slate-400 mb-1">Edición RAE</label>
                  <input
                    type="text"
                    value={raeEdition}
                    onChange={(e) => setRaeEdition(e.target.value)}
                    placeholder="ej: DLE 23.7"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-slate-200"
                  />
                </div>
              </div>

              <textarea
                rows={3}
                value={raeContent}
                onChange={(e) => setRaeContent(e.target.value)}
                className="w-full p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px] font-mono text-emerald-200 focus:outline-none focus:border-emerald-500/50"
              />

              <button
                type="submit"
                disabled={isImportingRae}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 cursor-pointer disabled:opacity-50"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{isImportingRae ? 'Importando...' : 'Ejecutar import_rae()'}</span>
              </button>
            </form>
          </div>

          {/* 3. Concordance Scanner + Local Search */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-4 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div className="space-y-0.5">
                <div className="text-xs font-semibold text-slate-200 flex items-center gap-2">
                  <GitCompare className="w-4 h-4 text-amber-400" />
                  <span>3. Concordancia Molecular ↔ Lingüística (m59_concordance)</span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Compara nombres preferidos y sinónimos PubChem contra términos RAE normalizados.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <form onSubmit={handleSearchConnectors} className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={connectorSearchQuery}
                    onChange={(e) => setConnectorSearchQuery(e.target.value)}
                    placeholder="Buscar molécula/término..."
                    className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-200"
                  />
                  <button
                    type="submit"
                    disabled={isSearchingConnectors}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer"
                  >
                    {isSearchingConnectors ? '...' : 'Buscar'}
                  </button>
                  {connectorSearchResults && (
                    <button
                      type="button"
                      onClick={() => {
                        setConnectorSearchQuery('');
                        setConnectorSearchResults(null);
                      }}
                      className="px-2 py-1.5 rounded-lg text-[11px] font-mono bg-slate-900 text-slate-400 border border-slate-800 cursor-pointer"
                    >
                      Limpiar
                    </button>
                  )}
                </form>

                <button
                  type="button"
                  onClick={handleDetectConcordance}
                  disabled={isDetectingConcordance}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 cursor-pointer disabled:opacity-50"
                >
                  <GitCompare className="w-3.5 h-3.5" />
                  <span>
                    {isDetectingConcordance
                      ? 'Escaneando...'
                      : 'detect_concordance_candidates()'}
                  </span>
                </button>
              </div>
            </div>

            {m59Concordances.length === 0 ? (
              <div className="py-4 text-center text-xs text-slate-500">
                Sin candidatos en m59_concordance todavía. Sincroniza una molécula e importa términos RAE y ejecuta el escaneo.
              </div>
            ) : (
              <div className="max-h-56 overflow-y-auto divide-y divide-slate-800/70 border border-slate-800 rounded-lg bg-slate-900/50">
                {m59Concordances.map((cand) => (
                  <div
                    key={cand.id}
                    className="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                  >
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2 font-mono">
                        <span className="text-cyan-300 font-semibold">
                          CID {cand.cid} ({cand.molecule_name || '—'})
                        </span>
                        {cand.molecule_formula && (
                          <span className="text-slate-400">[{cand.molecule_formula}]</span>
                        )}
                        <span className="text-slate-500">↔</span>
                        <span className="text-emerald-300 font-semibold">
                          {cand.rae_term || cand.term_key}
                        </span>
                        <span className="text-[10px] text-amber-300">{cand.review_status}</span>
                      </div>
                      {cand.rae_definition && (
                        <div className="text-[11px] text-slate-400 line-clamp-1">
                          {cand.rae_definition}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleReviewConcordance(cand.id, 'APPROVED')}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-mono bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-300 border border-emerald-700/50 cursor-pointer"
                      >
                        <Check className="w-3 h-3" />
                        <span>Aprobar</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReviewConcordance(cand.id, 'REJECTED')}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-mono bg-rose-950/60 hover:bg-rose-900/60 text-rose-300 border border-rose-700/50 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                        <span>Rechazar</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 4. Stored Molecules, RAE Terms & Connector History */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="bg-slate-950/60 border border-slate-800 rounded-lg overflow-hidden">
              <div className="px-4 py-2.5 border-b border-slate-800 text-xs font-mono text-cyan-300 flex justify-between">
                <span>m59_molecule</span>
                <span className="tabular-nums">
                  {(connectorSearchResults?.molecules ?? m59Molecules).length}
                </span>
              </div>
              <div className="max-h-64 overflow-y-auto divide-y divide-slate-800/70">
                {(connectorSearchResults?.molecules ?? m59Molecules).length === 0 ? (
                  <div className="p-4 text-xs text-slate-500 text-center">Sin moléculas almacenadas.</div>
                ) : (
                  (connectorSearchResults?.molecules ?? m59Molecules).map((m) => (
                    <div key={m.cid} className="p-3 space-y-1 text-xs">
                      <div className="flex items-center justify-between font-mono">
                        <span className="text-slate-100 font-semibold">{m.preferred_name}</span>
                        <span className="text-cyan-300">CID {m.cid}</span>
                      </div>
                      <div className="text-[11px] font-mono text-slate-400">
                        {m.formula || '—'} · {m.molecular_weight ?? '—'} g/mol
                      </div>
                      {m.smiles && (
                        <div className="text-[10px] font-mono text-slate-500 truncate">
                          SMILES: {m.smiles}
                        </div>
                      )}
                      {m.inchikey && (
                        <div className="text-[10px] font-mono text-slate-500 truncate">
                          InChIKey: {m.inchikey}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="bg-slate-950/60 border border-slate-800 rounded-lg overflow-hidden">
              <div className="px-4 py-2.5 border-b border-slate-800 text-xs font-mono text-emerald-300 flex justify-between">
                <span>m59_rae_term</span>
                <span className="tabular-nums">
                  {(connectorSearchResults?.raeTerms ?? m59RaeTerms).length}
                </span>
              </div>
              <div className="max-h-64 overflow-y-auto divide-y divide-slate-800/70">
                {(connectorSearchResults?.raeTerms ?? m59RaeTerms).length === 0 ? (
                  <div className="p-4 text-xs text-slate-500 text-center">Sin términos RAE importados.</div>
                ) : (
                  (connectorSearchResults?.raeTerms ?? m59RaeTerms).map((t) => (
                    <div key={t.term_key} className="p-3 space-y-1 text-xs">
                      <div className="flex items-center justify-between font-mono">
                        <span className="text-slate-100 font-semibold">{t.term}</span>
                        <span className="text-[10px] text-emerald-400">{t.edition || 'unspecified'}</span>
                      </div>
                      <div className="text-[11px] text-slate-400 line-clamp-2">
                        {t.definition || '(Sin definición)'}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="bg-slate-950/60 border border-slate-800 rounded-lg overflow-hidden">
              <div className="px-4 py-2.5 border-b border-slate-800 text-xs font-mono text-slate-300 flex justify-between">
                <span>m59_connector_history</span>
                <span className="tabular-nums">{m59History.length}</span>
              </div>
              <div className="max-h-64 overflow-y-auto divide-y divide-slate-800/70">
                {m59History.length === 0 ? (
                  <div className="p-4 text-xs text-slate-500 text-center">Sin ejecuciones registradas.</div>
                ) : (
                  m59History.map((h) => (
                    <div key={h.id} className="p-2.5 text-[11px] font-mono space-y-0.5">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-200">
                          {h.source} · {h.operation}
                        </span>
                        <span
                          className={
                            h.status === 'SUCCESS' ? 'text-emerald-400' : 'text-rose-400'
                          }
                        >
                          {h.status} ({h.records})
                        </span>
                      </div>
                      {h.details && (
                        <div className="text-slate-500 truncate">{h.details}</div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CONECTORES BIOLOGÍA (UNIPROTKB · NCBI GENE · EUROPE PMC) */}
      {activeTab === 'biologia' && (
        <div className="space-y-6">
          {/* Biology Telemetry Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3">
              <div className="text-[11px] font-mono text-slate-400">Proteínas (UniProtKB)</div>
              <div className="mt-1 text-xl font-mono font-semibold text-cyan-300 tabular-nums">
                {bioStatus?.proteins ?? 0}
              </div>
              <div className="text-[10px] font-mono text-slate-500 tabular-nums">
                {bioStatus?.protein_versions ?? 0} versiones SHA-256
              </div>
            </div>
            <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3">
              <div className="text-[11px] font-mono text-slate-400">Genes (NCBI Entrez)</div>
              <div className="mt-1 text-xl font-mono font-semibold text-emerald-400 tabular-nums">
                {bioStatus?.genes ?? 0}
              </div>
              <div className="text-[10px] font-mono text-slate-500 tabular-nums">
                {bioStatus?.gene_versions ?? 0} versiones SHA-256
              </div>
            </div>
            <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3">
              <div className="text-[11px] font-mono text-slate-400">Literatura (Europe PMC)</div>
              <div className="mt-1 text-xl font-mono font-semibold text-indigo-300 tabular-nums">
                {bioStatus?.publications ?? 0}
              </div>
              <div className="text-[10px] font-mono text-slate-500 tabular-nums">
                {bioStatus?.publication_versions ?? 0} versiones SHA-256
              </div>
            </div>
            <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3">
              <div className="text-[11px] font-mono text-slate-400">Concordancia Biológica</div>
              <div className="mt-1 text-xl font-mono font-semibold text-amber-300 tabular-nums">
                {bioStatus?.bio_concordance_candidates ?? 0}
              </div>
              <div className="text-[10px] font-mono text-slate-500">m59_bio_concordance</div>
            </div>
          </div>

          {/* Sync Form & Cross-Domain Concordance */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <form
              onSubmit={handleSyncBio}
              className="lg:col-span-1 bg-slate-950/60 border border-slate-800 rounded-lg p-4 space-y-3"
            >
              <div className="text-xs font-semibold text-slate-200 border-b border-slate-800 pb-2 flex items-center gap-2">
                <Dna className="w-3.5 h-3.5 text-emerald-400" />
                <span>Sincronizar Fuente Biológica</span>
              </div>

              <div>
                <label className="block text-[10px] font-mono text-slate-400 mb-1">
                  Conector Oficial
                </label>
                <select
                  value={bioSource}
                  onChange={(e) => {
                    const next = e.target.value as M59BiologySourceId;
                    setBioSource(next);
                    if (next === 'uniprot') setBioQuery('human insulin');
                    if (next === 'ncbi_gene') setBioQuery('INS[Gene Name] AND Homo sapiens[Organism]');
                    if (next === 'europepmc') setBioQuery('photobiomodulation mitochondria');
                  }}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-slate-200"
                >
                  <option value="uniprot">UniProtKB REST (m59_protein)</option>
                  <option value="ncbi_gene">NCBI Entrez Gene (m59_gene)</option>
                  <option value="europepmc">Europe PMC Core (m59_bio_publication)</option>
                </select>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label className="block text-[10px] font-mono text-slate-400 mb-1">
                    Consulta
                  </label>
                  <input
                    type="text"
                    value={bioQuery}
                    onChange={(e) => setBioQuery(e.target.value)}
                    placeholder="ej: TP53, human insulin, biophotonics..."
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-emerald-500/50"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono text-slate-400 mb-1">
                    Límite
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={25}
                    value={bioLimit}
                    onChange={(e) => setBioLimit(Math.max(1, Math.min(25, Number(e.target.value) || 5)))}
                    className="w-full px-2.5 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-slate-200 tabular-nums"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {[
                  { s: 'uniprot' as const, q: 'human insulin' },
                  { s: 'uniprot' as const, q: 'cytochrome c oxidase' },
                  { s: 'ncbi_gene' as const, q: 'TP53[Gene Name] AND Homo sapiens[Organism]' },
                  { s: 'europepmc' as const, q: 'biophotonics DNA' },
                ].map((preset) => (
                  <button
                    key={`${preset.s}-${preset.q}`}
                    type="button"
                    onClick={() => {
                      setBioSource(preset.s);
                      setBioQuery(preset.q);
                    }}
                    className="px-2 py-1 rounded text-[10px] font-mono bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 cursor-pointer"
                  >
                    {preset.s}: {preset.q.slice(0, 22)}
                  </button>
                ))}
              </div>

              <button
                type="submit"
                disabled={isSyncingBio}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 cursor-pointer disabled:opacity-50"
              >
                <CloudDownload className="w-3.5 h-3.5" />
                <span>{isSyncingBio ? 'Sincronizando...' : 'Ejecutar Conector Biológico'}</span>
              </button>
            </form>

            {/* Cross-Domain Concordance */}
            <div className="lg:col-span-2 bg-slate-950/60 border border-slate-800 rounded-lg p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
                <div>
                  <div className="text-xs font-semibold text-slate-200 flex items-center gap-2">
                    <GitCompare className="w-4 h-4 text-amber-400" />
                    <span>Concordancia Cruzada (Proteína ↔ Gen ↔ Molécula ↔ RAE)</span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    photonic_m59_biology_connectors.py · Sin borrado de registros
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <form onSubmit={handleSearchBio} className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={bioSearchQuery}
                      onChange={(e) => setBioSearchQuery(e.target.value)}
                      placeholder="Buscar proteína, gen, DOI..."
                      className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-200"
                    />
                    <button
                      type="submit"
                      disabled={isSearchingBio}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer"
                    >
                      {isSearchingBio ? '...' : 'Buscar'}
                    </button>
                    {bioSearchResults && (
                      <button
                        type="button"
                        onClick={() => {
                          setBioSearchQuery('');
                          setBioSearchResults(null);
                        }}
                        className="px-2 py-1.5 rounded-lg text-[11px] font-mono bg-slate-900 text-slate-400 border border-slate-800 cursor-pointer"
                      >
                        Limpiar
                      </button>
                    )}
                  </form>

                  <button
                    type="button"
                    onClick={handleDetectBioConcordance}
                    disabled={isDetectingBioConcordance}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 cursor-pointer disabled:opacity-50"
                  >
                    <GitCompare className="w-3.5 h-3.5" />
                    <span>
                      {isDetectingBioConcordance ? 'Escaneando...' : 'detect_bio_concordance()'}
                    </span>
                  </button>
                </div>
              </div>

              {bioConcordances.length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-500">
                  Sin candidatos en m59_bio_concordance todavía. Sincroniza proteínas UniProt y genes NCBI y ejecuta el escaneo.
                </div>
              ) : (
                <div className="max-h-56 overflow-y-auto divide-y divide-slate-800/70 border border-slate-800 rounded-lg bg-slate-900/50">
                  {bioConcordances.map((cand) => (
                    <div
                      key={cand.id}
                      className="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                    >
                      <div className="space-y-0.5 font-mono">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-cyan-300 font-semibold">
                            {cand.left_type}:{cand.left_id}
                          </span>
                          <span className="text-slate-500">→ {cand.relation} →</span>
                          <span className="text-emerald-300 font-semibold">
                            {cand.right_type}:{cand.right_id}
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {cand.confidence} · <span className="text-amber-300">{cand.review_status}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleReviewBioConcordance(cand.id, 'APPROVED')}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-mono bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-300 border border-emerald-700/50 cursor-pointer"
                        >
                          <Check className="w-3 h-3" />
                          <span>Aprobar</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleReviewBioConcordance(cand.id, 'REJECTED')}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-mono bg-rose-950/60 hover:bg-rose-900/60 text-rose-300 border border-rose-700/50 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                          <span>Rechazar</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Stored Biology Tables */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
            <div className="bg-slate-950/60 border border-slate-800 rounded-lg overflow-hidden">
              <div className="px-4 py-2.5 border-b border-slate-800 text-xs font-mono text-cyan-300 flex justify-between">
                <span>m59_protein</span>
                <span className="tabular-nums">
                  {(bioSearchResults?.proteins ?? bioProteins).length}
                </span>
              </div>
              <div className="max-h-64 overflow-y-auto divide-y divide-slate-800/70">
                {(bioSearchResults?.proteins ?? bioProteins).length === 0 ? (
                  <div className="p-4 text-xs text-slate-500 text-center">Sin proteínas almacenadas.</div>
                ) : (
                  (bioSearchResults?.proteins ?? bioProteins).map((p) => (
                    <div key={p.accession} className="p-3 space-y-1 text-xs">
                      <div className="flex items-center justify-between font-mono">
                        <span className="text-cyan-300 font-semibold">{p.accession}</span>
                        <span className="text-[10px] text-slate-400">
                          {p.gene_name || '—'} · {p.sequence_length ?? 0} aa
                        </span>
                      </div>
                      <div className="text-slate-100 font-medium line-clamp-2">
                        {p.protein_name}
                      </div>
                      <div className="text-[10px] font-mono text-slate-500 truncate">
                        {p.organism}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="bg-slate-950/60 border border-slate-800 rounded-lg overflow-hidden">
              <div className="px-4 py-2.5 border-b border-slate-800 text-xs font-mono text-emerald-300 flex justify-between">
                <span>m59_gene</span>
                <span className="tabular-nums">
                  {(bioSearchResults?.genes ?? bioGenes).length}
                </span>
              </div>
              <div className="max-h-64 overflow-y-auto divide-y divide-slate-800/70">
                {(bioSearchResults?.genes ?? bioGenes).length === 0 ? (
                  <div className="p-4 text-xs text-slate-500 text-center">Sin genes almacenados.</div>
                ) : (
                  (bioSearchResults?.genes ?? bioGenes).map((g) => (
                    <div key={g.gene_id} className="p-3 space-y-1 text-xs">
                      <div className="flex items-center justify-between font-mono">
                        <span className="text-emerald-300 font-semibold">{g.symbol}</span>
                        <span className="text-[10px] text-slate-400">ID {g.gene_id}</span>
                      </div>
                      <div className="text-slate-100 line-clamp-2">{g.description}</div>
                      <div className="text-[10px] font-mono text-slate-500 truncate">
                        {g.organism} · Chr {g.chromosome || '—'} ({g.map_location || '—'})
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="bg-slate-950/60 border border-slate-800 rounded-lg overflow-hidden">
              <div className="px-4 py-2.5 border-b border-slate-800 text-xs font-mono text-indigo-300 flex justify-between">
                <span>m59_bio_publication</span>
                <span className="tabular-nums">
                  {(bioSearchResults?.publications ?? bioPublications).length}
                </span>
              </div>
              <div className="max-h-64 overflow-y-auto divide-y divide-slate-800/70">
                {(bioSearchResults?.publications ?? bioPublications).length === 0 ? (
                  <div className="p-4 text-xs text-slate-500 text-center">Sin publicaciones almacenadas.</div>
                ) : (
                  (bioSearchResults?.publications ?? bioPublications).map((pub) => (
                    <div key={pub.pub_key} className="p-3 space-y-1 text-xs">
                      <div className="flex items-center justify-between font-mono text-[10px]">
                        <span className="text-indigo-300">{pub.pub_key}</span>
                        <span className="text-slate-400">{pub.pub_year || '—'}</span>
                      </div>
                      <div className="text-slate-100 line-clamp-2">{pub.title}</div>
                      <div className="text-[10px] font-mono text-slate-500 truncate">
                        {pub.journal || pub.doi || '—'}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="bg-slate-950/60 border border-slate-800 rounded-lg overflow-hidden">
              <div className="px-4 py-2.5 border-b border-slate-800 text-xs font-mono text-slate-300 flex justify-between">
                <span>Historial Biología</span>
                <span className="tabular-nums">{bioHistory.length}</span>
              </div>
              <div className="max-h-64 overflow-y-auto divide-y divide-slate-800/70">
                {bioHistory.length === 0 ? (
                  <div className="p-4 text-xs text-slate-500 text-center">Sin ejecuciones registradas.</div>
                ) : (
                  bioHistory.map((h) => (
                    <div key={h.id} className="p-2.5 text-[11px] font-mono space-y-0.5">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-200">
                          {h.source} · {h.operation}
                        </span>
                        <span
                          className={
                            h.status === 'SUCCESS' ? 'text-emerald-400' : 'text-rose-400'
                          }
                        >
                          {h.status} ({h.records})
                        </span>
                      </div>
                      {h.details && (
                        <div className="text-slate-500 truncate">{h.details}</div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3B: BIOLOGÍA + MEDICINA NUCLEAR (photonic_m59_biology_connector.py) */}
      {activeTab === 'biologia_nuclear' && (
        <div className="space-y-6">
          {/* Telemetry Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3">
              <div className="text-[11px] font-mono text-slate-400">Términos Vigentes</div>
              <div className="mt-1 text-xl font-mono font-semibold text-cyan-300 tabular-nums">
                {bioOntStatus?.total_current_terms ?? 0}
              </div>
              <div className="text-[10px] font-mono text-slate-500">m59_biology_term (is_current=1)</div>
            </div>
            <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3">
              <div className="text-[11px] font-mono text-slate-400">Versiones Conservadas</div>
              <div className="mt-1 text-xl font-mono font-semibold text-emerald-400 tabular-nums">
                {bioOntTotalVersions}
              </div>
              <div className="text-[10px] font-mono text-slate-500">Historial sin sobrescritura</div>
            </div>
            <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3">
              <div className="text-[11px] font-mono text-slate-400">Dominios Activos</div>
              <div className="mt-1 text-xl font-mono font-semibold text-amber-300 tabular-nums">
                {Object.keys(bioOntStatus?.domains ?? {}).length}
                <span className="text-xs font-normal text-slate-500 ml-1">/ {Object.keys(bioOntDomains).length}</span>
              </div>
              <div className="text-[10px] font-mono text-slate-500">Biología + Física/Medicina Nuclear</div>
            </div>
            <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3">
              <div className="text-[11px] font-mono text-slate-400">Fuentes Registradas</div>
              <div className="mt-1 text-xl font-mono font-semibold text-indigo-300 tabular-nums">
                {bioOntStatus?.sources?.length ?? 0}
              </div>
              <div className="text-[10px] font-mono text-slate-500">m59_biology_sources</div>
            </div>
          </div>

          {/* 13 Domains Coverage */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-4 space-y-2.5">
            <div className="text-xs font-semibold text-slate-200 flex items-center justify-between">
              <span>Dominios Cubiertos (Biología Celular, Molecular y Medicina Nuclear)</span>
              <span className="text-[10px] font-mono text-slate-500">Clic para filtrar</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
              {Object.entries(bioOntDomains).map(([key, label]) => {
                const count = bioOntStatus?.domains?.[key] ?? 0;
                const active = bioOntDomainFilter === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      const next = active ? '' : key;
                      setBioOntDomainFilter(next);
                      if (next) {
                        void searchM59BiologyOntology(bioOntSearchQuery.trim(), next, 50)
                          .then((res) => setBioOntSearchResults(res.results))
                          .catch(() => undefined);
                      } else if (!bioOntSearchQuery.trim()) {
                        setBioOntSearchResults(null);
                      }
                    }}
                    className={`text-left px-2.5 py-2 rounded-lg border text-[11px] transition-colors cursor-pointer ${
                      active
                        ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-200'
                        : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono text-[10px]">
                      <span className="text-cyan-300 truncate">{key}</span>
                      <span className="tabular-nums text-slate-400">{count}</span>
                    </div>
                    <div className="truncate text-slate-200 mt-0.5">{label}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Import CSV/JSON/JSONL & Search */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form
              onSubmit={handleImportBioOnt}
              className="bg-slate-950/60 border border-slate-800 rounded-lg p-4 space-y-3"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <div className="text-xs font-semibold text-slate-200 flex items-center gap-2">
                  <Upload className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Importar Dataset CSV / JSON / JSONL</span>
                </div>
                <input
                  ref={bioOntFileInputRef}
                  type="file"
                  accept=".csv,.json,.jsonl,.ndjson"
                  onChange={handleBioOntFileUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => bioOntFileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-mono bg-slate-900 hover:bg-slate-800 text-emerald-300 border border-slate-700 cursor-pointer"
                >
                  <Upload className="w-3 h-3" />
                  <span>Subir Archivo</span>
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] font-mono text-slate-400 mb-1">Formato</label>
                  <select
                    value={bioOntFormat}
                    onChange={(e) => setBioOntFormat(e.target.value as 'csv' | 'json' | 'jsonl')}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-slate-200"
                  >
                    <option value="csv">CSV</option>
                    <option value="json">JSON</option>
                    <option value="jsonl">JSONL</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-mono text-slate-400 mb-1">Fuente</label>
                  <input
                    type="text"
                    value={bioOntSource}
                    onChange={(e) => setBioOntSource(e.target.value)}
                    placeholder="ej: GO, MeSH, IAEA"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono text-slate-400 mb-1">Versión</label>
                  <input
                    type="text"
                    value={bioOntVersion}
                    onChange={(e) => setBioOntVersion(e.target.value)}
                    placeholder="ej: 2026.1"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-slate-200"
                  />
                </div>
              </div>

              <textarea
                rows={5}
                value={bioOntContent}
                onChange={(e) => setBioOntContent(e.target.value)}
                className="w-full p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px] font-mono text-emerald-200 focus:outline-none focus:border-emerald-500/50"
              />

              <button
                type="submit"
                disabled={isImportingBioOnt}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 cursor-pointer disabled:opacity-50"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{isImportingBioOnt ? 'Importando...' : 'Ejecutar import_file()'}</span>
              </button>
            </form>

            {/* Search & Version History */}
            <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-4 space-y-3">
              <div className="text-xs font-semibold text-slate-200 border-b border-slate-800 pb-2 flex items-center gap-2">
                <Search className="w-3.5 h-3.5 text-cyan-400" />
                <span>Búsqueda por Término, Definición, Sinónimos y Dominio</span>
              </div>

              <form onSubmit={handleSearchBioOnt} className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={bioOntSearchQuery}
                  onChange={(e) => setBioOntSearchQuery(e.target.value)}
                  placeholder="ej: PET, Tc-99m, mitocondria, ATP..."
                  className="flex-1 min-w-[180px] px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-200"
                />
                <select
                  value={bioOntDomainFilter}
                  onChange={(e) => setBioOntDomainFilter(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-slate-200"
                >
                  <option value="">Todos los dominios</option>
                  {Object.entries(bioOntDomains).map(([k, v]) => (
                    <option key={k} value={k}>
                      {k} — {v}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  disabled={isSearchingBioOnt}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 cursor-pointer disabled:opacity-50"
                >
                  {isSearchingBioOnt ? '...' : 'Buscar'}
                </button>
                {bioOntSearchResults !== null && (
                  <button
                    type="button"
                    onClick={() => {
                      setBioOntSearchQuery('');
                      setBioOntDomainFilter('');
                      setBioOntSearchResults(null);
                    }}
                    className="px-2.5 py-1.5 rounded-lg text-[11px] font-mono bg-slate-900 text-slate-400 border border-slate-800 cursor-pointer"
                  >
                    Limpiar
                  </button>
                )}
              </form>

              {/* Version History Viewer */}
              <div className="border-t border-slate-800 pt-3 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5 text-amber-300" />
                    <span>
                      Historial del Término{' '}
                      {selectedBioOntTerm ? `(${selectedBioOntTerm.term_id})` : ''}
                    </span>
                  </span>
                  {bioOntHistory.length > 0 && (
                    <span className="tabular-nums">{bioOntHistory.length} versión(es)</span>
                  )}
                </div>

                {isLoadingBioOntHistory ? (
                  <div className="text-xs font-mono text-slate-500 py-3">Cargando versiones...</div>
                ) : !selectedBioOntTerm ? (
                  <div className="text-xs text-slate-500 py-4 text-center">
                    Selecciona un término de la lista inferior para inspeccionar su historial de nombres y versiones conservadas.
                  </div>
                ) : bioOntHistory.length === 0 ? (
                  <div className="text-xs text-slate-500 py-3">Sin versiones encontradas.</div>
                ) : (
                  <div className="max-h-48 overflow-y-auto divide-y divide-slate-800/70 border border-slate-800 rounded-lg bg-slate-900/60">
                    {bioOntHistory.map((ver) => (
                      <div
                        key={`${ver.source}-${ver.term_id}-${ver.version}`}
                        className="p-2.5 text-xs space-y-0.5"
                      >
                        <div className="flex items-center justify-between font-mono text-[11px]">
                          <span className="text-slate-100 font-semibold">
                            {ver.preferred_label}
                          </span>
                          <span
                            className={
                              ver.is_current ? 'text-emerald-400' : 'text-slate-400'
                            }
                          >
                            v{ver.version} {ver.is_current ? '(actual)' : '(anterior)'}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400">{ver.definition}</div>
                        <div className="text-[10px] font-mono text-slate-500">
                          {ver.domain} · {ver.source} · {ver.updated_at}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Current Terms & Sources */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 bg-slate-950/60 border border-slate-800 rounded-lg overflow-hidden">
              <div className="px-4 py-2.5 border-b border-slate-800 text-xs font-mono text-cyan-300 flex justify-between">
                <span>
                  {bioOntSearchResults !== null
                    ? 'Resultados de Búsqueda (m59_biology_term)'
                    : 'Términos Vigentes (m59_biology_term)'}
                </span>
                <span className="tabular-nums">
                  {(bioOntSearchResults ?? bioOntTerms).length}
                </span>
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-800/70">
                {(bioOntSearchResults ?? bioOntTerms).length === 0 ? (
                  <div className="p-6 text-xs text-slate-500 text-center">
                    Sin términos registrados aún. Importa un archivo CSV, JSON o JSONL para comenzar.
                  </div>
                ) : (
                  (bioOntSearchResults ?? bioOntTerms).map((t) => {
                    let syns: string[] = [];
                    try {
                      const parsed = JSON.parse(t.synonyms || '[]');
                      if (Array.isArray(parsed)) syns = parsed;
                    } catch {
                      syns = [];
                    }
                    const active =
                      selectedBioOntTerm?.term_id === t.term_id &&
                      selectedBioOntTerm?.source === t.source;
                    return (
                      <button
                        key={`${t.source}-${t.term_id}-${t.version}`}
                        type="button"
                        onClick={() => handleInspectBioOntHistory(t)}
                        className={`w-full text-left p-3 space-y-1 text-xs transition-colors cursor-pointer ${
                          active ? 'bg-slate-800/70' : 'hover:bg-slate-900/70'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 font-mono">
                          <span className="text-slate-100 font-semibold">
                            {t.preferred_label}
                          </span>
                          <span className="text-[10px] text-cyan-300">
                            {t.domain} · v{t.version}
                          </span>
                        </div>
                        {t.definition && (
                          <div className="text-[11px] text-slate-400 line-clamp-2">
                            {t.definition}
                          </div>
                        )}
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-slate-500">
                          <span>
                            ID: {t.term_id} · Fuente: {t.source} ({t.language})
                          </span>
                          {syns.length > 0 && (
                            <span className="text-emerald-400 truncate max-w-xs">
                              Sinónimos: {syns.join(' | ')}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            <div className="bg-slate-950/60 border border-slate-800 rounded-lg overflow-hidden">
              <div className="px-4 py-2.5 border-b border-slate-800 text-xs font-mono text-indigo-300 flex justify-between">
                <span>m59_biology_sources</span>
                <span className="tabular-nums">
                  {bioOntStatus?.sources?.length ?? 0}
                </span>
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-800/70">
                {(bioOntStatus?.sources?.length ?? 0) === 0 ? (
                  <div className="p-6 text-xs text-slate-500 text-center">
                    Sin fuentes sincronizadas todavía.
                  </div>
                ) : (
                  bioOntStatus!.sources.map((src) => (
                    <div key={src.source} className="p-3 space-y-1 text-xs">
                      <div className="flex items-center justify-between font-mono">
                        <span className="text-indigo-300 font-semibold">{src.source}</span>
                        <span className="text-[10px] text-emerald-400">
                          v{src.dataset_version || '—'}
                        </span>
                      </div>
                      <div className="text-[10px] font-mono text-slate-500">
                        Último sync: {src.last_sync || '—'}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3C: FÍSICA CUÁNTICA & PROPAGACIÓN (modulo_59_cuantica.py) */}
      {activeTab === 'cuantica' && (
        <div className="space-y-6">
          {/* Telemetry Strip */}
          {(() => {
            const entries: [string, M59CuanticaConcepto][] = Object.entries(
              cuanticaData?.conceptos ?? {}
            );
            const confirmados = entries.filter(([, c]) => c.estado === 'confirmado').length;
            const hipotesis = entries.filter(([, c]) => c.estado !== 'confirmado').length;
            const cambios = cuanticaData?.historial_cambios ?? [];
            const dominios = cuanticaData?.dominios_vinculados ?? [
              'fisica_nuclear',
              'estructuras_moleculares',
              'rae_nomenclatura',
              'biologia_celular',
              'linguistica',
            ];

            return (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3">
                    <div className="text-[11px] font-mono text-slate-400">Conceptos Cuánticos</div>
                    <div className="mt-1 text-xl font-mono font-semibold text-cyan-300 tabular-nums">
                      {entries.length}
                    </div>
                    <div className="text-[10px] font-mono text-slate-500">modulo_59_cuantica.json</div>
                  </div>
                  <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3">
                    <div className="text-[11px] font-mono text-slate-400">Confirmados / Hipótesis</div>
                    <div className="mt-1 text-xl font-mono font-semibold text-emerald-400 tabular-nums">
                      {confirmados}
                      <span className="text-sm text-amber-300 ml-1.5">/ {hipotesis}</span>
                    </div>
                    <div className="text-[10px] font-mono text-slate-500">Estado epistémico</div>
                  </div>
                  <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3">
                    <div className="text-[11px] font-mono text-slate-400">Dominios Vinculados</div>
                    <div className="mt-1 text-xl font-mono font-semibold text-indigo-300 tabular-nums">
                      {dominios.length}
                    </div>
                    <div className="text-[10px] font-mono text-slate-500">Red transversal M59</div>
                  </div>
                  <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3">
                    <div className="text-[11px] font-mono text-slate-400">Historial de Cambios</div>
                    <div className="mt-1 text-xl font-mono font-semibold text-amber-300 tabular-nums">
                      {cambios.length}
                    </div>
                    <div className="text-[10px] font-mono text-slate-500 truncate">
                      {cuanticaData?.actualizado_en || '—'}
                    </div>
                  </div>
                </div>

                {/* Register / Update Concept + Propagation Result */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <form
                    onSubmit={handleRegisterCuantica}
                    className="lg:col-span-1 bg-slate-950/60 border border-slate-800 rounded-lg p-4 space-y-3"
                  >
                    <div className="text-xs font-semibold text-slate-200 border-b border-slate-800 pb-2 flex items-center gap-2">
                      <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Registrar / Actualizar Concepto</span>
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono text-slate-400 mb-1">
                        Clave del Concepto
                      </label>
                      <input
                        type="text"
                        value={cuanticaClave}
                        onChange={(e) => setCuanticaClave(e.target.value)}
                        placeholder="ej: gravedad_cuantica_de_bucles"
                        className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-slate-200"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono text-slate-400 mb-1">
                        Estado
                      </label>
                      <select
                        value={cuanticaEstado}
                        onChange={(e) =>
                          setCuanticaEstado(
                            e.target.value as 'confirmado' | 'hipotesis' | 'en_revision'
                          )
                        }
                        className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-slate-200"
                      >
                        <option value="confirmado">confirmado</option>
                        <option value="hipotesis">hipotesis</option>
                        <option value="en_revision">en_revision</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono text-slate-400 mb-1">
                        Descripción
                      </label>
                      <textarea
                        rows={3}
                        value={cuanticaDescripcion}
                        onChange={(e) => setCuanticaDescripcion(e.target.value)}
                        className="w-full p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-200"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono text-slate-400 mb-1.5">
                        Vínculos de Propagación
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {dominios.map((dom) => {
                          const active = cuanticaVinculos.includes(dom);
                          return (
                            <button
                              key={dom}
                              type="button"
                              onClick={() => handleToggleCuanticaVinculo(dom)}
                              className={`px-2 py-1 rounded text-[10px] font-mono border cursor-pointer transition-colors ${
                                active
                                  ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-200'
                                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                              }`}
                            >
                              {dom}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isSavingCuantica}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 cursor-pointer disabled:opacity-50"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>
                        {isSavingCuantica
                          ? 'Registrando...'
                          : 'registrar_o_actualizar() + Propagar'}
                      </span>
                    </button>
                  </form>

                  {/* Concepts Catalog */}
                  <div className="lg:col-span-2 bg-slate-950/60 border border-slate-800 rounded-lg overflow-hidden flex flex-col">
                    <div className="px-4 py-2.5 border-b border-slate-800 text-xs font-mono text-cyan-300 flex items-center justify-between">
                      <span>Conceptos Cuánticos Persistentes (modulo_59_cuantica.py)</span>
                      <span className="tabular-nums">{entries.length}</span>
                    </div>
                    <div className="divide-y divide-slate-800/70 max-h-96 overflow-y-auto">
                      {entries.map(([clave, info]) => (
                        <div key={clave} className="p-3.5 space-y-2 text-xs">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2 font-mono">
                              <span className="text-slate-100 font-semibold">{clave}</span>
                              <span
                                className={
                                  info.estado === 'confirmado'
                                    ? 'text-emerald-400 text-[11px]'
                                    : info.estado === 'hipotesis'
                                    ? 'text-amber-300 text-[11px]'
                                    : 'text-cyan-300 text-[11px]'
                                }
                              >
                                [{info.estado}]
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setCuanticaClave(clave);
                                  setCuanticaEstado(
                                    (info.estado as 'confirmado' | 'hipotesis' | 'en_revision') ||
                                      'hipotesis'
                                  );
                                  setCuanticaDescripcion(info.descripcion);
                                  setCuanticaVinculos(info.vinculos ?? []);
                                }}
                                className="px-2 py-1 rounded text-[10px] font-mono bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 cursor-pointer"
                              >
                                Editar
                              </button>
                              <button
                                type="button"
                                disabled={propagatingClave === clave}
                                onClick={() => handlePropagateCuantica(clave)}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded text-[10px] font-mono bg-indigo-950/60 hover:bg-indigo-900/60 text-indigo-300 border border-indigo-700/50 cursor-pointer disabled:opacity-50"
                              >
                                <Share2 className="w-3 h-3" />
                                <span>
                                  {propagatingClave === clave ? '...' : 'propagar_a_dominios()'}
                                </span>
                              </button>
                            </div>
                          </div>
                          <p className="text-slate-300 text-[11px] leading-relaxed">
                            {info.descripcion}
                          </p>
                          <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono text-slate-400">
                            <span className="text-slate-500">Vínculos:</span>
                            {(info.vinculos ?? []).map((v) => (
                              <span
                                key={v}
                                className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-cyan-300"
                              >
                                {v}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Change History & Last Propagation Event */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="bg-slate-950/60 border border-slate-800 rounded-lg overflow-hidden">
                    <div className="px-4 py-2.5 border-b border-slate-800 text-xs font-mono text-amber-300 flex justify-between">
                      <span>historial_cambios</span>
                      <span className="tabular-nums">{cambios.length}</span>
                    </div>
                    <div className="max-h-56 overflow-y-auto divide-y divide-slate-800/70">
                      {cambios.length === 0 ? (
                        <div className="p-4 text-xs text-slate-500 text-center">
                          Sin cambios registrados todavía. Registra o actualiza un concepto para generar trazabilidad.
                        </div>
                      ) : (
                        [...cambios].reverse().map((c, idx) => (
                          <div key={`${c.fecha}-${idx}`} className="p-2.5 text-[11px] font-mono space-y-0.5">
                            <div className="flex items-center justify-between">
                              <span className="text-slate-100 font-semibold">{c.clave}</span>
                              <span className="text-emerald-400">{c.accion}</span>
                            </div>
                            <div className="text-slate-400">
                              {c.estado_anterior ?? 'nuevo'} →{' '}
                              <span className="text-cyan-300">{c.estado_nuevo}</span>
                            </div>
                            <div className="text-[10px] text-slate-500">{c.fecha}</div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-4 space-y-2">
                    <div className="text-xs font-mono font-semibold text-indigo-300 border-b border-slate-800 pb-2">
                      Último Evento de Propagación (propagar_a_dominios)
                    </div>
                    <pre className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-[11px] font-mono text-emerald-300 overflow-auto max-h-44">
                      {lastCuanticaEvent
                        ? JSON.stringify(lastCuanticaEvent, null, 2)
                        : '// Ejecuta registrar_o_actualizar() o propagar_a_dominios() para inspeccionar el evento.'}
                    </pre>
                  </div>
                </div>
              </>
            );
          })()}
        </div>
      )}

      {/* TAB 4: PUENTE JSON STDIN/STDOUT */}
      {activeTab === 'bridge' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-4 space-y-4">
            <div className="text-xs font-semibold text-slate-200 border-b border-slate-800 pb-2">
              Consola Directa stdin/stdout (photonic_knowledge_library_59.py)
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                { label: 'status', op: 'status', payload: {} },
                { label: 'list_sources', op: 'list_sources', payload: {} },
                {
                  label: 'search (quantum)',
                  op: 'search',
                  payload: { query: 'quantum', limit: 10 },
                },
                {
                  label: 'sync (pubchem: water)',
                  op: 'sync',
                  payload: { source: 'pubchem', query: 'water' },
                },
              ].map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setBridgeOp(p.op);
                    setBridgePayloadText(JSON.stringify(p.payload, null, 2));
                  }}
                  className="px-2.5 py-1 rounded text-[11px] font-mono bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div>
              <label className="block text-[11px] font-mono text-slate-400 mb-1">
                Operación
              </label>
              <select
                value={bridgeOp}
                onChange={(e) => setBridgeOp(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-slate-200"
              >
                <option value="status">status</option>
                <option value="list_sources">list_sources</option>
                <option value="search">search</option>
                <option value="sync">sync</option>
                <option value="sync_all">sync_all</option>
                <option value="update_due">update_due</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-mono text-slate-400 mb-1">
                Payload JSON
              </label>
              <textarea
                rows={5}
                value={bridgePayloadText}
                onChange={(e) => setBridgePayloadText(e.target.value)}
                className="w-full p-3 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-cyan-200 focus:outline-none focus:border-cyan-500/50"
              />
            </div>

            <button
              type="button"
              onClick={handleInvokeBridge}
              disabled={isCallingBridge}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 cursor-pointer disabled:opacity-50"
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>
                {isCallingBridge
                  ? 'Ejecutando stdin/stdout...'
                  : 'Enviar JSON a photonic_knowledge_library_59.py'}
              </span>
            </button>
          </div>

          <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-4 space-y-2">
            <div className="text-xs font-mono font-semibold text-slate-300 border-b border-slate-800 pb-2">
              Salida stdout del Puente
            </div>
            <pre className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-[11px] font-mono text-emerald-300 overflow-auto max-h-80">
              {bridgeOutput
                ? JSON.stringify(bridgeOutput, null, 2)
                : '// Ejecuta una operación para inspeccionar la respuesta JSON.'}
            </pre>
          </div>
        </div>
      )}
    </section>
  );
};
