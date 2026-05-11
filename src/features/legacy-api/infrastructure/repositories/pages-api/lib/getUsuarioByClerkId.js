// Proxy para getUsuarioByClerkId accesible desde Next.js API
import { resolveAuthUserUseCase } from '@/features/legacy-api/application/use-cases/resolve-auth-user.use-case.js';

/**
 * Obtener usuario por Clerk ID (solo id numérico)
 */
export async function getUsuarioByClerkId(clerkUserId) {
  return resolveAuthUserUseCase({ authProvider: 'clerk', clerkUserId });
}

/**
 * Obtener usuario por Firebase ID (solo id numérico)
 */
export async function getUsuarioByFirebaseId(firebaseUserId) {
  return resolveAuthUserUseCase({ authProvider: 'firebase', firebaseUserId });
}

/**
 * Resolver usuario por identidad de autenticación (Clerk/Firebase)
 */
export async function getUsuarioByAuthId({ clerkUserId, firebaseUserId, authUserId, authProvider } = {}) {
  return resolveAuthUserUseCase({ clerkUserId, firebaseUserId, authUserId, authProvider });
}
