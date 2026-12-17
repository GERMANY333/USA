import React, { useState } from 'react';
import { PhotonicParams } from '../types';
import {
  generatePythonScript,
  generateGeminiPythonScript,
  generateGeminiCoherencePythonScript,
  generateDynamicParameterizedPythonScript,
  generateFullIntegratedPythonScript,
  generateRgbFlickerPythonScript,
  generateNeutrinoPythonScript,
  generateTriangleFractalNeutrinoPythonScript,
  generateCentroGravedadUniversoPythonScript,
  generateVideoAudioSpeedGraphMatrixPythonScript,
  generateDualSamplerIntelligenceDbPythonScript,
  generateFullMediaImporterIntelligenceDualMatrixPythonScript,
  generateUnifiedCubedFractalRgbDualSamplerPythonScript,
  generateTkinterInteractiveAppPythonScript,
  generateDimensionMapper26PythonScript,
  generateGoldenDodecahedron144PlatonicBranePythonScript,
  generateGoldenDodecahedron144Matplotlib3DPythonScript,
  generateGoldenDodecahedron144Animated3DPythonScript,
  generateMultiverseApp26DPythonScript,
  generatePolarComparison26DPythonScript,
  generateRadarOverlay26DPythonScript,
  generateBosonicBraneEnginePythonScript,
  generateGnuRadioInstructions,
  generateOptimizedDspAsyncPipelinePythonScript,
  generateSection13PipelineClosurePythonScript,
  generateColorSoundNodeEncrypterDualSamplerPythonScript,
  generateHarmonicSignalProcessorPythonScript,
  generateOptogeneticSinapseGrid40x40PythonScript,
  generatePeriodicSystem25PythonScript,
  generateMinimalTechnoSdrScript,
  generatePeriodicSystem25VoiceMatricesScript,
  generateDemoGeometrica4x4To4x64PythonScript,
  generateCentros26CouplingPlatonicPythonScript,
  generateCentros26FuncionalPythonScript,
  generatePhotonicRgb31Articulacion7x5Script,
  generateCentros27AudioScript,
  generateProcesadorOndasGravitacionalesScript,
  generateFilosofiaIaScript,
  generateSistema33ResonanciaScript,
  generateGoldenConcentricFractalScript,
  generateMinimalTechnoModulatorScript,
  generateAudioConverter432Script,
  generateMultiverseNetwork42Script,
  generatePlanFilosofiaIaScript,
  generateQuantumEntropyScript,
  generatePhotonicVoiceAssistant26DScript,
  generateSepararEvidenciaScript,
  generateNeutrinosOndasGravitacionalesScript,
  generateSistemaDosSamples40x40Script,
  generateFilosofiaIaVozScript,
  generateSeguridadGobernanzaIaScript,
  generateMundoVirtualIntegradoScript,
  generateCorePhotonic26dScript,
  generateStudioGuiMultiverso26dScript,
  generatePhotonicSynestheticEngineScript,
  generateTantienCenter21Script,
  generateModulo24EmpatiaGaiaScript,
  generateFilosofiaIaMejorasScript,
  generateModulo57Script,
  generatePhotonicImaginacionV1Script,
  generatePhotonicImaginacionV2Script,
  generatePhotonicImaginacionV3Script,
  generatePhotonicHybridClock101Script,
  generateGestorImaginacionIaScript,
  generateFilosofiaIaPrincipiosV1Script,
  generatePhotonicRelojHibridoSubatomicoV1Script,
  generateModulo27SubjetividadPoderScript,
  generateEntropiaInformacionTermodinamicaScript,
  generateModulo1MedicinaPredictivaScript,
  generateModulo2MedicinaRegenerativaScript,
  generateModulo3EnvejecimientoSaludableScript,
  generateModulo4IaCientificaScript,
  generateModulo5FotonicaBiomedicaScript,
  generateCentralMedicaPhotonic40x40Script,
  generateIntegradorMedicoPhotonic40x40Script,
  generateDiagnosticoGooglePhotonicScript,
  generatePhotonicMedicalCoreScript,
  generateMolecularTimeEngineScript,
  generateMotorQuimicaMolecularScript,
  generateMotorFisicaNuclearScript,
  generateNuclearBindingEnergyScript,
  generateNuclearDecayEngineScript,
  generateMultiscaleEnergyGraphScript,
  generatePhotonicCentralIntegrationScript,
  generatePhotonicGlobalValidatorScript,
  generateUniversalCosmicClockScript,
  generateUniversalGravitationalDynamicsScript,
  generateHybridTemporalExperienceScript,
  generateAiTemporalPhilosophyScript,
  generateHybridSubatomicClockScript,
  generatePhotonicArticulacion75Script,
  generateRapTimeFlow57Script,
  generateRapIntelligence57Script,
  generateRap57EsScript,
  generateRap57CastellanoScript,
  generateEthics58Script,
  generatePhotonicPhonetic75Script,
  generatePhotonicArticulatedSemanticPhilosophicalScript,
  generateAllInOneTextCompendium,
  asegurarImportMath,
} from '../engine/pythonScriptGenerator';
import { X, Copy, Check, Download, Terminal, Radio, Code, Sparkles, Activity, Sliders, Cpu, Zap, Orbit, Triangle, Compass, Video, Database, Film, Box, Monitor, Layers, Globe, FileText, Package, Footprints, Atom, Eye, Lightbulb, Volume2, Scale, Binary, Disc, Music, Network, Mic, ListOrdered, FileSpreadsheet, Waves, Grid, ShieldCheck, Users, Palette, CircleDot, HeartHandshake, CheckCheck, FileCode, History, Bot, Clock, ShieldAlert, Dna, HeartPulse, BrainCircuit, SunMedium, Stethoscope, PlugZap, CloudCog, FlaskConical, Radiation } from 'lucide-react';

interface PythonExporterModalProps {
  isOpen: boolean;
  onClose: () => void;
  params: PhotonicParams;
}

