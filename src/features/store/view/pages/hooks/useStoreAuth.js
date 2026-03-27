import { useState, useEffect, useCallback } from 'react';
import { useUser } from '@clerk/nextjs';

/**
 * Resuelve el ID de usuario de Firebase desde localStorage
 */
const resolveFirebaseUserIdFromStorage = () => {
  if (typeof window === 'undefined') return null;

  const directKeys = [
    'firebase_user_id',
    'firebaseUserId',
    'firebase_uid',
    'firebaseUid',
    'authUserId',
    'uid'
  ];

  for (const key of directKeys) {
    const value = window.localStorage.getItem(key);
    if (value && typeof value === 'string' && value.trim()) {
      return value.trim();
    }
  }

  for (let index = 0; index < window.localStorage.length; index += 1) {
    const key = window.localStorage.key(index);
    if (!key || !key.startsWith('firebase:authUser:')) continue;

    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) continue;

      const parsed = JSON.parse(raw);
      if (parsed?.uid && typeof parsed.uid === 'string') {
        return parsed.uid.trim();
      }
    } catch (error) {
      console.warn('⚠️ No se pudo parsear sesión Firebase desde localStorage:', error);
    }
  }

  return null;
};

/**
 * Hook para manejar la autenticación del usuario (Clerk o Firebase)
 */
export const useStoreAuth = () => {
  const { user, isLoaded } = useUser();
  const [firebaseAuthUserId, setFirebaseAuthUserId] = useState(null);

  // Efecto para detectar el ID de Firebase desde localStorage
  useEffect(() => {
    if (user?.id) {
      setFirebaseAuthUserId(null);
      return;
    }

    const firebaseId = resolveFirebaseUserIdFromStorage();
    setFirebaseAuthUserId(firebaseId);
  }, [user?.id]);

  const authUserId = user?.id || firebaseAuthUserId;
  const authProvider = user?.id ? 'clerk' : firebaseAuthUserId ? 'firebase' : null;

  const checkStoreLimit = useCallback(async () => {
    if (!authUserId || !authProvider) {
      console.log('🟡 [CREATESTOREPAGE] ⏭️ No se detectó identidad de autenticación');
      return { canCreate: true, checked: false };
    }

    try {
      const params = new URLSearchParams({
        authUserId,
        authProvider,
      });

      if (authProvider === 'clerk') {
        params.set('clerkUserId', authUserId);
      } else if (authProvider === 'firebase') {
        params.set('firebaseUserId', authUserId);
      }

      const response = await fetch(`/api/tiendas/check-limit?${params.toString()}`);
      const result = await response.json();
      
      if (result.success && !result.canCreate) {
        return { canCreate: false, checked: true };
      }
      
      return { canCreate: true, checked: true };
    } catch (error) {
      console.error('Error al verificar límite de tiendas:', error);
      return { canCreate: true, checked: true, error };
    }
  }, [authUserId, authProvider]);

  return {
    user,
    isLoaded,
    firebaseAuthUserId,
    authUserId,
    authProvider,
    checkStoreLimit,
    resolveFirebaseUserIdFromStorage: () => resolveFirebaseUserIdFromStorage()
  };
};
