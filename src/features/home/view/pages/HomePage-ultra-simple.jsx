'use client';

/**
 * HomePage Component - Versión Ultra Minimalista
 *
 * Esta versión evita TODOS los hooks problemáticos y usa lógica directa.
 * Soluciona:
 * 1. Error de hooks en useHomeViewModel
 * 2. Problemas con useFlexibleTheme
 * 3. Dependencias de autenticación
 * 4. Timeout de seguridad
 */

import { useNavigate, useLocation } from '../../../../lib/navigation';
import Header from '../../../../shared/components/Header';
import FacadeFullScreen from '../components/FacadeFullScreenHome/FacadeFullScreen';
import PlazaGrid from '../components/PlazaGrid';
import React, { useState, useEffect, useRef } from 'react';
import WelcomeSplashModal from '../components/ModalsHome/WelcomeSplashModal';

// Datos estáticos de plazoletas (fallback seguro)
const STATIC_PLAZAS = [
  {
    id: 1,
    nombre: 'Plazoleta de Comidas',
    descripcion: 'Restaurantes y comida rápida',
    icono: '/assets/IconsButtonsHome/pizza.svg',
    color: '#FF6B6B',
    onClick: null
  },
  {
    id: 2,
    nombre: 'Tecnología',
    descripcion: 'Electrónica y computación',
    icono: '/assets/IconsButtonsHome/computadora.avif',
    color: '#4ECDC4',
    onClick: null
  },
  {
    id: 3,
    nombre: 'Moda',
    descripcion: 'Ropa y accesorios',
    icono: '/assets/IconsButtonsHome/ropa.svg',
    color: '#FFD166',
    onClick: null
  },
  {
    id: 4,
    nombre: 'Hogar',
    descripcion: 'Muebles y decoración',
    icono: '/assets/IconsButtonsHome/hogar.svg',
    color: '#06D6A0',
    onClick: null
  },
  {
    id: 5,
    nombre: 'Entretenimiento',
    descripcion: 'Cine y juegos',
    icono: '/assets/IconsButtonsHome/entretenimiento.svg',
    color: '#118AB2',
    onClick: null
  },
  {
    id: 6,
    nombre: 'Servicios',
    descripcion: 'Bancos y oficinas',
    icono: '/assets/IconsButtonsHome/servicios.svg',
    color: '#EF476F',
    onClick: null
  }
];

