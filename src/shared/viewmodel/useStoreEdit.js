/**
 * useStoreEdit - Hook de viewmodel para carga de datos de tienda en modo edición
 * 
 * Responsabilidades:
 * - Cargar datos de una tienda existente para edición
 * - Procesar y formatear datos para el formulario
 * - Manejar transformaciones de URLs de redes sociales
 * - Exponer estados de carga y datos formateados
 * 
 * NO hace:
 * - Lógica de negocio (solo carga y transformación de datos)
 * - Acceso directo a Supabase
 * - Renderizado de UI
 * 
 * @created Activity #11 Lote 2 - TAREA-02 Sprint 2
 */

import { useState, useEffect } from 'react';
import { extractPhoneFromURL, extractCountryCode } from '../utils/whatsappHelpers';

/**
 * Helper para extraer string de valores que pueden ser string u objeto
 */
const getValueAsString = (value) => {
  if (!value) return null;
  
  if (typeof value === 'string') {
    return value.trim();
  }
  
  if (typeof value === 'object') {
    if (value.url && typeof value.url === 'string') {
      return value.url.trim();
    }
    if (value.url_imagen && typeof value.url_imagen === 'string') {
      return value.url_imagen.trim();
    }
  }
  
  return null;
};

/**
 * Procesa URLs de WhatsApp para extraer el número de teléfono
 */
const processWhatsappValue = (whatsappValue) => {
  const valueStr = getValueAsString(whatsappValue);
  
  // Si es objeto antiguo validado
  if (typeof whatsappValue === 'object' && whatsappValue?.valid === true && whatsappValue?.url) {
    const match = whatsappValue.url.match(/wa\.me\/(\+?[\d\s-]+)/);
    if (match && match[1]) {
      let phoneWithCode = match[1].replace(/[\s\-]/g, '');
      phoneWithCode = phoneWithCode.replace(/[^\d+]/g, '');
      return phoneWithCode;
    }
    return '';
  }
  
  // Si es URL de wa.me
  if (valueStr && valueStr.includes('wa.me/')) {
    const phoneNumber = extractPhoneFromURL(valueStr);
    if (phoneNumber) {
      return phoneNumber;
    }
  }
  
  // Si es número directo
  if (valueStr) {
    let phoneWithCode = valueStr.replace(/[\s\-]/g, '').replace(/[^\d+]/g, '');
    if (phoneWithCode && !phoneWithCode.startsWith('+')) {
      phoneWithCode = '+' + phoneWithCode;
    }
    return phoneWithCode;
  }
  
  return '';
};

export function useStoreEdit(storeId, isEditMode) {
  const [storeData, setStoreData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStoreData = async () => {
      // Solo cargar si está en modo edición y hay storeId
      if (!isEditMode || !storeId) {
        setStoreData(null);
        setInitializing(false);
        return;
      }

      setLoading(true);
      setInitializing(true);
      setError(null);

      try {
        // Obtener datos de la tienda con cache-busting
        const timestamp = Date.now();
        const response = await fetch(`/api/tiendas/${storeId}?_t=${timestamp}`);
        const result = await response.json();
        
        if (!result.success || !result.store) {
          throw new Error('No se obtuvieron datos válidos de la tienda');
        }

        const tienda = result.store;
        
        // Procesar redes sociales
        const redesSociales = tienda.redesSociales || {
          whatsapp: '',
          facebook: '',
          instagram: '',
          tiktok: '',
          x: ''
        };
        
        // Procesar WhatsApp
        const processedWhatsapp = processWhatsappValue(redesSociales.whatsapp);
        
        // Estructurar datos para el formulario
        const formattedData = {
          storeId: tienda.id,
          storeData: {
            name: tienda.nombre || tienda.name || '',
            description: tienda.descripcion || tienda.description || '',
            contactEmail: tienda.email || '',
            contactPhone: tienda.phone || '',
            location: {
              enabled: !!(tienda.direccion),
              address: tienda.direccion || ''
            },
            socialMedia: {
              whatsapp: processedWhatsapp,
              facebook: getValueAsString(redesSociales.facebook) || '',
              instagram: getValueAsString(redesSociales.instagram) || '',
              tiktok: getValueAsString(redesSociales.tiktok) || '',
              x: getValueAsString(redesSociales.x) || ''
            }
          },
          tags: tienda.tags || [],
          businessDays: tienda.businessDays || [],
          logo: tienda.logo || tienda.image || null
        };
        
        setStoreData(formattedData);
      } catch (err) {
        console.error('Error al cargar datos de la tienda:', err);
        setError(err.message);
      } finally {
        setLoading(false);
        setInitializing(false);
      }
    };

    fetchStoreData();
  }, [storeId, isEditMode]);

  return {
    storeData,
    loading,
    initializing,
    error
  };
}
