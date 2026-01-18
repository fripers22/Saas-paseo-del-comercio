/**
 * =========================================
 * EJEMPLOS DE USO - Sistema de Login
 * =========================================
 * 
 * Este archivo contiene ejemplos prácticos de cómo usar
 * el sistema de autenticación con Clerk y Supabase
 */

// =========================================
// EJEMPLO 1: Componente de Perfil Simple
// =========================================

import { useAuthUser } from '@/shared/data/Login/useAuthUser';

function EjemploPerfilSimple() {
  const { clerkUser, dbUser, isLoading, isAuthenticated } = useAuthUser();

  if (isLoading) {
    return <div>Cargando perfil...</div>;
  }

  if (!isAuthenticated) {
    return <div>Por favor, inicia sesión</div>;
  }

  return (
    <div className="perfil-usuario">
      {/* Imagen de Clerk */}
      <img src={clerkUser.imageUrl} alt="Avatar" />
      
      {/* Datos de Supabase */}
      <h2>{dbUser.nombre_completo}</h2>
      <p>Email: {dbUser.email}</p>
      <p>Teléfono: {dbUser.telefono || 'No especificado'}</p>
      <p>Rol: {dbUser.rol}</p>
      <p>Estado: {dbUser.estado_usuario}</p>
      <p>Miembro desde: {new Date(dbUser.fecha_registro).toLocaleDateString()}</p>
    </div>
  );
}

// =========================================
// EJEMPLO 2: Mostrar Proveedor de Login
// =========================================

function EjemploProveedorLogin() {
  const { provider, externalAccount, clerkUser } = useAuthUser();

  const getProviderIcon = (provider) => {
    const icons = {
      google: '🔵',
      facebook: '🔵',
      github: '🐙',
      email: '📧',
    };
    return icons[provider] || '🔐';
  };

  const getProviderName = (provider) => {
    const names = {
      google: 'Google',
      facebook: 'Facebook',
      github: 'GitHub',
      email: 'Email/Contraseña',
    };
    return names[provider] || provider;
  };

  return (
    <div className="auth-provider-info">
      <p>
        {getProviderIcon(provider)} Autenticado con {getProviderName(provider)}
      </p>

      {externalAccount && (
        <div className="external-account">
          <img 
            src={externalAccount.imageUrl} 
            alt={`${externalAccount.provider} avatar`}
            style={{ width: 40, height: 40, borderRadius: '50%' }}
          />
          <p>Cuenta: {externalAccount.email}</p>
        </div>
      )}
    </div>
  );
}

// =========================================
// EJEMPLO 3: Botón de Acción según Rol
// =========================================

function EjemploBotonesSegunRol() {
  const { isAdmin, isPropietario, isCliente, dbUser } = useAuthUser();

  return (
    <div className="acciones-usuario">
      <h3>Acciones Disponibles</h3>

      {/* Solo para admins */}
      {isAdmin && (
        <button className="btn-admin">
          🛡️ Panel de Administración
        </button>
      )}

      {/* Para admins y propietarios */}
      {(isAdmin || isPropietario) && (
        <div>
          <button className="btn-propietario">
            🏪 Gestionar Tiendas
          </button>
          <button className="btn-propietario">
            📦 Gestionar Productos
          </button>
        </div>
      )}

      {/* Para todos los usuarios autenticados */}
      {isCliente && (
        <div>
          <button className="btn-cliente">
            🛒 Mis Compras
          </button>
          <button className="btn-cliente">
            ⭐ Mis Reseñas
          </button>
        </div>
      )}

      {/* Mostrar rol actual */}
      <p className="rol-badge">
        Tu rol: <strong>{dbUser?.rol}</strong>
      </p>
    </div>
  );
}

// =========================================
// EJEMPLO 4: Página Protegida por Rol
// =========================================

import { useRouter } from 'next/router';
import { useEffect } from 'react';

function PaginaSoloAdmins() {
  const { isLoading, isAuthenticated, isAdmin } = useAuthUser();
  const router = useRouter();

  useEffect(() => {
    // Redirigir si no es admin
    if (!isLoading && (!isAuthenticated || !isAdmin)) {
      router.push('/');
    }
  }, [isLoading, isAuthenticated, isAdmin, router]);

  // Mostrar loading mientras verifica
  if (isLoading) {
    return (
      <div className="loading-page">
        <p>Verificando permisos...</p>
      </div>
    );
  }

  // No mostrar nada si no es admin (mientras redirige)
  if (!isAdmin) {
    return null;
  }

  // Contenido solo para admins
  return (
    <div className="admin-page">
      <h1>🛡️ Panel de Administración</h1>
      <p>Solo los administradores pueden ver esto</p>
      {/* Contenido de admin */}
    </div>
  );
}

// =========================================
// EJEMPLO 5: Tarjeta de Usuario Completa
// =========================================

