import React, { useState } from 'react';
import { Cloud, LogIn, LogOut, User, Loader2, CheckCircle2 } from 'lucide-react';
import { useFirebase } from '../firebase/FirebaseContext';

interface FirebaseAuthButtonProps {
  onOpenCloudModal: () => void;
}

export const FirebaseAuthButton: React.FC<FirebaseAuthButtonProps> = ({ onOpenCloudModal }) => {
  const { user, loadingAuth, loginWithGoogle, logout, userPresets } = useFirebase();
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const handleLogin = async () => {
    try {
      setIsLoggingIn(true);
      setAuthError(null);
      await loginWithGoogle();
    } catch (err: unknown) {
      console.error('Google Auth error:', err);
      setAuthError(err instanceof Error ? err.message : 'Error al conectar con Google');
    } finally {
      setIsLoggingIn(false);
    }
  };

  if (loadingAuth) {
    return (
      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs bg-slate-800/80 border border-slate-700 text-slate-400">
        <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-400" />
        <span className="font-mono">Firebase...</span>
      </div>
    );
  }

  if (user) {
    return (
      <div className="flex items-center gap-1.5">
        <button
          id="open-cloud-presets-btn"
          onClick={onOpenCloudModal}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-amber-600/20 to-orange-600/20 border border-amber-500/40 text-amber-300 hover:bg-amber-600/30 transition-all cursor-pointer shadow-sm"
          title="Abrir Gestor de Presets en Firebase Firestore"
        >
          <Cloud className="w-3.5 h-3.5 text-amber-400" />
          <span className="hidden sm:inline">Nube Firebase</span>
          <span className="px-1.5 py-0.2 rounded-full bg-amber-500/30 text-amber-200 text-[10px] font-mono font-bold">
            {userPresets.length}
          </span>
        </button>

        <div className="flex items-center gap-2 pl-1 border-l border-slate-800">
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt={user.displayName || 'Usuario'}
              className="w-6 h-6 rounded-full border border-amber-400/40 shadow-sm"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-6 h-6 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 text-xs">
              <User className="w-3.5 h-3.5" />
            </div>
          )}

          <button
            onClick={logout}
            className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-950/30 transition-all cursor-pointer"
            title={`Cerrar sesión (${user.email})`}
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5">
      <button
        id="login-google-firebase-btn"
        onClick={handleLogin}
        disabled={isLoggingIn}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 hover:border-amber-500/50 transition-all cursor-pointer shadow-sm"
        title="Inicia sesión con Google para sincronizar y guardar configuraciones en Firestore"
      >
        {isLoggingIn ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-400" />
        ) : (
          <Cloud className="w-3.5 h-3.5 text-amber-400" />
        )}
        <span>{isLoggingIn ? 'Conectando...' : 'Nube (Google)'}</span>
      </button>

      {authError && (
        <span className="text-[10px] text-red-400 max-w-[120px] truncate" title={authError}>
          {authError}
        </span>
      )}
    </div>
  );
};
