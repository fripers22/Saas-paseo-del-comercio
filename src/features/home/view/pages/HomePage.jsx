"use client";

/**
 * HomePage Component - Vista Principal
 *
 * Versión simplificada: Siempre muestra la vista interior, omite la introducción de fachada.
 *
 * DATOS CENTRALIZADOS: Este componente consulta las categorías/plazas
 * desde shared/data/categories.js (CATEGORIES_ARRAY)
 *
 * Beneficios:
 * - Un solo punto de verdad para datos de categorías
 * - Preparado para conexión con BD (cambiar solo shared/data/categories.js)
 * - Consistencia con CategoryPage y otras vistas
 *
 * Nota: Los iconos de assets se gestionan en shared/data/categoryIcons.js
 */

import { useNavigate, useLocation } from "../../../../lib/navigation";
import Header from "../../../../shared/components/Header";
import { useFlexibleTheme } from "../../../../shared/context/useFlexibleTheme";

import PlazaGrid from "../components/PlazaGrid";
import React, { useEffect, useState } from "react";
import { usePlazoletas } from "../../../../shared/context/PlazoletasContext";
import { mapCategoriesToPlazas } from "../../../../shared/data/Plazoletas/categoryIcons";
// CSS importado en _app.jsx

const HomePage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isDark } = useFlexibleTheme();
  const [backgroundImage, setBackgroundImage] = useState(
    "/assets/ImagesBackgroundHome/interior.avif",
  );

  // Usar context en lugar de fetch directo
  const {
    plazoletas,
    isLoading: isLoadingPlazas,
    refetch,
    hasLoaded,
  } = usePlazoletas();

  // ✅ Cargar plazoletas solo cuando se necesitan (HomePage)
  useEffect(() => {
    if (!hasLoaded) {
      refetch();
    }
  }, [hasLoaded, refetch]);

  // Manejar imagen de fondo responsiva
  useEffect(() => {
    if (typeof window === "undefined") return;

    const updateBackgroundImage = () => {
      const isMobile = window.innerWidth < 768;
      setBackgroundImage(
        isMobile
          ? "/assets/ImagesBackgroundHome/interior-mobile.avif"
          : "/assets/ImagesBackgroundHome/interior.avif",
      );
    };

    updateBackgroundImage();
    window.addEventListener("resize", updateBackgroundImage);

    return () => window.removeEventListener("resize", updateBackgroundImage);
  }, []);

  // Preparar datos de plazas con handlers usando datos del context
  const plazasWithHandlers = mapCategoriesToPlazas(plazoletas, navigate);

  return (
    <div>
      {/* Header global sincronizado con ThemeContext */}
      <Header />

      <div
        style={{
          position: "relative",
          minHeight: "100vh",
          backgroundImage: `url('${backgroundImage}')`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          backgroundAttachment: "fixed",
        }}
      >
        {/* Grid de plazas - mismo para desktop y mobile */}
        <PlazaGrid plazas={plazasWithHandlers} />
      </div>
    </div>
  );
};

export default HomePage;
