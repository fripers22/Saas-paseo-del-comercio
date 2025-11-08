import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Spinner } from './ui/Spinner';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { usuario, cargando } = useAuth();

  console.log('🔒 [ProtectedRoute] Estado:', { usuario: usuario ? '✅ Existe' : '❌ null', cargando });

  if (cargando) {
    console.log('⏳ [ProtectedRoute] Cargando autenticación...');
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner size="large" />
      </div>
    );
  }

  if (!usuario) {
    console.log('🚫 [ProtectedRoute] Usuario no autenticado, redirigiendo a /');
    return <Navigate to="/" replace />;
  }

  console.log('✅ [ProtectedRoute] Usuario autenticado, permitiendo acceso');
  return <>{children}</>;
}
