import { useState, useEffect, useMemo } from 'react';
import { selectBestImageUrl } from '@/components/OptimizedImage';
import {
  getOrganizationMembers,
  getOrganizationLogo,
  getMemberStores
} from '@/services/organizationService';
import { getUserByIdUseCase, searchUsersByEmailUseCase } from '../application/use-cases/user-operations.use-case';

/**
 * Hook personalizado para gestionar datos de organización (REFACTORIZADO)
 * Centraliza toda la lógica de fetch, estados y CRUD
 * 
 * @param {Object} organizationProp - Organización desde props
 * @param {Object} dbUser - Usuario actual desde useAuthUser
 * @returns {Object} Estados y métodos de la organización
 */
export const useOrganizationData = (organizationProp, dbUser) => {
  const [organization, setOrganization] = useState(null);
  const [members, setMembers] = useState([]);
  const [stores, setStores] = useState([]);
  const [logoData, setLogoData] = useState(null);
  const [anfitrionName, setAnfitrionName] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchMember, setSearchMember] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  // Verificar si el usuario actual es el anfitrión
  const isAnfitrion = useMemo(() => {
    const anfitrionId = organization?.anfitrion_id || organization?.metadata?.anfitrionId;
    // Convertir ambos a string para evitar problemas de comparación entre tipos
    return anfitrionId && dbUser?.id && String(anfitrionId) === String(dbUser.id);
  }, [organization?.anfitrion_id, organization?.metadata?.anfitrionId, dbUser?.id]);

  // Cargar miembros
  const loadMembers = async (organizacionId) => {
    try {
      const result = await getOrganizationMembers(organizacionId);
      if (result.success && result.data) {
        setMembers(result.data);
      } else {
        setMembers([]);
      }
    } catch (error) {
      console.error('Error cargando miembros:', error);
      setMembers([]);
    }
  };

  // Cargar logo con variantes
  const loadLogo = async (organizacionId) => {
    console.log('🔍 [useOrganizationData] loadLogo iniciado para ID:', organizacionId);
    try {
      const result = await getOrganizationLogo(organizacionId);
      console.log('📦 [useOrganizationData] getOrganizationLogo result:', result);
      
      if (result.success && result.data) {
        console.log('📊 [useOrganizationData] Imágenes encontradas:', result.data.length);
        const logo = result.data.find(img => img.tipo_imagen === 'logo');
        
        if (logo) {
          console.log('✅ [useOrganizationData] Logo encontrado:', {
            url_imagen: logo.url_imagen,
            url_thumb: logo.url_thumb,
            url_medium: logo.url_medium,
            url_large: logo.url_large
          });
          setLogoData(logo);
        } else {
          console.warn('⚠️ [useOrganizationData] No se encontró imagen tipo logo');
        }
      } else {
        console.warn('⚠️ [useOrganizationData] API no retornó imágenes:', result);
      }
    } catch (error) {
      console.error('❌ [useOrganizationData] Error cargando logo:', error);
      setLogoData(null);
    }
  };

  // Cargar nombre del anfitrión (REFACTORIZADO con use-cases)
  const loadAnfitrionName = async (anfitrionId, emailAnfitrion) => {
    try {
      // Intentar por ID primero
      if (anfitrionId) {
        const result = await getUserByIdUseCase(anfitrionId);
        
        if (result.success && result.user) {
          setAnfitrionName(result.user.nombre_completo);
          return;
        }
      }
      
      // Si no funciona por ID, intentar por email
      if (emailAnfitrion) {
        const result = await searchUsersByEmailUseCase(emailAnfitrion);
        
        if (result.success && result.users && result.users.length > 0) {
          const usuario = result.users.find(u => u.email === emailAnfitrion);
          if (usuario) {
            setAnfitrionName(usuario.nombre_completo);
            return;
          }
        }
      }
      
      // Fallback
      setAnfitrionName(emailAnfitrion || null);
    } catch (error) {
      console.error('Error cargando anfitrión:', error);
      setAnfitrionName(emailAnfitrion || null);
    }
  };

  // Cargar tiendas de miembros
  const loadMemberStores = async (organizacionId) => {
    try {
      const result = await getMemberStores(organizacionId);
      if (result.success && result.data) {
        setStores(result.data);
      } else {
        setStores([]);
      }
    } catch (error) {
      console.error('Error cargando tiendas:', error);
      setStores([]);
    }
  };

  // Recargar todos los datos
  const reloadData = () => {
    if (organization?.id) {
      loadMembers(organization.id);
      loadLogo(organization.id);
      loadMemberStores(organization.id);
    }
  };

  // Efecto principal: cargar datos cuando cambia la organización
  useEffect(() => {
    console.log('🔄 [useOrganizationData] organizationProp cambió:', {
      tieneOrg: !!organizationProp,
      orgId: organizationProp?.id,
      orgName: organizationProp?.name,
      tieneLogoData: !!organizationProp?.logoData,
      logoDataPreview: organizationProp?.logoData ? {
        url_imagen: organizationProp.logoData.url_imagen,
        url_thumb: organizationProp.logoData.url_thumb,
        url_medium: organizationProp.logoData.url_medium,
        url_large: organizationProp.logoData.url_large
      } : null,
      tieneLogoImage: !!organizationProp?.logoImage
    });
    
    if (organizationProp) {
      const transformedOrg = {
        id: organizationProp.id,
        nombre: organizationProp.name,
        tipo: organizationProp.metadata?.tipo,
        descripcion: organizationProp.description,
        email_anfitrion: organizationProp.metadata?.emailAnfitrion,
        anfitrion_id: organizationProp.metadata?.anfitrionId,
        created_at: organizationProp.metadata?.fechaCreacion,
        organizacion_redes_sociales: organizationProp.organizacion_redes_sociales,
        socialMedia: organizationProp.socialMedia,
        ...organizationProp
      };
      
      setOrganization(transformedOrg);
      setIsLoading(false);
      
      // 🆕 Usar logoData del prop si viene disponible (con variantes)
      if (organizationProp.logoData) {
        console.log('📸 [useOrganizationData] Usando logoData del organizationProp:', organizationProp.logoData);
        setLogoData(organizationProp.logoData);
      } else if (organizationProp.logoImage) {
        // Fallback a logoImage si existe (para compatibilidad)
        console.log('📸 [useOrganizationData] Usando logoImage del organizationProp (sin variantes)');
        setLogoData({
          url_imagen: organizationProp.logoImage,
          alt: `Logo de ${transformedOrg.nombre}`
        });
      }
      
      if (organizationProp.id) {
        loadMembers(organizationProp.id);
        // Solo recargar logo si no lo tenemos del prop
        if (!organizationProp.logoData && !organizationProp.logoImage) {
          console.log('⚠️ [useOrganizationData] No hay logoData en prop, cargando desde API...');
          loadLogo(organizationProp.id);
        } else {
          console.log('✅ [useOrganizationData] Logo ya disponible en prop, no se recarga desde API');
        }
        loadMemberStores(organizationProp.id);
        
        if (transformedOrg.anfitrion_id || transformedOrg.email_anfitrion) {
          loadAnfitrionName(transformedOrg.anfitrion_id, transformedOrg.email_anfitrion);
        }
      }
    } else {
      setOrganization(null);
      setMembers([]);
      setLogoData(null);
      setStores([]);
      setIsLoading(false);
    }
  }, [organizationProp]);

  // Filtrado de miembros
  const filteredMembers = useMemo(() => {
    let filtered = members;

    // Filtrar por búsqueda
    if (searchMember) {
      const searchLower = searchMember.toLowerCase();
      filtered = filtered.filter((member) => {
        const name = member.nombre_completo || member.email || '';
        return name.toLowerCase().includes(searchLower);
      });
    }

    // Filtrar por estado
    if (filterStatus && filterStatus !== 'all') {
      filtered = filtered.filter((member) => member.status === filterStatus);
    }

    return filtered;
  }, [members, searchMember, filterStatus]);

  return {
    organization,
    members,
    filteredMembers,
    stores,
    logoData,
    anfitrionName,
    isAnfitrion,
    isLoading,
    searchMember,
    setSearchMember,
    filterStatus,
    setFilterStatus,
    reloadData,
    loadMembers,
    loadLogo,
    loadMemberStores
  };
};
