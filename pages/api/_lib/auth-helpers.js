import { getAuth } from '@clerk/nextjs/server';
import {
  getApiAuthUserUseCase,
  hasApiAuthRoleUseCase,
  isApiAuthAdminUseCase,
  isApiAuthResourceOwnerUseCase
} from '../../../src/features/auth/application/use-cases/check-api-access.use-case.js';

async function resolveAuthCheck(req, checkAction) {
  try {
    return await checkAction(getAuth(req).userId || null);
  } catch (error) {
    console.error('Error en auth helper', { error: error.message });
    return false;
  }
}

export async function getUsuarioByClerkId(clerkUserId) {
  return getApiAuthUserUseCase(clerkUserId);
}

export async function isAdmin(req) {
  return resolveAuthCheck(req, (clerkUserId) => isApiAuthAdminUseCase(clerkUserId));
}

export async function hasRole(req, roleId) {
  return resolveAuthCheck(req, (clerkUserId) => hasApiAuthRoleUseCase(clerkUserId, roleId));
}

export async function isResourceOwner(req, resourceOwnerId) {
  return resolveAuthCheck(req, (clerkUserId) => isApiAuthResourceOwnerUseCase(clerkUserId, resourceOwnerId));
}
