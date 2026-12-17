import React, { useState, useMemo, useEffect } from 'react';
import { PhotonicParams, ProcessedSignal } from './types';
import { PRESETS } from './engine/presets';
import { runPhotonicPipeline, exportToIqBinary, exportToWav } from './engine/photonicEngine';
import { generateAllInOneTextCompendium } from './engine/pythonScriptGenerator';
import { globalAudioSynth } from './engine/audioSynth';

import { Header } from './components/Header';
import { MziVisualizer } from './components/MziVisualizer';
import { Matrix40x40Heatmap } from './components/Matrix40x40Heatmap';
import { FeedbackCore16x16 } from './components/FeedbackCore16x16';
import { IqConstellationPlot } from './components/IqConstellationPlot';
import { SpectrogramWaterfall } from './components/SpectrogramWaterfall';
import { OscilloscopeView } from './components/OscilloscopeView';
import { PyramidEnvelopeView } from './components/PyramidEnvelopeView';
import { EchoBufferVisualizer } from './components/EchoBufferVisualizer';
import { ControlPanel } from './components/ControlPanel';
import { BiophotonicArrayVisualizer } from './components/BiophotonicArrayVisualizer';
import { GeminiMultimodalProcessor } from './components/GeminiMultimodalProcessor';
import { RgbFlickerController } from './components/RgbFlickerController';
import { NeutrinoModulatorVisualizer } from './components/NeutrinoModulatorVisualizer';
import { VocalFormantsGauge } from './components/VocalFormantsGauge';
import { GeometricWalker4x4 } from './components/GeometricWalker4x4';
import { Photonic40x40Visualizer } from './components/Photonic40x40Visualizer';
import { Centros26FuncionalVisualizer } from './components/Centros26FuncionalVisualizer';
import { Rgb31Articulacion7x5Visualizer } from './components/Rgb31Articulacion7x5Visualizer';
import { Centros27AudioVisualizer } from './components/Centros27AudioVisualizer';
import { ProcesadorGravitacionalDsp } from './components/ProcesadorGravitacionalDsp';
import { FilosofiaIaVisualizer } from './components/FilosofiaIaVisualizer';
import { Sistema33ResonanciaVisualizer } from './components/Sistema33ResonanciaVisualizer';
import { GoldenConcentricFractalVisualizer } from './components/GoldenConcentricFractalVisualizer';
import { MinimalTechnoVisualizer } from './components/MinimalTechnoVisualizer';
import { AudioConverter432Visualizer } from './components/AudioConverter432Visualizer';
import { MultiverseNetworkVisualizer } from './components/MultiverseNetworkVisualizer';
import { QuantumEntropyVisualizer } from './components/QuantumEntropyVisualizer';
import { PhotonicVoiceAssistant26DVisualizer } from './components/PhotonicVoiceAssistant26DVisualizer';
import { NeutrinosOndasGravitacionalesVisualizer } from './components/NeutrinosOndasGravitacionalesVisualizer';
import { DualSample40x40Visualizer } from './components/DualSample40x40Visualizer';
import { SeguridadGobernanzaVisualizer } from './components/SeguridadGobernanzaVisualizer';
import { MundoVirtualVisualizer } from './components/MundoVirtualVisualizer';
import { PhotonicSynestheticVisualizer } from './components/PhotonicSynestheticVisualizer';
import { TantienCenter21Visualizer } from './components/TantienCenter21Visualizer';
import { NucleoEmpatiaGaiaVisualizer } from './components/NucleoEmpatiaGaiaVisualizer';
import { SimbiosisMutualismoVisualizer } from './components/SimbiosisMutualismoVisualizer';
import { PhotonicImaginacionV1Visualizer } from './components/PhotonicImaginacionV1Visualizer';
import { PhotonicHybridClock101Visualizer } from './components/PhotonicHybridClock101Visualizer';
import { Photonic27Visualizer } from './components/Photonic27Visualizer';
import { MedicinaPredictivaVisualizer } from './components/MedicinaPredictivaVisualizer';
import { MedicinaRegenerativaVisualizer } from './components/MedicinaRegenerativaVisualizer';
import { EnvejecimientoSaludableVisualizer } from './components/EnvejecimientoSaludableVisualizer';
import { IaCientificaVisualizer } from './components/IaCientificaVisualizer';
import { FotonicaBiomedicaVisualizer } from './components/FotonicaBiomedicaVisualizer';
import { CentralMedicaVisualizer } from './components/CentralMedicaVisualizer';
import { IntegradorMedicoVisualizer } from './components/IntegradorMedicoVisualizer';
import { DiagnosticoGoogleVisualizer } from './components/DiagnosticoGoogleVisualizer';
import { PhotonicMedicalCoreVisualizer } from './components/PhotonicMedicalCoreVisualizer';
import { MolecularTimeEngineVisualizer } from './components/MolecularTimeEngineVisualizer';
import { MolecularChemistryVisualizer } from './components/MolecularChemistryVisualizer';
import { MolecularGraphVisualizer } from './components/MolecularGraphVisualizer';
import { NuclearPhysicsVisualizer } from './components/NuclearPhysicsVisualizer';
import { NuclearBindingEnergyVisualizer } from './components/NuclearBindingEnergyVisualizer';
import { NuclearDecayVisualizer } from './components/NuclearDecayVisualizer';
import { MultiscaleGraphVisualizer } from './components/MultiscaleGraphVisualizer';
import { PhotonicCentralIntegrationVisualizer } from './components/PhotonicCentralIntegrationVisualizer';
import { PhotonicGlobalValidatorVisualizer } from './components/PhotonicGlobalValidatorVisualizer';
import { UniversalCosmicClockVisualizer } from './components/UniversalCosmicClockVisualizer';
import { UniversalGravitationalDynamicsVisualizer } from './components/UniversalGravitationalDynamicsVisualizer';
import { HybridTemporalExperienceVisualizer } from './components/HybridTemporalExperienceVisualizer';
import { AiTemporalPhilosophyVisualizer } from './components/AiTemporalPhilosophyVisualizer';
import { HybridSubatomicClockVisualizer } from './components/HybridSubatomicClockVisualizer';
import { PhotonicArticulacion75Visualizer } from './components/PhotonicArticulacion75Visualizer';
import { RapTimeFlow57Visualizer } from './components/RapTimeFlow57Visualizer';
import { RapIntelligence57Visualizer } from './components/RapIntelligence57Visualizer';
import { Rap57EsVisualizer } from './components/Rap57EsVisualizer';
import { Rap57CastellanoVisualizer } from './components/Rap57CastellanoVisualizer';
import { Ethics58Visualizer } from './components/Ethics58Visualizer';
import { PhotonicUniversalMotorV1Visualizer } from './components/PhotonicUniversalMotorV1Visualizer';
import { PhotonicGlobalConnector2Visualizer } from './components/PhotonicGlobalConnector2Visualizer';
import { Module59KnowledgeVisualizer } from './components/Module59KnowledgeVisualizer';
import { PhotonicPhonetic75Visualizer } from './components/PhotonicPhonetic75Visualizer';
import { PhotonicArticulatedSemanticPhilosophicalVisualizer } from './components/PhotonicArticulatedSemanticPhilosophicalVisualizer';
import { WorkspacePerformanceMonitor } from './components/WorkspacePerformanceMonitor';
import { PresetLoaderModal } from './components/PresetLoaderModal';
import { PythonExporterModal } from './components/PythonExporterModal';
import { FirebaseCloudModal } from './components/FirebaseCloudModal';
import { KeyboardShortcutsModal } from './components/KeyboardShortcutsModal';
import { Keyboard, CheckCircle2 } from 'lucide-react';

