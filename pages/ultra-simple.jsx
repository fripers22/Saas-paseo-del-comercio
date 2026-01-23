import dynamic from 'next/dynamic';

// Cargar la versión ultra simple del HomePage
const HomePageUltraSimple = dynamic(
  () => import('../src/features/home/view/pages/HomePage-ultra-simple'),
  {
    ssr: false,
    loading: () => (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)',
        color: '#d4af37',
        fontFamily: 'system-ui',
        textAlign: 'center',
        padding: '20px'
      }}>
        <div style={{
          fontSize: '3rem',
          marginBottom: '20px',
          animation: 'pulse 2s infinite'
        }}>
          🏬
        </div>

        <h1 style={{ fontSize: '2rem', marginBottom: '10px' }}>
          Paseo del Comercio
        </h1>

        <p style={{ fontSize: '1.2rem', marginBottom: '20px', color: '#aaa' }}>
          Cargando versión ultra simplificada...
        </p>

        <div style={{
          width: '40px',
          height: '40px',
          border: '3px solid #d4af37',
          borderTopColor: 'transparent',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }} />

        <style jsx>{`
          @keyframes pulse {
            0% { opacity: 0.6; transform: scale(0.95); }
            50% { opacity: 1; transform: scale(1.05); }
            100% { opacity: 0.6; transform: scale(0.95); }
          }

          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    )
  }
);

// Componente de información
function UltraSimpleInfo() {
  return (
    <div style={{
      position: 'fixed',
      bottom: '20px',
      left: '20px',
      right: '20px',
      background: 'rgba(0, 0, 0, 0.9)',
      color: 'white',
      padding: '15px',
      borderRadius: '10px',
      border: '1px solid #d4af37',
      fontSize: '14px',
      fontFamily: 'system-ui',
      zIndex: 10000,
      maxWidth: '400px',
      margin: '0 auto'
    }}>
      <h3 style={{ color: '#d4af37', marginBottom: '10px', fontSize: '16px' }}>
        🚀 Versión Ultra Simple
      </h3>

      <ul style={{ margin: '0 0 15px 20px', padding: '0' }}>
        <li style={{ marginBottom: '5px' }}>✅ Sin hooks problemáticos</li>
        <li style={{ marginBottom: '5px' }}>✅ Datos estáticos (no requiere API)</li>
        <li style={{ marginBottom: '5px' }}>✅ Timeout de 4 segundos</li>
        <li style={{ marginBottom: '5px' }}>✅ Sin dependencias externas</li>
        <li style={{ marginBottom: '5px' }}>✅ Compatible con todos los navegadores</li>
      </ul>

      <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap' }}>
        <button
          onClick={() => {
            if (typeof window !== 'undefined') {
              window.location.href = '/';
            }
          }}
          style={{
            padding: '6px 12px',
            background: '#6c757d',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer',
            fontSize: '11px'
          }}
        >
          Home original
        </button>

        <button
          onClick={() => {
            if (typeof window !== 'undefined') {
              window.location.href = '/simple-solution';
            }
          }}
          style={{
            padding: '6px 12px',
            background: '#28a745',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer',
            fontSize: '11px'
          }}
        >
          Versión simple
        </button>

        <button
          onClick={() => {
            if (typeof window !== 'undefined') {
              window.location.href = '/final-solution';
            }
          }}
          style={{
            padding: '6px 12px',
            background: '#17a2b8',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer',
            fontSize: '11px'
          }}
        >
          Solución final
        </button>

        <button
          onClick={() => {
            if (typeof window !== 'undefined') {
              sessionStorage.removeItem('hasSeenIntro');
              sessionStorage.removeItem('hasSeenWelcome');
              window.location.reload();
            }
          }}
          style={{
            padding: '6px 12px',
            background: '#dc3545',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer',
            fontSize: '11px'
          }}
        >
          Resetear
        </button>
      </div>

      <div style={{ marginTop: '15px', paddingTop: '10px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
        <p style={{ fontSize: '12px', color: '#aaa', margin: 0 }}>
          <strong>Nota:</strong> Esta versión no requiere autenticación y usa datos estáticos.
          Ideal para diagnóstico y como fallback.
        </p>
      </div>
    </div>
  );
}

export default function UltraSimplePage() {
  return (
    <>
      <HomePageUltraSimple />
      <UltraSimpleInfo />
    </>
  );
}
