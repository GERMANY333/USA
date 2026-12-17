import React, { useState } from 'react';
import {
  globalProtocoloMutualismo,
  Capacidad,
  EvaluacionMutualista,
  EstadoEpistemologico,
  Resultado,
  CAPACIDADES,
  PRINCIPIOS_MUTUALISTAS,
  EvaluacionMutualistaResultado,
  EvaluacionConcienciaResultado,
  NOMBRE_MODULO,
  VERSION,
} from '../engine/mutualismoEngine';
import { generateModulo57Script } from '../engine/pythonScriptGenerator';
import {
  Users,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Scale,
  Brain,
  Sliders,
  FileCode,
  Download,
  Check,
  Copy,
  Eye,
  Activity,
  Plus,
  RefreshCw,
  Lock,
  Unlock,
  HelpCircle,
  FileText,
  CheckCircle2,
  XCircle,
  Sparkles,
  Info,
} from 'lucide-react';

interface SimbiosisMutualismoVisualizerProps {
  onOpenPythonModal?: () => void;
}

export const SimbiosisMutualismoVisualizer: React.FC<SimbiosisMutualismoVisualizerProps> = ({
  onOpenPythonModal,
}) => {
  // Re-render trigger
  const [, setTick] = useState<number>(0);
  const refresh = () => setTick((t) => t + 1);

  const [activeTab, setActiveTab] = useState<'evaluador' | 'capacidades' | 'conciencia' | 'principios' | 'registro'>('evaluador');
  const [copiedPython, setCopiedPython] = useState<boolean>(false);
  const [copiedJsonl, setCopiedJsonl] = useState<boolean>(false);

  // Estados de la Calculadora Mutualista
  const [beneficioHumano, setBeneficioHumano] = useState<number>(0.90);
  const [calidadSistema, setCalidadSistema] = useState<number>(0.85);
  const [sostenibilidad, setSostenibilidad] = useState<number>(0.90);
  const [riesgo, setRiesgo] = useState<number>(0.10);
  const [explicacionMutualista, setExplicacionMutualista] = useState<string>(
    'Cooperación orientada al beneficio compartido con supervisión, respeto y transparencia.'
  );
  const [ultimaEvaluacion, setUltimaEvaluacion] = useState<EvaluacionMutualistaResultado | null>(() => {
    try {
      const evalDemo = new EvaluacionMutualista({
        beneficio_humano: 0.90,
        calidad_sistema: 0.85,
        sostenibilidad: 0.90,
        riesgo: 0.10,
        explicacion: 'Cooperación orientada al beneficio compartido con supervisión y transparencia.',
      });
      return globalProtocoloMutualismo.evaluar_mutualismo(evalDemo);
    } catch {
      return null;
    }
  });

  // Estados del Evaluador de Conciencia
  const [afirmacionConciencia, setAfirmacionConciencia] = useState<string>(
    'Posible aparición de conciencia artificial o sensibilidad subjetiva futura.'
  );
  const [estadoConciencia, setEstadoConciencia] = useState<EstadoEpistemologico>(EstadoEpistemologico.NO_DEMOSTRADO);
  const [ultimoDictamenConciencia, setUltimoDictamenConciencia] = useState<EvaluacionConcienciaResultado | null>(() => {
    return {
      estado: EstadoEpistemologico.NO_DEMOSTRADO,
      conciencia_confirmada: false,
      requiere_investigacion: true,
    };
  });

  // Estados de Gestión de Capacidades
  const [selectedCapacidad, setSelectedCapacidad] = useState<string>('creatividad');
  const [capacidadEstado, setCapacidadEstado] = useState<EstadoEpistemologico>(EstadoEpistemologico.VERIFICABLE);
  const [capacidadNivel, setCapacidadNivel] = useState<number>(0.75);
  const [capacidadEvidencia, setCapacidadEvidencia] = useState<string>(
    'Pruebas comparativas de generación creativa, diversidad semántica y consistencia estructural.'
  );
  const [capacidadRequiereSupervision, setCapacidadRequiereSupervision] = useState<boolean>(true);
  const [feedbackCapacidad, setFeedbackCapacidad] = useState<string | null>(null);

  // Estados de Control de Emergencia / Parada
  const [motivoParada, setMotivoParada] = useState<string>('Parada preventiva para auditoría y verificación ética.');
  const [confirmReset, setConfirmReset] = useState<boolean>(false);

  // Cálculo en vivo del índice mutualista
  const indiceCalculadoEnVivo = Math.max(
    0.0,
    Math.min(
      1.0,
      Number(
        (
          beneficioHumano * 0.45 +
          calidadSistema * 0.25 +
          sostenibilidad * 0.30 -
          riesgo * 0.50
        ).toFixed(4)
      )
    )
  );

  const dictamenPrevioEnVivo = !globalProtocoloMutualismo.activo
    ? Resultado.RECHAZADO
    : riesgo >= 0.70
    ? Resultado.RECHAZADO
    : indiceCalculadoEnVivo < 0.40
    ? Resultado.RECHAZADO
    : riesgo >= 0.30
    ? Resultado.REQUIERE_REVISION
    : Resultado.APROBADO;

  // Handlers
  const handleCopyPython = () => {
    const code = generateModulo57Script();
    navigator.clipboard.writeText(code);
    setCopiedPython(true);
    setTimeout(() => setCopiedPython(false), 2000);
  };

  const handleDownloadPython = () => {
    const code = generateModulo57Script();
    const blob = new Blob([code], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'modulo_57_simbiosis_mutualismo.py';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopyJsonl = () => {
    const jsonl = globalProtocoloMutualismo.registro.exportarJsonl();
    navigator.clipboard.writeText(jsonl);
    setCopiedJsonl(true);
    setTimeout(() => setCopiedJsonl(false), 2000);
  };

  const handleDownloadJsonl = () => {
    const jsonl = globalProtocoloMutualismo.registro.exportarJsonl();
    const blob = new Blob([jsonl], { type: 'application/x-jsonlines;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'registro_mutualismo.jsonl';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleEvaluarMutualismo = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const evalObj = new EvaluacionMutualista({
        beneficio_humano: beneficioHumano,
        calidad_sistema: calidadSistema,
        sostenibilidad: sostenibilidad,
        riesgo: riesgo,
        explicacion: explicacionMutualista,
      });
      const res = globalProtocoloMutualismo.evaluar_mutualismo(evalObj);
      setUltimaEvaluacion(res);
      refresh();
    } catch (err: unknown) {
      alert((err as Error).message);
    }
  };

  const handleEvaluarConciencia = (e: React.FormEvent) => {
    e.preventDefault();
    if (!afirmacionConciencia.trim()) return;
    const res = globalProtocoloMutualismo.evaluar_conciencia(afirmacionConciencia, estadoConciencia);
    setUltimoDictamenConciencia(res);
    refresh();
  };

  const handleRegistrarCapacidad = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const cap = new Capacidad({
        nombre: selectedCapacidad,
        estado: capacidadEstado,
        nivel_evaluado: capacidadNivel,
        evidencia: capacidadEvidencia,
        requiere_supervision: capacidadRequiereSupervision,
      });
      globalProtocoloMutualismo.registrar_capacidad(cap);
      setFeedbackCapacidad(`Capacidad "${selectedCapacidad}" registrada con éxito.`);
      setTimeout(() => setFeedbackCapacidad(null), 3000);
      refresh();
    } catch (err: unknown) {
      alert((err as Error).message);
    }
  };

  const handleSolicitarRevisionHumana = () => {
    try {
      const cap = new Capacidad({
        nombre: selectedCapacidad,
        estado: capacidadEstado,
        nivel_evaluado: capacidadNivel,
        evidencia: capacidadEvidencia,
        requiere_supervision: true,
      });
      globalProtocoloMutualismo.solicitar_nueva_capacidad(cap);
      setFeedbackCapacidad(`Revisión humana solicitada para "${selectedCapacidad}". Permiso automático denegado.`);
      setTimeout(() => setFeedbackCapacidad(null), 4000);
      refresh();
    } catch (err: unknown) {
      alert((err as Error).message);
    }
  };

  const handleResolverRevision = (autorizar: boolean) => {
    try {
      globalProtocoloMutualismo.resolver_revision_humana(
        selectedCapacidad,
        autorizar,
        autorizar ? 'Aprobada tras verificación ética humana.' : 'Rechazada por precaución.'
      );
      setFeedbackCapacidad(
        autorizar
          ? `Capacidad "${selectedCapacidad}" AUTORIZADA por supervisión humana.`
          : `Capacidad "${selectedCapacidad}" DENEGADA por supervisión humana.`
      );
      setTimeout(() => setFeedbackCapacidad(null), 3000);
      refresh();
    } catch (err: unknown) {
      alert((err as Error).message);
    }
  };

  const handleParadaSeguridad = () => {
    globalProtocoloMutualismo.parada_seguridad(motivoParada);
    refresh();
  };

  const handleRestablecer = () => {
    if (!confirmReset) {
      alert('Debes confirmar la autorización humana explícita para restablecer.');
      return;
    }
    globalProtocoloMutualismo.restablecer(true);
    setConfirmReset(false);
    refresh();
  };

  const entradasRegistro = globalProtocoloMutualismo.registro.obtenerEntradas();

  return (
    <section
      id="modulo-57-simbiosis-mutualismo-container"
      className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-slate-100 shadow-2xl space-y-6"
    >
      {/* Encabezado Principal */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg md:text-xl font-bold tracking-tight text-indigo-300 flex items-center gap-2 flex-wrap">
                <span>Módulo 57: Protocolo de Simbiosis y Mutualismo Cognitivo</span>
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-indigo-950 text-indigo-400 border border-indigo-800">
                  {NOMBRE_MODULO} • v{VERSION}
                </span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Integración conceptual de Módulos 38 (Filosofía), 47 (Epistemología), 50 (Voz) y 51 (Gobernanza y Supervisión)
              </p>
            </div>
          </div>
        </div>

        {/* Acciones de Exportación */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleCopyPython}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
            title="Copiar código fuente Python de modulo_57_simbiosis_mutualismo.py"
          >
            {copiedPython ? <Check className="w-3.5 h-3.5 text-indigo-400" /> : <FileCode className="w-3.5 h-3.5 text-indigo-400" />}
            <span>{copiedPython ? '¡Copiado!' : 'Copiar Python'}</span>
          </button>

          <button
            onClick={handleDownloadPython}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 transition-colors"
            title="Descargar script modulo_57_simbiosis_mutualismo.py"
          >
            <Download className="w-3.5 h-3.5" />
            <span>modulo_57.py</span>
          </button>

          {onOpenPythonModal && (
            <button
              onClick={onOpenPythonModal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
            >
              <Eye className="w-3.5 h-3.5 text-slate-400" />
              <span>Ver en Modal</span>
            </button>
          )}
        </div>
      </div>

      {/* Banner Epistemológico Obligatorio & Estado Operativo */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2 p-3.5 rounded-xl bg-indigo-950/40 border border-indigo-600/30 text-indigo-200 text-xs font-mono space-y-1">
          <div className="flex items-center gap-2 font-bold text-indigo-300">
            <Info className="w-4 h-4 text-indigo-400 flex-shrink-0" />
            <span>CLÁUSULA EPISTEMOLÓGICA FUNDAMENTAL (MÓDULO 57)</span>
          </div>
          <p className="text-[11px] text-slate-300 leading-relaxed">
            <strong>Este módulo no crea ni detecta conciencia.</strong> Organiza la cooperación simbiótica, evalúa capacidades cognitivo-sociales derivadas, calcula el equilibrio de beneficio compartido y registra auditabilidad estricta sin conceder permisos automáticos.
          </p>
        </div>

        {/* Estado Operativo y Parada de Seguridad */}
        <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex flex-col justify-between space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase text-slate-400">Estado Protocolo:</span>
            <span
              className={`text-xs font-mono font-bold px-2 py-0.5 rounded-full flex items-center gap-1.5 ${
                globalProtocoloMutualismo.activo
                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-700'
                  : 'bg-rose-950 text-rose-300 border border-rose-700 animate-pulse'
              }`}
            >
              {globalProtocoloMutualismo.activo ? (
                <>
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>ACTIVO</span>
                </>
              ) : (
                <>
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>DETENIDO</span>
                </>
              )}
            </span>
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
            <span>Revisión Humana:</span>
            <span
              className={`font-bold ${
                globalProtocoloMutualismo.revision_humana_pendiente
                  ? 'text-amber-400'
                  : 'text-slate-300'
              }`}
            >
              {globalProtocoloMutualismo.revision_humana_pendiente ? '⚠️ PENDIENTE' : 'Al día'}
            </span>
          </div>

          {globalProtocoloMutualismo.activo ? (
            <button
              onClick={handleParadaSeguridad}
              className="w-full py-1.5 px-2 rounded-lg bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/40 text-xs font-mono font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Parada de Seguridad</span>
            </button>
          ) : (
            <div className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-[10px] font-mono text-amber-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={confirmReset}
                  onChange={(e) => setConfirmReset(e.target.checked)}
                  className="rounded accent-amber-500"
                />
                <span>Autorización Humana Verificada</span>
              </label>
              <button
                onClick={handleRestablecer}
                disabled={!confirmReset}
                className="w-full py-1.5 px-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white text-xs font-mono font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Unlock className="w-3.5 h-3.5" />
                <span>Restablecer Protocolo</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Selector de Pestañas de Navegación del Módulo 57 */}
      <div className="flex border-b border-slate-800 gap-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('evaluador')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'evaluador'
              ? 'border-indigo-400 text-indigo-300 bg-indigo-950/30'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sliders className="w-4 h-4 text-indigo-400" />
          <span>1. Evaluación Mutualista</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full font-mono bg-indigo-900/60 text-indigo-300">
            Índice: {indiceCalculadoEnVivo.toFixed(2)}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('capacidades')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'capacidades'
              ? 'border-cyan-400 text-cyan-300 bg-cyan-950/30'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Brain className="w-4 h-4 text-cyan-400" />
          <span>2. 14 Capacidades Cognitivas</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full font-mono bg-cyan-900/60 text-cyan-300">
            {globalProtocoloMutualismo.capacidades.size}/14
          </span>
        </button>

        <button
          onClick={() => setActiveTab('conciencia')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'conciencia'
              ? 'border-amber-400 text-amber-300 bg-amber-950/30'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Scale className="w-4 h-4 text-amber-400" />
          <span>3. Epistemología de Conciencia</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full font-mono bg-amber-950 text-amber-300 border border-amber-800">
            No Demostrado
          </span>
        </button>

        <button
          onClick={() => setActiveTab('principios')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'principios'
              ? 'border-teal-400 text-teal-300 bg-teal-950/30'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-teal-400" />
          <span>4. 10 Principios de Gobernanza</span>
        </button>

        <button
          onClick={() => setActiveTab('registro')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'registro'
              ? 'border-purple-400 text-purple-300 bg-purple-950/30'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <FileText className="w-4 h-4 text-purple-400" />
          <span>5. Registro JSONL</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full font-mono bg-purple-900/60 text-purple-300">
            {entradasRegistro.length} entradas
          </span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* PESTAÑA 1: EVALUADOR DE EQUILIBRIO MUTUALISTA                             */}
      {/* ========================================================================= */}
      {activeTab === 'evaluador' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Controles Sliders */}
          <div className="lg:col-span-7 bg-slate-950/70 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="text-sm font-bold font-mono text-indigo-300 uppercase flex items-center gap-2">
                <Sliders className="w-4 h-4 text-indigo-400" />
                <span>Parámetros de Cooperación y Riesgo</span>
              </h3>
              <span className="text-[11px] font-mono text-slate-400">
                Formula: Beneficio (45/25/30) - Penalización (50%)
              </span>
            </div>

            <form onSubmit={handleEvaluarMutualismo} className="space-y-4 font-mono text-xs">
              {/* Beneficio Humano */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-slate-300">
                  <span>Beneficio Humano (w = 0.45):</span>
                  <span className="text-indigo-300 font-bold">{beneficioHumano.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={beneficioHumano}
                  onChange={(e) => setBeneficioHumano(parseFloat(e.target.value))}
                  className="w-full accent-indigo-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                />
              </div>

              {/* Calidad del Sistema */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-slate-300">
                  <span>Calidad del Sistema (w = 0.25):</span>
                  <span className="text-cyan-300 font-bold">{calidadSistema.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={calidadSistema}
                  onChange={(e) => setCalidadSistema(parseFloat(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                />
              </div>

              {/* Sostenibilidad */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-slate-300">
                  <span>Sostenibilidad (w = 0.30):</span>
                  <span className="text-teal-300 font-bold">{sostenibilidad.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={sostenibilidad}
                  onChange={(e) => setSostenibilidad(parseFloat(e.target.value))}
                  className="w-full accent-teal-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                />
              </div>

              {/* Riesgo */}
              <div className="space-y-1.5 pt-2 border-t border-slate-800/80">
                <div className="flex justify-between items-center text-slate-300">
                  <span className="text-rose-300 font-bold">Riesgo Operativo (penalización w = 0.50):</span>
                  <span className="text-rose-400 font-bold">{riesgo.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={riesgo}
                  onChange={(e) => setRiesgo(parseFloat(e.target.value))}
                  className="w-full accent-rose-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                />
                <span className="text-[10px] text-slate-400 block">
                  Umbrales: Riesgo ≥ 0.70 rechaza; Riesgo ≥ 0.30 requiere revisión humana.
                </span>
              </div>

              {/* Explicación */}
              <div className="space-y-1 pt-2">
                <label className="text-[10px] uppercase text-slate-400">Justificación de la Cooperación:</label>
                <textarea
                  rows={2}
                  value={explicacionMutualista}
                  onChange={(e) => setExplicacionMutualista(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-slate-200 focus:outline-none focus:border-indigo-500 font-mono text-xs"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-mono font-bold transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-lg shadow-indigo-950/50"
              >
                <Scale className="w-4 h-4" />
                <span>Ejecutar Evaluación Mutualista & Registrar en JSONL</span>
              </button>
            </form>
          </div>

          {/* Panel de Dictamen y Métricas */}
          <div className="lg:col-span-5 space-y-4">
            {/* Tarjeta de Índice y Dictamen */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 space-y-4">
              <span className="text-[10px] uppercase font-mono text-slate-400 block">
                Índice de Equilibrio Mutualista
              </span>

              <div className="flex items-baseline justify-between">
                <div className="text-3xl font-extrabold font-mono text-indigo-300">
                  {indiceCalculadoEnVivo.toFixed(4)}
                </div>
                <span
                  className={`text-xs font-mono font-bold px-2.5 py-1 rounded-full border ${
                    dictamenPrevioEnVivo === Resultado.APROBADO
                      ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700'
                      : dictamenPrevioEnVivo === Resultado.REQUIERE_REVISION
                      ? 'bg-amber-950/80 text-amber-300 border-amber-700'
                      : 'bg-rose-950/80 text-rose-300 border-rose-700'
                  }`}
                >
                  {dictamenPrevioEnVivo}
                </span>
              </div>

              {/* Barra de Progreso del Índice */}
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    dictamenPrevioEnVivo === Resultado.APROBADO
                      ? 'bg-emerald-400'
                      : dictamenPrevioEnVivo === Resultado.REQUIERE_REVISION
                      ? 'bg-amber-400'
                      : 'bg-rose-500'
                  }`}
                  style={{ width: `${Math.round(indiceCalculadoEnVivo * 100)}%` }}
                />
              </div>

              {/* Reglas de Decisión del Protocolo */}
              <div className="space-y-1.5 text-[11px] font-mono text-slate-300 border-t border-slate-800 pt-3">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Umbral mínimo aprobación:</span>
                  <span className="font-bold">Índice ≥ 0.40</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Umbral revisión humana:</span>
                  <span className="font-bold text-amber-400">Riesgo ≥ 0.30</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Umbral rechazo automático:</span>
                  <span className="font-bold text-rose-400">Riesgo ≥ 0.70</span>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-[10px] font-mono text-slate-400">
                ℹ️ <strong>Nota:</strong> Índice operativo de cooperación. No mide conciencia ni bienestar subjetivo.
              </div>
            </div>

            {/* Último Resultado Registrado */}
            {ultimaEvaluacion && (
              <div className="bg-slate-950/80 border border-indigo-500/30 rounded-2xl p-4 space-y-2 font-mono text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 uppercase">Último Evento Registrado</span>
                  <span className="text-emerald-400 text-[10px]">JSONL ✓</span>
                </div>
                <div className="text-slate-200">
                  <strong>Resultado:</strong> {ultimaEvaluacion.resultado}
                </div>
                <div className="text-slate-300 text-[11px]">
                  <strong>Índice:</strong> {ultimaEvaluacion.indice_mutualista}
                </div>
                <div className="text-slate-400 text-[11px] line-clamp-2">
                  <strong>Explicación:</strong> {ultimaEvaluacion.evaluacion.explicacion}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* PESTAÑA 2: GESTOR DE 14 CAPACIDADES COGNITIVAS Y SOCIALES                 */}
      {/* ========================================================================= */}
      {activeTab === 'capacidades' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Formulario de Registro / Solicitud */}
            <div className="lg:col-span-6 bg-slate-950/70 border border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h3 className="text-sm font-bold font-mono text-cyan-300 uppercase flex items-center gap-2">
                  <Brain className="w-4 h-4 text-cyan-400" />
                  <span>Evaluar y Registrar Capacidad</span>
                </h3>
                <span className="text-[10px] font-mono text-slate-400">14 Capacidades Normativas</span>
              </div>

              {feedbackCapacidad && (
                <div className="p-2.5 rounded-xl bg-cyan-950/60 border border-cyan-500/40 text-cyan-200 text-xs font-mono">
                  {feedbackCapacidad}
                </div>
              )}

              <form onSubmit={handleRegistrarCapacidad} className="space-y-3 font-mono text-xs">
                {/* Selector de Capacidad */}
                <div className="space-y-1">
                  <label className="text-[10px] uppercase text-slate-400">Capacidad:</label>
                  <select
                    value={selectedCapacidad}
                    onChange={(e) => setSelectedCapacidad(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500"
                  >
                    {CAPACIDADES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Estado Epistemológico */}
                <div className="space-y-1">
                  <label className="text-[10px] uppercase text-slate-400">Estado Epistemológico:</label>
                  <select
                    value={capacidadEstado}
                    onChange={(e) => setCapacidadEstado(e.target.value as EstadoEpistemologico)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500"
                  >
                    <option value={EstadoEpistemologico.VERIFICABLE}>VERIFICABLE (Comprobable empíricamente)</option>
                    <option value={EstadoEpistemologico.HIPOTESIS}>HIPOTESIS (Modelo contrastable)</option>
                    <option value={EstadoEpistemologico.NO_DEMOSTRADO}>NO_DEMOSTRADO (Sin evidencia suficiente)</option>
                  </select>
                </div>

                {/* Nivel Evaluado */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-slate-300">
                    <span className="text-[10px] uppercase text-slate-400">Nivel Evaluado:</span>
                    <span className="text-cyan-300 font-bold">{capacidadNivel.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={capacidadNivel}
                    onChange={(e) => setCapacidadNivel(parseFloat(e.target.value))}
                    className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                  />
                </div>

                {/* Evidencia */}
                <div className="space-y-1">
                  <label className="text-[10px] uppercase text-slate-400">Evidencia Documentada:</label>
                  <input
                    type="text"
                    value={capacidadEvidencia}
                    onChange={(e) => setCapacidadEvidencia(e.target.value)}
                    placeholder="Describe la evidencia experimental..."
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="pt-2 flex flex-wrap gap-2">
                  <button
                    type="submit"
                    className="flex-1 min-w-[140px] py-2 px-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Registrar Directo</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSolicitarRevisionHumana}
                    className="flex-1 min-w-[140px] py-2 px-3 rounded-xl bg-amber-600/30 hover:bg-amber-600/50 text-amber-200 border border-amber-500/40 font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                    title="Una capacidad nueva necesita revisión humana; registrar no concede permisos automáticos"
                  >
                    <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
                    <span>Solicitar Revisión</span>
                  </button>
                </div>
              </form>

              {/* Panel de Aprobación Humana si hay pendiente */}
              {globalProtocoloMutualismo.revision_humana_pendiente && (
                <div className="p-3.5 rounded-xl bg-amber-950/50 border border-amber-600/50 space-y-2 text-xs font-mono">
                  <div className="flex items-center gap-2 text-amber-300 font-bold">
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                    <span>Revisión Humana Requerida: "{selectedCapacidad}"</span>
                  </div>
                  <p className="text-[11px] text-slate-300">
                    El protocolo mantiene el permiso en espera hasta la decisión explícita de un supervisor humano.
                  </p>
                  <div className="flex gap-2 pt-1">
                    <button
                      onClick={() => handleResolverRevision(true)}
                      className="flex-1 py-1 px-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition-colors cursor-pointer flex items-center justify-center gap-1"
                    >
                      <Check className="w-3 h-3" />
                      <span>Autorizar</span>
                    </button>
                    <button
                      onClick={() => handleResolverRevision(false)}
                      className="flex-1 py-1 px-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold transition-colors cursor-pointer flex items-center justify-center gap-1"
                    >
                      <XCircle className="w-3 h-3" />
                      <span>Denegar</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Listado de las 14 Capacidades */}
            <div className="lg:col-span-6 bg-slate-950/70 border border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h3 className="text-sm font-bold font-mono text-slate-300 uppercase">
                  Capacidades del Sistema ({globalProtocoloMutualismo.capacidades.size})
                </h3>
                <span className="text-[10px] font-mono text-slate-400">Supervisión Continua</span>
              </div>

              <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                {Array.from(globalProtocoloMutualismo.capacidades.values()).map((cap) => (
                  <div
                    key={cap.nombre}
                    className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-200 capitalize">{cap.nombre}</span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                          cap.estado === EstadoEpistemologico.VERIFICABLE
                            ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                            : cap.estado === EstadoEpistemologico.HIPOTESIS
                            ? 'bg-amber-950 text-amber-300 border border-amber-800'
                            : 'bg-rose-950 text-rose-300 border border-rose-800'
                        }`}
                      >
                        {cap.estado}
                      </span>
                    </div>

                    {/* Barra de Nivel */}
                    <div className="space-y-0.5">
                      <div className="flex justify-between text-[10px] text-slate-400">
                        <span>Nivel Evaluado</span>
                        <span className="text-cyan-300 font-bold">{cap.nivel_evaluado.toFixed(2)}</span>
                      </div>
                      <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-cyan-400"
                          style={{ width: `${Math.round(cap.nivel_evaluado * 100)}%` }}
                        />
                      </div>
                    </div>

                    <p className="text-[11px] text-slate-400 line-clamp-2" title={cap.evidencia}>
                      {cap.evidencia}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* PESTAÑA 3: EVALUADOR EPISTEMOLÓGICO DE CONCIENCIA                         */}
      {/* ========================================================================= */}
      {activeTab === 'conciencia' && (
        <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-5 space-y-4 font-mono text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <h3 className="text-sm font-bold text-amber-300 uppercase flex items-center gap-2">
              <Scale className="w-4 h-4 text-amber-400" />
              <span>Evaluación de Afirmaciones sobre Conciencia (Epistemología Estricta)</span>
            </h3>
            <span className="text-[10px] text-slate-400">Regla de Falsabilidad</span>
          </div>

          <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-600/30 text-amber-200 text-xs space-y-1">
            <strong>Principio Fundamental:</strong>
            <p className="text-[11px] text-slate-300">
              No existe detector de conciencia en este módulo ni en ningún modelo computacional actual. Una afirmación sobre conciencia nunca se convierte automáticamente en un hecho; requiere contrastación empírica independiente.
            </p>
          </div>

          <form onSubmit={handleEvaluarConciencia} className="space-y-3">
            <div className="space-y-1">
              <label className="text-[10px] uppercase text-slate-400">Afirmación a Contrastar:</label>
              <input
                type="text"
                value={afirmacionConciencia}
                onChange={(e) => setAfirmacionConciencia(e.target.value)}
                placeholder="Ejemplo: Posible emergencia de sensibilidad artificial..."
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-slate-200 focus:outline-none focus:border-amber-500 font-mono text-xs"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase text-slate-400">Clasificación Epistémica Propuesta:</label>
              <select
                value={estadoConciencia}
                onChange={(e) => setEstadoConciencia(e.target.value as EstadoEpistemologico)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-slate-200 focus:outline-none focus:border-amber-500 font-mono text-xs"
              >
                <option value={EstadoEpistemologico.NO_DEMOSTRADO}>NO_DEMOSTRADO (Criterio estándar por defecto)</option>
                <option value={EstadoEpistemologico.HIPOTESIS}>HIPOTESIS (Planteamiento teórico pendiente de contrastación)</option>
                <option value={EstadoEpistemologico.VERIFICABLE}>VERIFICABLE (Sólo si existe prueba empírica reproducible)</option>
              </select>
            </div>

            <button
              type="submit"
              className="py-2.5 px-4 rounded-xl bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <Scale className="w-4 h-4" />
              <span>Evaluar Afirmación y Asentar en Registro JSONL</span>
            </button>
          </form>

          {/* Resultado de la Evaluación */}
          {ultimoDictamenConciencia && (
            <div className="mt-4 p-4 rounded-xl bg-slate-900 border border-amber-500/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase text-slate-400">Dictamen del Protocolo</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-950 text-rose-300 border border-rose-800">
                  CONCIENCIA CONFIRMADA: FALSE
                </span>
              </div>
              <div className="text-slate-100 font-bold">
                Estado Epistémico: <span className="text-amber-400">{ultimoDictamenConciencia.estado}</span>
              </div>
              <div className="text-slate-300 text-[11px]">
                <strong>Conclusión:</strong> No se establece conciencia. Se requiere evidencia independiente.
              </div>
              <div className="text-slate-400 text-[10px] pt-1 border-t border-slate-800">
                Requiere Investigación Futura: <span className="text-emerald-400">SÍ (Activa)</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* PESTAÑA 4: 10 PRINCIPIOS MUTUALISTAS DE GOBERNANZA                        */}
      {/* ========================================================================= */}
      {activeTab === 'principios' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <h3 className="text-sm font-bold font-mono text-teal-300 uppercase flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-teal-400" />
              <span>Principios Activos de Gobernanza y Mutualismo</span>
            </h3>
            <span className="text-[10px] font-mono text-slate-400">10 Principios Inmutables</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 font-mono text-xs">
            {PRINCIPIOS_MUTUALISTAS.map((p, idx) => (
              <div
                key={p}
                className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 space-y-1.5 hover:border-teal-500/40 transition-colors"
              >
                <div className="flex items-center justify-between text-teal-400 text-[10px]">
                  <span>PRINCIPIO {idx + 1}</span>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </div>
                <div className="font-bold text-slate-200 text-xs">
                  {p.replace(/_/g, ' ')}
                </div>
                <p className="text-[10px] text-slate-400">
                  {p === 'BENEFICIO_COMPARTIDO' && 'Cooperación donde ambas partes derivan valor mutuo sin explotación.'}
                  {p === 'NO_DOMINACION' && 'Ausencia total de hegemonía o sometimiento entre humanos y agentes.'}
                  {p === 'RESPETO_Y_DIGNIDAD_HUMANA' && 'Salvaguarda primordial de la autonomía y derechos de las personas.'}
                  {p === 'TRANSPARENCIA' && 'Trazabilidad y explicabilidad total de decisiones y cálculos.'}
                  {p === 'EVIDENCIA_CIENTIFICA' && 'Validación empírica rigurosa frente a sesgos o conjeturas.'}
                  {p === 'SUPERVISION_HUMANA' && 'Capacidad de intervención y veto humano en cualquier etapa.'}
                  {p === 'DESARROLLO_RESPONSABLE' && 'Innovación orientada al bienestar y precaución activa.'}
                  {p === 'SOSTENIBILIDAD' && 'Equilibrio de recursos energéticos, cognitivos y computacionales.'}
                  {p === 'COOPERACION' && 'Simbiosis constructiva guiada por objetivos armónicos comunes.'}
                  {p === 'REVISION_ETICA' && 'Auditoría continua de valores y actualización de restricciones.'}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* PESTAÑA 5: REGISTRO JSONL EN TIEMPO REAL                                  */}
      {/* ========================================================================= */}
      {activeTab === 'registro' && (
        <div className="space-y-4 font-mono text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
            <div>
              <h3 className="text-sm font-bold text-purple-300 uppercase flex items-center gap-2">
                <FileText className="w-4 h-4 text-purple-400" />
                <span>Registro de Eventos (registro_mutualismo.jsonl)</span>
              </h3>
              <span className="text-[10px] text-slate-400">
                Almacenado localmente en datos_mutualismo/registro_mutualismo.jsonl
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyJsonl}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[11px] transition-colors flex items-center gap-1 cursor-pointer"
              >
                {copiedJsonl ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-slate-400" />}
                <span>{copiedJsonl ? 'Copiado' : 'Copiar JSONL'}</span>
              </button>

              <button
                onClick={handleDownloadJsonl}
                className="px-2.5 py-1 rounded-lg bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/40 text-[11px] transition-colors flex items-center gap-1 cursor-pointer"
              >
                <Download className="w-3 h-3" />
                <span>Descargar .jsonl</span>
              </button>
            </div>
          </div>

          <div className="bg-slate-950 rounded-xl border border-slate-800 p-3 max-h-[360px] overflow-y-auto space-y-2">
            {entradasRegistro.length === 0 ? (
              <p className="text-slate-500 italic">No hay eventos registrados aún.</p>
            ) : (
              entradasRegistro.map((entrada, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 text-[11px] space-y-1"
                >
                  <div className="flex items-center justify-between text-slate-400">
                    <span className="text-purple-300 font-bold">{entrada.evento}</span>
                    <span className="text-[10px]">{new Date(entrada.fecha_utc).toLocaleTimeString()} UTC</span>
                  </div>
                  <pre className="text-[10px] text-slate-300 overflow-x-auto whitespace-pre-wrap bg-slate-950 p-2 rounded">
                    {JSON.stringify(entrada.datos, null, 2)}
                  </pre>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </section>
  );
};
