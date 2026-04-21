import { userSyncRepository } from '../../infrastructure/repositories/user-sync.repository.js';
import { autoHealIdentityUseCase } from './auto-heal-identity.use-case.js';

function attachRole(usuario, rol) {
  return {
    ...usuario,
    rol: rol?.rol || 'cliente',
    rol_info: rol || null
  };
}

async function resolveRole(rolesId, repo) {
  if (!rolesId) return null;
  return repo.getRoleById(rolesId);
}

export async function getCurrentSyncedUserUseCase(clerkUserId, repo = userSyncRepository) {
  const usuario = await repo.getUserByClerkId(clerkUserId);

  if (!usuario) {
    return {
      statusCode: 404,
      body: {
        error: 'Usuario no encontrado',
        message: 'Este usuario no está registrado en la base de datos'
      }
    };
  }

  const rol = await resolveRole(usuario.roles_id, repo);

  return {
    statusCode: 200,
    body: {
      success: true,
      authenticated: true,
      usuario: attachRole(usuario, rol)
    }
  };
}

export async function syncUserWithClerkUseCase(clerkUserId, userData = {}, repo = userSyncRepository) {
  const now = new Date().toISOString();
  const existingUser = await repo.getUserByClerkId(clerkUserId);

  if (existingUser) {
    const updatedUser = await repo.updateUser(existingUser.id, {
      ultimo_login: now,
      nombre_completo: userData.nombre_completo || existingUser.nombre_completo,
      email: userData.email || existingUser.email,
      telefono: userData.telefono || existingUser.telefono
    });

    const rol = await resolveRole(updatedUser.roles_id, repo);

    return {
      statusCode: 200,
      body: {
        success: true,
        authenticated: true,
        message: 'Usuario actualizado correctamente',
        isNewUser: false,
        usuario: attachRole(updatedUser, rol)
      }
    };
  }

  const existingByEmail = userData.email ? await repo.getUserByEmail(userData.email) : null;

  if (existingByEmail) {
    const hasMissingClerkId = !existingByEmail.clerk_user_id;
    const hasMismatch = Boolean(existingByEmail.clerk_user_id && existingByEmail.clerk_user_id !== clerkUserId);

    if (hasMissingClerkId || hasMismatch) {
      await autoHealIdentityUseCase({
        clerkUserId,
        existingUser: existingByEmail
      }, repo);
    }

    const updatedUser = await repo.updateUser(existingByEmail.id, {
      ultimo_login: now,
      nombre_completo: userData.nombre_completo || existingByEmail.nombre_completo,
      telefono: userData.telefono || existingByEmail.telefono
    });

    const rol = await resolveRole(updatedUser.roles_id, repo);

    return {
      statusCode: 200,
      body: {
        success: true,
        authenticated: true,
        message: 'Usuario actualizado correctamente (por email)',
        isNewUser: false,
        usuario: attachRole(updatedUser, rol)
      }
    };
  }

  const rolCliente = await repo.getRoleByType('cliente');

  if (!rolCliente) {
    return {
      statusCode: 500,
      body: {
        error: 'Error de configuración',
        message: 'El rol "cliente" no existe en la base de datos'
      }
    };
  }

  const newUser = await repo.createUser({
    clerk_user_id: clerkUserId,
    nombre_completo: userData.nombre_completo || userData.fullName || '',
    email: userData.email || '',
    telefono: userData.telefono || '',
    roles_id: rolCliente.id,
    fecha_registro: now,
    ultimo_login: now,
    perfil_publico: true,
    estado_usuario: 'activo'
  });

  return {
    statusCode: 201,
    body: {
      success: true,
      authenticated: true,
      message: 'Usuario creado correctamente',
      isNewUser: true,
      usuario: {
        ...newUser,
        rol: 'cliente',
        rol_info: rolCliente
      }
    }
  };
}

