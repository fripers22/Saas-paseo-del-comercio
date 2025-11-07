import { CredencialesLogin, DatosRegistro } from '../tipos';

const API_BASE = 'http://localhost:5000/auth';

export const apiService = {
  // Login
  async login(credenciales: CredencialesLogin) {
    const response = await fetch(`${API_BASE}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include', // ← Importante para cookies de sesión
      body: JSON.stringify(credenciales),
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Error en login');
    }
    
    const data = await response.json();
    return {
      usuario: data.usuario,
      token: 'dummy-token' // ← Tu backend Flask-Login usa sesiones
    };
  },

  // Registro
  async registrar(datos: DatosRegistro) {
    const response = await fetch(`${API_BASE}/registro`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify(datos),
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Error en registro');
    }
    
    const data = await response.json();
    return {
      usuario: data.usuario,
      token: 'dummy-token'
    };
  },

  // Obtener perfil
  async obtenerPerfil() {
    const response = await fetch(`${API_BASE}/perfil`, {
      credentials: 'include'
    });
    
    if (!response.ok) {
      throw new Error('Error obteniendo perfil');
    }
    
    return await response.json();
  },

  // Logout
  async logout() {
    const response = await fetch(`${API_BASE}/logout`, {
      method: 'POST',
      credentials: 'include'
    });
    
    if (!response.ok) {
      throw new Error('Error en logout');
    }
    
    return await response.json();
  }
};