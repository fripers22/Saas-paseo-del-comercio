/**
 * Hook para gestionar el estado de onboarding del usuario
 */

import { useState, useEffect, useCallback } from 'react';
import { onboardingService } from '../data/onboardingService';
import type { OnboardingStatus } from '../types';

export const useOnboarding = () => {
  const [estado, setEstado] = useState<OnboardingStatus | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargarEstado = useCallback(async () => {
    try {
      console.log('📡 [useOnboarding] Cargando estado desde API...');
      setCargando(true);
      setError(null);
      const nuevoEstado = await onboardingService.obtenerEstado();
      console.log('📥 [useOnboarding] Estado recibido:', nuevoEstado);
      setEstado(nuevoEstado);
    } catch (err) {
      console.error('❌ [useOnboarding] Error cargando estado:', err);
      setError(err instanceof Error ? err.message : 'Error al cargar onboarding');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    console.log('🔄 [useOnboarding] Hook montado, cargando estado inicial...');
    cargarEstado();
  }, [cargarEstado]);

  const recargar = useCallback(() => {
    console.log('🔄 [useOnboarding] Recargando estado...');
    cargarEstado();
  }, [cargarEstado]);

  const completar = useCallback(async () => {
    try {
      console.log('✅ [useOnboarding] Marcando onboarding como completado...');
      const nuevoEstado = await onboardingService.completar();
      console.log('✅ [useOnboarding] Onboarding completado:', nuevoEstado);
      setEstado(nuevoEstado);
      return nuevoEstado;
    } catch (err) {
      console.error('❌ [useOnboarding] Error al completar:', err);
      setError(err instanceof Error ? err.message : 'Error al completar onboarding');
      throw err;
    }
  }, []);

  const resultado = {
    estado,
    cargando,
    error,
    recargar,
    completar,
    estaCompleto: estado?.onboarding_completado ?? false,
    tiendaCreada: estado?.tienda_creada ?? false,
    productosCreados: estado?.productos_creados ?? false,
  };

  console.log('📊 [useOnboarding] Estado actual:', resultado);

  return resultado;
};
