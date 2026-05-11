/**
 * Hook para precargar buffer dinámico de plazoletas según columna visible
 * 
 * Estrategia:
 * - Desktop: 5 cols visibles × 2 filas = 10 cards
 * - Mobile: 3 cols visibles × 2 filas = 6 cards
 * - Buffer: 2 columnas extra cada lado = 4 cards buffer
 * 
 * Optimizaciones:
 * - Debounce 150ms para navegación rápida
 * - AbortController para cancelar requests anteriores
 * - Cálculo preciso de índices (columna × 2 cards)
 * 
 * @param {Array} plazas - Array de plazoletas
 * @param {number} currentColumn - Columna actual del carrusel (pisoActual)
 * @param {boolean} isMobile - Si es dispositivo móvil
 * @param {Function} preloadImages - Función de precarga del hook anterior
 */

import { useEffect, useRef } from 'react';

export const useDynamicPlazaBuffer = (
  plazas, 
  currentColumn, 
  isMobile,
  preloadImages
) => {
  const abortControllerRef = useRef(null);
  const timeoutRef = useRef(null);

  useEffect(() => {
    if (!plazas?.length) return;
    
    // Cancelar precarga anterior
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Desktop: 5 cols × 2 rows = 10 cards | Mobile: 3 cols × 2 rows = 6 cards
    const visibleColumns = isMobile ? 3 : 5;
    const cardsPerColumn = 2; // SIEMPRE 2 filas
    const bufferColumns = 2; // 2 columnas extra = 4 cards buffer

    // Debounce 150ms para evitar sobrecarga en navegación rápida
    timeoutRef.current = setTimeout(() => {
      // Índice inicial de la card (currentColumn × 2)
      const startCardIdx = currentColumn * cardsPerColumn;
      // Índice final visible
      const visibleCardsCount = visibleColumns * cardsPerColumn;
      const endCardIdx = startCardIdx + visibleCardsCount;
      
      // Buffer: 2 columnas antes y después = 4 cards cada lado
      const bufferCardsCount = bufferColumns * cardsPerColumn;
      const bufferStart = Math.max(0, startCardIdx - bufferCardsCount);
      const bufferEnd = Math.min(plazas.length, endCardIdx + bufferCardsCount);

      const urlsToPreload = plazas
        .slice(bufferStart, bufferEnd)
        .map(p => p.url_imagen)
        .filter(Boolean);

      if (urlsToPreload.length > 0) {
        // Nueva señal de aborto para este batch
        abortControllerRef.current = new AbortController();
        preloadImages(urlsToPreload, abortControllerRef.current.signal);
      }
    }, 150);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (abortControllerRef.current) abortControllerRef.current.abort();
    };
  }, [currentColumn, isMobile, plazas, preloadImages]);
};
