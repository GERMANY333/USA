import React, { useState } from 'react';
import { PhotonicParams, WaveformType, IqFormat } from '../types';
import { Sliders, Zap, Radio, Activity, RefreshCw } from 'lucide-react';

interface ControlPanelProps {
  params: PhotonicParams;
  onUpdateParams: (newParams: Partial<PhotonicParams>) => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({ params, onUpdateParams }) => {
  const [activeTab, setActiveTab] = useState<'signal' | 'laser' | 'sdr'>('signal');

  return (
    <div id="control-panel-container" className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg flex flex-col gap-4">
      {/* Tabs */}
      <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
        <button
          onClick={() => setActiveTab('signal')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            activeTab === 'signal'
              ? 'bg-slate-800 text-cyan-300 shadow-sm border border-slate-700'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          <span>1. Audio Signal</span>
        </button>

        <button
          onClick={() => setActiveTab('laser')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            activeTab === 'laser'
              ? 'bg-slate-800 text-indigo-300 shadow-sm border border-slate-700'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Zap className="w-3.5 h-3.5" />
          <span>2. MZI Laser Optics</span>
        </button>

        <button
          onClick={() => setActiveTab('sdr')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            activeTab === 'sdr'
              ? 'bg-slate-800 text-teal-300 shadow-sm border border-slate-700'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Radio className="w-3.5 h-3.5" />
          <span>3. SDR IQ Parameters</span>
        </button>
      </div>

      {/* Tab 1: Audio Signal Generator */}
      {activeTab === 'signal' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Signal A */}
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-cyan-400 uppercase">Primary Tone (f<sub>1</sub>)</span>
              <span className="text-xs font-mono font-bold text-slate-200">{params.freqA} Hz</span>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-mono text-slate-500">Frequency (Hz)</label>
              <input
                type="range"
                min="100"
                max="2000"
                step="10"
                value={params.freqA}
                onChange={(e) => onUpdateParams({ freqA: parseFloat(e.target.value) })}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-mono text-slate-500">Waveform Type</label>
              <select
                value={params.waveTypeA}
                onChange={(e) => onUpdateParams({ waveTypeA: e.target.value as WaveformType })}
                className="bg-slate-900 border border-slate-800 text-xs text-slate-200 rounded-lg p-1.5 focus:outline-none focus:ring-1 focus:ring-cyan-500 font-mono"
              >
                <option value="sine">Sine Wave</option>
                <option value="square">Square Wave</option>
                <option value="sawtooth">Sawtooth Wave</option>
                <option value="triangle">Triangle Wave</option>
                <option value="chirp">Chirp Sweep</option>
                <option value="noise">White Noise</option>
              </select>
            </div>
          </div>

          {/* Signal B */}
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-indigo-400 uppercase">Harmonic Tone (f<sub>2</sub>)</span>
              <span className="text-xs font-mono font-bold text-slate-200">{params.freqB} Hz</span>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-mono text-slate-500">Frequency (Hz)</label>
              <input
                type="range"
                min="200"
                max="4000"
                step="20"
                value={params.freqB}
                onChange={(e) => onUpdateParams({ freqB: parseFloat(e.target.value) })}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-400"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-mono text-slate-500">Waveform Type</label>
              <select
                value={params.waveTypeB}
                onChange={(e) => onUpdateParams({ waveTypeB: e.target.value as WaveformType })}
                className="bg-slate-900 border border-slate-800 text-xs text-slate-200 rounded-lg p-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
              >
                <option value="sine">Sine Wave</option>
                <option value="square">Square Wave</option>
                <option value="sawtooth">Sawtooth Wave</option>
                <option value="triangle">Triangle Wave</option>
                <option value="chirp">Chirp Sweep</option>
                <option value="noise">White Noise</option>
              </select>
            </div>
          </div>

          {/* Duration & Sample Rate */}
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center justify-between gap-4 md:col-span-2">
            <div className="flex flex-col gap-1 flex-1">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-400">Duration</span>
                <span className="text-amber-300 font-bold">{params.duration} s</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="5.0"
                step="0.5"
                value={params.duration}
                onChange={(e) => onUpdateParams({ duration: parseFloat(e.target.value) })}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
              />
            </div>

            <div className="flex flex-col gap-1 flex-1">
              <label className="text-[10px] font-mono text-slate-500">Sample Rate (Hz)</label>
              <select
                value={params.sampleRate}
                onChange={(e) => onUpdateParams({ sampleRate: parseInt(e.target.value, 10) })}
                className="bg-slate-900 border border-slate-800 text-xs text-slate-200 rounded-lg p-1.5 focus:outline-none font-mono"
              >
                <option value={44100}>44,100 Hz (CD Audio)</option>
                <option value={48000}>48,000 Hz (Pro Audio)</option>
                <option value={192000}>192,000 Hz (Wideband SDR)</option>
              </select>
            </div>
          </div>

        </div>
      )}

      {/* Tab 2: MZI Laser Optics */}
      {activeTab === 'laser' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Laser Wavelength */}
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-pink-400">Laser Wavelength (&lambda;)</span>
              <span className="text-xs font-mono font-bold text-slate-200">{params.laserWavelengthNm} nm</span>
            </div>

            <input
              type="range"
              min="400"
              max="1600"
              step="10"
              value={params.laserWavelengthNm}
              onChange={(e) => onUpdateParams({ laserWavelengthNm: parseFloat(e.target.value) })}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-pink-400"
            />
            
            <div className="flex justify-between text-[10px] font-mono text-slate-500">
              <span>400nm (Violet)</span>
              <span>532nm (Green)</span>
              <span>1550nm (Telecom IR)</span>
            </div>
          </div>

          {/* Internal Phase Shift */}
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-cyan-400">Internal Phase (&phi;<sub>int</sub>)</span>
              <span className="text-xs font-mono font-bold text-slate-200">
                {(params.mziInternalPhase / Math.PI).toFixed(2)} &pi; rad
              </span>
            </div>

            <input
              type="range"
              min="0"
              max={Math.PI * 2}
              step="0.05"
              value={params.mziInternalPhase}
              onChange={(e) => onUpdateParams({ mziInternalPhase: parseFloat(e.target.value) })}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
            />
          </div>

          {/* External Phase Shift */}
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-purple-400">External Phase (&phi;<sub>ext</sub>)</span>
              <span className="text-xs font-mono font-bold text-slate-200">
                {(params.mziExternalPhase / Math.PI).toFixed(2)} &pi; rad
              </span>
            </div>

            <input
              type="range"
              min="0"
              max={Math.PI * 2}
              step="0.05"
              value={params.mziExternalPhase}
              onChange={(e) => onUpdateParams({ mziExternalPhase: parseFloat(e.target.value) })}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-400"
            />
          </div>

          {/* Phase Noise Perturbation */}
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-400">Phase Noise Floor</span>
              <span className="text-xs font-mono font-bold text-slate-200">{params.phaseNoiseRad.toFixed(3)} rad</span>
            </div>

            <input
              type="range"
              min="0.00"
              max="0.10"
              step="0.005"
              value={params.phaseNoiseRad}
              onChange={(e) => onUpdateParams({ phaseNoiseRad: parseFloat(e.target.value) })}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
            />
          </div>

        </div>
      )}

      {/* Tab 3: SDR Parameters */}
      {activeTab === 'sdr' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* SDR Carrier Frequency */}
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-teal-400">Carrier Frequency</span>
              <span className="text-xs font-mono font-bold text-slate-200">{params.sdrCarrierFreqMhz} MHz</span>
            </div>

            <input
              type="range"
              min="100"
              max="2400"
              step="1"
              value={params.sdrCarrierFreqMhz}
              onChange={(e) => onUpdateParams({ sdrCarrierFreqMhz: parseFloat(e.target.value) })}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-teal-400"
            />

            <div className="flex justify-between text-[10px] font-mono text-slate-500">
              <span>433 MHz (ISM)</span>
              <span>915 MHz (LoRa)</span>
              <span>2.4 GHz (RF)</span>
            </div>
          </div>

          {/* IQ Binary Output Format */}
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex flex-col gap-3">
            <span className="text-xs font-bold text-indigo-400">IQ File Binary Format</span>

            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 text-xs font-mono text-slate-200 cursor-pointer">
                <input
                  type="radio"
                  name="iqFormat"
                  value="float32"
                  checked={params.iqFormat === 'float32'}
                  onChange={() => onUpdateParams({ iqFormat: 'float32' as IqFormat })}
                  className="accent-indigo-500"
                />
                <span>Float32 (complex64 - GNU Radio default)</span>
              </label>
            </div>

            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 text-xs font-mono text-slate-200 cursor-pointer">
                <input
                  type="radio"
                  name="iqFormat"
                  value="int16"
                  checked={params.iqFormat === 'int16'}
                  onChange={() => onUpdateParams({ iqFormat: 'int16' as IqFormat })}
                  className="accent-indigo-500"
                />
                <span>Int16 Interleaved (HackRF / SDR#)</span>
              </label>
            </div>

            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 text-xs font-mono text-emerald-300 cursor-pointer">
                <input
                  type="radio"
                  name="iqFormat"
                  value="int8_hackrf"
                  checked={params.iqFormat === 'int8_hackrf'}
                  onChange={() => onUpdateParams({ iqFormat: 'int8_hackrf' as IqFormat })}
                  className="accent-emerald-500"
                />
                <span className="flex items-center gap-1.5">
                  <span className="font-semibold text-emerald-400">Int8 HackRF (2 MSPS Nativo)</span>
                  <span className="px-1.5 py-0.2 bg-emerald-950 text-[10px] text-emerald-300 rounded border border-emerald-800">
                    hackrf_transfer -s 2000000
                  </span>
                </span>
              </label>
            </div>
          </div>

        </div>
      )}
    </div>
  );
};
