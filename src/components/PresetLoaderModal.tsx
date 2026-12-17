import React, { useState, useRef } from 'react';
import { PhotonicParams } from '../types';
import { PRESETS } from '../engine/presets';
import { X, CheckCircle, Image as ImageIcon, Music, Play, Upload, Sliders } from 'lucide-react';

interface PresetLoaderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyPreset: (presetId: string) => void;
  onUploadMedia?: (file: File, type: 'image' | 'audio') => void;
}

export const PresetLoaderModal: React.FC<PresetLoaderModalProps> = ({
  isOpen,
  onClose,
  onApplyPreset,
  onUploadMedia,
}) => {
  const [selectedOption, setSelectedOption] = useState<string>('default_40x40');
  const [uploadedFile, setUploadedFile] = useState<{ name: string; type: 'image' | 'audio'; url: string } | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const presetOptions = [
    { id: 'default_40x40', label: 'Motor Híbrido 40x40 (Standard) (Original Python)' },
    { id: 'telecom_1550nm', label: '1550nm Telecom MZI Modulator (Infrared Optical)' },
    { id: 'deep_echo_40s', label: '2x20s Deep Mirror Resonance Cavity (Acoustic Echo)' },
    { id: 'sdr_chirp_radar', label: 'Wideband SDR Chirp Radar IQ (RF Radar)' },
    { id: 'quantum_fringe', label: 'Quantum Interferometric Fringe (Laser Physics)' },
    { id: 'biophotonic_26nodes', label: 'Arreglo Dual 26 Centros Gravitacionales (528 Hz) (26-Node Bio-Photonic)' },
    { id: 'neutrino_gravitational', label: 'Modulador Gravitacional de Neutrinos (3 Sabores - 1024/4096)' },
    { id: 'upload_image', label: 'Cargar Imagen (Entrada de Imagen)' },
    { id: 'upload_audio', label: 'Cargar Sonido (Entrada de Audio)' },
  ];

  const handleOptionChange = (id: string) => {
    setSelectedOption(id);
    setStatusMessage(null);

    if (id === 'upload_image') {
      if (imageInputRef.current) imageInputRef.current.click();
    } else if (id === 'upload_audio') {
      if (audioInputRef.current) audioInputRef.current.click();
    }
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setUploadedFile({ name: file.name, type: 'image', url });
      setStatusMessage(`Imagen cargada: ${file.name}`);
      if (onUploadMedia) onUploadMedia(file, 'image');
    }
  };

  const handleAudioFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setUploadedFile({ name: file.name, type: 'audio', url });
      setStatusMessage(`Audio cargado: ${file.name}`);
      if (onUploadMedia) onUploadMedia(file, 'audio');
    }
  };

  const handleExecute = () => {
    if (selectedOption === 'upload_image' || selectedOption === 'upload_audio') {
      if (uploadedFile) {
        setStatusMessage(`[OK] Procesando archivo externo: ${uploadedFile.name}`);
        setTimeout(() => {
          onClose();
        }, 1200);
      } else {
        setStatusMessage(`Por favor selecciona un archivo de ${selectedOption === 'upload_image' ? 'imagen' : 'audio'}.`);
      }
    } else {
      const foundPreset = PRESETS.find((p) => p.id === selectedOption);
      if (foundPreset) {
        onApplyPreset(foundPreset.id);
        setStatusMessage(`[OK] Cargando preset interno: ${foundPreset.name}`);
        setTimeout(() => {
          onClose();
        }, 900);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      
      {/* Hidden File Inputs */}
      <input
        type="file"
        ref={imageInputRef}
        accept="image/*"
        onChange={handleImageFileChange}
        className="hidden"
      />
      <input
        type="file"
        ref={audioInputRef}
        accept="audio/*"
        onChange={handleAudioFileChange}
        className="hidden"
      />

      {/* Modal Dialog (480x520 geometry ratio styling) */}
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-[480px] shadow-2xl flex flex-col overflow-hidden">
        
        {/* Tkinter Style Header */}
        <div className="bg-slate-950 border-b border-slate-800 px-5 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              Photonic SDR Studio - Load Preset
            </h2>
            <p className="text-xs text-slate-400">Selecciona un preset o carga un archivo multimedia</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-slate-100 transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Preset Selector Radio List */}
        <div className="p-5 flex flex-col gap-2.5 max-h-[360px] overflow-y-auto">
          {presetOptions.map((opt) => (
            <label
              key={opt.id}
              onClick={() => handleOptionChange(opt.id)}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl border text-xs font-mono font-medium transition-all cursor-pointer ${
                selectedOption === opt.id
                  ? 'bg-cyan-950/80 border-cyan-600 text-cyan-200 shadow-sm'
                  : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:bg-slate-800/80'
              }`}
            >
              <input
                type="radio"
                name="presetSelection"
                value={opt.id}
                checked={selectedOption === opt.id}
                onChange={() => handleOptionChange(opt.id)}
                className="accent-cyan-500 cursor-pointer"
              />
              <span className="flex-1 truncate">{opt.label}</span>
              {opt.id.includes('upload') && (
                <Upload className="w-3.5 h-3.5 text-cyan-400 opacity-80" />
              )}
            </label>
          ))}
        </div>

        {/* Uploaded File Banner */}
        {uploadedFile && (
          <div className="mx-5 mb-3 p-3 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between text-xs font-mono">
            <div className="flex items-center gap-2 truncate">
              {uploadedFile.type === 'image' ? (
                <ImageIcon className="w-4 h-4 text-pink-400" />
              ) : (
                <Music className="w-4 h-4 text-emerald-400" />
              )}
              <span className="text-slate-200 truncate">{uploadedFile.name}</span>
            </div>
            <span className="text-[10px] text-cyan-400 font-bold uppercase">{uploadedFile.type}</span>
          </div>
        )}

        {/* Status Message Output */}
        {statusMessage && (
          <div className="mx-5 mb-3 px-3 py-1.5 rounded bg-cyan-950/90 border border-cyan-800 text-cyan-300 text-xs font-mono text-center animate-fadeIn">
            {statusMessage}
          </div>
        )}

        {/* Footer Action Button */}
        <div className="bg-slate-950 border-t border-slate-800 px-5 py-3.5 flex items-center justify-end">
          <button
            onClick={handleExecute}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs shadow-lg shadow-cyan-950 transition-all cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Ejecutar Selección</span>
          </button>
        </div>

      </div>

    </div>
  );
};
