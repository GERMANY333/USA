import React, { useRef, useEffect } from 'react';
import { ProcessedSignal } from '../types';
import { Cpu, RefreshCw } from 'lucide-react';

interface FeedbackCore16x16Props {
  signal: ProcessedSignal;
  coreWeight: number;
}

export const FeedbackCore16x16: React.FC<FeedbackCore16x16Props> = ({ signal, coreWeight }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const grid = signal.core16x16;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !grid) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 16;
    const cellSize = canvas.width / size;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    let maxVal = 0;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const v = Math.abs(grid[r][c]);
        if (v > maxVal) maxVal = v;
      }
    }
    const norm = maxVal > 0 ? maxVal : 1;

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const val = grid[r][c];
        const absVal = Math.abs(val) / norm;

        // Color: green for positive, violet/magenta for negative
        if (val >= 0) {
          ctx.fillStyle = `rgba(34, 197, 94, ${0.15 + absVal * 0.85})`;
        } else {
          ctx.fillStyle = `rgba(168, 85, 247, ${0.15 + absVal * 0.85})`;
        }
        ctx.fillRect(c * cellSize + 1, r * cellSize + 1, cellSize - 2, cellSize - 2);
      }
    }

    // Grid lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= size; i++) {
      const pos = i * cellSize;
      ctx.beginPath();
      ctx.moveTo(pos, 0);
      ctx.lineTo(pos, canvas.height);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, pos);
      ctx.lineTo(canvas.width, pos);
      ctx.stroke();
    }
  }, [grid]);

  return (
    <div id="feedback-16x16-container" className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg flex flex-col gap-3">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4 text-indigo-400" />
          <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
            16x16 Coupled Feedback Core
          </h2>
        </div>
        <span className="text-xs font-mono text-indigo-300 bg-indigo-950 border border-indigo-800 px-2 py-0.5 rounded-md">
          Weight w = {coreWeight}
        </span>
      </div>

      <div className="relative aspect-square w-full max-w-[280px] mx-auto rounded-xl overflow-hidden border border-slate-800 bg-slate-950">
        <canvas
          ref={canvasRef}
          width={280}
          height={280}
          className="w-full h-full block"
        />
      </div>

      <div className="text-[11px] font-mono text-slate-400 bg-slate-950 p-2 rounded-lg border border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
          <span>+ Positive Interference</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-purple-500 inline-block" />
          <span>- Negative Phase</span>
        </div>
      </div>
    </div>
  );
};
