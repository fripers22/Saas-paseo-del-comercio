import { Navigate } from 'react-router-dom';
import { useOnboarding } from '../hooks/useOnboarding';
import { Spinner } from './ui/Spinner';

interface OnboardingGuardProps {
  children: React.ReactNode;
  requireComplete?: boolean;
}

export default function OnboardingGuard({ children, requireComplete = true }: OnboardingGuardProps) {
  const { estaCompleto, cargando } = useOnboarding();

  console.log('🛡️ [OnboardingGuard] Estado:', { cargando, estaCompleto, requireComplete });

  if (cargando) {
    console.log('⏳ [OnboardingGuard] Cargando estado de onboarding...');
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner size="large" />
      </div>
    );
  }

  if (requireComplete && !estaCompleto) {
    console.log('🔄 [OnboardingGuard] Onboarding incompleto, redirigiendo a /onboarding');
    return <Navigate to="/onboarding" replace />;
  }

  if (!requireComplete && estaCompleto) {
    console.log('✅ [OnboardingGuard] Onboarding completo, redirigiendo a /dashboard');
    return <Navigate to="/dashboard" replace />;
  }

  console.log('✅ [OnboardingGuard] Permitiendo acceso');
  return <>{children}</>;
}
