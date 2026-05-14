import { useState, useCallback } from 'react';

export const useLocationSearch = () => {
  const [candidates, setCandidates] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState('');

  const normalizeQuery = useCallback((query) => {
    const trimmedQuery = query.trim();
    if (!trimmedQuery) return '';

    const hasCountry = /\bcolombia\b/i.test(trimmedQuery);
    return hasCountry ? trimmedQuery : `${trimmedQuery}, Colombia`;
  }, []);

  const clearCandidates = useCallback(() => {
    setCandidates([]);
    setError('');
  }, []);

  const searchAddress = useCallback(async (query) => {
    const normalizedQuery = normalizeQuery(query);
    if (!normalizedQuery) {
      setError('');
      setCandidates([]);
      return [];
    }

    setIsSearching(true);
    setError('');

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=5&countrycodes=co&accept-language=es&q=${encodeURIComponent(normalizedQuery)}`
      );

      if (!response.ok) {
        throw new Error('Geocoding error');
      }

      const results = await response.json();
      const formatted = Array.isArray(results)
        ? results.map((item) => ({
            displayName: item.display_name,
            lat: item.lat,
            lon: item.lon,
            type: item.type || '',
            importance: item.importance || 0
          }))
        : [];

      setCandidates(formatted);
      if (formatted.length === 0) {
        setError('No encontramos resultados. Agrega ciudad y pais.');
      }

      return formatted;
    } catch (fetchError) {
      setCandidates([]);
      setError('No se pudo validar la ubicacion. Intenta de nuevo.');
      return [];
    } finally {
      setIsSearching(false);
    }
  }, []);

  return {
    candidates,
    isSearching,
    error,
    searchAddress,
    clearCandidates
  };
};
