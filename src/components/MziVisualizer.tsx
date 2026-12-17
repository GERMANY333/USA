import React, { useRef, useEffect } from 'react';
import { PhotonicParams, ProcessedSignal } from '../types';
import { Zap, Eye, Sliders } from 'lucide-react';

interface MziVisualizerProps {
  params: PhotonicParams;
  signal: ProcessedSignal;
}

export const MziVisualizer: React.FC<MziVisualizerProps> = ({ params, signal }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Get hex wavelength color
  const getWavelengthColor = (nm: number) => {
    if (nm >= 700) return '#f43f5e'; // Telecom IR / Deep Red
    if (nm >= 600) return '#ef4444'; // Bright Red
    if (nm >= 530) return '#22c55e'; // Emerald Green
    if (nm >= 450) return '#3b82f6'; // Royal Blue
    return '#a855f7'; // Violet
  };

  const laserColor = getWavelengthColor(params.laserWavelengthNm);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let offset = 0;

    const render = () => {
      offset += 1.5;
      const width = canvas.width;
      const height = canvas.height;

      ctx.clearRect(0, 0, width, height);

      // Background grid
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1;
      const gridSize = 20;
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Key Nodes Coordinates
      const laserX = 40;
      const laserY = height / 2;

      const bs1X = 140;
      const bs1Y = height / 2;

      const armTopY = 40;
      const armBotY = height - 40;

      const bs2X = 320;
      const bs2Y = height / 2;

      const det1X = width - 40;
      const det1Y = height / 2 - 30;

      const det2X = width - 40;
      const det2Y = height / 2 + 30;

      // Draw Laser Source Box
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = laserColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(laserX - 25, laserY - 20, 50, 40, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = laserColor;
      ctx.font = '10px monospace';
      ctx.fillText('LASER', laserX - 16, laserY - 4);
      ctx.fillText(`${params.laserWavelengthNm}nm`, laserX - 20, laserY + 10);

      // Beam 1: Laser -> BS1
      ctx.strokeStyle = laserColor;
      ctx.lineWidth = 3;
      ctx.shadowColor = laserColor;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(laserX + 25, laserY);
      ctx.lineTo(bs1X, bs1Y);
      ctx.stroke();

      // Pulsing photon animation laser -> BS1
      ctx.fillStyle = '#ffffff';
      for (let p = 0; p < 3; p++) {
        const px = (laserX + 25) + ((offset * 2 + p * 30) % (bs1X - laserX - 25));
        ctx.beginPath();
        ctx.arc(px, laserY, 3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw BS1 (Beam Splitter 1)
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bs1X - 15, bs1Y - 15, 30, 30, 4);
      ctx.fill();
      ctx.stroke();
      // Diagonal mirror line inside BS1
      ctx.strokeStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(bs1X - 12, bs1Y + 12);
      ctx.lineTo(bs1X + 12, bs1Y - 12);
      ctx.stroke();

      ctx.fillStyle = '#94a3b8';
      ctx.fillText('BS1 50/50', bs1X - 22, bs1Y + 28);

      // Arm 1 (Top Modulated Arm): BS1 -> Top Mirror -> BS2
      ctx.strokeStyle = laserColor;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(bs1X, bs1Y);
      ctx.lineTo(bs1X, armTopY);
      ctx.lineTo(bs2X, armTopY);
      ctx.lineTo(bs2X, bs2Y);
      ctx.stroke();

      // Arm 2 (Bottom Reference Arm): BS1 -> Bottom Mirror -> BS2
      ctx.strokeStyle = '#818cf8'; // Indigo reference
      ctx.shadowColor = '#818cf8';
      ctx.beginPath();
      ctx.moveTo(bs1X, bs1Y);
      ctx.lineTo(bs1X, armBotY);
      ctx.lineTo(bs2X, armBotY);
      ctx.lineTo(bs2X, bs2Y);
      ctx.stroke();

      // Modulator cell on Top Arm
      const modX = (bs1X + bs2X) / 2;
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(modX - 30, armTopY - 15, 60, 30, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#22d3ee';
      ctx.font = '9px monospace';
      ctx.fillText('Phase Mod', modX - 24, armTopY - 2);
      ctx.fillText(`φ = ${(params.mziInternalPhase / Math.PI).toFixed(2)}π`, modX - 22, armTopY + 10);

      // Reference Cell on Bottom Arm
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#818cf8';
      ctx.beginPath();
      ctx.roundRect(modX - 30, armBotY - 15, 60, 30, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#a5b4fc';
      ctx.fillText('Reference', modX - 24, armBotY - 2);
      ctx.fillText('Phase π/2', modX - 22, armBotY + 10);

      // Draw BS2 (Beam Splitter 2)
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bs2X - 15, bs2Y - 15, 30, 30, 4);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bs2X - 12, bs2Y - 12);
      ctx.lineTo(bs2X + 12, bs2Y + 12);
      ctx.stroke();

      ctx.fillStyle = '#94a3b8';
      ctx.fillText('BS2 50/50', bs2X - 22, bs2Y + 28);

      // Output beams from BS2 -> Detectors
      ctx.strokeStyle = laserColor;
      ctx.shadowColor = laserColor;
      ctx.beginPath();
      ctx.moveTo(bs2X + 15, bs2Y);
      ctx.lineTo(det1X - 15, det1Y);
      ctx.stroke();

      ctx.strokeStyle = '#c084fc';
      ctx.shadowColor = '#c084fc';
      ctx.beginPath();
      ctx.moveTo(bs2X + 15, bs2Y);
      ctx.lineTo(det2X - 15, det2Y);
      ctx.stroke();

      // Detectors
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.arc(det1X, det1Y, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '10px monospace';
      ctx.fillText('PD1', det1X - 9, det1Y + 3);

      ctx.fillStyle = '#9333ea';
      ctx.beginPath();
      ctx.arc(det2X, det2Y, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillText('PD2', det2X - 9, det2Y + 3);

      // Render Interference Fringe Bar
      const fringeX = width - 110;
      const fringeY = 20;
      const fringeW = 90;
      const fringeH = 30;

      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#334155';
      ctx.fillRect(fringeX, fringeY, fringeW, fringeH);
      ctx.strokeRect(fringeX, fringeY, fringeW, fringeH);

      // Draw real-time fringe stripes
      const phiTotal = params.mziInternalPhase + params.mziExternalPhase;
      for (let fx = 0; fx < fringeW; fx++) {
        const xNorm = fx / fringeW;
        const intensity = 0.5 + 0.5 * Math.cos(20 * Math.PI * xNorm + phiTotal + offset * 0.05);
        ctx.fillStyle = `rgba(34, 211, 238, ${intensity})`;
        ctx.fillRect(fringeX + fx, fringeY, 1, fringeH);
      }
      ctx.fillStyle = '#94a3b8';
      ctx.font = '9px monospace';
      ctx.fillText('Fringe Pattern', fringeX + 5, fringeY - 5);

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [params, laserColor]);

  return (
    <div id="mzi-visualizer-container" className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg flex flex-col gap-3">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-cyan-400" />
          <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
            Mach-Zehnder Optical Interferometer (MZI)
          </h2>
        </div>
        <div className="flex items-center gap-3 text-xs font-mono text-slate-400">
          <div>
            I<sub>1</sub> = <span className="text-cyan-300 font-bold">{signal.mziOut1Intensity.toFixed(3)}</span>
          </div>
          <div>
            I<sub>2</sub> = <span className="text-purple-300 font-bold">{signal.mziOut2Intensity.toFixed(3)}</span>
          </div>
        </div>
      </div>

      {/* Interactive Schematic Canvas */}
      <div className="relative w-full overflow-hidden rounded-xl bg-slate-950 border border-slate-800/80">
        <canvas
          ref={canvasRef}
          width={580}
          height={200}
          className="w-full h-[200px] object-contain display-block"
        />
      </div>

      {/* Optical Field Equation Footnote */}
      <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 bg-slate-950/60 p-2 rounded-lg border border-slate-800">
        <div>
          <span className="text-slate-500">Field Equation:</span>{' '}
          <span className="text-cyan-300">E<sub>out</sub> = &#189;(E<sub>in</sub> &bull; e<sup>i&phi;<sub>int</sub></sup> + i &bull; E<sub>ref</sub>) &bull; e<sup>i&phi;<sub>ext</sub></sup></span>
        </div>
        <div className="text-emerald-400 font-semibold">
          Laser Beam: {params.laserPowerMw} mW
        </div>
      </div>
    </div>
  );
};
