import {
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  limit
} from 'firebase/firestore';
import { db, auth } from './config';
import { handleFirestoreError, OperationType } from './firestoreErrors';

export interface PhotonicPreset {
  id: string;
  userId: string;
  name: string;
  description?: string;
  category: 'sdr40x40' | 'centros27' | 'hybrid_optical' | 'laser_mzi';
  configData: string;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  id: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  createdAt: string;
  updatedAt: string;
}

const PRESETS_COLLECTION = 'presets';
const USERS_COLLECTION = 'users';

// Helper to sanitize IDs to match ^[a-zA-Z0-9_\-]+$
export function sanitizeId(raw: string): string {
  const clean = raw.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 100);
  return clean || `preset_${Date.now()}`;
}

export async function syncUserProfile(user: {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}): Promise<void> {
  if (!user.uid || !user.email) return;

  const now = new Date().toISOString();
  const userRef = doc(db, USERS_COLLECTION, user.uid);

  try {
    const existingSnap = await getDoc(userRef);
    const displayName = (user.displayName || 'Researcher').slice(0, 100);
    const photoURL = user.photoURL ? user.photoURL.slice(0, 500) : undefined;

    if (existingSnap.exists()) {
      const updatePayload: Record<string, string> = {
        displayName,
        updatedAt: now
      };
      if (photoURL !== undefined) {
        updatePayload.photoURL = photoURL;
      }
      await updateDoc(userRef, updatePayload);
    } else {
      const payload: UserProfile = {
        id: user.uid,
        email: user.email.slice(0, 200),
        displayName,
        createdAt: now,
        updatedAt: now
      };
      if (photoURL !== undefined) {
        payload.photoURL = photoURL;
      }
      await setDoc(userRef, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${USERS_COLLECTION}/${user.uid}`);
  }
}

export async function savePhotonicPreset(
  presetInput: {
    name: string;
    description?: string;
    category: 'sdr40x40' | 'centros27' | 'hybrid_optical' | 'laser_mzi';
    configData: string;
    isPublic?: boolean;
  }
): Promise<string> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('Debes iniciar sesión con Google para guardar presets en la nube de Firebase.');
  }

  const presetId = sanitizeId(`preset_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`);
  const now = new Date().toISOString();

  // Validate lengths against blueprint
  const name = presetInput.name.trim().slice(0, 80) || 'Preset Fotónico';
  const trimmedDesc = presetInput.description ? presetInput.description.trim().slice(0, 300) : '';
  const configData = presetInput.configData.slice(0, 50000);
  const isPublic = Boolean(presetInput.isPublic);

  const payload: PhotonicPreset = {
    id: presetId,
    userId: currentUser.uid,
    name,
    category: presetInput.category,
    configData,
    isPublic,
    createdAt: now,
    updatedAt: now
  };

  if (trimmedDesc) {
    payload.description = trimmedDesc;
  }

  const presetRef = doc(db, PRESETS_COLLECTION, presetId);
  try {
    await setDoc(presetRef, payload);
    return presetId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${PRESETS_COLLECTION}/${presetId}`);
  }
}

export async function updatePhotonicPreset(
  presetId: string,
  updates: {
    name?: string;
    description?: string;
    category?: 'sdr40x40' | 'centros27' | 'hybrid_optical' | 'laser_mzi';
    configData?: string;
    isPublic?: boolean;
  }
): Promise<void> {
  const currentUser = auth.currentUser;
  if (!currentUser) throw new Error('No autenticado');

  const presetRef = doc(db, PRESETS_COLLECTION, presetId);
  const payload: Record<string, unknown> = {
    updatedAt: new Date().toISOString()
  };

  if (updates.name !== undefined) payload.name = updates.name.trim().slice(0, 80);
  if (updates.description !== undefined) payload.description = updates.description.trim().slice(0, 300);
  if (updates.category !== undefined) payload.category = updates.category;
  if (updates.configData !== undefined) payload.configData = updates.configData.slice(0, 50000);
  if (updates.isPublic !== undefined) payload.isPublic = updates.isPublic;

  try {
    await updateDoc(presetRef, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${PRESETS_COLLECTION}/${presetId}`);
  }
}

export async function deletePhotonicPreset(presetId: string): Promise<void> {
  const currentUser = auth.currentUser;
  if (!currentUser) throw new Error('No autenticado');

  const presetRef = doc(db, PRESETS_COLLECTION, presetId);
  try {
    await deleteDoc(presetRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${PRESETS_COLLECTION}/${presetId}`);
  }
}

export function subscribeUserPresets(
  userId: string,
  onData: (presets: PhotonicPreset[]) => void,
  onError?: (err: Error) => void
): () => void {
  const q = query(
    collection(db, PRESETS_COLLECTION),
    where('userId', '==', userId),
    limit(50)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const presets: PhotonicPreset[] = [];
      snapshot.forEach((docSnap) => {
        presets.push(docSnap.data() as PhotonicPreset);
      });
      // Sort newest first
      presets.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      onData(presets);
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.LIST, PRESETS_COLLECTION);
    }
  );
}

export function subscribePublicPresets(
  onData: (presets: PhotonicPreset[]) => void,
  onError?: (err: Error) => void
): () => void {
  const q = query(
    collection(db, PRESETS_COLLECTION),
    where('isPublic', '==', true),
    limit(50)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const presets: PhotonicPreset[] = [];
      snapshot.forEach((docSnap) => {
        presets.push(docSnap.data() as PhotonicPreset);
      });
      presets.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      onData(presets);
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.LIST, PRESETS_COLLECTION);
    }
  );
}