const HomePageUltraSimple = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Estados MUY básicos
  const [showNext, setShowNext] = useState(false);
  const [welcomeOpen, setWelcomeOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Refs para control
  const mountedRef = useRef(false);
  const timeoutRef = useRef(null);

  // Obtener skipIntro del estado de navegación
  const skipIntro = location.state?.skipIntro || false;

  // Función SEGURA para verificar sessionStorage
  const checkSessionStorage = () => {
    try {
      if (typeof window === 'undefined') {
        return { available: false, hasSeenIntro: false, hasSeenWelcome: false };
      }

      // Probar acceso básico
      const testKey = '__test_storage__';
      sessionStorage.setItem(testKey, 'test');
      const testValue = sessionStorage.getItem(testKey);
      sessionStorage.removeItem(testKey);

      if (testValue !== 'test') {
        return { available: false, hasSeenIntro: false, hasSeenWelcome: false };
      }

      // Leer valores
      const hasSeenIntro = sessionStorage.getItem('hasSeenIntro') === 'true';
      const hasSeenWelcome = sessionStorage.getItem('hasSeenWelcome') === 'true';

      return {
        available: true,
        hasSeenIntro,
        hasSeenWelcome
      };
    } catch (error) {
      console.warn('sessionStorage no disponible:', error.message);
      return { available: false, hasSeenIntro: false, hasSeenWelcome: false };
    }
  };

  // Función SEGURA para guardar en sessionStorage
  const saveToStorage = (key, value) => {
    try {
      if (typeof window !== 'undefined' && sessionStorage) {
        sessionStorage.setItem(key, value);
        return true;
      }
    } catch (error) {
      console.warn(`Error guardando ${key}:`, error);
    }
    return false;
  };

  // Handler para clic en plazoleta
  const handlePlazaClick = (plaza) => {
    navigate(`/plazoleta/${plaza.id}`, { state: { plaza } });
  };

  // Preparar plazas con handlers
  const plazasWithHandlers = STATIC_PLAZAS.map(plaza => ({
    ...plaza,
    onClick: () => handlePlazaClick(plaza)
  }));

  // Efecto de inicialización MUY simple
  useEffect(() => {
    mountedRef.current = true;

    const init = () => {
      try {
        // Verificar sessionStorage
        const storage = checkSessionStorage();

        // Configurar timeout de seguridad (4 segundos)
        timeoutRef.current = setTimeout(() => {
          if (mountedRef.current) {
            console.log('⏰ Timeout de seguridad activado');
            setShowNext(true);
            setIsLoading(false);
          }
        }, 4000);

        // Determinar qué mostrar
        const shouldShowNext = skipIntro || storage.hasSeenIntro;

        if (shouldShowNext) {
          // Limpiar timeout
          if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
          }

          setShowNext(true);
          setIsLoading(false);

          // Mostrar welcome si es necesario
          if (!storage.hasSeenWelcome && !skipIntro) {
            setTimeout(() => {
              if (mountedRef.current) {
                setWelcomeOpen(true);
              }
            }, 1000);
          }
        } else {
          // Esperar a que el usuario interactúe con la intro
          setIsLoading(false);
        }

      } catch (error) {
        console.error('Error en inicialización:', error);

        // En caso de error, mostrar directamente
        if (mountedRef.current) {
          setShowNext(true);
          setIsLoading(false);
        }
      }
    };

    // Pequeño delay para asegurar que el DOM esté listo
    setTimeout(init, 100);

    // Cleanup
    return () => {
      mountedRef.current = false;
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [skipIntro]);

  // Handler para completar intro
  const handleIntroComplete = () => {
    saveToStorage('hasSeenIntro', 'true');
    setShowNext(true);
  };

  // Handler para cerrar welcome
  const handleWelcomeClose = () => {
    saveToStorage('hasSeenWelcome', 'true');
    setWelcomeOpen(false);
  };

  // Handler para reset
  const handleReset = () => {
    try {
      if (typeof window !== 'undefined' && sessionStorage) {
        sessionStorage.removeItem('hasSeenIntro');
        sessionStorage.removeItem('hasSeenWelcome');
      }
    } catch (error) {
      console.warn('Error al resetear storage:', error);
    }
    window.location.reload();
  };

  // Handler para forzar siguiente pantalla
  const handleForceNext = () => {
    saveToStorage('hasSeenIntro', 'true');
    setShowNext(true);
  };

  // ========== RENDERIZADO ==========

  // Vista principal
  if (showNext) {
    return (
      <div>
        <Header />

        <FacadeFullScreen
          key="interior"
          mobileImage="/assets/ImagesBackgroundHome/interior-mobile.avif"
          desktopImage="/assets/ImagesBackgroundHome/interior.avif"
          zoomOnLoad={false}
          showReferencePoints={false}
          showRipple={false}
          imgLoading="eager"
          imgFetchPriority="high"
        >
          <PlazaGrid plazas={plazasWithHandlers} />
        </FacadeFullScreen>

        <WelcomeSplashModal
          open={welcomeOpen}
          onClose={handleWelcomeClose}
        />

        {/* Botón de reset para desarrollo */}
        {process.env.NODE_ENV === 'development' && (
          <button
            onClick={handleReset}
            style={{
              position: 'fixed',
              bottom: '10px',
              right: '10px',
              padding: '6px 12px',
              background: '#dc3545',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '11px',
              zIndex: 9999,
              opacity: 0.7
            }}
          >
            🔄 Reset
          </button>
        )}
      </div>
    );
  }

  // Pantalla de introducción
  return (
    <div>
      <FacadeFullScreen
        key="intro"
        mobileImage="/assets/ImagesBackgroundHome/fachadamobile.avif"
        desktopImage="/assets/ImagesBackgroundHome/fachada.avif"
        onIntroComplete={handleIntroComplete}
        imgLoading="eager"
        imgFetchPriority="high"
      />

      {/* Overlay de carga mínima */}
      {isLoading && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.8)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          zIndex: 1000
        }}>
          <div style={{
            width: '40px',
            height: '40px',
            border: '3px solid #d4af37',
            borderTopColor: 'transparent',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            marginBottom: '15px'
          }} />

          <div style={{ fontSize: '16px' }}>
            Inicializando...
          </div>

          <style jsx>{`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}</style>
        </div>
      )}

      {/* Botón para saltar intro */}
      <button
        onClick={handleForceNext}
        style={{
          position: 'fixed',
          bottom: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
          padding: '10px 20px',
          background: 'rgba(212, 175, 55, 0.9)',
          color: 'black',
          border: 'none',
          borderRadius: '20px',
          cursor: 'pointer',
          fontWeight: 'bold',
          zIndex: 100,
          fontSize: '14px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.3)'
        }}
      >
        ⏭️ Saltar introducción
      </button>

      {/* Botón de diagnóstico */}
      {process.env.NODE_ENV === 'development' && (
        <div style={{
          position: 'fixed',
          top: '10px',
          right: '10px',
          background: 'rgba(0,0,0,0.7)',
          color: 'white',
          padding: '8px 12px',
          borderRadius: '5px',
          fontSize: '11px',
          fontFamily: 'monospace',
          zIndex: 1000
        }}>
          <div>Estado: {isLoading ? '🔄' : '✅'}</div>
          <div>showNext: {showNext ? '✅' : '❌'}</div>
          <button
            onClick={handleReset}
            style={{
              marginTop: '5px',
              padding: '3px 6px',
              background: '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: '3px',
              cursor: 'pointer',
              fontSize: '10px',
              width: '100%'
            }}
          >
            Reset App
          </button>
        </div>
      )}
    </div>
  );
};

export default HomePageUltraSimple;
