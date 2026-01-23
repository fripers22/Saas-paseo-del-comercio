"use client";

/**
 * HomePage Component - Versión Definitiva con Conexión a BD
 *
 * Mantiene conexión a base de datos a través de PlazoletasContext
 * Elimina hooks problemáticos (useHomeViewModel, useFlexibleTheme)
 * Implementa lógica directamente en el componente
 * Robusto con manejo de errores y fallbacks
 */

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, useLocation } from "../../../../lib/navigation";
import Header from "../../../../shared/components/Header";
import FacadeFullScreen from "../components/FacadeFullScreenHome/FacadeFullScreen";
import PlazaGrid from "../components/PlazaGrid";
import WelcomeSplashModal from "../components/ModalsHome/WelcomeSplashModal";
import { usePlazoletas } from "../../../../shared/context/PlazoletasContext";
import { mapCategoriesToPlazas } from "../../../../shared/data/Plazoletas/categoryIcons";

// Datos estáticos como fallback seguro (solo si la BD falla)
const STATIC_PLAZAS_FALLBACK = [
  {
    id: 1,
    nombre: "Plazoleta de Comidas",
    descripcion: "Restaurantes y comida rápida",
    icono: "/assets/IconsButtonsHome/pizza.svg",
    color: "#FF6B6B",
    slug: "comida",
  },
  {
    id: 2,
    nombre: "Tecnología",
    descripcion: "Electrónica y computación",
    icono: "/assets/IconsButtonsHome/computadora.avif",
    color: "#4ECDC4",
    slug: "tecnologia",
  },
  {
    id: 3,
    nombre: "Moda",
    descripcion: "Ropa y accesorios",
    icono: "/assets/IconsButtonsHome/ropa.avif",
    color: "#FFD166",
    slug: "moda",
  },
  {
    id: 4,
    nombre: "Hogar",
    descripcion: "Muebles y decoración",
    icono: "/assets/IconsButtonsHome/muebles.avif",
    color: "#06D6A0",
    slug: "hogar",
  },
  {
    id: 5,
    nombre: "Entretenimiento",
    descripcion: "Cine y juegos",
    icono: "/assets/IconsButtonsHome/juguetes.avif",
    color: "#118AB2",
    slug: "entretenimiento",
  },
  {
    id: 6,
    nombre: "Servicios",
    descripcion: "Bancos y oficinas",
    icono: "/assets/IconsButtonsHome/llave.avif",
    color: "#EF476F",
    slug: "servicios",
  },
];

// Mapeo de slugs a nombres de archivo de fondo
const STATIC_BACKGROUND_MAP = {
  comida: "fcomidas.avif",
  tecnologia: "ftecnologia.avif",
  moda: "fropa.avif",
  hogar: "fhogar.avif",
  entretenimiento: "fjuguetes.avif",
  servicios: "fservicios.avif",
};

// Función para mapear datos estáticos al formato de PlazaGrid
const mapStaticPlazasForGrid = (plazas, navigate) => {
  return plazas.map((plaza) => {
    const backgroundFile =
      STATIC_BACKGROUND_MAP[plaza.slug] || `${plaza.slug}.avif`;
    return {
      id: `plaza-${plaza.slug}`,
      name: plaza.nombre,
      path: `/plazoleta/${plaza.slug}`,
      image: plaza.icono,
      backgroundImage:
        plaza.imagenFondo || `/assets/fondocards/${backgroundFile}`,
      onClick: () => navigate(`/plazoleta/${plaza.slug}`, { state: { plaza } }),
      description: plaza.descripcion,
    };
  });
};

