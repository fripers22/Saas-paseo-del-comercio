import dynamic from 'next/dynamic';
import React, { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import { useRouter } from 'next/router';
import FunctionalDashboard from '../../src/features/dashboard/view/components/FunctionalDashboard';

const SellerDashboard = dynamic(() => import('../../src/store/view/pages/SellerDashboard'), {
  ssr: false,
  loading: () => <div style={{ padding: '20px', textAlign: 'center' }}>Cargando Panel de control...</div>
});

export default function Dashboard() {
  const { isLoaded, isSignedIn } = useUser();
  const router = useRouter();
  const [accessLoading, setAccessLoading] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState('pendiente');

  // Recuperar la sección activa desde sessionStorage o usar 'productos' por defecto
  const [activeSection, setActiveSection] = useState(() => {
    if (typeof window !== 'undefined') {
      return sessionStorage.getItem('dashboardActiveSection') || 'productos';
    }
    return 'productos';
  });
  
  // Guardar la sección activa en sessionStorage cuando cambie
  useEffect(() => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('dashboardActiveSection', activeSection);
    }
  }, [activeSection]);

  useEffect(() => {
    if (!isLoaded) return;

    const checkAccess = async () => {
      if (!isSignedIn) {
        router.replace('/login?redirect_url=' + encodeURIComponent('/dashboard'));
        return;
      }

      try {
        const res = await fetch('/api/usuarios/legal-verification/my', {
          method: 'GET',
          credentials: 'include',
        });
        const data = await res.json();

        if (!data.success) {
          setAccessLoading(false);
          return;
        }

        const isEntrepreneur = Boolean(data?.data?.is_entrepreneur);
        const canAccessEntrepreneurFeatures = Boolean(data?.data?.can_access_entrepreneur_features);
        const status = data?.data?.estado_verificacion || 'sin_solicitud';
        setVerificationStatus(status);

        if (isEntrepreneur && !canAccessEntrepreneurFeatures) {
          setAccessDenied(true);
        }
      } catch {
        // Si falla la verificación no bloqueamos por error técnico
      } finally {
        setAccessLoading(false);
      }
    };

    checkAccess();
  }, [isLoaded, isSignedIn, router]);

  if (accessLoading) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>Validando acceso...</div>;
  }

  if (accessDenied) {
    return (
      <div style={{ maxWidth: 760, margin: '2rem auto', padding: '1rem' }}>
        <h1>Acceso pendiente de verificación legal</h1>
        <p>
          Tu estado actual es: <strong>{verificationStatus}</strong>. Debes completar o actualizar
          la documentación legal para acceder al panel de emprendedor.
        </p>
        <button
          type="button"
          onClick={() => router.push('/verificacion-emprendimiento')}
          style={{ marginTop: '0.75rem', padding: '0.75rem 1rem', borderRadius: 8, cursor: 'pointer' }}
        >
          Ir a verificación legal
        </button>
      </div>
    );
  }
  
  return (
    <SellerDashboard
      activeSection={activeSection}
      onSectionChange={setActiveSection}
    >
      <FunctionalDashboard />
    </SellerDashboard>
  );
}
