/**
 * =========================================
 * CONTEXT: Plazoletas Globales
 * =========================================
 *
 * Provider para compartir datos de plazoletas entre componentes
 * y evitar múltiples llamadas a la API.
 */

import React, { createContext, useContext, useState, useEffect } from "react";
import { CATEGORIES_ARRAY } from "../data/Plazoletas/categories";
import { getAllPlazoletas } from "../data/Plazoletas/service";

const PlazoletasContext = createContext();

export const usePlazoletas = () => {
  const context = useContext(PlazoletasContext);
  if (!context) {
    throw new Error("usePlazoletas debe usarse dentro de PlazoletasProvider");
  }
  return context;
};

export const PlazoletasProvider = ({ children }) => {
  const [plazoletas, setPlazoletas] = useState(CATEGORIES_ARRAY);
  const [isLoading, setIsLoading] = useState(false); // ✅ Cambiar a false por defecto
  const [error, setError] = useState(null);
  const [hasLoaded, setHasLoaded] = useState(false); // ✅ Nuevo estado
  const loadingRef = React.useRef(false); // 🔒 Prevenir race conditions

  useEffect(() => {
    // ✅ CARGAR AUTOMÁTICAMENTE desde caché o API en el montaje inicial
    const loadInitialData = async () => {
      if (loadingRef.current || hasLoaded) return;
      loadingRef.current = true;

      setIsLoading(true);
      try {
        // Usar servicio centralizado que primero intenta cache
        const dynamicPlazoletas = await getAllPlazoletas();

        console.log(
          "📊 [CONTEXTO] Estableciendo plazoletas desde carga automática:",
          {
            count: dynamicPlazoletas.length,
            plazas: dynamicPlazoletas.map((p) => ({
              id: p.id,
              name: p.name,
              slug: p.slug,
            })),
            source: dynamicPlazoletas.length > 0 ? "BD/cache" : "estáticos",
          },
        );
        setPlazoletas(dynamicPlazoletas);
        setHasLoaded(true);
        setError(null);
        console.log("✅ PlazoletasContext: Datos cargados automáticamente", {
          count: dynamicPlazoletas.length,
          source: dynamicPlazoletas.length > 0 ? "BD/cache" : "estáticos",
        });
      } catch (err) {
        console.error("Error cargando plazoletas iniciales:", err);
        setError(err);
        // Mantener datos estáticos como fallback
      } finally {
        setIsLoading(false);
        loadingRef.current = false;
      }
    };

    // Solo cargar en el cliente
    if (typeof window !== "undefined") {
      loadInitialData();
    }
  }, []); // Solo se ejecuta una vez al montar

  const refetch = async (force = false) => {
    // 🔒 Prevenir múltiples llamadas simultáneas
    if (!force && (hasLoaded || loadingRef.current)) return;
    loadingRef.current = true;

    setIsLoading(true);
    try {
      // Si force=true, limpiar cache primero
      if (force && typeof window !== "undefined") {
        localStorage.removeItem("plazoletas_cache");
      }

      // ✅ Usar servicio centralizado con cache de 24 horas
      const dynamicPlazoletas = await getAllPlazoletas();

      console.log("📊 [CONTEXTO] Estableciendo plazoletas desde refetch:", {
        count: dynamicPlazoletas.length,
        plazas: dynamicPlazoletas.map((p) => ({
          id: p.id,
          name: p.name,
          slug: p.slug,
        })),
        force,
        hadCache: !force && hasLoaded,
      });
      setPlazoletas(dynamicPlazoletas);
      setHasLoaded(true);
      setError(null);
    } catch (err) {
      console.error("Error cargando plazoletas:", err);
      setError(err);
    } finally {
      setIsLoading(false);
      loadingRef.current = false; // 🔒 Liberar el lock
    }
  };

  const value = {
    plazoletas,
    isLoading,
    error,
    hasLoaded,
    refetch,
  };

  return (
    <PlazoletasContext.Provider value={value}>
      {children}
    </PlazoletasContext.Provider>
  );
};
