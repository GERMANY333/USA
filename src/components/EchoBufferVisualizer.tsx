import React from 'react';
import { PhotonicParams } from '../types';
import { Radio, RotateCw, Sparkles, Volume2 } from 'lucide-react';

interface EchoBufferVisualizerProps {
  params: PhotonicParams;
  onUpdateParams: (newParams: Partial<PhotonicParams>) => void;
}

export const EchoBufferVisualizer: React.FC<EchoBufferVisualizerProps> = ({ params, onUpdateParams }) => {
  return (
    <div id="echo-visualizer-container" className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg flex flex-col gap-3">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <div className="flex items-center gap-2">
          <Radio className="w-4 h-4 text-indigo-400" />
          <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
            Dual Echo Buffer ({params.echoDelaySec}s Retours = {params.echoDelaySec * 2}s Mirror)
          </h2>
        </div>
        <span className="text-xs font-mono text-indigo-300 bg-indigo-950 border border-indigo-800 px-2 py-0.5 rounded-md">
          40x40 Mirror Space
        </span>
      </div>

      {/* Buffer Tap Schematics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        
        {/* Retour 1 */}
        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <RotateCw className="w-4 h-4 text-cyan-400 animate-spin" style={{ animationDuration: '6s' }} />
              <span className="text-xs font-bold text-slate-200">Retour 1 Buffer</span>
            </div>
            <span className="text-xs font-mono text-cyan-400 font-bold">{params.echoDelaySec}s Delay</span>
          </div>

          <div className="flex items-center justify-between bg-slate-900 p-2 rounded-lg text-xs font-mono">
            <span className="text-slate-400">Decay Factor 1 (d<sub>1</sub>)</span>
            <span className="text-cyan-300 font-bold">{params.echoDecay1}</span>
          </div>

          <input
            type="range"
            min="0.0"
            max="1.0"
            step="0.05"
            value={params.echoDecay1}
            onChange={(e) => onUpdateParams({ echoDecay1: parseFloat(e.target.value) })}
            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
          />
        </div>

        {/* Retour 2 */}
        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <RotateCw className="w-4 h-4 text-purple-400 animate-spin" style={{ animationDuration: '10s' }} />
              <span className="text-xs font-bold text-slate-200">Retour 2 Buffer</span>
            </div>
            <span className="text-xs font-mono text-purple-400 font-bold">{params.echoDelaySec * 2}s Mirror</span>
          </div>

          <div className="flex items-center justify-between bg-slate-900 p-2 rounded-lg text-xs font-mono">
            <span className="text-slate-400">Decay Factor 2 (d<sub>2</sub>)</span>
            <span className="text-purple-300 font-bold">{params.echoDecay2}</span>
          </div>

          <input
            type="range"
            min="0.0"
            max="1.0"
            step="0.05"
            value={params.echoDecay2}
            onChange={(e) => onUpdateParams({ echoDecay2: parseFloat(e.target.value) })}
            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-400"
          />
        </div>

      </div>

      {/* Global Echo Feedback */}
      <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center justify-between gap-4">
        <div className="flex flex-col">
          <span className="text-xs font-bold text-slate-200">Echo Feedback Coupling</span>
          <span className="text-[10px] text-slate-500 font-mono">Realignment factor inside delay line (0.3 default)</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono text-indigo-300 font-bold">{params.echoFeedback}</span>
          <input
            type="range"
            min="0.0"
            max="0.8"
            step="0.05"
            value={params.echoFeedback}
            onChange={(e) => onUpdateParams({ echoFeedback: parseFloat(e.target.value) })}
            className="w-32 h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-400"
          />
        </div>
      </div>
    </div>
  );
};
