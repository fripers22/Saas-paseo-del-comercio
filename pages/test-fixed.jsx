import dynamic from 'next/dynamic';

// Cargar HomePage corregido dinámicamente
const HomePageFixed = dynamic(
  () => import('../src/features/home/view/pages/HomePage-fixed'),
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
        fontWeight: '600',
        textAlign: 'center',
        padding: '20px'
      }}>
        <div>
          <div style={{ fontSize: '3rem', marginBottom: '20px' }}>🏬</div>
          <div>Cargando versión corregida...</div>
          <div style={{ fontSize: '1rem', color: '#aaa', marginTop: '10px' }}>
            Esta es la versión con mejor manejo de errores
          </div>
        </div>
      </div>
    )
  }
);

export default function TestFixed() {
  return <HomePageFixed />;
}
