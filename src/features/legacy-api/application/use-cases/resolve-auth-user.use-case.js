import {
  findUserByClerkUserId,
  findUserByFirebaseUserId,
} from '@/features/legacy-api/infrastructure/repositories/identity.repository.js';

export async function resolveAuthUserUseCase({ clerkUserId, firebaseUserId, authUserId, authProvider } = {}) {
  const provider = typeof authProvider === 'string' ? authProvider.toLowerCase() : null;

  if (provider === 'clerk') {
    return findUserByClerkUserId(clerkUserId || authUserId);
  }

  if (provider === 'firebase') {
    return findUserByFirebaseUserId(firebaseUserId || authUserId);
  }

  if (clerkUserId) {
    const byClerk = await findUserByClerkUserId(clerkUserId);
    if (byClerk) return byClerk;
  }

  if (firebaseUserId) {
    const byFirebase = await findUserByFirebaseUserId(firebaseUserId);
    if (byFirebase) return byFirebase;
  }

  if (authUserId) {
    const byClerk = await findUserByClerkUserId(authUserId);
    if (byClerk) return byClerk;

    const byFirebase = await findUserByFirebaseUserId(authUserId);
    if (byFirebase) return byFirebase;
  }

  return null;
}

