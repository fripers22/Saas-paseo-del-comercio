import dynamic from 'next/dynamic';

// Cargar la versión simple del HomePage
const HomePageSimple = dynamic(
  () => import('../src/features/home/view/pages/HomePage-simple'),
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
          Cargando versión simplificada...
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

// Componente de información sobre la solución simple
function SimpleSolutionInfo() {
  return (
    <div style={{
      position: 'fixed',
      bottom: '20px',
      left: '20px',
      right: '20px',
      background: 'rgba(0, 0, 0, 0.85)',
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
        🎯 Versión Simplificada
      </h3>

      <ul style={{ margin: '0 0 15px 20px', padding: '0' }}>
        <li style={{ marginBottom: '5px' }}>✅ Sin hooks problemáticos</li>
        <li style={{ marginBottom: '5px' }}>✅ Datos estáticos de plazoletas</li>
        <li style={{ marginBottom: '5px' }}>✅ Timeout de seguridad (5 segundos)</li>
        <li style={{ marginBottom: '5px' }}>✅ Manejo básico de sessionStorage</li>
        <li style={{ marginBottom: '5px' }}>✅ Botón para saltar intro</li>
      </ul>

      <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
        <button
          onClick={() => {
            if (typeof window !== 'undefined') {
              window.location.href = '/';
            }
          }}
          style={{
            padding: '8px 16px',
            background: '#6c757d',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer',
            fontSize: '12px'
          }}
        >
          Probar Home original
        </button>

        <button
          onClick={() => {
            if (typeof window !== 'undefined') {
              window.location.href = '/final-solution';
            }
          }}
          style={{
            padding: '8px 16px',
            background: '#28a745',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer',
            fontSize: '12px'
          }}
        >
          Probar solución final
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
            padding: '8px 16px',
            background: '#dc3545',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer',
            fontSize: '12px'
          }}
        >
          Resetear estado
        </button>
      </div>
    </div>
  );
}

export default function SimpleSolutionPage() {
  return (
    <>
      <HomePageSimple />
      <SimpleSolutionInfo />
    </>
  );
}
