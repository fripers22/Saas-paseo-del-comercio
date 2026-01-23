"use client";

/**
 * HomePage Simplificado - Versión limpia desde cero
 *
 * Objetivo: Funcionar correctamente sin complejidades
 * - Conexión simple a BD con fallback
 * - Intro básica con skip
 * - Vista principal con plazoletas
 * - Sin hooks problemáticos
 * - Sin logs de depuración excesivos
 */

import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "../../../../lib/navigation";
import Header from "../../../../shared/components/Header";
import FacadeFullScreen from "../components/FacadeFullScreenHome/FacadeFullScreen";
import PlazaGrid from "../components/PlazaGrid";
import WelcomeSplashModal from "../components/ModalsHome/WelcomeSplashModal";
import { usePlazoletas } from "../../../../shared/context/PlazoletasContext";
import { mapCategoriesToPlazas } from "../../../../shared/data/Plazoletas/categoryIcons";

// Datos estáticos como fallback seguro
const STATIC_PLAZAS = [
  {
    id: 1,
    nombre: "Comidas",
    descripcion: "Restaurantes y comida rápida",
    icono: "/assets/IconsButtonsHome/pizza.svg",
    slug: "comida",
  },
  {
    id: 2,
    nombre: "Tecnología",
    descripcion: "Electrónica y computación",
    icono: "/assets/IconsButtonsHome/computadora.avif",
    slug: "tecnologia",
  },
  {
    id: 3,
    nombre: "Moda",
    descripcion: "Ropa y accesorios",
    icono: "/assets/IconsButtonsHome/ropa.avif",
    slug: "moda",
  },
  {
    id: 4,
    nombre: "Hogar",
    descripcion: "Muebles y decoración",
    icono: "/assets/IconsButtonsHome/muebles.avif",
    slug: "hogar",
  },
  {
    id: 5,
    nombre: "Entretenimiento",
    descripcion: "Cine y juegos",
    icono: "/assets/IconsButtonsHome/juguetes.avif",
    slug: "entretenimiento",
  },
  {
    id: 6,
    nombre: "Servicios",
    descripcion: "Bancos y oficinas",
    icono: "/assets/IconsButtonsHome/llave.avif",
    slug: "servicios",
  },
];

// Mapeo de imágenes de fondo estáticas
const STATIC_BACKGROUNDS = {
  comida: "/assets/fondocards/fcomidas.avif",
  tecnologia: "/assets/fondocards/ftecnologia.avif",
  moda: "/assets/fondocards/fropa.avif",
  hogar: "/assets/fondocards/fhogar.avif",
  entretenimiento: "/assets/fondocards/fjuguetes.avif",
  servicios: "/assets/fondocards/fservicios.avif",
};

// Función para mapear datos estáticos
const mapStaticPlazas = (plazas, navigate) => {
  return plazas.map((plaza) => ({
    id: `plaza-${plaza.slug}`,
    name: plaza.nombre,
    path: `/plazoleta/${plaza.slug}`,
    image: plaza.icono,
    backgroundImage:
      STATIC_BACKGROUNDS[plaza.slug] || "/assets/fondocards/default.avif",
    onClick: () => navigate(`/plazoleta/${plaza.slug}`),
    description: plaza.descripcion,
  }));
};

