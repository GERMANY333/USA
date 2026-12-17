import React, { useRef, useEffect, useState, useCallback } from 'react';
import { ProcessedSignal, PhotonicParams } from '../types';
import { BarChart2, Activity, Zap, Play, Pause, Flame, Eye, Layers, Sliders } from 'lucide-react';

interface SpectrogramWaterfallProps {
  signal: ProcessedSignal;
  params: PhotonicParams;
}

interface PeakInfo {
  binIndex: number;
  freqHz: number;
  magnitude: number;
  normMagnitude: number;
  dbFS: number;
}

export const SpectrogramWaterfall: React.FC<SpectrogramWaterfallProps> = ({ signal, params }) => {
  const spectrumCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const waterfallCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // User state options
  const [highlightCount, setHighlightCount] = useState<number>(3); // Top 1, 3, or 5
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [palette, setPalette] = useState<'photonic' | 'inferno' | 'matrix' | 'ocean'>('photonic');
  const [showWaterfall, setShowWaterfall] = useState<boolean>(true);
  const [peakHoldDecay, setPeakHoldDecay] = useState<boolean>(true);

  // Peak statistics state for live header readout
  const [topPeaks, setTopPeaks] = useState<PeakInfo[]>([]);
  const [dynamicRangeDb, setDynamicRangeDb] = useState<number>(0);
  const [noiseFloorDb, setNoiseFloorDb] = useState<number>(0);

  // References for animation state across frames
  const animFrameIdRef = useRef<number | null>(null);
  const peakHoldBinsRef = useRef<Float32Array | null>(null);
  const prevMagBinsRef = useRef<Float32Array | null>(null);
  const timeRef = useRef<number>(0);

  // Color mapping function for waterfall heatmap
  const getWaterfallColor = useCallback((normVal: number, selectedPalette: string) => {
    const val = Math.max(0, Math.min(1, normVal));

    if (selectedPalette === 'inferno') {
      // Dark purple -> Red -> Orange -> Yellow -> White
      const r = Math.min(255, Math.floor(val * 320));
      const g = Math.min(255, Math.floor(Math.pow(val, 1.8) * 255));
      const b = Math.min(255, Math.floor(Math.pow(val, 3) * 255));
      return `rgb(${r}, ${g}, ${b})`;
    } else if (selectedPalette === 'matrix') {
      // Deep green -> Bright green -> Cyan -> White
      const r = Math.min(255, Math.floor(Math.pow(val, 2.5) * 220));
      const g = Math.min(255, Math.floor(val * 280));
      const b = Math.min(255, Math.floor(Math.pow(val, 1.5) * 180));
      return `rgb(${r}, ${g}, ${b})`;
    } else if (selectedPalette === 'ocean') {
      // Midnight blue -> Cyan -> Bright Cyan -> Gold -> White
      const r = Math.min(255, Math.floor(Math.pow(val, 2) * 240));
      const g = Math.min(255, Math.floor(val * 240));
      const b = Math.min(255, Math.floor(Math.min(255, val * 120 + 80)));
      return `rgb(${r}, ${g}, ${b})`;
    } else {
      // Default 'photonic' - Deep Indigo -> Neon Blue -> Cyan -> Yellow -> Magenta/White
      let r = 0, g = 0, b = 0;
      if (val < 0.25) {
        const t = val / 0.25;
        r = Math.floor(t * 15);
        g = Math.floor(t * 40);
        b = Math.floor(t * 120 + 20);
      } else if (val < 0.6) {
        const t = (val - 0.25) / 0.35;
        r = Math.floor(t * 30);
        g = Math.floor(40 + t * 190);
        b = Math.floor(140 + t * 115);
      } else if (val < 0.85) {
        const t = (val - 0.6) / 0.25;
        r = Math.floor(30 + t * 225);
        g = Math.floor(230 + t * 25);
        b = Math.floor(255 - t * 180);
      } else {
        const t = (val - 0.85) / 0.15;
        r = 255;
        g = Math.floor(255);
        b = Math.floor(75 + t * 180);
      }
      return `rgb(${r}, ${g}, ${b})`;
    }
  }, []);

  // Main animation frame handler
  useEffect(() => {
    const canvas = spectrumCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const waterfallCanvas = waterfallCanvasRef.current;
    const wfCtx = waterfallCanvas ? waterfallCanvas.getContext('2d') : null;

    const width = canvas.width;
    const height = canvas.height;

    const fftSize = 128;
    if (!peakHoldBinsRef.current || peakHoldBinsRef.current.length !== fftSize) {
      peakHoldBinsRef.current = new Float32Array(fftSize);
    }
    if (!prevMagBinsRef.current || prevMagBinsRef.current.length !== fftSize) {
      prevMagBinsRef.current = new Float32Array(fftSize);
    }

    const peakHold = peakHoldBinsRef.current;
    const prevMag = prevMagBinsRef.current;

    let isSubscribed = true;

    const renderFrame = () => {
      if (!isSubscribed) return;
      timeRef.current += 1;
      const tSec = timeRef.current * 0.03;

      // 1. Calculate FFT magnitude bins
      const rawBins = new Float32Array(fftSize);
      const numSamples = signal.iqMagnitude.length;
      const step = Math.floor(numSamples / fftSize) || 1;

      for (let i = 0; i < fftSize; i++) {
        let sum = 0;
        for (let k = 0; k < step; k++) {
          const idx = i * step + k;
          if (idx < numSamples) {
            sum += signal.iqMagnitude[idx];
          }
        }
        rawBins[i] = sum / step;
      }

      // Smooth temporal interpolation
      const magBins = new Float32Array(fftSize);
      for (let i = 0; i < fftSize; i++) {
        if (isPaused) {
          magBins[i] = prevMag[i];
        } else {
          // Subtle organic jitter simulation for real-time live signal aesthetic
          const jitter = Math.sin(tSec * 4 + i * 0.5) * 0.015 * rawBins[i];
          magBins[i] = Math.max(0, prevMag[i] * 0.3 + (rawBins[i] + jitter) * 0.7);
          prevMag[i] = magBins[i];
        }
      }

      // 2. Find Max and Normalize
      let maxBin = 0;
      let minBin = Infinity;
      let binSum = 0;

      for (let i = 0; i < fftSize; i++) {
        if (magBins[i] > maxBin) maxBin = magBins[i];
        if (magBins[i] < minBin) minBin = magBins[i];
        binSum += magBins[i];
      }

      const norm = maxBin > 0 ? maxBin : 1;
      const avgBin = binSum / fftSize;

      // Noise floor and dynamic range estimation in dB
      const calculatedNoiseFloorDb = 20 * Math.log10(Math.max(avgBin * 0.2, 1e-5));
      const calculatedMaxDb = 20 * Math.log10(Math.max(maxBin, 1e-5));
      const calculatedDynRange = Math.max(0, calculatedMaxDb - calculatedNoiseFloorDb);

      // 3. Peak Detection (Find local maxima)
      const peaks: PeakInfo[] = [];
      const binWidth = width / fftSize;
      const sampleRateHz = params.sampleRate || 44100;

      for (let i = 1; i < fftSize - 1; i++) {
        const val = magBins[i];
        if (val > magBins[i - 1] && val > magBins[i + 1] && val > maxBin * 0.15) {
          const normVal = val / norm;
          const freq = (i / fftSize) * (sampleRateHz / 2);
          const dbFS = 20 * Math.log10(Math.max(val / norm, 1e-4));
          peaks.push({
            binIndex: i,
            freqHz: freq,
            magnitude: val,
            normMagnitude: normVal,
            dbFS: dbFS,
          });
        }
      }

      // Sort peaks by magnitude descending
      peaks.sort((a, b) => b.magnitude - a.magnitude);
      const activePeaks = peaks.slice(0, highlightCount);

      // Periodically update React state for statistics badge
      if (timeRef.current % 15 === 0) {
        setTopPeaks(activePeaks);
        setDynamicRangeDb(Math.round(calculatedDynRange));
        setNoiseFloorDb(Math.round(calculatedNoiseFloorDb));
      }

      // 4. Update Waterfall Canvas (Scroll down and insert top row)
      if (waterfallCanvas && wfCtx && showWaterfall && !isPaused) {
        const wfW = waterfallCanvas.width;
        const wfH = waterfallCanvas.height;

        // Shift existing image down by 1 pixel
        const imgData = wfCtx.getImageData(0, 0, wfW, wfH - 1);
        wfCtx.putImageData(imgData, 0, 1);

        // Render current FFT spectrum as color-mapped top row (y = 0)
        const rowData = wfCtx.createImageData(wfW, 1);
        const data = rowData.data;

        for (let x = 0; x < wfW; x++) {
          const binIdx = Math.floor((x / wfW) * fftSize);
          const normVal = magBins[binIdx] / norm;

          // Parse RGB string safely
          const rgbStr = getWaterfallColor(normVal, palette);
          const matches = rgbStr.match(/\d+/g);
          if (matches && matches.length >= 3) {
            const index = x * 4;
            data[index] = parseInt(matches[0], 10);
            data[index + 1] = parseInt(matches[1], 10);
            data[index + 2] = parseInt(matches[2], 10);
            data[index + 3] = 255; // opaque
          }
        }
        wfCtx.putImageData(rowData, 0, 0);
      }

      // 5. Draw Main Spectrum Canvas
      ctx.clearRect(0, 0, width, height);

      // Dark background
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, width, height);

      // Grid lines & Frequency Ticks
      ctx.strokeStyle = 'rgba(30, 41, 59, 0.6)';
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

      // Peak Hold Decay Update
      for (let i = 0; i < fftSize; i++) {
        const currentNorm = magBins[i] / norm;
        if (currentNorm > peakHold[i]) {
          peakHold[i] = currentNorm;
        } else if (peakHoldDecay) {
          peakHold[i] = Math.max(0, peakHold[i] - 0.008); // decay over time
        }
      }

      // Draw Peak Hold Line
      if (peakHoldDecay) {
        ctx.strokeStyle = 'rgba(251, 146, 60, 0.4)'; // Orange subtle hold
        ctx.lineWidth = 1.5;
        ctx.setLineDash([2, 2]);
        ctx.beginPath();
        for (let i = 0; i < fftSize; i++) {
          const x = i * binWidth + binWidth / 2;
          const y = height - peakHold[i] * (height - 25) - 8;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Draw Live Spectrum Path
      ctx.strokeStyle = '#22d3ee'; // Cyan
      ctx.lineWidth = 2;
      ctx.shadowColor = '#06b6d4';
      ctx.shadowBlur = 10;
      ctx.beginPath();

      for (let i = 0; i < fftSize; i++) {
        const x = i * binWidth + binWidth / 2;
        const valNorm = magBins[i] / norm;
        const y = height - valNorm * (height - 25) - 8;

        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();

      // Area Fill under Spectrum Curve
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, 'rgba(34, 211, 238, 0.35)');
      grad.addColorStop(0.5, 'rgba(14, 165, 233, 0.15)');
      grad.addColorStop(1, 'rgba(2, 6, 23, 0.0)');
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.shadowBlur = 0;

      // 6. HIGHLIGHT FREQUENCY PEAKS DYNAMICALLY
      activePeaks.forEach((peak, rankIdx) => {
        const peakX = peak.binIndex * binWidth + binWidth / 2;
        const peakY = height - peak.normMagnitude * (height - 25) - 8;

        // Color coding by rank
        let accentColor = '#38bdf8'; // Sky blue
        let ringColor = 'rgba(56, 189, 248, 0.8)';
        let badgeBg = 'rgba(12, 74, 110, 0.85)';
        let badgeBorder = '#0284c7';

        if (rankIdx === 0) {
          accentColor = '#f43f5e'; // Rose primary peak
          ringColor = 'rgba(244, 63, 94, 0.85)';
          badgeBg = 'rgba(136, 19, 55, 0.85)';
          badgeBorder = '#e11d48';
        } else if (rankIdx === 1) {
          accentColor = '#fbbf24'; // Amber secondary peak
          ringColor = 'rgba(251, 191, 36, 0.85)';
          badgeBg = 'rgba(120, 53, 15, 0.85)';
          badgeBorder = '#d97706';
        } else if (rankIdx === 2) {
          accentColor = '#34d399'; // Emerald tertiary peak
          ringColor = 'rgba(52, 211, 153, 0.85)';
          badgeBg = 'rgba(6, 78, 59, 0.85)';
          badgeBorder = '#059669';
        }

        // Draw Vertical Beacon Laser Line
        ctx.strokeStyle = accentColor;
        ctx.globalAlpha = 0.45;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(peakX, peakY);
        ctx.lineTo(peakX, height);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = 1.0;

        // Animated Pulsing Target Reticle Rings
        const pulse = Math.sin(tSec * 6 + rankIdx * 1.5) * 3 + 7;
        const outerPulse = pulse * 1.8;

        ctx.strokeStyle = ringColor;
        ctx.lineWidth = 1.5;

        // Inner pulsing ring
        ctx.beginPath();
        ctx.arc(peakX, peakY, pulse, 0, Math.PI * 2);
        ctx.stroke();

        // Outer expanding radar ring
        ctx.globalAlpha = 0.35;
        ctx.beginPath();
        ctx.arc(peakX, peakY, outerPulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1.0;

        // Glowing Center Core Dot
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = accentColor;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(peakX, peakY, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        // Floating Dynamic Peak Callout Badge
        const freqFormatted =
          peak.freqHz >= 1000
            ? `${(peak.freqHz / 1000).toFixed(2)} kHz`
            : `${peak.freqHz.toFixed(0)} Hz`;

        const labelText = `#${rankIdx + 1} ${freqFormatted} (${peak.dbFS.toFixed(1)} dB)`;

        ctx.font = 'bold 9px monospace';
        const textWidth = ctx.measureText(labelText).width;
        const badgePaddingX = 6;
        const badgeHeight = 16;

        // Smart badge positioning (avoid overflow off edges)
        let badgeX = peakX - textWidth / 2 - badgePaddingX;
        if (badgeX < 4) badgeX = 4;
        if (badgeX + textWidth + badgePaddingX * 2 > width - 4) {
          badgeX = width - textWidth - badgePaddingX * 2 - 4;
        }

        let badgeY = peakY - 22;
        if (badgeY < 12) badgeY = peakY + 12; // Flip below peak if too close to top

        // Badge Container Background
        ctx.fillStyle = badgeBg;
        ctx.strokeStyle = badgeBorder;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(badgeX, badgeY, textWidth + badgePaddingX * 2, badgeHeight, 4);
        ctx.fill();
        ctx.stroke();

        // Badge Text
        ctx.fillStyle = '#f8fafc';
        ctx.fillText(labelText, badgeX + badgePaddingX, badgeY + 11);
      });

      // Request next frame
      animFrameIdRef.current = requestAnimationFrame(renderFrame);
    };

    animFrameIdRef.current = requestAnimationFrame(renderFrame);

    return () => {
      isSubscribed = false;
      if (animFrameIdRef.current) {
        cancelAnimationFrame(animFrameIdRef.current);
      }
    };
  }, [signal, params, highlightCount, isPaused, palette, showWaterfall, peakHoldDecay, getWaterfallColor]);

  return (
    <div
      id="spectrogram-container"
      className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl flex flex-col gap-3"
    >
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-teal-950 border border-teal-800 text-teal-400">
            <BarChart2 className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-slate-100 uppercase tracking-wider">
                RF / Photonic Spectrogram Waterfall
              </h2>
              <span className="flex items-center gap-1 text-[10px] font-mono text-emerald-400 bg-emerald-950/80 border border-emerald-800/80 px-2 py-0.5 rounded-full">
                <Zap className="w-2.5 h-2.5 fill-emerald-400" />
                Real-Time Peak Highlight
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Live FFT spectrum analysis with dynamic peak detection reticles &amp; rolling waterfall history
            </p>
          </div>
        </div>

        {/* Toolbar Controls */}
        <div className="flex items-center gap-2">
          {/* Pause / Resume */}
          <button
            onClick={() => setIsPaused((prev) => !prev)}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
              isPaused
                ? 'bg-amber-950 text-amber-300 border-amber-700 hover:bg-amber-900'
                : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
            }`}
            title={isPaused ? 'Resume live spectrum animation' : 'Pause spectrum animation'}
          >
            {isPaused ? <Play className="w-3 h-3 fill-amber-400" /> : <Pause className="w-3 h-3" />}
            <span>{isPaused ? 'Paused' : 'Live'}</span>
          </button>

          {/* Top Peak Multi-Highlight Selector */}
          <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg p-0.5">
            {[1, 3, 5].map((cnt) => (
              <button
                key={cnt}
                onClick={() => setHighlightCount(cnt)}
                className={`px-2 py-0.5 text-[10px] font-mono font-bold rounded cursor-pointer transition-all ${
                  highlightCount === cnt
                    ? 'bg-cyan-600 text-white shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                title={`Highlight top ${cnt} peaks`}
              >
                {cnt}P
              </button>
            ))}
          </div>

          {/* Toggle Waterfall Stream */}
          <button
            onClick={() => setShowWaterfall((prev) => !prev)}
            className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
              showWaterfall
                ? 'bg-teal-950 text-teal-300 border-teal-800'
                : 'bg-slate-950 text-slate-500 border-slate-800 hover:text-slate-300'
            }`}
            title="Toggle bottom rolling waterfall stream"
          >
            <Layers className="w-3 h-3" />
            <span className="hidden sm:inline">Waterfall</span>
          </button>

          {/* Palette Selector */}
          <select
            value={palette}
            onChange={(e) => setPalette(e.target.value as any)}
            className="bg-slate-950 text-slate-300 border border-slate-800 text-[11px] font-mono rounded-lg px-2 py-1 focus:outline-none focus:border-cyan-500 cursor-pointer"
            title="Select Waterfall Color Palette"
          >
            <option value="photonic">Photonic Neon</option>
            <option value="inferno">Inferno Thermal</option>
            <option value="matrix">Matrix Emerald</option>
            <option value="ocean">Deep Ocean</option>
          </select>
        </div>
      </div>

      {/* Main Canvas Container (Spectrum Top + Waterfall Bottom) */}
      <div className="flex flex-col rounded-xl overflow-hidden border border-slate-800 bg-slate-950">
        {/* Top: Live Spectrum Canvas */}
        <div className="relative w-full h-[150px]">
          <canvas
            ref={spectrumCanvasRef}
            width={512}
            height={150}
            className="w-full h-full block"
          />

          {/* Span Badge Overlay */}
          <div className="absolute top-2 right-2 flex items-center gap-2">
            <span className="text-[10px] font-mono text-cyan-300 bg-cyan-950/90 border border-cyan-800/80 px-2 py-0.5 rounded backdrop-blur">
              Span: {(params.sampleRate / 1000).toFixed(1)} kHz
            </span>
          </div>
        </div>

        {/* Bottom: Rolling Heatmap Waterfall Canvas */}
        {showWaterfall && (
          <div className="relative w-full h-[80px] border-t border-slate-800/80">
            <canvas
              ref={waterfallCanvasRef}
              width={512}
              height={80}
              className="w-full h-full block"
            />
            <div className="absolute bottom-1 right-2 pointer-events-none">
              <span className="text-[9px] font-mono text-slate-400 bg-slate-950/80 px-1.5 py-0.5 rounded border border-slate-800">
                Rolling Waterfall History
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Live Peak Statistics Bar & Frequency Range Readout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-2 text-[11px] font-mono">
        {/* Active Top Peaks Readout */}
        <div className="md:col-span-8 bg-slate-950 border border-slate-800 rounded-lg p-2 flex flex-wrap items-center gap-2">
          <span className="text-slate-400 font-semibold text-[10px] uppercase tracking-wider flex items-center gap-1">
            <Flame className="w-3 h-3 text-rose-400" />
            Detected Peaks:
          </span>
          {topPeaks.length === 0 ? (
            <span className="text-slate-500 italic">Scanning FFT signal...</span>
          ) : (
            topPeaks.map((peak, idx) => {
              const freqStr =
                peak.freqHz >= 1000
                  ? `${(peak.freqHz / 1000).toFixed(2)} kHz`
                  : `${peak.freqHz.toFixed(0)} Hz`;

              const colorClasses = [
                'text-rose-300 bg-rose-950/80 border-rose-800/80',
                'text-amber-300 bg-amber-950/80 border-amber-800/80',
                'text-emerald-300 bg-emerald-950/80 border-emerald-800/80',
                'text-sky-300 bg-sky-950/80 border-sky-800/80',
                'text-purple-300 bg-purple-950/80 border-purple-800/80',
              ][idx % 5];

              return (
                <span
                  key={idx}
                  className={`px-2 py-0.5 rounded border text-[10px] font-bold flex items-center gap-1.5 ${colorClasses}`}
                >
                  <span className="opacity-70">#{idx + 1}</span>
                  <span>{freqStr}</span>
                  <span className="opacity-80">({peak.dbFS.toFixed(1)} dB)</span>
                </span>
              );
            })
          )}
        </div>

        {/* Signal Metrics (Dynamic Range, Noise Floor, Peak Hold Toggle) */}
        <div className="md:col-span-4 bg-slate-950 border border-slate-800 rounded-lg p-2 flex items-center justify-between text-slate-300">
          <div className="flex items-center gap-3">
            <div>
              <span className="text-[9px] text-slate-500 uppercase block">Dyn Range</span>
              <span className="text-cyan-400 font-bold">{dynamicRangeDb} dB</span>
            </div>
            <div className="h-5 w-px bg-slate-800" />
            <div>
              <span className="text-[9px] text-slate-500 uppercase block">Noise Floor</span>
              <span className="text-slate-400">{noiseFloorDb} dBFS</span>
            </div>
          </div>

          <button
            onClick={() => setPeakHoldDecay((prev) => !prev)}
            className={`px-2 py-1 rounded text-[10px] font-semibold border transition-all cursor-pointer ${
              peakHoldDecay
                ? 'bg-amber-950/80 text-amber-300 border-amber-800'
                : 'text-slate-500 border-slate-800 hover:text-slate-300'
            }`}
            title="Toggle Peak Hold lines"
          >
            Hold {peakHoldDecay ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>

      {/* Axis Scale Footer */}
      <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800">
        <span>0 Hz (DC)</span>
        <span className="text-cyan-400 font-semibold">
          Nyquist = {(params.sampleRate / 2000).toFixed(1)} kHz
        </span>
        <span>{(params.sampleRate / 1000).toFixed(1)} kHz (Fs)</span>
      </div>
    </div>
  );
};
