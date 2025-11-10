import { Navigate } from 'react-router-dom';
import { useOnboarding } from '../hooks/useOnboarding';
import { Spinner } from './ui/Spinner';

interface OnboardingGuardProps {
  children: React.ReactNode;
  requireComplete?: boolean;
}

export default function OnboardingGuard({ children, requireComplete = true }: OnboardingGuardProps) {
  const { estaCompleto, cargando } = useOnboarding();


  if (cargando) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner size="large" />
      </div>
    );
  }

  if (requireComplete && !estaCompleto) {
    return <Navigate to="/onboarding" replace />;
  }

  if (!requireComplete && estaCompleto) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}