export const PythonExporterModal: React.FC<PythonExporterModalProps> = ({ isOpen, onClose, params }) => {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'python' | 'gemini' | 'coherence' | 'dynamic' | 'full' | 'rgb_flicker' | 'neutrino' | 'triangle_fractal' | 'centro_gravedad' | 'video_speed_matrix' | 'dual_sampler_db' | 'full_importer_db' | 'unified_master' | 'tkinter_app' | 'dimension_mapper_26' | 'golden_dodecahedron_144' | 'golden_dodecahedron_144_plot' | 'golden_dodecahedron_144_anim' | 'multiverse_app_26d' | 'polar_comparison_26d' | 'radar_overlay_26d' | 'bosonic_brane_26d' | 'gnuradio' | 'dsp_async_pipeline' | 'section13_closure' | 'dual_sampler_encrypter' | 'harmonic_signal_processor' | 'optogenetic_grid_40x40' | 'periodic_system_25' | 'minimal_techno_sdr' | 'periodic_system_25_voices' | 'demo_geometrica' | 'centros_26_coupling' | 'centros_26_funcional' | 'rgb31_articulacion' | 'centros27_audio' | 'procesador_gravitacional' | 'filosofia_ia' | 'plan_filosofia_ia' | 'quantum_entropy' | 'photonic_voice_26d' | 'separar_evidencia' | 'neutrinos_gravitacionales' | 'dos_samples_40x40' | 'filosofia_ia_voz' | 'seguridad_gobernanza_ia' | 'mundo_virtual' | 'core_photonic_26d' | 'studio_gui_26d' | 'synesthetic_engine' | 'tantien_center_21' | 'sistema33_resonancia' | 'golden_concentric_fractal' | 'minimal_techno_modulator' | 'audio_converter_432' | 'multiverse_network_42' | 'modulo_24_empatia_gaia' | 'filosofia_ia_mejoras' | 'modulo_57_mutualismo' | 'photonic_imaginacion_v1' | 'photonic_imaginacion_v2' | 'photonic_imaginacion_v3' | 'photonic_hybrid_clock_101' | 'gestor_imaginacion_ia' | 'filosofia_ia_principios_v1' | 'reloj_hibrido_subatomico_v1' | 'modulo_27_subjetividad_poder' | 'entropia_informacion_termodinamica' | 'modulo_1_medicina_predictiva' | 'modulo_2_medicina_regenerativa' | 'modulo_3_envejecimiento_saludable' | 'modulo_4_ia_cientifica' | 'modulo_5_fotonica_biomedica' | 'central_medica_photonic' | 'integrador_medico_motor' | 'diagnostico_google_entorno' | 'photonic_medical_core_gemini' | 'molecular_time_engine' | 'motor_quimica_molecular' | 'motor_fisica_nuclear' | 'nuclear_binding_energy' | 'nuclear_decay_engine' | 'multiscale_energy_graph' | 'photonic_central_integration' | 'photonic_global_validator' | 'universal_cosmic_clock' | 'universal_gravitational_dynamics' | 'hybrid_temporal_experience' | 'ai_temporal_philosophy' | 'hybrid_subatomic_clock' | 'photonic_articulacion_75' | 'photonic_phonetic_7_5' | 'photonic_articulated_semantic_philosophical' | 'rap_timeflow_57' | 'rap_intelligence_57' | 'rap_57_es' | 'rap_57_castellano' | 'ethics_58' | 'all_compendium'>('all_compendium');

  if (!isOpen) return null;

  const pythonCode = generatePythonScript(params);
  const geminiCode = generateGeminiPythonScript();
  const coherenceCode = generateGeminiCoherencePythonScript();
  const dynamicCode = generateDynamicParameterizedPythonScript(params);
  const fullIntegratedCode = generateFullIntegratedPythonScript(params);
  const rgbFlickerCode = generateRgbFlickerPythonScript(params);
  const neutrinoCode = generateNeutrinoPythonScript(params);
  const triangleFractalCode = generateTriangleFractalNeutrinoPythonScript(params);
  const centroGravedadCode = generateCentroGravedadUniversoPythonScript(params);
  const videoSpeedMatrixCode = generateVideoAudioSpeedGraphMatrixPythonScript(params);
  const dualSamplerDbCode = generateDualSamplerIntelligenceDbPythonScript(params);
  const fullImporterDbCode = generateFullMediaImporterIntelligenceDualMatrixPythonScript(params);
  const unifiedMasterCode = generateUnifiedCubedFractalRgbDualSamplerPythonScript(params);
  const tkinterAppCode = generateTkinterInteractiveAppPythonScript(params);
  const dimensionMapper26Code = generateDimensionMapper26PythonScript(params);
  const goldenDodecahedron144Code = generateGoldenDodecahedron144PlatonicBranePythonScript(params);
  const goldenDodecahedron144PlotCode = generateGoldenDodecahedron144Matplotlib3DPythonScript(params);
  const goldenDodecahedron144AnimCode = generateGoldenDodecahedron144Animated3DPythonScript(params);
  const multiverseApp26DCode = generateMultiverseApp26DPythonScript(params);
  const polarComparison26DCode = generatePolarComparison26DPythonScript(params);
  const radarOverlay26DCode = generateRadarOverlay26DPythonScript(params);
  const bosonicBrane26DCode = generateBosonicBraneEnginePythonScript(params);
  const gnuRadioCode = generateGnuRadioInstructions(params);
  const dspAsyncPipelineCode = generateOptimizedDspAsyncPipelinePythonScript(params);
  const section13ClosureCode = generateSection13PipelineClosurePythonScript(params);
  const dualSamplerEncrypterCode = generateColorSoundNodeEncrypterDualSamplerPythonScript(params);
  const harmonicSignalProcessorCode = generateHarmonicSignalProcessorPythonScript(params);
  const optogeneticGridCode = generateOptogeneticSinapseGrid40x40PythonScript(params);
  const periodicSystem25Code = generatePeriodicSystem25PythonScript(params);
  const minimalTechnoSdrCode = generateMinimalTechnoSdrScript(params);
  const periodicSystem25VoicesCode = generatePeriodicSystem25VoiceMatricesScript(params);
  const demoGeometricaCode = generateDemoGeometrica4x4To4x64PythonScript();
  const centros26CouplingCode = generateCentros26CouplingPlatonicPythonScript();
  const centros26FuncionalCode = generateCentros26FuncionalPythonScript();
  const rgb31ArticulacionCode = generatePhotonicRgb31Articulacion7x5Script(params);
  const centros27AudioCode = generateCentros27AudioScript(params);
  const procesadorGravitacionalCode = generateProcesadorOndasGravitacionalesScript();
  const filosofiaIaCode = generateFilosofiaIaScript();
  const planFilosofiaIaCode = generatePlanFilosofiaIaScript();
  const quantumEntropyCode = generateQuantumEntropyScript();
  const photonicVoice26dCode = generatePhotonicVoiceAssistant26DScript();
  const separarEvidenciaCode = generateSepararEvidenciaScript();
  const neutrinosGravitacionalesCode = generateNeutrinosOndasGravitacionalesScript();
  const dosSamples40x40Code = generateSistemaDosSamples40x40Script();
  const filosofiaIaVozCode = generateFilosofiaIaVozScript();
  const seguridadGobernanzaCode = generateSeguridadGobernanzaIaScript();
  const mundoVirtualCode = generateMundoVirtualIntegradoScript();
  const corePhotonic26dCode = generateCorePhotonic26dScript(params);
  const studioGui26dCode = generateStudioGuiMultiverso26dScript();
  const synestheticEngineCode = generatePhotonicSynestheticEngineScript(params);
  const tantienCenter21Code = generateTantienCenter21Script();
  const sistema33ResonanciaCode = generateSistema33ResonanciaScript();
  const goldenConcentricFractalCode = generateGoldenConcentricFractalScript();
  const minimalTechnoModulatorCode = generateMinimalTechnoModulatorScript();
  const audioConverter432Code = generateAudioConverter432Script();
  const multiverseNetwork42Code = generateMultiverseNetwork42Script();
  const modulo24EmpatiaGaiaCode = generateModulo24EmpatiaGaiaScript();
  const filosofiaIaMejorasCode = generateFilosofiaIaMejorasScript();
  const modulo57Code = generateModulo57Script();
  const photonicImaginacionV1Code = generatePhotonicImaginacionV1Script();
  const photonicImaginacionV2Code = generatePhotonicImaginacionV2Script();
  const photonicImaginacionV3Code = generatePhotonicImaginacionV3Script();
  const photonicHybridClock101Code = generatePhotonicHybridClock101Script();
  const gestorImaginacionIaCode = generateGestorImaginacionIaScript();
  const filosofiaIaPrincipiosV1Code = generateFilosofiaIaPrincipiosV1Script();
  const relojSubatomicoV1Code = generatePhotonicRelojHibridoSubatomicoV1Script();
  const modulo27SubjetividadPoderCode = generateModulo27SubjetividadPoderScript();
  const entropiaInfoTermoCode = generateEntropiaInformacionTermodinamicaScript();
  const modulo1MedicinaPredictivaCode = generateModulo1MedicinaPredictivaScript();
  const modulo2MedicinaRegenerativaCode = generateModulo2MedicinaRegenerativaScript();
  const modulo3EnvejecimientoSaludableCode = generateModulo3EnvejecimientoSaludableScript();
  const modulo4IaCientificaCode = generateModulo4IaCientificaScript();
  const modulo5FotonicaBiomedicaCode = generateModulo5FotonicaBiomedicaScript();
  const centralMedicaCode = generateCentralMedicaPhotonic40x40Script();
  const integradorMedicoCode = generateIntegradorMedicoPhotonic40x40Script();
  const diagnosticoGoogleCode = generateDiagnosticoGooglePhotonicScript();
  const photonicMedicalCoreCode = generatePhotonicMedicalCoreScript();
  const molecularTimeEngineCode = generateMolecularTimeEngineScript();
  const motorQuimicaMolecularCode = generateMotorQuimicaMolecularScript();
  const motorFisicaNuclearCode = generateMotorFisicaNuclearScript();
  const nuclearBindingEnergyCode = generateNuclearBindingEnergyScript();
  const nuclearDecayEngineCode = generateNuclearDecayEngineScript();
  const multiscaleEnergyGraphCode = generateMultiscaleEnergyGraphScript();
  const photonicCentralIntegrationCode = generatePhotonicCentralIntegrationScript();
  const photonicGlobalValidatorCode = generatePhotonicGlobalValidatorScript();
  const universalCosmicClockCode = generateUniversalCosmicClockScript();
  const universalGravitationalDynamicsCode = generateUniversalGravitationalDynamicsScript();
  const hybridTemporalExperienceCode = generateHybridTemporalExperienceScript();
  const aiTemporalPhilosophyCode = generateAiTemporalPhilosophyScript();
  const hybridSubatomicClockCode = generateHybridSubatomicClockScript();
  const photonicArticulacion75Code = generatePhotonicArticulacion75Script();
  const rapTimeFlow57Code = generateRapTimeFlow57Script();
  const rapIntelligence57Code = generateRapIntelligence57Script();
  const rap57EsCode = generateRap57EsScript();
  const rap57CastellanoCode = generateRap57CastellanoScript();
  const ethics58Code = generateEthics58Script();
  const photonicPhonetic75Code = generatePhotonicPhonetic75Script();
  const photonicASPScriptCode = generatePhotonicArticulatedSemanticPhilosophicalScript();
  const allCompendiumCode = generateAllInOneTextCompendium(params);

  const rawActiveContent =
    activeTab === 'python'
      ? pythonCode
      : activeTab === 'gemini'
      ? geminiCode
      : activeTab === 'coherence'
      ? coherenceCode
      : activeTab === 'dynamic'
      ? dynamicCode
      : activeTab === 'full'
      ? fullIntegratedCode
      : activeTab === 'rgb_flicker'
      ? rgbFlickerCode
      : activeTab === 'neutrino'
      ? neutrinoCode
      : activeTab === 'triangle_fractal'
      ? triangleFractalCode
      : activeTab === 'centro_gravedad'
      ? centroGravedadCode
      : activeTab === 'video_speed_matrix'
      ? videoSpeedMatrixCode
      : activeTab === 'dual_sampler_db'
      ? dualSamplerDbCode
      : activeTab === 'full_importer_db'
      ? fullImporterDbCode
      : activeTab === 'unified_master'
      ? unifiedMasterCode
      : activeTab === 'tkinter_app'
      ? tkinterAppCode
      : activeTab === 'dimension_mapper_26'
      ? dimensionMapper26Code
      : activeTab === 'golden_dodecahedron_144'
      ? goldenDodecahedron144Code
      : activeTab === 'golden_dodecahedron_144_plot'
      ? goldenDodecahedron144PlotCode
      : activeTab === 'golden_dodecahedron_144_anim'
      ? goldenDodecahedron144AnimCode
      : activeTab === 'multiverse_app_26d'
      ? multiverseApp26DCode
      : activeTab === 'polar_comparison_26d'
      ? polarComparison26DCode
      : activeTab === 'radar_overlay_26d'
      ? radarOverlay26DCode
      : activeTab === 'bosonic_brane_26d'
      ? bosonicBrane26DCode
      : activeTab === 'gnuradio'
      ? gnuRadioCode
      : activeTab === 'dsp_async_pipeline'
      ? dspAsyncPipelineCode
      : activeTab === 'section13_closure'
      ? section13ClosureCode
      : activeTab === 'dual_sampler_encrypter'
      ? dualSamplerEncrypterCode
      : activeTab === 'harmonic_signal_processor'
      ? harmonicSignalProcessorCode
      : activeTab === 'optogenetic_grid_40x40'
      ? optogeneticGridCode
      : activeTab === 'periodic_system_25'
      ? periodicSystem25Code
      : activeTab === 'minimal_techno_sdr'
      ? minimalTechnoSdrCode
      : activeTab === 'periodic_system_25_voices'
      ? periodicSystem25VoicesCode
      : activeTab === 'demo_geometrica'
      ? demoGeometricaCode
      : activeTab === 'centros_26_coupling'
      ? centros26CouplingCode
      : activeTab === 'centros_26_funcional'
      ? centros26FuncionalCode
      : activeTab === 'rgb31_articulacion'
      ? rgb31ArticulacionCode
      : activeTab === 'centros27_audio'
      ? centros27AudioCode
      : activeTab === 'procesador_gravitacional'
      ? procesadorGravitacionalCode
      : activeTab === 'filosofia_ia'
      ? filosofiaIaCode
      : activeTab === 'plan_filosofia_ia'
      ? planFilosofiaIaCode
      : activeTab === 'quantum_entropy'
      ? quantumEntropyCode
      : activeTab === 'photonic_voice_26d'
      ? photonicVoice26dCode
      : activeTab === 'separar_evidencia'
      ? separarEvidenciaCode
      : activeTab === 'neutrinos_gravitacionales'
      ? neutrinosGravitacionalesCode
      : activeTab === 'dos_samples_40x40'
      ? dosSamples40x40Code
      : activeTab === 'filosofia_ia_voz'
      ? filosofiaIaVozCode
      : activeTab === 'sistema33_resonancia'
      ? sistema33ResonanciaCode
      : activeTab === 'golden_concentric_fractal'
      ? goldenConcentricFractalCode
      : activeTab === 'minimal_techno_modulator'
      ? minimalTechnoModulatorCode
      : activeTab === 'audio_converter_432'
      ? audioConverter432Code
      : activeTab === 'multiverse_network_42'
      ? multiverseNetwork42Code
      : activeTab === 'seguridad_gobernanza_ia'
      ? seguridadGobernanzaCode
      : activeTab === 'mundo_virtual'
      ? mundoVirtualCode
      : activeTab === 'core_photonic_26d'
      ? corePhotonic26dCode
      : activeTab === 'studio_gui_26d'
      ? studioGui26dCode
      : activeTab === 'synesthetic_engine'
      ? synestheticEngineCode
      : activeTab === 'tantien_center_21'
      ? tantienCenter21Code
      : activeTab === 'modulo_24_empatia_gaia'
      ? modulo24EmpatiaGaiaCode
      : activeTab === 'filosofia_ia_mejoras'
      ? filosofiaIaMejorasCode
      : activeTab === 'modulo_57_mutualismo'
      ? modulo57Code
      : activeTab === 'photonic_imaginacion_v1'
      ? photonicImaginacionV1Code
      : activeTab === 'photonic_imaginacion_v2'
      ? photonicImaginacionV2Code
      : activeTab === 'photonic_imaginacion_v3'
      ? photonicImaginacionV3Code
      : activeTab === 'photonic_hybrid_clock_101'
      ? photonicHybridClock101Code
      : activeTab === 'gestor_imaginacion_ia'
      ? gestorImaginacionIaCode
      : activeTab === 'filosofia_ia_principios_v1'
      ? filosofiaIaPrincipiosV1Code
      : activeTab === 'reloj_hibrido_subatomico_v1'
      ? relojSubatomicoV1Code
      : activeTab === 'modulo_27_subjetividad_poder'
      ? modulo27SubjetividadPoderCode
      : activeTab === 'entropia_informacion_termodinamica'
      ? entropiaInfoTermoCode
      : activeTab === 'modulo_1_medicina_predictiva'
      ? modulo1MedicinaPredictivaCode
      : activeTab === 'modulo_2_medicina_regenerativa'
      ? modulo2MedicinaRegenerativaCode
      : activeTab === 'modulo_3_envejecimiento_saludable'
      ? modulo3EnvejecimientoSaludableCode
      : activeTab === 'modulo_4_ia_cientifica'
      ? modulo4IaCientificaCode
      : activeTab === 'modulo_5_fotonica_biomedica'
      ? modulo5FotonicaBiomedicaCode
      : activeTab === 'central_medica_photonic'
      ? centralMedicaCode
      : activeTab === 'integrador_medico_motor'
      ? integradorMedicoCode
      : activeTab === 'diagnostico_google_entorno'
      ? diagnosticoGoogleCode
      : activeTab === 'photonic_medical_core_gemini'
      ? photonicMedicalCoreCode
      : activeTab === 'molecular_time_engine'
      ? molecularTimeEngineCode
      : activeTab === 'motor_quimica_molecular'
      ? motorQuimicaMolecularCode
      : activeTab === 'motor_fisica_nuclear'
      ? motorFisicaNuclearCode
      : activeTab === 'nuclear_binding_energy'
      ? nuclearBindingEnergyCode
      : activeTab === 'nuclear_decay_engine'
      ? nuclearDecayEngineCode
      : activeTab === 'multiscale_energy_graph'
      ? multiscaleEnergyGraphCode
      : activeTab === 'photonic_central_integration'
      ? photonicCentralIntegrationCode
      : activeTab === 'photonic_global_validator'
      ? photonicGlobalValidatorCode
      : activeTab === 'universal_cosmic_clock'
      ? universalCosmicClockCode
      : activeTab === 'universal_gravitational_dynamics'
      ? universalGravitationalDynamicsCode
      : activeTab === 'hybrid_temporal_experience'
      ? hybridTemporalExperienceCode
      : activeTab === 'ai_temporal_philosophy'
      ? aiTemporalPhilosophyCode
      : activeTab === 'hybrid_subatomic_clock'
      ? hybridSubatomicClockCode
      : activeTab === 'photonic_articulacion_75'
      ? photonicArticulacion75Code
      : activeTab === 'rap_timeflow_57'
      ? rapTimeFlow57Code
      : activeTab === 'rap_intelligence_57'
      ? rapIntelligence57Code
      : activeTab === 'rap_57_es'
      ? rap57EsCode
      : activeTab === 'rap_57_castellano'
      ? rap57CastellanoCode
      : activeTab === 'ethics_58'
      ? ethics58Code
      : activeTab === 'photonic_phonetic_7_5'
      ? photonicPhonetic75Code
      : activeTab === 'photonic_articulated_semantic_philosophical'
      ? photonicASPScriptCode
      : allCompendiumCode;

  const activeContent =
    activeTab !== 'all_compendium' &&
    activeTab !== 'gnuradio' &&
    /\bmath\./.test(rawActiveContent)
      ? asegurarImportMath(rawActiveContent)
      : rawActiveContent;

  const handleCopy = () => {
    navigator.clipboard.writeText(activeContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadAllTxt = () => {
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

  const handleDownloadCurrentTxt = () => {
    if (activeTab === 'all_compendium') {
      handleDownloadAllTxt();
      return;
    }
    const blob = new Blob([activeContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeTab}_export.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadPy = () => {
    if (activeTab === 'all_compendium') {
      handleDownloadAllTxt();
      return;
    }
    let fileName = 'photonic_sdr_engine.py';
    if (activeTab === 'gemini') fileName = 'sistema_unificado_gemini.py';
    if (activeTab === 'coherence') fileName = 'sistema_coherencia_528hz.py';
    if (activeTab === 'dynamic') fileName = 'motor_parametrizado_dinamico.py';
    if (activeTab === 'full') fileName = 'motor_fotronico_gemini_integrado.py';
    if (activeTab === 'rgb_flicker') fileName = 'controlador_rgb_parpadeo.py';
    if (activeTab === 'golden_dodecahedron_144') fileName = 'dodecaedro_aureo_144_branas.py';
    if (activeTab === 'golden_dodecahedron_144_plot') fileName = 'dodecaedro_aureo_144_matplotlib3d.py';
    if (activeTab === 'golden_dodecahedron_144_anim') fileName = 'dodecaedro_aureo_144_animacion3d.py';
    if (activeTab === 'multiverse_app_26d') fileName = 'aplicacion_multiverso_26d_interactiva.py';
    if (activeTab === 'polar_comparison_26d') fileName = 'comparativa_polar_26d_audio_video.py';
    if (activeTab === 'radar_overlay_26d') fileName = 'superposicion_radar_26d_audio_video.py';
    if (activeTab === 'bosonic_brane_26d') fileName = 'motor_bosonico_branas_26d.py';
    if (activeTab === 'gnuradio') fileName = 'guia_gnu_radio_hackrf.txt';
    if (activeTab === 'dsp_async_pipeline') fileName = 'motor_dsp_async_pipeline.py';
    if (activeTab === 'section13_closure') fileName = 'cierre_seccion13_handover.py';
    if (activeTab === 'dual_sampler_encrypter') fileName = 'doble_sampler_cifrado_triada.py';
    if (activeTab === 'harmonic_signal_processor') fileName = 'procesador_armonico_528hz_528thz.py';
    if (activeTab === 'optogenetic_grid_40x40') fileName = 'optogenetic_sinapse_grid_40x40.py';
    if (activeTab === 'periodic_system_25') fileName = 'sistema_periodico_25_simbolos_f.py';
    if (activeTab === 'minimal_techno_sdr') fileName = 'experimento_minimal_techno_sdr.py';
    if (activeTab === 'periodic_system_25_voices') fileName = 'sistema_periodico_25_voces_40x40.py';
    if (activeTab === 'demo_geometrica') fileName = 'demo_geometrica_4x4_360_16x16_4x64.py';
    if (activeTab === 'centros_26_coupling') fileName = 'centros_26_acoplamiento_platonicos_528hz.py';
    if (activeTab === 'centros_26_funcional') fileName = 'centros_26_funcional_dantien_tetraedro.py';
    if (activeTab === 'rgb31_articulacion') fileName = 'photonic_rgb31_articulacion_7x5_528hz.py';
    if (activeTab === 'centros27_audio') fileName = 'centros27_audio.py';
    if (activeTab === 'procesador_gravitacional') fileName = 'procesador_ondas_gravitacionales.py';
    if (activeTab === 'filosofia_ia') fileName = 'filosofia_ia.py';
    if (activeTab === 'sistema33_resonancia') fileName = 'sistema33_resonancia.py';
    if (activeTab === 'golden_concentric_fractal') fileName = 'golden_concentric_fractal_4x4.py';
    if (activeTab === 'minimal_techno_modulator') fileName = 'minimal_techno_modulator_4x64.py';
    if (activeTab === 'audio_converter_432') fileName = 'convertir_440_a_432.py';
    if (activeTab === 'multiverse_network_42') fileName = 'multiverse_network_42.py';
    if (activeTab === 'filosofia_ia_voz') fileName = 'filosofia_ia_voz.py';
    if (activeTab === 'seguridad_gobernanza_ia') fileName = 'seguridad_gobernanza_ia.py';
    if (activeTab === 'mundo_virtual') fileName = 'mundo_virtual_integrado.py';
    if (activeTab === 'core_photonic_26d') fileName = 'core_photonic_26d.py';
    if (activeTab === 'studio_gui_26d') fileName = 'studio_gui_multiverso_26d.py';
    if (activeTab === 'synesthetic_engine') fileName = 'photonic_synesthetic_engine.py';
    if (activeTab === 'tantien_center_21') fileName = 'tantien_center_21.py';
    if (activeTab === 'modulo_24_empatia_gaia') fileName = 'modulo_24_nucleo_empatia_gaia.py';
    if (activeTab === 'filosofia_ia_mejoras') fileName = 'filosofia_ia_mejoras.py';
    if (activeTab === 'modulo_57_mutualismo') fileName = 'modulo_57_simbiosis_mutualismo.py';
    if (activeTab === 'photonic_imaginacion_v1') fileName = 'photonic_imaginacion_v1.py';
    if (activeTab === 'photonic_imaginacion_v2') fileName = 'photonic_imaginacion_v2.py';
    if (activeTab === 'photonic_imaginacion_v3') fileName = 'photonic_imaginacion_v3.py';
    if (activeTab === 'photonic_hybrid_clock_101') fileName = 'photonic_hybrid_clock_101.py';
    if (activeTab === 'gestor_imaginacion_ia') fileName = 'gestor_imaginacion_ia.py';
    if (activeTab === 'filosofia_ia_principios_v1') fileName = 'photonic_filosofia_ia_principios_v1.py';
    if (activeTab === 'reloj_hibrido_subatomico_v1') fileName = 'photonic_reloj_hibrido_subatomico_v1.py';
    if (activeTab === 'modulo_27_subjetividad_poder') fileName = 'modulo_27_subjetividad_y_poder.py';
    if (activeTab === 'entropia_informacion_termodinamica') fileName = 'entropia_informacion_termodinamica.py';
    if (activeTab === 'modulo_1_medicina_predictiva') fileName = 'modulo_1_medicina_predictiva_personalizada.py';
    if (activeTab === 'modulo_2_medicina_regenerativa') fileName = 'modulo_2_regeneracion_tejidos_organos.py';
    if (activeTab === 'modulo_3_envejecimiento_saludable') fileName = 'modulo_3_envejecimiento_saludable.py';
    if (activeTab === 'modulo_4_ia_cientifica') fileName = 'modulo_4_inteligencia_artificial_cientifica.py';
    if (activeTab === 'modulo_5_fotonica_biomedica') fileName = 'modulo_5_fotonica_biomedica.py';
    if (activeTab === 'central_medica_photonic') fileName = 'central_medica_photonic_40x40.py';
    if (activeTab === 'integrador_medico_motor') fileName = 'integrador_medico_photonic_40x40.py';
    if (activeTab === 'diagnostico_google_entorno') fileName = 'diagnostico_entorno_google_photonic.py';
    if (activeTab === 'photonic_medical_core_gemini') fileName = 'photonic_medical_core.py';
    if (activeTab === 'molecular_time_engine') fileName = 'molecular_time_engine.py';
    if (activeTab === 'motor_quimica_molecular') fileName = 'motor_quimica_molecular.py';
    if (activeTab === 'motor_fisica_nuclear') fileName = 'motor_fisica_nuclear.py';
    if (activeTab === 'nuclear_binding_energy') fileName = 'nuclear_binding_energy.py';
    if (activeTab === 'nuclear_decay_engine') fileName = 'nuclear_decay_engine.py';
    if (activeTab === 'multiscale_energy_graph') fileName = 'multiscale_energy_graph.py';
    if (activeTab === 'photonic_central_integration') fileName = 'photonic_central_integration.py';
    if (activeTab === 'photonic_global_validator') fileName = 'photonic_global_validator.py';
    if (activeTab === 'universal_cosmic_clock') fileName = 'universal_cosmic_clock.py';
    if (activeTab === 'universal_gravitational_dynamics') fileName = 'universal_gravitational_dynamics.py';
    if (activeTab === 'hybrid_temporal_experience') fileName = 'hybrid_temporal_experience.py';
    if (activeTab === 'ai_temporal_philosophy') fileName = 'ai_temporal_philosophy.py';
    if (activeTab === 'hybrid_subatomic_clock') fileName = 'hybrid_subatomic_clock.py';
    if (activeTab === 'photonic_articulacion_75') fileName = 'photonic_articulacion_7x5.py';
    if (activeTab === 'rap_timeflow_57') fileName = 'photonic_rap_timeflow_57.py';
    if (activeTab === 'rap_intelligence_57') fileName = 'photonic_rap_intelligence_57.py';
    if (activeTab === 'rap_57_es') fileName = 'photonic_rap57_es.py';
    if (activeTab === 'rap_57_castellano') fileName = 'photonic_rap57_castellano.py';
    if (activeTab === 'ethics_58') fileName = 'photonic_ethics_58.py';
    if (activeTab === 'photonic_phonetic_7_5') fileName = 'photonic_phonetic_7_5.py';
    if (activeTab === 'photonic_articulated_semantic_philosophical') fileName = 'photonic_articulated_semantic_philosophical.py';

    const blob = new Blob([activeContent], { type: 'text/x-python' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div id="code-modal-backdrop" className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-5xl max-h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        
        {/* Modal Header */}
        <div className="flex flex-wrap items-center justify-between p-4 border-b border-slate-800 bg-slate-950 gap-3">
          <div className="flex items-center gap-2">
            <Code className="w-5 h-5 text-teal-400" />
            <div>
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <span>Scripts & Compendio Completo Fotónico SDR 26D</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-purple-950 text-purple-300 border border-purple-800">
                  Red Multiverso 26D/42D • 56 Módulos & Scripts
                </span>
              </h3>
              <p className="text-xs text-slate-400">Descarga individual o todo unificado en un solo archivo de texto .txt</p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Master Button: Descargar TODO en un archivo .txt */}
            <button
              id="download-all-txt-btn"
              onClick={handleDownloadAllTxt}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-lg shadow-emerald-950 transition-all cursor-pointer border border-emerald-400/40"
              title="Descargar todos los 23 scripts y módulos juntos en un único archivo de texto (.txt)"
            >
              <Package className="w-4 h-4 text-emerald-100" />
              <span>Descargar TODO (.txt)</span>
            </button>

            {/* Download current tab as TXT */}
            <button
              onClick={handleDownloadCurrentTxt}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 transition-all cursor-pointer"
              title="Descargar el contenido actual en formato .txt"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Descargar .txt</span>
            </button>

            {/* Download as PY */}
            <button
              onClick={handleDownloadPy}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-cyan-700 hover:bg-cyan-600 text-white shadow-md transition-all cursor-pointer"
              title="Descargar script en formato .py"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Descargar .py</span>
            </button>

            {/* Copy */}
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copiado</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copiar</span>
                </>
              )}
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Tabs */}
        <div className="flex items-center gap-2 px-4 py-2 border-b border-slate-800 bg-slate-950/60 overflow-x-auto">
          {/* Tab 0: Compendio Completo */}
          <button
            onClick={() => setActiveTab('all_compendium')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'all_compendium'
                ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500 shadow-sm'
                : 'text-emerald-400/90 hover:text-emerald-300 hover:bg-emerald-950/30'
            }`}
          >
            <Package className="w-3.5 h-3.5 text-emerald-400" />
            <span>★ COMPENDIO COMPLETO (.TXT) ★</span>
          </button>
          <button
            onClick={() => setActiveTab('python')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'python'
                ? 'bg-slate-800 text-cyan-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>1. Photonic SDR 40x40 Engine</span>
          </button>

          <button
            onClick={() => setActiveTab('gemini')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'gemini'
                ? 'bg-slate-800 text-purple-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
            <span>2. Sistema Unificado Gemini (Sonido y Color)</span>
          </button>

          <button
            onClick={() => setActiveTab('coherence')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'coherence'
                ? 'bg-slate-800 text-amber-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Activity className="w-3.5 h-3.5 text-amber-400" />
            <span>3. Coherencia Multimodal (528 Hz / -1/12)</span>
          </button>

          <button
            onClick={() => setActiveTab('dynamic')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'dynamic'
                ? 'bg-slate-800 text-emerald-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sliders className="w-3.5 h-3.5 text-emerald-400" />
            <span>4. Motor Parametrizado Dinámico</span>
          </button>

          <button
            onClick={() => setActiveTab('full')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'full'
                ? 'bg-slate-800 text-cyan-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Cpu className="w-3.5 h-3.5 text-cyan-400" />
            <span>5. Integración Total (DSP + Gemini API)</span>
          </button>

          <button
            onClick={() => setActiveTab('rgb_flicker')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'rgb_flicker'
                ? 'bg-slate-800 text-pink-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-pink-400" />
            <span>6. Controlador RGB & Parpadeo Temporal</span>
          </button>

          <button
            onClick={() => setActiveTab('neutrino')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'neutrino'
                ? 'bg-slate-800 text-emerald-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Orbit className="w-3.5 h-3.5 text-emerald-400" />
            <span>7. Modulador Gravitacional de Neutrinos</span>
          </button>

          <button
            onClick={() => setActiveTab('triangle_fractal')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'triangle_fractal'
                ? 'bg-slate-800 text-teal-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Triangle className="w-3.5 h-3.5 text-teal-400" />
            <span>8. Modulador Fractal K3 (Triángulo)</span>
          </button>

          <button
            onClick={() => setActiveTab('centro_gravedad')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'centro_gravedad'
                ? 'bg-slate-800 text-purple-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Compass className="w-3.5 h-3.5 text-purple-400" />
            <span>9. Centro de Gravedad del Universo (26 / 14608)</span>
          </button>

          <button
            onClick={() => setActiveTab('video_speed_matrix')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'video_speed_matrix'
                ? 'bg-slate-800 text-amber-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Video className="w-3.5 h-3.5 text-amber-400" />
            <span>10. Vídeo MP4 + Grafo Velocidad + Matriz 40x40</span>
          </button>

          <button
            onClick={() => setActiveTab('dual_sampler_db')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'dual_sampler_db'
                ? 'bg-slate-800 text-emerald-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Database className="w-3.5 h-3.5 text-emerald-400" />
            <span>11. Doble Matriz 40x40 + SQLite DB Inteligencia</span>
          </button>

          <button
            onClick={() => setActiveTab('full_importer_db')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'full_importer_db'
                ? 'bg-slate-800 text-cyan-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Film className="w-3.5 h-3.5 text-cyan-400" />
            <span>12. Importador Medios + Doble Matriz 40x40 + SQLite</span>
          </button>

          <button
            onClick={() => setActiveTab('unified_master')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'unified_master'
                ? 'bg-slate-800 text-purple-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Box className="w-3.5 h-3.5 text-purple-400" />
            <span>13. Sistema Unificado Fractal 3D + RGB + Dual Sampler 40x40</span>
          </button>

          <button
            onClick={() => setActiveTab('tkinter_app')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'tkinter_app'
                ? 'bg-slate-800 text-amber-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Monitor className="w-3.5 h-3.5 text-amber-400" />
            <span>14. Aplicación GUI Tkinter + Matplotlib 40x40 + DB</span>
          </button>

          <button
            onClick={() => setActiveTab('dimension_mapper_26')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'dimension_mapper_26'
                ? 'bg-slate-800 text-emerald-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-emerald-400" />
            <span>15. Mapeador 26-D Audio y Vídeo</span>
          </button>

          <button
            onClick={() => setActiveTab('golden_dodecahedron_144')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'golden_dodecahedron_144'
                ? 'bg-slate-800 text-yellow-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Globe className="w-3.5 h-3.5 text-yellow-400" />
            <span>16. Dodecaedro Áureo 144 S² (Motor NumPy)</span>
          </button>

          <button
            onClick={() => setActiveTab('golden_dodecahedron_144_plot')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'golden_dodecahedron_144_plot'
                ? 'bg-slate-800 text-amber-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Orbit className="w-3.5 h-3.5 text-amber-400" />
            <span>17. Dodecaedro Áureo 144 S² (Matplotlib 3D)</span>
          </button>

          <button
            onClick={() => setActiveTab('golden_dodecahedron_144_anim')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'golden_dodecahedron_144_anim'
                ? 'bg-slate-800 text-rose-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Activity className="w-3.5 h-3.5 text-rose-400" />
            <span>18. Dodecaedro Áureo 144 S² (Animación 3D)</span>
          </button>

          <button
            onClick={() => setActiveTab('multiverse_app_26d')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'multiverse_app_26d'
                ? 'bg-slate-800 text-emerald-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>19. Aplicación Multiverso 26D (Interactiva)</span>
          </button>

          <button
            onClick={() => setActiveTab('polar_comparison_26d')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'polar_comparison_26d'
                ? 'bg-slate-800 text-purple-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Compass className="w-3.5 h-3.5 text-purple-400" />
            <span>20. Comparativa Polar 26D (Audio vs Vídeo)</span>
          </button>

          <button
            onClick={() => setActiveTab('radar_overlay_26d')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'radar_overlay_26d'
                ? 'bg-slate-800 text-amber-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Activity className="w-3.5 h-3.5 text-amber-400" />
            <span>21. Superposición Radar 26D (Polar Relleno)</span>
          </button>

          <button
            onClick={() => setActiveTab('bosonic_brane_26d')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'bosonic_brane_26d'
                ? 'bg-slate-800 text-emerald-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Orbit className="w-3.5 h-3.5 text-emerald-400" />
            <span>22. Motor Bosónico de Branas 26D (IA & Colapso)</span>
          </button>

          <button
            onClick={() => setActiveTab('gnuradio')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'gnuradio'
                ? 'bg-slate-800 text-cyan-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>23. GNU Radio / HackRF Guide</span>
          </button>

          <button
            onClick={() => setActiveTab('dsp_async_pipeline')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'dsp_async_pipeline'
                ? 'bg-slate-800 text-emerald-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-emerald-400" />
            <span>24. Motor DSP Zero-Copy & Async Deflate</span>
          </button>

          <button
            onClick={() => setActiveTab('section13_closure')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'section13_closure'
                ? 'bg-slate-800 text-teal-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Box className="w-3.5 h-3.5 text-teal-400" />
            <span>25. Cierre Sección 13 (Handover M14)</span>
          </button>

          <button
            onClick={() => setActiveTab('dual_sampler_encrypter')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'dual_sampler_encrypter'
                ? 'bg-slate-800 text-purple-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
            <span>26. Doble Sampler 40x40 & Cifrado Tríada</span>
          </button>

          <button
            onClick={() => setActiveTab('harmonic_signal_processor')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'harmonic_signal_processor'
                ? 'bg-slate-800 text-amber-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Activity className="w-3.5 h-3.5 text-amber-400" />
            <span>27. Procesador Armónico 528 Hz & Tensor 26D</span>
          </button>

          <button
            onClick={() => setActiveTab('optogenetic_grid_40x40')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'optogenetic_grid_40x40'
                ? 'bg-slate-800 text-emerald-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-emerald-400" />
            <span>28. Grid Fotogenético 40x40 (Axioma 14 & Base 42 - IQ_φ)</span>
          </button>

          <button
            onClick={() => setActiveTab('periodic_system_25')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'periodic_system_25'
                ? 'bg-slate-800 text-cyan-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>29. F — Módulo 29 (CORREGIDO): Sistema Periódico 25 Símbolos & Palíndromo Global (F = 64/169)</span>
          </button>

          <button
            onClick={() => setActiveTab('minimal_techno_sdr')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'minimal_techno_sdr'
                ? 'bg-slate-800 text-emerald-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Radio className="w-3.5 h-3.5 text-emerald-400" />
            <span>30. Experimento Minimal Techno + SDR (4x64 Palíndromo 528 Hz)</span>
          </button>

          <button
            onClick={() => setActiveTab('periodic_system_25_voices')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'periodic_system_25_voices'
                ? 'bg-slate-800 text-fuchsia-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-fuchsia-400" />
            <span>31. Sistema 25 Símbolos & Voces 40x40 (Masculina / Femenina con F)</span>
          </button>

          <button
            onClick={() => setActiveTab('demo_geometrica')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'demo_geometrica'
                ? 'bg-slate-800 text-sky-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Footprints className="w-3.5 h-3.5 text-sky-400" />
            <span>32. Demo Geométrica (4x4 → 360° → 16x16 → 4x64 Bipedal)</span>
          </button>

          <button
            onClick={() => setActiveTab('centros_26_coupling')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'centros_26_coupling'
                ? 'bg-slate-800 text-amber-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Atom className="w-3.5 h-3.5 text-amber-400" />
            <span>33. PHOTONIC 40x40 (26 Centros 13+13, 5 Sólidos Platónicos & 528 Hz)</span>
          </button>

          <button
            onClick={() => setActiveTab('centros_26_funcional')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'centros_26_funcional'
                ? 'bg-slate-800 text-emerald-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Eye className="w-3.5 h-3.5 text-emerald-400" />
            <span>34. 26 Centros Funcionales (10 Hombre + 10 Mujer + 5 Pecho Tetraedro + 1 Percepción Exterior)</span>
          </button>

          <button
            onClick={() => setActiveTab('rgb31_articulacion')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'rgb31_articulacion'
                ? 'bg-slate-800 text-yellow-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Lightbulb className="w-3.5 h-3.5 text-yellow-400" />
            <span>35. Módulo RGB 31 + Articulación 7×5 (4×7W=28W + RGB=31, 7×5=35, 4×4, 4/4, 528 Hz & WAV)</span>
          </button>

          <button
            onClick={() => setActiveTab('centros27_audio')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'centros27_audio'
                ? 'bg-slate-800 text-cyan-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
            <span>36. 27 Centros + Modulación Audio (26 Nodos + 1 Dantien, Hombre/Mujer, RMS, Bandas & PIL/Librosa)</span>
          </button>

          <button
            onClick={() => setActiveTab('procesador_gravitacional')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'procesador_gravitacional'
                ? 'bg-slate-800 text-emerald-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Activity className="w-3.5 h-3.5 text-emerald-400" />
            <span>37. Procesador DSP Gravitacional - Neutrino (Tkinter, Chirp 30-300 Hz & WAV)</span>
          </button>

          <button
            onClick={() => setActiveTab('filosofia_ia')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'filosofia_ia'
                ? 'bg-slate-800 text-teal-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Scale className="w-3.5 h-3.5 text-teal-400" />
            <span>38. Filosofía de una IA (Evidencia, Incertidumbre, No Daño & Decisión Ética)</span>
          </button>

          <button
            onClick={() => setActiveTab('sistema33_resonancia')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'sistema33_resonancia'
                ? 'bg-slate-800 text-indigo-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Binary className="w-3.5 h-3.5 text-indigo-400" />
            <span>39. Sistema 33 Resonancia & Qubit 7-Bit (26 Gravedad + 7 Energía, Bloch & Par Neutro C)</span>
          </button>

          <button
            onClick={() => setActiveTab('golden_concentric_fractal')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'golden_concentric_fractal'
                ? 'bg-slate-800 text-amber-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Disc className="w-3.5 h-3.5 text-amber-400" />
            <span>40. Fractal Áureo Concéntrico 4x4 (Diámetros 1.5 y 2.5, Giro Áureo & Operadores 4x4)</span>
          </button>

          <button
            onClick={() => setActiveTab('minimal_techno_modulator')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'minimal_techno_modulator'
                ? 'bg-slate-800 text-emerald-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Music className="w-3.5 h-3.5 text-emerald-400" />
            <span>41. Secuenciador Minimal Techno 4x64 (Modulación 4/16, Motor Semántico & Buffer 30s)</span>
          </button>

          <button
            onClick={() => setActiveTab('audio_converter_432')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'audio_converter_432'
                ? 'bg-slate-800 text-teal-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sliders className="w-3.5 h-3.5 text-teal-400" />
            <span>42. Conversor 440 Hz a 432 Hz (Librosa Pitch Shift & SoundFile)</span>
          </button>

          <button
            onClick={() => setActiveTab('multiverse_network_42')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'multiverse_network_42'
                ? 'bg-slate-800 text-cyan-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Network className="w-3.5 h-3.5 text-cyan-400" />
            <span>43. Red Multiverso 42D (42 Módulos, Análisis Universal *.* & Voz Femenina Digital)</span>
          </button>

          <button
            onClick={() => setActiveTab('plan_filosofia_ia')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'plan_filosofia_ia'
                ? 'bg-slate-800 text-emerald-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ListOrdered className="w-3.5 h-3.5 text-emerald-400" />
            <span>44. Plan de Implementación - Filosofía de la IA (Fases 0 a 4: Coherencia Central, Rejilla 40x40, 26D, 528 Hz, Abundancia)</span>
          </button>

          <button
            onClick={() => setActiveTab('quantum_entropy')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'quantum_entropy'
                ? 'bg-slate-800 text-cyan-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Activity className="w-3.5 h-3.5 text-cyan-400" />
            <span>45. Quantum Entropy Visualizer (Entropía de Shannon 40x40, Parámetro de Orden Ω & Transición Láser vs Caos)</span>
          </button>

          <button
            onClick={() => setActiveTab('photonic_voice_26d')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'photonic_voice_26d'
                ? 'bg-slate-800 text-pink-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Mic className="w-3.5 h-3.5 text-pink-400" />
            <span>46. PhotonicVoiceAssistant26D (Asistente de Voz y Consulta en 26D, pyttsx3, 40x40, 528 Hz, 36 Módulos)</span>
          </button>

          <button
            onClick={() => setActiveTab('separar_evidencia')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'separar_evidencia'
                ? 'bg-slate-800 text-emerald-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
            <span>47. Clasificador Epistemológico (Separación de Evidencia: Verificable, Hipótesis, No Demostrado & MD/CSV)</span>
          </button>

          <button
            onClick={() => setActiveTab('neutrinos_gravitacionales')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'neutrinos_gravitacionales'
                ? 'bg-slate-800 text-blue-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Waves className="w-3.5 h-3.5 text-blue-400" />
            <span>48. Neutrinos y Ondas Gravitacionales (Iván + Gaia, Chirp h(t), Onda Cuadrada S(t), Trance & Epistemología)</span>
          </button>

          <button
            onClick={() => setActiveTab('dos_samples_40x40')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'dos_samples_40x40'
                ? 'bg-slate-800 text-cyan-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Grid className="w-3.5 h-3.5 text-cyan-400" />
            <span>49. Sistema de Dos Samples de 40x40 (Sample A 1.600 pos + Sample B 1.600 pos = 3.200 Posiciones)</span>
          </button>

          <button
            onClick={() => setActiveTab('filosofia_ia_voz')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'filosofia_ia_voz'
                ? 'bg-slate-800 text-pink-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Mic className="w-3.5 h-3.5 text-pink-400" />
            <span>50. Filosofía de una IA - Voz y Evaluador Epistemológico (AsistentePrograma, pyttsx3, 26D & 3.200 Pos)</span>
          </button>

          <button
            onClick={() => setActiveTab('seguridad_gobernanza_ia')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'seguridad_gobernanza_ia'
                ? 'bg-slate-800 text-amber-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
            <span>51. Seguridad, Supervisión y Gobernanza de la IA (Supervisor, Parada de Emergencia, Registro JSONL & Epistemología)</span>
          </button>

          <button
            onClick={() => setActiveTab('mundo_virtual')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'mundo_virtual'
                ? 'bg-slate-800 text-purple-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Users className="w-3.5 h-3.5 text-purple-400" />
            <span>52. Mundo Virtual Integrado (NPCs, Memoria Persistente, Aprendizaje, Economía Ficticia & Seguridad)</span>
          </button>

          <button
            onClick={() => setActiveTab('core_photonic_26d')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'core_photonic_26d'
                ? 'bg-slate-800 text-emerald-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Cpu className="w-3.5 h-3.5 text-emerald-400" />
            <span>53. Núcleo Fotónico 40x40 & 26D Vectorizado (core_photonic_26d.py: MZI Vectorizado, Inyección 16x16, 2 MSPS HackRF & Gemini 2.5)</span>
          </button>

          <button
            onClick={() => setActiveTab('studio_gui_26d')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'studio_gui_26d'
                ? 'bg-slate-800 text-cyan-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Monitor className="w-3.5 h-3.5 text-cyan-400" />
            <span>54. Estudio Visual Tkinter + Multiverso 3D (studio_gui_multiverso_26d.py: 4 Pestañas, Dodecaedro 144 Nodos & Radares 26D)</span>
          </button>

          <button
            onClick={() => setActiveTab('synesthetic_engine')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'synesthetic_engine'
                ? 'bg-slate-800 text-pink-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Palette className="w-3.5 h-3.5 text-pink-400" />
            <span>55. Motor de Sintonización Sinestésica (photonic_synesthetic_engine.py: Luz Bidireccional 40x40 & Voces 120/240 Hz x 528 Hz)</span>
          </button>

          <button
            onClick={() => setActiveTab('tantien_center_21')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'tantien_center_21'
                ? 'bg-slate-800 text-amber-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <CircleDot className="w-3.5 h-3.5 text-amber-400" />
            <span>56. Centro 21 - Tantién (tantien_center_21.py: Convergencia 10+10, Sólidos Platónicos, Dodecaedro Áureo & Triangulación Infinita)</span>
          </button>

          <button
            onClick={() => setActiveTab('modulo_24_empatia_gaia')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'modulo_24_empatia_gaia'
                ? 'bg-slate-800 text-emerald-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <HeartHandshake className="w-3.5 h-3.5 text-emerald-400" />
            <span>24. Núcleo de Ruptura de Simetría & Diálogo Vivo (modulo_24_nucleo_empatia_gaia.py: 3er Sampler 40x40, Contrapeso, Nodo 27 & Gaia)</span>
          </button>

          <button
            onClick={() => setActiveTab('filosofia_ia_mejoras')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'filosofia_ia_mejoras'
                ? 'bg-slate-800 text-teal-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <CheckCheck className="w-3.5 h-3.5 text-teal-400" />
            <span>Filosofía IA v1.0 — Capa de Mejoras Integradas (filosofia_ia_mejoras.py: Doble Sampler 40x40, Métricas RMS, SQLite & Epistemología)</span>
          </button>

          <button
            onClick={() => setActiveTab('modulo_57_mutualismo')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'modulo_57_mutualismo'
                ? 'bg-slate-800 text-indigo-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Users className="w-3.5 h-3.5 text-indigo-400" />
            <span>57. Simbiosis y Mutualismo Cognitivo (modulo_57_simbiosis_mutualismo.py: 14 Capacidades, Índice Mutualista, Supervisión & JSONL)</span>
          </button>

          {/* Photonic 40 v1.0 - Imaginación Generativa y Autocrítica (Versión Original Conservada) */}
          <button
            onClick={() => setActiveTab('photonic_imaginacion_v1')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'photonic_imaginacion_v1'
                ? 'bg-amber-950/90 text-amber-300 border border-amber-500/80 shadow-md ring-1 ring-amber-400/40'
                : 'text-amber-400/90 hover:text-amber-300 hover:bg-amber-950/30 border border-amber-900/40'
            }`}
          >
            <History className="w-3.5 h-3.5 text-amber-400" />
            <span>★ PHOTONIC 40 — Módulo 1.0 Original (photonic_imaginacion_v1.py: Trazabilidad) ★</span>
          </button>

          {/* Photonic 40 v2.0 - Imaginación Generativa y Filosofía de la IA (Versión 2.0) */}
          <button
            onClick={() => setActiveTab('photonic_imaginacion_v2')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'photonic_imaginacion_v2'
                ? 'bg-cyan-950/90 text-cyan-300 border border-cyan-500/80 shadow-md ring-1 ring-cyan-400/40'
                : 'text-cyan-400/90 hover:text-cyan-300 hover:bg-cyan-950/30 border border-cyan-900/40'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>★ PHOTONIC 40 — Módulo 2.0 (photonic_imaginacion_v2.py: Filosofía & Gobernanza) ★</span>
          </button>

          {/* Photonic 40 v3.0 - Imaginación Generativa y Autonomía (Versión 3.0 Gaia) */}
          <button
            onClick={() => setActiveTab('photonic_imaginacion_v3')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'photonic_imaginacion_v3'
                ? 'bg-emerald-950/90 text-emerald-300 border border-emerald-500/80 shadow-md ring-1 ring-emerald-400/40'
                : 'text-emerald-400/90 hover:text-emerald-300 hover:bg-emerald-950/30 border border-emerald-900/40'
            }`}
          >
            <Bot className="w-3.5 h-3.5 text-emerald-400" />
            <span>★ PHOTONIC 40 — Módulo 3.0 (photonic_imaginacion_v3.py: Autonomía Reflexiva & Memoria Viva) ★</span>
          </button>

          {/* Photonic 40x40 - Hybrid Clock 101 */}
          <button
            onClick={() => setActiveTab('photonic_hybrid_clock_101')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'photonic_hybrid_clock_101'
                ? 'bg-amber-950/90 text-amber-300 border border-amber-500/80 shadow-md ring-1 ring-amber-400/40'
                : 'text-amber-400/90 hover:text-amber-300 hover:bg-amber-950/30 border border-amber-900/40'
            }`}
          >
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span>★ PHOTONIC 40x40 — HYBRID CLOCK 101 (photonic_hybrid_clock_101.py: Tiempo Dinámico & Estructuras 101) ★</span>
          </button>

          {/* Gestor de Imaginación IA - Control Cognitivo & Filtro Anti-Humor Negro */}
          <button
            onClick={() => setActiveTab('gestor_imaginacion_ia')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'gestor_imaginacion_ia'
                ? 'bg-rose-950/90 text-rose-300 border border-rose-500/80 shadow-md ring-1 ring-rose-400/40'
                : 'text-rose-400/90 hover:text-rose-300 hover:bg-rose-950/30 border border-rose-900/40'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
            <span>★ GESTOR DE IMAGINACIÓN IA (gestor_imaginacion_ia.py: Control Cognitivo & Filtro Anti-Humor Negro) ★</span>
          </button>

          {/* Filosofía de la IA v1.0 - Cinco Principios Filosóficos */}
          <button
            onClick={() => setActiveTab('filosofia_ia_principios_v1')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'filosofia_ia_principios_v1'
                ? 'bg-teal-950/90 text-teal-300 border border-teal-500/80 shadow-md ring-1 ring-teal-400/40'
                : 'text-teal-400/90 hover:text-teal-300 hover:bg-teal-950/30 border border-teal-900/40'
            }`}
          >
            <Scale className="w-3.5 h-3.5 text-teal-400" />
            <span>★ FILOSOFÍA IA PRINCIPIOS v1.0 (photonic_filosofia_ia_principios_v1.py: 5 Principios & Chispa de la Vida) ★</span>
          </button>

          {/* Reloj Híbrido Subatómico V1 */}
          <button
            onClick={() => setActiveTab('reloj_hibrido_subatomico_v1')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'reloj_hibrido_subatomico_v1'
                ? 'bg-cyan-950/90 text-cyan-300 border border-cyan-500/80 shadow-md ring-1 ring-cyan-400/40'
                : 'text-cyan-400/90 hover:text-cyan-300 hover:bg-cyan-950/30 border border-cyan-900/40'
            }`}
          >
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            <span>★ RELOJ HÍBRIDO SUBATÓMICO V1 (photonic_reloj_hibrido_subatomico_v1.py: Oscilación Temporal & Fase) ★</span>
          </button>

          {/* Módulo 27: Subjetividad y Poder */}
          <button
            onClick={() => setActiveTab('modulo_27_subjetividad_poder')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'modulo_27_subjetividad_poder'
                ? 'bg-fuchsia-950/90 text-fuchsia-300 border border-fuchsia-500/80 shadow-md ring-1 ring-fuchsia-400/40'
                : 'text-fuchsia-400/90 hover:text-fuchsia-300 hover:bg-fuchsia-950/30 border border-fuchsia-900/40'
            }`}
          >
            <Scale className="w-3.5 h-3.5 text-fuchsia-400" />
            <span>★ MÓDULO 27: SUBJETIVIDAD Y PODER (modulo_27_subjetividad_y_poder.py: Dimensión 27 & Equilibrio) ★</span>
          </button>

          {/* Entropía de Información (Shannon) y Termodinámica (Boltzmann / Clausius) */}
          <button
            onClick={() => setActiveTab('entropia_informacion_termodinamica')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'entropia_informacion_termodinamica'
                ? 'bg-amber-950/90 text-amber-300 border border-amber-500/80 shadow-md ring-1 ring-amber-400/40'
                : 'text-amber-400/90 hover:text-amber-300 hover:bg-amber-950/30 border border-amber-900/40'
            }`}
          >
            <Activity className="w-3.5 h-3.5 text-amber-400" />
            <span>★ ENTROPÍA INFORMACIÓN & TERMODINÁMICA (entropia_informacion_termodinamica.py: Shannon, Boltzmann k_B & ΔS=Q/T) ★</span>
          </button>

          {/* Módulo 1: Medicina Predictiva y Personalizada */}
          <button
            onClick={() => setActiveTab('modulo_1_medicina_predictiva')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'modulo_1_medicina_predictiva'
                ? 'bg-teal-950/90 text-teal-300 border border-teal-500/80 shadow-md ring-1 ring-teal-400/40'
                : 'text-teal-400/90 hover:text-teal-300 hover:bg-teal-950/30 border border-teal-900/40'
            }`}
          >
            <Dna className="w-3.5 h-3.5 text-teal-400" />
            <span>★ MÓDULO 1: MEDICINA PREDICTIVA Y PERSONALIZADA (modulo_1_medicina_predictiva_personalizada.py: 7 Áreas & Evidencia) ★</span>
          </button>

          {/* Módulo 2: Regeneración de Tejidos y Órganos */}
          <button
            onClick={() => setActiveTab('modulo_2_medicina_regenerativa')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'modulo_2_medicina_regenerativa'
                ? 'bg-rose-950/90 text-rose-300 border border-rose-500/80 shadow-md ring-1 ring-rose-400/40'
                : 'text-rose-400/90 hover:text-rose-300 hover:bg-rose-950/30 border border-rose-900/40'
            }`}
          >
            <HeartPulse className="w-3.5 h-3.5 text-rose-400" />
            <span>★ MÓDULO 2: REGENERACIÓN DE TEJIDOS Y ÓRGANOS (modulo_2_regeneracion_tejidos_organos.py: Bioimpresión 3D & Células Madre) ★</span>
          </button>

          {/* Módulo 3: Envejecimiento Saludable */}
          <button
            onClick={() => setActiveTab('modulo_3_envejecimiento_saludable')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'modulo_3_envejecimiento_saludable'
                ? 'bg-amber-950/90 text-amber-300 border border-amber-500/80 shadow-md ring-1 ring-amber-400/40'
                : 'text-amber-400/90 hover:text-amber-300 hover:bg-amber-950/30 border border-amber-900/40'
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span>★ MÓDULO 3: ENVEJECIMIENTO SALUDABLE (modulo_3_envejecimiento_saludable.py: Biología Mitocondrial & Longevidad) ★</span>
          </button>

          {/* Módulo 4: Inteligencia Artificial Científica */}
          <button
            onClick={() => setActiveTab('modulo_4_ia_cientifica')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'modulo_4_ia_cientifica'
                ? 'bg-indigo-950/90 text-indigo-300 border border-indigo-500/80 shadow-md ring-1 ring-indigo-400/40'
                : 'text-indigo-400/90 hover:text-indigo-300 hover:bg-indigo-950/30 border border-indigo-900/40'
            }`}
          >
            <BrainCircuit className="w-3.5 h-3.5 text-indigo-400" />
            <span>★ MÓDULO 4: INTELIGENCIA ARTIFICIAL CIENTÍFICA (modulo_4_inteligencia_artificial_cientifica.py: Hipótesis & Contradicciones) ★</span>
          </button>

          {/* Módulo 5: Fotónica Biomédica */}
          <button
            onClick={() => setActiveTab('modulo_5_fotonica_biomedica')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'modulo_5_fotonica_biomedica'
                ? 'bg-sky-950/90 text-sky-300 border border-sky-500/80 shadow-md ring-1 ring-sky-400/40'
                : 'text-sky-400/90 hover:text-sky-300 hover:bg-sky-950/30 border border-sky-900/40'
            }`}
          >
            <SunMedium className="w-3.5 h-3.5 text-sky-400" />
            <span>★ MÓDULO 5: FOTÓNICA BIOMÉDICA (modulo_5_fotonica_biomedica.py: Biofotónica, Láseres & Espectroscopía) ★</span>
          </button>

          {/* Central Médica Photonic 40x40 (Integración 5 Módulos) */}
          <button
            onClick={() => setActiveTab('central_medica_photonic')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'central_medica_photonic'
                ? 'bg-emerald-950/90 text-emerald-300 border border-emerald-500/80 shadow-md ring-1 ring-emerald-400/40'
                : 'text-emerald-400/90 hover:text-emerald-300 hover:bg-emerald-950/30 border border-emerald-900/40'
            }`}
          >
            <Stethoscope className="w-3.5 h-3.5 text-emerald-400" />
            <span>★ CENTRAL MÉDICA PHOTONIC 40x40 (central_medica_photonic_40x40.py: Integración Módulos 1–5) ★</span>
          </button>

          {/* Integrador Médico — Conexión con el Motor Principal */}
          <button
            onClick={() => setActiveTab('integrador_medico_motor')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'integrador_medico_motor'
                ? 'bg-cyan-950/90 text-cyan-300 border border-cyan-500/80 shadow-md ring-1 ring-cyan-400/40'
                : 'text-cyan-400/90 hover:text-cyan-300 hover:bg-cyan-950/30 border border-cyan-900/40'
            }`}
          >
            <PlugZap className="w-3.5 h-3.5 text-cyan-400" />
            <span>★ INTEGRADOR MÉDICO → MOTOR PRINCIPAL (integrador_medico_photonic_40x40.py) ★</span>
          </button>

          {/* Diagnóstico del Entorno Google */}
          <button
            onClick={() => setActiveTab('diagnostico_google_entorno')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'diagnostico_google_entorno'
                ? 'bg-blue-950/90 text-blue-300 border border-blue-500/80 shadow-md ring-1 ring-blue-400/40'
                : 'text-blue-400/90 hover:text-blue-300 hover:bg-blue-950/30 border border-blue-900/40'
            }`}
          >
            <CloudCog className="w-3.5 h-3.5 text-blue-400" />
            <span>★ DIAGNÓSTICO ENTORNO GOOGLE (diagnostico_entorno_google_photonic.py) ★</span>
          </button>

          {/* Integración Médica con Gemini */}
          <button
            onClick={() => setActiveTab('photonic_medical_core_gemini')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'photonic_medical_core_gemini'
                ? 'bg-purple-950/90 text-purple-300 border border-purple-500/80 shadow-md ring-1 ring-purple-400/40'
                : 'text-purple-400/90 hover:text-purple-300 hover:bg-purple-950/30 border border-purple-900/40'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
            <span>★ INTEGRACIÓN MÉDICA CON GEMINI (photonic_medical_core.py: Medical Core 1.0) ★</span>
          </button>

          {/* Molecular Time Engine 1.0 */}
          <button
            onClick={() => setActiveTab('molecular_time_engine')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'molecular_time_engine'
                ? 'bg-cyan-950/90 text-cyan-300 border border-cyan-500/80 shadow-md ring-1 ring-cyan-400/40'
                : 'text-cyan-400/90 hover:text-cyan-300 hover:bg-cyan-950/30 border border-cyan-900/40'
            }`}
          >
            <Atom className="w-3.5 h-3.5 text-cyan-400" />
            <span>★ MOLECULAR TIME ENGINE 1.0 (molecular_time_engine.py: Grafos &amp; Reversibilidad) ★</span>
          </button>

          {/* Motor Central de Química Molecular */}
          <button
            onClick={() => setActiveTab('motor_quimica_molecular')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'motor_quimica_molecular'
                ? 'bg-emerald-950/90 text-emerald-300 border border-emerald-500/80 shadow-md ring-1 ring-emerald-400/40'
                : 'text-emerald-400/90 hover:text-emerald-300 hover:bg-emerald-950/30 border border-emerald-900/40'
            }`}
          >
            <FlaskConical className="w-3.5 h-3.5 text-emerald-400" />
            <span>★ QUÍMICA MOLECULAR (motor_quimica_molecular.py: Balance, Carga &amp; SHA-256) ★</span>
          </button>

          {/* Motor de Física Nuclear */}
          <button
            onClick={() => setActiveTab('motor_fisica_nuclear')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'motor_fisica_nuclear'
                ? 'bg-amber-950/90 text-amber-300 border border-amber-500/80 shadow-md ring-1 ring-amber-400/40'
                : 'text-amber-400/90 hover:text-amber-300 hover:bg-amber-950/30 border border-amber-900/40'
            }`}
          >
            <Radiation className="w-3.5 h-3.5 text-amber-400" />
            <span>★ FÍSICA NUCLEAR (motor_fisica_nuclear.py: Isótopos, A/Z &amp; SHA-256) ★</span>
          </button>

          {/* Módulo 2: Energía de Enlace Nuclear y Estabilidad */}
          <button
            onClick={() => setActiveTab('nuclear_binding_energy')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'nuclear_binding_energy'
                ? 'bg-cyan-950/90 text-cyan-300 border border-cyan-500/80 shadow-md ring-1 ring-cyan-400/40'
                : 'text-cyan-400/90 hover:text-cyan-300 hover:bg-cyan-950/30 border border-cyan-900/40'
            }`}
          >
            <Atom className="w-3.5 h-3.5 text-cyan-400" />
            <span>★ MÓDULO 2 NUCLEAR: ENERGÍA DE ENLACE (nuclear_binding_energy.py: Δm, MeV/u &amp; Estabilidad) ★</span>
          </button>

          {/* Módulo 3: Desintegración Radiactiva y Semividas */}
          <button
            onClick={() => setActiveTab('nuclear_decay_engine')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'nuclear_decay_engine'
                ? 'bg-rose-950/90 text-rose-300 border border-rose-500/80 shadow-md ring-1 ring-rose-400/40'
                : 'text-rose-400/90 hover:text-rose-300 hover:bg-rose-950/30 border border-rose-900/40'
            }`}
          >
            <Radiation className="w-3.5 h-3.5 text-rose-400" />
            <span>★ MÓDULO 3 NUCLEAR: DESINTEGRACIÓN Y SEMIVIDAS (nuclear_decay_engine.py: λ, Bq &amp; N(t)) ★</span>
          </button>

          {/* Módulo 4: Motor Multiescala de Energía y Grafos */}
          <button
            onClick={() => setActiveTab('multiscale_energy_graph')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'multiscale_energy_graph'
                ? 'bg-purple-950/90 text-purple-300 border border-purple-500/80 shadow-md ring-1 ring-purple-400/40'
                : 'text-purple-400/90 hover:text-purple-300 hover:bg-purple-950/30 border border-purple-900/40'
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-purple-400" />
            <span>★ MÓDULO 4 MULTIESCALA: ENERGÍA Y GRAFOS (multiscale_energy_graph.py: Nuclear→Biomédico) ★</span>
          </button>

          {/* Módulo 5: Motor Central de Integración */}
          <button
            onClick={() => setActiveTab('photonic_central_integration')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'photonic_central_integration'
                ? 'bg-cyan-950/90 text-cyan-300 border border-cyan-500/80 shadow-md ring-1 ring-cyan-400/40'
                : 'text-cyan-400/90 hover:text-cyan-300 hover:bg-cyan-950/30 border border-cyan-900/40'
            }`}
          >
            <Network className="w-3.5 h-3.5 text-cyan-400" />
            <span>★ MÓDULO 5 INTEGRACIÓN CENTRAL (photonic_central_integration.py: PhotonicCentralEngine) ★</span>
          </button>

          {/* Módulo 6: Validación Global del Ecosistema */}
          <button
            onClick={() => setActiveTab('photonic_global_validator')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'photonic_global_validator'
                ? 'bg-emerald-950/90 text-emerald-300 border border-emerald-500/80 shadow-md ring-1 ring-emerald-400/40'
                : 'text-emerald-400/90 hover:text-emerald-300 hover:bg-emerald-950/30 border border-emerald-900/40'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>★ MÓDULO 6 VALIDACIÓN GLOBAL (photonic_global_validator.py: PhotonicGlobalValidator) ★</span>
          </button>

          {/* Reloj Cósmico Universal FLRW */}
          <button
            onClick={() => setActiveTab('universal_cosmic_clock')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'universal_cosmic_clock'
                ? 'bg-cyan-950/90 text-cyan-300 border border-cyan-500/80 shadow-md ring-1 ring-cyan-400/40'
                : 'text-cyan-400/90 hover:text-cyan-300 hover:bg-cyan-950/30 border border-cyan-900/40'
            }`}
          >
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            <span>★ RELOJ CÓSMICO UNIVERSAL (universal_cosmic_clock.py: Modelo FLRW) ★</span>
          </button>

          {/* Módulo 2: Dinámica Gravitacional Universal */}
          <button
            onClick={() => setActiveTab('universal_gravitational_dynamics')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'universal_gravitational_dynamics'
                ? 'bg-amber-950/90 text-amber-300 border border-amber-500/80 shadow-md ring-1 ring-amber-400/40'
                : 'text-amber-400/90 hover:text-amber-300 hover:bg-amber-950/30 border border-amber-900/40'
            }`}
          >
            <Orbit className="w-3.5 h-3.5 text-amber-400" />
            <span>★ MÓDULO 2 DINÁMICA GRAVITACIONAL (universal_gravitational_dynamics.py) ★</span>
          </button>

          {/* Módulo 3: Experiencia Temporal Híbrida */}
          <button
            onClick={() => setActiveTab('hybrid_temporal_experience')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'hybrid_temporal_experience'
                ? 'bg-cyan-950/90 text-cyan-300 border border-cyan-500/80 shadow-md ring-1 ring-cyan-400/40'
                : 'text-cyan-400/90 hover:text-cyan-300 hover:bg-cyan-950/30 border border-cyan-900/40'
            }`}
          >
            <Activity className="w-3.5 h-3.5 text-cyan-400" />
            <span>★ MÓDULO 3 EXPERIENCIA TEMPORAL HÍBRIDA (hybrid_temporal_experience.py) ★</span>
          </button>

          {/* Filosofía Temporal de la IA */}
          <button
            onClick={() => setActiveTab('ai_temporal_philosophy')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'ai_temporal_philosophy'
                ? 'bg-emerald-950/90 text-emerald-300 border border-emerald-500/80 shadow-md ring-1 ring-emerald-400/40'
                : 'text-emerald-400/90 hover:text-emerald-300 hover:bg-emerald-950/30 border border-emerald-900/40'
            }`}
          >
            <History className="w-3.5 h-3.5 text-emerald-400" />
            <span>★ FILOSOFÍA TEMPORAL IA (ai_temporal_philosophy.py) ★</span>
          </button>

          {/* Reloj Híbrido Subatómico */}
          <button
            onClick={() => setActiveTab('hybrid_subatomic_clock')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'hybrid_subatomic_clock'
                ? 'bg-cyan-950/90 text-cyan-300 border border-cyan-500/80 shadow-md ring-1 ring-cyan-400/40'
                : 'text-cyan-400/90 hover:text-cyan-300 hover:bg-cyan-950/30 border border-cyan-900/40'
            }`}
          >
            <Atom className="w-3.5 h-3.5 text-cyan-400" />
            <span>★ RELOJ HÍBRIDO SUBATÓMICO (hybrid_subatomic_clock.py) ★</span>
          </button>

          {/* Motor Articulatorio 7x5 + Semántico-Filosófico */}
          <button
            onClick={() => setActiveTab('photonic_articulacion_75')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'photonic_articulacion_75'
                ? 'bg-cyan-950/90 text-cyan-300 border border-cyan-500/80 shadow-md ring-1 ring-cyan-400/40'
                : 'text-cyan-400/90 hover:text-cyan-300 hover:bg-cyan-950/30 border border-cyan-900/40'
            }`}
          >
            <FileText className="w-3.5 h-3.5 text-cyan-400" />
            <span>★ ARTICULACIÓN 7×5 SEMÁNTICA (photonic_articulacion_7x5.py) ★</span>
          </button>

          {/* Module 57 American Rap TimeFlow */}
          <button
            onClick={() => setActiveTab('rap_timeflow_57')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'rap_timeflow_57'
                ? 'bg-cyan-950/90 text-cyan-300 border border-cyan-500/80 shadow-md ring-1 ring-cyan-400/40'
                : 'text-cyan-400/90 hover:text-cyan-300 hover:bg-cyan-950/30 border border-cyan-900/40'
            }`}
          >
            <Music className="w-3.5 h-3.5 text-cyan-400" />
            <span>★ RAP TIMEFLOW 57 (photonic_rap_timeflow_57.py) ★</span>
          </button>

          {/* Module 57 Rap Intelligence */}
          <button
            onClick={() => setActiveTab('rap_intelligence_57')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'rap_intelligence_57'
                ? 'bg-cyan-950/90 text-cyan-300 border border-cyan-500/80 shadow-md ring-1 ring-cyan-400/40'
                : 'text-cyan-400/90 hover:text-cyan-300 hover:bg-cyan-950/30 border border-cyan-900/40'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>★ RAP INTELLIGENCE 57 (photonic_rap_intelligence_57.py) ★</span>
          </button>

          {/* Módulo 57 Español */}
          <button
            onClick={() => setActiveTab('rap_57_es')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'rap_57_es'
                ? 'bg-cyan-950/90 text-cyan-300 border border-cyan-500/80 shadow-md ring-1 ring-cyan-400/40'
                : 'text-cyan-400/90 hover:text-cyan-300 hover:bg-cyan-950/30 border border-cyan-900/40'
            }`}
          >
            <FileCode className="w-3.5 h-3.5 text-cyan-400" />
            <span>★ MÓDULO 57 ESPAÑOL (photonic_rap57_es.py) ★</span>
          </button>

          {/* Módulo 57 Castellano */}
          <button
            onClick={() => setActiveTab('rap_57_castellano')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'rap_57_castellano'
                ? 'bg-cyan-950/90 text-cyan-300 border border-cyan-500/80 shadow-md ring-1 ring-cyan-400/40'
                : 'text-cyan-400/90 hover:text-cyan-300 hover:bg-cyan-950/30 border border-cyan-900/40'
            }`}
          >
            <FileText className="w-3.5 h-3.5 text-cyan-400" />
            <span>★ MÓDULO 57 CASTELLANO (photonic_rap57_castellano.py) ★</span>
          </button>

          {/* Module 58 Ethics */}
          <button
            onClick={() => setActiveTab('ethics_58')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'ethics_58'
                ? 'bg-cyan-950/90 text-cyan-300 border border-cyan-500/80 shadow-md ring-1 ring-cyan-400/40'
                : 'text-cyan-400/90 hover:text-cyan-300 hover:bg-cyan-950/30 border border-cyan-900/40'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
            <span>★ MODULE 58 ETHICS GATEWAY (photonic_ethics_58.py) ★</span>
          </button>

          {/* Módulo Fonético 7+5 */}
          <button
            onClick={() => setActiveTab('photonic_phonetic_7_5')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'photonic_phonetic_7_5'
                ? 'bg-cyan-950/90 text-cyan-300 border border-cyan-500/80 shadow-md ring-1 ring-cyan-400/40'
                : 'text-cyan-400/90 hover:text-cyan-300 hover:bg-cyan-950/30 border border-cyan-900/40'
            }`}
          >
            <Waves className="w-3.5 h-3.5 text-cyan-400" />
            <span>★ MÓDULO FONÉTICO 7+5 (photonic_phonetic_7_5.py) ★</span>
          </button>

          {/* Motor Articulado Semántico-Filosófico */}
          <button
            onClick={() => setActiveTab('photonic_articulated_semantic_philosophical')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'photonic_articulated_semantic_philosophical'
                ? 'bg-cyan-950/90 text-cyan-300 border border-cyan-500/80 shadow-md ring-1 ring-cyan-400/40'
                : 'text-cyan-400/90 hover:text-cyan-300 hover:bg-cyan-950/30 border border-cyan-900/40'
            }`}
          >
            <FileText className="w-3.5 h-3.5 text-cyan-400" />
            <span>★ ARTICULADO SEMÁNTICO-FILOSÓFICO (photonic_articulated_semantic_philosophical.py) ★</span>
          </button>
        </div>

        {/* Code View */}
        <div className="p-4 overflow-y-auto flex-1 bg-slate-950 text-slate-200 font-mono text-xs leading-relaxed">
          <pre className="whitespace-pre-wrap selection:bg-cyan-900 selection:text-cyan-100">
            {activeContent}
          </pre>
        </div>

      </div>
    </div>
  );
};
