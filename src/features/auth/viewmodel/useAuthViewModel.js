/**
 * useAuthViewModel
 * Hook para lógica de autenticación
 */

import { useState, useCallback, useEffect } from 'react';
import loginUseCase from '../application/use-cases/login.use-case';
import logoutUseCase from '../application/use-cases/logout.use-case';

export function useAuthViewModel() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Verificar usuario actual al montar
  useEffect(() => {
    checkCurrentUser();
  }, []);

  const checkCurrentUser = useCallback(async () => {
    try {
      // TODO: Crear use-case para getCurrentUser
      // const currentUser = await getCurrentUserUseCase();
      // if (currentUser) {
      //   setUser(currentUser);
      //   setIsAuthenticated(true);
      // }
    } catch (err) {
      console.error('Error checking current user:', err);
    }
  }, []);

  const login = useCallback(async (email, password) => {
    setLoading(true);
    setError(null);

    try {
      const result = await loginUseCase(email, password);

      if (result.success) {
        setUser(result.user);
        setIsAuthenticated(true);
      } else {
        setError(result.error);
      }

      return result;
    } catch (err) {
      const msg = err.message || 'Error';
      setError(msg);
      return { success: false, error: msg };
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await logoutUseCase();

      if (result.success) {
        setUser(null);
        setIsAuthenticated(false);
      }

      return result;
    } catch (err) {
      const msg = err.message || 'Error';
      setError(msg);
      return { success: false, error: msg };
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    user,
    loading,
    error,
    isAuthenticated,
    login,
    logout,
    checkCurrentUser
  };
}

export default useAuthViewModel;
