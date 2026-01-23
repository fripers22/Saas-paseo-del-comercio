import { useState, useEffect } from 'react';

export default function DebugHome() {
  const [debugInfo, setDebugInfo] = useState({
    sessionStorageAvailable: false,
    hasSeenIntro: null,
    skipIntro: false,
    showNext: false,
    windowDefined: false,
    error: null
  });

  useEffect(() => {
    try {
      const windowDefined = typeof window !== 'undefined';
      const sessionStorageAvailable = windowDefined && typeof sessionStorage !== 'undefined';
      let hasSeenIntro = null;

      if (sessionStorageAvailable) {
        hasSeenIntro = sessionStorage.getItem('hasSeenIntro') === 'true';
      }

      setDebugInfo({
        sessionStorageAvailable,
        hasSeenIntro,
        skipIntro: false,
        showNext: false,
        windowDefined,
        error: null
      });

      // Forzar mostrar la siguiente pantalla después de 3 segundos para diagnóstico
      const timer = setTimeout(() => {
        setDebugInfo(prev => ({
          ...prev,
          showNext: true
        }));
      }, 3000);

      return () => clearTimeout(timer);
    } catch (error) {
      setDebugInfo(prev => ({
        ...prev,
        error: error.message
      }));
    }
  }, []);

  const handleReset = () => {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem('hasSeenIntro');
      sessionStorage.removeItem('hasSeenWelcome');
    }
    window.location.reload();
  };

  const handleSkipIntro = () => {
    setDebugInfo(prev => ({
      ...prev,
      showNext: true
    }));
  };

  if (!debugInfo.showNext) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)',
        color: 'white',
        fontFamily: 'system-ui',
        padding: '20px'
      }}>
        <h1 style={{ color: '#d4af37', marginBottom: '30px' }}>🔍 Diagnóstico HomePage</h1>

        <div style={{
          background: 'rgba(0,0,0,0.5)',
          padding: '20px',
          borderRadius: '10px',
          marginBottom: '30px',
          maxWidth: '600px',
          width: '100%'
        }}>
          <h2 style={{ color: '#d4af37', marginBottom: '15px' }}>Información de Depuración:</h2>
          <pre style={{
            background: '#2a2a2a',
            padding: '15px',
            borderRadius: '5px',
            overflow: 'auto',
            fontSize: '14px'
          }}>
            {JSON.stringify(debugInfo, null, 2)}
          </pre>
        </div>

        <div style={{
          display: 'flex',
          gap: '15px',
          marginBottom: '30px'
        }}>
          <button
            onClick={handleSkipIntro}
            style={{
              padding: '12px 24px',
              background: '#d4af37',
              color: 'black',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '16px'
            }}
          >
            Saltar Intro (Forzar showNext)
          </button>

          <button
            onClick={handleReset}
            style={{
              padding: '12px 24px',
              background: '#dc3545',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '16px'
            }}
          >
            Resetear SessionStorage
          </button>
        </div>

        <div style={{
          background: 'rgba(255, 0, 0, 0.1)',
          padding: '15px',
          borderRadius: '5px',
          border: '1px solid #dc3545',
          maxWidth: '600px',
          width: '100%'
        }}>
          <h3 style={{ color: '#dc3545', marginBottom: '10px' }}>⚠️ Problema Detectado:</h3>
          <p>La aplicación se queda atascada en la pantalla de carga inicial.</p>
          <p><strong>Causas posibles:</strong></p>
          <ul style={{ textAlign: 'left', marginLeft: '20px' }}>
            <li>sessionStorage no disponible (modo incógnito, bloqueadores)</li>
            <li>Error en useHomeViewModel</li>
            <li>Problema con las importaciones de componentes</li>
            <li>Error en la lógica de showNext</li>
          </ul>
        </div>
      </div>
    );
  }

  // Vista principal simulada
  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)',
      color: 'white',
      fontFamily: 'system-ui'
    }}>
      <div style={{
        padding: '20px',
        background: 'rgba(0,0,0,0.3)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <h1 style={{ color: '#d4af37' }}>🏬 Paseo del Comercio</h1>
        <button
          onClick={() => setDebugInfo(prev => ({ ...prev, showNext: false }))}
          style={{
            padding: '8px 16px',
            background: '#6c757d',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          Volver a Diagnóstico
        </button>
      </div>

      <div style={{
        padding: '40px 20px',
        textAlign: 'center'
      }}>
        <h2 style={{ color: '#d4af37', marginBottom: '30px' }}>✅ ¡Diagnóstico Exitoso!</h2>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '20px',
          maxWidth: '800px',
          margin: '0 auto'
        }}>
          {['Plazoleta de Comidas', 'Tecnología', 'Moda', 'Hogar', 'Entretenimiento', 'Servicios'].map((plaza, index) => (
            <div
              key={index}
              style={{
                background: 'rgba(255,255,255,0.1)',
                padding: '20px',
                borderRadius: '10px',
                cursor: 'pointer',
                transition: 'transform 0.2s',
                ':hover': {
                  transform: 'scale(1.05)'
                }
              }}
              onClick={() => alert(`Navegaría a: ${plaza}`)}
            >
              <div style={{
                fontSize: '40px',
                marginBottom: '10px'
              }}>
                {['🍕', '💻', '👗', '🏠', '🎮', '🛠️'][index]}
              </div>
              <h3>{plaza}</h3>
            </div>
          ))}
        </div>

        <div style={{
          marginTop: '40px',
          padding: '20px',
          background: 'rgba(0,0,0,0.3)',
          borderRadius: '10px',
          maxWidth: '600px',
          margin: '40px auto 0'
        }}>
          <h3 style={{ color: '#d4af37' }}>Conclusión:</h3>
          <p>Si puedes ver esta pantalla, el problema está en:</p>
          <ol style={{ textAlign: 'left', marginLeft: '20px' }}>
            <li>La lógica de <code>useHomeViewModel</code></li>
            <li>El acceso a <code>sessionStorage</code></li>
            <li>El componente <code>FacadeFullScreen</code></li>
            <li>La carga dinámica en <code>pages/index.jsx</code></li>
          </ol>

          <button
            onClick={handleReset}
            style={{
              marginTop: '20px',
              padding: '10px 20px',
              background: '#d4af37',
              color: 'black',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer',
              fontWeight: 'bold'
            }}
          >
            Probar HomePage Original
          </button>
        </div>
      </div>
    </div>
  );
}
