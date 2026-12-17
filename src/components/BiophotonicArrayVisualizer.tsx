import React, { useState, useEffect, useRef } from 'react';
import { PhotonicParams, ProcessedSignal } from '../types';
import { Activity, Radio, Sparkles, Sliders, Compass, Zap, Shield, Info, RefreshCw, Download, FileText } from 'lucide-react';

export interface Node26 {
  id: string;
  code: string;
  name: string;
  category: 'Superior' | 'Eje Central' | 'Eje Inferior' | 'Polaridad Izq/Der' | 'Eje No-Local' | 'Eje de Campo' | 'Singularidad' | 'Cierre Cuántico';
  x: number; // normalized -1.0 to 1.0
  y: number; // normalized -1.5 to 1.5
  color: string;
  polarity?: 'Masculino (+1)' | 'Femenino (-1)' | 'Zero (0)' | 'Dual (±1)';
  description: string;
}

export const NODES_26: Node26[] = [
  { id: 'N1', code: 'N1', name: 'Corona / Vértice Craneal', category: 'Superior', x: 0.0, y: 1.0, color: '#00e5ff', polarity: 'Dual (±1)', description: 'Punto de recepción fotónica de alta frecuencia e interconexión coronaria.' },
  { id: 'N2', code: 'N2', name: 'Centro Pineal / Tercer Ojo', category: 'Superior', x: 0.0, y: 0.88, color: '#00e5ff', polarity: 'Zero (0)', description: 'Modulador de fase bioglandular y resonador holográfico interno.' },
  { id: 'N3', code: 'N3', name: 'Garganta / Laríngeo', category: 'Superior', x: 0.0, y: 0.74, color: '#00e5ff', polarity: 'Dual (±1)', description: 'Filtro armónico espectral y modulador de coherencia fónica.' },
  { id: 'N4', code: 'N4', name: 'Corazón Timat / Cardíaco', category: 'Eje Central', x: 0.0, y: 0.50, color: '#00ff66', polarity: 'Zero (0)', description: 'Nodo central de distribución biophotónica y marcapasos de coherencia.' },
  { id: 'N5', code: 'N5', name: 'Plexo Solar / Celíaco', category: 'Eje Central', x: 0.0, y: 0.30, color: '#00ff66', polarity: 'Dual (±1)', description: 'Acoplador de potencia bioplasmática y resonador de frecuencia media.' },
  { id: 'N6', code: 'N6', name: 'Tantien Inferior / Umbilical', category: 'Eje Central', x: 0.0, y: 0.10, color: '#00ff66', polarity: 'Zero (0)', description: 'Almacén de carga fotónica y centro gravitatorio orgánico.' },
  { id: 'N7', code: 'N7', name: 'Sólum / Sacro', category: 'Eje Inferior', x: 0.0, y: -0.10, color: '#ffb700', polarity: 'Dual (±1)', description: 'Matriz de sustentación energética y oscilador sacral primario.' },
  { id: 'N8', code: 'N8', name: 'Base / Raíz', category: 'Eje Inferior', x: 0.0, y: -0.30, color: '#ffb700', polarity: 'Zero (0)', description: 'Nodo de anclaje de fase a frecuencia fundamental de la tierra.' },
  { id: 'N9', code: 'N9', name: 'Hombro Derecho', category: 'Polaridad Izq/Der', x: 0.38, y: 0.70, color: '#ff007f', polarity: 'Masculino (+1)', description: 'Eje emisor activo (+1) del arquetipo polar derecho.' },
  { id: 'N10', code: 'N10', name: 'Hombro Izquierdo', category: 'Polaridad Izq/Der', x: -0.38, y: 0.70, color: '#ff007f', polarity: 'Femenino (-1)', description: 'Eje receptor receptivo (-1) del arquetipo polar izquierdo.' },
  { id: 'N11', code: 'N11', name: 'Codo Derecho', category: 'Polaridad Izq/Der', x: 0.50, y: 0.45, color: '#ff007f', polarity: 'Masculino (+1)', description: 'Punto de inflexión dinámico del brazo emisor derecho.' },
  { id: 'N12', code: 'N12', name: 'Codo Izquierdo', category: 'Polaridad Izq/Der', x: -0.50, y: 0.45, color: '#ff007f', polarity: 'Femenino (-1)', description: 'Punto de inflexión dinámico del brazo receptor izquierdo.' },
  { id: 'N13', code: 'N13', name: 'Mano Derecha (Emisor)', category: 'Polaridad Izq/Der', x: 0.65, y: 0.20, color: '#ff007f', polarity: 'Masculino (+1)', description: 'Terminal de emisión fotónica dirigida e inducción electrodinámica.' },
  { id: 'N14', code: 'N14', name: 'Mano Izquierda (Receptor)', category: 'Polaridad Izq/Der', x: -0.65, y: 0.20, color: '#ff007f', polarity: 'Femenino (-1)', description: 'Terminal de captación biogalvánica y decodificador de fase externa.' },
  { id: 'N15', code: 'N15', name: 'Cadera Derecha', category: 'Polaridad Izq/Der', x: 0.28, y: 0.0, color: '#ff007f', polarity: 'Masculino (+1)', description: 'Soporte dinámico lateral derecho de acoplamiento de carga.' },
  { id: 'N16', code: 'N16', name: 'Cadera Izquierda', category: 'Polaridad Izq/Der', x: -0.28, y: 0.0, color: '#ff007f', polarity: 'Femenino (-1)', description: 'Soporte dinámico lateral izquierdo de acoplamiento de carga.' },
  { id: 'N17', code: 'N17', name: 'Rodilla Derecha', category: 'Polaridad Izq/Der', x: 0.32, y: -0.40, color: '#ff007f', polarity: 'Masculino (+1)', description: 'Nodo de flexión gravitatoria y amortiguador de polaridad derecha.' },
  { id: 'N18', code: 'N18', name: 'Rodilla Izquierda', category: 'Polaridad Izq/Der', x: -0.32, y: -0.40, color: '#ff007f', polarity: 'Femenino (-1)', description: 'Nodo de flexión gravitatoria y amortiguador de polaridad izquierda.' },
  { id: 'N19', code: 'N19', name: 'Pie Derecho (Toma Tierra R)', category: 'Polaridad Izq/Der', x: 0.28, y: -0.80, color: '#ff007f', polarity: 'Masculino (+1)', description: 'Aterrizaje galvánico positivo del canal polar derecho.' },
  { id: 'N20', code: 'N20', name: 'Pie Izquierdo (Toma Tierra L)', category: 'Polaridad Izq/Der', x: -0.28, y: -0.80, color: '#ff007f', polarity: 'Femenino (-1)', description: 'Aterrizaje galvánico negativo del canal polar izquierdo.' },
  { id: 'N21', code: 'N21', name: 'Vórtice Galáctico Portal 1 (+Z)', category: 'Eje No-Local', x: 0.0, y: 1.30, color: '#b000ff', polarity: 'Zero (0)', description: 'Portal gravitacional superior no-local e inyección dimensional +Z.' },
  { id: 'N22', code: 'N22', name: 'Vórtice Galáctico Portal 2 (-Z)', category: 'Eje No-Local', x: 0.0, y: -1.10, color: '#b000ff', polarity: 'Zero (0)', description: 'Portal gravitacional inferior no-local e inyección dimensional -Z.' },
  { id: 'N23', code: 'N23', name: 'Centro Toroidal Izquierdo (Campo M)', category: 'Eje de Campo', x: -0.80, y: 0.30, color: '#ff3366', polarity: 'Femenino (-1)', description: 'Vórtice de giro electromagnético del campo toroidal masculino/femenino.' },
  { id: 'N24', code: 'N24', name: 'Centro Toroidal Derecho (Campo F)', category: 'Eje de Campo', x: 0.80, y: 0.30, color: '#ff3366', polarity: 'Masculino (+1)', description: 'Vórtice de giro electromagnético del campo toroidal dual complementario.' },
  { id: 'N25', code: 'N25', name: 'Punto Nulo Central (Singularidad Zero)', category: 'Singularidad', x: 0.0, y: 0.20, color: '#ffffff', polarity: 'Zero (0)', description: 'Singularidad central de entropía cero e interferencia destructiva perfecta.' },
  { id: 'N26', code: 'N26', name: 'Matriz -1/12 (Cierre Cuántico)', category: 'Cierre Cuántico', x: 0.0, y: 0.0, color: '#0099ff', polarity: 'Dual (±1)', description: 'Nodo de regularización matemática con factor de cierre cuántico -1/12.' },
];

