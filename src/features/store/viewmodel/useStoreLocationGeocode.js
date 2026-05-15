import { useEffect, useMemo, useState } from 'react';

export const useStoreLocationGeocode = (address) => {
  const [coordinates, setCoordinates] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const normalizedAddress = useMemo(() => {
    if (!address || typeof address !== 'string') return '';
    const trimmed = address.trim();
    if (!trimmed) return '';
    const hasCountry = /\bcolombia\b/i.test(trimmed);
    return hasCountry ? trimmed : `${trimmed}, Colombia`;
  }, [address]);

  useEffect(() => {
    let isActive = true;

    const geocode = async () => {
      if (!normalizedAddress) {
        if (isActive) setCoordinates(null);
        return;
      }

      setIsLoading(true);

      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=co&accept-language=es&q=${encodeURIComponent(normalizedAddress)}`
        );

        if (!response.ok) {
          if (isActive) setCoordinates(null);
          return;
        }

        const results = await response.json();
        const bestMatch = Array.isArray(results) && results.length > 0 ? results[0] : null;

        if (isActive) {
          setCoordinates(
            bestMatch?.lat && bestMatch?.lon
              ? { lat: bestMatch.lat, lon: bestMatch.lon }
              : null
          );
        }
      } catch (error) {
        if (isActive) setCoordinates(null);
      } finally {
        if (isActive) setIsLoading(false);
      }
    };

    geocode();

    return () => {
      isActive = false;
    };
  }, [normalizedAddress]);

  return { coordinates, isLoading };
};
