import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  MultiverseNetwork42Engine,
  MULTIVERSE_42_DOMAINS,
  MultiverseNodeData,
  UniversalAnalysisResult,
  RoutingResult,
  DigitalFemaleVoiceTTS
} from '../engine/multiverseNetworkEngine';
import {
  Network,
  Upload,
  FileCode,
  Volume2,
  VolumeX,
  Play,
  Square,
  ArrowRight,
  Terminal,
  Activity,
  Layers,
  Sparkles,
  Info,
  CheckCircle2,
  Cpu,
  Share2,
  Radio,
  FileCheck,
  Zap,
  Sliders,
  Maximize2
} from 'lucide-react';

interface MultiverseNetworkVisualizerProps {
  onOpenPythonModal: () => void;
}

export const MultiverseNetworkVisualizer: React.FC<MultiverseNetworkVisualizerProps> = ({
  onOpenPythonModal
}) => {
  // Inicialización del motor
  const engine = useMemo(() => new MultiverseNetwork42Engine(), []);

  // Estados de nodo y navegación
  const [selectedNodeId, setSelectedNodeId] = useState<number>(1);
  const [sourceNodeId, setSourceNodeId] = useState<number>(1);
  const [targetNodeId, setTargetNodeId] = useState<number>(42);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  // Estado de análisis de archivo universal (*.*)
  const [currentFile, setCurrentFile] = useState<{
    name: string;
    size: number;
    type: string;
    bytes: Uint8Array;
    textContent?: string;
  } | null>(null);
  const [analysisResult, setAnalysisResult] = useState<UniversalAnalysisResult | null>(null);

  // Estado de enrutamiento multicanal
  const [routingResult, setRoutingResult] = useState<RoutingResult | null>(null);
  const [isRoutingAnimating, setIsRoutingAnimating] = useState<boolean>(false);

  // Estado de Voz Femenina Digital (TTS)
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [ttsPitch, setTtsPitch] = useState<number>(1.25);
  const [ttsRate, setTtsRate] = useState<number>(1.02);
  const [lastSpokenText, setLastSpokenText] = useState<string>('');

  const ttsEngineRef = useRef<DigitalFemaleVoiceTTS | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Inicializar TTS
  useEffect(() => {
    ttsEngineRef.current = new DigitalFemaleVoiceTTS((speaking) => {
      setIsSpeaking(speaking);
    });

    // Cargar muestra de archivo por defecto al iniciar
    loadSamplePreset('telemetria_cuantica.dat');

    // Calcular enrutamiento inicial 1 -> 42
    const initialRoute = engine.routePacket(1, 42);
    setRoutingResult(initialRoute);

    return () => {
      if (ttsEngineRef.current) {
        ttsEngineRef.current.stop();
      }
    };
  }, [engine]);

  // Ejecutar análisis cuando cambia el archivo o el nodo seleccionado
  useEffect(() => {
    if (currentFile) {
      const res = engine.analyzeFile(currentFile, selectedNodeId);
      setAnalysisResult(res);
    }
  }, [currentFile, selectedNodeId, engine]);

  // Cargar presets de archivos de demostración
  const loadSamplePreset = (presetName: string) => {
    let name = presetName;
    let type = 'application/octet-stream';
    let content = '';
    let bytes: Uint8Array;

    if (presetName === 'telemetria_cuantica.dat') {
      name = 'telemetria_cuantica.dat';
      type = 'application/octet-stream';
      // Simular bytes binarios con patrones armónicos y firmas SDR
      bytes = new Uint8Array(2048);
      for (let i = 0; i < bytes.length; i++) {
        bytes[i] = Math.floor(128 + 127 * Math.sin(i * 0.08) * Math.cos(i * 0.03));
      }
    } else if (presetName === 'chirp_gravitacional.wav') {
      name = 'chirp_gravitacional.wav';
      type = 'audio/wav';
      bytes = new Uint8Array(4096);
      for (let i = 0; i < bytes.length; i++) {
        bytes[i] = (i * 17 + 42) % 256;
      }
    } else if (presetName === 'topologia_42d.json') {
      name = 'topologia_42d.json';
      type = 'application/json';
      content = JSON.stringify(
        {
          sistema: 'Photonic SDR Studio',
          multiverso_dimensiones: 42,
          frecuencia_coherente_hz: 528.0,
          modulacion: 'MZI Laser Heterodyne',
          factor_riemann: -0.08333333333333333,
          nodos_activos: 42,
          timestamp: new Date().toISOString()
        },
        null,
        2
      );
      const encoder = new TextEncoder();
      bytes = encoder.encode(content);
    } else if (presetName === 'minimal_techno_pulse.txt') {
      name = 'minimal_techno_pulse.txt';
      type = 'text/plain';
      content = `[RITMO 4x64 MINIMAL TECHNO]\nBPM: 126 | Cuarteto: el pulso late continuo\nKICK: X...X...X...X... [Paso 1/16]\nSNARE: ....X.......X... [Paso 5/16]\nHAT: ..X...X...X...X. [Paso 3/16]\nSYNTH 528Hz: X.X.X.X.X.X.X.X. [Modulación armónica 4/16]`;
      const encoder = new TextEncoder();
      bytes = encoder.encode(content);
    } else if (presetName === 'mi_archivo.ext') {
      name = 'mi_archivo.ext';
      type = 'application/octet-stream';
      content = 'PHOTONIC-42D-DATA: Resonancia Cuántica MZI en Armónicos 528Hz (Módulo 7). Telemetría multicanal coherente.';
      const encoder = new TextEncoder();
      bytes = encoder.encode(content);
    } else {
      name = 'multiverso_sdr.py';
      type = 'text/x-python';
      content = `#!/usr/bin/env python3\n# Photonic SDR Studio & 42D Multiverse Network Framework\nfrom engine.multiverse import MultiverseNetwork42\n\nnetwork = MultiverseNetwork42()\nprint("[OK] Red de 42 módulos inicializada con éxito.")`;
      const encoder = new TextEncoder();
      bytes = encoder.encode(content);
    }

    const fileObj = {
      name,
      size: bytes.byteLength,
      type,
      bytes,
      textContent: content || undefined
    };

    setCurrentFile(fileObj);
  };

  // Manejar subida real de archivo del usuario (*.*)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const buffer = event.target?.result as ArrayBuffer;
      const bytes = new Uint8Array(buffer);

      // Si es archivo legible como texto, extraer texto
      let textContent: string | undefined = undefined;
      const isLikelyText = file.type.startsWith('text/') ||
        /\.(txt|py|md|json|csv|log|html|ts|tsx|js|jsx|css|xml|yaml|yml|sh|env)$/i.test(file.name);

      if (isLikelyText && bytes.length < 500000) {
        try {
          const decoder = new TextDecoder('utf-8');
          textContent = decoder.decode(bytes);
        } catch {
          // ignora error de decodificación
        }
      }

      setCurrentFile({
        name: file.name,
        size: file.size,
        type: file.type || 'application/octet-stream',
        bytes,
        textContent
      });
    };

    reader.readAsArrayBuffer(file);
  };

  // Calcular enrutamiento
  const handleCalculateRoute = () => {
    setIsRoutingAnimating(true);
    const route = engine.routePacket(sourceNodeId, targetNodeId);
    setRoutingResult(route);
    setTimeout(() => setIsRoutingAnimating(false), 600);
  };

  // Acciones de Síntesis de Voz Femenina Digital
  const handleSpeakText = (text: string) => {
    if (!ttsEngineRef.current) return;
    setLastSpokenText(text);
    ttsEngineRef.current.speak(text, { pitch: ttsPitch, rate: ttsRate });
  };

  const handleSpeakAnalysis = () => {
    if (!analysisResult) return;
    const textToSpeak = `Análisis completado para el archivo ${analysisResult.filename}. Tamaño: ${analysisResult.sizeBytes} bytes. Entropía espectral: ${analysisResult.entropy.toFixed(3)} bits por byte. El módulo ${analysisResult.nodeId}, ${analysisResult.domain}, reporta resonancia armónica de ${analysisResult.resonanceFreqHz} Hertz coherente con la red de cuarenta y dos dimensiones.`;
    handleSpeakText(textToSpeak);
  };

  const handleSpeakRoute = () => {
    if (!routingResult) return;
    const sourceNode = engine.nodes.find(n => n.id === routingResult.sourceId);
    const targetNode = engine.nodes.find(n => n.id === routingResult.targetId);
    const textToSpeak = `Ruta multicanal establecida desde el módulo ${routingResult.sourceId}, ${sourceNode?.domain}, hasta el módulo ${routingResult.targetId}, ${targetNode?.domain}. Trayectoria a través de ${routingResult.hops.length - 1} saltos de malla con una latencia de ${routingResult.totalLatencyMs} milisegundos y coherencia cuántica del ${Math.round(routingResult.coherenceScore * 100)} por ciento.`;
    handleSpeakText(textToSpeak);
  };

  const handleStopSpeech = () => {
    if (ttsEngineRef.current) {
      ttsEngineRef.current.stop();
    }
  };

  // Nodo activo actualmente inspeccionado
  const activeNode = engine.nodes.find(n => n.id === selectedNodeId) || engine.nodes[0];

  // Nodos filtrados para la lista
  const filteredNodes = useMemo(() => {
    if (categoryFilter === 'all') return engine.nodes;
    return engine.nodes.filter(n => n.category === categoryFilter);
  }, [engine.nodes, categoryFilter]);

  // Posiciones de los 42 nodos en el mapa circular para la visualización gráfica
  const nodeCoordinates = useMemo(() => {
    const center = { x: 260, y: 260 };
    const radius = 210;
    return engine.nodes.map((node, i) => {
      const angle = (i * 2 * Math.PI) / 42 - Math.PI / 2;
      return {
        id: node.id,
        x: center.x + radius * Math.cos(angle),
        y: center.y + radius * Math.sin(angle),
        domain: node.domain,
        color: node.color
      };
    });
  }, [engine.nodes]);

  // Aristas activas del camino de enrutamiento
  const routingEdges = useMemo(() => {
    if (!routingResult || routingResult.hops.length < 2) return [];
    const edges: { x1: number; y1: number; x2: number; y2: number; from: number; to: number }[] = [];
    for (let i = 0; i < routingResult.hops.length - 1; i++) {
      const idA = routingResult.hops[i].nodeId;
      const idB = routingResult.hops[i + 1].nodeId;
      const posA = nodeCoordinates.find(c => c.id === idA);
      const posB = nodeCoordinates.find(c => c.id === idB);
      if (posA && posB) {
        edges.push({ x1: posA.x, y1: posA.y, x2: posB.x, y2: posB.y, from: idA, to: idB });
      }
    }
    return edges;
  }, [routingResult, nodeCoordinates]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 md:p-6 shadow-2xl relative overflow-hidden flex flex-col gap-6">
      
      {/* Fondo estelar sutil */}
      <div className="absolute -top-32 -right-32 w-96 h-96 bg-cyan-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* HEADER DE LA SECCIÓN */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-950/80 text-cyan-400 border border-cyan-800/50 shadow-inner">
              <Network className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400 font-mono">
                  Framework Unificado 42D
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800/60 font-mono">
                  42 MÓDULOS MESH
                </span>
              </div>
              <h2 className="text-xl md:text-2xl font-bold text-slate-100 tracking-tight flex items-center gap-2">
                Photonic SDR Studio & 42D Multiverse Network Framework
              </h2>
            </div>
          </div>
          <p className="text-xs md:text-sm text-slate-400 mt-1 max-w-3xl leading-relaxed">
            Sistema holográfico de 42 módulos interconectados con análisis universal heurístico de cualquier archivo (<span className="text-cyan-300 font-mono">*.*</span>), enrutamiento multicanal adaptativo de malla (Mesh) y síntesis de voz femenina digital neural (TTS).
          </p>
        </div>

        {/* Acciones principales */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={onOpenPythonModal}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-cyan-800/50 transition-all cursor-pointer shadow-sm hover:border-cyan-500"
          >
            <FileCode className="w-4 h-4 text-cyan-400" />
            <span>Ver multiverse_network_42.py</span>
          </button>
          <button
            onClick={() => {
              setSelectedNodeId(1);
              setSourceNodeId(1);
              setTargetNodeId(42);
              handleCalculateRoute();
            }}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold transition-all cursor-pointer shadow-md hover:shadow-cyan-500/20"
          >
            <Zap className="w-4 h-4 fill-slate-950" />
            <span>Ruta M1 ➔ M42</span>
          </button>
        </div>
      </div>

      {/* METRIC RIBBON */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-3 flex flex-col">
          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">Topología Mesh</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-lg md:text-xl font-bold font-mono text-cyan-400">42 / 42</span>
            <span className="text-[11px] text-emerald-400 font-mono">100% Coherencia</span>
          </div>
          <span className="text-[10px] text-slate-400 mt-0.5">Anillo + 29 Enlaces Armónicos</span>
        </div>

        <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-3 flex flex-col">
          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">Análisis Heurístico</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-lg md:text-xl font-bold font-mono text-emerald-400">*.* Universal</span>
            <span className="text-[11px] text-cyan-300 font-mono">0-8 bits/B</span>
          </div>
          <span className="text-[10px] text-slate-400 mt-0.5">Entropía de Shannon & Firma Hex</span>
        </div>

        <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-3 flex flex-col">
          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">Enrutamiento Malla</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-lg md:text-xl font-bold font-mono text-purple-400">
              {routingResult ? `${routingResult.hops.length - 1} Saltos` : 'Directo'}
            </span>
            <span className="text-[11px] text-purple-300 font-mono">
              {routingResult?.totalLatencyMs} ms
            </span>
          </div>
          <span className="text-[10px] text-slate-400 mt-0.5">Algoritmo BFS Óptimo</span>
        </div>

        <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-3 flex flex-col">
          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">Voz Femenina Digital</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-lg md:text-xl font-bold font-mono text-rose-400">
              {isSpeaking ? 'HABLANDO...' : 'EN ESPERA'}
            </span>
            <span className="text-[11px] text-rose-300 font-mono">TTS Neural</span>
          </div>
          <span className="text-[10px] text-slate-400 mt-0.5">Pitch: {ttsPitch}x | Rate: {ttsRate}x</span>
        </div>
      </div>

      {/* CUERPO PRINCIPAL: VISUALIZADOR DE RED CIRCULAR + INSPECTOR DE NODO */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* COLUMNA IZQUIERDA (7 cols): TOPOLOGÍA DE RED CIRCULAR INTERACTIVA */}
        <div className="lg:col-span-7 bg-slate-950/80 border border-slate-800 rounded-xl p-4 flex flex-col items-center justify-between min-h-[460px]">
          <div className="w-full flex items-center justify-between pb-2 mb-2 border-b border-slate-800/60">
            <div className="flex items-center gap-2">
              <Share2 className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-bold text-slate-200">Constelación de 42 Nodos Interconectados</span>
            </div>
            <div className="text-[11px] text-slate-400 font-mono">
              Haz clic en cualquier nodo para inspeccionar o enrutar
            </div>
          </div>

          {/* Gráfico SVG de la red de 42 Nodos */}
          <div className="relative w-full max-w-[520px] aspect-square flex items-center justify-center">
            <svg
              viewBox="0 0 520 520"
              className="w-full h-full select-none"
            >
              {/* Círculo guía exterior */}
              <circle cx="260" cy="260" r="210" fill="none" stroke="#1e293b" strokeWidth="1" strokeDasharray="3 3" />
              <circle cx="260" cy="260" r="140" fill="none" stroke="#0f172a" strokeWidth="1" />
              <circle cx="260" cy="260" r="70" fill="none" stroke="#0f172a" strokeWidth="1" />

              {/* Conexiones en anillo */}
              {nodeCoordinates.map((coord, i) => {
                const nextCoord = nodeCoordinates[(i + 1) % 42];
                return (
                  <line
                    key={`ring-${i}`}
                    x1={coord.x}
                    y1={coord.y}
                    x2={nextCoord.x}
                    y2={nextCoord.y}
                    stroke="#1e293b"
                    strokeWidth="1.2"
                    opacity="0.6"
                  />
                );
              })}

              {/* Conexiones de malla internas sutiles */}
              {engine.nodes.map((node) => {
                const posA = nodeCoordinates.find(c => c.id === node.id);
                if (!posA) return null;
                return node.connections
                  .filter(connId => connId > node.id && Math.abs(connId - node.id) > 1 && Math.abs(connId - node.id) < 41)
                  .map(connId => {
                    const posB = nodeCoordinates.find(c => c.id === connId);
                    if (!posB) return null;
                    return (
                      <line
                        key={`bridge-${node.id}-${connId}`}
                        x1={posA.x}
                        y1={posA.y}
                        x2={posB.x}
                        y2={posB.y}
                        stroke="#334155"
                        strokeWidth="0.8"
                        opacity="0.35"
                      />
                    );
                  });
              })}

              {/* Trazado de ruta activa (iluminado en Cyan brillante) */}
              {routingEdges.map((edge, i) => (
                <g key={`route-edge-${i}`}>
                  <line
                    x1={edge.x1}
                    y1={edge.y1}
                    x2={edge.x2}
                    y2={edge.y2}
                    stroke="#06b6d4"
                    strokeWidth="3"
                    strokeLinecap="round"
                    className={isRoutingAnimating ? 'animate-pulse' : ''}
                  />
                  {/* Partícula de flujo */}
                  <circle
                    cx={(edge.x1 + edge.x2) / 2}
                    cy={(edge.y1 + edge.y2) / 2}
                    r="3.5"
                    fill="#38bdf8"
                    className="animate-ping"
                    style={{ animationDuration: '2s' }}
                  />
                </g>
              ))}

              {/* Nodos interactivos */}
              {nodeCoordinates.map((coord) => {
                const isSelected = coord.id === selectedNodeId;
                const isSource = coord.id === sourceNodeId;
                const isTarget = coord.id === targetNodeId;
                const isPartOfRoute = routingResult?.hops.some(h => h.nodeId === coord.id);

                let radius = isSelected ? 8 : (isSource || isTarget ? 7 : (isPartOfRoute ? 6 : 4.5));
                let strokeColor = isSelected ? '#ffffff' : (isSource ? '#10b981' : (isTarget ? '#f43f5e' : coord.color));
                let strokeWidth = isSelected || isSource || isTarget ? 2.5 : 1;
                let fill = isSelected ? coord.color : (isPartOfRoute ? '#06b6d4' : '#0f172a');

                return (
                  <g
                    key={`node-${coord.id}`}
                    className="cursor-pointer transition-transform hover:scale-125"
                    onClick={() => setSelectedNodeId(coord.id)}
                  >
                    <circle
                      cx={coord.x}
                      cy={coord.y}
                      r={radius}
                      fill={fill}
                      stroke={strokeColor}
                      strokeWidth={strokeWidth}
                    />
                    {/* Número de nodo */}
                    <text
                      x={coord.x}
                      y={coord.y - 10}
                      textAnchor="middle"
                      fill={isSelected ? '#38bdf8' : (isPartOfRoute ? '#a5f3fc' : '#64748b')}
                      fontSize={isSelected ? '10' : '7.5'}
                      fontFamily="monospace"
                      fontWeight={isSelected ? 'bold' : 'normal'}
                    >
                      {coord.id}
                    </text>
                  </g>
                );
              })}

              {/* Núcleo central del Consenso Holográfico */}
              <circle cx="260" cy="260" r="26" fill="#020617" stroke="#06b6d4" strokeWidth="1.5" />
              <text x="260" y="258" textAnchor="middle" fill="#38bdf8" fontSize="9" fontFamily="monospace" fontWeight="bold">
                42D
              </text>
              <text x="260" y="270" textAnchor="middle" fill="#94a3b8" fontSize="6.5" fontFamily="monospace">
                CONSENSO
              </text>
            </svg>
          </div>

          {/* Leyenda de categorías */}
          <div className="w-full flex items-center justify-center gap-3 flex-wrap pt-2 border-t border-slate-800/60 text-[10px]">
            <span className="flex items-center gap-1.5 text-cyan-400 font-mono">
              <span className="w-2 h-2 rounded-full bg-cyan-400 inline-block" /> Fotónica
            </span>
            <span className="flex items-center gap-1.5 text-purple-400 font-mono">
              <span className="w-2 h-2 rounded-full bg-purple-400 inline-block" /> Gravitacional
            </span>
            <span className="flex items-center gap-1.5 text-pink-400 font-mono">
              <span className="w-2 h-2 rounded-full bg-pink-400 inline-block" /> Cuántica
            </span>
            <span className="flex items-center gap-1.5 text-emerald-400 font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" /> DSP & SDR
            </span>
            <span className="flex items-center gap-1.5 text-amber-400 font-mono">
              <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" /> Geometría
            </span>
            <span className="flex items-center gap-1.5 text-rose-400 font-mono">
              <span className="w-2 h-2 rounded-full bg-rose-400 inline-block" /> Acústica
            </span>
          </div>
        </div>

        {/* COLUMNA DERECHA (5 cols): INSPECTOR DEL MÓDULO SELECCIONADO & ENRUTAMIENTO */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          
          {/* Tarjeta del Módulo Activo */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 flex flex-col gap-3">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className="px-2 py-0.5 rounded text-[10px] font-bold font-mono"
                    style={{ backgroundColor: `${activeNode.color}20`, color: activeNode.color, border: `1px solid ${activeNode.color}50` }}
                  >
                    MÓDULO #{activeNode.id} • {activeNode.category}
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono">
                    {activeNode.harmonicFreqHz} Hz
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-100 mt-1">
                  {activeNode.domain}
                </h3>
              </div>

              {/* Botón rápido para fijar como fuente o destino */}
              <div className="flex gap-1">
                <button
                  onClick={() => {
                    setSourceNodeId(activeNode.id);
                    handleCalculateRoute();
                  }}
                  title="Fijar como fuente de ruta"
                  className="px-2 py-1 rounded bg-slate-800 hover:bg-emerald-950 text-emerald-400 border border-slate-700 text-[10px] font-mono cursor-pointer transition-colors"
                >
                  SET IN
                </button>
                <button
                  onClick={() => {
                    setTargetNodeId(activeNode.id);
                    handleCalculateRoute();
                  }}
                  title="Fijar como destino de ruta"
                  className="px-2 py-1 rounded bg-slate-800 hover:bg-rose-950 text-rose-400 border border-slate-700 text-[10px] font-mono cursor-pointer transition-colors"
                >
                  SET OUT
                </button>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80">
              {activeNode.description}
            </p>

            {/* Conexiones directas */}
            <div>
              <span className="text-[10px] uppercase font-mono text-slate-400">
                Módulos Interconectados ({activeNode.connections.length}):
              </span>
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {activeNode.connections.map(connId => {
                  const target = engine.nodes.find(n => n.id === connId);
                  return (
                    <button
                      key={`conn-${connId}`}
                      onClick={() => setSelectedNodeId(connId)}
                      className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-cyan-300 border border-slate-800 text-[10px] font-mono cursor-pointer transition-all flex items-center gap-1"
                    >
                      <span className="text-cyan-400">M{connId}</span>
                      <span className="truncate max-w-[100px]">{target?.domain}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Panel de Enrutamiento Multicanal */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Radio className="w-4 h-4 text-purple-400" />
                <span className="text-xs font-bold text-slate-200">Enrutamiento Multicanal Mesh</span>
              </div>
              <button
                onClick={handleSpeakRoute}
                disabled={isSpeaking}
                className="flex items-center gap-1 px-2 py-1 rounded bg-purple-950/80 hover:bg-purple-900 text-purple-300 border border-purple-800/60 text-[10px] font-semibold cursor-pointer transition-colors disabled:opacity-50"
              >
                <Volume2 className="w-3 h-3 text-purple-400" />
                <span>Narrar Ruta</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] font-mono text-slate-400">Nodo Fuente (IN):</label>
                <select
                  value={sourceNodeId}
                  onChange={(e) => setSourceNodeId(Number(e.target.value))}
                  className="w-full mt-1 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 font-mono focus:border-cyan-500 focus:outline-none"
                >
                  {engine.nodes.map(n => (
                    <option key={`src-${n.id}`} value={n.id}>
                      M{n.id}: {n.domain}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] font-mono text-slate-400">Nodo Destino (OUT):</label>
                <select
                  value={targetNodeId}
                  onChange={(e) => setTargetNodeId(Number(e.target.value))}
                  className="w-full mt-1 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 font-mono focus:border-cyan-500 focus:outline-none"
                >
                  {engine.nodes.map(n => (
                    <option key={`tgt-${n.id}`} value={n.id}>
                      M{n.id}: {n.domain}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              onClick={handleCalculateRoute}
              className="w-full py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-slate-950 font-bold text-xs transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-sm"
            >
              <Zap className="w-3.5 h-3.5 fill-slate-950" />
              <span>Calcular Ruta Óptima BFS</span>
            </button>

            {/* Resumen del camino de enrutamiento */}
            {routingResult && (
              <div className="bg-slate-900/90 border border-purple-900/40 rounded-lg p-2.5 flex flex-col gap-1.5 font-mono text-[11px]">
                <div className="flex items-center justify-between text-slate-300">
                  <span className="text-purple-400">Trayectoria:</span>
                  <span className="text-slate-400 font-semibold">{routingResult.channelPath}</span>
                </div>
                <div className="flex items-center justify-between text-slate-400 text-[10px]">
                  <span>Saltos: <strong className="text-slate-200">{routingResult.hops.length - 1}</strong></span>
                  <span>Latencia: <strong className="text-slate-200">{routingResult.totalLatencyMs} ms</strong></span>
                  <span>Coherencia: <strong className="text-emerald-400">{Math.round(routingResult.coherenceScore * 100)}%</strong></span>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* SECCIÓN INFERIOR: ANÁLISIS UNIVERSAL DE ARCHIVOS (*.*) & VOZ FEMENINA DIGITAL (TTS) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4 border-t border-slate-800/80">
        
        {/* COLUMNA IZQUIERDA (7 cols): MOTOR DE ANÁLISIS UNIVERSAL (*.*) */}
        <div className="lg:col-span-7 bg-slate-950/80 border border-slate-800 rounded-xl p-4 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileCheck className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-bold text-slate-100">
                Análisis Universal de Archivos (<span className="text-emerald-300 font-mono">*.*</span>)
              </h3>
            </div>
            {/* Presets rápidos */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] text-slate-400 font-mono">Cargar Muestra:</span>
              <button
                onClick={() => {
                  setSelectedNodeId(7);
                  setSourceNodeId(7);
                  loadSamplePreset('mi_archivo.ext');
                }}
                className="px-2 py-0.5 rounded bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border border-emerald-700/60 text-[10px] font-mono cursor-pointer transition-colors"
                title="Cargar mi_archivo.ext directamente en Módulo 7 (Armónicos 528Hz)"
              >
                mi_archivo.ext (Módulo 7)
              </button>
              <button
                onClick={() => loadSamplePreset('telemetria_cuantica.dat')}
                className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-slate-800 text-[10px] font-mono cursor-pointer transition-colors"
              >
                .dat (Binario)
              </button>
              <button
                onClick={() => loadSamplePreset('chirp_gravitacional.wav')}
                className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 text-teal-300 border border-slate-800 text-[10px] font-mono cursor-pointer transition-colors"
              >
                .wav (Audio)
              </button>
              <button
                onClick={() => loadSamplePreset('topologia_42d.json')}
                className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 text-amber-300 border border-slate-800 text-[10px] font-mono cursor-pointer transition-colors"
              >
                .json (Estructura)
              </button>
              <button
                onClick={() => loadSamplePreset('minimal_techno_pulse.txt')}
                className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 text-emerald-300 border border-slate-800 text-[10px] font-mono cursor-pointer transition-colors"
              >
                .txt (Rítmica)
              </button>
            </div>
          </div>

          {/* Selector de archivo / Drag & Drop */}
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-800 hover:border-emerald-600/60 rounded-xl p-4 flex items-center justify-center gap-3 cursor-pointer transition-colors bg-slate-900/40 hover:bg-slate-900/80 group"
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              className="hidden"
            />
            <Upload className="w-5 h-5 text-emerald-400 group-hover:scale-110 transition-transform" />
            <div className="text-center sm:text-left">
              <p className="text-xs text-slate-200 font-semibold">
                Selecciona o arrastra cualquier archivo del sistema (<span className="text-emerald-400 font-mono">*.*</span>)
              </p>
              <p className="text-[10px] text-slate-400">
                Soporta audio, vídeo, binarios, código, imágenes, JSON, texto o logs sin restricción
              </p>
            </div>
          </div>

          {/* Resultados del Análisis Universal */}
          {analysisResult && (
            <div className="bg-slate-900 border border-slate-800/80 rounded-xl p-3.5 flex flex-col gap-3 font-mono text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] pb-2 border-b border-slate-800">
                <div>
                  <span className="text-slate-400 text-[9px] uppercase">Archivo:</span>
                  <div className="text-slate-100 font-bold truncate">{analysisResult.filename}</div>
                </div>
                <div>
                  <span className="text-slate-400 text-[9px] uppercase">Tamaño:</span>
                  <div className="text-cyan-400 font-bold">{analysisResult.sizeBytes.toLocaleString()} B</div>
                </div>
                <div>
                  <span className="text-slate-400 text-[9px] uppercase">MIME Type:</span>
                  <div className="text-slate-300 truncate">{analysisResult.mimeType}</div>
                </div>
                <div>
                  <span className="text-slate-400 text-[9px] uppercase">Frecuencia Resonante:</span>
                  <div className="text-emerald-400 font-bold">{analysisResult.resonanceFreqHz} Hz</div>
                </div>
              </div>

              {/* Barra de Entropía de Shannon */}
              <div>
                <div className="flex items-center justify-between text-[10px] mb-1">
                  <span className="text-slate-400">Entropía de Shannon:</span>
                  <span className="text-cyan-300 font-bold">{analysisResult.entropy.toFixed(3)} / 8.000 bits/byte</span>
                </div>
                <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 via-cyan-500 to-purple-500 rounded-full transition-all duration-500"
                    style={{ width: `${(analysisResult.entropy / 8.0) * 100}%` }}
                  />
                </div>
              </div>

              {/* Hex sample inicial */}
              {analysisResult.sampleBytesHex && (
                <div className="bg-slate-950 p-2 rounded border border-slate-800 text-[10px] text-slate-400">
                  <span className="text-slate-400">Cabecera Hex (16B): </span>
                  <span className="text-emerald-300 font-bold">{analysisResult.sampleBytesHex}</span>
                </div>
              )}

              {/* Resumen de texto si aplica */}
              {analysisResult.textSummary && (
                <div className="bg-slate-950 p-2 rounded border border-slate-800 text-[10px] text-slate-300">
                  {analysisResult.textSummary}
                </div>
              )}

              {/* Insight del Módulo Especializado */}
              <div className="bg-cyan-950/40 border border-cyan-800/40 rounded-lg p-2.5 text-xs text-cyan-200 font-sans leading-relaxed flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <strong className="text-cyan-300 font-mono text-[11px] block mb-0.5">
                    Dictamen Coherente de Módulo {analysisResult.nodeId} ({analysisResult.domain}):
                  </strong>
                  {analysisResult.insight}
                </div>
              </div>

              {/* Botón para que la voz femenina lea el análisis */}
              <button
                onClick={handleSpeakAnalysis}
                disabled={isSpeaking}
                className="self-end flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-xs transition-colors cursor-pointer shadow-sm disabled:opacity-50"
              >
                <Volume2 className="w-3.5 h-3.5 fill-slate-950" />
                <span>Narrar Análisis con Voz Femenina Digital</span>
              </button>
            </div>
          )}
        </div>

        {/* COLUMNA DERECHA (5 cols): SÍNTESIS DE VOZ FEMENINA DIGITAL (TTS) */}
        <div className="lg:col-span-5 bg-slate-950/80 border border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800/80">
              <div className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-rose-400" />
                <h3 className="text-sm font-bold text-slate-100">Síntesis de Voz Femenina Digital (TTS)</h3>
              </div>
              <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                isSpeaking
                  ? 'bg-rose-950 text-rose-300 border border-rose-800 animate-pulse'
                  : 'bg-slate-900 text-slate-400 border border-slate-800'
              }`}>
                {isSpeaking ? 'TRANSMITIENDO VOZ' : 'MODULADOR LISTO'}
              </span>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Locución neural sintetizada con afinación en formantes de alta inteligibilidad para la lectura en tiempo real de análisis heurísticos y telemetría SDR.
            </p>

            {/* Controles de Afinación de Voz (Pitch & Rate) */}
            <div className="grid grid-cols-2 gap-3 bg-slate-900/60 p-3 rounded-lg border border-slate-800">
              <div>
                <div className="flex justify-between text-[10px] font-mono text-slate-400 mb-1">
                  <span>Pitch (Entonación):</span>
                  <span className="text-rose-300">{ttsPitch.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min="0.8"
                  max="1.6"
                  step="0.05"
                  value={ttsPitch}
                  onChange={(e) => setTtsPitch(Number(e.target.value))}
                  className="w-full accent-rose-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                />
              </div>

              <div>
                <div className="flex justify-between text-[10px] font-mono text-slate-400 mb-1">
                  <span>Velocidad (Rate):</span>
                  <span className="text-rose-300">{ttsRate.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min="0.7"
                  max="1.4"
                  step="0.05"
                  value={ttsRate}
                  onChange={(e) => setTtsRate(Number(e.target.value))}
                  className="w-full accent-rose-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                />
              </div>
            </div>

            {/* Animación del espectro de voz */}
            <div className="h-12 bg-slate-900 rounded-lg border border-slate-800 flex items-center justify-center px-4 gap-1 overflow-hidden">
              {Array.from({ length: 28 }).map((_, i) => (
                <div
                  key={`bar-${i}`}
                  className={`w-1.5 rounded-full transition-all duration-150 ${
                    isSpeaking
                      ? 'bg-rose-500'
                      : 'bg-slate-700'
                  }`}
                  style={{
                    height: isSpeaking
                      ? `${Math.max(4, Math.sin(i * 0.4 + Date.now() * 0.005) * 20 + 22)}px`
                      : '4px'
                  }}
                />
              ))}
            </div>

            {/* Texto de la última locución */}
            {lastSpokenText && (
              <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800 text-[11px] text-slate-300 font-sans italic max-h-24 overflow-y-auto">
                "{lastSpokenText}"
              </div>
            )}
          </div>

          {/* Botones de acción TTS */}
          <div className="flex items-center gap-2 pt-2 border-t border-slate-800/80">
            <button
              onClick={() => handleSpeakText("Bienvenido al framework del multiverso de cuarenta y dos dimensiones. Todos los módulos se encuentran sincronizados y en estado de coherencia cuántica.")}
              disabled={isSpeaking}
              className="flex-1 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-slate-950 font-bold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-sm disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5 fill-slate-950" />
              <span>Probar Voz Digital</span>
            </button>

            {isSpeaking && (
              <button
                onClick={handleStopSpeech}
                className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-rose-300 border border-rose-800 text-xs font-semibold cursor-pointer transition-colors flex items-center gap-1.5"
              >
                <Square className="w-3.5 h-3.5 fill-rose-300" />
                <span>Detener</span>
              </button>
            )}
          </div>

          {/* Guía gTTS para Python Standalone */}
          <div className="mt-2 p-2.5 rounded-lg bg-slate-900/90 border border-rose-950/60 flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono text-rose-300 font-semibold flex items-center gap-1">
                <Terminal className="w-3 h-3 text-rose-400" />
                Python Standalone TTS (gTTS):
              </span>
              <button
                onClick={() => navigator.clipboard.writeText('pip install gTTS')}
                className="text-[10px] font-mono text-cyan-400 hover:text-cyan-300 cursor-pointer underline flex items-center gap-1"
                title="Copiar comando al portapapeles"
              >
                Copiar pip install
              </button>
            </div>
            <div className="bg-black/60 rounded px-2 py-1 font-mono text-[10px] text-emerald-400 flex items-center justify-between select-all">
              <code>pip install gTTS</code>
              <span className="text-slate-500 text-[9px]">Google Text-to-Speech</span>
            </div>
            <p className="text-[10px] text-slate-400 leading-tight">
              En tu entorno Python local, ejecuta el comando para que el script descargable <span className="text-slate-200 font-mono">multiverse_network_42.py</span> sintetice audio <span className="text-rose-300 font-mono">.mp3</span> con la voz femenina digital. En esta app web, la síntesis funciona inmediatamente usando Web Speech API nativa.
            </p>
          </div>
        </div>

      </div>

    </div>
  );
};
