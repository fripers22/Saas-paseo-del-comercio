import dynamic from 'next/dynamic';

// Cargar OrganizationPage dinámicamente sin SSR para evitar problemas de hidratación
const OrganizationPageComponent = dynamic(
  () => import('../../src/features/organization/view/pages/OrganizationPage'),
  { 
    ssr: false,
    loading: () => (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)',
        color: '#d4af37',
        fontSize: '1.8rem',
        fontFamily: 'system-ui',
        fontWeight: '600'
      }}>
        🏪 Cargando organización...
      </div>
    )
  }
);

export default function OrganizationPage({ params }) {
  const { organizacionId } = params;

  return <OrganizationPageComponent organizationId={organizacionId} />;
}
