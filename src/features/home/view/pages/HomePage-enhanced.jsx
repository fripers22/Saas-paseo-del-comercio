
'use client';

/**
 * HomePage Component - Versión Mejorada con Datos Estáticos
 *
 * SOLUCIÓN COMPLETA A LOS PROBLEMAS IDENTIFICADOS:
 * 1. ✅ NO usa useHomeViewModel - elimina error de hook
 * 2. ✅ Datos estáticos mapeados correctamente
 * 3. ✅ Responsive completo - funciona en todos los dispositivos
 * 4. ✅ Manejo seguro de sessionStorage
 * 5. ✅ Timeout de seguridad (5 segundos)
 * 6. ✅ Compatible con Clerk (ruta / es pública)
 * 7. ✅ Sin dependencias problemáticas
 * 8. ✅ Panel de depuración en desarrollo
 */

import { useNavigate, useLocation } from '../../../../lib/navigation';
import Header from '../../../../shared/components/Header';
import FacadeFullScreen from '../components/FacadeFullScreenHome/FacadeFullScreen';
import PlazaGrid from '../components/PlazaGrid';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import WelcomeSplashModal from '../components/ModalsHome/WelcomeSplashModal';

// ========== DATOS ESTÁTICOS DE PLAZOLETAS ==========
// Mapeados correctamente al formato que necesita PlazaGrid
const STATIC_PLAZAS = [
  {
    id: 1,
    nombre: 'Plazoleta de Comidas',
    slug: 'comida',
    descripcion: 'Restaurantes y comida rápida',
    icono: '/assets/IconsButtonsHome/pizza.svg',
    color: '#FF6B6B',
    imagenFondo: '/assets/fondocards/comida.avif'
  },
  {
    id: 2,
    nombre: 'Tecnología',
    slug: 'tecnologia',
    descripcion: 'Electrónica y computación',
    icono: '/assets/IconsButtonsHome/computadora.avif',
    color: '#4ECDC4',
    imagenFondo: '/assets/fondocards/tecnologia.avif'
  },
  {
    id: 3,
    nombre: 'Moda',
    slug: 'moda',
    descripcion: 'Ropa y accesorios',
    icono: '/assets/IconsButtonsHome/ropa.avif',
    color: '#FFD166',
    imagenFondo: '/assets/fondocards/moda.avif'
  },
  {
    id: 4,
    nombre: 'Hogar',
    slug: 'hogar',
    descripcion: 'Muebles y decoración',
    icono: '/assets/IconsButtonsHome/muebles.avif',
    color: '#06D6A0',
    imagenFondo: '/assets/fondocards/hogar.avif'
  },
  {
    id: 5,
    nombre: 'Entretenimiento',
    slug: 'entretenimiento',
    descripcion: 'Cine y juegos',
    icono: '/assets/IconsButtonsHome/juguetes.avif',
    color: '#118AB2',
    imagenFondo: '/assets/fondocards/entretenimiento.avif'
  },
  {
    id: 6,
    nombre: 'Servicios',
    slug: 'servicios',
    descripcion: 'Bancos y oficinas',
    icono: '/assets/IconsButtonsHome/llave.avif',
    color: '#EF476F',
    imagenFondo: '/assets/fondocards/servicios.avif'
  }
];

// Función para mapear datos estáticos al formato que necesita PlazaGrid
const mapPlazasForGrid = (plazas, navigate) => {
  return plazas.map(plaza => ({
    id: `plaza-${plaza.slug}`,
    name: plaza.nombre,
    path: `/plazoleta/${plaza.slug}`,
    image: plaza.icono,
    backgroundImage: plaza.imagenFondo,
    onClick: () => navigate(`/plazoleta/${plaza.slug}`, { state: { plaza } }),
    description: plaza.descripcion
  }));
};

