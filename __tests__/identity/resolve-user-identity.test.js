import { describe, it, expect, vi } from 'vitest';
import { resolveUserIdentityUseCase } from '../../src/features/auth/application/use-cases/resolve-user-identity.use-case.js';

describe('resolveUserIdentityUseCase', () => {
  it('returns null when no ids are provided', async () => {
    const repo = {
      getUserByClerkId: vi.fn(),
      getUserByFirebaseId: vi.fn()
    };

    const result = await resolveUserIdentityUseCase({}, repo);

    expect(result).toEqual({ user: null, matchedBy: null, provider: null });
    expect(repo.getUserByClerkId).not.toHaveBeenCalled();
    expect(repo.getUserByFirebaseId).not.toHaveBeenCalled();
  });

  it('resolves by clerk when provider is clerk', async () => {
    const user = { id: 10, clerk_user_id: 'clerk_10' };
    const repo = {
      getUserByClerkId: vi.fn().mockResolvedValue(user),
      getUserByFirebaseId: vi.fn()
    };

    const result = await resolveUserIdentityUseCase({
      authProvider: 'clerk',
      clerkUserId: 'clerk_10'
    }, repo);

    expect(repo.getUserByClerkId).toHaveBeenCalledWith('clerk_10');
    expect(repo.getUserByFirebaseId).not.toHaveBeenCalled();
    expect(result).toEqual({ user, matchedBy: 'clerk_user_id', provider: 'clerk' });
  });

  it('falls back to firebase when clerk lookup misses', async () => {
    const user = { id: 21, firebase_user_id: 'fb_21' };
    const repo = {
      getUserByClerkId: vi.fn().mockResolvedValue(null),
      getUserByFirebaseId: vi.fn().mockResolvedValue(user)
    };

    const result = await resolveUserIdentityUseCase({ authUserId: 'fb_21' }, repo);

    expect(repo.getUserByClerkId).toHaveBeenCalledWith('fb_21');
    expect(repo.getUserByFirebaseId).toHaveBeenCalledWith('fb_21');
    expect(result).toEqual({ user, matchedBy: 'firebase_user_id', provider: 'auto' });
  });
});
