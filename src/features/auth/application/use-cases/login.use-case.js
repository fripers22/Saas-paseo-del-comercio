/**
 * Login Use Case
 * Orquesta el flood de autenticación
 */

import { User } from '../../domain/User';
import { authRepository } from '../../infrastructure/repositories/auth.repository';

export async function loginUseCase(email, password, repo = authRepository) {
  try {
    if (!email || !password) {
      return {
        success: false,
        error: 'Email y contraseña son obligatorios',
        user: null
      };
    }

    const result = await repo.login(email, password);

    if (!result.success) {
      return result;
    }

    return {
      success: true,
      user: result.user,
      token: result.token,
      message: 'Sesión iniciada'
    };
  } catch (error) {
    console.error('❌ Error en loginUseCase:', error);
    return {
      success: false,
      error: error.message || 'Error,en login',
      user: null
    };
  }
}

export default loginUseCase;
