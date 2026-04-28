import { useEffect, useState } from 'react';
import { useTheme } from '../../../shared/context/ThemeContext';

const DEFAULT_CONFIG = {
  titulo_seccion: 'Equipo de Marketing',
  descripcion_general:
    'Quieres promocionar tu tienda o necesitas ayuda con publicidad dentro del centro comercial virtual? Nuestro equipo de marketing puede ayudarte.',
  numero_whatsapp: null,
  Correo: null,
  logo: '/assets/logo/logo-paseo.jpeg',
};

async function parseJsonSafely(response) {
  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    return null;
  }

  try {
    return await response.json();
  } catch {
    return null;
  }
}

export const useEquipoMarketing = () => {
  const { isDark } = useTheme();
  const [miembros, setMiembros] = useState([]);
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      setLoading(true);
      setError(null);

      let nextConfig = { ...DEFAULT_CONFIG };
      let nextMembers = [];

      try {
        const [membersRes, configRes] = await Promise.all([
          fetch('/api/equipo-marketing/members', { cache: 'no-store' }),
          fetch('/api/equipo-marketing/config', { cache: 'no-store' }),
        ]);

        if (membersRes.ok) {
          const membersData = await parseJsonSafely(membersRes);
          if (Array.isArray(membersData?.data)) {
            nextMembers = membersData.data;
          }
        }

        if (configRes.ok) {
          const configData = await parseJsonSafely(configRes);
          if (configData?.data && typeof configData.data === 'object') {
            nextConfig = { ...nextConfig, ...configData.data };
          }
        }
      } catch {
        setError('No se pudo cargar la informacion del equipo de marketing.');
      } finally {
        if (!isMounted) {
          return;
        }

        setMiembros(nextMembers);
        setConfig(nextConfig);
        setLoading(false);
      }
    };

    fetchData();

    return () => {
      isMounted = false;
    };
  }, []);

  const getWhatsAppUrl = () => {
    if (!config?.numero_whatsapp) {
      return null;
    }

    const numero = String(config.numero_whatsapp).replace(/\s+/g, '');
    const mensaje = encodeURIComponent(
      'Hola, me gustaria conocer mas sobre los servicios de marketing.'
    );

    return `https://wa.me/${numero}?text=${mensaje}`;
  };

  return {
    miembros,
    config,
    loading,
    error,
    showModal,
    setShowModal,
    isDark,
    getWhatsAppUrl,
  };
};

export default useEquipoMarketing;
