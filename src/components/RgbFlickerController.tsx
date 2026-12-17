import React, { useState, useEffect, useRef } from 'react';
import { PhotonicParams } from '../types';
import { Zap, Play, Square, RefreshCw, Sliders, Eye, Sun, Gauge, Layers } from 'lucide-react';

interface RgbFlickerControllerProps {
  params: PhotonicParams;
  onUpdateParams?: (newParams: Partial<PhotonicParams>) => void;
}

export const RgbFlickerController: React.FC<RgbFlickerControllerProps> = ({
  params,
  onUpdateParams,
}) => {
  const [red, setRed] = useState<number>(params.rgbRed ?? 0);
  const [green, setGreen] = useState<number>(params.rgbGreen ?? 255);
  const [blue, setBlue] = useState<number>(params.rgbBlue ?? 128);
  const [flickerMode, setFlickerMode] = useState<'decimal_1000ms' | 'binary_1024ms'>(
    params.flickerMode ?? 'decimal_1000ms'
  );
  const [flickerMs, setFlickerMs] = useState<number>(params.flickerMs ?? 250);
  const [isSweeping, setIsSweeping] = useState<boolean>(false);
  const [sweepProgress, setSweepProgress] = useState<number>(0);
  const [activeChannel, setActiveChannel] = useState<'ROJO' | 'VERDE' | 'AZUL'>('VERDE');
  const [lightOn, setLightOn] = useState<boolean>(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sweepTimerRef = useRef<number | null>(null);

  // Sync state with parent params when changed externally
  useEffect(() => {
    if (params.rgbRed !== undefined) setRed(params.rgbRed);
    if (params.rgbGreen !== undefined) setGreen(params.rgbGreen);
    if (params.rgbBlue !== undefined) setBlue(params.rgbBlue);
    if (params.flickerMs !== undefined) setFlickerMs(params.flickerMs);
  }, [params.rgbRed, params.rgbGreen, params.rgbBlue, params.flickerMs]);

  // Update parent params
  const handleColorChange = (r: number, g: number, b: number) => {
    setRed(r);
    setGreen(g);
    setBlue(b);
    if (onUpdateParams) {
      onUpdateParams({ rgbRed: r, rgbGreen: g, rgbBlue: b });
    }
  };

  const handleFlickerMsChange = (ms: number) => {
    setFlickerMs(ms);
    if (onUpdateParams) {
      onUpdateParams({ flickerMs: ms });
    }
  };

  const handleModeChange = (mode: 'decimal_1000ms' | 'binary_1024ms') => {
    setFlickerMode(mode);
    if (onUpdateParams) {
      onUpdateParams({ flickerMode: mode });
    }
  };

  // Live Strobe Light Timer
  useEffect(() => {
    if (flickerMs <= 5) {
      setLightOn(true);
      return;
    }

    const interval = setInterval(() => {
      setLightOn((prev) => !prev);
    }, Math.max(16, flickerMs / 2));

    return () => clearInterval(interval);
  }, [flickerMs]);

  // Auto Sweep Simulation (1000ms down to 0ms)
  useEffect(() => {
    if (isSweeping) {
      let step = sweepProgress;
      sweepTimerRef.current = window.setInterval(() => {
        step += 2;
        if (step > 255) {
          step = 0;
          if (activeChannel === 'ROJO') setActiveChannel('VERDE');
          else if (activeChannel === 'VERDE') setActiveChannel('AZUL');
          else if (activeChannel === 'AZUL') {
            setActiveChannel('ROJO');
            setIsSweeping(false);
            clearInterval(sweepTimerRef.current!);
            return;
          }
        }
        setSweepProgress(step);

        // Calculate ms retardo based on mode
        const maxMs = flickerMode === 'decimal_1000ms' ? 1000 : 1024;
        const currentMs = maxMs * (1 - step / 255);
        setFlickerMs(currentMs);

        // Update active channel RGB intensity
        if (activeChannel === 'ROJO') setRed(step);
        if (activeChannel === 'VERDE') setGreen(step);
        if (activeChannel === 'AZUL') setBlue(step);
      }, 40);
    } else {
      if (sweepTimerRef.current) clearInterval(sweepTimerRef.current);
    }

    return () => {
      if (sweepTimerRef.current) clearInterval(sweepTimerRef.current);
    };
  }, [isSweeping, activeChannel, flickerMode, sweepProgress]);

  // Canvas dual-graph renderer: RGB Channel Intensity & Flicker Time Curves
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let time = 0;

    const render = () => {
      time += 0.03;
      const w = canvas.width;
      const h = canvas.height;

      ctx.clearRect(0, 0, w, h);

      // Background grid
      ctx.strokeStyle = 'rgba(30, 41, 59, 0.4)';
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += 30) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Halfway Separator
      const midY = h / 2;
      ctx.strokeStyle = 'rgba(71, 85, 105, 0.6)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(0, midY);
      ctx.lineTo(w, midY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Section Titles
      ctx.font = 'bold 10px Inter, monospace';
      ctx.fillStyle = '#38bdf8';
      ctx.fillText('PROGRESO DE CANALES RGB (0 A 255)', 12, 16);

      ctx.fillStyle = '#f43f5e';
      ctx.fillText('MODULACIÓN DE TIEMPO DE PARPADEO (LENTO 1000/1024ms → RÁPIDO 0ms)', 12, midY + 16);

      // --- TOP GRAPH: RGB Channel Progression ---
      const topH = midY - 30;
      const topY0 = midY - 10;

      const drawRgbLine = (colorVal: number, colorHex: string, yOffset: number) => {
        ctx.strokeStyle = colorHex;
        ctx.lineWidth = 2;
        ctx.shadowColor = colorHex;
        ctx.shadowBlur = 6;
        ctx.beginPath();
        for (let x = 0; x < w; x += 4) {
          const progress = x / w;
          const val = progress * 255;
          const py = topY0 - (val / 255) * topH;
          if (x === 0) ctx.moveTo(x, py);
          else ctx.lineTo(x, py);
        }
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Active Value Point
        const activeX = (colorVal / 255) * w;
        const activeY = topY0 - (colorVal / 255) * topH;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(activeX, activeY, 4, 0, Math.PI * 2);
        ctx.fill();
      };

      drawRgbLine(red, '#ef4444', 0);
      drawRgbLine(green, '#10b981', 0);
      drawRgbLine(blue, '#3b82f6', 0);

      // --- BOTTOM GRAPH: Flicker Modulation Curves ---
      const botH = h - midY - 35;
      const botY0 = h - 15;

      // Curve 1: Decimal (1000ms -> 0ms) Magenta Dashed
      ctx.strokeStyle = '#ec4899';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 3]);
      ctx.shadowColor = '#ec4899';
      ctx.shadowBlur = 4;
      ctx.beginPath();
      for (let x = 0; x < w; x += 4) {
        const progress = x / w; // 0 to 1
        const msDec = 1000 * (1 - progress);
        const py = botY0 - (msDec / 1024) * botH;
        if (x === 0) ctx.moveTo(x, py);
        else ctx.lineTo(x, py);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.setLineDash([]);

      // Curve 2: Binary (1024ms -> 0ms) Solid Yellow (10-bit)
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#eab308';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      for (let x = 0; x < w; x += 4) {
        const progress = x / w;
        const msBin = 1024 * (1 - progress);
        const py = botY0 - (msBin / 1024) * botH;
        if (x === 0) ctx.moveTo(x, py);
        else ctx.lineTo(x, py);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Current Flicker Position Marker
      const maxMs = flickerMode === 'decimal_1000ms' ? 1000 : 1024;
      const posRatio = 1 - Math.min(maxMs, Math.max(0, flickerMs)) / maxMs;
      const posX = posRatio * w;
      const posY = botY0 - (flickerMs / 1024) * botH;

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([2, 2]);
      ctx.beginPath();
      ctx.moveTo(posX, midY + 20);
      ctx.lineTo(posX, h - 10);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = flickerMode === 'decimal_1000ms' ? '#ec4899' : '#eab308';
      ctx.beginPath();
      ctx.arc(posX, posY, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();

      animId = requestAnimationFrame(render);
    };

    render();

    return () => cancelAnimationFrame(animId);
  }, [red, green, blue, flickerMs, flickerMode]);

  const rgbHex = `#${red.toString(16).padStart(2, '0')}${green.toString(16).padStart(2, '0')}${blue.toString(16).padStart(2, '0')}`;
  const flickerFreqHz = flickerMs > 0 ? (1000 / flickerMs).toFixed(1) : '∞';

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 md:p-6 backdrop-blur-md shadow-2xl flex flex-col gap-5">
      
      {/* Header Title & Mode Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-pink-950 border border-pink-800 text-pink-400">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              Controlador RGB & Sistema de Parpadeo Temporal
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-pink-300 border border-slate-700 font-mono">
                0-1000ms / 0-1024ms (10-bit)
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Modulación de frecuencia de pulso (Flicker) y canales RGB (0 a 255) de lento a rápido.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handleModeChange('decimal_1000ms')}
            className={`px-2.5 py-1 rounded text-xs font-mono font-semibold transition-all cursor-pointer ${
              flickerMode === 'decimal_1000ms'
                ? 'bg-pink-600 text-white shadow'
                : 'bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            Decimal (0-1000 ms)
          </button>
          <button
            onClick={() => handleModeChange('binary_1024ms')}
            className={`px-2.5 py-1 rounded text-xs font-mono font-semibold transition-all cursor-pointer ${
              flickerMode === 'binary_1024ms'
                ? 'bg-yellow-600 text-white shadow'
                : 'bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            Binario 10-bit (0-1024 ms)
          </button>
        </div>
      </div>

      {/* Main Grid: Controls + Dual Graph Canvas + Live Light Indicator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Controls: RGB Sliders & Quick Presets (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          
          {/* Color Output Preview Box */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div
                className="w-14 h-14 rounded-xl border-2 border-slate-700 shadow-lg transition-all flex items-center justify-center relative overflow-hidden"
                style={{
                  backgroundColor: lightOn ? rgbHex : '#05070a',
                  boxShadow: lightOn ? `0 0 24px ${rgbHex}` : 'none',
                }}
              >
                {!lightOn && <span className="text-[10px] font-mono text-slate-600 font-bold">OFF</span>}
              </div>

              <div>
                <div className="text-xs text-slate-400 font-mono">COLOR RGB HEX</div>
                <div className="text-lg font-bold font-mono text-slate-100 uppercase">{rgbHex}</div>
                <div className="text-[11px] text-slate-400 font-mono">
                  RGB({red}, {green}, {blue})
                </div>
              </div>
            </div>

            {/* Live Flicker Frequency Metric */}
            <div className="text-right font-mono">
              <div className="text-[10px] text-slate-500">FRECUENCIA DE PULSO</div>
              <div className="text-base font-bold text-pink-400">{flickerFreqHz} Hz</div>
              <div className="text-[11px] text-amber-300 font-semibold">{flickerMs.toFixed(1)} ms</div>
            </div>
          </div>

          {/* RGB Sliders */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-3 font-mono">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
              <span>Canales de Color RGB (0 - 255)</span>
              <span className="text-[10px] text-slate-500">8-Bit Resolution</span>
            </span>

            {/* Red */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-red-400 font-semibold">
                <span>ROJO (R)</span>
                <span>{red} / 255</span>
              </div>
              <input
                type="range"
                min={0}
                max={255}
                value={red}
                onChange={(e) => handleColorChange(Number(e.target.value), green, blue)}
                className="w-full accent-red-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
              />
            </div>

            {/* Green */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-emerald-400 font-semibold">
                <span>VERDE (G)</span>
                <span>{green} / 255</span>
              </div>
              <input
                type="range"
                min={0}
                max={255}
                value={green}
                onChange={(e) => handleColorChange(red, Number(e.target.value), blue)}
                className="w-full accent-emerald-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
              />
            </div>

            {/* Blue */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-blue-400 font-semibold">
                <span>AZUL (B)</span>
                <span>{blue} / 255</span>
              </div>
              <input
                type="range"
                min={0}
                max={255}
                value={blue}
                onChange={(e) => handleColorChange(red, green, Number(e.target.value))}
                className="w-full accent-blue-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
              />
            </div>
          </div>

          {/* Flicker Speed Slider */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-3 font-mono">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Velocidad de Parpadeo (ms)
              </span>
              <span className="text-xs text-pink-400 font-bold">
                {flickerMs > 800 ? 'Lento' : flickerMs < 50 ? 'Rápido (Strobe)' : 'Medio'}
              </span>
            </div>

            <input
              type="range"
              min={0}
              max={flickerMode === 'decimal_1000ms' ? 1000 : 1024}
              step={1}
              value={flickerMs}
              onChange={(e) => handleFlickerMsChange(Number(e.target.value))}
              className="w-full accent-pink-500 cursor-pointer h-2 bg-slate-800 rounded-lg"
            />

            <div className="flex justify-between text-[10px] text-slate-500">
              <span>0 ms (Máxima Frecuencia)</span>
              <span>500 ms</span>
              <span>{flickerMode === 'decimal_1000ms' ? '1000 ms (Lento)' : '1024 ms (Lento 10-bit)'}</span>
            </div>
          </div>

          {/* Quick Color Presets */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex flex-col gap-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider font-mono">
              Presets de Luz y Espectro
            </span>
            <div className="grid grid-cols-4 gap-1.5">
              <button
                onClick={() => handleColorChange(255, 0, 0)}
                className="px-2 py-1 rounded bg-red-950/60 border border-red-800 hover:bg-red-900 text-red-300 text-xs font-mono font-bold transition-all"
              >
                Rojo
              </button>
              <button
                onClick={() => handleColorChange(0, 255, 0)}
                className="px-2 py-1 rounded bg-emerald-950/60 border border-emerald-800 hover:bg-emerald-900 text-emerald-300 text-xs font-mono font-bold transition-all"
              >
                Verde
              </button>
              <button
                onClick={() => handleColorChange(0, 128, 255)}
                className="px-2 py-1 rounded bg-blue-950/60 border border-blue-800 hover:bg-blue-900 text-blue-300 text-xs font-mono font-bold transition-all"
              >
                Azul
              </button>
              <button
                onClick={() => handleColorChange(0, 229, 255)}
                className="px-2 py-1 rounded bg-cyan-950/60 border border-cyan-800 hover:bg-cyan-900 text-cyan-300 text-xs font-mono font-bold transition-all"
              >
                Solfeggio
              </button>
              <button
                onClick={() => handleColorChange(255, 0, 128)}
                className="px-2 py-1 rounded bg-pink-950/60 border border-pink-800 hover:bg-pink-900 text-pink-300 text-xs font-mono font-bold transition-all"
              >
                Rosa
              </button>
              <button
                onClick={() => handleColorChange(255, 200, 0)}
                className="px-2 py-1 rounded bg-yellow-950/60 border border-yellow-800 hover:bg-yellow-900 text-yellow-300 text-xs font-mono font-bold transition-all"
              >
                Amarillo
              </button>
              <button
                onClick={() => handleColorChange(160, 32, 240)}
                className="px-2 py-1 rounded bg-purple-950/60 border border-purple-800 hover:bg-purple-900 text-purple-300 text-xs font-mono font-bold transition-all"
              >
                Violeta
              </button>
              <button
                onClick={() => handleColorChange(255, 255, 255)}
                className="px-2 py-1 rounded bg-slate-800 border border-slate-700 hover:bg-slate-700 text-white text-xs font-mono font-bold transition-all"
              >
                Blanco
              </button>
            </div>
          </div>

        </div>

        {/* Right Graph: Dual Curve Plot Canvas (7 cols) */}
        <div className="lg:col-span-7 bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-3">
          
          <div className="flex items-center justify-between font-mono">
            <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <Gauge className="w-4 h-4 text-pink-400" />
              Gráfica Doble de Transición Espectral
            </span>
            <button
              onClick={() => setIsSweeping(!isSweeping)}
              className={`flex items-center gap-1.5 px-3 py-1 rounded text-xs font-bold transition-all cursor-pointer ${
                isSweeping
                  ? 'bg-red-600 hover:bg-red-500 text-white'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white'
              }`}
            >
              {isSweeping ? (
                <>
                  <Square className="w-3.5 h-3.5" /> Detener Progresión
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" /> Simular Barrido (1000ms → 0ms)
                </>
              )}
            </button>
          </div>

          <canvas
            ref={canvasRef}
            width={600}
            height={340}
            className="w-full h-[320px] rounded bg-slate-950 border border-slate-900"
          />

          {/* Console / Status Bar Output */}
          <div className="bg-slate-900/90 border border-slate-800 rounded p-2.5 font-mono text-xs flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-slate-500">Canal Activo:</span>
              <span className="text-pink-400 font-bold">{activeChannel}</span>
            </div>
            <div className="text-slate-400">
              Progreso: <span className="text-white font-bold">{Math.round(sweepProgress)}/255</span>
            </div>
            <div className="text-amber-400 font-semibold">
              Flicker: {flickerMs.toFixed(1)}ms ({flickerMode === 'decimal_1000ms' ? 'Decimal' : '10-bit Binario'})
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
