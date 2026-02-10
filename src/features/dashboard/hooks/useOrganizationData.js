import { useState, useEffect, useMemo } from 'react';
import { selectBestImageUrl } from '@/components/OptimizedImage';
import {
  getOrganizationMembers,
  getOrganizationLogo,
  getMemberStores
} from '@/services/organizationService';

/**
 * Hook personalizado para gestionar datos de organización
 * Centraliza toda la lógica de fetch, estados y CRUD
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
    try {
      const result = await getOrganizationLogo(organizacionId);
      if (result.success && result.data) {
        const logo = result.data.find(img => img.tipo_imagen === 'logo');
        if (logo) {
          setLogoData(logo);
        }
      }
    } catch (error) {
      console.error('Error cargando logo:', error);
      setLogoData(null);
    }
  };

  // Cargar nombre del anfitrión
  const loadAnfitrionName = async (anfitrionId, emailAnfitrion) => {
    try {
      let response = await fetch(`/api/usuarios/${anfitrionId}`);
      let result = await response.json();
      
      if (result.success && result.data) {
        setAnfitrionName(result.data.nombre_completo);
        return;
      }
      
      if (emailAnfitrion) {
        response = await fetch(`/api/usuarios/buscar?query=${encodeURIComponent(emailAnfitrion)}`);
        result = await response.json();
        
        if (result.success && result.data && result.data.length > 0) {
          const usuario = result.data.find(u => u.email === emailAnfitrion);
          if (usuario) {
            setAnfitrionName(usuario.nombre_completo);
            return;
          }
        }
      }
      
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
    if (organizationProp) {
      const transformedOrg = {
        id: organizationProp.id,
        nombre: organizationProp.name,
        tipo: organizationProp.metadata?.tipo,
        descripcion: organizationProp.description,
        email_anfitrion: organizationProp.metadata?.emailAnfitrion,
        anfitrion_id: organizationProp.metadata?.anfitrionId,
        created_at: organizationProp.metadata?.fechaCreacion,
        ...organizationProp
      };
      
      setOrganization(transformedOrg);
      setIsLoading(false);
      
      if (organizationProp.id) {
        loadMembers(organizationProp.id);
        loadLogo(organizationProp.id);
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

  // Filtrar miembros
  const filteredMembers = useMemo(() => {
    return members.filter(member => {
      const matchesSearch = 
        member.nombre.toLowerCase().includes(searchMember.toLowerCase()) ||
        member.email.toLowerCase().includes(searchMember.toLowerCase());
      
      const matchesStatus = filterStatus === 'all' || member.estado === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [members, searchMember, filterStatus]);

  return {
    // Estados
    organization,
    members,
    stores,
    logoData,
    anfitrionName,
    isLoading,
    isAnfitrion,
    searchMember,
    filterStatus,
    filteredMembers,
    
    // Setters
    setSearchMember,
    setFilterStatus,
    setOrganization,
    setMembers,
    
    // Métodos
    reloadData,
    loadMembers,
    loadLogo,
    loadMemberStores
  };
};
