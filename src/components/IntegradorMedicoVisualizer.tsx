import React, { useMemo, useState } from 'react';
import { PhotonicParams, ProcessedSignal } from '../types';
import {
  IntegradorMedicoPhotonic40x40,
  METODOS_REGISTRO_COMPATIBLES,
  PerfilMotorDestino,
  crearMotorPrueba,
  globalIntegradorMedico,
  ConexionResultado,
} from '../engine/integradorMedicoEngine';
import { globalCentralMedica } from '../engine/centralMedicaEngine';
import { motorCentralPhotonic } from '../engine/photonicEngine';
import { generateIntegradorMedicoPhotonic40x40Script } from '../engine/pythonScriptGenerator';
import {
  PlugZap,
  CheckCircle2,
  XCircle,
  Play,
  RotateCcw,
  Download,
  Copy,
  Check,
  FileJson,
  Eye,
  Terminal,
  Cpu,
  Activity,
} from 'lucide-react';

interface IntegradorMedicoVisualizerProps {
  params: PhotonicParams;
  signal: ProcessedSignal;
  onOpenPythonModal?: () => void;
}

const PERFIL_LABELS: Record<PerfilMotorDestino, string> = {
  motor_central_real: 'Motor Principal Real (motorCentralPhotonic — registrar_modulo)',
  agregar_modulo: 'Motor Compatible (Interfaz agregar_modulo)',
  incorporar_modulo: 'Motor Compatible (Interfaz incorporar_modulo)',
  registrar_componente: 'Motor Compatible (Interfaz registrar_componente)',
  incompatible: 'Motor Sin Interfaz de Registro (Prueba de Fallback)',
};

