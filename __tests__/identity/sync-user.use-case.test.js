import { describe, it, expect, vi } from 'vitest';
import { syncUserWithClerkUseCase } from '../../src/features/auth/application/use-cases/sync-user.use-case.js';

describe('syncUserWithClerkUseCase', () => {
  it('prioritizes email owner when clerk id points to a different row', async () => {
    const existingByClerk = {
      id: 10,
      clerk_user_id: 'clerk_new',
      email: 'temp@demo.com',
      nombre_completo: 'Temporal',
      telefono: null,
      roles_id: 2
    };

    const existingByEmail = {
      id: 20,
      clerk_user_id: 'clerk_old',
      email: 'cliente@correo.com',
      nombre_completo: 'Cliente Real',
      telefono: '3000000000',
      roles_id: 2
    };

    const updatedEmailOwner = {
      ...existingByEmail,
      clerk_user_id: 'clerk_new',
      ultimo_login: '2026-04-21T00:00:00.000Z',
      roles_id: 2
    };

    const repo = {
      getUserByClerkId: vi.fn()
        .mockResolvedValueOnce(existingByClerk)
        .mockResolvedValueOnce(existingByClerk),
      getUserByEmail: vi.fn().mockResolvedValue(existingByEmail),
      updateUser: vi.fn()
        .mockResolvedValueOnce({ ...existingByClerk, clerk_user_id: 'clerk_new_replaced_1234', roles_id: 2 })
        .mockResolvedValueOnce({ ...existingByEmail, clerk_user_id: 'clerk_new', roles_id: 2 })
        .mockResolvedValueOnce(updatedEmailOwner),
      getRoleById: vi.fn().mockResolvedValue({ id: 2, rol: 'cliente' }),
      getRoleByType: vi.fn(),
      createUser: vi.fn()
    };

    const result = await syncUserWithClerkUseCase('clerk_new', {
      email: ' CLIENTE@CORREO.COM ',
      nombre_completo: 'Cliente Real',
      telefono: '3000000000'
    }, repo);

    expect(repo.getUserByEmail).toHaveBeenCalledWith('cliente@correo.com');
    expect(repo.updateUser).toHaveBeenCalledWith(10, expect.objectContaining({
      clerk_user_id: expect.stringContaining('clerk_new_replaced')
    }));
    expect(repo.updateUser).toHaveBeenCalledWith(20, expect.objectContaining({
      ultimo_login: expect.any(String),
      nombre_completo: 'Cliente Real'
    }));
    expect(repo.createUser).not.toHaveBeenCalled();
    expect(result.statusCode).toBe(200);
    expect(result.body.isNewUser).toBe(false);
  });

  it('recovers from duplicate email on create by linking to existing email owner', async () => {
    const existingByEmail = {
      id: 30,
      clerk_user_id: null,
      email: 'old.user@correo.com',
      nombre_completo: 'Old User',
      telefono: null,
      roles_id: 2
    };

    const repo = {
      getUserByClerkId: vi.fn()
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce({
          ...existingByEmail,
          clerk_user_id: 'clerk_relinked'
        }),
      getUserByEmail: vi
        .fn()
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(existingByEmail),
      updateUser: vi.fn().mockResolvedValue({
        ...existingByEmail,
        clerk_user_id: 'clerk_relinked',
        ultimo_login: '2026-04-21T00:00:00.000Z'
      }),
      getRoleById: vi.fn().mockResolvedValue({ id: 2, rol: 'cliente' }),
      getRoleByType: vi.fn().mockResolvedValue({ id: 2, rol: 'cliente' }),
      createUser: vi.fn().mockRejectedValue({
        message: 'duplicate key value violates unique constraint "usuario_email_key"'
      })
    };

    const result = await syncUserWithClerkUseCase('clerk_relinked', {
      email: 'OLD.USER@CORREO.COM',
      nombre_completo: 'Old User'
    }, repo);

    expect(repo.createUser).toHaveBeenCalledTimes(1);
    expect(repo.getUserByEmail).toHaveBeenNthCalledWith(1, 'old.user@correo.com');
    expect(repo.getUserByEmail).toHaveBeenNthCalledWith(2, 'old.user@correo.com');
    expect(repo.updateUser).toHaveBeenCalledWith(30, expect.objectContaining({
      clerk_user_id: 'clerk_relinked'
    }));
    expect(result.statusCode).toBe(200);
    expect(result.body.isNewUser).toBe(false);
  });
});