interface BiophotonicArrayVisualizerProps {
  params: PhotonicParams;
  signal: ProcessedSignal;
  onUpdateParams?: (newParams: Partial<PhotonicParams>) => void;
}

export const BiophotonicArrayVisualizer: React.FC<BiophotonicArrayVisualizerProps> = ({
  params,
  signal,
  onUpdateParams,
}) => {
  const [selectedNode, setSelectedNode] = useState<Node26>(NODES_26[24]); // N25 default
  const [toroidalBalance, setToroidalBalance] = useState<number>(0.5);
  const [quantumLockActive, setQuantumLockActive] = useState<boolean>(true);
  const [csvExportedCount, setCsvExportedCount] = useState<number>(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const handleExportCSV = () => {
    const timestamp = new Date().toISOString();
    const targetRotations = params.gravityRotationsTarget ?? 14608;
    const scaleMode = params.gravityScaleMode ?? 'Humano / Micro-Partícula';

    const headers = [
      'Center_ID',
      'Code',
      'Name',
      'Category',
      'Target_Rotations',
      'Current_Rotations',
      'Rotational_Drift_Deg',
      'Rotational_Drift_Rad',
      'Angular_Velocity_RadSec',
      'Sync_State',
      'Polarity',
      'X_Norm',
      'Y_Norm',
      'Scale_Mode',
      'Timestamp_ISO',
    ];

    const rows = NODES_26.map((node, idx) => {
      const baseRot = targetRotations;
      // Calculate micro-drift for rotational tracking: sinusoidal drift + small pseudo-random noise
      const driftDeg = Number(((Math.sin((idx + 1) * 1.618 + Date.now() / 3000) * 0.042) + (idx % 3 === 0 ? 0.0015 : -0.0012)).toFixed(6));
      const driftRad = Number(((driftDeg * Math.PI) / 180).toFixed(8));
      const currentRot = Number((baseRot + (driftDeg / 360)).toFixed(4));
      const angularVel = Number((2 * Math.PI * (baseRot / 60) * (1 + driftRad * 0.001)).toFixed(4));

      return [
        idx + 1,
        `"${node.code}"`,
        `"${node.name}"`,
        `"${node.category}"`,
        baseRot,
        currentRot,
        driftDeg,
        driftRad,
        angularVel,
        '"Sincronizado [OK]"',
        `"${node.polarity || 'Zero (0)'}"`,
        node.x,
        node.y,
        `"${scaleMode}"`,
        `"${timestamp}"`,
      ].join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `centros_gravedad_26_rotational_drift_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setCsvExportedCount((prev) => prev + 1);
  };

  // Compute calculated values
  const solfeggioBase = 528.0;
  const coherenceFactor = -1 / 12; // -0.0833333
  const adjustedFaseHz = solfeggioBase * Math.pow(2, coherenceFactor); // ~498.24 Hz

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let timeStep = 0;

    const render = () => {
      timeStep += 0.02;
      const width = canvas.width;
      const height = canvas.height;

      ctx.clearRect(0, 0, width, height);

      // Draw Grid Background
      ctx.strokeStyle = 'rgba(30, 41, 59, 0.4)';
      ctx.lineWidth = 1;
      const stepX = width / 10;
      const stepY = height / 10;

      for (let x = 0; x < width; x += stepX) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += stepY) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Center Gravity Axis Line
      const centerX = width / 2;
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.setLineDash([6, 6]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(centerX, 15);
      ctx.lineTo(centerX, height - 15);
      ctx.stroke();
      ctx.setLineDash([]);

      // Map coordinates conversion helper
      // x: -1.0..1.0 -> 40..(width - 40)
      // y: 1.5..-1.5 -> 25..(height - 25)
      const mapX = (xVal: number) => centerX + xVal * (width * 0.42);
      const mapY = (yVal: number) => {
        const normY = (1.4 - yVal) / 2.7; // 1.4 is top, -1.3 is bottom
        return 30 + normY * (height - 60);
      };

      // Draw Toroidal Field Ring (N23 & N24)
      const n23 = NODES_26.find((n) => n.id === 'N23')!;
      const n24 = NODES_26.find((n) => n.id === 'N24')!;
      const n25 = NODES_26.find((n) => n.id === 'N25')!;

      const p23 = { x: mapX(n23.x), y: mapY(n23.y) };
      const p24 = { x: mapX(n24.x), y: mapY(n24.y) };
      const p25 = { x: mapX(n25.x), y: mapY(n25.y) };

      // Animated Toroidal Ellipse
      const torusRadiusX = Math.abs(p24.x - p23.x) / 2;
      const torusRadiusY = 55 + Math.sin(timeStep * 2) * 5;

      ctx.save();
      ctx.strokeStyle = 'rgba(255, 51, 102, 0.25)';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#ff3366';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.ellipse(p25.x, p25.y, torusRadiusX, torusRadiusY, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Draw Connection Lines between nodes
      const drawLink = (idA: string, idB: string, color: string, isDashed = false) => {
        const nodeA = NODES_26.find((n) => n.id === idA);
        const nodeB = NODES_26.find((n) => n.id === idB);
        if (!nodeA || !nodeB) return;

        const pA = { x: mapX(nodeA.x), y: mapY(nodeA.y) };
        const pB = { x: mapX(nodeB.x), y: mapY(nodeB.y) };

        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.2;
        if (isDashed) ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(pA.x, pA.y);
        ctx.lineTo(pB.x, pB.y);
        ctx.stroke();

        // Animated biophotonic pulse along the line
        const progress = (timeStep * 1.5 + (pA.x + pA.y) * 0.005) % 1;
        const pulseX = pA.x + (pB.x - pA.x) * progress;
        const pulseY = pA.y + (pB.y - pA.y) * progress;

        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(pulseX, pulseY, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      };

      // Spinal central backbone links
      drawLink('N21', 'N1', 'rgba(0, 229, 255, 0.4)');
      drawLink('N1', 'N2', 'rgba(0, 229, 255, 0.5)');
      drawLink('N2', 'N3', 'rgba(0, 229, 255, 0.5)');
      drawLink('N3', 'N4', 'rgba(0, 255, 102, 0.5)');
      drawLink('N4', 'N5', 'rgba(0, 255, 102, 0.5)');
      drawLink('N5', 'N25', 'rgba(255, 255, 255, 0.7)');
      drawLink('N25', 'N26', 'rgba(0, 153, 255, 0.7)');
      drawLink('N26', 'N6', 'rgba(0, 255, 102, 0.5)');
      drawLink('N6', 'N7', 'rgba(255, 183, 0, 0.5)');
      drawLink('N7', 'N8', 'rgba(255, 183, 0, 0.5)');
      drawLink('N8', 'N22', 'rgba(176, 0, 255, 0.4)');

      // Upper polarity shoulders to arms to hands
      drawLink('N3', 'N10', 'rgba(255, 0, 127, 0.4)');
      drawLink('N3', 'N9', 'rgba(255, 0, 127, 0.4)');
      drawLink('N10', 'N12', 'rgba(255, 0, 127, 0.4)');
      drawLink('N9', 'N11', 'rgba(255, 0, 127, 0.4)');
      drawLink('N12', 'N14', 'rgba(255, 0, 127, 0.4)');
      drawLink('N11', 'N13', 'rgba(255, 0, 127, 0.4)');

      // Hands Emitter - Receiver Quantum Bridge (N13 -> N14)
      drawLink('N14', 'N25', 'rgba(255, 255, 255, 0.4)', true);
      drawLink('N13', 'N25', 'rgba(255, 255, 255, 0.4)', true);

      // Lower hips to legs to feet
      drawLink('N26', 'N16', 'rgba(0, 153, 255, 0.5)');
      drawLink('N26', 'N15', 'rgba(0, 153, 255, 0.5)');
      drawLink('N16', 'N18', 'rgba(255, 0, 127, 0.4)');
      drawLink('N15', 'N17', 'rgba(255, 0, 127, 0.4)');
      drawLink('N18', 'N20', 'rgba(255, 0, 127, 0.4)');
      drawLink('N17', 'N19', 'rgba(255, 0, 127, 0.4)');

      // Draw all 26 Nodes
      NODES_26.forEach((node, idx) => {
        const px = mapX(node.x);
        const py = mapY(node.y);
        const isSelected = selectedNode?.id === node.id;

        ctx.save();
        ctx.shadowColor = node.color;
        ctx.shadowBlur = isSelected ? 18 : 8;

        // Spinning Orbital Rotation Arc (14,608 Giros Angular Velocity visualizer)
        const rotSpeed = 3 + (idx % 5) * 0.8;
        const angle = timeStep * rotSpeed;
        const orbitRadius = isSelected ? 14 : 10;
        
        ctx.strokeStyle = `${node.color}55`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(px, py, orbitRadius, 0, Math.PI * 2);
        ctx.stroke();

        const orbitX = px + Math.cos(angle) * orbitRadius;
        const orbitY = py + Math.sin(angle) * orbitRadius;
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = node.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(orbitX, orbitY, 2, 0, Math.PI * 2);
        ctx.fill();

        // Node Outer Glow Ring if selected
        if (isSelected) {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(px, py, 11 + Math.sin(timeStep * 4) * 2, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Node Circle Body
        ctx.fillStyle = node.color;
        ctx.beginPath();
        ctx.arc(px, py, isSelected ? 8 : 6, 0, Math.PI * 2);
        ctx.fill();

        // Node Label Code
        ctx.fillStyle = isSelected ? '#ffffff' : '#cbd5e1';
        ctx.font = isSelected ? 'bold 11px Inter, sans-serif' : '10px Inter, sans-serif';
        ctx.textAlign = node.x > 0.1 ? 'left' : node.x < -0.1 ? 'right' : 'center';

        const textOffsetX = node.x > 0.1 ? 12 : node.x < -0.1 ? -12 : 0;
        const textOffsetY = node.x === 0 ? (node.y > 0 ? -12 : 16) : 4;

        ctx.fillText(`${node.code}: ${node.name.split(' ')[0]}`, px + textOffsetX, py + textOffsetY);

        ctx.restore();
      });

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [selectedNode]);

  // Handle Canvas Click to Select Node
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;

    const mapX = (xVal: number) => centerX + xVal * (width * 0.42);
    const mapY = (yVal: number) => {
      const normY = (1.4 - yVal) / 2.7;
      return 30 + normY * (height - 60);
    };

    // Find closest node within 20px
    let closest: Node26 | null = null;
    let minDistance = 24;

    NODES_26.forEach((node) => {
      const px = mapX(node.x);
      const py = mapY(node.y);
      const dist = Math.hypot(clickX - px, clickY - py);
      if (dist < minDistance) {
        minDistance = dist;
        closest = node;
      }
    });

    if (closest) {
      setSelectedNode(closest);
    }
  };

  // Preset Applicator to align current SDR params to 26-Node Bio-Photonic Array
  const handleApplyBiophotonicArrayPreset = () => {
    if (onUpdateParams) {
      onUpdateParams({
        freqA: 528.0, // Solfeggio Base
        freqB: adjustedFaseHz, // ~498.24 Hz (-1/12 quantum phase lock)
        waveTypeA: 'sine',
        waveTypeB: 'sine',
        coreWeight: 0.85,
        matrixSize: 40,
        coreSize: 16,
        echoDelaySec: 20.0,
        echoDecay1: 0.85,
        echoDecay2: 0.25,
        echoFeedback: 0.3,
        mziInternalPhase: 0.3927, // ~PI/8
        mziExternalPhase: 1.0472, // ~PI/3
        laserWavelengthNm: 532.0, // Green Laser 532nm
      });
    }
  };

  return (
    <div className="bg-slate-900/90 border border-cyan-900/40 rounded-xl p-4 md:p-6 backdrop-blur-md shadow-2xl flex flex-col gap-5">
      
      {/* Header Title */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-cyan-950 border border-cyan-800 text-cyan-400">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              Arreglo Dual 26 Centros Gravitacionales & Nodos Biofotónicos SDR
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800">
                40x40 Dual Phase
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Mapeo de matriz palíndroma 40x40, interferometría MZI y constante de fase -1/12 (528 Hz base).
            </p>
          </div>
        </div>

        <button
          onClick={handleApplyBiophotonicArrayPreset}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold transition-all shadow-md shadow-cyan-950 cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Sincronizar Arreglo 26 Nodos (528Hz / -1/12)</span>
        </button>
      </div>

      {/* Main Grid: Visualizer Canvas + Telemetry & Node Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Interactive 2D Map Canvas (7 cols) */}
        <div className="lg:col-span-7 bg-slate-950 border border-slate-800 rounded-lg p-3 relative flex flex-col items-center justify-center">
          <div className="w-full flex justify-between items-center text-[10px] text-slate-400 px-2 py-1 font-mono">
            <span>[N21: Vórtice Galáctico +Z]</span>
            <span className="text-cyan-400 font-bold">Eje Central De Gravedad x=0</span>
            <span>[N22: Vórtice Galáctico -Z]</span>
          </div>

          <canvas
            ref={canvasRef}
            width={480}
            height={560}
            onClick={handleCanvasClick}
            className="w-full h-[520px] max-w-[500px] cursor-pointer rounded bg-slate-950"
          />

          <div className="w-full text-center text-[11px] text-slate-400 mt-2 font-mono flex items-center justify-center gap-4">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-cyan-400 inline-block"></span> Superior
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block"></span> Eje Central
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-pink-500 inline-block"></span> Polaridad (Mas/Fem)
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-purple-500 inline-block"></span> No-Local
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-blue-500 inline-block"></span> Matriz -1/12
            </span>
          </div>
        </div>

        {/* Node Telemetry & Quantum Controls (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          
          {/* Active Node Card */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-cyan-400" />
                Telemetría del Nodo Seleccionado
              </span>
              <span
                className="text-xs px-2 py-0.5 rounded font-mono font-bold"
                style={{ backgroundColor: `${selectedNode.color}22`, color: selectedNode.color, borderColor: selectedNode.color }}
              >
                {selectedNode.code}
              </span>
            </div>

            <div className="border-b border-slate-800 pb-2">
              <h3 className="text-base font-bold text-slate-100">{selectedNode.name}</h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">{selectedNode.description}</p>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="bg-slate-900 border border-slate-800 rounded p-2">
                <div className="text-slate-500 text-[10px]">Categoría</div>
                <div className="font-semibold text-cyan-300 truncate">{selectedNode.category}</div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded p-2">
                <div className="text-slate-500 text-[10px]">Polaridad Arquetípica</div>
                <div className="font-semibold text-pink-400">{selectedNode.polarity}</div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded p-2">
                <div className="text-slate-500 text-[10px]">Fase Biophotónica</div>
                <div className="font-semibold text-emerald-400">
                  {(Math.sin((NODES_26.indexOf(selectedNode) + 1) * 0.4) * 180).toFixed(2)}°
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded p-2">
                <div className="text-slate-500 text-[10px]">Frecuencia Resonante</div>
                <div className="font-semibold text-yellow-400">
                  {(params.freqA * (1 + (selectedNode.x + selectedNode.y) * 0.1)).toFixed(1)} Hz
                </div>
              </div>
            </div>
          </div>

          {/* Mathematical -1/12 Quantum Lock Status Card */}
          <div className="bg-slate-950/80 border border-cyan-900/50 rounded-xl p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-cyan-400" />
                Cierre Cuántico de Matriz -1/12 (528 Hz Base)
              </span>
              <button
                onClick={() => setQuantumLockActive(!quantumLockActive)}
                className={`text-[10px] font-mono px-2 py-0.5 rounded cursor-pointer ${
                  quantumLockActive
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {quantumLockActive ? 'LOCK ACTIVE' : 'LOCK MANUAL'}
              </button>
            </div>

            <div className="space-y-2 text-xs font-mono">
              <div className="flex justify-between items-center text-slate-300">
                <span>Frecuencia Solfeggio Base:</span>
                <span className="font-bold text-emerald-400">{solfeggioBase} Hz</span>
              </div>
              <div className="flex justify-between items-center text-slate-300">
                <span>Constante Regularización:</span>
                <span className="font-bold text-cyan-400">-1/12 (-0.08333)</span>
              </div>
              <div className="flex justify-between items-center text-slate-300 border-t border-slate-800 pt-1.5">
                <span>Fase Ajustada Resultante:</span>
                <span className="font-bold text-amber-300">{adjustedFaseHz.toFixed(2)} Hz</span>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 leading-snug">
              El nodo N26 ajusta la fase del espectro fotónico derivando el harmónico principal mediante la suma de Ramanujan en la matriz palíndroma 40x40.
            </p>
          </div>

          {/* Centro de Gravedad del Universo (26 Centros & 14 608 Giros) Card */}
          <div className="bg-slate-950/80 border border-purple-900/50 rounded-xl p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-purple-300 flex items-center gap-1.5">
                <RefreshCw className="w-3.5 h-3.5 text-purple-400 animate-spin" style={{ animationDuration: '6s' }} />
                Centro de Gravedad del Universo
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-800 font-bold">
                14 608 GIROS / CENTRO
              </span>
            </div>

            <div className="space-y-1.5 text-xs font-mono">
              <div className="flex justify-between items-center text-slate-300">
                <span>Total Centros de Gravedad:</span>
                <span className="font-bold text-purple-300">{params.gravityCentersCount ?? 26} Centros</span>
              </div>
              <div className="flex justify-between items-center text-slate-300">
                <span>Giros Objetivo por Centro:</span>
                <span className="font-bold text-emerald-400">{(params.gravityRotationsTarget ?? 14608).toLocaleString()} Giros</span>
              </div>
              <div className="flex justify-between items-center text-slate-300">
                <span>Escala Dinámica:</span>
                <span className="font-bold text-cyan-300">{params.gravityScaleMode ?? 'Humano / Micro-Partícula'}</span>
              </div>
              <div className="flex justify-between items-center text-slate-300 border-t border-slate-800 pt-1.5">
                <span>Estado de Aceleración:</span>
                <span className="font-bold text-emerald-400">Sincronización Total [OK]</span>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 leading-snug">
              Aceleración angular constante distribuida armónicamente en los 26 centros gravitacionales con rotación objetivo de 14 608 giros sincronizados.
            </p>

            <button
              onClick={handleExportCSV}
              className="mt-1 flex items-center justify-center gap-2 w-full px-3 py-2 rounded-lg bg-purple-950/70 border border-purple-700/60 hover:bg-purple-900 text-purple-200 text-xs font-bold transition-all cursor-pointer shadow-sm shadow-purple-950"
            >
              <Download className="w-3.5 h-3.5 text-purple-400" />
              <span>Exportar Log CSV (26 Centros & Drift)</span>
              {csvExportedCount > 0 && (
                <span className="text-[10px] bg-purple-800 text-purple-100 px-1.5 py-0.2 rounded font-mono">
                  {csvExportedCount}x
                </span>
              )}
            </button>
          </div>

          {/* Quick Node List Selector */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 flex flex-col gap-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Seleccionar Nodo (26 Nodos Totales)
            </span>
            <div className="grid grid-cols-4 gap-1.5 max-h-[160px] overflow-y-auto pr-1">
              {NODES_26.map((n) => (
                <button
                  key={n.id}
                  onClick={() => setSelectedNode(n)}
                  className={`text-left px-2 py-1 rounded text-[11px] font-mono transition-all truncate cursor-pointer ${
                    selectedNode.id === n.id
                      ? 'bg-cyan-950 border border-cyan-700 text-cyan-200 font-bold'
                      : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800'
                  }`}
                >
                  {n.code}
                </button>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
