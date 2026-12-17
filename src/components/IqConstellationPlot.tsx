import React, { useRef, useEffect } from 'react';
import { ProcessedSignal } from '../types';
import { Activity, Compass, Gauge } from 'lucide-react';

interface IqConstellationPlotProps {
  signal: ProcessedSignal;
}

export const IqConstellationPlot: React.FC<IqConstellationPlotProps> = ({ signal }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(centerX, centerY) - 25;

    ctx.clearRect(0, 0, width, height);

    // Dark background
    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, width, height);

    // Polar Grid Circles
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    [0.25, 0.5, 0.75, 1.0].forEach((r) => {
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius * r, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Crosshairs (I and Q axes)
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.5;

    // I Axis (Horizontal)
    ctx.beginPath();
    ctx.moveTo(15, centerY);
    ctx.lineTo(width - 15, centerY);
    ctx.stroke();

    // Q Axis (Vertical)
    ctx.beginPath();
    ctx.moveTo(centerX, 15);
    ctx.lineTo(centerX, height - 15);
    ctx.stroke();

    // Axis Labels
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px monospace';
    ctx.fillText('+I (In-Phase)', width - 60, centerY - 6);
    ctx.fillText('+Q (Quadrature)', centerX + 6, 20);

    // Find max value to scale points inside unit circle
    let maxR = 0;
    const n = signal.iqReal.length;
    for (let i = 0; i < n; i++) {
      const mag = signal.iqMagnitude[i];
      if (mag > maxR) maxR = mag;
    }
    const scale = maxR > 0 ? radius / maxR : radius;

    // Draw IQ Trajectory Path
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)'; // Cyan trail
    ctx.lineWidth = 1;
    ctx.beginPath();

    const sampleStep = Math.max(1, Math.floor(n / 800));

    for (let i = 0; i < n; i += sampleStep) {
      const x = centerX + signal.iqReal[i] * scale;
      const y = centerY - signal.iqImag[i] * scale; // Invert Y for canvas

      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.stroke();

    // Draw IQ Point cloud
    ctx.shadowBlur = 6;
    ctx.shadowColor = '#38bdf8';
    for (let i = 0; i < n; i += sampleStep) {
      const x = centerX + signal.iqReal[i] * scale;
      const y = centerY - signal.iqImag[i] * scale;

      const phase = signal.iqPhase[i];
      // Color hue based on phase angle
      const hue = ((phase + Math.PI) / (2 * Math.PI)) * 360;

      ctx.fillStyle = `hsla(${hue}, 90%, 65%, 0.8)`;
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
  }, [signal]);

  return (
    <div id="iq-constellation-container" className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg flex flex-col gap-3">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <div className="flex items-center gap-2">
          <Compass className="w-4 h-4 text-cyan-400" />
          <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
            SDR I/Q Constellation Diagram
          </h2>
        </div>
        <span className="text-xs font-mono text-cyan-300 bg-cyan-950 border border-cyan-800 px-2 py-0.5 rounded-md">
          Complex Phase Plane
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

      {/* Real-Time Metrics */}
      <div className="grid grid-cols-2 gap-2 text-xs font-mono">
        <div className="bg-slate-950 p-2 rounded-lg border border-slate-800 flex flex-col gap-0.5">
          <span className="text-[10px] text-slate-500 uppercase">PAPR (Power Ratio)</span>
          <span className="text-sm font-bold text-teal-300">{signal.paprDb.toFixed(2)} dB</span>
        </div>
        <div className="bg-slate-950 p-2 rounded-lg border border-slate-800 flex flex-col gap-0.5">
          <span className="text-[10px] text-slate-500 uppercase">EVM Floor</span>
          <span className="text-sm font-bold text-indigo-300">{signal.evmDb.toFixed(1)} dB</span>
        </div>
      </div>
    </div>
  );
};