export const IntegradorMedicoVisualizer: React.FC<IntegradorMedicoVisualizerProps> = ({
  params,
  signal,
  onOpenPythonModal,
}) => {
  const [perfil, setPerfil] = useState<PerfilMotorDestino>('motor_central_real');
  const [resultado, setResultado] = useState<ConexionResultado>(() => {
    return (
      globalIntegradorMedico.ultimoResultado ?? globalIntegradorMedico.conectar()
    );
  });
  const [copiedPy, setCopiedPy] = useState<boolean>(false);
  const [exportedJson, setExportedJson] = useState<boolean>(false);

  const totalesCentral = useMemo(() => globalCentralMedica.getTotalesGenerales(), []);

  const handleEjecutarConexion = (targetPerfil: PerfilMotorDestino = perfil) => {
    if (targetPerfil === 'motor_central_real') {
      const res = globalIntegradorMedico.conectar();
      setResultado({ ...res });
      return;
    }
    const motorSimulado = crearMotorPrueba(targetPerfil);
    const integradorTemporal = new IntegradorMedicoPhotonic40x40(
      motorSimulado,
      globalCentralMedica
    );
    const res = integradorTemporal.conectar();
    setResultado(res);
  };

  const handleDesconectar = () => {
    motorCentralPhotonic.desregistrar_modulo('central_medica');
    globalIntegradorMedico.conectado = false;
    globalIntegradorMedico.metodoUtilizado = null;
    setResultado({
      conectado: false,
      metodoUtilizado: null,
      perfilMotor: motorCentralPhotonic.nombre,
      sonda: METODOS_REGISTRO_COMPATIBLES.map((m, idx) => ({
        metodo: m,
        orden: idx + 1,
        estado: 'omitido',
      })),
      logs: ['Conexión reiniciada manualmente. Pulsa Conectar para enlazar al motor principal.'],
      fechaConexion: null,
      modulosEnMotor: motorCentralPhotonic.listar_modulos_registrados(),
    });
  };

  const handleCopyPython = async () => {
    await navigator.clipboard.writeText(generateIntegradorMedicoPhotonic40x40Script());
    setCopiedPy(true);
    setTimeout(() => setCopiedPy(false), 2000);
  };

  const handleDownloadPython = () => {
    const code = generateIntegradorMedicoPhotonic40x40Script();
    const blob = new Blob([code], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'integrador_medico_photonic_40x40.py';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportJson = () => {
    const payload = JSON.stringify(
      {
        sistema: 'IntegradorMedicoPhotonic40x40',
        perfil_evaluado: perfil,
        resultado_conexion: resultado,
        parametros_motor_principal: {
          laser_wavelength_nm: params.laserWavelengthNm,
          sample_rate_hz: params.sampleRate,
          freq_a_hz: params.freqA,
          freq_b_hz: params.freqB,
          sdr_carrier_mhz: params.sdrCarrierFreqMhz,
          matrix_energy: signal.iqMagnitude.length,
        },
        central_medica_totales: totalesCentral,
      },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `integrador_medico_photonic_${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setExportedJson(true);
    setTimeout(() => setExportedJson(false), 2500);
  };

  return (
    <div
      id="integrador-medico-visualizer-container"
      className="bg-slate-900 border border-cyan-800/60 rounded-2xl p-6 text-slate-100 shadow-2xl space-y-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <PlugZap className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg md:text-xl font-bold tracking-tight text-cyan-300 flex flex-wrap items-center gap-2">
              <span>Integrador Médico — Conexión con el Motor Principal</span>
              <span
                className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded-full border ${
                  resultado.conectado
                    ? 'bg-emerald-950 text-emerald-300 border-emerald-700'
                    : 'bg-rose-950 text-rose-300 border-rose-700'
                }`}
              >
                {resultado.conectado ? 'Conectado' : 'No Conectado'}
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Puente automático (`IntegradorMedicoPhotonic40x40`) que detecta interfaces de registro compatibles en `motor_central` y enlaza `central_medica`.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={handleExportJson}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono border transition-colors cursor-pointer ${
              exportedJson
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                : 'bg-emerald-950/70 hover:bg-emerald-900/80 text-emerald-300 border-emerald-700/60'
            }`}
          >
            {exportedJson ? <Check className="w-3.5 h-3.5" /> : <FileJson className="w-3.5 h-3.5" />}
            <span>{exportedJson ? '¡JSON Exportado!' : 'Exportar JSON'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyPython}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer"
          >
            {copiedPy ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-cyan-400" />}
            <span>{copiedPy ? '¡Copiado!' : 'Copiar Python'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPython}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>integrador_medico.py</span>
          </button>

          {onOpenPythonModal && (
            <button
              type="button"
              onClick={onOpenPythonModal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 text-slate-400" />
              <span>Modal</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs font-mono">
        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
          <span className="text-[10px] text-slate-400 block uppercase">Estado del Enlace</span>
          <span
            className={`font-bold text-base flex items-center gap-1.5 mt-0.5 ${
              resultado.conectado ? 'text-emerald-300' : 'text-rose-300'
            }`}
          >
            {resultado.conectado ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            ) : (
              <XCircle className="w-4 h-4 text-rose-400" />
            )}
            <span>{resultado.conectado ? 'True' : 'False'}</span>
          </span>
          <span className="text-[10px] text-slate-400 block mt-0.5">self.conectado</span>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
          <span className="text-[10px] text-slate-400 block uppercase">Método Detectado</span>
          <span className="text-cyan-300 font-bold text-sm block mt-0.5 truncate">
            {resultado.metodoUtilizado ?? 'Ninguno'}
          </span>
          <span className="text-[10px] text-slate-400 block mt-0.5">getattr(motor, nombre)</span>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
          <span className="text-[10px] text-slate-400 block uppercase">Central Enlazada</span>
          <span className="text-emerald-300 font-bold text-base">
            {totalesCentral.totalModulos} Módulos
          </span>
          <span className="text-[10px] text-slate-400 block mt-0.5">
            {totalesCentral.totalRegistros} registros • {totalesCentral.totalAreas} áreas
          </span>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
          <span className="text-[10px] text-slate-400 block uppercase">Motor Principal</span>
          <span className="text-sky-300 font-bold text-base">
            {params.laserWavelengthNm} nm
          </span>
          <span className="text-[10px] text-slate-400 block mt-0.5">
            {params.freqA} Hz • {(params.sampleRate / 1000).toFixed(1)} kHz
          </span>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Motor Selection & Probe Sequence */}
        <div className="lg:col-span-5 bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-4 text-xs font-mono">
          <div className="space-y-2">
            <label className="text-[10px] text-slate-400 uppercase block">
              Objetivo `motor_central` a evaluar:
            </label>
            <select
              value={perfil}
              onChange={(e) => {
                const next = e.target.value as PerfilMotorDestino;
                setPerfil(next);
                handleEjecutarConexion(next);
              }}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
            >
              {(Object.keys(PERFIL_LABELS) as PerfilMotorDestino[]).map((key) => (
                <option key={key} value={key}>
                  {PERFIL_LABELS[key]}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleEjecutarConexion(perfil)}
              className="flex-1 py-2 px-3 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Play className="w-3.5 h-3.5" />
              <span>integrador_medico.conectar()</span>
            </button>

            {perfil === 'motor_central_real' && (
              <button
                type="button"
                onClick={handleDesconectar}
                className="py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs transition-colors cursor-pointer flex items-center gap-1"
                title="Desconectar del motor principal"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase block">
              Sonda de Interfaces Compatibles (Orden de Búsqueda):
            </span>
            <div className="space-y-1.5">
              {resultado.sonda.map((item) => (
                <div
                  key={item.metodo}
                  className={`flex items-center justify-between px-3 py-2 rounded-lg border ${
                    item.estado === 'detectado'
                      ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300'
                      : item.estado === 'no_encontrado'
                      ? 'bg-slate-900/60 border-slate-800 text-slate-400'
                      : 'bg-slate-900/40 border-slate-800/60 text-slate-500'
                  }`}
                >
                  <span>
                    {item.orden}. {item.metodo}()
                  </span>
                  <span className="text-[10px] uppercase font-bold">
                    {item.estado === 'detectado'
                      ? 'CALLABLE • CONECTADO'
                      : item.estado === 'no_encontrado'
                      ? 'NO DISPONIBLE'
                      : 'OMITIDO'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Console Output & Active Motor State */}
        <div className="lg:col-span-7 bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-4 text-xs font-mono">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="text-cyan-300 font-bold uppercase flex items-center gap-1.5">
              <Terminal className="w-4 h-4 text-cyan-400" />
              <span>Registro de Ejecución &amp; Estado de `motor_central`</span>
            </span>
            {resultado.fechaConexion && (
              <span className="text-[10px] text-slate-400">{resultado.fechaConexion}</span>
            )}
          </div>

          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5">
            {resultado.logs.map((line, i) => (
              <div
                key={i}
                className={
                  resultado.conectado ? 'text-emerald-300' : 'text-rose-300'
                }
              >
                &gt; {line}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800 space-y-1.5">
              <div className="text-[10px] text-slate-400 uppercase flex items-center gap-1">
                <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                <span>Instancia Motor</span>
              </div>
              <div className="text-slate-200 font-bold">{resultado.perfilMotor}</div>
              <div className="text-[11px] text-slate-400">
                Módulos registrados:{' '}
                <strong className="text-emerald-300">
                  {resultado.modulosEnMotor.length > 0
                    ? resultado.modulosEnMotor.join(', ')
                    : '(ninguno)'}
                </strong>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800 space-y-1.5">
              <div className="text-[10px] text-slate-400 uppercase flex items-center gap-1">
                <Activity className="w-3.5 h-3.5 text-emerald-400" />
                <span>Payload `central_medica`</span>
              </div>
              <div className="text-slate-200 font-bold">CentralMedicaPhotonic40x40</div>
              <div className="text-[11px] text-slate-400">
                {totalesCentral.totalModulos} módulos médicos • {totalesCentral.totalAreas} áreas •{' '}
                {totalesCentral.totalRegistros} registros
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
