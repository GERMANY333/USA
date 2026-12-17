import React from 'react';
import { Zap, Radio, Cpu, RefreshCw, Play, Square, Download, Code, Sparkles, Volume2, VolumeX, FolderOpen, Package, FileText, Keyboard } from 'lucide-react';
import { PRESETS } from '../engine/presets';
import { PhotonicParams } from '../types';
import { FirebaseAuthButton } from './FirebaseAuthButton';

interface HeaderProps {
  params: PhotonicParams;
  onUpdateParams: (newParams: Partial<PhotonicParams>) => void;
  onApplyPreset: (presetId: string) => void;
  onOpenPresetModal: () => void;
  onOpenCloudModal: () => void;
  isPlayingAudio: boolean;
  onToggleAudio: () => void;
  onExportIq: () => void;
  onExportWav: () => void;
  onExportAllTxt: () => void;
  onOpenCodeModal: () => void;
  onReset: () => void;
  onOpenShortcutsModal?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  params,
  onApplyPreset,
  onOpenPresetModal,
  onOpenCloudModal,
  isPlayingAudio,
  onToggleAudio,
  onExportIq,
  onExportWav,
  onExportAllTxt,
  onOpenCodeModal,
  onReset,
  onOpenShortcutsModal,
}) => {
  // Laser wavelength color generator
  const getLaserColorHex = (nm: number) => {
    if (nm >= 700) return '#ec4899'; // Telecom Infrared / Magenta Glow
    if (nm >= 600) return '#ef4444'; // Red laser
    if (nm >= 500) return '#22c55e'; // Green laser
    if (nm >= 400) return '#a855f7'; // Violet laser
    return '#3b82f6';
  };

  const laserColor = getLaserColorHex(params.laserWavelengthNm);

  return (
    <header id="header-bar" className="bg-slate-900 border-b border-slate-800 text-slate-100 px-4 py-3 sticky top-0 z-40 shadow-xl backdrop-blur-md bg-opacity-95">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
        
        {/* Brand / Title */}
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center p-2.5 rounded-xl bg-slate-800 border border-slate-700 shadow-inner">
            <Zap className="w-6 h-6 text-cyan-400 animate-pulse" />
            <span
              className="absolute -top-1 -right-1 w-3 h-3 rounded-full animate-ping"
              style={{ backgroundColor: laserColor }}
            />
            <span
              className="absolute -top-1 -right-1 w-3 h-3 rounded-full"
              style={{ backgroundColor: laserColor }}
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight bg-gradient-to-r from-cyan-400 via-teal-300 to-indigo-300 bg-clip-text text-transparent">
                Photonic SDR Studio
              </h1>
              <span className="px-2 py-0.5 text-xs font-mono font-semibold rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800">
                40x40 MZI Engine
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Laser Interference • Palindromic 40x40 • 20s Dual Echo • IQ SDR Emission
            </p>
          </div>
        </div>

        {/* Live Status Badges */}
        <div className="hidden lg:flex items-center gap-3 text-xs font-mono">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800/80 border border-slate-700/60">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: laserColor }} />
            <span className="text-slate-300">Laser:</span>
            <span className="text-cyan-300 font-bold">{params.laserWavelengthNm} nm</span>
          </div>

          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800/80 border border-slate-700/60">
            <Cpu className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-slate-300">Matrix:</span>
            <span className="text-emerald-300 font-bold">40x40 (16x16 Core)</span>
          </div>

          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800/80 border border-slate-700/60">
            <Radio className="w-3.5 h-3.5 text-indigo-400" />
            <span className="text-slate-300">Echo:</span>
            <span className="text-indigo-300 font-bold">{params.echoDelaySec}s Dual</span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 flex-wrap justify-end w-full md:w-auto">
          {/* Firebase Authentication & Cloud Storage Button */}
          <FirebaseAuthButton onOpenCloudModal={onOpenCloudModal} />

          {/* Preset Selector Button (Tkinter Studio Modal) */}
          <button
            id="open-preset-modal-btn"
            onClick={onOpenPresetModal}
            title="Abrir Presets [Atajo: P]"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-950 border border-cyan-800 hover:bg-cyan-900 text-cyan-300 transition-all cursor-pointer shadow-sm group"
          >
            <FolderOpen className="w-3.5 h-3.5 text-cyan-400" />
            <span>Load Preset...</span>
            <kbd className="hidden sm:inline-block px-1.5 py-0.2 text-[10px] font-mono bg-cyan-900/60 border border-cyan-700/50 rounded text-cyan-200">
              P
            </kbd>
          </button>

          {/* Preset Quick Dropdown */}
          <div className="relative">
            <select
              id="preset-selector"
              onChange={(e) => onApplyPreset(e.target.value)}
              defaultValue="default_40x40"
              className="bg-slate-800 border border-slate-700 hover:border-slate-600 text-xs text-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-cyan-500 font-medium cursor-pointer"
            >
              <option value="" disabled>Presets...</option>
              {PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.badge})
                </option>
              ))}
            </select>
          </div>

          {/* Audio Toggle */}
          <button
            id="audio-toggle-btn"
            onClick={onToggleAudio}
            title="Alternar Reproducción de Audio [Atajo: Barra Espaciadora]"
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              isPlayingAudio
                ? 'bg-amber-500 text-slate-950 hover:bg-amber-400 shadow-md shadow-amber-950 ring-1 ring-amber-300'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
            }`}
          >
            {isPlayingAudio ? (
              <>
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>Stop Audio</span>
                <kbd className="hidden sm:inline-block px-1.5 py-0.2 text-[10px] font-mono bg-amber-600 text-slate-950 rounded font-bold">
                  Space
                </kbd>
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
                <span>Play Audio</span>
                <kbd className="hidden sm:inline-block px-1.5 py-0.2 text-[10px] font-mono bg-slate-900 border border-slate-600 text-slate-300 rounded font-bold">
                  Space
                </kbd>
              </>
            )}
          </button>

          {/* Export IQ */}
          <button
            id="export-iq-btn"
            onClick={onExportIq}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white shadow-md shadow-cyan-950 transition-all cursor-pointer"
            title="Download .iq binary file for GNU Radio / HackRF"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export IQ (.iq)</span>
          </button>

          {/* Export All in One .txt */}
          <button
            id="export-all-txt-header-btn"
            onClick={onExportAllTxt}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-md shadow-emerald-950 transition-all cursor-pointer border border-emerald-400/30"
            title="Descargar todos los scripts, algoritmos y fórmulas en un único archivo de texto (.txt)"
          >
            <Package className="w-3.5 h-3.5 text-emerald-100" />
            <span>Descargar Todo (.txt)</span>
          </button>

          {/* Python Code Modal */}
          <button
            id="view-code-btn"
            onClick={onOpenCodeModal}
            title="Ver Scripts Python / SDR [Atajo: C]"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all cursor-pointer"
          >
            <Code className="w-3.5 h-3.5 text-teal-400" />
            <span>Python / SDR</span>
            <kbd className="hidden sm:inline-block px-1.5 py-0.2 text-[10px] font-mono bg-slate-900 border border-slate-600 text-slate-300 rounded">
              C
            </kbd>
          </button>

          {/* Reset */}
          <button
            id="reset-engine-btn"
            onClick={onReset}
            className="flex items-center gap-1 p-1.5 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 border border-slate-700 transition-all cursor-pointer"
            title="Restablecer parámetros a valores por defecto [Atajo: R]"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <kbd className="hidden sm:inline-block px-1 py-0.2 text-[10px] font-mono bg-slate-900 border border-slate-700 text-slate-300 rounded">
              R
            </kbd>
          </button>

          {/* Keyboard Shortcuts Trigger Button */}
          {onOpenShortcutsModal && (
            <button
              id="shortcuts-help-btn"
              onClick={onOpenShortcutsModal}
              className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-cyan-300 border border-slate-700 transition-all cursor-pointer"
              title="Atajos de teclado [Atajo: ?]"
              aria-label="Ver atajos de teclado"
            >
              <Keyboard className="w-4 h-4" />
            </button>
          )}
        </div>

      </div>
    </header>
  );
};
