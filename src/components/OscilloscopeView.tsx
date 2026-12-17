import React, { useRef, useEffect } from 'react';
import { ProcessedSignal } from '../types';
import { Activity, SlidersHorizontal } from 'lucide-react';

interface OscilloscopeViewProps {
  signal: ProcessedSignal;
}

export const OscilloscopeView: React.FC<OscilloscopeViewProps> = ({ signal }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const centerY = height / 2;

    ctx.clearRect(0, 0, width, height);

    // Dark grid
    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += 25) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Zero line
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(width, centerY);
    ctx.stroke();

    const n = signal.bufA.length;
    if (n === 0) return;

    const step = Math.max(1, Math.floor(n / width));

    // Trace 1: Raw Input Audio Signal (Green)
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 1.5;
    ctx.beginPath();

    for (let x = 0; x < width; x++) {
      const idx = x * step;
      if (idx < n) {
        const val = signal.bufA[idx];
        const y = centerY - val * (centerY - 15);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
    }
    ctx.stroke();

    // Trace 2: Photonic IQ Magnitude Output (Cyan)
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.shadowColor = '#0284c7';
    ctx.shadowBlur = 6;
    ctx.beginPath();

    for (let x = 0; x < width; x++) {
      const idx = x * step;
      if (idx < n) {
        const val = signal.iqMagnitude[idx];
        const y = centerY - val * (centerY - 15);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
    }
    ctx.stroke();
    ctx.shadowBlur = 0;

  }, [signal]);

  return (
    <div id="oscilloscope-container" className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg flex flex-col gap-3">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-emerald-400" />
          <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
            Time-Domain Oscilloscope
          </h2>
        </div>
        <div className="flex items-center gap-3 text-xs font-mono">
          <div className="flex items-center gap-1.5 text-emerald-400">
            <span className="w-2.5 h-1 bg-emerald-400 rounded-full" />
            <span>Raw Input</span>
          </div>
          <div className="flex items-center gap-1.5 text-cyan-400">
            <span className="w-2.5 h-1 bg-cyan-400 rounded-full" />
            <span>Photonic Output</span>
          </div>
        </div>
      </div>

      <div className="relative w-full h-[150px] rounded-xl overflow-hidden border border-slate-800 bg-slate-950">
        <canvas
          ref={canvasRef}
          width={580}
          height={150}
          className="w-full h-full block"
        />
      </div>
    </div>
  );
};
