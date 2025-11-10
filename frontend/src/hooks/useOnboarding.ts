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
      setCargando(true);
      setError(null);
      const nuevoEstado = await onboardingService.obtenerEstado();
      setEstado(nuevoEstado);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar onboarding');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarEstado();
  }, [cargarEstado]);

  const recargar = useCallback(() => {
    cargarEstado();
  }, [cargarEstado]);

  const completar = useCallback(async () => {
    try {
      const nuevoEstado = await onboardingService.completar();
      setEstado(nuevoEstado);
      return nuevoEstado;
    } catch (err) {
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


  return resultado;
};