const HomePageDefinitiveDB = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // ========== ESTADOS LOCALES (reemplazan useHomeViewModel) ==========
  const [showNext, setShowNext] = useState(false);
  const [welcomeOpen, setWelcomeOpen] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [usingFallbackData, setUsingFallbackData] = useState(false);
  const [initializationError, setInitializationError] = useState(null);

  // ========== EFECTOS DE DEPURACIÓN (rastreo de cambios de estado) ==========
  useEffect(() => {
    console.log("🔍 ESTADO: showNext cambió a", showNext);
  }, [showNext]);

  useEffect(() => {
    console.log("🔍 ESTADO: isInitializing cambió a", isInitializing);
  }, [isInitializing]);

  useEffect(() => {
    console.log("🔍 ESTADO: usingFallbackData cambió a", usingFallbackData);
  }, [usingFallbackData]);

  useEffect(() => {
    console.log("🔍 ESTADO: welcomeOpen cambió a", welcomeOpen);
  }, [welcomeOpen]);

  // ========== REFS PARA CONTROL ==========
  const safetyTimeoutRef = useRef(null);
  const mountedRef = useRef(false);
  const initializationAttemptedRef = useRef(false);

  // ========== CONTEXTO DE PLAZOLETAS (CONEXIÓN A BD) ==========
  const {
    plazoletas: contextPlazoletas,
    isLoading: contextLoading,
    hasLoaded: contextHasLoaded,
    refetch: contextRefetch,
    error: contextError,
  } = usePlazoletas();

  console.log("🔍 Contexto de plazoletas:", {
    hasPlazoletas: !!contextPlazoletas,
    plazoletasCount: contextPlazoletas?.length || 0,
    isLoading: contextLoading,
    hasLoaded: contextHasLoaded,
    error: contextError,
    hasRefetch: !!contextRefetch,
  });

  // Efectos de depuración para variables del contexto (definidos después del contexto)
  useEffect(() => {
    console.log("🔍 ESTADO: contextHasLoaded cambió a", contextHasLoaded);
  }, [contextHasLoaded]);

  useEffect(() => {
    console.log(
      "🔍 ESTADO: contextPlazoletas count",
      contextPlazoletas?.length || 0,
    );
  }, [contextPlazoletas]);

  // ========== FUNCIONES DE UTILIDAD ==========

  // Función SEGURA para verificar sessionStorage
  const checkSessionStorage = useCallback(() => {
    try {
      console.log("🔍 checkSessionStorage ejecutándose");
      if (typeof window === "undefined") {
        console.log("🔍 window es undefined, retornando valores por defecto");
        return {
          available: false,
          hasSeenIntro: false,
          hasSeenWelcome: false,
        };
      }

      // Probar acceso básico
      const testKey = "__paseo_storage_test__";
      sessionStorage.setItem(testKey, "test");
      const testValue = sessionStorage.getItem(testKey);
      sessionStorage.removeItem(testKey);

      if (testValue !== "test") {
        return {
          available: false,
          hasSeenIntro: false,
          hasSeenWelcome: false,
        };
      }

      // Leer valores existentes
      const hasSeenIntro = sessionStorage.getItem("hasSeenIntro") === "true";
      const hasSeenWelcome =
        sessionStorage.getItem("hasSeenWelcome") === "true";

      console.log("🔍 checkSessionStorage valores:", {
        available: true,
        hasSeenIntro,
        hasSeenWelcome,
        rawHasSeenIntro: sessionStorage.getItem("hasSeenIntro"),
        rawHasSeenWelcome: sessionStorage.getItem("hasSeenWelcome"),
      });

      return {
        available: true,
        hasSeenIntro,
        hasSeenWelcome,
      };
    } catch (error) {
      console.warn("sessionStorage no disponible:", error.message);
      return {
        available: false,
        hasSeenIntro: false,
        hasSeenWelcome: false,
      };
    }
  }, []);

  // Función SEGURA para guardar en sessionStorage
  const saveToStorage = useCallback((key, value) => {
    try {
      if (typeof window !== "undefined" && sessionStorage) {
        sessionStorage.setItem(key, value);
        return true;
      }
    } catch (error) {
      console.warn(`Error guardando ${key} en sessionStorage:`, error);
    }
    return false;
  }, []);

  // ========== HANDLERS (reemplazan useHomeViewModel) ==========

  // Handler para completar la intro (reemplaza onIntroComplete de useHomeViewModel)
  const handleIntroComplete = useCallback(() => {
    saveToStorage("hasSeenIntro", "true");
    setShowNext(true);
  }, [saveToStorage]);

  // Handler para cerrar el modal de bienvenida
  const handleWelcomeClose = useCallback(() => {
    saveToStorage("hasSeenWelcome", "true");
    setWelcomeOpen(false);
  }, [saveToStorage]);

  // Handler para forzar mostrar siguiente pantalla (skip manual)
  const handleForceShowNext = useCallback(() => {
    saveToStorage("hasSeenIntro", "true");
    setShowNext(true);
    setIsInitializing(false);
  }, [saveToStorage]);

  // Handler para reiniciar la aplicación
  const handleResetApp = useCallback(() => {
    try {
      if (typeof window !== "undefined" && sessionStorage) {
        sessionStorage.removeItem("hasSeenIntro");
        sessionStorage.removeItem("hasSeenWelcome");
      }
    } catch (error) {
      console.warn("Error al resetear storage:", error);
    }
    window.location.reload();
  }, []);

  // ========== EFECTO DE INICIALIZACIÓN PRINCIPAL ==========
  useEffect(() => {
    console.log("🔍 useEffect de inicialización ejecutándose");

    // Evitar múltiples inicializaciones
    if (initializationAttemptedRef.current || typeof window === "undefined") {
      console.log("🔍 useEffect ya ejecutado o sin window, retornando");
      return;
    }

    initializationAttemptedRef.current = true;
    mountedRef.current = true;
    console.log("🔍 Refs configurados, iniciando initializeApplication");

    const initializeApplication = async () => {
      console.log("🔍 Iniciando initializeApplication");
      try {
        setIsInitializing(true);

        // 1. Verificar sessionStorage
        const storageInfo = checkSessionStorage();

        // 2. Obtener parámetro skipIntro del estado de navegación
        const skipIntroParam = location.state?.skipIntro || false;

        // 3. Configurar timeout de seguridad (7 segundos)
        safetyTimeoutRef.current = setTimeout(() => {
          if (!mountedRef.current) return;

          console.warn("⏰ Timeout de seguridad activado - Forzando showNext");
          setShowNext(true);
          setIsInitializing(false);
          setUsingFallbackData(true);
        }, 7000);

        // 4. Cargar plazoletas desde BD si es necesario
        let plazoletasToUse = [];
        let usingFallback = false;

        console.log("🔍 Estado del contexto antes de cargar:", {
          contextHasLoaded,
          hasRefetch: !!contextRefetch,
          contextPlazoletasCount: contextPlazoletas?.length || 0,
          contextError: contextError?.message || null,
        });

        try {
          // Intentar cargar desde contexto (BD)
          if (!contextHasLoaded && contextRefetch) {
            console.log("🔍 Ejecutando contextRefetch()...");
            try {
              await contextRefetch();
              console.log("🔍 contextRefetch completado");
            } catch (refetchError) {
              console.warn("🔍 Error en refetch:", refetchError);
              // Continuar con datos estáticos
            }
          }

          if (contextPlazoletas && contextPlazoletas.length > 0) {
            // ✅ ÉXITO: Usar datos de BD
            plazoletasToUse = contextPlazoletas;
            console.log(
              `✅ Cargadas ${contextPlazoletas.length} plazoletas desde BD`,
              contextPlazoletas.map((p) => ({
                id: p.id,
                name: p.name,
                slug: p.slug,
              })),
            );
          } else if (contextError) {
            console.warn("Error en contexto de plazoletas:", contextError);
            throw new Error("Contexto de plazoletas no disponible");
          } else {
            // Contexto vacío pero sin error - usar datos estáticos
            console.log("📦 Contexto vacío, usando datos estáticos", {
              hasPlazoletas: !!contextPlazoletas,
              plazoletasCount: contextPlazoletas?.length || 0,
              contextHasLoaded,
            });
            plazoletasToUse = STATIC_PLAZAS_FALLBACK;
            usingFallback = true;

            // Forzar carga inmediata con datos estáticos si es primera vez
            if (
              !skipIntroParam &&
              !storageInfo.hasSeenIntro &&
              !storageInfo.hasSeenWelcome
            ) {
              console.log(
                "🔍 Primera vez del usuario, usando datos estáticos inmediatamente",
              );
            }
          }
        } catch (contextErr) {
          console.warn("Error al cargar plazoletas desde BD:", contextErr);
          // Fallback a datos estáticos
          plazoletasToUse = STATIC_PLAZAS_FALLBACK;
          usingFallback = true;
        }

        // 5. Determinar si mostrar la vista principal
        // IMPORTANTE: Si ya tenemos datos (estáticos o BD), mostrar vista principal
        // El usuario puede saltar la intro manualmente si es su primera vez
        const shouldShowNext =
          skipIntroParam ||
          storageInfo.hasSeenIntro ||
          storageInfo.hasSeenWelcome ||
          (plazoletasToUse.length > 0 && !isInitializing);

        console.log("🔍 Cálculo de shouldShowNext:", {
          skipIntroParam,
          hasSeenIntro: storageInfo.hasSeenIntro,
          hasSeenWelcome: storageInfo.hasSeenWelcome,
          plazoletasToUseCount: plazoletasToUse.length,
          isInitializing,
          shouldShowNext,
          usingFallback,
        });

        // 6. Actualizar estado
        console.log("🔍 Actualizando estados:", {
          setShowNext: shouldShowNext,
          setIsInitializing: false,
          setUsingFallbackData: usingFallback,
        });
        setShowNext(shouldShowNext);
        setIsInitializing(false);
        setUsingFallbackData(usingFallback);
        setInitializationError(null);

        // 7. Limpiar timeout si ya determinamos el estado
        if (shouldShowNext && safetyTimeoutRef.current) {
          console.log("🔍 shouldShowNext es true, limpiando timeout");
          clearTimeout(safetyTimeoutRef.current);
        }

        // 8. Programar modal de bienvenida si es necesario
        if (shouldShowNext && !storageInfo.hasSeenWelcome && !skipIntroParam) {
          setTimeout(() => {
            if (mountedRef.current) {
              setWelcomeOpen(true);
            }
          }, 1000);
        }
      } catch (error) {
        console.error("❌ Error crítico en inicialización:", error);

        // En caso de error crítico, mostrar vista principal con datos estáticos
        setShowNext(true);
        setIsInitializing(false);
        setUsingFallbackData(true);
        setInitializationError(error.message);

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
      console.log("🔍 Cleanup del efecto de inicialización");
      mountedRef.current = false;
      if (safetyTimeoutRef.current) {
        clearTimeout(safetyTimeoutRef.current);
      }
    };
  }, [
    checkSessionStorage,
    location.state,
    contextPlazoletas,
    contextHasLoaded,
    contextRefetch,
    contextError,
  ]);

  // Efecto para verificar si estamos atascados en pantalla de carga
  useEffect(() => {
    const timer = setTimeout(() => {
      if (isInitializing && !showNext) {
        console.warn(
          "⚠️ POSIBLE BLOQUEO: Sigue en isInitializing después de 10 segundos",
          {
            isInitializing,
            showNext,
            contextHasLoaded,
            contextPlazoletasCount: contextPlazoletas?.length || 0,
            hasSeenIntro: checkSessionStorage().hasSeenIntro,
            hasSeenWelcome: checkSessionStorage().hasSeenWelcome,
          },
        );
      }
    }, 10000);

    return () => clearTimeout(timer);
  }, [isInitializing, showNext, contextHasLoaded, contextPlazoletas]);

  // ========== PREPARAR DATOS PARA PLAZAGRID ==========

  // Determinar qué datos usar: BD o fallback
  const plazasToUse = usingFallbackData
    ? STATIC_PLAZAS_FALLBACK
    : contextPlazoletas;

  console.log("🔍 Preparando datos para PlazaGrid:", {
    usingFallbackData,
    plazasToUseCount: plazasToUse?.length || 0,
    source: usingFallbackData ? "ESTÁTICOS" : "BD",
    contextPlazoletasCount: contextPlazoletas?.length || 0,
    staticPlazasCount: STATIC_PLAZAS_FALLBACK.length,
  });

  // Mapear datos al formato de PlazaGrid
  const plazasForGrid = usingFallbackData
    ? mapStaticPlazasForGrid(plazasToUse, navigate)
    : mapCategoriesToPlazas(plazasToUse, navigate);

  console.log("🔍 plazasForGrid mapeadas:", {
    count: plazasForGrid?.length || 0,
    firstPlaza: plazasForGrid[0]
      ? {
          id: plazasForGrid[0].id,
          name: plazasForGrid[0].name,
          backgroundImage: plazasForGrid[0].backgroundImage,
        }
      : null,
  });

  // Efecto para rastrear transición a vista principal
  useEffect(() => {
    if (showNext && !isInitializing) {
      console.log("🎯 TRANSICIÓN: Listo para mostrar vista principal", {
        showNext,
        isInitializing,
        plazasCount: plazasToUse?.length || 0,
        usingFallbackData,
        contextHasLoaded,
      });
    }
  }, [
    showNext,
    isInitializing,
    plazasToUse,
    usingFallbackData,
    contextHasLoaded,
  ]);

  // ========== RENDERIZADO ==========

  console.log("🔍 Renderizando HomePage:", {
    showNext,
    isInitializing,
    welcomeOpen,
    usingFallbackData,
    initializationError: initializationError || "ninguno",
    plazasForGridCount: plazasForGrid?.length || 0,
    contextPlazoletasCount: contextPlazoletas?.length || 0,
    contextHasLoaded,
    sessionStorage: checkSessionStorage(),
  });

  // Log para verificar qué vista se va a renderizar
  if (showNext) {
    console.log("🎯 RENDER: Mostrando vista principal (showNext=true)");
  } else if (isInitializing) {
    console.log("🔄 RENDER: Mostrando pantalla de carga (isInitializing=true)");
  } else {
    console.log(
      "🎬 RENDER: Mostrando intro (showNext=false, isInitializing=false)",
    );
  }

  // Pantalla de error (solo si hay error crítico y no estamos mostrando la vista principal)
  if (initializationError && !showNext && !isInitializing) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)",
          color: "white",
          fontFamily: "system-ui",
          padding: "20px",
          textAlign: "center",
        }}
      >
        <h1 style={{ color: "#dc3545", marginBottom: "20px" }}>
          ⚠️ Error en la aplicación
        </h1>

        <div
          style={{
            background: "rgba(220, 53, 69, 0.1)",
            padding: "20px",
            borderRadius: "10px",
            maxWidth: "600px",
            marginBottom: "20px",
            border: "1px solid rgba(220, 53, 69, 0.3)",
          }}
        >
          <p style={{ marginBottom: "15px" }}>{initializationError}</p>
          <p style={{ marginBottom: "15px", fontSize: "14px", color: "#aaa" }}>
            Usando datos estáticos como fallback
          </p>

          <div
            style={{
              display: "flex",
              gap: "10px",
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            <button
              onClick={handleForceShowNext}
              style={{
                padding: "10px 20px",
                background: "#d4af37",
                color: "black",
                border: "none",
                borderRadius: "5px",
                cursor: "pointer",
                fontWeight: "bold",
                minWidth: "150px",
              }}
            >
              Continuar con datos estáticos
            </button>

            <button
              onClick={handleResetApp}
              style={{
                padding: "10px 20px",
                background: "#6c757d",
                color: "white",
                border: "none",
                borderRadius: "5px",
                cursor: "pointer",
                minWidth: "150px",
              }}
            >
              Reiniciar aplicación
            </button>
          </div>
        </div>

        {/* Información de diagnóstico */}
        <div
          style={{
            background: "rgba(0,0,0,0.3)",
            padding: "15px",
            borderRadius: "8px",
            maxWidth: "600px",
            fontSize: "14px",
            textAlign: "left",
            marginTop: "20px",
          }}
        >
          <p>
            <strong>Información de diagnóstico:</strong>
          </p>
          <ul style={{ marginLeft: "20px", marginBottom: "0" }}>
            <li>
              Fuente de datos:{" "}
              {usingFallbackData ? "📦 Estáticos" : "📡 Base de datos"}
            </li>
            <li>Plazoletas cargadas: {plazasToUse.length}</li>
            <li>Contexto cargado: {contextHasLoaded ? "✅" : "❌"}</li>
            <li>Contexto error: {contextError ? "✅" : "❌"}</li>
          </ul>
        </div>
      </div>
    );
  }

  // Vista principal (después de la intro)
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
          <PlazaGrid plazas={plazasForGrid} />
        </FacadeFullScreen>

        <WelcomeSplashModal open={welcomeOpen} onClose={handleWelcomeClose} />

        {/* Panel de depuración (solo en desarrollo) */}
        {process.env.NODE_ENV === "development" && (
          <div
            style={{
              position: "fixed",
              bottom: "10px",
              right: "10px",
              background: "rgba(0,0,0,0.95)",
              color: "white",
              padding: "12px 15px",
              borderRadius: "6px",
              fontSize: "12px",
              maxWidth: "320px",
              zIndex: 9999,
              border: "1px solid #d4af37",
              fontFamily: "monospace",
              boxShadow: "0 4px 12px rgba(0,0,0,0.5)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "8px",
              }}
            >
              <strong style={{ color: "#d4af37" }}>
                🏬 Paseo del Comercio
              </strong>
              <button
                onClick={handleResetApp}
                style={{
                  padding: "3px 8px",
                  background: "#dc3545",
                  color: "white",
                  border: "none",
                  borderRadius: "3px",
                  cursor: "pointer",
                  fontSize: "10px",
                }}
              >
                Reset
              </button>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "5px",
                fontSize: "11px",
              }}
            >
              <div>Estado:</div>
              <div style={{ color: isInitializing ? "#ffd166" : "#06d6a0" }}>
                {isInitializing ? "🔄 Inicializando" : "✅ Listo"}
              </div>

              <div>Datos:</div>
              <div
                style={{
                  color: usingFallbackData ? "#ffd166" : "#06d6a0",
                }}
              >
                {usingFallbackData ? "📦 Estáticos" : "📡 BD"}
              </div>

              <div>Plazoletas:</div>
              <div>{plazasToUse.length}</div>

              <div>Contexto:</div>
              <div
                style={{
                  color: contextHasLoaded ? "#06d6a0" : "#ffd166",
                }}
              >
                {contextHasLoaded ? "✅ Cargado" : "🔄 Cargando"}
              </div>

              <div>Vio intro:</div>
              <div
                style={{
                  color: showNext ? "#06d6a0" : "#adb5bd",
                }}
              >
                {showNext ? "✅" : "❌"}
              </div>

              {initializationError && (
                <>
                  <div>Error:</div>
                  <div style={{ color: "#ef476f", fontSize: "10px" }}>⚠️</div>
                </>
              )}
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
      {isInitializing && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0,0,0,0.8)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            color: "white",
            zIndex: 1000,
          }}
        >
          <div
            style={{
              width: "50px",
              height: "50px",
              border: "3px solid #d4af37",
              borderTopColor: "transparent",
              borderRadius: "50%",
              animation: "spin 1s linear infinite",
              marginBottom: "20px",
            }}
          />

          <div style={{ fontSize: "18px", marginBottom: "10px" }}>
            Cargando Paseo del Comercio...
          </div>

          <div
            style={{
              fontSize: "14px",
              color: "#aaa",
              textAlign: "center",
              maxWidth: "300px",
            }}
          >
            Conectando con base de datos...
          </div>

          <style jsx>{`
            @keyframes spin {
              0% {
                transform: rotate(0deg);
              }
              100% {
                transform: rotate(360deg);
              }
            }
          `}</style>
        </div>
      )}

      {/* Botón para saltar intro manualmente */}
      <button
        onClick={handleForceShowNext}
        style={{
          position: "fixed",
          bottom: "20px",
          left: "50%",
          transform: "translateX(-50%)",
          padding: "12px 24px",
          background: "rgba(212, 175, 55, 0.9)",
          color: "black",
          border: "none",
          borderRadius: "25px",
          cursor: "pointer",
          fontWeight: "bold",
          zIndex: 1001,
          fontSize: "14px",
          boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
          transition: "all 0.3s ease",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = "rgba(212, 175, 55, 1)";
          e.currentTarget.style.transform = "translateX(-50%) scale(1.05)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = "rgba(212, 175, 55, 0.9)";
          e.currentTarget.style.transform = "translateX(-50%) scale(1)";
        }}
      >
        ⏭️ Saltar introducción
      </button>
    </div>
  );
};

export default HomePageDefinitiveDB;
