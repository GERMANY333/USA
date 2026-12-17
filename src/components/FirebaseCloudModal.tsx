import React, { useState } from 'react';
import {
  X,
  Cloud,
  Save,
  Trash2,
  FolderOpen,
  Globe,
  Lock,
  Calendar,
  Check,
  AlertCircle,
  Loader2,
  Database,
  Radio,
  Share2,
  Sparkles
} from 'lucide-react';
import { useFirebase } from '../firebase/FirebaseContext';
import { PhotonicParams } from '../types';
import { PhotonicPreset } from '../firebase/presetsService';
import firebaseConfig from '../../firebase-applet-config.json';

interface FirebaseCloudModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentParams: PhotonicParams;
  onApplyParams: (params: Partial<PhotonicParams>) => void;
}

export const FirebaseCloudModal: React.FC<FirebaseCloudModalProps> = ({
  isOpen,
  onClose,
  currentParams,
  onApplyParams,
}) => {
  const { user, loginWithGoogle, userPresets, publicPresets, savePreset, removePreset } = useFirebase();

  const [activeTab, setActiveTab] = useState<'my_presets' | 'save_current' | 'community'>('my_presets');
  const [presetName, setPresetName] = useState('Mi Configuración Fotónica');
  const [presetDesc, setPresetDesc] = useState('');
  const [presetCategory, setPresetCategory] = useState<'sdr40x40' | 'centros27' | 'hybrid_optical' | 'laser_mzi'>('sdr40x40');
  const [isPublic, setIsPublic] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  if (!isOpen) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setStatusMessage({ text: 'Inicia sesión con Google primero para guardar en Firestore.', type: 'error' });
      return;
    }

    try {
      setIsSaving(true);
      setStatusMessage(null);

      const serializedData = JSON.stringify(currentParams);

      await savePreset({
        name: presetName,
        description: presetDesc,
        category: presetCategory,
        configData: serializedData,
        isPublic
      });

      setStatusMessage({ text: '¡Configuración guardada exitosamente en Firestore!', type: 'success' });
      setActiveTab('my_presets');
    } catch (err: unknown) {
      console.error('Error al guardar preset:', err);
      setStatusMessage({
        text: err instanceof Error ? err.message : 'Error inesperado al guardar en Firestore',
        type: 'error'
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleLoadPreset = (preset: PhotonicPreset) => {
    try {
      const parsed = JSON.parse(preset.configData);
      onApplyParams(parsed);
      setStatusMessage({
        text: `Preset "${preset.name}" cargado en el simulador.`,
        type: 'success'
      });
      setTimeout(() => {
        onClose();
      }, 1000);
    } catch (e) {
      console.error('Error parseando preset:', e);
      setStatusMessage({ text: 'Error al interpretar los datos del preset.', type: 'error' });
    }
  };

  const handleDeletePreset = async (presetId: string, name: string) => {
    if (!window.confirm(`¿Seguro que deseas eliminar el preset "${name}" de Firestore?`)) return;

    try {
      await removePreset(presetId);
      setStatusMessage({ text: `Preset "${name}" eliminado.`, type: 'success' });
    } catch (err) {
      setStatusMessage({
        text: err instanceof Error ? err.message : 'Error al eliminar el preset.',
        type: 'error'
      });
    }
  };

  return (
    <div
      id="firebase-cloud-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in"
    >
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-100">
                  Firebase Cloud Storage • Presets Fotónicos
                </h2>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-950 text-emerald-300 border border-emerald-800">
                  Firestore Conectado
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Sincronización en la nube con Google Cloud y Firestore (europe-west1)
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 px-6 pt-3 border-b border-slate-800 bg-slate-900 text-xs">
          <button
            onClick={() => setActiveTab('my_presets')}
            className={`pb-2.5 px-3 font-semibold transition-all border-b-2 ${
              activeTab === 'my_presets'
                ? 'border-amber-400 text-amber-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Mis Presets ({userPresets.length})
          </button>

          <button
            onClick={() => setActiveTab('save_current')}
            className={`pb-2.5 px-3 font-semibold transition-all border-b-2 ${
              activeTab === 'save_current'
                ? 'border-amber-400 text-amber-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Guardar Configuración Actual
          </button>

          <button
            onClick={() => setActiveTab('community')}
            className={`pb-2.5 px-3 font-semibold transition-all border-b-2 ${
              activeTab === 'community'
                ? 'border-amber-400 text-amber-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Comunidad Pública ({publicPresets.length})
          </button>
        </div>

        {/* Status Toast */}
        {statusMessage && (
          <div
            className={`mx-6 mt-3 px-4 py-2 rounded-lg text-xs flex items-center justify-between gap-2 ${
              statusMessage.type === 'success'
                ? 'bg-emerald-950/80 border border-emerald-700 text-emerald-200'
                : 'bg-red-950/80 border border-red-700 text-red-200'
            }`}
          >
            <div className="flex items-center gap-2">
              {statusMessage.type === 'success' ? (
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              )}
              <span>{statusMessage.text}</span>
            </div>
            <button
              onClick={() => setStatusMessage(null)}
              className="text-slate-400 hover:text-slate-200 text-xs"
            >
              ×
            </button>
          </div>
        )}

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          
          {/* TAB 1: My Presets */}
          {activeTab === 'my_presets' && (
            <div className="space-y-4">
              {!user ? (
                <div className="text-center py-10 px-4 border border-dashed border-slate-700 rounded-xl bg-slate-950/40">
                  <Cloud className="w-10 h-10 text-amber-400/60 mx-auto mb-3" />
                  <h3 className="text-sm font-semibold text-slate-200 mb-1">
                    Inicia sesión para sincronizar tus presets
                  </h3>
                  <p className="text-xs text-slate-400 max-w-md mx-auto mb-4">
                    Conéctate mediante tu cuenta de Google para almacenar y sincronizar tus parámetros
                    fotónicos de 40x40 y 27 centros en la base de datos Firestore.
                  </p>
                  <button
                    onClick={loginWithGoogle}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-md shadow-amber-950/40 transition-all cursor-pointer"
                  >
                    <span>Acceder con Google</span>
                  </button>
                </div>
              ) : userPresets.length === 0 ? (
                <div className="text-center py-10 px-4 border border-dashed border-slate-800 rounded-xl">
                  <Database className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                  <p className="text-xs text-slate-400 mb-3">
                    Aún no tienes configuraciones guardadas en la nube.
                  </p>
                  <button
                    onClick={() => setActiveTab('save_current')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 transition-all cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Guardar la configuración actual</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {userPresets.map((preset) => (
                    <div
                      key={preset.id}
                      className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 hover:border-amber-500/40 transition-all flex flex-col justify-between gap-3 group shadow-sm"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-1.5">
                          <h4 className="text-xs font-bold text-slate-100 group-hover:text-amber-300 transition-colors">
                            {preset.name}
                          </h4>
                          <div className="flex items-center gap-1 shrink-0">
                            {preset.isPublic ? (
                              <span className="flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800" title="Público">
                                <Globe className="w-2.5 h-2.5" /> Público
                              </span>
                            ) : (
                              <span className="flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700" title="Privado">
                                <Lock className="w-2.5 h-2.5" /> Privado
                              </span>
                            )}
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-amber-400 font-mono">
                              {preset.category}
                            </span>
                          </div>
                        </div>

                        {preset.description && (
                          <p className="text-[11px] text-slate-400 line-clamp-2 mb-2">
                            {preset.description}
                          </p>
                        )}

                        <div className="flex items-center gap-1 text-[10px] text-slate-500 font-mono">
                          <Calendar className="w-3 h-3" />
                          <span>{new Date(preset.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                        <button
                          onClick={() => handleLoadPreset(preset)}
                          className="flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 transition-all cursor-pointer"
                        >
                          <FolderOpen className="w-3.5 h-3.5" />
                          <span>Cargar</span>
                        </button>

                        <button
                          onClick={() => handleDeletePreset(preset.id, preset.name)}
                          className="p-1 rounded-md text-slate-500 hover:text-red-400 hover:bg-red-950/30 transition-all cursor-pointer"
                          title="Eliminar de Firestore"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: Save Current Configuration */}
          {activeTab === 'save_current' && (
            <form onSubmit={handleSave} className="space-y-4">
              {!user ? (
                <div className="p-4 rounded-xl bg-amber-950/20 border border-amber-800/40 text-amber-200 text-xs flex items-center justify-between gap-3">
                  <span>Debes iniciar sesión con Google para almacenar en Firebase.</span>
                  <button
                    type="button"
                    onClick={loginWithGoogle}
                    className="px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-bold hover:bg-amber-400 transition-colors"
                  >
                    Acceder
                  </button>
                </div>
              ) : null}

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Nombre del Preset
                </label>
                <input
                  type="text"
                  maxLength={80}
                  value={presetName}
                  onChange={(e) => setPresetName(e.target.value)}
                  placeholder="ej. MZI Resonancia 528Hz & 27 Centros"
                  required
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:ring-1 focus:ring-amber-500 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Descripción (Opcional)
                </label>
                <textarea
                  maxLength={300}
                  rows={2}
                  value={presetDesc}
                  onChange={(e) => setPresetDesc(e.target.value)}
                  placeholder="Detalles sobre longitud de onda, modulación de gravedad o interferencia..."
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:ring-1 focus:ring-amber-500 font-medium"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Categoría
                  </label>
                  <select
                    value={presetCategory}
                    onChange={(e) => setPresetCategory(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:ring-1 focus:ring-amber-500 font-medium"
                  >
                    <option value="sdr40x40">Matriz Fotónica SDR 40x40</option>
                    <option value="centros27">27 Centros de Gravedad + Audio</option>
                    <option value="hybrid_optical">Híbrido Óptico-Acústico</option>
                    <option value="laser_mzi">Interferencia Láser MZI</option>
                  </select>
                </div>

                <div className="flex items-center gap-2 pt-6">
                  <input
                    type="checkbox"
                    id="is-public-checkbox"
                    checked={isPublic}
                    onChange={(e) => setIsPublic(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-700 text-amber-500 focus:ring-amber-400 bg-slate-950 cursor-pointer"
                  />
                  <label htmlFor="is-public-checkbox" className="text-xs text-slate-300 cursor-pointer">
                    Compartir en la Comunidad Pública
                  </label>
                </div>
              </div>

              {/* Current parameter preview pills */}
              <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 text-xs space-y-2">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Parámetros que se guardarán:
                </span>
                <div className="flex flex-wrap gap-2 text-[10px] font-mono">
                  <span className="px-2 py-0.5 rounded bg-slate-800 text-cyan-300">
                    Láser: {currentParams.laserWavelengthNm} nm
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-800 text-emerald-300">
                    MZI: ΔL={currentParams.mziDeltaLUm} µm
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-800 text-indigo-300">
                    Frec A/B: {currentParams.freqA} / {currentParams.freqB} Hz
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-800 text-amber-300">
                    Feedback: {currentParams.coreWeight}x
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-800 text-rose-300">
                    Eco: {currentParams.echoDelaySec}s
                  </span>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="submit"
                  disabled={!user || isSaving}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 disabled:opacity-50 transition-all cursor-pointer shadow-md shadow-amber-950/50"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Guardando en Firestore...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-3.5 h-3.5" />
                      <span>Guardar en Firebase</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* TAB 3: Community Presets */}
          {activeTab === 'community' && (
            <div className="space-y-4">
              {publicPresets.length === 0 ? (
                <div className="text-center py-10 px-4 border border-dashed border-slate-800 rounded-xl">
                  <Globe className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                  <p className="text-xs text-slate-400 mb-1">
                    No hay presets públicos disponibles aún en la comunidad.
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Guarda tu preset marcando "Compartir en la Comunidad Pública" para que otros investigadores puedan explorarlo.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {publicPresets.map((preset) => (
                    <div
                      key={preset.id}
                      className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 hover:border-cyan-500/40 transition-all flex flex-col justify-between gap-3 shadow-sm"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-1.5">
                          <h4 className="text-xs font-bold text-slate-100">
                            {preset.name}
                          </h4>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 font-mono border border-cyan-800">
                            {preset.category}
                          </span>
                        </div>

                        {preset.description && (
                          <p className="text-[11px] text-slate-400 line-clamp-2 mb-2">
                            {preset.description}
                          </p>
                        )}

                        <div className="flex items-center gap-1 text-[10px] text-slate-500 font-mono">
                          <Calendar className="w-3 h-3" />
                          <span>{new Date(preset.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>

                      <div className="flex justify-end pt-2 border-t border-slate-800/80">
                        <button
                          onClick={() => handleLoadPreset(preset)}
                          className="flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-300 border border-cyan-500/40 transition-all cursor-pointer"
                        >
                          <FolderOpen className="w-3.5 h-3.5" />
                          <span>Cargar en Simulador</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>

        {/* Footer info bar */}
        <div className="px-6 py-3 border-t border-slate-800 bg-slate-950 text-[11px] text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-mono text-[10px]">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Proyecto: {firebaseConfig.projectId}</span>
          </div>

          <button
            onClick={onClose}
            className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-colors cursor-pointer"
          >
            Cerrar
          </button>
        </div>

      </div>
    </div>
  );
};