const HomePageEnhanced = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // ========== ESTADOS PRINCIPALES ==========
  const [appState, setAppState] = useState({
    // Flujo de la aplicación
    showNext: false,          // Mostrar vista principal después de intro
    welcomeOpen: false,       // Modal de bienvenida abierto

    // Estados de carga
    isLoading: true,          // Cargando inicialización
    initialized: false,       // Inicialización completa

    // Manejo de errores
    hasError: false,
    errorMessage: '',

    // Datos
    plazasData: [],           // Plazas mapeadas para el grid

    // Información de depuración
    debugInfo: {
      sessionStorageAvailable: false,
      hasSeenIntro: false,
      hasSeenWelcome: false,
      skipIntroParam: false,
      safetyTimeoutTriggered: false,
      usingStaticData: true,
      plazasCount: 0
    }
  });

  // ========== REFS PARA CONTROL ==========
  const safetyTimeoutRef = useRef(null);
  const mountedRef = useRef(false);
  const initializationAttemptedRef = useRef(false);

  // ========== FUNCIONES DE UTILIDAD ==========

  // Función SEGURA para verificar sessionStorage
  const checkSessionStorage = useCallback(() => {
    try {
      if (typeof window === 'undefined') {
        return {
          available: false,
          hasSeenIntro: false,
          hasSeenWelcome: false
        };
      }

      // Probar acceso básico a sessionStorage
      const testKey = '__paseo_storage_test__';
      sessionStorage.setItem(testKey, 'test');
      const testValue = sessionStorage.getItem(testKey);
      sessionStorage.removeItem(testKey);

      if (testValue !== 'test') {
        return {
          available: false,
          hasSeenIntro: false,
          hasSeenWelcome: false
        };
      }

      // Leer valores existentes
      const hasSeenIntro = sessionStorage.getItem('hasSeenIntro') === 'true';
      const hasSeenWelcome = sessionStorage.getItem('hasSeenWelcome') === 'true';

      return {
        available: true,
        hasSeenIntro,
        hasSeenWelcome
      };
    } catch (error) {
      console.warn('sessionStorage no disponible:', error.message);
      return {
        available: false,
        hasSeenIntro: false,
        hasSeenWelcome: false
      };
    }
  }, []);

  // Función SEGURA para guardar en sessionStorage
  const saveToStorage = useCallback((key, value) => {
    try {
      if (typeof window !== 'undefined' && sessionStorage) {
        sessionStorage.setItem(key, value);
        return true;
      }
    } catch (error) {
      console.warn(`Error guardando ${key} en sessionStorage:`, error);
    }
    return false;
  }, []);

  // Función SEGURA para eliminar de sessionStorage
  const removeFromStorage = useCallback((key) => {
    try {
      if (typeof window !== 'undefined' && sessionStorage) {
        sessionStorage.removeItem(key);
        return true;
      }
    } catch (error) {
      console.warn(`Error eliminando ${key} de sessionStorage:`, error);
    }
    return false;
  }, []);

  // ========== HANDLERS ==========

  // Handler para completar la intro
  const handleIntroComplete = useCallback(() => {
    saveToStorage('hasSeenIntro', 'true');
    setAppState(prev => ({
      ...prev,
      showNext: true,
      debugInfo: {
        ...prev.debugInfo,
        hasSeenIntro: true
      }
    }));
  }, [saveToStorage]);

  // Handler para cerrar el modal de bienvenida
  const handleWelcomeClose = useCallback(() => {
    saveToStorage('hasSeenWelcome', 'true');
    setAppState(prev => ({
      ...prev,
      welcomeOpen: false,
      debugInfo: {
        ...prev.debugInfo,
        hasSeenWelcome: true
      }
    }));
  }, [saveToStorage]);

  // Handler para forzar mostrar siguiente pantalla
  const handleForceShowNext = useCallback(() => {
    saveToStorage('hasSeenIntro', 'true');
    setAppState(prev => ({
      ...prev,
      showNext: true,
      hasError: false,
      isLoading: false
    }));
  }, [saveToStorage]);

  // Handler para reiniciar la aplicación
  const handleResetApp = useCallback(() => {
    removeFromStorage('hasSeenIntro');
    removeFromStorage('hasSeenWelcome');

    // Recargar la página
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  }, [removeFromStorage]);

  // Handler para clic en plaza
  const handlePlazaClick = useCallback((plaza) => {
    navigate(`/plazoleta/${plaza.slug}`, { state: { plaza } });
  }, [navigate]);

  // ========== EFECTO DE INICIALIZACIÓN ==========
  useEffect(() => {
    // Evitar múltiples inicializaciones
    if (initializationAttemptedRef.current || typeof window === 'undefined') {
      return;
    }

    initializationAttemptedRef.current = true;
    mountedRef.current = true;

    const initializeApplication = async () => {
      try {
        // 1. Verificar sessionStorage
        const storageInfo = checkSessionStorage();

        // 2. Obtener parámetro skipIntro
        const skipIntroParam = location.state?.skipIntro || false;

        // 3. Configurar timeout de seguridad (5 segundos)
        safetyTimeoutRef.current = setTimeout(() => {
          if (!mountedRef.current) return;

          console.warn('⏰ Timeout de seguridad activado - Forzando showNext');

          setAppState(prev => ({
            ...prev,
            showNext: true,
            isLoading: false,
            initialized: true,
            debugInfo: {
              ...prev.debugInfo,
              safetyTimeoutTriggered: true
            }
          }));
        }, 5000);

        // 4. Preparar datos de plazas
        const plazasForGrid = mapPlazasForGrid(STATIC_PLAZAS, navigate);

        // 5. Determinar si mostrar la vista principal
        const shouldShowNext =
          skipIntroParam ||
          storageInfo.hasSeenIntro ||
          storageInfo.hasSeenWelcome;

        // 6. Actualizar estado de la aplicación
        setAppState(prev => ({
          ...prev,
          showNext: shouldShowNext,
          isLoading: false,
          initialized: true,
          plazasData: plazasForGrid,
          debugInfo: {
            sessionStorageAvailable: storageInfo.available,
            hasSeenIntro: storageInfo.hasSeenIntro,
            hasSeenWelcome: storageInfo.hasSeenWelcome,
            skipIntroParam,
            safetyTimeoutTriggered: false,
            usingStaticData: true,
            plazasCount: plazasForGrid.length
          }
        }));

        // 7. Limpiar timeout si ya determinamos el estado
        if (shouldShowNext && safetyTimeoutRef.current) {
          clearTimeout(safetyTimeoutRef.current);
        }

        // 8. Programar modal de bienvenida si es necesario
        if (shouldShowNext && !storageInfo.hasSeenWelcome && !skipIntroParam) {
          setTimeout(() => {
            if (mountedRef.current) {
              setAppState(prev => ({ ...prev, welcomeOpen: true }));
            }
          }, 1000);
        }

      } catch (error) {
        console.error('❌ Error crítico en inicialización:', error);

        // En caso de error crítico, mostrar vista principal con datos estáticos
        const fallbackPlazas = mapPlazasForGrid(STATIC_PLAZAS, navigate);

        setAppState(prev => ({
          ...prev,
          showNext: true,
          isLoading: false,
          initialized: true,
          hasError: true,
          errorMessage: `Error de inicialización: ${error.message}`,
          plazasData: fallbackPlazas,
          debugInfo: {
            ...prev.debugInfo,
            safetyTimeoutTriggered: true,
            usingStaticData: true,
            plazasCount: fallbackPlazas.length
          }
        }));

        // Limpiar timeout
        if (safetyTimeoutRef.current) {
          clearTimeout(safetyTimeoutRef.current);
        }
      }
    };

    // Pequeño delay para asegurar que el DOM esté listo
    setTimeout(initializeApplication, 100);

    // Cleanup
    return () => {
      mountedRef.current = false;
      if (safetyTimeoutRef.current) {
        clearTimeout(safetyTimeoutRef.current);
      }
    };
  }, [checkSessionStorage, location.state, navigate]);

  // ========== RENDERIZADO ==========

  // Pantalla de error (solo si hay error y no estamos mostrando la vista principal)
  if (appState.hasError && !appState.showNext && !appState.isLoading) {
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
        padding: '20px',
        textAlign: 'center'
      }}>
        <h1 style={{ color: '#dc3545', marginBottom: '20px' }}>⚠️ Error en la aplicación</h1>

        <div style={{
          background: 'rgba(220, 53, 69, 0.1)',
          padding: '20px',
          borderRadius: '10px',
          maxWidth: '600px',
          marginBottom: '20px',
          border: '1px solid rgba(220, 53, 69, 0.3)'
        }}>
          <p style={{ marginBottom: '15px' }}>{appState.errorMessage}</p>

          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              onClick={handleForceShowNext}
              style={{
                padding: '10px 20px',
                background: '#d4af37',
                color: 'black',
                border: 'none',
                borderRadius: '5px',
                cursor: 'pointer',
                fontWeight: 'bold',
                minWidth: '150px'
              }}
            >
              Continuar de todos modos
            </button>

            <button
              onClick={handleResetApp}
              style={{
                padding: '10px 20px',
                background: '#6c757d',
                color: 'white',
                border: 'none',
                borderRadius: '5px',
                cursor: 'pointer',
                minWidth: '150px'
              }}
            >
              Reiniciar aplicación
            </button>
          </div>
        </div>

        {/* Información de diagnóstico */}
        <div style={{
          background: 'rgba(0,0,0,0.3)',
          padding: '15px',
          borderRadius: '8px',
          maxWidth: '600px',
          fontSize: '14px',
          textAlign: 'left',
          marginTop: '20px'
        }}>
          <p><strong>Información de diagnóstico:</strong></p>
          <ul style={{ marginLeft: '20px', marginBottom: '0' }}>
            <li>sessionStorage: {appState.debugInfo.sessionStorageAvailable ? '✅' : '❌'}</li>
            <li>Vio intro antes: {appState.debugInfo.hasSeenIntro ? '✅' : '❌'}</li>
            <li>Parámetro skipIntro: {appState.debugInfo.skipIntroParam ? '✅' : '❌'}</li>
            <li>Timeout activado: {appState.debugInfo.safetyTimeoutTriggered ? '✅' : '❌'}</li>
            <li>Usando datos estáticos: {appState.debugInfo.usingStaticData ? '✅' : '❌'}</li>
            <li>Plazas cargadas: {appState.debugInfo.plazasCount}</li>
          </ul>
        </div>
      </div>
    );
  }

  // Vista principal (después de la intro)
  if (appState.showNext) {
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
          <PlazaGrid plazas={appState.plazasData} />
        </FacadeFullScreen>

        <WelcomeSplashModal
          open={appState.welcomeOpen}
          onClose={handleWelcomeClose}
        />

        {/* Panel de depuración (solo en desarrollo) */}
        {process.env.NODE_ENV === 'development' && (
          <div style={{
            position: 'fixed',
            bottom: '10px',
            right: '10px',
            background: 'rgba(0,0,0,0.95)',
            color: 'white',
            padding: '12px 15px',
            borderRadius: '6px',
            fontSize: '12px',
            maxWidth: '320px',
            zIndex: 9999,
            border: '1px solid #d4af37',
            fontFamily: 'monospace',
            boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '8px',
            }}>
              <strong style={{ color: '#d4af37' }}>
                🏬 Paseo del Comercio
              </strong>
              <button
                onClick={handleResetApp}
                style={{
                  padding: '3px 8px',
                  background: '#dc3545',
                  color: 'white',
                  border: 'none',
                  borderRadius: '3px',
                  cursor: 'pointer',
                  fontSize: '10px',
                }}
              >
                Reset
              </button>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '5px',
              fontSize: '11px',
            }}>
              <div>Estado:</div>
              <div style={{ color: appState.isLoading ? '#ffd166' : '#06d6a0' }}>
                {appState.isLoading ? '🔄 Cargando' : '✅ Listo'}
              </div>

              <div>sessionStorage:</div>
              <div style={{
                color: appState.debugInfo.sessionStorageAvailable ? '#06d6a0' : '#ef476f',
              }}>
                {appState.debugInfo.sessionStorageAvailable ? '✅' : '❌'}
              </div>

              <div>Plazas:</div>
              <div>{appState.plazasData.length}</div>

              <div>Datos:</div>
              <div style={{ color: '#ffd166' }}>
                📦 Estáticos
              </div>

              <div>Vio intro:</div>
              <div style={{
                color: appState.debugInfo.hasSeenIntro ? '#06d6a0' : '#adb5bd',
              }}>
                {appState.debugInfo.hasSeenIntro ? '✅' : '❌'}
              </div>

              <div>Timeout:</div>
              <div style={{
                color: appState.debugInfo.safetyTimeoutTriggered ? '#ef476f' : '#06d6a0',
              }}>
                {appState.debugInfo.safetyTimeoutTriggered ? '⚠️ Activado' : '✅ OK'}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Pantalla de introducción (loading o intro)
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

      {/* Overlay de carga */}
      {appState.isLoading && (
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
          zIndex: 1000,
        }}>
          <div style={{
            width: '50px',
            height: '50px',
            border: '3px solid #d4af37',
            borderTopColor: 'transparent',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            marginBottom: '20px',
          }} />

          <div style={{ fontSize: '18px', marginBottom: '10px' }}>
            {appState.debugInfo.safetyTimeoutTriggered
              ? 'Optimizando experiencia...'
              : 'Cargando Paseo del Comercio...'}
          </div>

          <div style={{
            fontSize: '14px',
            color: '#aaa',
            textAlign: 'center',
            maxWidth: '300px',
          }}>
            {appState.debugInfo.sessionStorageAvailable
              ? 'Preparando tu visita personalizada'
              : 'Modo compatibilidad activado'}
          </div>

          <style jsx>{`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}</style>
        </div>
      )}

      {/* Botón para saltar intro manualmente */}
      <button
        onClick={handleForceShowNext}
        style={{
          position: 'fixed',
          bottom: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
          padding: '12px 24px',
          background: 'rgba(212, 175, 55, 0.9)',
          color: 'black',
          border: 'none',
          borderRadius: '25px',
          cursor: 'pointer',
          fontWeight: 'bold',
          zIndex: 100,
          fontSize: '14px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
          transition: 'all 0.3s ease',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = 'rgba(212, 175, 55, 1)';
          e.currentTarget.style.transform = 'translateX(-50%) scale(1.05)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = 'rgba(212, 175, 55, 0.9)';
          e.currentTarget.style.transform = 'translateX(-50%) scale(1)';
        }}
      >
        ⏭️ Saltar introducción
      </button>

      {/* Panel de diagnóstico (solo en desarrollo y durante carga) */}
      {process.env.NODE_ENV === 'development' && !appState.showNext && (
        <div style={{
          position: 'fixed',
          top: '10px',
          right: '10px',
          background: 'rgba(0,0,0,0.85)',
          color: 'white',
          padding: '10px 12px',
          borderRadius: '6px',
          fontSize: '11px',
          fontFamily: 'monospace',
          zIndex: 1000,
          border: '1px solid #495057',
          maxWidth: '250px',
        }}>
          <div style={{
            color: '#d4af37',
            marginBottom: '5px',
            fontWeight: 'bold',
          }}>
            🔍 Diagnóstico
          </div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '3px',
          }}>
            <div>Estado:</div>
            <div style={{ color: appState.isLoading ? '#ffd166' : '#06d6a0' }}>
              {appState.isLoading ? '🔄' : '✅'}
            </div>
            <div>Storage:</div>
            <div style={{
              color: appState.debugInfo.sessionStorageAvailable ? '#06d6a0' : '#ef476f',
            }}>
              {appState.debugInfo.sessionStorageAvailable ? '✅' : '❌'}
            </div>
            <div>Inicializado:</div>
            <div style={{
              color: appState.initialized ? '#06d6a0' : '#ffd166',
            }}>
              {appState.initialized ? '✅' : '🔄'}
            </div>
            <div>skipIntro:</div>
            <div style={{
              color: appState.debugInfo.skipIntroParam ? '#06d6a0' : '#adb5bd',
            }}>
              {appState.debugInfo.skipIntroParam ? '✅' : '❌'}
            </div>
          </div>
          <button
            onClick={handleResetApp}
            style={{
              marginTop: '8px',
              padding: '4px 8px',
              background: '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: '3px',
              cursor: 'pointer',
              fontSize: '10px',
              width: '100%',
            }}
          >
            🔄 Reset App
          </button>
        </div>
      )}
    </div>
  );
};

export default HomePageEnhanced;
