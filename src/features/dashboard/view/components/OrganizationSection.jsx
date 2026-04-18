import React, { useState, useEffect } from 'react';
import { fetchOrganizationFromAPIUseCase } from '../../../organization/application/use-cases/fetch-organization-from-api.use-case';
import { ROLES } from '../../../organization/domain/constants';
import { useAuthUser } from '@/features/dashboard/viewmodel/dashboard-data.contract';
import CreateOrganizationModal from './CreateOrganizationModal';
import ManageOrganizationPanel from './ManageOrganizationPanel';

// TEMPORARY: getCurrentUser is mock-only, will be removed when proper auth is in place
import { getCurrentUser } from '@/store/data/organizationData';

/**
 * OrganizationSection - Sección principal de gestión de organizaciones
 * Renderiza diferentes vistas según el estado:
 * 1. No es emprendedor: Mensaje de acceso denegado
 * 2. Es emprendedor sin organización: Estado vacío con botón crear
 * 3. Es emprendedor con organización: Panel de administración
 */
const OrganizationSection = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const [organization, setOrganization] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isVerifying, setIsVerifying] = useState(true);
  const { dbUser, clerkUser } = useAuthUser();

  // Detectar tema oscuro
  useEffect(() => {
    const checkTheme = () => {
      const theme = document.documentElement.getAttribute('data-theme');
      setIsDarkMode(theme === 'dark');
    };
    
    checkTheme();
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });
    
    return () => observer.disconnect();
  }, []);

  // Cargar datos iniciales solo cuando dbUser esté disponible
  useEffect(() => {
    console.log('🔵 [OrganizationSection] useEffect - Verificando usuarios:', {
      tieneDbUser: !!dbUser,
      tieneClerkUser: !!clerkUser,
      dbUserId: dbUser?.id,
      clerkUserId: clerkUser?.id
    });
    
    // Solo cargar si tenemos dbUser disponible
    if (dbUser && clerkUser) {
      console.log('✅ [OrganizationSection] Usuarios disponibles, llamando loadData...');
      loadData();
    } else {
      console.log('⏳ [OrganizationSection] Esperando usuarios...');
    }
  }, [dbUser, clerkUser]);

  const loadData = async () => {
    console.log('🔄 [OrganizationSection] Iniciando loadData...');
    setIsLoading(true);
    setIsVerifying(true);
    try {
      const user = getCurrentUser();
      console.log('👤 [OrganizationSection] Usuario actual:', user);
      setCurrentUser(user);
      
      console.log('🔍 [OrganizationSection] Buscando organización con:', {
        dbUserId: dbUser?.id,
        clerkUserId: clerkUser?.id
      });
      
      // Verificar organización desde las tiendas del usuario
      const org = await fetchOrganizationFromAPIUseCase(dbUser?.id, clerkUser?.id);
      
      console.log('📊 [OrganizationSection] Respuesta fetchOrganizationFromAPI:', {
        tieneOrg: !!org,
        orgId: org?.id,
        orgName: org?.name,
        tieneLogoData: !!org?.logoData,
        logoData: org?.logoData,
        tieneLogoImage: !!org?.logoImage,
        logoImage: org?.logoImage
      });
      
      if (org) {
        console.log('✅ [OrganizationSection] Organización encontrada:');
        console.log('   - ID:', org.id);
        console.log('   - Nombre:', org.name);
        console.log('   - anfitrion_id:', org.metadata?.anfitrionId);
        console.log('   - dbUserId actual:', dbUser?.id);
        console.log('   - ¿Coinciden?:', org.metadata?.anfitrionId === dbUser?.id);
        setOrganization(org);
      } else {
        console.log('⚠️ [OrganizationSection] No se encontró organización');
        setOrganization(null);
      }
    } catch (error) {
      console.error('❌ [OrganizationSection] Error en loadData:', error);
      setOrganization(null);
    } finally {
      setIsLoading(false);
      setIsVerifying(false);
      console.log('🏁 [OrganizationSection] loadData completado');
    }
  };

  const handleOrganizationCreated = async (newOrg) => {
    // Esperar un momento para que la BD se sincronice completamente
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Intentar cargar la organización con retry
    let attempts = 0;
    const maxAttempts = 3;
    
    while (attempts < maxAttempts) {
      try {
        const org = await fetchOrganizationFromAPIUseCase(dbUser?.id, clerkUser?.id);
        
        if (org && org.id === newOrg.id) {
          // Organización encontrada y validada
          setOrganization(org);
          setShowCreateModal(false);
          return;
        }
        
        // Si no se encontró, esperar antes de reintentar
        if (attempts < maxAttempts - 1) {
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      } catch (error) {
        // Silenciar error y continuar con los reintentos
      }
      
      attempts++;
    }
    
    // Si después de todos los intentos no se pudo cargar, recargar toda la data
    await loadData();
    setShowCreateModal(false);
  };

  // ========================================
  // RENDERIZADO: Cargando o Verificando
  // ========================================
  // Mostrar loading si está cargando, verificando, o si aún no hay dbUser
  if (isLoading || isVerifying || !dbUser) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '400px',
        padding: '2rem'
      }}>
        <img 
          src="/assets/loading/cargando.gif" 
          alt="Cargando..." 
          style={{
            width: '80px',
            height: '80px',
            marginBottom: '1.5rem',
            mixBlendMode: 'multiply',
            filter: 'contrast(1.2)'
          }}
        />
        <p style={{
          fontSize: '16px',
          color: isDarkMode ? '#a0a0a0' : '#6b7280',
          fontWeight: '500'
        }}>
          Verificando organización...
        </p>
      </div>
    );
  }

  // ========================================
  // RENDERIZADO: No es emprendedor
  // ========================================
  if (!currentUser || currentUser.rols_id !== ROLES.EMPRENDEDOR) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '400px',
        padding: '2rem',
        textAlign: 'center'
      }}>
        <div style={{
          fontSize: '80px',
          marginBottom: '1rem',
          opacity: 0.5
        }}>
          🔒
        </div>
        <h2 style={{
          fontSize: '24px',
          fontWeight: '700',
          color: isDarkMode ? '#ffffff' : '#1f2937',
          marginBottom: '0.5rem'
        }}>
          Acceso Restringido
        </h2>
        <p style={{
          fontSize: '16px',
          color: isDarkMode ? '#a0a0a0' : '#6b7280',
          maxWidth: '500px',
          lineHeight: '1.6'
        }}>
          Solo los usuarios con rol de <strong>Emprendedor</strong> pueden gestionar organizaciones.
        </p>
      </div>
    );
  }

  // ========================================
  // RENDERIZADO: No tiene organización
  // ========================================
  if (!organization) {
    return (
      <>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '400px',
          padding: '2rem',
          textAlign: 'center'
        }}>
          <div style={{
            fontSize: '100px',
            marginBottom: '1.5rem',
            background: isDarkMode 
              ? 'linear-gradient(135deg, rgba(201, 162, 39, 0.2), rgba(244, 208, 63, 0.1))'
              : 'linear-gradient(135deg, rgba(201, 162, 39, 0.1), rgba(244, 208, 63, 0.05))',
            borderRadius: '50%',
            width: '160px',
            height: '160px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: isDarkMode ? '2px solid rgba(201, 162, 39, 0.3)' : '2px solid rgba(201, 162, 39, 0.2)'
          }}>
            🏢
          </div>
          
          <h2 style={{
            fontSize: '28px',
            fontWeight: '700',
            color: isDarkMode ? '#ffffff' : '#1f2937',
            marginBottom: '0.75rem'
          }}>
            No tienes una organización
          </h2>
          
          <p style={{
            fontSize: '16px',
            color: isDarkMode ? '#a0a0a0' : '#6b7280',
            maxWidth: '500px',
            lineHeight: '1.6',
            marginBottom: '2rem'
          }}>
            No eres anfitrión ni miembro de ninguna organización actualmente. Crea una organización para invitar miembros y gestionar tu equipo.
          </p>
          
          <button
            onClick={() => setShowCreateModal(true)}
            style={{
              padding: '14px 32px',
              background: 'linear-gradient(135deg, #c9a227, #f4d03f)',
              color: '#1a1a1a',
              border: 'none',
              borderRadius: '12px',
              fontSize: '16px',
              fontWeight: '700',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(201, 162, 39, 0.3)',
              transition: 'all 0.3s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 6px 16px rgba(201, 162, 39, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(201, 162, 39, 0.3)';
            }}
          >
            <span style={{ fontSize: '20px' }}>+</span>
            Crear Organización
          </button>
        </div>

        {/* Modal de creación */}
        {showCreateModal && (
          <CreateOrganizationModal
            isOpen={showCreateModal}
            onClose={() => setShowCreateModal(false)}
            onSuccess={handleOrganizationCreated}
          />
        )}
      </>
    );
  }

  // ========================================
  // RENDERIZADO: Tiene organización
  // ========================================
  return (
    <ManageOrganizationPanel
      organization={organization}
      currentUser={currentUser}
      onUpdate={loadData}
    />
  );
};

export default OrganizationSection;