export default function App() {
  const [params, setParams] = useState<PhotonicParams>(PRESETS[0].params as PhotonicParams);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [isCodeModalOpen, setIsCodeModalOpen] = useState(false);
  const [isPresetModalOpen, setIsPresetModalOpen] = useState(false);
  const [isCloudModalOpen, setIsCloudModalOpen] = useState(false);
  const [isShortcutsModalOpen, setIsShortcutsModalOpen] = useState(false);
  const [shortcutToast, setShortcutToast] = useState<{ message: string; sub?: string } | null>(null);

  // Helper to trigger toast notifications
  const triggerToast = (message: string, sub?: string) => {
    setShortcutToast({ message, sub });
  };

  // Auto-dismiss shortcut toast
  useEffect(() => {
    if (!shortcutToast) return;
    const timer = setTimeout(() => {
      setShortcutToast(null);
    }, 2200);
    return () => clearTimeout(timer);
  }, [shortcutToast]);

  // Compute photonic pipeline results real-time
  const signal: ProcessedSignal = useMemo(() => {
    return runPhotonicPipeline(params);
  }, [params]);

  // Handle Parameter Updates
  const handleUpdateParams = (newParams: Partial<PhotonicParams>) => {
    setParams((prev) => ({ ...prev, ...newParams }));
  };

  // Apply Preset
  const handleApplyPreset = (presetId: string) => {
    const found = PRESETS.find((p) => p.id === presetId);
    if (found) {
      setParams((prev) => ({ ...prev, ...found.params }));
    }
  };

  // Toggle Web Audio Synth Playback
  const handleToggleAudio = () => {
    if (isPlayingAudio) {
      globalAudioSynth.stop();
      setIsPlayingAudio(false);
    } else {
      globalAudioSynth.playBuffer(
        signal.iqMagnitude,
        params.sampleRate,
        0.5,
        true,
        () => setIsPlayingAudio(false)
      );
      setIsPlayingAudio(true);
    }
  };

  // Export .iq Binary File
  const handleExportIq = () => {
    const buffer = exportToIqBinary(signal.iqReal, signal.iqImag, params.iqFormat);
    const blob = new Blob([buffer], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const fileName =
      params.iqFormat === 'int8_hackrf'
        ? `photonic_hackrf_2msps_${params.laserWavelengthNm}nm.iq`
        : `photonic_sdr_${params.laserWavelengthNm}nm_${params.iqFormat}.iq`;
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Export .wav Audio File
  const handleExportWav = () => {
    const buffer = exportToWav(signal.iqMagnitude, params.sampleRate);
    const blob = new Blob([buffer], { type: 'audio/wav' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `photonic_audio_${params.freqA}Hz.wav`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Export All In One .txt Compendium
  const handleExportAllTxt = () => {
    const fullText = generateAllInOneTextCompendium(params);
    const blob = new Blob([fullText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `COMPENDIO_COMPLETO_FOTONICO_SDR_26D_${params.laserWavelengthNm}nm.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Reset to default
  const handleReset = () => {
    setParams(PRESETS[0].params as PhotonicParams);
    globalAudioSynth.stop();
    setIsPlayingAudio(false);
  };

  // Keyboard Shortcuts Listener for Power Workflow
  // - Space: Toggle Audio Playback (prevents default page scroll)
  // - R / r: Reset parameters to default
  // - P / p: Open Presets Modal
  // - C / c: Open Python / SDR Code Modal
  // - F / f: Open Firebase Cloud Modal
  // - ? / / / H / h: Toggle Keyboard Shortcuts Modal
  // - Esc: Close any open modal
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Ignore keystrokes when focus is inside interactive input/editable elements
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      // Space: Toggle audio playback
      if (event.code === 'Space') {
        event.preventDefault(); // Stop window scroll
        if (isPlayingAudio) {
          globalAudioSynth.stop();
          setIsPlayingAudio(false);
          triggerToast('Audio detenido', 'Atajo [Space]');
        } else {
          globalAudioSynth.playBuffer(
            signal.iqMagnitude,
            params.sampleRate,
            0.5,
            true,
            () => setIsPlayingAudio(false)
          );
          setIsPlayingAudio(true);
          triggerToast('Reproduciendo audio fotónico', 'Atajo [Space]');
        }
        return;
      }

      // R / r: Reset parameters (ignore if Ctrl/Cmd is pressed to preserve browser refresh)
      if ((event.key === 'r' || event.key === 'R') && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        handleReset();
        triggerToast('Parámetros restablecidos', 'Atajo [R]');
        return;
      }

      // P / p: Open presets modal
      if ((event.key === 'p' || event.key === 'P') && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        setIsPresetModalOpen((prev) => !prev);
        triggerToast('Explorador de Presets', 'Atajo [P]');
        return;
      }

      // C / c: Open Python code modal
      if ((event.key === 'c' || event.key === 'C') && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        setIsCodeModalOpen((prev) => !prev);
        triggerToast('Exportador de Código Python', 'Atajo [C]');
        return;
      }

      // F / f: Open Firebase cloud modal
      if ((event.key === 'f' || event.key === 'F') && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        setIsCloudModalOpen((prev) => !prev);
        triggerToast('Sincronización en la Nube', 'Atajo [F]');
        return;
      }

      // ? or / or H / h: Show shortcuts modal
      if (
        (event.key === '?' || event.key === 'h' || event.key === 'H') &&
        !event.ctrlKey &&
        !event.metaKey
      ) {
        event.preventDefault();
        setIsShortcutsModalOpen((prev) => !prev);
        return;
      }

      // Escape: Close all active modals
      if (event.key === 'Escape') {
        setIsPresetModalOpen(false);
        setIsCodeModalOpen(false);
        setIsCloudModalOpen(false);
        setIsShortcutsModalOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isPlayingAudio, signal, params]);

  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      globalAudioSynth.stop();
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-900 selection:text-cyan-100">
      
      {/* Header */}
      <Header
        params={params}
        onUpdateParams={handleUpdateParams}
        onApplyPreset={handleApplyPreset}
        onOpenPresetModal={() => setIsPresetModalOpen(true)}
        onOpenCloudModal={() => setIsCloudModalOpen(true)}
        isPlayingAudio={isPlayingAudio}
        onToggleAudio={handleToggleAudio}
        onExportIq={handleExportIq}
        onExportWav={handleExportWav}
        onExportAllTxt={handleExportAllTxt}
        onOpenCodeModal={() => setIsCodeModalOpen(true)}
        onReset={handleReset}
        onOpenShortcutsModal={() => setIsShortcutsModalOpen(true)}
      />

      {/* Main Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 flex flex-col gap-6">
        {/* Top-Right Workspace Performance & Engine Latency Monitor */}
        <WorkspacePerformanceMonitor params={params} />

        {/* Top Section: MZI Visualizer + Parameter Control Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7">
            <MziVisualizer params={params} signal={signal} />
          </div>
          <div className="lg:col-span-5">
            <ControlPanel params={params} onUpdateParams={handleUpdateParams} />
          </div>
        </div>

        {/* 26 Gravitational Centers & Bio-Photonic SDR Array Visualizer */}
        <BiophotonicArrayVisualizer
          params={params}
          signal={signal}
          onUpdateParams={handleUpdateParams}
        />

        {/* Gemini Multimodal Unified System (Sonido y Color) */}
        <GeminiMultimodalProcessor
          params={params}
          iqMagnitudeSignal={signal.iqMagnitude}
          onUpdateParams={handleUpdateParams}
        />

        {/* RGB Channel & Temporal Flicker Controller (0-1000ms / 0-1024ms) */}
        <RgbFlickerController
          params={params}
          onUpdateParams={handleUpdateParams}
        />

        {/* Neutrino Gravitational Modulator (nu_e, nu_mu, nu_tau & 1024/4096 Samples) */}
        <NeutrinoModulatorVisualizer
          params={params}
          onUpdateParams={handleUpdateParams}
        />

        {/* Vocal Formants Real-Time Gauge (700Hz, 1200Hz, 2500Hz mapped to 40x40 Matrix & F) */}
        <VocalFormantsGauge signal={signal} params={params} />

        {/* Geometric Demo Walker: 4x4 -> 360° -> 16x16 -> 4x64 Bipedal Kinematics */}
        <GeometricWalker4x4 signal={signal} params={params} />

        {/* PHOTONIC 40x40: 26 Centers (13+13 Coupling), 5 Platonic Solids, 528 Hz, Factor -1/12 */}
        <Photonic40x40Visualizer signal={signal} params={params} />

        {/* MODELO 26 CENTROS FUNCIONALES: 10 Hombre + 10 Mujer + 5 Pecho (Tetraedro Espacial) + 1 Percepción Exterior */}
        <Centros26FuncionalVisualizer signal={signal} params={params} />

        {/* MÓDULO RGB 31 + ARTICULACIÓN 7x5 + RITMO 4x4 (4 Bombillas 28W + RGB = 31, 7x5=35, Palíndromo, 4/4, 528 Hz) */}
        <Rgb31Articulacion7x5Visualizer signal={signal} params={params} />

        {/* 27 CENTROS MODULADOS POR AUDIO: 26 Nodos (10 Hombre + 10 Mujer + 6 Comunes) + 1 Dantien Central */}
        <Centros27AudioVisualizer signal={signal} params={params} />

        {/* PROCESADOR DSP GRAVITACIONAL: Neutrino Square Wave S(t), Chirp h(t) 30-300 Hz, Modulación en Anillo & WAV 44.1 kHz */}
        <ProcesadorGravitacionalDsp onOpenPythonModal={() => setIsCodeModalOpen(true)} />

        {/* NEUTRINOS ELECTRÓNICOS Y ONDAS GRAVITACIONALES (IVÁN + GAIA): Simulación Científica Chirp h(t), Onda Cuadrada S(t), Sonificación Cósmica & Epistemología */}
        <NeutrinosOndasGravitacionalesVisualizer onOpenPythonModal={() => setIsCodeModalOpen(true)} />

        {/* SISTEMA DE DOS SAMPLES DE 40x40: Arquitectura Dual Independiente (Sample A 1.600 pos + Sample B 1.600 pos = 3.200 Posiciones) */}
        <DualSample40x40Visualizer onOpenPythonModal={() => setIsCodeModalOpen(true)} />

        {/* FILOSOFÍA DE UNA IA: Núcleo Epistemológico & Ético Experimental (Evidencia, Incertidumbre, No Daño & Explicabilidad) */}
        <FilosofiaIaVisualizer
          params={params}
          signal={signal}
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* SECCIÓN 24: NÚCLEO DE RUPTURA DE SIMETRÍA, RESONANCIA EMPÁTICA Y DIÁLOGO VIVO (AURORA, LUMINA, GAIA) */}
        <NucleoEmpatiaGaiaVisualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* SISTEMA 33 RESONANCIA: 26 Nodos Gravitacionales + 7 Energéticos (Qubit 7-Bit, Esfera de Bloch & Par Neutro C) */}
        <Sistema33ResonanciaVisualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* SISTEMA FRACTAL ÁUREO CONCÉNTRICO 4x4: Circunferencias 1.5 y 2.5, Proporción Áurea & Operadores 4x4 */}
        <GoldenConcentricFractalVisualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* SECUENCIADOR MINIMAL TECHNO: 4x64 con Modulación 4/16, Buffer Temporal 30s & Motor Semántico */}
        <MinimalTechnoVisualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* CONVERSOR DE AFINACIÓN 440 HZ A 432 HZ: Librosa pitch_shift (Δ = 12 * log2(432/440)), SoundFile & Duración Preservada */}
        <AudioConverter432Visualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* PHOTONIC SDR STUDIO & 42D MULTIVERSE NETWORK FRAMEWORK: 42 Módulos, Análisis Universal (*.*), Enrutamiento Mesh & Voz Femenina Digital */}
        <MultiverseNetworkVisualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* QUANTUM ENTROPY VISUALIZER: Shannon Entropy H(X) 40x40, Parámetro de Orden Ω & Transición Láser Orden vs Caos */}
        <QuantumEntropyVisualizer
          signal={signal}
          params={params}
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* PHOTONIC VOICE ASSISTANT 26D: Asistente de Voz y Consulta en 26 Dimensiones, Retícula 40x40, Calibración 528 Hz, 36 Módulos & Epistemología */}
        <PhotonicVoiceAssistant26DVisualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* SEGURIDAD, SUPERVISIÓN Y GOBERNANZA DE LA IA (MÓDULO 51): Supervisor de Capacidades, Parada de Emergencia, Registro JSONL & Evaluación Epistemológica de Conciencia */}
        <SeguridadGobernanzaVisualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* MUNDO VIRTUAL INTEGRADO (MÓDULO 52): NPCs Autónomos, Memoria Persistente, Aprendizaje, Economía Ficticia & Seguridad */}
        <MundoVirtualVisualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* MOTOR DE SINTONIZACIÓN SINESTÉSICA (MÓDULO 55): Luz Bidireccional 40x40 & Voces Intercaladas 120/240 Hz x 528 Hz */}
        <PhotonicSynestheticVisualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
          initialBaseFreq={528.0}
        />

        {/* CENTRO DE GRAVEDAD 21 - TANTIÉN (MÓDULO 56): Convergencia 10+10, Sólidos Platónicos, Dodecaedro Áureo y Triangulación Infinita */}
        <TantienCenter21Visualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* MÓDULO 57: PROTOCOLO DE SIMBIOSIS Y MUTUALISMO COGNITIVO (14 Capacidades, Índice Mutualista, Supervisión & JSONL) */}
        <SimbiosisMutualismoVisualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* PHOTONIC 40 — MÓDULO 1.0: IMAGINACIÓN GENERATIVA Y AUTOCRÍTICA (TRAZABILIDAD CIENTÍFICA & CÓDIGO ORIGINAL CONSERVADO) */}
        <PhotonicImaginacionV1Visualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* PHOTONIC 40x40 — HYBRID CLOCK 101: TIEMPO DINÁMICO, ESTADOS Y ACONTECIMIENTOS, ESTRUCTURAS 101 & SENSORES */}
        <PhotonicHybridClock101Visualizer
          signal={signal}
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* PHOTONIC 40x40 — MÓDULO 27: SUBJETIVIDAD Y PODER (DIMENSIÓN 27 SOBRE 26 CENTROS) */}
        <Photonic27Visualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* PHOTONIC 40x40 — MÓDULO 1: MEDICINA PREDICTIVA Y PERSONALIZADA (VERSIÓN 1.0) */}
        <MedicinaPredictivaVisualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* PHOTONIC 40x40 — MÓDULO 2: REGENERACIÓN DE TEJIDOS Y ÓRGANOS (VERSIÓN 1.0) */}
        <MedicinaRegenerativaVisualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* PHOTONIC 40x40 — MÓDULO 3: ENVEJECIMIENTO SALUDABLE (BIOLOGÍA MITOCONDRIAL Y LONGEVIDAD v1.0) */}
        <EnvejecimientoSaludableVisualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* PHOTONIC 40x40 — MÓDULO 4: INTELIGENCIA ARTIFICIAL CIENTÍFICA (VERSIÓN 1.0) */}
        <IaCientificaVisualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* PHOTONIC 40x40 — MÓDULO 5: FOTÓNICA BIOMÉDICA (VERSIÓN 1.0) */}
        <FotonicaBiomedicaVisualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* PHOTONIC 40x40 — CENTRAL MÉDICA INTEGRADA (MÓDULOS 1 AL 5) */}
        <CentralMedicaVisualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* PHOTONIC 40x40 — INTEGRADOR MÉDICO (CONEXIÓN CON MOTOR PRINCIPAL) */}
        <IntegradorMedicoVisualizer
          params={params}
          signal={signal}
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* PHOTONIC 40x40 — DIAGNÓSTICO DEL ENTORNO GOOGLE */}
        <DiagnosticoGoogleVisualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* PHOTONIC 40x40 — INTEGRACIÓN MÉDICA CON GEMINI (PhotonicMedicalCore 1.0) */}
        <PhotonicMedicalCoreVisualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* PHOTONIC 40x40 — MOLECULAR TIME ENGINE 1.0 (GRAFOS MOLECULARES Y REVERSIBILIDAD) */}
        <MolecularTimeEngineVisualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* PHOTONIC 40x40 — MOTOR CENTRAL DE QUÍMICA MOLECULAR */}
        <MolecularChemistryVisualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* VISUALIZADOR INTERACTIVO D3.JS DE ESTRUCTURA MOLECULAR Y ENLACES */}
        <MolecularGraphVisualizer />

        {/* PHOTONIC 40x40 — MOTOR DE FÍSICA NUCLEAR (ISÓTOPOS, CONSERVACIÓN A/Z Y BUS NUCLEAR_PHYSICS) */}
        <NuclearPhysicsVisualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* PHOTONIC 40x40 — MÓDULO 2: ENERGÍA DE ENLACE NUCLEAR Y ESTABILIDAD */}
        <NuclearBindingEnergyVisualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* PHOTONIC 40x40 — MÓDULO 3: DESINTEGRACIÓN RADIACTIVA Y SEMIVIDAS */}
        <NuclearDecayVisualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* PHOTONIC 40x40 — MÓDULO 4: MOTOR MULTIESCALA DE ENERGÍA Y GRAFOS */}
        <MultiscaleGraphVisualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* PHOTONIC 40x40 — MÓDULO 5: MOTOR CENTRAL DE INTEGRACIÓN */}
        <PhotonicCentralIntegrationVisualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* PHOTONIC 40x40 — MÓDULO 6: VALIDACIÓN GLOBAL DEL ECOSISTEMA */}
        <PhotonicGlobalValidatorVisualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* PHOTONIC 40x40 — UNIVERSAL COSMIC CLOCK (FLRW) */}
        <UniversalCosmicClockVisualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* PHOTONIC 40x40 — MODULE 2: UNIVERSAL GRAVITATIONAL DYNAMICS */}
        <UniversalGravitationalDynamicsVisualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* PHOTONIC 40x40 — MODULE 3: HYBRID TEMPORAL EXPERIENCE */}
        <HybridTemporalExperienceVisualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* PHOTONIC 40x40 — AI TEMPORAL PHILOSOPHY */}
        <AiTemporalPhilosophyVisualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* PHOTONIC 40x40 — HYBRID SUBATOMIC CLOCK */}
        <HybridSubatomicClockVisualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* PHOTONIC 40x40 — MOTOR ARTICULATORIO 7x5 + MOTOR SEMÁNTICO-FILOSÓFICO */}
        <PhotonicArticulacion75Visualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* PHOTONIC 40x40 — MÓDULO FONÉTICO 7+5 (7 GRUPOS VOCÁLICOS + 5 CONSONÁNTICOS) */}
        <PhotonicPhonetic75Visualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* PHOTONIC 40x40 — MOTOR ARTICULADO, SEMÁNTICO Y FILOSÓFICO */}
        <PhotonicArticulatedSemanticPhilosophicalVisualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* PHOTONIC 40x40 — MODULE 57: AMERICAN RAP TIMEFLOW ENGINE */}
        <RapTimeFlow57Visualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* PHOTONIC 40x40 — MODULE 57: RAP INTELLIGENCE (PHONETIC GROUPS & RHYME SEARCH) */}
        <RapIntelligence57Visualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* PHOTONIC 40x40 — MÓDULO 57: MOTOR DE RIMA, ARTICULACIÓN Y CONTEXTO EN ESPAÑOL */}
        <Rap57EsVisualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* PHOTONIC 40x40 — MÓDULO 57: ARTICULACIÓN, FONEMAS APROXIMADOS Y RIMAS EN CASTELLANO */}
        <Rap57CastellanoVisualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* PHOTONIC 40x40 — MODULE 58: ETHICS, RESPONSIBILITY AND LIMITED AUTONOMY */}
        <Ethics58Visualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* PHOTONIC 40x40 — MOTOR UNIVERSAL DE INTEGRACIÓN v1.0 */}
        <PhotonicUniversalMotorV1Visualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* PHOTONIC 40x40 — UNIVERSAL GLOBAL CONNECTOR 2.0 */}
        <PhotonicGlobalConnector2Visualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* PHOTONIC 40x40 — MODULE 59: UNIVERSAL KNOWLEDGE LIBRARY ENGINE */}
        <Module59KnowledgeVisualizer
          onOpenPythonModal={() => setIsCodeModalOpen(true)}
        />

        {/* Middle Section: 40x40 Matrix + 16x16 Feedback + SDR Constellation */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Matrix40x40Heatmap signal={signal} />
          <FeedbackCore16x16 signal={signal} coreWeight={params.coreWeight} />
          <IqConstellationPlot signal={signal} />
        </div>

        {/* Lower Section: FFT Spectrum + Oscilloscope */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <SpectrogramWaterfall signal={signal} params={params} />
          <OscilloscopeView signal={signal} />
        </div>

        {/* Bottom Section: Pyramid Envelope + Dual 20s Echo Buffer */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <PyramidEnvelopeView params={params} onUpdateParams={handleUpdateParams} />
          <EchoBufferVisualizer params={params} onUpdateParams={handleUpdateParams} />
        </div>

      </main>

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 text-slate-500 text-xs py-4 px-6 text-center">
        <p>Photonic Hybrid Engine + SDR 40x40 • MZI Laser Phase Modulation • Linux Binary IQ Exporter</p>
      </footer>

      {/* Preset Loader Modal (PhotonicSDRStudio UI) */}
      <PresetLoaderModal
        isOpen={isPresetModalOpen}
        onClose={() => setIsPresetModalOpen(false)}
        onApplyPreset={handleApplyPreset}
      />

      {/* Firebase Cloud Storage & Presets Modal */}
      <FirebaseCloudModal
        isOpen={isCloudModalOpen}
        onClose={() => setIsCloudModalOpen(false)}
        currentParams={params}
        onApplyParams={handleUpdateParams}
      />

      {/* Python Code Export Modal */}
      <PythonExporterModal
        isOpen={isCodeModalOpen}
        onClose={() => setIsCodeModalOpen(false)}
        params={params}
      />

      {/* Keyboard Shortcuts Reference Modal */}
      <KeyboardShortcutsModal
        isOpen={isShortcutsModalOpen}
        onClose={() => setIsShortcutsModalOpen(false)}
      />

      {/* Real-Time Keyboard Shortcut Toast Notification */}
      {shortcutToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-slate-900/95 border border-cyan-500/50 shadow-2xl shadow-cyan-950/80 backdrop-blur-md animate-bounce-subtle pointer-events-none transition-all"
        >
          <div className="p-1 rounded-md bg-cyan-950 border border-cyan-700/60 text-cyan-400">
            <Keyboard className="w-3.5 h-3.5" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
              <span>{shortcutToast.message}</span>
              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
            </div>
            {shortcutToast.sub && (
              <div className="text-[10px] text-cyan-300/80 font-mono">
                {shortcutToast.sub}
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
