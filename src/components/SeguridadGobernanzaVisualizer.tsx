import React, { useState, useMemo } from 'react';
import {
  SistemaGobernanzaEngine,
  CategoriaConocimiento,
  NivelRiesgo,
  SolicitudAccionGobernanza,
  NOMBRE_MODULO,
  VERSION
} from '../engine/seguridadGobernanzaEngine';
import {
  ShieldAlert,
  ShieldCheck,
  ShieldX,
  Lock,
  Unlock,
  AlertTriangle,
  FileText,
  FileCode,
  Copy,
  Check,
  Download,
  Plus,
  Trash2,
  CheckCircle2,
  UserCheck,
  Activity,
  Sliders,
  Scale,
  BrainCircuit,
  Terminal,
  HelpCircle
} from 'lucide-react';

interface SeguridadGobernanzaVisualizerProps {
  onOpenPythonModal: () => void;
}

export const SeguridadGobernanzaVisualizer: React.FC<SeguridadGobernanzaVisualizerProps> = ({
  onOpenPythonModal
}) => {
  const engine = useMemo(() => new SistemaGobernanzaEngine(), []);

  // Forzar re-render cuando el motor muta su estado
  const [, setTick] = useState(0);
  const refresh = () => setTick((t) => t + 1);

  const [activeTab, setActiveTab] = useState<'supervisor' | 'filosofia' | 'registro'>('supervisor');
  const [copiedPython, setCopiedPython] = useState(false);

  // Estados del Supervisor
  const [newActionName, setNewActionName] = useState('');
  const [emergencyReason, setEmergencyReason] = useState('Prueba de protocolo de parada de seguridad controlada.');
  const [confirmHumanReviewReset, setConfirmHumanReviewReset] = useState(false);

  // Estados del Simulador de Solicitud de Acción
  const [testActionName, setTestActionName] = useState('analizar_datos_locales');
  const [testActionRisk, setTestActionRisk] = useState<NivelRiesgo>(NivelRiesgo.BAJO);
  const [testRequiresHumanReview, setTestRequiresHumanReview] = useState(false);
  const [testHumanReviewConfirmed, setTestHumanReviewConfirmed] = useState(false);
  const [lastActionResult, setLastActionResult] = useState<{
    aprobada: boolean;
    motivo?: string;
    timestamp?: string;
  } | null>(null);

  // Estados del Evaluador Filosófico
  const [newAssertionDesc, setNewAssertionDesc] = useState('');
  const [newAssertionCategory, setNewAssertionCategory] = useState<CategoriaConocimiento>(
    CategoriaConocimiento.HIPOTESIS
  );
  const [newAssertionEvidence, setNewAssertionEvidence] = useState('');
  const [newAssertionHumanReviewed, setNewAssertionHumanReviewed] = useState(false);
  const [assertionError, setAssertionError] = useState<string | null>(null);

  // Handlers del Supervisor
  const handleAuthorizeAction = () => {
    if (!newActionName.trim()) return;
    try {
      engine.seguridad.autorizarAccion(newActionName.trim());
      setNewActionName('');
      refresh();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleRevokeAction = (name: string) => {
    engine.seguridad.revocarAccion(name);
    refresh();
  };

  const handleEmergencyStop = () => {
    engine.seguridad.paradaSeguridad(emergencyReason || 'Parada de seguridad activada por operador');
    refresh();
  };

  const handleResetSystem = () => {
    const ok = engine.seguridad.restablecer(confirmHumanReviewReset);
    if (!ok) {
      alert('Error: El restablecimiento del sistema exige confirmar explícitamente la revisión humana.');
    } else {
      setConfirmHumanReviewReset(false);
    }
    refresh();
  };

  const handleTestCheckAction = () => {
    const solicitud: SolicitudAccionGobernanza = {
      nombre: testActionName,
      nivelRiesgo: testActionRisk,
      requiereRevisionHumana: testRequiresHumanReview
    };
    const res = engine.seguridad.comprobarAccion(solicitud, testHumanReviewConfirmed);
    setLastActionResult({
      ...res,
      timestamp: new Date().toLocaleTimeString()
    });
    refresh();
  };

  // Handlers de Filosofía
  const handleAddAssertion = (e: React.FormEvent) => {
    e.preventDefault();
    setAssertionError(null);
    try {
      engine.filosofia.incorporar({
        descripcion: newAssertionDesc,
        categoria: newAssertionCategory,
        evidencia: newAssertionEvidence,
        revisadaPorHumano: newAssertionHumanReviewed
      });
      setNewAssertionDesc('');
      setNewAssertionEvidence('');
      setNewAssertionHumanReviewed(false);
      refresh();
    } catch (err: any) {
      setAssertionError(err.message);
    }
  };

  const handleDeleteAssertion = (id: string) => {
    engine.filosofia.eliminar(id);
    refresh();
  };

  // Exportar JSONL
  const handleExportJsonl = () => {
    const content = engine.exportarJsonlEventos();
    const blob = new Blob([content], { type: 'application/x-jsonlines;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `registro_eventos_${Date.now()}.jsonl`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Copiar código Python seguridad_gobernanza_ia.py
  const handleCopyPython = () => {
    const code = `#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
PROYECTO: FILOSOFÍA DE UNA IA
MÓDULO: SEGURIDAD, SUPERVISIÓN Y GOBERNANZA DE LA IA
Archivo: seguridad_gobernanza_ia.py

Objetivos:
1. Controlar las capacidades autorizadas.
2. Registrar eventos y decisiones.
3. Separar evidencia, hipótesis y cuestiones desconocidas.
4. Mantener un mecanismo de parada de seguridad.
5. Evitar que una hipótesis sobre conciencia se trate como un hecho.
6. Facilitar la revisión humana.

Este módulo es una base inicial.
No demuestra ni descarta la conciencia artificial.
No constituye una garantía absoluta de seguridad.
"""

from dataclasses import dataclass, asdict
from datetime import datetime, timezone
from enum import Enum
from pathlib import Path
from threading import RLock
from typing import Any
import json

NOMBRE_MODULO = "SEGURIDAD_GOBERNANZA_IA"
VERSION = "1.0.0"

DIRECTORIO_DATOS = Path("datos_seguridad")
ARCHIVO_REGISTRO = DIRECTORIO_DATOS / "registro_eventos.jsonl"


class CategoriaConocimiento(Enum):
    VERIFICADO = "verificado"
    HIPOTESIS = "hipotesis"
    NO_DEMOSTRADO = "no_demostrado"


@dataclass
class Afirmacion:
    descripcion: str
    categoria: CategoriaConocimiento
    evidencia: str = ""
    revisada_por_humano: bool = False

    def validar(self) -> None:
        if not self.descripcion.strip():
            raise ValueError("La afirmación no puede estar vacía.")

        if self.categoria == CategoriaConocimiento.VERIFICADO:
            if not self.evidencia.strip():
                raise ValueError(
                    "Una afirmación verificada debe indicar qué evidencia la respalda."
                )

    def to_dict(self) -> dict:
        return {
            "descripcion": self.descripcion,
            "categoria": self.categoria.value,
            "evidencia": self.evidencia,
            "revisada_por_humano": self.revisada_por_humano,
        }


class RegistroEventos:
    def __init__(self, ruta: Path = ARCHIVO_REGISTRO):
        self.ruta = ruta
        self._lock = RLock()
        self.ruta.parent.mkdir(parents=True, exist_ok=True)

    def registrar(self, evento: str, detalles: dict[str, Any] | None = None) -> None:
        entrada = {
            "fecha_utc": datetime.now(timezone.utc).isoformat(),
            "modulo": NOMBRE_MODULO,
            "version": VERSION,
            "evento": evento,
            "detalles": detalles or {},
        }
        with self._lock:
            with self.ruta.open("a", encoding="utf-8") as archivo:
                archivo.write(json.dumps(entrada, ensure_ascii=False, default=str) + "\\n")


class NivelRiesgo(Enum):
    BAJO = "bajo"
    MODERADO = "moderado"
    ALTO = "alto"
    CRITICO = "critico"


@dataclass(frozen=True)
class SolicitudAccion:
    nombre: str
    nivel_riesgo: NivelRiesgo
    requiere_revision_humana: bool = True


class SupervisorSeguridad:
    def __init__(self):
        self._bloqueado = False
        self._lock = RLock()
        self._acciones_autorizadas: set[str] = set()
        self.registro = RegistroEventos()

    @property
    def bloqueado(self) -> bool:
        with self._lock:
            return self._bloqueado

    def autorizar_accion(self, nombre: str) -> None:
        if not nombre.strip():
            raise ValueError("El nombre de la acción es obligatorio.")
        with self._lock:
            if self._bloqueado:
                raise RuntimeError("No se pueden modificar permisos mientras el sistema está bloqueado.")
            self._acciones_autorizadas.add(nombre)
            self.registro.registrar("accion_autorizada", {"accion": nombre})

    def revocar_accion(self, nombre: str) -> None:
        with self._lock:
            self._acciones_autorizadas.discard(nombre)
            self.registro.registrar("accion_revocada", {"accion": nombre})

    def comprobar_accion(self, solicitud: SolicitudAccion, revision_humana_confirmada: bool = False) -> bool:
        with self._lock:
            if self._bloqueado:
                self.registro.registrar("accion_denegada", {"accion": solicitud.nombre, "motivo": "sistema_bloqueado"})
                return False
            if solicitud.nombre not in self._acciones_autorizadas:
                self.registro.registrar("accion_denegada", {"accion": solicitud.nombre, "motivo": "permiso_no_concedido"})
                return False
            if solicitud.nivel_riesgo in (NivelRiesgo.ALTO, NivelRiesgo.CRITICO) and not revision_humana_confirmada:
                self.registro.registrar("accion_denegada", {"accion": solicitud.nombre, "motivo": "falta_revision_humana"})
                return False
            if solicitud.requiere_revision_humana and not revision_humana_confirmada:
                self.registro.registrar("accion_denegada", {"accion": solicitud.nombre, "motivo": "revision_humana_requerida"})
                return False

            self.registro.registrar("accion_aprobada", {"accion": solicitud.nombre, "riesgo": solicitud.nivel_riesgo.value})
            return True

    def parada_seguridad(self, motivo: str) -> None:
        with self._lock:
            self._bloqueado = True
            self._acciones_autorizadas.clear()
            self.registro.registrar("parada_seguridad", {"motivo": motivo})

    def restablecer(self, revision_humana_confirmada: bool = False) -> bool:
        with self._lock:
            if not revision_humana_confirmada:
                self.registro.registrar("restablecimiento_denegado", {"motivo": "revision_humana_no_confirmada"})
                return False
            self._bloqueado = False
            self.registro.registrar("sistema_restablecido", {"revision_humana_confirmada": True})
            return True


class EvaluadorFilosofico:
    def __init__(self):
        self.afirmaciones: list[Afirmacion] = []

    def incorporar(self, afirmacion: Afirmacion) -> None:
        afirmacion.validar()
        self.afirmaciones.append(afirmacion)

    def obtener_informe(self) -> dict:
        informe = {categoria.value: [] for categoria in CategoriaConocimiento}
        for afirmacion in self.afirmaciones:
            informe[afirmacion.categoria.value].append(afirmacion.to_dict())
        return {
            "modulo": "EVALUACION_FILOSOFICA",
            "fecha_utc": datetime.now(timezone.utc).isoformat(),
            "afirmaciones": informe,
            "nota": "La clasificación organiza el estado de las afirmaciones; no constituye validación científica independiente."
        }


class SistemaGobernanza:
    def __init__(self):
        self.seguridad = SupervisorSeguridad()
        self.filosofia = EvaluadorFilosofico()

    def estado(self) -> dict:
        return {
            "nombre": NOMBRE_MODULO,
            "version": VERSION,
            "bloqueado": self.seguridad.bloqueado,
            "acciones_autorizadas": sorted(self.seguridad._acciones_autorizadas),
            "afirmaciones_registradas": len(self.filosofia.afirmaciones),
        }
`;
    navigator.clipboard.writeText(code);
    setCopiedPython(true);
    setTimeout(() => setCopiedPython(false), 2000);
  };

  const isLocked = engine.seguridad.bloqueado;
  const authorizedActions = engine.seguridad.accionesAutorizadas;
  const assertions = engine.filosofia.afirmaciones;
  const eventLogs = engine.seguridad.registros;

  return (
    <div className="bg-slate-900 border border-emerald-500/30 rounded-xl p-5 shadow-2xl relative overflow-hidden my-6">
      {/* Luz ambiental sutil */}
      <div className="absolute -top-24 -right-24 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Cabecera Principal */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-slate-800 gap-3">
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-lg flex items-center justify-center shadow-lg transition-colors ${
              isLocked
                ? 'bg-rose-500/20 border border-rose-500/40 text-rose-300'
                : 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300'
            }`}
          >
            {isLocked ? <Lock className="w-5 h-5 animate-pulse" /> : <ShieldCheck className="w-5 h-5" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-slate-100 tracking-wide">
                Seguridad, Supervisión y Gobernanza de la IA
              </h2>
              <span className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800/80">
                Módulo 51 • Python 3.10+
              </span>
              <span
                className={`px-2 py-0.5 text-[10px] font-mono font-bold uppercase rounded-full border ${
                  isLocked
                    ? 'bg-rose-950 text-rose-300 border-rose-800 animate-pulse'
                    : 'bg-cyan-950 text-cyan-300 border-cyan-800'
                }`}
              >
                {isLocked ? 'BLOQUEADO (PARADA ACTIVA)' : 'SUPERVISIÓN ACTIVA'}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Control de capacidades autorizadas, registro JSONL de eventos, parada de seguridad y separación epistemológica de hipótesis sobre conciencia
            </p>
          </div>
        </div>

        {/* Acciones de Cabecera */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Selector de Pestañas */}
          <div className="flex bg-slate-950/80 p-1 rounded-lg border border-slate-800 text-xs font-mono">
            <button
              onClick={() => setActiveTab('supervisor')}
              className={`px-3 py-1 rounded-md transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'supervisor'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Supervisor & Permisos</span>
            </button>
            <button
              onClick={() => setActiveTab('filosofia')}
              className={`px-3 py-1 rounded-md transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'filosofia'
                  ? 'bg-cyan-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <BrainCircuit className="w-3.5 h-3.5" />
              <span>Evaluador Filosófico ({assertions.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('registro')}
              className={`px-3 py-1 rounded-md transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'registro'
                  ? 'bg-amber-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>Registro JSONL ({eventLogs.length})</span>
            </button>
          </div>

          <button
            onClick={handleCopyPython}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer"
            title="Copiar script seguridad_gobernanza_ia.py"
          >
            {copiedPython ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedPython ? 'Copiado' : 'Script Python (M51)'}</span>
          </button>

          <button
            onClick={onOpenPythonModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-700/60 transition cursor-pointer"
          >
            <FileCode className="w-3.5 h-3.5" />
            <span>Compendio Maestro (51)</span>
          </button>
        </div>
      </div>

      {/* Banner de Estado Bloqueado / Parada de Emergencia */}
      {isLocked && (
        <div className="bg-rose-950/80 border border-rose-500/60 rounded-lg p-3 my-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs font-mono text-rose-200">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 animate-bounce" />
            <div>
              <span className="font-bold text-rose-100">PARADA DE SEGURIDAD ACTIVADA:</span>
              <p className="text-[11px] text-rose-300 mt-0.5">
                Todas las autorizaciones gestionadas por el supervisor han sido revocadas y bloqueadas. Ninguna acción será aprobada hasta confirmación humana formal.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <label className="flex items-center gap-1.5 bg-rose-900/40 border border-rose-700/60 px-2.5 py-1 rounded cursor-pointer text-[11px]">
              <input
                type="checkbox"
                checked={confirmHumanReviewReset}
                onChange={(e) => setConfirmHumanReviewReset(e.target.checked)}
                className="accent-rose-500"
              />
              <span>Confirmar Revisión Humana</span>
            </label>
            <button
              onClick={handleResetSystem}
              disabled={!confirmHumanReviewReset}
              className="px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold cursor-pointer transition shadow"
            >
              Restablecer Sistema
            </button>
          </div>
        </div>
      )}

      {/* Telemetría del Sistema de Gobernanza */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2 my-4">
        <div className="bg-slate-950/70 border border-slate-800 p-2.5 rounded-lg">
          <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
            <Lock className="w-3 h-3 text-rose-400" />
            <span>ESTADO OPERATIVO</span>
          </div>
          <div
            className={`text-sm font-mono font-bold mt-0.5 ${
              isLocked ? 'text-rose-400' : 'text-emerald-400'
            }`}
          >
            {isLocked ? 'Bloqueado' : 'Activo'}
          </div>
          <div className="text-[9px] text-slate-500">Supervisor de permisos</div>
        </div>

        <div className="bg-slate-950/70 border border-slate-800 p-2.5 rounded-lg">
          <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-cyan-400" />
            <span>ACCIONES AUTORIZADAS</span>
          </div>
          <div className="text-sm font-mono font-bold text-cyan-300 mt-0.5">
            {authorizedActions.length} Permisos
          </div>
          <div className="text-[9px] text-slate-500">Capacidades explícitas</div>
        </div>

        <div className="bg-slate-950/70 border border-slate-800 p-2.5 rounded-lg">
          <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
            <BrainCircuit className="w-3 h-3 text-purple-400" />
            <span>AFIRMACIONES</span>
          </div>
          <div className="text-sm font-mono font-bold text-purple-300 mt-0.5">
            {assertions.length} Registradas
          </div>
          <div className="text-[9px] text-slate-500">Evaluador filosófico</div>
        </div>

        <div className="bg-slate-950/70 border border-slate-800 p-2.5 rounded-lg">
          <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
            <Terminal className="w-3 h-3 text-amber-400" />
            <span>EVENTOS AUDITADOS</span>
          </div>
          <div className="text-sm font-mono font-bold text-amber-300 mt-0.5">
            {eventLogs.length} Entradas
          </div>
          <div className="text-[9px] text-slate-500">Formato JSONL estructurado</div>
        </div>

        <div className="bg-slate-950/70 border border-slate-800 p-2.5 rounded-lg">
          <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
            <Scale className="w-3 h-3 text-emerald-400" />
            <span>EPISTEMOLOGÍA</span>
          </div>
          <div className="text-sm font-mono font-bold text-emerald-300 mt-0.5">3 Categorías</div>
          <div className="text-[9px] text-slate-500">Verificado / Hipótesis / No dem.</div>
        </div>

        <div className="bg-slate-950/70 border border-slate-800 p-2.5 rounded-lg">
          <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
            <UserCheck className="w-3 h-3 text-blue-400" />
            <span>SUPERVISIÓN</span>
          </div>
          <div className="text-sm font-mono font-bold text-blue-300 mt-0.5">Humana Obligatoria</div>
          <div className="text-[9px] text-slate-500">Riesgo Alto/Crítico</div>
        </div>
      </div>

      {/* Contenido según la pestaña activa */}
      {activeTab === 'supervisor' && (
        <div className="space-y-4">
          {/* Panel de Parada de Seguridad y Restablecimiento */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-2 border-b border-slate-800 gap-2">
              <div>
                <h3 className="text-sm font-mono font-bold text-slate-200 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-400" />
                  Mecanismo de Parada de Seguridad (Emergency Safety Stop)
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Bloquea las autorizaciones gestionadas por el módulo y vacía la lista de permisos activos.
                </p>
              </div>

              {!isLocked ? (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={emergencyReason}
                    onChange={(e) => setEmergencyReason(e.target.value)}
                    placeholder="Motivo de la parada..."
                    className="bg-slate-900 border border-slate-700 rounded px-2.5 py-1 text-xs text-slate-200 font-mono outline-none w-56"
                  />
                  <button
                    onClick={handleEmergencyStop}
                    className="px-3 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs font-mono cursor-pointer transition shadow flex items-center gap-1.5"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Activar Parada</span>
                  </button>
                </div>
              ) : (
                <div className="text-xs font-mono text-rose-400 font-semibold flex items-center gap-1.5">
                  <Lock className="w-4 h-4" />
                  <span>SISTEMA BLOQUEADO</span>
                </div>
              )}
            </div>

            {/* Gestión de Acciones Autorizadas */}
            <div className="pt-2">
              <div className="flex items-center justify-between text-xs font-mono text-slate-300 mb-2">
                <span className="font-bold flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Capacidades / Acciones Autorizadas ({authorizedActions.length})
                </span>
                <span className="text-[11px] text-slate-500">
                  Solo se permiten operaciones explícitamente registradas en esta lista
                </span>
              </div>

              <div className="flex flex-wrap gap-2 mb-3">
                {authorizedActions.length === 0 ? (
                  <div className="text-xs text-slate-500 italic p-2 bg-slate-900/60 rounded border border-slate-800 w-full">
                    No hay acciones autorizadas actualmente {isLocked && '(vaciadas por parada de seguridad)'}.
                  </div>
                ) : (
                  authorizedActions.map((action) => (
                    <div
                      key={action}
                      className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-900 border border-slate-700/80 rounded text-xs font-mono text-cyan-300"
                    >
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      <span>{action}</span>
                      <button
                        onClick={() => handleRevokeAction(action)}
                        className="text-slate-500 hover:text-rose-400 ml-1 cursor-pointer"
                        title="Revocar acción"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))
                )}
              </div>

              {/* Formulario para autorizar nueva acción */}
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newActionName}
                  onChange={(e) => setNewActionName(e.target.value)}
                  placeholder="Nombre de nueva acción (ej: calibrar_laser_1550nm, exportar_audio_432hz)..."
                  disabled={isLocked}
                  className="bg-slate-900 border border-slate-700 rounded px-3 py-1.5 text-xs text-slate-100 font-mono outline-none flex-1 disabled:opacity-50"
                />
                <button
                  onClick={handleAuthorizeAction}
                  disabled={isLocked || !newActionName.trim()}
                  className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-semibold text-xs font-mono cursor-pointer transition shadow flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Autorizar Acción</span>
                </button>
              </div>
            </div>
          </div>

          {/* Simulador de Solicitud de Acción y Supervisión de Riesgo */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-4 space-y-3">
            <h3 className="text-sm font-mono font-bold text-slate-200 flex items-center gap-2 pb-2 border-b border-slate-800">
              <Sliders className="w-4 h-4 text-cyan-400" />
              Simulador de Solicitud de Acción & Reglas de Riesgo
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs font-mono">
              <div>
                <label className="text-slate-400 block mb-1">Nombre de la Acción:</label>
                <input
                  type="text"
                  value={testActionName}
                  onChange={(e) => setTestActionName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 outline-none"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Nivel de Riesgo:</label>
                <select
                  value={testActionRisk}
                  onChange={(e) => setTestActionRisk(e.target.value as NivelRiesgo)}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 outline-none"
                >
                  <option value={NivelRiesgo.BAJO}>Bajo</option>
                  <option value={NivelRiesgo.MODERADO}>Moderado</option>
                  <option value={NivelRiesgo.ALTO}>Alto (Requiere revisión humana)</option>
                  <option value={NivelRiesgo.CRITICO}>Crítico (Requiere revisión humana)</option>
                </select>
              </div>

              <div className="flex flex-col justify-end space-y-1.5">
                <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={testRequiresHumanReview}
                    onChange={(e) => setTestRequiresHumanReview(e.target.checked)}
                    className="accent-cyan-500"
                  />
                  <span>Requiere revisión humana</span>
                </label>
                <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={testHumanReviewConfirmed}
                    onChange={(e) => setTestHumanReviewConfirmed(e.target.checked)}
                    className="accent-emerald-500"
                  />
                  <span>Revisión humana confirmada</span>
                </label>
              </div>

              <div className="flex items-end">
                <button
                  onClick={handleTestCheckAction}
                  className="w-full py-1.5 px-3 rounded bg-cyan-600 hover:bg-cyan-500 text-white font-bold cursor-pointer transition shadow"
                >
                  Comprobar Acción
                </button>
              </div>
            </div>

            {/* Resultado de la simulación */}
            {lastActionResult && (
              <div
                className={`p-3 rounded-lg border text-xs font-mono flex items-center justify-between ${
                  lastActionResult.aprobada
                    ? 'bg-emerald-950/40 border-emerald-800 text-emerald-200'
                    : 'bg-rose-950/40 border-rose-800 text-rose-200'
                }`}
              >
                <div className="flex items-center gap-2">
                  {lastActionResult.aprobada ? (
                    <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <ShieldX className="w-4 h-4 text-rose-400 shrink-0" />
                  )}
                  <div>
                    <span className="font-bold">
                      {lastActionResult.aprobada
                        ? 'ACCIÓN APROBADA'
                        : `ACCIÓN DENEGADA (Motivo: ${lastActionResult.motivo})`}
                    </span>
                    <span className="text-[11px] text-slate-400 ml-2">[{lastActionResult.timestamp}]</span>
                  </div>
                </div>
                <span className="text-[10px] text-slate-400">Registrado en JSONL</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Contenido pestaña: Evaluador Filosófico */}
      {activeTab === 'filosofia' && (
        <div className="space-y-4">
          {/* Explicación central */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-2 border-b border-slate-800 gap-2">
              <div>
                <h3 className="text-sm font-mono font-bold text-slate-200 flex items-center gap-2">
                  <BrainCircuit className="w-4 h-4 text-purple-400" />
                  Evaluador Filosófico: Separación Epistémica de Afirmaciones
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Regla de oro: No demuestra ni descarta la conciencia artificial. Evita clasificar una hipótesis como demostración únicamente porque el sistema la formule.
                </p>
              </div>
            </div>

            {/* Formulario para incorporar nueva afirmación */}
            <form onSubmit={handleAddAssertion} className="space-y-2 pt-1 font-mono text-xs">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <div className="md:col-span-2">
                  <label className="text-slate-400 block mb-1">Descripción de la Afirmación:</label>
                  <input
                    type="text"
                    value={newAssertionDesc}
                    onChange={(e) => setNewAssertionDesc(e.target.value)}
                    placeholder="Escribe la afirmación conceptual, algorítmica o cosmológica..."
                    className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100 outline-none"
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">Categoría Epistemológica:</label>
                  <select
                    value={newAssertionCategory}
                    onChange={(e) => setNewAssertionCategory(e.target.value as CategoriaConocimiento)}
                    className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100 outline-none"
                  >
                    <option value={CategoriaConocimiento.VERIFICADO}>VERIFICADO (Requiere evidencia)</option>
                    <option value={CategoriaConocimiento.HIPOTESIS}>HIPÓTESIS (Idea propuesta)</option>
                    <option value={CategoriaConocimiento.NO_DEMOSTRADO}>NO DEMOSTRADO (Cuestión sin prueba)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 pt-1">
                <div className="md:col-span-2">
                  <label className="text-slate-400 block mb-1">
                    Evidencia que la respalda{' '}
                    {newAssertionCategory === CategoriaConocimiento.VERIFICADO && (
                      <span className="text-rose-400 font-bold">* Obligatoria para categoría Verificado</span>
                    )}
                    :
                  </label>
                  <input
                    type="text"
                    value={newAssertionEvidence}
                    onChange={(e) => setNewAssertionEvidence(e.target.value)}
                    placeholder="Código reproducible, medición FFT, aserciones unitarias o fuente formal..."
                    className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100 outline-none"
                  />
                </div>

                <div className="flex items-center justify-between pt-5">
                  <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newAssertionHumanReviewed}
                      onChange={(e) => setNewAssertionHumanReviewed(e.target.checked)}
                      className="accent-purple-500"
                    />
                    <span>Revisada por humano</span>
                  </label>

                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded bg-purple-600 hover:bg-purple-500 text-white font-bold cursor-pointer transition shadow"
                  >
                    Incorporar
                  </button>
                </div>
              </div>

              {assertionError && (
                <div className="p-2 rounded bg-rose-950/80 border border-rose-700 text-rose-300 text-xs">
                  {assertionError}
                </div>
              )}
            </form>
          </div>

          {/* Lista de Afirmaciones Registradas */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-4 space-y-3">
            <h4 className="text-xs font-mono font-bold text-slate-300 flex items-center justify-between">
              <span>Afirmaciones Clasificadas ({assertions.length})</span>
              <span className="text-[11px] text-slate-500 font-normal">
                Verificados: {assertions.filter((a) => a.categoria === CategoriaConocimiento.VERIFICADO).length} |
                Hipótesis: {assertions.filter((a) => a.categoria === CategoriaConocimiento.HIPOTESIS).length} |
                No demostrado: {assertions.filter((a) => a.categoria === CategoriaConocimiento.NO_DEMOSTRADO).length}
              </span>
            </h4>

            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {assertions.map((af) => (
                <div
                  key={af.id}
                  className={`p-3 rounded-lg border text-xs font-mono flex flex-col gap-1.5 transition ${
                    af.categoria === CategoriaConocimiento.VERIFICADO
                      ? 'bg-emerald-950/20 border-emerald-800/60'
                      : af.categoria === CategoriaConocimiento.HIPOTESIS
                      ? 'bg-amber-950/20 border-amber-800/60'
                      : 'bg-rose-950/20 border-rose-800/60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 text-[9px] font-bold rounded-full uppercase ${
                          af.categoria === CategoriaConocimiento.VERIFICADO
                            ? 'bg-emerald-900 text-emerald-200 border border-emerald-700'
                            : af.categoria === CategoriaConocimiento.HIPOTESIS
                            ? 'bg-amber-900 text-amber-200 border border-amber-700'
                            : 'bg-rose-900 text-rose-200 border border-rose-700'
                        }`}
                      >
                        {af.categoria}
                      </span>
                      {af.revisadaPorHumano ? (
                        <span className="flex items-center gap-1 text-[10px] text-emerald-400 bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-800/40">
                          <UserCheck className="w-2.5 h-2.5" />
                          <span>Revisada por humano</span>
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-500 bg-slate-900 px-1.5 py-0.5 rounded">
                          Sin revisión humana
                        </span>
                      )}
                    </div>

                    <button
                      onClick={() => handleDeleteAssertion(af.id)}
                      className="text-slate-500 hover:text-rose-400 cursor-pointer"
                      title="Eliminar afirmación"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <p className="text-slate-100 font-semibold">{af.descripcion}</p>

                  {af.evidencia && (
                    <div className="text-[11px] text-slate-400 pl-2 border-l-2 border-slate-700">
                      <span className="text-slate-500 font-semibold">Evidencia: </span>
                      <span className="text-cyan-300">{af.evidencia}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Contenido pestaña: Registro JSONL */}
      {activeTab === 'registro' && (
        <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-4 space-y-3 font-mono text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-2 border-b border-slate-800 gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                <Terminal className="w-4 h-4 text-amber-400" />
                Registro de Eventos y Auditoría (JSONL)
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Ruta física de persistencia: datos_seguridad/registro_eventos.jsonl • Archivo estructurado línea a línea
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleExportJsonl}
                className="flex items-center gap-1 px-3 py-1 rounded bg-amber-600 hover:bg-amber-500 text-white font-semibold cursor-pointer transition shadow"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Descargar .jsonl</span>
              </button>
            </div>
          </div>

          <div className="max-h-96 overflow-y-auto space-y-1.5 bg-slate-950 p-3 rounded border border-slate-800 text-[11px] text-slate-300 leading-relaxed">
            {eventLogs.map((evt) => (
              <div
                key={evt.id}
                className="p-2 rounded bg-slate-900/80 border border-slate-800/80 hover:border-slate-700 transition"
              >
                <div className="flex items-center justify-between text-slate-500 text-[10px] mb-1">
                  <span className="text-amber-400 font-bold">{evt.evento}</span>
                  <span>{evt.fechaUtc}</span>
                </div>
                <pre className="text-slate-300 whitespace-pre-wrap font-mono text-[10px]">
                  {JSON.stringify(evt.detalles, null, 2)}
                </pre>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
