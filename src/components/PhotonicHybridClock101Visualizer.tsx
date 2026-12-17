import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  PhotonicHybridClock,
  ClockEvent,
  ClockReport,
  ExternalMeasurements,
  SubatomicHybridClockV1,
  SubatomicClockSnapshot,
} from '../engine/photonicHybridClock101Engine';
import { ProcessedSignal } from '../types';
import {
  generatePhotonicHybridClock101Script,
  generatePhotonicRelojHibridoSubatomicoV1Script,
} from '../engine/pythonScriptGenerator';
import {
  Clock,
  Activity,
  Binary,
  Cpu,
  Layers,
  Thermometer,
  Zap,
  Globe,
  Radio,
  FileCode,
  Download,
  Copy,
  Check,
  RotateCcw,
  Sparkles,
  Sliders,
  Terminal,
  Compass,
  Eye,
  CheckCircle2,
  AlertCircle,
  Play,
  Pause,
  Share2,
} from 'lucide-react';

interface PhotonicHybridClock101VisualizerProps {
  signal?: ProcessedSignal;
  onOpenPythonModal?: () => void;
}

export const PhotonicHybridClock101Visualizer: React.FC<PhotonicHybridClock101VisualizerProps> = ({
  signal,
  onOpenPythonModal,
}) => {
  // Stable singleton clock engine instance
  const clockRef = useRef<PhotonicHybridClock | null>(null);
  if (!clockRef.current) {
    clockRef.current = new PhotonicHybridClock();
    // Register initial events mirroring the python main demo
    clockRef.current.record_event('SYSTEM_STARTED', { mode: 'Hybrid Clock 101 Interactive' });
    clockRef.current.update_matrix(10, 10, 1.0);
    clockRef.current.update_matrix(20, 20, 0.5);
    clockRef.current.update_matrix(30, 30, -0.5);
    clockRef.current.register_external_conditions({
      gravity: null,
      photon_measurement: null,
      neutrino_measurement: null,
      temperature: null,
    });
    const initDerivation = PhotonicHybridClock.generate_symmetric_code(
      clockRef.current.primary_code,
      '0'
    );
    clockRef.current.record_event('SYMMETRIC_DERIVATION', { new_code: initDerivation });
  }

  const clock = clockRef.current;

  // Render ticker state (updated at 20 fps for smooth dynamic clock)
  const [, setTick] = useState(0);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedSubatomicCode, setCopiedSubatomicCode] = useState(false);
  const [activeTab, setActiveTab] = useState<'monitor' | 'subatomico_v1' | 'matrix' | 'sensors' | 'events' | 'code'>('monitor');

  // Reloj Híbrido Subatómico V1 state & refs
  const subatomicRef = useRef<SubatomicHybridClockV1 | null>(null);
  if (!subatomicRef.current) {
    subatomicRef.current = new SubatomicHybridClockV1(0.1, 0.05, 0.1);
  }
  const subatomicClock = subatomicRef.current;
  const [subFreq, setSubFreq] = useState<number>(0.1);
  const [subAmp, setSubAmp] = useState<number>(0.05);
  const [subInterval, setSubInterval] = useState<number>(0.1);
  const [subRunning, setSubRunning] = useState<boolean>(true);
  const [subSnapshot, setSubSnapshot] = useState<SubatomicClockSnapshot>(() => subatomicClock.step());
  const subWaveCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Matrix coordinate injection inputs
  const [injectRow, setInjectRow] = useState<number>(15);
  const [injectCol, setInjectCol] = useState<number>(15);
  const [injectVal, setInjectVal] = useState<number>(1.0);

  // Symmetric Code generator inputs
  const [customSequence, setCustomSequence] = useState<string>('10101');
  const [centerBit, setCenterBit] = useState<'0' | '1'>('0');
  const [derivedCodePreview, setDerivedCodePreview] = useState<string>('10101010101');
  const [sequenceError, setSequenceError] = useState<string | null>(null);

  // External sensors form inputs
  const [gravityVal, setGravityVal] = useState<string>('');
  const [photonVal, setPhotonVal] = useState<string>('');
  const [neutrinoVal, setNeutrinoVal] = useState<string>('');
  const [tempVal, setTempVal] = useState<string>('');

  // Canvas ref for 40x40 matrix rendering
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Sync animation loop for dynamic clock
  useEffect(() => {
    const interval = setInterval(() => {
      setTick((t) => (t + 1) % 1000000);
    }, 50);
    return () => clearInterval(interval);
  }, []);

  // Subatomic Hybrid Clock V1 real-time step loop
  useEffect(() => {
    subatomicClock.frecuencia = subFreq;
    subatomicClock.amplitud = subAmp;
    subatomicClock.intervalo = subInterval;
    subatomicClock.running = subRunning;
  }, [subFreq, subAmp, subInterval, subRunning, subatomicClock]);

  useEffect(() => {
    const ms = Math.max(40, Math.round(subInterval * 1000));
    const timer = setInterval(() => {
      setSubSnapshot(subatomicClock.step());
    }, ms);
    return () => clearInterval(timer);
  }, [subInterval, subatomicClock]);

  // Draw Subatomic Hybrid Clock V1 wave oscilloscope
  useEffect(() => {
    const canvas = subWaveCanvasRef.current;
    if (!canvas || activeTab !== 'subatomico_v1') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Background grid
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.45)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      const y = (h / 4) * i;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Center baseline (factor = 1.0)
    const midY = h / 2;
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(0, midY);
    ctx.lineTo(w, midY);
    ctx.stroke();
    ctx.setLineDash([]);

    const hist = subatomicClock.history;
    if (hist.length < 2) return;

    const maxAmp = Math.max(0.05, subAmp);

    // Draw Factor = 1 + AMPLITUD * sin(fase)
    ctx.strokeStyle = '#22d3ee'; // cyan-400
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    hist.forEach((pt, idx) => {
      const x = (idx / Math.max(1, hist.length - 1)) * w;
      const norm = (pt.factor - 1) / maxAmp; // -1..+1
      const y = midY - norm * (h * 0.38);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Highlight latest point
    const last = hist[hist.length - 1];
    const lastNorm = (last.factor - 1) / maxAmp;
    const lastY = midY - lastNorm * (h * 0.38);
    ctx.fillStyle = '#fbbf24'; // amber-400
    ctx.beginPath();
    ctx.arc(w - 3, lastY, 4, 0, Math.PI * 2);
    ctx.fill();
  }, [subSnapshot, subAmp, activeTab, subatomicClock]);

  // Update symmetric code derivation preview
  useEffect(() => {
    try {
      if (!customSequence) {
        setSequenceError('Introduce una secuencia binaria.');
        return;
      }
      if (!PhotonicHybridClock.is_binary(customSequence)) {
        setSequenceError('La secuencia sólo debe contener 0 y 1.');
        return;
      }
      const derived = PhotonicHybridClock.generate_symmetric_code(customSequence, centerBit);
      setDerivedCodePreview(derived);
      setSequenceError(null);
    } catch (err: any) {
      setSequenceError(err.message || 'Error en derivación simétrica');
    }
  }, [customSequence, centerBit]);

  // Draw 40x40 matrix on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cellSize = canvas.width / 40;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let r = 0; r < 40; r++) {
      for (let c = 0; c < 40; c++) {
        const val = clock.matrix[r][c];
        const x = c * cellSize;
        const y = r * cellSize;

        if (val === 0) {
          ctx.fillStyle = (r + c) % 2 === 0 ? 'rgba(15, 23, 42, 0.7)' : 'rgba(30, 41, 59, 0.4)';
          ctx.fillRect(x, y, cellSize - 0.5, cellSize - 0.5);
        } else if (val > 0) {
          const intensity = Math.min(1.0, val);
          ctx.fillStyle = `rgba(20, 184, 166, ${0.2 + intensity * 0.8})`; // teal/amber
          ctx.fillRect(x, y, cellSize - 0.5, cellSize - 0.5);
          if (intensity > 0.6) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
            ctx.fillRect(x + 1, y + 1, cellSize - 2.5, cellSize - 2.5);
          }
        } else {
          const intensity = Math.min(1.0, Math.abs(val));
          ctx.fillStyle = `rgba(244, 63, 94, ${0.2 + intensity * 0.8})`; // rose
          ctx.fillRect(x, y, cellSize - 0.5, cellSize - 0.5);
        }
      }
    }
  }, [clock.activityLevel, clock.logicalTicks]);

  // Current temporal state
  const temporalState = clock.temporal_state();
  const report: ClockReport = clock.report();

  // Handlers
  const handleTriggerHeartbeat = () => {
    clock.record_event('HEARTBEAT_PULSE', {
      source: 'Operator Touch',
      activity: clock.activityLevel,
    });
  };

  const handleInjectCoordinate = (e: React.FormEvent) => {
    e.preventDefault();
    if (injectRow < 0 || injectRow >= 40 || injectCol < 0 || injectCol >= 40) return;
    clock.update_matrix(injectRow, injectCol, injectVal);
  };

  const handleApplyPresetPython = () => {
    clock.update_matrix(10, 10, 1.0);
    clock.update_matrix(20, 20, 0.5);
    clock.update_matrix(30, 30, -0.5);
  };

  const handleApplyPresetDiagonal = () => {
    for (let i = 0; i < 40; i++) {
      const v = Math.sin((i / 39) * Math.PI * 2);
      clock.update_matrix(i, i, Number(v.toFixed(2)));
    }
  };

  const handleApplyPresetCross101 = () => {
    for (let i = 0; i < 40; i++) {
      const pattern = i % 2 === 0 ? 1.0 : -0.5;
      clock.update_matrix(20, i, pattern);
      clock.update_matrix(i, 20, pattern);
    }
  };

  const handleSyncWithSdrSignal = () => {
    if (!signal || !signal.iqMagnitude || signal.iqMagnitude.length < 1600) return;
    const newM: number[][] = [];
    for (let r = 0; r < 40; r++) {
      const row: number[] = [];
      for (let c = 0; c < 40; c++) {
        const idx = r * 40 + c;
        row.push(Number(signal.iqMagnitude[idx].toFixed(4)));
      }
      newM.push(row);
    }
    clock.set_full_matrix(newM);
  };

  const handleClearMatrix = () => {
    clock.clear_matrix();
  };

  const handleDeriveAndRecord = () => {
    if (!customSequence || sequenceError) return;
    try {
      const derived = PhotonicHybridClock.generate_symmetric_code(customSequence, centerBit);
      clock.record_event('SYMMETRIC_DERIVATION', {
        input_sequence: customSequence,
        center_bit: centerBit,
        new_code: derived,
        is_palindrome: PhotonicHybridClock.is_palindrome(derived),
      });
    } catch (err: any) {
      setSequenceError(err.message);
    }
  };

  const handleRegisterSensors = (e: React.FormEvent) => {
    e.preventDefault();
    const measurements: ExternalMeasurements = {
      gravity: gravityVal.trim() !== '' ? parseFloat(gravityVal) : null,
      photon_measurement: photonVal.trim() !== '' ? parseFloat(photonVal) : null,
      neutrino_measurement: neutrinoVal.trim() !== '' ? parseFloat(neutrinoVal) : null,
      temperature: tempVal.trim() !== '' ? parseFloat(tempVal) : null,
    };
    clock.register_external_conditions(measurements);
  };

  const handleSetSensorPreset = (type: 'lab' | 'deep_space' | 'cryo_laser') => {
    if (type === 'lab') {
      setGravityVal('9.80665');
      setPhotonVal('528.0');
      setNeutrinoVal('0.045');
      setTempVal('21.5');
    } else if (type === 'deep_space') {
      setGravityVal('0.00001');
      setPhotonVal('0.02');
      setNeutrinoVal('1.25');
      setTempVal('-270.4');
    } else if (type === 'cryo_laser') {
      setGravityVal('9.81');
      setPhotonVal('1550.0');
      setNeutrinoVal('0.00');
      setTempVal('-196.0');
    }
  };

  const handleResetSensorsNone = () => {
    setGravityVal('');
    setPhotonVal('');
    setNeutrinoVal('');
    setTempVal('');
  };

  const handleDownloadLogJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(clock.eventLog, null, 4));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', 'photonic_clock_log.json');
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleCopyPythonScript = () => {
    const code = generatePhotonicHybridClock101Script();
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleCopySubatomicPython = () => {
    const code = generatePhotonicRelojHibridoSubatomicoV1Script();
    navigator.clipboard.writeText(code);
    setCopiedSubatomicCode(true);
    setTimeout(() => setCopiedSubatomicCode(false), 2000);
  };

  const handleDownloadSubatomicPython = () => {
    const code = generatePhotonicRelojHibridoSubatomicoV1Script();
    const blob = new Blob([code], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'photonic_reloj_hibrido_subatomico_v1.py';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // State styling helper
  const stateColor = useMemo(() => {
    switch (temporalState.state) {
      case 'ACTIVE':
        return {
          bg: 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400',
          dot: 'bg-emerald-400 animate-ping',
          text: 'ACTIVO (< 1s desde último evento)',
        };
      case 'WAITING':
        return {
          bg: 'bg-amber-500/10 border-amber-500/40 text-amber-400',
          dot: 'bg-amber-400',
          text: 'EN ESPERA (1s - 10s)',
        };
      case 'IDLE':
        return {
          bg: 'bg-slate-800/60 border-slate-700 text-slate-400',
          dot: 'bg-slate-500',
          text: 'INACTIVO (> 10s)',
        };
      default:
        return {
          bg: 'bg-cyan-500/10 border-cyan-500/40 text-cyan-400',
          dot: 'bg-cyan-400',
          text: 'INICIALIZANDO',
        };
    }
  }, [temporalState.state]);

  return (
    <div className="bg-slate-900 border border-amber-900/40 rounded-2xl p-6 shadow-2xl relative overflow-hidden backdrop-blur-md">
      {/* Background ambient accents */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Main Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-slate-800 gap-4 relative z-10">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-amber-500/20 to-teal-500/20 border border-amber-500/30 text-amber-400 shadow-inner">
              <Clock className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                  PHOTONIC 40x40 — HYBRID CLOCK 101
                </h2>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300">
                  Reloj 101 Simétrico
                </span>
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                  40x40 Matrix
                </span>
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-teal-950/60 text-teal-300 border border-teal-800/40">
                  Tiempo Dinámico
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1 max-w-2xl">
                Filosofía de IA: El tiempo no se limita a contar segundos cronológicos; registra cuándo cambia el sistema (estados, acontecimientos e inserciones de energía).
              </p>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleTriggerHeartbeat}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-semibold transition-all shadow-sm active:scale-95 cursor-pointer"
            title="Registrar latido o acontecimiento en tiempo real"
          >
            <Activity className="w-3.5 h-3.5 text-amber-400" />
            <span>Registrar Latido</span>
          </button>

          <button
            onClick={handleDownloadLogJson}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-all active:scale-95 cursor-pointer"
            title="Descargar photonic_clock_log.json"
          >
            <Download className="w-3.5 h-3.5 text-teal-400" />
            <span>Exportar JSON</span>
          </button>

          {onOpenPythonModal && (
            <button
              onClick={onOpenPythonModal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-500/10 hover:bg-teal-500/20 text-teal-300 border border-teal-500/30 text-xs font-semibold transition-all active:scale-95 cursor-pointer"
            >
              <FileCode className="w-3.5 h-3.5 text-teal-400" />
              <span>Ver en Python Suite</span>
            </button>
          )}
        </div>
      </div>

      {/* Top Telemetry Dashboard (Dynamic Clock Real-Time State) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 my-5">
        {/* Dynamic State */}
        <div className={`p-3 rounded-xl border ${stateColor.bg} flex flex-col justify-between`}>
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-wider font-semibold opacity-75">Estado Dinámico</span>
            <span className={`w-2 h-2 rounded-full ${stateColor.dot}`} />
          </div>
          <div className="text-base font-bold font-mono tracking-wider mt-1">
            {temporalState.state}
          </div>
          <span className="text-[10px] opacity-80 truncate">{stateColor.text}</span>
        </div>

        {/* Elapsed Time */}
        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex flex-col justify-between">
          <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Tiempo Transcurrido</span>
          <div className="text-lg font-bold font-mono text-amber-300">
            {temporalState.elapsed_seconds.toFixed(2)}s
          </div>
          <span className="text-[10px] text-slate-500 font-mono">
            {Math.floor(temporalState.elapsed_seconds / 60)}m {Math.floor(temporalState.elapsed_seconds % 60)}s
          </span>
        </div>

        {/* Inactivity Counter */}
        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex flex-col justify-between">
          <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Inactividad Evento</span>
          <div className="text-lg font-bold font-mono text-cyan-300">
            {temporalState.inactive_seconds_since_event.toFixed(2)}s
          </div>
          <span className="text-[10px] text-slate-500">desde el último evento</span>
        </div>

        {/* Logical Ticks */}
        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex flex-col justify-between">
          <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Ticks Lógicos</span>
          <div className="text-lg font-bold font-mono text-indigo-300">
            {temporalState.logical_ticks}
          </div>
          <span className="text-[10px] text-slate-500">conmutaciones</span>
        </div>

        {/* Events Counter */}
        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex flex-col justify-between">
          <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Acontecimientos</span>
          <div className="text-lg font-bold font-mono text-emerald-300">
            {temporalState.events}
          </div>
          <span className="text-[10px] text-slate-500">registrados en log</span>
        </div>

        {/* Activity Level */}
        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex flex-col justify-between">
          <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Nivel de Actividad</span>
          <div className="text-lg font-bold font-mono text-rose-300">
            {temporalState.activity.toFixed(5)}
          </div>
          <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden mt-1">
            <div
              className="bg-gradient-to-r from-teal-400 via-amber-400 to-rose-400 h-full transition-all duration-300"
              style={{ width: `${Math.min(100, temporalState.activity * 2000)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-1 border-b border-slate-800 pb-2 mb-6 overflow-x-auto text-xs">
        <button
          onClick={() => setActiveTab('monitor')}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'monitor'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <Binary className="w-3.5 h-3.5 text-amber-400" />
          <span>Estructuras 101 & Sincronía</span>
        </button>

        <button
          onClick={() => setActiveTab('subatomico_v1')}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'subatomico_v1'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <Activity className="w-3.5 h-3.5 text-cyan-400" />
          <span>Reloj Híbrido Subatómico V1</span>
          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
            {subSnapshot.factor.toFixed(4)}x
          </span>
        </button>

        <button
          onClick={() => setActiveTab('matrix')}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
            activeTab === 'matrix'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <Layers className="w-3.5 h-3.5 text-teal-400" />
          <span>Matriz Fotónica 40x40 ({temporalState.activity.toFixed(4)})</span>
        </button>

        <button
          onClick={() => setActiveTab('sensors')}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
            activeTab === 'sensors'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <Thermometer className="w-3.5 h-3.5 text-rose-400" />
          <span>Sensores Físicos & Externos</span>
        </button>

        <button
          onClick={() => setActiveTab('events')}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
            activeTab === 'events'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <Terminal className="w-3.5 h-3.5 text-cyan-400" />
          <span>Registro de Acontecimientos ({clock.eventLog.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('code')}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
            activeTab === 'code'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <FileCode className="w-3.5 h-3.5 text-indigo-400" />
          <span>Código Fuente Python (photonic_hybrid_clock_101.py)</span>
        </button>
      </div>

      {/* Tab 1: Monitor & Symmetries 101 */}
      {activeTab === 'monitor' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Binary Structures Card */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Binary className="w-4 h-4 text-amber-400" />
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                    Estructuras Binarias Simétricas
                  </h3>
                </div>
                <span className="text-[11px] font-mono text-slate-400">Palíndromos de Base 2</span>
              </div>

              {/* Primary Code: 10101 */}
              <div className="p-3.5 bg-slate-900/90 rounded-lg border border-slate-800 mb-3">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-semibold text-amber-300">Código Primario (5 bits):</span>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1 font-mono">
                      <CheckCircle2 className="w-3 h-3" /> Palíndromo
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 font-mono">
                      Binario Válido
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 justify-center py-2 bg-slate-950 rounded-md border border-slate-800/60 font-mono text-sm tracking-widest text-amber-200">
                  {clock.primary_code.split('').map((bit, idx) => (
                    <span
                      key={idx}
                      className={`w-7 h-7 flex items-center justify-center rounded font-bold ${
                        bit === '1'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
                          : 'bg-slate-800 text-slate-400 border border-slate-700'
                      }`}
                    >
                      {bit}
                    </span>
                  ))}
                </div>
              </div>

              {/* Secondary Code: 0101101011010 */}
              <div className="p-3.5 bg-slate-900/90 rounded-lg border border-slate-800">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-semibold text-cyan-300">Código Secundario (13 bits):</span>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1 font-mono">
                      <CheckCircle2 className="w-3 h-3" /> Palíndromo
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 font-mono">
                      Binario Válido
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1 justify-center py-2 bg-slate-950 rounded-md border border-slate-800/60 font-mono text-xs tracking-wider text-cyan-200 overflow-x-auto">
                  {clock.secondary_code.split('').map((bit, idx) => (
                    <span
                      key={idx}
                      className={`w-5 h-6 flex items-center justify-center rounded font-bold text-[11px] ${
                        bit === '1'
                          ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                          : 'bg-slate-800 text-slate-400 border border-slate-700'
                      }`}
                    >
                      {bit}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Note */}
            <p className="text-[11px] text-slate-400 mt-4 leading-relaxed border-t border-slate-800/60 pt-3">
              <strong className="text-slate-300">Reloj 101:</strong> La estructura binaria simétrica asegura invariancia ante inversión temporal ($T$-symmetry). El bit central actúa como nodo de reflexión sobre el que se pliega la secuencia.
            </p>
          </div>

          {/* Interactive Symmetric Code Generator */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-teal-400" />
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                    Generador de Código Simétrico
                  </h3>
                </div>
                <span className="text-[11px] font-mono text-teal-400">generate_symmetric_code()</span>
              </div>

              <div className="space-y-4">
                {/* Input sequence */}
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Secuencia Binaria Inicial:
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={customSequence}
                      onChange={(e) => setCustomSequence(e.target.value.trim())}
                      placeholder="e.g. 10101"
                      className="flex-1 px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm font-mono text-white focus:outline-none focus:border-amber-400"
                    />
                    <button
                      type="button"
                      onClick={() => setCustomSequence(clock.primary_code)}
                      className="px-2.5 py-1 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg font-mono border border-slate-700"
                      title="Cargar Primario (10101)"
                    >
                      Primario
                    </button>
                    <button
                      type="button"
                      onClick={() => setCustomSequence(clock.secondary_code)}
                      className="px-2.5 py-1 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg font-mono border border-slate-700"
                      title="Cargar Secundario (0101101011010)"
                    >
                      Secundario
                    </button>
                  </div>
                  {sequenceError && (
                    <span className="text-rose-400 text-[11px] mt-1 block flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {sequenceError}
                    </span>
                  )}
                </div>

                {/* Center bit toggle */}
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Bit Central de Reflexión ($center\_bit$):
                  </label>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setCenterBit('0')}
                      className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-mono font-bold transition-all ${
                        centerBit === '0'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50 shadow-sm'
                          : 'bg-slate-900 text-slate-400 border border-slate-800'
                      }`}
                    >
                      Bit Central: '0' (Como en demo)
                    </button>
                    <button
                      type="button"
                      onClick={() => setCenterBit('1')}
                      className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-mono font-bold transition-all ${
                        centerBit === '1'
                          ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 shadow-sm'
                          : 'bg-slate-900 text-slate-400 border border-slate-800'
                      }`}
                    >
                      Bit Central: '1'
                    </button>
                  </div>
                </div>

                {/* Result preview */}
                <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                    <span>Fórmula Simétrica:</span>
                    <span className="font-mono text-teal-400">sequence + center + sequence[::-1]</span>
                  </div>
                  <div className="font-mono text-sm break-all font-bold text-emerald-300 bg-slate-950 p-2.5 rounded border border-slate-800 text-center">
                    {derivedCodePreview || '---'}
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2">
                    <span>Longitud: {derivedCodePreview.length} bits</span>
                    <span className="text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Palíndromo Perfecto
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={handleDeriveAndRecord}
              disabled={!!sequenceError}
              className="mt-4 w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500/20 via-teal-500/20 to-cyan-500/20 hover:from-amber-500/30 hover:to-cyan-500/30 text-amber-200 border border-amber-500/40 text-xs font-bold transition-all active:scale-98 disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2 shadow-sm"
            >
              <RotateCcw className="w-4 h-4 text-amber-400" />
              <span>Derivar y Registrar en Reloj (`SYMMETRIC_DERIVATION`)</span>
            </button>
          </div>
        </div>
      )}

      {/* Tab 1B: Reloj Híbrido Subatómico V1 */}
      {activeTab === 'subatomico_v1' && (
        <div className="space-y-5 animate-fade-in">
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-cyan-950/50 via-slate-900 to-amber-950/40 border border-cyan-500/40 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <Activity className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  PHOTONIC 40x40 — RELOJ HÍBRIDO SUBATÓMICO V1
                </h3>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-950 text-cyan-300 border border-cyan-700">
                  photonic_reloj_hibrido_subatomico_v1.py
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Oscilación matemática experimental sobre tiempo monótono: <code>fase = 2π·f·t_civil</code>, <code>factor = 1 + A·sin(fase)</code> y acumulación <code>tiempo_hibrido += dt · factor</code>.
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setSubRunning((r) => !r)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                  subRunning
                    ? 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border-amber-500/40'
                    : 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border-emerald-500/40'
                }`}
              >
                {subRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{subRunning ? 'Pausar Simulación' : 'Reanudar Simulación'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  subatomicClock.reset(true);
                  setSubFreq(0.1);
                  setSubAmp(0.05);
                  setSubInterval(0.1);
                  setSubSnapshot(subatomicClock.step());
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-cyan-400" />
                <span>Reiniciar V1</span>
              </button>

              <button
                type="button"
                onClick={handleCopySubatomicPython}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer"
              >
                {copiedSubatomicCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-cyan-400" />}
                <span>{copiedSubatomicCode ? 'Copiado' : 'Copiar .py'}</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadSubatomicPython}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/40 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Descargar V1</span>
              </button>
            </div>
          </div>

          {/* 6 Telemetry Metric Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Hora Real</span>
              <span className="text-sm font-mono font-bold text-slate-100 block mt-1">{subSnapshot.relojReal}</span>
              <span className="text-[10px] text-slate-500 font-mono">DD/MM/AAAA HH:MM:SS</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Tiempo Civil</span>
              <span className="text-base font-mono font-bold text-emerald-300 block mt-1">{subSnapshot.tiempoCivilFormato}</span>
              <span className="text-[10px] text-slate-500 font-mono">{subSnapshot.tiempoCivil.toFixed(2)}s monótono</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/70 border border-cyan-800/50">
              <span className="text-[10px] text-cyan-400 uppercase font-semibold block">Tiempo Híbrido</span>
              <span className="text-base font-mono font-bold text-cyan-300 block mt-1">{subSnapshot.tiempoHibridoFormato}</span>
              <span className="text-[10px] text-slate-400 font-mono">{subSnapshot.tiempoHibrido.toFixed(3)}s acumulado</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Fase (mod 2π)</span>
              <span className="text-base font-mono font-bold text-indigo-300 block mt-1">{subSnapshot.faseMod2Pi.toFixed(3)} rad</span>
              <span className="text-[10px] text-slate-500 font-mono">{((subSnapshot.faseMod2Pi / (2 * Math.PI)) * 360).toFixed(1)}° ciclo</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/70 border border-amber-800/50">
              <span className="text-[10px] text-amber-400 uppercase font-semibold block">Factor Temporal</span>
              <span className="text-base font-mono font-bold text-amber-300 block mt-1">{subSnapshot.factor.toFixed(4)}</span>
              <span className="text-[10px] text-slate-400 font-mono">onda sin(φ): {subSnapshot.onda.toFixed(3)}</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Desfase Acumulado</span>
              <span className={`text-base font-mono font-bold block mt-1 ${subSnapshot.driftMs >= 0 ? 'text-teal-300' : 'text-rose-300'}`}>
                {subSnapshot.driftMs >= 0 ? '+' : ''}{subSnapshot.driftMs.toFixed(2)} ms
              </span>
              <span className="text-[10px] text-slate-500 font-mono">t_hibrido - t_civil</span>
            </div>
          </div>

          {/* Interactive Oscilloscope + Parameter Sliders */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Oscilloscope */}
            <div className="lg:col-span-7 bg-slate-950/70 border border-slate-800 rounded-xl p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-300 flex items-center gap-2">
                  <Activity className="w-3.5 h-3.5 text-cyan-400" />
                  Oscilación del Factor Temporal: 1 + AMPLITUD · sin(2π·FRECUENCIA·t)
                </span>
                <span className="text-[10px] font-mono text-slate-400">
                  [{(1 - subAmp).toFixed(3)} .. {(1 + subAmp).toFixed(3)}]
                </span>
              </div>

              <div className="bg-slate-950 border border-slate-800/80 rounded-lg p-2">
                <canvas
                  ref={subWaveCanvasRef}
                  width={560}
                  height={180}
                  className="w-full h-44 rounded"
                />
              </div>

              {/* Live Terminal Line replicating Python stdout */}
              <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 font-mono text-[11px] text-emerald-300 overflow-x-auto">
                <div className="text-[10px] text-slate-500 mb-1">Salida en Vivo (stdout):</div>
                <div className="whitespace-nowrap">&gt; {subSnapshot.consoleLine}</div>
              </div>
            </div>

            {/* Sliders */}
            <div className="lg:col-span-5 bg-slate-950/70 border border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-4">
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
                  <Sliders className="w-4 h-4 text-amber-400" />
                  <h4 className="text-xs font-bold uppercase tracking-wider text-white">
                    Parámetros Experimentales V1
                  </h4>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-mono mb-1">
                    <span className="text-slate-300">FRECUENCIA (Hz):</span>
                    <span className="text-cyan-300 font-bold">{subFreq.toFixed(2)} Hz</span>
                  </div>
                  <input
                    type="range"
                    min={0.02}
                    max={2.0}
                    step={0.02}
                    value={subFreq}
                    onChange={(e) => setSubFreq(parseFloat(e.target.value))}
                    className="w-full accent-cyan-400 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-mono mb-1">
                    <span className="text-slate-300">AMPLITUD (A):</span>
                    <span className="text-amber-300 font-bold">{subAmp.toFixed(3)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.0}
                    max={0.5}
                    step={0.005}
                    value={subAmp}
                    onChange={(e) => setSubAmp(parseFloat(e.target.value))}
                    className="w-full accent-amber-400 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-mono mb-1">
                    <span className="text-slate-300">INTERVALO DE MUESTREO (s):</span>
                    <span className="text-emerald-300 font-bold">{subInterval.toFixed(2)} s</span>
                  </div>
                  <input
                    type="range"
                    min={0.05}
                    max={1.0}
                    step={0.05}
                    value={subInterval}
                    onChange={(e) => setSubInterval(parseFloat(e.target.value))}
                    className="w-full accent-emerald-400 cursor-pointer"
                  />
                </div>
              </div>

              <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-[11px] text-slate-400 leading-relaxed">
                <strong className="text-slate-200">Valores por defecto Python V1:</strong> <code>FRECUENCIA = 0.1</code>, <code>AMPLITUD = 0.05</code>, <code>INTERVALO = 0.1</code>. Al pulsar reiniciar se restablecen ambos contadores temporales y parámetros originales.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: 40x40 Matrix & Activity */}
      {activeTab === 'matrix' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Canvas visualization */}
          <div className="lg:col-span-7 bg-slate-950/70 border border-slate-800 rounded-xl p-5 flex flex-col items-center">
            <div className="w-full flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-teal-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Matriz Fotónica 40x40 (1.600 Nodos)
                </h3>
              </div>
              <span className="text-xs font-mono text-slate-400">
                Actividad: <strong className="text-rose-400">{clock.activityLevel.toFixed(5)}</strong>
              </span>
            </div>

            <div className="relative p-2 bg-slate-950 rounded-lg border border-slate-800 shadow-inner flex items-center justify-center">
              <canvas
                ref={canvasRef}
                width={360}
                height={360}
                className="rounded border border-slate-800/80 max-w-full"
              />
            </div>

            <div className="flex items-center justify-between w-full mt-3 text-[11px] text-slate-500">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-teal-500" /> Valores Positivos (&gt; 0)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-rose-500" /> Valores Negativos (&lt; 0)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-slate-800" /> Estado Neutro (0.0)
              </span>
            </div>
          </div>

          {/* Coordinate injection & quick presets */}
          <div className="lg:col-span-5 bg-slate-950/70 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Sliders className="w-4 h-4 text-amber-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Inyección de Coordenadas
                </h3>
              </div>

              <form onSubmit={handleInjectCoordinate} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Fila (0 - 39):
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={39}
                      value={injectRow}
                      onChange={(e) => setInjectRow(parseInt(e.target.value) || 0)}
                      className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-sm font-mono text-white focus:outline-none focus:border-teal-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Columna (0 - 39):
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={39}
                      value={injectCol}
                      onChange={(e) => setInjectCol(parseInt(e.target.value) || 0)}
                      className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-sm font-mono text-white focus:outline-none focus:border-teal-400"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
                    <span>Valor de Energía ({injectVal}):</span>
                    <span className="font-mono text-amber-400">{injectVal.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={-2.0}
                    max={2.0}
                    step={0.1}
                    value={injectVal}
                    onChange={(e) => setInjectVal(parseFloat(e.target.value))}
                    className="w-full accent-amber-400"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                    <span>-2.0</span>
                    <span>0.0</span>
                    <span>+2.0</span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2 px-3 rounded-lg bg-teal-500/20 hover:bg-teal-500/30 text-teal-300 border border-teal-500/40 text-xs font-bold transition-all active:scale-98 cursor-pointer"
                >
                  Inyectar en Matriz (`update_matrix`)
                </button>
              </form>

              {/* Quick Presets */}
              <div className="mt-5 pt-4 border-t border-slate-800">
                <span className="block text-xs font-semibold text-slate-400 mb-2">
                  Patrones de Prueba Rápidos:
                </span>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    onClick={handleApplyPresetPython}
                    className="p-2 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700/80 text-left transition-all"
                  >
                    <strong className="block text-amber-300 font-mono">Demo Oficial</strong>
                    <span className="text-[10px] text-slate-500">(10,10), (20,20), (30,30)</span>
                  </button>

                  <button
                    onClick={handleApplyPresetDiagonal}
                    className="p-2 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700/80 text-left transition-all"
                  >
                    <strong className="block text-cyan-300 font-mono">Onda Diagonal</strong>
                    <span className="text-[10px] text-slate-500">40 nodos sinusoidales</span>
                  </button>

                  <button
                    onClick={handleApplyPresetCross101}
                    className="p-2 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700/80 text-left transition-all"
                  >
                    <strong className="block text-indigo-300 font-mono">Cruz 101</strong>
                    <span className="text-[10px] text-slate-500">Eje central simétrico</span>
                  </button>

                  <button
                    onClick={handleSyncWithSdrSignal}
                    className="p-2 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700/80 text-left transition-all"
                  >
                    <strong className="block text-emerald-300 font-mono">Sync SDR Real</strong>
                    <span className="text-[10px] text-slate-500">Copiar buffer IQ vivo</span>
                  </button>
                </div>
              </div>
            </div>

            <button
              onClick={handleClearMatrix}
              className="mt-4 w-full py-1.5 px-3 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-semibold transition-all active:scale-98"
            >
              Reiniciar Matriz a Cero (`clear_matrix`)
            </button>
          </div>
        </div>
      )}

      {/* Tab 3: External Sensors & Conditions */}
      {activeTab === 'sensors' && (
        <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 pb-3 border-b border-slate-800 gap-2">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Thermometer className="w-4 h-4 text-rose-400" />
                Telemetría y Sensores Físicos Externos
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Módulo preparado para conectar transductores reales de gravedad, flujo de fotones, detectores de neutrinos y termopares. Los valores no medidos permanecen como <code className="text-amber-300 font-mono">None</code>.
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => handleSetSensorPreset('lab')}
                className="px-2.5 py-1 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700"
              >
                Preset Laboratorio
              </button>
              <button
                type="button"
                onClick={() => handleSetSensorPreset('deep_space')}
                className="px-2.5 py-1 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700"
              >
                Preset Espacio Profundo
              </button>
              <button
                type="button"
                onClick={() => handleSetSensorPreset('cryo_laser')}
                className="px-2.5 py-1 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700"
              >
                Preset Láser Criogénico
              </button>
              <button
                type="button"
                onClick={handleResetSensorsNone}
                className="px-2.5 py-1 text-xs bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 rounded border border-rose-500/30"
              >
                Reset (None)
              </button>
            </div>
          </div>

          <form onSubmit={handleRegisterSensors} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Gravity */}
            <div className="p-3.5 bg-slate-900 rounded-xl border border-slate-800">
              <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center justify-between">
                <span>Gravedad ($g$):</span>
                <span className="text-[10px] text-slate-500 font-mono">m/s²</span>
              </label>
              <input
                type="number"
                step="any"
                value={gravityVal}
                onChange={(e) => setGravityVal(e.target.value)}
                placeholder="None (Desconocido)"
                className="w-full px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-sm font-mono text-white focus:outline-none focus:border-amber-400 placeholder:text-slate-600"
              />
              <span className="text-[10px] text-slate-500 mt-1 block">
                {gravityVal !== '' ? `Valor: ${gravityVal} m/s²` : 'Estado: Sin sensor (None)'}
              </span>
            </div>

            {/* Photon Measurement */}
            <div className="p-3.5 bg-slate-900 rounded-xl border border-slate-800">
              <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center justify-between">
                <span>Medición de Fotones:</span>
                <span className="text-[10px] text-slate-500 font-mono">µW / lm</span>
              </label>
              <input
                type="number"
                step="any"
                value={photonVal}
                onChange={(e) => setPhotonVal(e.target.value)}
                placeholder="None (Desconocido)"
                className="w-full px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-sm font-mono text-white focus:outline-none focus:border-teal-400 placeholder:text-slate-600"
              />
              <span className="text-[10px] text-slate-500 mt-1 block">
                {photonVal !== '' ? `Valor: ${photonVal} µW` : 'Estado: Sin sensor (None)'}
              </span>
            </div>

            {/* Neutrino Measurement */}
            <div className="p-3.5 bg-slate-900 rounded-xl border border-slate-800">
              <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center justify-between">
                <span>Medición Neutrínica:</span>
                <span className="text-[10px] text-slate-500 font-mono">eV / Flujo</span>
              </label>
              <input
                type="number"
                step="any"
                value={neutrinoVal}
                onChange={(e) => setNeutrinoVal(e.target.value)}
                placeholder="None (Desconocido)"
                className="w-full px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-sm font-mono text-white focus:outline-none focus:border-cyan-400 placeholder:text-slate-600"
              />
              <span className="text-[10px] text-slate-500 mt-1 block">
                {neutrinoVal !== '' ? `Valor: ${neutrinoVal}` : 'Estado: Sin sensor (None)'}
              </span>
            </div>

            {/* Temperature */}
            <div className="p-3.5 bg-slate-900 rounded-xl border border-slate-800">
              <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center justify-between">
                <span>Temperatura:</span>
                <span className="text-[10px] text-slate-500 font-mono">°C</span>
              </label>
              <input
                type="number"
                step="any"
                value={tempVal}
                onChange={(e) => setTempVal(e.target.value)}
                placeholder="None (Desconocido)"
                className="w-full px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-sm font-mono text-white focus:outline-none focus:border-rose-400 placeholder:text-slate-600"
              />
              <span className="text-[10px] text-slate-500 mt-1 block">
                {tempVal !== '' ? `Valor: ${tempVal} °C` : 'Estado: Sin sensor (None)'}
              </span>
            </div>

            <div className="sm:col-span-2 lg:col-span-4 mt-2">
              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-rose-500/20 to-amber-500/20 hover:from-rose-500/30 hover:to-amber-500/30 text-amber-200 border border-rose-500/30 text-xs font-bold transition-all active:scale-98 cursor-pointer flex items-center justify-center gap-2"
              >
                <Thermometer className="w-4 h-4 text-rose-400" />
                <span>Registrar Condiciones Externas en Reloj (`EXTERNAL_MEASUREMENTS`)</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tab 4: Event Log & Timeline */}
      {activeTab === 'events' && (
        <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Registro Cronológico de Acontecimientos ({clock.eventLog.length})
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleDownloadLogJson}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono border border-slate-700"
              >
                <Download className="w-3.5 h-3.5 text-teal-400" />
                <span>Descargar photonic_clock_log.json</span>
              </button>
            </div>
          </div>

          <div className="space-y-2 max-h-96 overflow-y-auto pr-1 font-mono text-xs">
            {clock.eventLog.slice().reverse().map((evt, idx) => (
              <div
                key={idx}
                className="p-3 bg-slate-900/90 rounded-lg border border-slate-800/80 flex flex-col md:flex-row md:items-center justify-between gap-2 hover:border-slate-700 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded bg-slate-800 text-slate-400 flex items-center justify-center text-[10px] font-bold">
                    {clock.eventLog.length - idx}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-amber-300 tracking-wide">
                        {evt.event}
                      </span>
                      <span className="text-[10px] text-teal-400 bg-teal-500/10 px-1.5 py-0.5 rounded border border-teal-500/20">
                        +{evt.elapsed_seconds.toFixed(4)}s
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-500 block">
                      UTC: {evt.utc_timestamp}
                    </span>
                  </div>
                </div>

                <div className="bg-slate-950 px-2.5 py-1.5 rounded border border-slate-800/70 text-[11px] text-slate-300 max-w-md overflow-x-auto">
                  {Object.keys(evt.data).length > 0 ? (
                    <code>{JSON.stringify(evt.data)}</code>
                  ) : (
                    <span className="text-slate-600 italic">sin datos adicionales</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 5: Python Source Code Viewer */}
      {activeTab === 'code' && (
        <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3">
            <div className="flex items-center gap-2">
              <FileCode className="w-4 h-4 text-indigo-400" />
              <span className="font-mono text-xs font-bold text-slate-200">
                photonic_hybrid_clock_101.py
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyPythonScript}
                className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-all border border-slate-700 cursor-pointer"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCode ? 'Copiado' : 'Copiar Código'}</span>
              </button>
            </div>
          </div>

          <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 font-mono text-xs leading-relaxed max-h-96 overflow-y-auto text-slate-300">
            <pre className="whitespace-pre-wrap selection:bg-amber-900 selection:text-amber-100">
              {generatePhotonicHybridClock101Script()}
            </pre>
          </div>
        </div>
      )}

      {/* Live System Report Summary Footer */}
      <div className="mt-5 pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
        <div className="flex items-center gap-4 flex-wrap">
          <span>
            Proyecto: <strong className="text-slate-300 font-mono">{report.project}</strong>
          </span>
          <span>
            Dimensiones: <strong className="text-slate-300 font-mono">{report.matrix_dimensions}</strong>
          </span>
          <span>
            Último Acontecimiento:{' '}
            <strong className="text-amber-400 font-mono">
              {report.last_event ? report.last_event.event : 'None'}
            </strong>
          </span>
        </div>

        <div className="text-[11px] font-mono text-slate-500">
          Prototipo matemático y computacional • No simula entrelazamiento cuántico real
        </div>
      </div>
    </div>
  );
};
