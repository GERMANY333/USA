import React, { useRef, useEffect, useState, useMemo } from 'react';
import { ProcessedSignal, PhotonicParams } from '../types';
import { safeCloseAudioContext } from '../engine/audioSynth';
import {
  calculateShannonEntropy,
  generateCanonicalMatrix,
  EntropyAnalysisResult,
  K_B_BOLTZMANN,
  entropiaShannon,
  entropiaBoltzmann,
  cambioEntropiaTermica,
} from '../engine/quantumEntropyEngine';
import {
  Activity,
  Sliders,
  Sparkles,
  Zap,
  Volume2,
  VolumeX,
  Download,
  Copy,
  Check,
  Orbit,
  Layers,
  Radio,
  FileCode,
  FileJson,
  Eye,
  Info,
  Flame,
  Thermometer,
  Terminal,
} from 'lucide-react';

interface QuantumEntropyVisualizerProps {
  signal?: ProcessedSignal;
  params?: PhotonicParams;
  onOpenPythonModal?: () => void;
}

type MatrixSourceMode = 'live' | 'coherent' | 'mzi_fringes' | 'bifurcation' | 'turbulence' | 'quantum_noise';
type DisplayViewMode = 'intensity' | 'local_entropy';

export const QuantumEntropyVisualizer: React.FC<QuantumEntropyVisualizerProps> = ({
  signal,
  params,
  onOpenPythonModal,
}) => {
  // Configuración de análisis
  const [sourceMode, setSourceMode] = useState<MatrixSourceMode>('live');
  const [chaosInjection, setChaosInjection] = useState<number>(0.0); // 0.0 a 1.0
  const [binsCount, setBinsCount] = useState<number>(32);
  const [displayView, setDisplayView] = useState<DisplayViewMode>('intensity');
  const [isSonifying, setIsSonifying] = useState<boolean>(false);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [exportedJson, setExportedJson] = useState<boolean>(false);
  const [copiedJson, setCopiedJson] = useState<boolean>(false);
  const [lastExportFilename, setLastExportFilename] = useState<string | null>(null);

  // Laboratorio Entropía de Información (Shannon) & Termodinámica (Boltzmann / Clausius)
  const [probInput, setProbInput] = useState<string>('0.25, 0.25, 0.25, 0.25');
  const [microstatesInput, setMicrostatesInput] = useState<number>(1000);
  const [heatJoulesInput, setHeatJoulesInput] = useState<number>(100);
  const [tempKelvinInput, setTempKelvinInput] = useState<number>(300);

  // Historial temporal de entropía (últimas 60 muestras)
  const [entropyHistory, setEntropyHistory] = useState<number[]>([]);
  const [hoverCell, setHoverCell] = useState<{ r: number; c: number; val: number; localEnt: number } | null>(null);

  // Canvases
  const matrixCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const histCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const historyCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Audio Context Ref para sonificación en tiempo real
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const noiseNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const gainOscRef = useRef<GainNode | null>(null);
  const gainNoiseRef = useRef<GainNode | null>(null);

  // Obtener la matriz base según la fuente seleccionada
  const baseMatrix = useMemo(() => {
    if (sourceMode === 'live') {
      return signal?.matrix40x40 && signal.matrix40x40.length === 40
        ? signal.matrix40x40
        : generateCanonicalMatrix('coherent');
    }
    return generateCanonicalMatrix(sourceMode);
  }, [sourceMode, signal]);

  // Cálculo en tiempo real de la entropía de Shannon
  const analysis: EntropyAnalysisResult = useMemo(() => {
    return calculateShannonEntropy(baseMatrix, binsCount, chaosInjection);
  }, [baseMatrix, binsCount, chaosInjection]);

  // Cálculos exactos de Entropía de Información (Shannon) y Termodinámica (Boltzmann / Clausius)
  const infoThermoLab = useMemo(() => {
    const parsedProbs = probInput
      .split(/[\s,;]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0)
      .map((s) => Number(s));

    let shannonVal: number | null = null;
    let shannonErr: string | null = null;
    try {
      shannonVal = entropiaShannon(parsedProbs);
    } catch (err) {
      shannonErr = err instanceof Error ? err.message : 'Error en probabilidades';
    }

    let boltzmannVal: number | null = null;
    let boltzmannErr: string | null = null;
    try {
      boltzmannVal = entropiaBoltzmann(microstatesInput);
    } catch (err) {
      boltzmannErr = err instanceof Error ? err.message : 'Error en microestados';
    }

    let deltaSVal: number | null = null;
    let deltaSErr: string | null = null;
    try {
      deltaSVal = cambioEntropiaTermica(heatJoulesInput, tempKelvinInput);
    } catch (err) {
      deltaSErr = err instanceof Error ? err.message : 'Error térmico';
    }

    const matrixEffectiveMicrostates = Math.pow(2, analysis.shannonEntropy);
    const matrixBoltzmannS = entropiaBoltzmann(Math.max(1, matrixEffectiveMicrostates));

    return {
      parsedProbs,
      shannonVal,
      shannonErr,
      boltzmannVal,
      boltzmannErr,
      deltaSVal,
      deltaSErr,
      matrixEffectiveMicrostates,
      matrixBoltzmannS,
    };
  }, [probInput, microstatesInput, heatJoulesInput, tempKelvinInput, analysis.shannonEntropy]);

  // Actualizar historial temporal de entropía
  useEffect(() => {
    setEntropyHistory((prev) => {
      const next = [...prev, analysis.normalizedEntropy];
      if (next.length > 60) next.shift();
      return next;
    });
  }, [analysis.normalizedEntropy]);

  // ==========================================
  // SONIFICACIÓN DE ENTROPÍA CUÁNTICA
  // ==========================================
  useEffect(() => {
    if (!isSonifying) {
      safeCloseAudioContext(audioCtxRef.current);
      audioCtxRef.current = null;
      return;
    }

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      // 1. Oscilador para estados ordenados (Tono armónico puro 528 Hz / 432 Hz)
      const osc = ctx.createOscillator();
      const gainOsc = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(528, ctx.currentTime);
      gainOsc.gain.setValueAtTime(0.12 * (1.0 - analysis.normalizedEntropy), ctx.currentTime);
      osc.connect(gainOsc);
      gainOsc.connect(ctx.destination);
      osc.start();

      oscRef.current = osc;
      gainOscRef.current = gainOsc;

      // 2. Generador de ruido para estados caóticos (Entropía alta)
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      // Filtro pasa-banda reactivo a la entropía
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(800 + analysis.normalizedEntropy * 2400, ctx.currentTime);
      filter.Q.setValueAtTime(2.0, ctx.currentTime);

      const gainNoise = ctx.createGain();
      gainNoise.gain.setValueAtTime(0.08 * analysis.normalizedEntropy, ctx.currentTime);

      whiteNoise.connect(filter);
      filter.connect(gainNoise);
      gainNoise.connect(ctx.destination);
      whiteNoise.start();

      noiseNodeRef.current = whiteNoise;
      gainNoiseRef.current = gainNoise;
    } catch {
      // Ignorar restricciones de audio autoplay
    }

    return () => {
      safeCloseAudioContext(audioCtxRef.current);
      audioCtxRef.current = null;
    };
  }, [isSonifying]);

  // Actualizar parámetros de audio dinámicamente cuando cambie la entropía
  useEffect(() => {
    if (!isSonifying || !audioCtxRef.current || audioCtxRef.current.state === 'closed') return;
    const ctx = audioCtxRef.current;
    const now = ctx.currentTime;
    const norm = analysis.normalizedEntropy;

    if (gainOscRef.current) {
      // Orden produce tono claro
      gainOscRef.current.gain.setTargetAtTime(0.14 * Math.max(0, 1 - norm), now, 0.05);
    }
    if (oscRef.current) {
      // Pequeño vibrato / frecuencia basada en coherencia
      const freq = 432 + (1 - norm) * 96; // 432 Hz a 528 Hz
      oscRef.current.frequency.setTargetAtTime(freq, now, 0.05);
    }
    if (gainNoiseRef.current) {
      // Caos incrementa componente de ruido blanco
      gainNoiseRef.current.gain.setTargetAtTime(0.12 * norm, now, 0.05);
    }
  }, [analysis.normalizedEntropy, isSonifying]);

  // ==========================================
  // RENDER: CANVAS DE MATRIZ 40x40
  // ==========================================
  useEffect(() => {
    const canvas = matrixCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 40;
    const cellSize = canvas.width / size;

    const matrixToRender =
      displayView === 'intensity' ? analysis.effectiveMatrix : analysis.localEntropyMap;

    const minV = displayView === 'intensity' ? analysis.minVal : 0;
    const maxV = displayView === 'intensity' ? analysis.maxVal : 1;
    const range = Math.max(1e-6, maxV - minV);

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const val = matrixToRender[r][c];
        const norm = Math.min(1, Math.max(0, (val - minV) / range));

        let color = '#000000';
        if (displayView === 'intensity') {
          // Paleta Fotónica Láser: Negro -> Azul marino -> Cian brillante -> Esmeralda -> Blanco
          if (norm < 0.25) {
            const t = norm / 0.25;
            color = `rgb(${Math.floor(6 * t)}, ${Math.floor(20 * t)}, ${Math.floor(70 * t)})`;
          } else if (norm < 0.6) {
            const t = (norm - 0.25) / 0.35;
            color = `rgb(${Math.floor(6 + 10 * t)}, ${Math.floor(20 + 190 * t)}, ${Math.floor(70 + 170 * t)})`;
          } else if (norm < 0.85) {
            const t = (norm - 0.6) / 0.25;
            color = `rgb(${Math.floor(16 + 80 * t)}, ${Math.floor(210 + 40 * t)}, ${Math.floor(240 - 40 * t)})`;
          } else {
            const t = (norm - 0.85) / 0.15;
            color = `rgb(${Math.floor(96 + 159 * t)}, ${Math.floor(250 + 5 * t)}, ${Math.floor(200 + 55 * t)})`;
          }
        } else {
          // Paleta de Entropía Local: Cian (orden, baja entropía) -> Ámbar -> Carmesí/Púrpura (alta entropía, caos)
          if (norm < 0.33) {
            const t = norm / 0.33;
            color = `rgb(${Math.floor(10 + 20 * t)}, ${Math.floor(180 + 40 * t)}, ${Math.floor(200 - 30 * t)})`;
          } else if (norm < 0.66) {
            const t = (norm - 0.33) / 0.33;
            color = `rgb(${Math.floor(30 + 210 * t)}, ${Math.floor(220 - 70 * t)}, ${Math.floor(170 - 150 * t)})`;
          } else {
            const t = (norm - 0.66) / 0.34;
            color = `rgb(${Math.floor(240 + 15 * t)}, ${Math.floor(150 - 100 * t)}, ${Math.floor(20 + 180 * t)})`;
          }
        }

        ctx.fillStyle = color;
        ctx.fillRect(c * cellSize, r * cellSize, cellSize + 0.5, cellSize + 0.5);
      }
    }

    // Dibujar rejilla tenue
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= size; i += 10) {
      ctx.beginPath();
      ctx.moveTo(i * cellSize, 0);
      ctx.lineTo(i * cellSize, canvas.height);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, i * cellSize);
      ctx.lineTo(canvas.width, i * cellSize);
      ctx.stroke();
    }
  }, [analysis, displayView]);

  // ==========================================
  // RENDER: CANVAS DE HISTOGRAMA & PDF
  // ==========================================
  useEffect(() => {
    const canvas = histCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const hist = analysis.histogram;
    const nBins = hist.length;
    const paddingX = 16;
    const paddingBottom = 24;
    const paddingTop = 16;
    const plotW = w - paddingX * 2;
    const plotH = h - paddingBottom - paddingTop;

    // Máxima probabilidad observada para escalar
    let maxP = 0;
    for (const b of hist) {
      if (b.prob > maxP) maxP = b.prob;
    }
    const maxScaleP = Math.max(maxP * 1.15, analysis.uniformProb * 1.6, 0.05);

    // Líneas de cuadrícula horizontal
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    for (let step = 0; step <= 4; step++) {
      const yVal = paddingTop + (plotH * step) / 4;
      ctx.beginPath();
      ctx.moveTo(paddingX, yVal);
      ctx.lineTo(w - paddingX, yVal);
      ctx.stroke();
    }

    // Línea de referencia: Distribución uniforme (Máxima Entropía)
    const uniformY = paddingTop + plotH - (analysis.uniformProb / maxScaleP) * plotH;
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.75)'; // Rojo punteado
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(paddingX, uniformY);
    ctx.lineTo(w - paddingX, uniformY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Etiqueta de línea uniforme
    ctx.fillStyle = 'rgba(239, 68, 68, 0.9)';
    ctx.font = '9px monospace';
    ctx.fillText(`Uniforme p = ${(analysis.uniformProb * 100).toFixed(1)}% (Caos Máximo)`, paddingX + 4, uniformY - 4);

    // Dibujar barras del histograma
    const barWidth = Math.max(1, (plotW / nBins) - 1.5);

    hist.forEach((bin, idx) => {
      const barH = (bin.prob / maxScaleP) * plotH;
      const x = paddingX + idx * (plotW / nBins);
      const y = paddingTop + plotH - barH;

      // Color dinámico según relación con distribución uniforme
      // Si la probabilidad es muy alta (concentración/orden) -> cian/esmeralda brillante
      // Si es similar a la uniforme -> ámbar / púrpura
      const ratio = bin.prob / analysis.uniformProb;
      let barGrad = ctx.createLinearGradient(0, y, 0, paddingTop + plotH);
      if (ratio > 1.8) {
        barGrad.addColorStop(0, '#10b981'); // Esmeralda pico
        barGrad.addColorStop(1, '#064e3b');
      } else if (ratio > 0.6) {
        barGrad.addColorStop(0, '#06b6d4'); // Cian
        barGrad.addColorStop(1, '#164e63');
      } else {
        barGrad.addColorStop(0, '#8b5cf6'); // Púrpura base
        barGrad.addColorStop(1, '#2e1065');
      }

      ctx.fillStyle = barGrad;
      ctx.fillRect(x, y, barWidth, barH);
    });

    // Eje inferior
    ctx.fillStyle = '#64748b';
    ctx.font = '9px monospace';
    ctx.fillText(`${analysis.minVal.toFixed(2)}`, paddingX, h - 8);
    ctx.fillText(`${analysis.maxVal.toFixed(2)}`, w - paddingX - 28, h - 8);
    ctx.fillText(`Amplitud / Intensidad`, w / 2 - 45, h - 8);
  }, [analysis]);

  // ==========================================
  // RENDER: CANVAS DE TRAYECTORIA TEMPORAL H(t)
  // ==========================================
  useEffect(() => {
    const canvas = historyCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const padTop = 14;
    const padBtm = 20;
    const padL = 36;
    const padR = 14;
    const chartW = w - padL - padR;
    const chartH = h - padTop - padBtm;

    // Regiones coloreadas de fondo (Zonas de Fase)
    // 0..0.35: Orden Coherente (Verde/Cian tenue)
    // 0.35..0.60: Estructurado (Cian tenue)
    // 0.60..0.80: Transición (Ámbar tenue)
    // 0.80..1.0: Caos (Rojo tenue)
    const zones = [
      { yMin: 0.8, yMax: 1.0, color: 'rgba(239, 68, 68, 0.08)' },
      { yMin: 0.6, yMax: 0.8, color: 'rgba(245, 158, 11, 0.08)' },
      { yMin: 0.35, yMax: 0.6, color: 'rgba(6, 182, 212, 0.08)' },
      { yMin: 0.0, yMax: 0.35, color: 'rgba(16, 185, 129, 0.08)' },
    ];

    zones.forEach((z) => {
      const topY = padTop + chartH * (1 - z.yMax);
      const btmY = padTop + chartH * (1 - z.yMin);
      ctx.fillStyle = z.color;
      ctx.fillRect(padL, topY, chartW, btmY - topY);
    });

    // Ejes y líneas de cuadrícula
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.lineWidth = 1;
    [0, 0.25, 0.5, 0.75, 1.0].forEach((v) => {
      const y = padTop + chartH * (1 - v);
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(w - padR, y);
      ctx.stroke();

      ctx.fillStyle = '#64748b';
      ctx.font = '9px monospace';
      ctx.fillText(`${(v * 100).toFixed(0)}%`, 4, y + 3);
    });

    if (entropyHistory.length < 2) return;

    // Trazado de la curva de entropía
    ctx.beginPath();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#38bdf8'; // Cielo vibrante

    const stepX = chartW / Math.max(1, 59);

    entropyHistory.forEach((val, idx) => {
      const x = padL + idx * stepX;
      const y = padTop + chartH * (1 - val);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Relleno suave bajo la curva
    const lastIdx = entropyHistory.length - 1;
    const lastX = padL + lastIdx * stepX;
    ctx.lineTo(lastX, padTop + chartH);
    ctx.lineTo(padL, padTop + chartH);
    ctx.closePath();

    const areaGrad = ctx.createLinearGradient(0, padTop, 0, padTop + chartH);
    areaGrad.addColorStop(0, 'rgba(56, 189, 248, 0.3)');
    areaGrad.addColorStop(1, 'rgba(56, 189, 248, 0.0)');
    ctx.fillStyle = areaGrad;
    ctx.fill();

    // Punto actual (punta derecha)
    const currentVal = entropyHistory[lastIdx];
    const curX = lastX;
    const curY = padTop + chartH * (1 - currentVal);
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(curX, curY, 4, 0, 2 * Math.PI);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Etiqueta del valor actual
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 10px monospace';
    ctx.fillText(`${(currentVal * 100).toFixed(1)}%`, curX - 35, Math.max(padTop + 10, curY - 6));
  }, [entropyHistory]);

  // Manejador de hover en el canvas de la matriz
  const handleMatrixMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = matrixCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const r = Math.floor((y / rect.height) * 40);
    const c = Math.floor((x / rect.width) * 40);

    if (r >= 0 && r < 40 && c >= 0 && c < 40) {
      setHoverCell({
        r,
        c,
        val: analysis.effectiveMatrix[r][c],
        localEnt: analysis.localEntropyMap[r][c],
      });
    }
  };

  const handleMatrixMouseLeave = () => {
    setHoverCell(null);
  };

  // Generador de script de Python independiente
  const handleCopyPythonScript = () => {
    const script = generatePythonEntropyCode(binsCount, chaosInjection);
    navigator.clipboard.writeText(script);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleDownloadPythonScript = () => {
    const script = generatePythonEntropyCode(binsCount, chaosInjection);
    const blob = new Blob([script], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'quantum_entropy_40x40.py';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Construir carga útil JSON con el estado actual de la matriz 40x40 y los valores de Ω
  const buildMatrixAndOmegaJsonPayload = () => {
    const timestampIso = new Date().toISOString();
    const rows = analysis.effectiveMatrix.length;
    const cols = analysis.effectiveMatrix[0]?.length || 40;

    let sumMatrix = 0;
    let omegaLocalMin = 1;
    let omegaLocalMax = 0;
    const omegaRowProfile40: number[] = [];
    const omegaColSums = new Array(cols).fill(0);

    const localOmegaMap40x40 = analysis.localEntropyMap.map((row, r) => {
      let rowOmegaSum = 0;
      const mappedRow = row.map((val, c) => {
        const omegaCell = Math.max(0, Math.min(1, 1.0 - val));
        if (omegaCell < omegaLocalMin) omegaLocalMin = omegaCell;
        if (omegaCell > omegaLocalMax) omegaLocalMax = omegaCell;
        rowOmegaSum += omegaCell;
        omegaColSums[c] += omegaCell;
        sumMatrix += analysis.effectiveMatrix[r]?.[c] ?? 0;
        return Number(omegaCell.toFixed(6));
      });
      omegaRowProfile40.push(Number((rowOmegaSum / cols).toFixed(6)));
      return mappedRow;
    });

    const omegaColProfile40 = omegaColSums.map((colSum) => Number((colSum / rows).toFixed(6)));

    return {
      project: 'Photonic SDR Studio 40x40 — Quantum Entropy Analyzer',
      description: 'Estado actual de la matriz 40x40 y valores calculados de entropía y parámetro de orden cuántico Ω',
      timestamp_utc: timestampIso,
      timestamp_local: new Date().toLocaleString(),
      source_mode: sourceMode,
      dimensions: {
        rows,
        cols,
        total_cells: rows * cols,
      },
      omega_order_parameters: {
        omega_global: Number(analysis.orderParameter.toFixed(6)),
        omega_percentage: Number((analysis.orderParameter * 100).toFixed(2)),
        omega_local_mean: Number((1.0 - analysis.meanLocalEntropy).toFixed(6)),
        omega_local_min: Number(omegaLocalMin.toFixed(6)),
        omega_local_max: Number(omegaLocalMax.toFixed(6)),
        omega_row_profile_40: omegaRowProfile40,
        omega_col_profile_40: omegaColProfile40,
        omega_classification:
          analysis.orderParameter >= 0.7
            ? 'Coherente Preservado (Alta Simetría)'
            : analysis.orderParameter >= 0.4
            ? 'Estructurado / Transición de Fase'
            : 'Disipación Caótica / Turbulencia',
        omega_history_recent: entropyHistory.map((h) => Number((1.0 - h).toFixed(6))),
        formula: 'Ω = 1.0 - H / log2(K) = 1.0 - H_norm',
      },
      entropy_metrics: {
        shannon_entropy_bits: Number(analysis.shannonEntropy.toFixed(6)),
        max_entropy_bits: Number(analysis.maxEntropy.toFixed(6)),
        normalized_entropy: Number(analysis.normalizedEntropy.toFixed(6)),
        von_neumann_entropy: Number(analysis.vonNeumannEntropy.toFixed(6)),
        mean_local_entropy: Number(analysis.meanLocalEntropy.toFixed(6)),
        bins_count: analysis.binsCount,
        chaos_injection_factor: chaosInjection,
        state_classification: analysis.stateClassification,
        state_label: analysis.stateLabel,
        state_description: analysis.stateDescription,
      },
      matrix_40x40_state: {
        min_value: Number(analysis.minVal.toFixed(6)),
        max_value: Number(analysis.maxVal.toFixed(6)),
        mean_value: Number((sumMatrix / (rows * cols)).toFixed(6)),
        data: analysis.effectiveMatrix.map((row) => row.map((v) => Number(v.toFixed(6)))),
      },
      local_omega_map_40x40: localOmegaMap40x40,
      local_entropy_map_40x40: analysis.localEntropyMap.map((row) =>
        row.map((val) => Number(val.toFixed(6)))
      ),
      histogram: analysis.histogram.map((bin) => ({
        bin_index: bin.binIndex,
        bin_start: Number(bin.binStart.toFixed(6)),
        bin_end: Number(bin.binEnd.toFixed(6)),
        count: bin.count,
        probability: Number(bin.prob.toFixed(6)),
      })),
      ...(params
        ? {
            photonic_params_snapshot: {
              laser_wavelength_nm: params.laserWavelengthNm,
              laser_power_mw: params.laserPowerMw,
              mzi_internal_phase_rad: params.mziInternalPhase,
              mzi_external_phase_rad: params.mziExternalPhase,
              sdr_carrier_freq_mhz: params.sdrCarrierFreqMhz,
            },
          }
        : {}),
      thermodynamic_bridge: {
        boltzmann_constant_k_b_jk: K_B_BOLTZMANN,
        effective_microstates_w_eff: Number(infoThermoLab.matrixEffectiveMicrostates.toFixed(6)),
        boltzmann_entropy_s_jk: infoThermoLab.matrixBoltzmannS,
        custom_boltzmann_s_jk: infoThermoLab.boltzmannVal,
        reversible_thermal_delta_s_jk: infoThermoLab.deltaSVal,
      },
    };
  };

  // Exportar estado actual de la matriz 40x40 y valores de Ω en formato JSON
  const handleExportMatrixAndOmegaJson = () => {
    const exportPayload = buildMatrixAndOmegaJsonPayload();
    const timestampFormatted = exportPayload.timestamp_utc.replace(/[:.]/g, '-');
    const filename = `matriz40x40_omega_entropia_${timestampFormatted}.json`;

    const jsonString = JSON.stringify(exportPayload, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setLastExportFilename(filename);
    setExportedJson(true);
    setTimeout(() => setExportedJson(false), 3000);
  };

  const handleCopyMatrixAndOmegaJson = async () => {
    const exportPayload = buildMatrixAndOmegaJsonPayload();
    const jsonString = JSON.stringify(exportPayload, null, 2);
    await navigator.clipboard.writeText(jsonString);
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 2500);
  };

  return (
    <div
      id="quantum-entropy-visualizer-container"
      className="quantum-entropy-visualizer bg-slate-900 border border-slate-800 rounded-2xl p-6 text-slate-100 shadow-2xl space-y-6"
    >
      {/* ========================================================================= */}
      {/* ENCABEZADO PRINCIPAL                                                      */}
      {/* ========================================================================= */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg md:text-xl font-bold tracking-tight text-cyan-300 flex items-center gap-2">
                <span>Quantum Entropy Visualizer</span>
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-800">
                  Shannon H(X) • 40×40 Matrix
                </span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Cálculo de la Entropía de Shannon en tiempo real y visualización de la transición entre patrones láser coherentes y ruido cuántico caótico.
              </p>
            </div>
          </div>
        </div>

        {/* Acciones Rápidas */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Toggle de Sonificación */}
          <button
            onClick={() => setIsSonifying(!isSonifying)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono border transition-all cursor-pointer ${
              isSonifying
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-lg shadow-amber-950/40'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
            }`}
            title="Sintetizar sonido analógico proporcional a la entropía en tiempo real"
          >
            {isSonifying ? <Volume2 className="w-3.5 h-3.5 text-amber-400 animate-pulse" /> : <VolumeX className="w-3.5 h-3.5 text-slate-400" />}
            <span>{isSonifying ? 'Audio Cuántico ON' : 'Sonificar'}</span>
          </button>

          {/* Copiar Script Python */}
          <button
            onClick={handleCopyPythonScript}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer"
            title="Copiar código de cálculo de entropía en Python"
          >
            {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <FileCode className="w-3.5 h-3.5 text-cyan-400" />}
            <span>{copiedCode ? '¡Copiado!' : 'Copiar Python'}</span>
          </button>

          {/* Descargar Script */}
          <button
            onClick={handleDownloadPythonScript}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 transition-colors cursor-pointer"
            title="Descargar script de análisis de entropía cuántica"
          >
            <Download className="w-3.5 h-3.5" />
            <span>quantum_entropy.py</span>
          </button>

          {/* Exportar Matriz 40x40 y Ω en JSON */}
          <button
            type="button"
            data-testid="export-quantum-entropy-json"
            onClick={handleExportMatrixAndOmegaJson}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono border transition-all cursor-pointer font-semibold ${
              exportedJson
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/60 shadow-lg shadow-emerald-950/50 ring-1 ring-emerald-400/50'
                : 'bg-emerald-950/70 hover:bg-emerald-900/80 text-emerald-300 border-emerald-700/60 hover:border-emerald-500/60 shadow-sm'
            }`}
            title="Exportar el estado actual de la matriz 40x40 y los valores de Ω en formato JSON"
          >
            {exportedJson ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <FileJson className="w-3.5 h-3.5 text-emerald-400" />
            )}
            <span>{exportedJson ? '¡JSON Exportado!' : 'Exportar Matriz & Ω (JSON)'}</span>
          </button>

          {/* Copiar JSON al portapapeles */}
          <button
            type="button"
            onClick={handleCopyMatrixAndOmegaJson}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono border transition-all cursor-pointer ${
              copiedJson
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
            }`}
            title="Copiar el estado JSON actual (Matriz 40x40 + Ω) al portapapeles"
          >
            {copiedJson ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-emerald-400" />}
            <span>{copiedJson ? 'JSON Copiado' : 'Copiar JSON'}</span>
          </button>

          {onOpenPythonModal && (
            <button
              onClick={onOpenPythonModal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 text-slate-400" />
              <span>Modal</span>
            </button>
          )}
        </div>
      </div>

      {lastExportFilename && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-xs font-mono text-emerald-200">
          <div className="flex items-center gap-2">
            <FileJson className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              Snapshot exportado: <strong className="text-emerald-300">{lastExportFilename}</strong>
            </span>
          </div>
          <span className="text-[11px] text-emerald-300/90">
            Ω Global: {(analysis.orderParameter * 100).toFixed(2)}% • H(X): {analysis.shannonEntropy.toFixed(4)} bits • 1,600 celdas (40×40)
          </span>
        </div>
      )}

      {/* ========================================================================= */}
      {/* BARRA DE TELEMETRÍA Y PARÁMETRO DE ORDEN                                  */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs font-mono">
        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
          <span className="text-[10px] text-slate-400 block uppercase">Entropía Shannon H</span>
          <span className="text-cyan-400 font-bold text-sm">{analysis.shannonEntropy.toFixed(3)} <span className="text-[10px] text-slate-400 font-normal">bits</span></span>
          <span className="text-[10px] text-slate-400 block mt-0.5">Máx: {analysis.maxEntropy.toFixed(2)} bits</span>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
          <span className="text-[10px] text-slate-400 block uppercase">Entropía Normalizada</span>
          <span className={`font-bold text-sm ${
            analysis.normalizedEntropy < 0.4 ? 'text-emerald-400' :
            analysis.normalizedEntropy < 0.7 ? 'text-amber-400' : 'text-rose-400'
          }`}>
            {(analysis.normalizedEntropy * 100).toFixed(1)}%
          </span>
          <span className="text-[10px] text-slate-400 block mt-0.5">H / log₂(K)</span>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-400 block uppercase">Parámetro de Orden Ω</span>
            <button
              onClick={handleExportMatrixAndOmegaJson}
              title="Descargar matriz 40x40 y valores de Ω en JSON"
              className="text-[9px] font-mono text-emerald-400 hover:text-emerald-300 px-1.5 py-0.5 rounded bg-emerald-950/80 border border-emerald-800/60 cursor-pointer transition-all flex items-center gap-0.5"
            >
              <FileJson className="w-2.5 h-2.5" />
              <span>JSON</span>
            </button>
          </div>
          <span className="text-emerald-300 font-bold text-sm">{(analysis.orderParameter * 100).toFixed(1)}%</span>
          <span className="text-[10px] text-slate-400 block mt-0.5">1.0 - H_norm (Coherencia)</span>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
          <span className="text-[10px] text-slate-400 block uppercase">Entropía Von Neumann</span>
          <span className="text-purple-400 font-bold text-sm">{analysis.vonNeumannEntropy.toFixed(3)}</span>
          <span className="text-[10px] text-slate-400 block mt-0.5">Proxy de Matriz ρ</span>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
          <span className="text-[10px] text-slate-400 block uppercase">Entropía Local 2D</span>
          <span className="text-teal-400 font-bold text-sm">{(analysis.meanLocalEntropy * 100).toFixed(1)}%</span>
          <span className="text-[10px] text-slate-400 block mt-0.5">Ventana móvil 3×3</span>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
          <span className="text-[10px] text-slate-400 block uppercase">Régimen Óptico</span>
          <span className={`font-bold text-xs truncate block ${
            analysis.stateClassification === 'coherent_ordered' ? 'text-emerald-400' :
            analysis.stateClassification === 'structured_interference' ? 'text-cyan-400' :
            analysis.stateClassification === 'phase_transition' ? 'text-amber-400' :
            analysis.stateClassification === 'optical_turbulence' ? 'text-orange-400' : 'text-rose-400'
          }`}>
            {analysis.stateLabel.split(' ')[0]} {analysis.stateLabel.split(' ')[1] || ''}
          </span>
          <span className="text-[10px] text-slate-400 block mt-0.5">{analysis.binsCount} Bins analizados</span>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* PANEL DE CONTROL DE CAOS & SELECCIÓN DE PRESETS                          */}
      {/* ========================================================================= */}
      <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-4 space-y-4">
        {/* Fila 1: Botones de Selección de Modo de Señal */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold uppercase text-slate-300 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-cyan-400" />
              <span>Fuente de Matriz:</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'live', label: 'Señal MZI en Vivo' },
              { id: 'coherent', label: 'Láser Coherente Puro' },
              { id: 'mzi_fringes', label: 'Franjas de Interferencia' },
              { id: 'bifurcation', label: 'Bifurcación / Fase' },
              { id: 'turbulence', label: 'Turbulencia Óptica' },
              { id: 'quantum_noise', label: 'Ruido Cuántico Puro' },
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => setSourceMode(m.id as MatrixSourceMode)}
                className={`px-2.5 py-1 rounded text-xs font-mono transition-all cursor-pointer ${
                  sourceMode === m.id
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 shadow-sm shadow-cyan-950 font-bold'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Fila 2: Inyección de Caos (Slider Dinámico) & Configuración de Bins */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-2 border-t border-slate-800/80 items-center">
          {/* Slider de Inyección de Caos */}
          <div className="md:col-span-8 space-y-1.5">
            <div className="flex justify-between items-center text-xs font-mono">
              <span className="flex items-center gap-2 text-slate-300">
                <Sliders className="w-3.5 h-3.5 text-amber-400" />
                <span>Inyección de Caos / Perturbación Térmica (χ):</span>
                <span className={`font-bold ${chaosInjection > 0.5 ? 'text-rose-400' : 'text-amber-400'}`}>
                  {(chaosInjection * 100).toFixed(1)}%
                </span>
              </span>
              <span className="text-[11px] text-slate-400">
                {chaosInjection === 0 ? 'Orden Puro (χ=0)' : chaosInjection === 1 ? 'Caos Térmico Pleno (χ=1)' : 'Transición Continua'}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-[10px] font-mono text-emerald-400 shrink-0">Láser Orden</span>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={chaosInjection}
                onChange={(e) => setChaosInjection(parseFloat(e.target.value))}
                className="w-full accent-cyan-400 bg-slate-800 h-2 rounded-lg cursor-pointer transition-all"
              />
              <span className="text-[10px] font-mono text-rose-400 shrink-0">Caos Puro</span>

              <button
                onClick={() => setChaosInjection(0)}
                className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 text-[10px] font-mono cursor-pointer shrink-0"
                title="Reset a cero caos"
              >
                Reset χ
              </button>
            </div>
          </div>

          {/* Configuración de Bins del Histograma */}
          <div className="md:col-span-4 flex items-center justify-between md:justify-end gap-3 text-xs font-mono">
            <span className="text-slate-400">Resolución Bins:</span>
            <div className="flex items-center gap-1">
              {[16, 32, 64, 128].map((b) => (
                <button
                  key={b}
                  onClick={() => setBinsCount(b)}
                  className={`px-2 py-0.5 rounded text-xs transition-colors cursor-pointer ${
                    binsCount === b
                      ? 'bg-slate-700 text-cyan-300 font-bold border border-cyan-500/40'
                      : 'bg-slate-900 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* DESCRIPCIÓN DEL RÉGIMEN ACTUAL (DIAGNÓSTICO EN TIEMPO REAL)                */}
      {/* ========================================================================= */}
      <div className={`p-4 rounded-xl border flex items-start gap-3 transition-colors ${
        analysis.stateClassification === 'coherent_ordered'
          ? 'bg-emerald-950/20 border-emerald-500/40 text-emerald-200'
          : analysis.stateClassification === 'structured_interference'
          ? 'bg-cyan-950/20 border-cyan-500/40 text-cyan-200'
          : analysis.stateClassification === 'phase_transition'
          ? 'bg-amber-950/20 border-amber-500/40 text-amber-200'
          : analysis.stateClassification === 'optical_turbulence'
          ? 'bg-orange-950/20 border-orange-500/40 text-orange-200'
          : 'bg-rose-950/20 border-rose-500/40 text-rose-200'
      }`}>
        <Info className="w-5 h-5 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono uppercase font-bold tracking-wider">
              Diagnóstico de Estado: {analysis.stateLabel}
            </span>
            <span className="text-[10px] font-mono px-2 py-0.2 rounded-full bg-slate-900/60 border border-slate-700">
              Coherencia: {(analysis.orderParameter * 100).toFixed(1)}%
            </span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            {analysis.stateDescription}
          </p>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* CUADRÍCULA DE VISUALIZACIÓN TRIPARTITA (MATRIZ + PDF + TRAYECTORIA H(t))   */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* COLUMNA 1: MATRIZ 40x40 EN TIEMPO REAL */}
        <div className="lg:col-span-4 bg-slate-950/80 border border-slate-800 rounded-xl p-4 flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold uppercase text-slate-300 flex items-center gap-1.5">
              <Orbit className="w-4 h-4 text-cyan-400" />
              <span>Matriz Espacial 40×40</span>
            </span>

            {/* Acciones y Toggle Vista: Intensidad vs Entropía Local */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={handleExportMatrixAndOmegaJson}
                className="flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-950/80 hover:bg-emerald-900/80 text-emerald-300 border border-emerald-800/60 text-[10px] font-mono cursor-pointer transition-all"
                title="Exportar matriz 40x40 y Ω a JSON"
              >
                <Download className="w-2.5 h-2.5 text-emerald-400" />
                <span>JSON</span>
              </button>
              <div className="flex items-center gap-1 bg-slate-900 p-0.5 rounded-lg border border-slate-800 text-[10px] font-mono">
                <button
                  onClick={() => setDisplayView('intensity')}
                  className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${
                    displayView === 'intensity' ? 'bg-cyan-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Intensidad
                </button>
                <button
                  onClick={() => setDisplayView('local_entropy')}
                  className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${
                    displayView === 'local_entropy' ? 'bg-purple-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Entropía 2D
                </button>
              </div>
            </div>
          </div>

          {/* Canvas Matriz 40x40 */}
          <div className="relative mx-auto aspect-square w-full max-w-[280px] bg-slate-950 rounded-lg overflow-hidden border border-slate-800 flex items-center justify-center">
            <canvas
              ref={matrixCanvasRef}
              width={280}
              height={280}
              onMouseMove={handleMatrixMouseMove}
              onMouseLeave={handleMatrixMouseLeave}
              className="w-full h-full cursor-crosshair"
            />
          </div>

          {/* Tooltip / Indicador de celda seleccionada */}
          <div className="text-[11px] font-mono text-slate-400 bg-slate-900/80 px-2.5 py-1.5 rounded-lg border border-slate-800/80 min-h-[34px] flex items-center justify-between">
            {hoverCell ? (
              <>
                <span>Celda [{hoverCell.r}, {hoverCell.c}]</span>
                <span className="text-cyan-400 font-bold">Val: {hoverCell.val.toFixed(3)}</span>
                <span className="text-purple-400">H_loc: {(hoverCell.localEnt * 100).toFixed(0)}%</span>
              </>
            ) : (
              <span className="text-slate-500 italic">Pasa el cursor sobre la cuadrícula para inspeccionar nodos</span>
            )}
          </div>
        </div>

        {/* COLUMNA 2: FUNCIÓN DE DENSIDAD DE PROBABILIDAD (PDF / HISTOGRAMA) */}
        <div className="lg:col-span-4 bg-slate-950/80 border border-slate-800 rounded-xl p-4 flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold uppercase text-slate-300 flex items-center gap-1.5">
              <Radio className="w-4 h-4 text-emerald-400" />
              <span>Función de Probabilidad p(x)</span>
            </span>
            <span className="text-[10px] font-mono text-slate-400">
              N = 1,600 nodos
            </span>
          </div>

          {/* Canvas Histograma */}
          <div className="relative w-full aspect-square max-w-[280px] mx-auto bg-slate-950 rounded-lg overflow-hidden border border-slate-800 flex items-center justify-center">
            <canvas
              ref={histCanvasRef}
              width={280}
              height={280}
              className="w-full h-full"
            />
          </div>

          <div className="text-[11px] font-mono text-slate-400 bg-slate-900/80 px-2.5 py-1.5 rounded-lg border border-slate-800/80 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>Pico = Orden</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              <span>Plano = Caos</span>
            </span>
            <span className="text-cyan-300 font-bold">
              K = {analysis.binsCount}
            </span>
          </div>
        </div>

        {/* COLUMNA 3: TRAYECTORIA TEMPORAL H(t) */}
        <div className="lg:col-span-4 bg-slate-950/80 border border-slate-800 rounded-xl p-4 flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold uppercase text-slate-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-purple-400" />
              <span>Trayectoria H(t) [60s]</span>
            </span>
            <span className="text-[10px] font-mono text-sky-400 font-bold">
              {(analysis.normalizedEntropy * 100).toFixed(1)}% actual
            </span>
          </div>

          {/* Canvas Historial H(t) */}
          <div className="relative w-full aspect-square max-w-[280px] mx-auto bg-slate-950 rounded-lg overflow-hidden border border-slate-800 flex items-center justify-center">
            <canvas
              ref={historyCanvasRef}
              width={280}
              height={280}
              className="w-full h-full"
            />
          </div>

          <div className="text-[11px] font-mono text-slate-400 bg-slate-900/80 px-2.5 py-1.5 rounded-lg border border-slate-800/80 flex items-center justify-between">
            <span className="text-emerald-400">0% Orden</span>
            <span className="text-amber-400">Bifurcación</span>
            <span className="text-rose-400">100% Caos</span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* FORMULACIÓN MATEMÁTICA Y EXPLICACIÓN EPISTÉMICA                          */}
      {/* ========================================================================= */}
      <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-4 text-xs font-mono space-y-3">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <span className="text-slate-300 font-bold uppercase flex items-center gap-2">
            <Zap className="w-4 h-4 text-cyan-400" />
            <span>Fundamentación Teórica: Entropía de Shannon en Sistemas Fotónicos Cuánticos</span>
          </span>
          <span className="text-[10px] text-slate-400">H(X) = - ∑ pᵢ log₂ pᵢ</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-slate-300 leading-relaxed">
          <div className="space-y-1.5 bg-slate-900/50 p-3 rounded-lg border border-slate-800/60">
            <span className="font-bold text-cyan-300 block">1. Transición de Fase y Teorema de Equiprobabilidad</span>
            <p className="text-[11px] text-slate-400">
              En un resonador láser monomodo o interferómetro MZI en fase constructiva, los fotones ocupan modos coherentes discretos, generando una función de densidad de probabilidad con varianza baja y entropía de Shannon mínima (H ≈ 0). Al incrementar la perturbación de fase o decoherencia térmica, el sistema evoluciona hacia el teorema de máxima entropía, donde pᵢ → 1/K para todos los estados posibles, alcanzando el ruido cuántico de vacío plano.
            </p>
          </div>

          <div className="space-y-1.5 bg-slate-900/50 p-3 rounded-lg border border-slate-800/60">
            <span className="font-bold text-emerald-300 block">2. Parámetro de Orden Cuántico Ω = 1 - H/H_máx</span>
            <p className="text-[11px] text-slate-400">
              El parámetro de orden Ω cuantifica la fracción de información estructurada preservada frente a la disipación caótica. Un valor Ω &gt; 0.70 indica correlación cuántica o macroscópica preservada, mientras que Ω &lt; 0.15 señala colapso completo en turbulencia óptica estocástica.
            </p>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* ENTROPÍA DE INFORMACIÓN (SHANNON) Y TERMODINÁMICA (BOLTZMANN / CLAUSIUS)  */}
      {/* ========================================================================= */}
      <div className="bg-slate-950/90 border border-amber-500/25 rounded-xl p-4 text-xs font-mono space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-amber-400" />
            <span className="text-amber-300 font-bold uppercase tracking-wide">
              Laboratorio: Entropía de Información (Shannon) &amp; Termodinámica (Boltzmann / Clausius)
            </span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => {
                setProbInput('0.25, 0.25, 0.25, 0.25');
                setMicrostatesInput(1000);
                setHeatJoulesInput(100);
                setTempKelvinInput(300);
              }}
              className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-[10px] cursor-pointer transition-colors"
            >
              Ejemplo Referencia (0.25×4 | W=1000 | 100J/300K)
            </button>
            <button
              type="button"
              onClick={() => {
                const probs = analysis.histogram.map((b) => b.prob).filter((p) => p > 0);
                const sum = probs.reduce((a, b) => a + b, 0);
                const normalized = probs.map((p) => (p / sum).toFixed(6));
                setProbInput(normalized.join(', '));
                setMicrostatesInput(Math.max(1, Math.round(infoThermoLab.matrixEffectiveMicrostates)));
              }}
              className="px-2.5 py-1 rounded bg-cyan-950/80 hover:bg-cyan-900/80 text-cyan-300 border border-cyan-500/40 text-[10px] cursor-pointer transition-colors"
            >
              Sincronizar desde Matriz 40×40
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Bloque 1: Entropía de Información - Shannon */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-cyan-300 font-bold uppercase text-[11px]">
                1. Entropía de Información (Shannon)
              </span>
              <span className="text-[10px] text-slate-400">H = -∑ pᵢ log₂(pᵢ)</span>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 block">
                Distribución de probabilidades pᵢ (separadas por coma):
              </label>
              <textarea
                rows={2}
                value={probInput}
                onChange={(e) => setProbInput(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                placeholder="0.25, 0.25, 0.25, 0.25"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                { label: '[0.25 × 4]', val: '0.25, 0.25, 0.25, 0.25' },
                { label: '[0.7, 0.2, 0.1]', val: '0.7, 0.2, 0.1' },
                { label: '[0.5, 0.5]', val: '0.5, 0.5' },
                { label: '[1.0]', val: '1.0' },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setProbInput(preset.val)}
                  className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="bg-slate-950/90 border border-slate-800 rounded-lg p-2.5">
              {infoThermoLab.shannonErr ? (
                <span className="text-rose-400 text-[11px]">ValueError: {infoThermoLab.shannonErr}</span>
              ) : (
                <div className="flex items-baseline justify-between">
                  <span className="text-slate-400 text-[11px]">Shannon H:</span>
                  <span className="text-cyan-400 font-bold text-base">
                    {infoThermoLab.shannonVal?.toFixed(4)} <span className="text-xs font-normal text-slate-400">bits</span>
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Bloque 2: Entropía Termodinámica (Boltzmann & Clausius) */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-amber-300 font-bold uppercase text-[11px] flex items-center gap-1.5">
                <Thermometer className="w-3.5 h-3.5 text-amber-400" />
                <span>2. Entropía Termodinámica</span>
              </span>
              <span className="text-[10px] text-slate-400">K_B = 1.380649e-23 J/K</span>
            </div>

            <div className="grid grid-cols-1 gap-2">
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">
                  Número de microestados Ω (W ≥ 1):
                </label>
                <input
                  type="number"
                  min={1}
                  step="any"
                  value={microstatesInput}
                  onChange={(e) => setMicrostatesInput(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">Calor Q (Julios):</label>
                  <input
                    type="number"
                    step="any"
                    value={heatJoulesInput}
                    onChange={(e) => setHeatJoulesInput(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">Temperatura T (Kelvin):</label>
                  <input
                    type="number"
                    min={0.0001}
                    step="any"
                    value={tempKelvinInput}
                    onChange={(e) => setTempKelvinInput(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>
            </div>

            <div className="bg-slate-950/90 border border-slate-800 rounded-lg p-2.5 space-y-1.5">
              {infoThermoLab.boltzmannErr ? (
                <div className="text-rose-400 text-[11px]">Boltzmann ValueError: {infoThermoLab.boltzmannErr}</div>
              ) : (
                <div className="flex items-baseline justify-between">
                  <span className="text-slate-400 text-[11px]">Boltzmann S = k_B·ln(W):</span>
                  <span className="text-amber-400 font-bold text-xs">
                    {infoThermoLab.boltzmannVal?.toExponential(6)} J/K
                  </span>
                </div>
              )}
              {infoThermoLab.deltaSErr ? (
                <div className="text-rose-400 text-[11px]">Clausius ValueError: {infoThermoLab.deltaSErr}</div>
              ) : (
                <div className="flex items-baseline justify-between">
                  <span className="text-slate-400 text-[11px]">Cambio térmico ΔS = Q/T:</span>
                  <span className="text-emerald-400 font-bold text-xs">
                    {infoThermoLab.deltaSVal?.toFixed(6)} J/K
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Bloque 3: Salida Equivalente Python + Puente Matriz 40x40 */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3.5 flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-emerald-300 font-bold uppercase text-[11px] flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                <span>Salida Consola Python &amp; Puente 40×40</span>
              </span>
            </div>

            <pre className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-[11px] text-emerald-300 leading-relaxed overflow-x-auto">
{`ENTROPIA DE INFORMACION:
Shannon: ${infoThermoLab.shannonVal !== null ? infoThermoLab.shannonVal.toFixed(4) : 'ERROR'} bits

ENTROPIA TERMODINAMICA:
Boltzmann: ${infoThermoLab.boltzmannVal !== null ? infoThermoLab.boltzmannVal.toExponential(6) : 'ERROR'} J/K
Cambio termico: ${infoThermoLab.deltaSVal !== null ? infoThermoLab.deltaSVal.toFixed(6) : 'ERROR'} J/K`}
            </pre>

            <div className="bg-slate-950/70 border border-slate-800/80 rounded-lg p-2.5 text-[10px] text-slate-400 space-y-1">
              <div className="flex justify-between">
                <span>Microestados efectivos Matriz (2^H):</span>
                <span className="text-cyan-300 font-bold">{infoThermoLab.matrixEffectiveMicrostates.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>S_Boltzmann Matriz 40×40:</span>
                <span className="text-amber-300 font-bold">{infoThermoLab.matrixBoltzmannS.toExponential(4)} J/K</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Función auxiliar para generar el script de Python con NumPy y SciPy
 */
function generatePythonEntropyCode(binsCount: number, chaosInjection: number): string {
  return `#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Quantum Entropy Visualizer - Shannon Entropy & Phase Transition
Calcula la Entropía de Shannon de la matriz fotónica 40x40 en tiempo real,
analizando la transición entre patrones láser coherentes y ruido caótico.
"""

import numpy as np
import matplotlib.pyplot as plt

def calcular_entropia_shannon(matriz: np.ndarray, num_bins: int = ${binsCount}) -> dict:
    """
    Calcula la Entropía de Shannon H(X) = - sum(p_i * log2(p_i))
    de una matriz de señal espacial de 40x40 nodos.
    """
    valores = matriz.flatten()
    total_muestras = len(valores)
    
    # 1. Histograma empírico y función de probabilidad
    conteo, limites_bins = np.histogram(valores, bins=num_bins)
    probabilidades = conteo / total_muestras
    
    # 2. Entropía de Shannon (descartando prob = 0 para evitar log2(0))
    p_positivas = probabilidades[probabilidades > 0]
    shannon_entropy = -np.sum(p_positivas * np.log2(p_positivas))
    
    # 3. Máxima entropía teórica y normalización
    max_entropy = np.log2(num_bins)
    normalized_entropy = float(shannon_entropy / max_entropy)
    order_parameter = float(1.0 - normalized_entropy)
    
    # 4. Clasificación del régimen
    if normalized_entropy < 0.35:
        regimen = "Láser Monomodo Coherente (Orden Puro)"
    elif normalized_entropy < 0.60:
        regimen = "Interferencia Parcial (Estructurado)"
    elif normalized_entropy < 0.80:
        regimen = "Transición de Fase / Borde del Caos"
    elif normalized_entropy < 0.92:
        regimen = "Turbulencia Óptica & Speckle"
    else:
        regimen = "Ruido Blanco Caótico (Entropía Máxima)"
        
    return {
        "shannon_entropy": float(shannon_entropy),
        "max_entropy": float(max_entropy),
        "normalized_entropy": normalized_entropy,
        "order_parameter": order_parameter,
        "regimen": regimen,
        "histograma": conteo,
        "probabilidades": probabilidades,
        "limites_bins": limites_bins
    }

def simular_matriz_fotonica(tamano: int = 40, inyeccion_caos: float = ${chaosInjection.toFixed(2)}) -> np.ndarray:
    """Genera una matriz 40x40 con modulación MZI y pertubación térmica opcional."""
    x = np.linspace(-1, 1, tamano)
    y = np.linspace(-1, 1, tamano)
    X, Y = np.meshgrid(x, y)
    R = np.sqrt(X**2 + Y**2)
    
    # Patrón coherente base: interferencia MZI circular + franjas
    patron_laser = np.exp(-R**2 * 3.0) * (0.6 + 0.4 * np.cos(X * 12.0))
    
    # Inyección de ruido caótico / térmico
    ruido = np.random.rayleigh(scale=0.5, size=(tamano, tamano))
    
    # Mezcla según el parámetro de caos (0 = puro orden, 1 = puro caos)
    matriz_final = (1.0 - inyeccion_caos) * patron_laser + inyeccion_caos * ruido
    return matriz_final

if __name__ == "__main__":
    matriz = simular_matriz_fotonica()
    res = calcular_entropia_shannon(matriz)
    
    print("=" * 60)
    print("  QUANTUM ENTROPY VISUALIZER - ANÁLISIS DE SHANNON")
    print("=" * 60)
    print(f"[*] Entropía de Shannon H(X):    {res['shannon_entropy']:.4f} bits")
    print(f"[*] Máxima Entropía Teórica:    {res['max_entropy']:.4f} bits")
    print(f"[*] Entropía Normalizada:       {res['normalized_entropy']*100:.2f}%")
    print(f"[*] Parámetro de Orden Ω:        {res['order_parameter']*100:.2f}%")
    print(f"[*] Régimen Dinámico:           {res['regimen']}")
    print("=" * 60)
`;
}