const HomePageSimplificado = () => {
  const navigate = useNavigate();

  // Estados simples
  const [showMainView, setShowMainView] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [usingStaticData, setUsingStaticData] = useState(false);
  const [welcomeOpen, setWelcomeOpen] = useState(false);

  // Ref para controlar timeout
  const timeoutRef = useRef(null);
  const mountedRef = useRef(true);

  // Contexto de plazoletas
  const {
    plazoletas: bdPlazoletas,
    isLoading: bdLoading,
    hasLoaded: bdHasLoaded,
    refetch: bdRefetch,
    error: bdError,
  } = usePlazoletas();

  // Determinar qué datos usar
  const plazasToUse = usingStaticData ? STATIC_PLAZAS : bdPlazoletas;

  // Mapear datos para PlazaGrid
  const plazasForGrid = usingStaticData
    ? mapStaticPlazas(plazasToUse, navigate)
    : mapCategoriesToPlazas(plazasToUse, navigate);

  // Función para saltar intro
  const handleSkipIntro = () => {
    setShowMainView(true);
    setIsLoading(false);
  };

  // Función para completar intro
  const handleIntroComplete = () => {
    setShowMainView(true);
  };

  // Función para cerrar welcome modal
  const handleWelcomeClose = () => {
    setWelcomeOpen(false);
  };

  // Inicialización simple
  useEffect(() => {
    console.log(
      "🏁 [EFECTO] useEffect ejecutándose, mountedRef:",
      mountedRef.current,
    );
    if (!mountedRef.current) return;

    const init = async () => {
      console.log("🚀 [INIT] Iniciando inicialización...");
      try {
        console.log("⏰ [INIT] Configurando timeout de 5 segundos");
        // Timeout de seguridad (5 segundos)
        timeoutRef.current = setTimeout(() => {
          if (mountedRef.current) {
            console.log("⏱️ Timeout: Usando datos estáticos");
            setUsingStaticData(true);
            setShowMainView(true);
            setIsLoading(false);
          }
        }, 5000);

        // Intentar cargar datos de BD
        if (!bdHasLoaded && bdRefetch) {
          console.log("🔄 [DEBUG] Ejecutando bdRefetch()...");
          await bdRefetch();
          console.log("✅ [DEBUG] bdRefetch completado");
        }

        // DEBUG: Verificar estado del contexto
        console.log("🔍 [DEBUG] Estado del contexto:", {
          bdPlazoletas: bdPlazoletas,
          bdPlazoletasLength: bdPlazoletas?.length || 0,
          bdHasLoaded,
          bdLoading,
          bdError,
          usingStaticData,
        });

        // Lógica mejorada para determinar qué datos usar
        // Esperar un momento para que el contexto se actualice después de refetch
        await new Promise((resolve) => setTimeout(resolve, 100));

        // Volver a verificar después del delay
        console.log("🔍 [DEBUG] Verificación después de delay:", {
          bdPlazoletasLength: bdPlazoletas?.length || 0,
          bdHasLoaded,
          bdError,
          bdLoading,
        });

        // Determinar qué datos usar
        if (bdPlazoletas && bdPlazoletas.length > 0) {
          // ✅ Éxito: usar datos de BD
          console.log(`✅ ${bdPlazoletas.length} plazoletas desde BD`);
          setUsingStaticData(false);
        } else if (bdError) {
          // ❌ Error: usar datos estáticos
          console.log("⚠️ Error BD, usando datos estáticos");
          setUsingStaticData(true);
        } else if (!bdHasLoaded && bdLoading) {
          // 🔄 Aún cargando, esperar un poco más
          console.log(
            "🔄 BD aún cargando, usando datos estáticos temporalmente",
          );
          setUsingStaticData(true);
        } else {
          // ⚠️ BD vacía o no cargada: usar datos estáticos
          console.log("📦 BD vacía/no cargada, usando datos estáticos", {
            bdPlazoletasLength: bdPlazoletas?.length || 0,
            bdHasLoaded,
            bdError,
            bdLoading,
          });
          setUsingStaticData(true);
        }

        // Mostrar vista principal
        setShowMainView(true);
        setIsLoading(false);

        // Limpiar timeout si éxito
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }

        // Mostrar welcome modal después de 1 segundo
        setTimeout(() => {
          if (mountedRef.current) {
            setWelcomeOpen(true);
          }
        }, 1000);
      } catch (error) {
        console.error("❌ Error en inicialización:", error);
        // Fallback completo
        setUsingStaticData(true);
        setShowMainView(true);
        setIsLoading(false);

        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
      }
    };

    // Pequeño delay para asegurar montaje
    setTimeout(init, 100);

    // Cleanup
    return () => {
      mountedRef.current = false;
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [bdPlazoletas, bdHasLoaded, bdRefetch, bdError, bdLoading]);

  // Efecto separado para manejar cambios en los datos del contexto
  useEffect(() => {
    if (!mountedRef.current) return;

    console.log("📊 [EFECTO DATOS] Datos del contexto actualizados:", {
      bdPlazoletasLength: bdPlazoletas?.length || 0,
      bdHasLoaded,
      bdLoading,
      bdError,
      usingStaticData,
    });

    // Si ya tenemos datos de BD y estamos usando datos estáticos, cambiar a BD
    if (bdPlazoletas && bdPlazoletas.length > 0 && usingStaticData) {
      console.log(
        `🔄 Cambiando de estáticos a BD: ${bdPlazoletas.length} plazoletas`,
      );
      setUsingStaticData(false);
    }

    // Si BD falló pero ahora tiene datos, cambiar a BD
    if (bdPlazoletas && bdPlazoletas.length > 0 && bdHasLoaded && !bdError) {
      console.log(`✅ BD ahora tiene datos: ${bdPlazoletas.length} plazoletas`);
      setUsingStaticData(false);
    }
  }, [bdPlazoletas, bdHasLoaded, bdError, usingStaticData]);

  // Vista principal
  if (showMainView && !isLoading) {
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

        {/* Panel simple de depuración */}
        {process.env.NODE_ENV === "development" && (
          <div
            style={{
              position: "fixed",
              bottom: "10px",
              right: "10px",
              background: "rgba(0,0,0,0.9)",
              color: "white",
              padding: "8px 12px",
              borderRadius: "6px",
              fontSize: "11px",
              fontFamily: "monospace",
              zIndex: 9999,
              border: "1px solid #d4af37",
            }}
          >
            <div>🏬 Paseo Simplificado</div>
            <div>Datos: {usingStaticData ? "📦 Estáticos" : "📡 BD"}</div>
            <div>Plazoletas: {plazasToUse?.length || 0}</div>
          </div>
        )}
      </div>
    );
  }

  // Pantalla de intro/carga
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
      {isLoading && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0,0,0,0.7)",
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
              width: "40px",
              height: "40px",
              border: "3px solid #d4af37",
              borderTopColor: "transparent",
              borderRadius: "50%",
              animation: "spin 1s linear infinite",
              marginBottom: "15px",
            }}
          />

          <div style={{ fontSize: "16px", marginBottom: "8px" }}>
            Cargando Paseo del Comercio...
          </div>

          <div
            style={{
              fontSize: "13px",
              color: "#aaa",
              textAlign: "center",
              maxWidth: "250px",
            }}
          >
            {usingStaticData
              ? "Usando datos locales"
              : "Conectando con base de datos..."}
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

      {/* Botón para saltar intro */}
      <button
        onClick={handleSkipIntro}
        style={{
          position: "fixed",
          bottom: "20px",
          left: "50%",
          transform: "translateX(-50%)",
          padding: "10px 20px",
          background: "rgba(212, 175, 55, 0.9)",
          color: "black",
          border: "none",
          borderRadius: "20px",
          cursor: "pointer",
          fontWeight: "bold",
          zIndex: 1001,
          fontSize: "13px",
          boxShadow: "0 4px 10px rgba(0,0,0,0.3)",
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

export default HomePageSimplificado;
