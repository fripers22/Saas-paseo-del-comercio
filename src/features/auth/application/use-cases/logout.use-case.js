/**
 * Logout Use Case
 */

import { authRepository } from '../../infrastructure/repositories/auth.repository';

export async function logoutUseCase(repo = authRepository) {
  try {
    await repo.logout();
    return {
      success: true,
      message: 'Sesión cerrada'
    };
  } catch (error) {
    console.error('❌ Error en logoutUseCase:', error);
    return {
      success: false,
      error: error.message || 'Error en logout'
    };
  }
}

export default logoutUseCase;
