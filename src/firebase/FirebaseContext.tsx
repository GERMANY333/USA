import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  GoogleAuthProvider,
  signOut
} from 'firebase/auth';
import { auth } from './config';
import {
  PhotonicPreset,
  syncUserProfile,
  savePhotonicPreset,
  updatePhotonicPreset,
  deletePhotonicPreset,
  subscribeUserPresets,
  subscribePublicPresets
} from './presetsService';

interface FirebaseContextType {
  user: User | null;
  loadingAuth: boolean;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  userPresets: PhotonicPreset[];
  publicPresets: PhotonicPreset[];
  savePreset: (input: {
    name: string;
    description?: string;
    category: 'sdr40x40' | 'centros27' | 'hybrid_optical' | 'laser_mzi';
    configData: string;
    isPublic?: boolean;
  }) => Promise<string>;
  updatePreset: (presetId: string, updates: {
    name?: string;
    description?: string;
    category?: 'sdr40x40' | 'centros27' | 'hybrid_optical' | 'laser_mzi';
    configData?: string;
    isPublic?: boolean;
  }) => Promise<void>;
  removePreset: (presetId: string) => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextType | null>(null);

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [userPresets, setUserPresets] = useState<PhotonicPreset[]>([]);
  const [publicPresets, setPublicPresets] = useState<PhotonicPreset[]>([]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setLoadingAuth(false);
      if (currentUser) {
        try {
          await syncUserProfile(currentUser);
        } catch (e) {
          console.warn('Sync user profile warning:', e);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  const uid = user?.uid;

  // Listen to user presets when auth is ready and user is logged in
  useEffect(() => {
    if (loadingAuth || !uid) {
      setUserPresets([]);
      return;
    }

    const unsub = subscribeUserPresets(
      uid,
      (presets) => setUserPresets(presets),
      (err) => console.warn('User presets error:', err)
    );

    return () => unsub();
  }, [loadingAuth, uid]);

  // Listen to public community presets when auth is ready and user is logged in
  useEffect(() => {
    if (loadingAuth || !uid) {
      setPublicPresets([]);
      return;
    }

    const unsub = subscribePublicPresets(
      (presets) => setPublicPresets(presets),
      (err) => console.warn('Public presets error:', err)
    );

    return () => unsub();
  }, [loadingAuth, uid]);

  const loginWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  };

  const logout = async () => {
    await signOut(auth);
  };

  const savePreset = async (input: {
    name: string;
    description?: string;
    category: 'sdr40x40' | 'centros27' | 'hybrid_optical' | 'laser_mzi';
    configData: string;
    isPublic?: boolean;
  }) => {
    return await savePhotonicPreset(input);
  };

  const updatePreset = async (
    presetId: string,
    updates: {
      name?: string;
      description?: string;
      category?: 'sdr40x40' | 'centros27' | 'hybrid_optical' | 'laser_mzi';
      configData?: string;
      isPublic?: boolean;
    }
  ) => {
    await updatePhotonicPreset(presetId, updates);
  };

  const removePreset = async (presetId: string) => {
    await deletePhotonicPreset(presetId);
  };

  return (
    <FirebaseContext.Provider
      value={{
        user,
        loadingAuth,
        loginWithGoogle,
        logout,
        userPresets,
        publicPresets,
        savePreset,
        updatePreset,
        removePreset
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
};

export function useFirebase() {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebase must be used within a FirebaseProvider');
  }
  return ctx;
}
