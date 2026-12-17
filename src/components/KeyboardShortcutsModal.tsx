import React from 'react';
import { X, Keyboard, Play, RefreshCw, FolderOpen, Code, Cloud, HelpCircle } from 'lucide-react';

interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const KeyboardShortcutsModal: React.FC<KeyboardShortcutsModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  const shortcuts = [
    {
      keys: ['Space'],
      title: 'Reproducir / Detener Audio',
      description: 'Alterna la síntesis de audio Web Audio en tiempo real (evita scroll automático).',
      icon: <Play className="w-4 h-4 text-amber-400" />,
      color: 'border-amber-500/40 bg-amber-950/20 text-amber-300',
    },
    {
      keys: ['R'],
      title: 'Restablecer Parámetros',
      description: 'Restaura todos los parámetros fotónicos y detiene el audio a valores por defecto.',
      icon: <RefreshCw className="w-4 h-4 text-rose-400" />,
      color: 'border-rose-500/40 bg-rose-950/20 text-rose-300',
    },
    {
      keys: ['P'],
      title: 'Explorador de Presets',
      description: 'Abre la biblioteca de configuraciones predefinidas del laboratorio fotónico.',
      icon: <FolderOpen className="w-4 h-4 text-cyan-400" />,
      color: 'border-cyan-500/40 bg-cyan-950/20 text-cyan-300',
    },
    {
      keys: ['C'],
      title: 'Exportador de Código Python / SDR',
      description: 'Abre la ventana modal con los scripts Python y compilador numérico.',
      icon: <Code className="w-4 h-4 text-teal-400" />,
      color: 'border-teal-500/40 bg-teal-950/20 text-teal-300',
    },
    {
      keys: ['F'],
      title: 'Nube Firebase & Presets',
      description: 'Accede a la sincronización en la nube y gestión remota de presets.',
      icon: <Cloud className="w-4 h-4 text-indigo-400" />,
      color: 'border-indigo-500/40 bg-indigo-950/20 text-indigo-300',
    },
    {
      keys: ['?'],
      title: 'Ayuda de Atajos de Teclado',
      description: 'Abre o cierra este panel de referencia de productividad.',
      icon: <HelpCircle className="w-4 h-4 text-purple-400" />,
      color: 'border-purple-500/40 bg-purple-950/20 text-purple-300',
    },
    {
      keys: ['Esc'],
      title: 'Cerrar Modales Activos',
      description: 'Cierra cualquier ventana emergente o modal abierto en pantalla.',
      icon: <X className="w-4 h-4 text-slate-400" />,
      color: 'border-slate-500/40 bg-slate-900/60 text-slate-300',
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="shortcuts-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-xl w-full p-6 shadow-2xl relative overflow-hidden flex flex-col gap-5 text-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Glow ambient background */}
        <div className="absolute -top-16 -right-16 w-44 h-44 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-44 h-44 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 relative z-10">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-950/70 border border-cyan-800/80 text-cyan-400 shadow-inner">
              <Keyboard className="w-5 h-5" />
            </div>
            <div>
              <h2 id="shortcuts-modal-title" className="text-lg font-bold text-slate-100 flex items-center gap-2">
                Atajos de Teclado del Estudio
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-800">
                  Flujo Rápido
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Atajos globales habilitados fuera de campos de texto editables.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Cerrar modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Shortcuts List */}
        <div className="grid grid-cols-1 gap-2.5 relative z-10 max-h-[60vh] overflow-y-auto pr-1">
          {shortcuts.map((sc, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/50 hover:bg-slate-800/90 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="p-1.5 rounded-lg bg-slate-900 border border-slate-700">
                  {sc.icon}
                </div>
                <div>
                  <h3 className="text-xs font-semibold text-slate-200">{sc.title}</h3>
                  <p className="text-[11px] text-slate-400 leading-tight">{sc.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0 ml-3">
                {sc.keys.map((k, i) => (
                  <kbd
                    key={i}
                    className={`px-2.5 py-1 text-xs font-mono font-bold rounded-md border shadow-sm ${sc.color}`}
                  >
                    {k}
                  </kbd>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between border-t border-slate-800 pt-3 relative z-10 text-xs text-slate-400">
          <span>Pulsa <kbd className="px-1.5 py-0.5 font-mono text-[10px] rounded bg-slate-800 border border-slate-700 text-slate-300">Esc</kbd> o haz clic fuera para salir</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white transition-colors"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
};
