import { identityReadRepository } from '../../infrastructure/repositories/identity-read.repository.js';

function normalizeProvider(authProvider) {
  return String(authProvider || '').trim().toLowerCase();
}

export async function resolveUserIdentityUseCase(input = {}, repo = identityReadRepository) {
  const provider = normalizeProvider(input.authProvider);
  const clerkId = input.clerkUserId || input.authUserId;
  const firebaseId = input.firebaseUserId || input.authUserId;

  if (!clerkId && !firebaseId) {
    return { user: null, matchedBy: null, provider: provider || null };
  }

  if (provider === 'clerk') {
    const user = await repo.getUserByClerkId(clerkId);
    return { user, matchedBy: user ? 'clerk_user_id' : null, provider };
  }

  if (provider === 'firebase') {
    const user = await repo.getUserByFirebaseId(firebaseId);
    return { user, matchedBy: user ? 'firebase_user_id' : null, provider };
  }

  const byClerk = await repo.getUserByClerkId(clerkId);
  if (byClerk) {
    return { user: byClerk, matchedBy: 'clerk_user_id', provider: provider || 'auto' };
  }

  const byFirebase = await repo.getUserByFirebaseId(firebaseId);
  return {
    user: byFirebase,
    matchedBy: byFirebase ? 'firebase_user_id' : null,
    provider: provider || 'auto'
  };
}
