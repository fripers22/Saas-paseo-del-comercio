import { useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';

/**
 * Hook para mantener la sesión activa mediante un "heartbeat"
 * Envía una petición al backend cada 5 minutos para mantener la sesión viva
 * Solo se ejecuta si hay un usuario autenticado
 */
export const useSessionKeepAlive = () => {
  const { usuario } = useAuth();

  useEffect(() => {
    // Solo ejecutar si hay usuario logueado
    if (!usuario) return;

    console.log('🔄 [SessionKeepAlive] Iniciando heartbeat de sesión');

    // Función para hacer ping al servidor
    const pingServer = async () => {
      try {
        const response = await fetch('http://localhost:5000/auth/perfil', {
          credentials: 'include',
          method: 'GET',
        });

        if (response.ok) {
          console.log('✅ [SessionKeepAlive] Sesión renovada exitosamente');
        } else {
          console.warn('⚠️ [SessionKeepAlive] Sesión no válida - status:', response.status);
        }
      } catch (error) {
        console.error('❌ [SessionKeepAlive] Error al renovar sesión:', error);
      }
    };

    // Hacer ping inmediatamente al montar
    pingServer();

    // Configurar intervalo para hacer ping cada 5 minutos (300000 ms)
    const intervalId = setInterval(pingServer, 5 * 60 * 1000);

    // Cleanup al desmontar
    return () => {
      console.log('🛑 [SessionKeepAlive] Deteniendo heartbeat de sesión');
      clearInterval(intervalId);
    };
  }, [usuario]);
};