function TarjetaUsuarioCompleta() {
  const { 
    clerkUser, 
    dbUser, 
    provider, 
    isLoading,
    isAuthenticated,
    refresh 
  } = useAuthUser();

  if (isLoading) {
    return <div className="skeleton-card">Cargando...</div>;
  }

  if (!isAuthenticated) {
    return (
      <div className="no-auth-card">
        <p>No has iniciado sesión</p>
        <a href="/login">Iniciar Sesión</a>
      </div>
    );
  }

  const handleRefresh = async () => {
    await refresh();
    alert('Datos actualizados!');
  };

  return (
    <div className="user-card">
      <div className="user-card-header">
        <img 
          src={clerkUser.imageUrl} 
          alt="Avatar"
          className="user-avatar"
        />
        <div className="user-header-info">
          <h3>{dbUser.nombre_completo}</h3>
          <p className="user-email">{dbUser.email}</p>
        </div>
      </div>

      <div className="user-card-body">
        <div className="user-info-row">
          <span className="label">Rol:</span>
          <span className={`badge badge-${dbUser.rol}`}>
            {dbUser.rol}
          </span>
        </div>

        <div className="user-info-row">
          <span className="label">Autenticado con:</span>
          <span>{provider === 'google' ? '🔵 Google' : 
                  provider === 'facebook' ? '🔵 Facebook' : 
                  '📧 Email'}</span>
        </div>

        <div className="user-info-row">
          <span className="label">Estado:</span>
          <span className={`status status-${dbUser.estado_usuario}`}>
            {dbUser.estado_usuario}
          </span>
        </div>

        {dbUser.telefono && (
          <div className="user-info-row">
            <span className="label">Teléfono:</span>
            <span>{dbUser.telefono}</span>
          </div>
        )}

        <div className="user-info-row">
          <span className="label">Miembro desde:</span>
          <span>{new Date(dbUser.fecha_registro).toLocaleDateString()}</span>
        </div>

        <div className="user-info-row">
          <span className="label">Último acceso:</span>
          <span>{new Date(dbUser.ultimo_login).toLocaleDateString()}</span>
        </div>
      </div>

      <div className="user-card-footer">
        <button onClick={handleRefresh} className="btn-refresh">
          🔄 Actualizar Datos
        </button>
      </div>
    </div>
  );
}

// =========================================
// EJEMPLO 6: Hook Personalizado con Permisos
// =========================================

import { hasRole } from '@/shared/data/Login';
import { useState, useEffect } from 'react';

function usePermissions() {
  const { clerkUser, isAuthenticated } = useAuthUser();
  const [permissions, setPermissions] = useState({
    canCreateStore: false,
    canEditProducts: false,
    canManageUsers: false,
    canViewReports: false,
  });

  useEffect(() => {
    async function checkPermissions() {
      if (!isAuthenticated || !clerkUser) return;

      const esAdmin = await hasRole(clerkUser.id, 'admin');
      const esPropietario = await hasRole(clerkUser.id, 'propietario');

      setPermissions({
        canCreateStore: esAdmin || esPropietario,
        canEditProducts: esAdmin || esPropietario,
        canManageUsers: esAdmin,
        canViewReports: esAdmin || esPropietario,
      });
    }

    checkPermissions();
  }, [clerkUser?.id, isAuthenticated]);

  return permissions;
}

// Uso del hook de permisos
function EjemploConPermisos() {
  const permissions = usePermissions();
  const { dbUser } = useAuthUser();

  return (
    <div className="permissions-demo">
      <h3>Permisos de {dbUser?.nombre_completo}</h3>
      
      <ul>
        <li>
          Crear tienda: {permissions.canCreateStore ? '✅' : '❌'}
        </li>
        <li>
          Editar productos: {permissions.canEditProducts ? '✅' : '❌'}
        </li>
        <li>
          Gestionar usuarios: {permissions.canManageUsers ? '✅' : '❌'}
        </li>
        <li>
          Ver reportes: {permissions.canViewReports ? '✅' : '❌'}
        </li>
      </ul>
    </div>
  );
}

// =========================================
// EJEMPLO 7: API Route Protegida
// =========================================

// pages/api/mis-tiendas.js
import { getAuth } from '@clerk/nextjs/server';
import { getAuthenticatedUserData } from '@/shared/data/Login';
import { StoreModel } from '@/backend/supabase/models';

export default async function handler(req, res) {
  try {
    // Obtener userId de Clerk
    const { userId } = getAuth(req);

    if (!userId) {
      return res.status(401).json({ 
        error: 'No autenticado' 
      });
    }

    // Obtener datos del usuario desde Supabase
    const userData = await getAuthenticatedUserData(userId);

    if (!userData) {
      return res.status(404).json({ 
        error: 'Usuario no encontrado' 
      });
    }

    // Verificar rol
    if (userData.rol !== 'propietario' && userData.rol !== 'admin') {
      return res.status(403).json({ 
        error: 'No tienes permisos para acceder a esta ruta' 
      });
    }

    // Obtener tiendas del usuario
    const tiendas = await StoreModel.getAll({
      id_propietario: userData.id
    });

    return res.status(200).json({
      usuario: userData.nombre_completo,
      rol: userData.rol,
      tiendas: tiendas
    });

  } catch (error) {
    console.error('Error en API:', error);
    return res.status(500).json({ 
      error: 'Error del servidor' 
    });
  }
}

// =========================================
// EXPORTAR EJEMPLOS
// =========================================

export {
  EjemploPerfilSimple,
  EjemploProveedorLogin,
  EjemploBotonesSegunRol,
  PaginaSoloAdmins,
  TarjetaUsuarioCompleta,
  usePermissions,
  EjemploConPermisos,
};
