/**
 * Auth Repository
 * Integraciones con Clerk + Supabase
 */

import { supabaseClient } from '../../../../../backend/supabase/config/supabase.client.config.js';
import { User } from '../../domain/User';

export class AuthRepository {
  /**
   * Login con email/password (via Clerk)
   */
  async login(email, password) {
    try {
      // En producción, esto iría a través de Clerk
      // Aquí es un placeholder para la lógica real
      const { error, user } = await supabaseClient.auth.signInWithPassword({
        email,
        password
      });

      if (error) {
        return {
          success: false,
          error: error.message || 'Error en autenticación'
        };
      }

      // Mapear usuario autenticado a dominio
      const domainUser = new User({
        id: user.id,
        email: user.email,
        name: user.user_metadata?.name || user.email.split('@')[0],
        role: 'seller'
      });

      return {
        success: true,
        user: domainUser,
        token: user.session?.access_token
      };
    } catch (error) {
      console.error('❌ Error en AuthRepository.login:', error);
      return {
        success: false,
        error: error.message || 'Error'
      };
    }
  }

  /**
   * Logout
   */
  async logout() {
    try {
      const { error } = await supabaseClient.auth.signOut();
      if (error) throw error;
      return { success: true };
    } catch (error) {
      console.error('❌ Error en AuthRepository.logout:', error);
      throw error;
    }
  }

  /**
   * Get Current User
   */
  async getCurrentUser() {
    try {
      const { data: { user }, error } = await supabaseClient.auth.getUser();
      if (error || !user) return null;

      return new User({
        id: user.id,
        email: user.email,
        name: user.user_metadata?.name || user.email.split('@')[0],
        role: 'seller'
      });
    } catch (error) {
      console.error('❌ Error en AuthRepository.getCurrentUser:', error);
      return null;
    }
  }
}

export const authRepository = new AuthRepository();
export default AuthRepository;
