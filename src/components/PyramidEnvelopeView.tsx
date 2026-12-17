import React from 'react';
import { PhotonicParams } from '../types';
import { Layers, Sliders } from 'lucide-react';

interface PyramidEnvelopeViewProps {
  params: PhotonicParams;
  onUpdateParams: (newParams: Partial<PhotonicParams>) => void;
}

export const PyramidEnvelopeView: React.FC<PyramidEnvelopeViewProps> = ({ params, onUpdateParams }) => {
  const pattern = params.pyramidPattern; // [16, 12, 8, 4]
  const stages = params.pyramidStages;   // [1.0, 0.75, 0.5, 0.25]
  const total = pattern.reduce((a, b) => a + b, 0); // 40

  const handleStageChange = (index: number, val: number) => {
    const newStages = [...stages];
    newStages[index] = val;
    onUpdateParams({ pyramidStages: newStages });
  };

  return (
    <div id="pyramid-envelope-container" className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg flex flex-col gap-3">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-amber-400" />
          <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
            Pyramidal Envelope (16 - 12 - 8 - 4)
          </h2>
        </div>
        <span className="text-xs font-mono text-amber-300 bg-amber-950 border border-amber-800 px-2 py-0.5 rounded-md">
          Sum = {total} Steps
        </span>
      </div>

      {/* Stage Bars Visualizer */}
      <div className="grid grid-cols-4 gap-2">
        {pattern.map((stepCount, idx) => {
          const stageWeight = stages[idx] ?? 1.0;
          const colors = [
            'from-amber-500 to-orange-500',
            'from-cyan-500 to-blue-500',
            'from-indigo-500 to-purple-500',
            'from-emerald-500 to-teal-500',
          ];
          const colorClass = colors[idx % colors.length];

          return (
            <div key={idx} className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-400 font-semibold">Stage {idx + 1}</span>
                <span className="text-amber-400 font-bold">{stepCount} Steps</span>
              </div>

              {/* Bar Fill */}
              <div className="w-full bg-slate-900 h-16 rounded-lg border border-slate-800 relative overflow-hidden flex items-end">
                <div
                  className={`w-full bg-gradient-to-t ${colorClass} transition-all duration-300 rounded-b-md`}
                  style={{ height: `${stageWeight * 100}%` }}
                />
                <span className="absolute inset-0 flex items-center justify-center text-xs font-mono font-bold text-white shadow-sm">
                  {(stageWeight * 100).toFixed(0)}%
                </span>
              </div>

              {/* Weight Slider */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-mono text-slate-500 flex items-center justify-between">
                  <span>Weight</span>
                  <span className="text-slate-300">{stageWeight.toFixed(2)}</span>
                </label>
                <input
                  type="range"
                  min="0.0"
                  max="1.0"
                  step="0.05"
                  value={stageWeight}
                  onChange={(e) => handleStageChange(idx, parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
