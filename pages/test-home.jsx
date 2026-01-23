import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';

export default function TestHomePage() {
  const router = useRouter();
  const [showNext, setShowNext] = useState(false);
  const [debugInfo, setDebugInfo] = useState({
    sessionStorageAvailable: false,
    hasSeenIntro: null,
    windowDefined: false,
    error: null,
    loadingState: 'initializing'
  });

  useEffect(() => {
    const init = async () => {
      try {
        setDebugInfo(prev => ({ ...prev, loadingState: 'checking_window' }));

        // Verificar si window está definido
        const windowDefined = typeof window !== 'undefined';
        setDebugInfo(prev => ({ ...prev, windowDefined }));

        if (!windowDefined) {
          // Estamos en SSR, esperar a que se monte en el cliente
          setDebugInfo(prev => ({ ...prev, loadingState: 'waiting_for_client' }));
          return;
        }

        setDebugInfo(prev => ({ ...prev, loadingState: 'checking_session_storage' }));

        // Verificar sessionStorage
        const sessionStorageAvailable = typeof sessionStorage !== 'undefined';
        setDebugInfo(prev => ({ ...prev, sessionStorageAvailable }));

        let hasSeenIntro = false;
        if (sessionStorageAvailable) {
          try {
            hasSeenIntro = sessionStorage.getItem('hasSeenIntro') === 'true';
            setDebugInfo(prev => ({ ...prev, hasSeenIntro }));
          } catch (error) {
            console.error('Error accessing sessionStorage:', error);
            setDebugInfo(prev => ({ ...prev, error: `sessionStorage error: ${error.message}` }));
          }
        }

        setDebugInfo(prev => ({ ...prev, loadingState: 'determining_flow' }));

        // Lógica simplificada: si ya vio la intro o hay un error, mostrar directamente
        if (hasSeenIntro || !sessionStorageAvailable) {
          setTimeout(() => {
            setShowNext(true);
            setDebugInfo(prev => ({ ...prev, loadingState: 'showing_main_view' }));
          }, 1000);
        } else {
          // Mostrar intro por 3 segundos, luego pasar a la vista principal
          setTimeout(() => {
            setShowNext(true);
            if (sessionStorageAvailable) {
              sessionStorage.setItem('hasSeenIntro', 'true');
            }
            setDebugInfo(prev => ({ ...prev, loadingState: 'intro_completed' }));
          }, 3000);
        }

      } catch (error) {
        console.error('Error in TestHomePage init:', error);
        setDebugInfo(prev => ({
          ...prev,
          error: error.message,
          loadingState: 'error'
        }));
        // En caso de error, mostrar la vista principal después de 2 segundos
        setTimeout(() => setShowNext(true), 2000);
      }
    };

    init();
  }, []);

  const handleReset = () => {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem('hasSeenIntro');
      sessionStorage.removeItem('hasSeenWelcome');
    }
    router.reload();
  };

  const handleGoToOriginal = () => {
    router.push('/');
  };

  if (!showNext) {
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
        <h1 style={{ color: '#d4af37', marginBottom: '20px' }}>🏬 Paseo del Comercio</h1>

        <div style={{
          marginBottom: '30px',
          textAlign: 'center'
        }}>
          <div style={{
            fontSize: '48px',
            marginBottom: '20px',
            animation: 'pulse 2s infinite'
          }}>
            ⏳
          </div>
          <p style={{ fontSize: '18px', marginBottom: '10px' }}>Cargando experiencia...</p>
          <p style={{ fontSize: '14px', color: '#aaa' }}>Esta es la pantalla de introducción</p>
        </div>

        <div style={{
          background: 'rgba(0,0,0,0.5)',
          padding: '15px',
          borderRadius: '8px',
          marginBottom: '20px',
          maxWidth: '500px',
          width: '100%'
        }}>
          <h3 style={{ color: '#d4af37', marginBottom: '10px' }}>Estado de depuración:</h3>
          <div style={{
            background: '#2a2a2a',
            padding: '10px',
            borderRadius: '5px',
            fontSize: '12px',
            fontFamily: 'monospace',
            textAlign: 'left',
            overflow: 'auto'
          }}>
            <div><strong>Estado:</strong> {debugInfo.loadingState}</div>
            <div><strong>Window definido:</strong> {debugInfo.windowDefined ? '✅ Sí' : '❌ No'}</div>
            <div><strong>sessionStorage:</strong> {debugInfo.sessionStorageAvailable ? '✅ Disponible' : '❌ No disponible'}</div>
            <div><strong>Vio intro antes:</strong> {debugInfo.hasSeenIntro === null ? 'N/A' : debugInfo.hasSeenIntro ? '✅ Sí' : '❌ No'}</div>
            {debugInfo.error && <div><strong>Error:</strong> {debugInfo.error}</div>}
          </div>
        </div>

        <button
          onClick={() => setShowNext(true)}
          style={{
            padding: '10px 20px',
            background: '#d4af37',
            color: 'black',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer',
            fontWeight: 'bold',
            marginBottom: '10px'
          }}
        >
          Saltar intro manualmente
        </button>

        <style jsx>{`
          @keyframes pulse {
            0% { opacity: 0.6; }
            50% { opacity: 1; }
            100% { opacity: 0.6; }
          }
        `}</style>
      </div>
    );
  }

  // Vista principal
  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)',
      color: 'white',
      fontFamily: 'system-ui'
    }}>
      <div style={{
        padding: '15px 20px',
        background: 'rgba(0,0,0,0.3)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '1px solid rgba(212, 175, 55, 0.3)'
      }}>
        <h1 style={{ color: '#d4af37', fontSize: '24px' }}>🏬 Paseo del Comercio</h1>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={() => setShowNext(false)}
            style={{
              padding: '8px 16px',
              background: '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            Ver intro
          </button>
          <button
            onClick={handleGoToOriginal}
            style={{
              padding: '8px 16px',
              background: '#28a745',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            Ir a Home original
          </button>
        </div>
      </div>

      <div style={{ padding: '30px 20px', textAlign: 'center' }}>
        <h2 style={{ color: '#d4af37', marginBottom: '30px' }}>Plazoletas Disponibles</h2>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
          gap: '20px',
          maxWidth: '1000px',
          margin: '0 auto'
        }}>
          {[
            { name: 'Plazoleta de Comidas', icon: '🍕', color: '#FF6B6B' },
            { name: 'Tecnología', icon: '💻', color: '#4ECDC4' },
            { name: 'Moda y Vestuario', icon: '👗', color: '#FFD166' },
            { name: 'Hogar y Decoración', icon: '🏠', color: '#06D6A0' },
            { name: 'Entretenimiento', icon: '🎮', color: '#118AB2' },
            { name: 'Servicios', icon: '🛠️', color: '#EF476F' },
            { name: 'Salud y Belleza', icon: '💄', color: '#9D4EDD' },
            { name: 'Deportes', icon: '⚽', color: '#F3722C' }
          ].map((plaza, index) => (
            <div
              key={index}
              style={{
                background: `linear-gradient(135deg, ${plaza.color}20 0%, ${plaza.color}40 100%)`,
                border: `1px solid ${plaza.color}40`,
                padding: '25px 20px',
                borderRadius: '12px',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: '150px'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-5px)';
                e.currentTarget.style.boxShadow = `0 10px 20px ${plaza.color}30`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
              onClick={() => alert(`Navegaría a la plazoleta: ${plaza.name}`)}
            >
              <div style={{
                fontSize: '48px',
                marginBottom: '15px',
                filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.3))'
              }}>
                {plaza.icon}
              </div>
              <h3 style={{
                margin: 0,
                color: plaza.color,
                fontSize: '18px',
                fontWeight: '600'
              }}>
                {plaza.name}
              </h3>
            </div>
          ))}
        </div>

        <div style={{
          marginTop: '40px',
          padding: '20px',
          background: 'rgba(0,0,0,0.3)',
          borderRadius: '10px',
          maxWidth: '800px',
          margin: '40px auto 0',
          border: '1px solid rgba(212, 175, 55, 0.3)'
        }}>
          <h3 style={{ color: '#d4af37', marginBottom: '15px' }}>✅ Diagnóstico Completado</h3>

          <div style={{
            background: 'rgba(0,0,0,0.5)',
            padding: '15px',
            borderRadius: '8px',
            marginBottom: '20px',
            fontSize: '14px',
            fontFamily: 'monospace',
            textAlign: 'left'
          }}>
            <div><strong>Estado final:</strong> {debugInfo.loadingState}</div>
            <div><strong>showNext:</strong> {showNext ? '✅ true' : '❌ false'}</div>
            <div><strong>sessionStorage funcional:</strong> {debugInfo.sessionStorageAvailable ? '✅ Sí' : '❌ No'}</div>
            {debugInfo.error && <div><strong>Último error:</strong> {debugInfo.error}</div>}
          </div>

          <p style={{ marginBottom: '20px' }}>
            Si puedes ver esta pantalla, el problema está en el componente original HomePage.
            Posibles causas:
          </p>

          <ul style={{
            textAlign: 'left',
            marginLeft: '20px',
            marginBottom: '20px',
            color: '#ccc'
          }}>
            <li>Error en <code>useHomeViewModel</code> o <code>useFlexibleTheme</code></li>
            <li>Problema con las importaciones dinámicas en <code>pages/index.jsx</code></li>
            <li>Conflicto con <code>sessionStorage</code> en modo incógnito</li>
            <li>Error en el componente <code>FacadeFullScreen</code></li>
            <li>Problema con el contexto <code>PlazoletasContext</code></li>
          </ul>

          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
            <button
              onClick={handleReset}
              style={{
                padding: '10px 20px',
                background: '#dc3545',
                color: 'white',
                border: 'none',
                borderRadius: '5px',
                cursor: 'pointer',
                fontWeight: 'bold'
              }}
            >
              Resetear sessionStorage
            </button>

            <button
              onClick={handleGoToOriginal}
              style={{
                padding: '10px 20px',
                background: '#d4af37',
                color: 'black',
                border: 'none',
                borderRadius: '5px',
                cursor: 'pointer',
                fontWeight: 'bold'
              }}
            >
              Probar Home original
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
