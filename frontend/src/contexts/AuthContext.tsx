import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { Usuario, CredencialesLogin, DatosRegistro } from '../types';
import { apiService } from '../data/apiService';

interface AuthContextType {
  usuario: Usuario | null;
  cargando: boolean;
  login: (credenciales: CredencialesLogin) => Promise<void>;
  registro: (datos: DatosRegistro) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const ProveedorAuth: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);

  // Verificar si hay usuario logueado al cargar la app
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      // Aquí podrías verificar el token con el backend
      // Por ahora, solo cargamos desde localStorage
      const usuarioGuardado = localStorage.getItem('usuario');
      if (usuarioGuardado) {
        setUsuario(JSON.parse(usuarioGuardado));
      }
    }
    setCargando(false);
  }, []);

  const login = useCallback(async (credenciales: CredencialesLogin) => {
    try {
      const resultado = await apiService.login(credenciales);
      
      // Guardar en estado y localStorage
      setUsuario(resultado.usuario);
      localStorage.setItem('token', resultado.token);
      localStorage.setItem('usuario', JSON.stringify(resultado.usuario));
      
    } catch (error) {
      throw error;
    }
  }, []);

  const registro = useCallback(async (datos: DatosRegistro) => {
    try {
      const resultado = await apiService.registrar(datos);
      
      // Auto-login después del registro
      setUsuario(resultado.usuario);
      localStorage.setItem('token', resultado.token);
      localStorage.setItem('usuario', JSON.stringify(resultado.usuario));
      
    } catch (error) {
      throw error;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      // Llamar al backend para limpiar la sesión del servidor
      await apiService.logout();
    } catch (error) {
      console.error('Error al cerrar sesión en el servidor:', error);
      // Continuar con la limpieza local aunque falle el backend
    } finally {
      // Limpiar estado local y localStorage
      setUsuario(null);
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
    }
  }, []);

  const contextValue = useMemo(() => ({
    usuario,
    cargando,
    login,
    registro,
    logout
  }), [usuario, cargando, login, registro, logout]);

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook para usar el contexto
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth debe ser usado dentro de ProveedorAuth');
  }
  return context;
};