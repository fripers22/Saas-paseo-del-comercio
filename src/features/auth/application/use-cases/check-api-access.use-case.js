import { userSyncRepository } from '../../infrastructure/repositories/user-sync.repository.js';

const ADMIN_ROLE_TYPE = 'admin';

export async function getApiAuthUserUseCase(clerkUserId, repo = userSyncRepository) {
  if (!clerkUserId) return null;

  try {
    return await repo.getUserByClerkId(clerkUserId);
  } catch {
    return null;
  }
}

export async function hasApiAuthRoleUseCase(clerkUserId, roleId, repo = userSyncRepository) {
  if (!roleId) return false;

  const usuario = await getApiAuthUserUseCase(clerkUserId, repo);
  if (!usuario) return false;

  return usuario.roles_id === roleId;
}

export async function isApiAuthAdminUseCase(clerkUserId, repo = userSyncRepository) {
  const usuario = await getApiAuthUserUseCase(clerkUserId, repo);
  if (!usuario) return false;

  try {
    const adminRole = await repo.getRoleByType(ADMIN_ROLE_TYPE);
    return Boolean(adminRole && usuario.roles_id === adminRole.id);
  } catch {
    return false;
  }
}

export async function isApiAuthResourceOwnerUseCase(clerkUserId, resourceOwnerId, repo = userSyncRepository) {
  const usuario = await getApiAuthUserUseCase(clerkUserId, repo);
  if (!usuario) return false;

  return usuario.id === resourceOwnerId;
}