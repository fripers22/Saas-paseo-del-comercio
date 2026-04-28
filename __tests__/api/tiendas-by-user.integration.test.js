import { beforeEach, describe, expect, it, vi } from 'vitest';

const resolveUserIdentityUseCaseMock = vi.fn();
const getStoresByUserApiUseCaseMock = vi.fn();

vi.mock('../../src/features/auth/application/use-cases/resolve-user-identity.use-case.js', () => ({
  resolveUserIdentityUseCase: resolveUserIdentityUseCaseMock
}));

vi.mock('../../src/features/store/application/use-cases/get-stores-by-user-api.use-case.js', () => ({
  getStoresByUserApiUseCase: getStoresByUserApiUseCaseMock
}));

function createMockRes() {
  return {
    statusCode: 200,
    headers: {},
    body: null,
    setHeader(name, value) {
      this.headers[name] = value;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    }
  };
}

describe('/api/tiendas/by-user integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns 405 for non-GET methods', async () => {
    const { default: handler } = await import('../../pages/api/tiendas/by-user.js');
    const req = { method: 'POST', query: {} };
    const res = createMockRes();

    await handler(req, res);

    expect(res.statusCode).toBe(405);
    expect(res.body.success).toBe(false);
  });

  it('returns 400 when no identity params are provided', async () => {
    const { default: handler } = await import('../../pages/api/tiendas/by-user.js');
    const req = { method: 'GET', query: {} };
    const res = createMockRes();

    await handler(req, res);

    expect(res.statusCode).toBe(400);
    expect(res.body.error).toContain('Se requiere');
  });

  it('returns 200 and delegates to canonical identity resolver', async () => {
    const { default: handler } = await import('../../pages/api/tiendas/by-user.js');
    resolveUserIdentityUseCaseMock.mockResolvedValue({ user: { id: 77 } });
    getStoresByUserApiUseCaseMock.mockResolvedValue({ success: true, data: [{ id: 1 }], count: 1 });

    const req = {
      method: 'GET',
      query: { clerkUserId: 'clerk_77' }
    };
    const res = createMockRes();

    await handler(req, res);

    expect(resolveUserIdentityUseCaseMock).toHaveBeenCalledWith({
      clerkUserId: 'clerk_77',
      firebaseUserId: undefined,
      authUserId: undefined,
      authProvider: undefined
    });
    expect(getStoresByUserApiUseCaseMock).toHaveBeenCalledWith({
      clerkUserId: 'clerk_77',
      firebaseUserId: undefined,
      authUserId: undefined,
      authProvider: undefined,
      resolvedUserId: 77
    });
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.headers['Cache-Control']).toBeDefined();
  });

  it('returns 500 when delegated use-case throws', async () => {
    const { default: handler } = await import('../../pages/api/tiendas/by-user.js');
    resolveUserIdentityUseCaseMock.mockResolvedValue({ user: { id: 77 } });
    getStoresByUserApiUseCaseMock.mockRejectedValue(new Error('boom'));

    const req = {
      method: 'GET',
      query: { clerkUserId: 'clerk_77' }
    };
    const res = createMockRes();

    await handler(req, res);

    expect(res.statusCode).toBe(500);
    expect(res.body.success).toBe(false);
  });
});
