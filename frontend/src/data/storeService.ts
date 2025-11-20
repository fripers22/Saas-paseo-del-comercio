/**
 * Servicio para gestión de tiendas
 */

import type {
  Tienda,
  TiendaFormData,
  TiendaResponse,
  ListaTiendasResponse,
} from '../types';

const API_BASE_URL = 'http://localhost:5000';

export const storeService = {
  /**
   * Crear nueva tienda con imágenes
   */
  async crear(data: TiendaFormData): Promise<Tienda> {
    const formData = new FormData();
    
    // Datos básicos
    formData.append('nombre', data.nombre);
    formData.append('descripcion', data.descripcion);
    formData.append('categoria', data.categoria);
    formData.append('telefono', data.telefono);
    formData.append('email', data.email);
    formData.append('whatsapp', data.whatsapp); // Campo obligatorio
    
    // Datos opcionales
    if (data.direccion_fisica) formData.append('direccion_fisica', data.direccion_fisica);
    if (data.horarios) formData.append('horarios', data.horarios);
    if (data.hora_apertura) formData.append('hora_apertura', data.hora_apertura);
    if (data.hora_cierre) formData.append('hora_cierre', data.hora_cierre);
    if (data.latitud !== undefined) formData.append('latitud', data.latitud.toString());
    if (data.longitud !== undefined) formData.append('longitud', data.longitud.toString());
    if (data.instagram) formData.append('instagram', data.instagram);
    if (data.facebook) formData.append('facebook', data.facebook);
    
    // Días activos (array)
    formData.append('dias_activos', JSON.stringify(data.dias_activos));
    
    // Imágenes
    if (data.foto_perfil) formData.append('foto_perfil', data.foto_perfil);
    if (data.foto_portada) formData.append('foto_portada', data.foto_portada);
    
    const response = await fetch(`${API_BASE_URL}/tienda/crear`, {
      method: 'POST',
      body: formData,
      credentials: 'include',
    });
    
if (!response.ok) {
  const text = await response.text();
  if (text.startsWith('<!')) throw new Error('Error del servidor: verifica la ruta /tienda/crear');
  try {
    const errorData = JSON.parse(text);
    throw new Error(errorData.error || 'Error al crear tienda');
  } catch (e) {
    throw new Error(text || 'Error al crear tienda');
  }
}
    
const text = await response.text();
if (!response.ok) {
  if (text.startsWith('<!')) throw new Error('Error del servidor');
  const errorData = JSON.parse(text);
  throw new Error(errorData.error || 'Error al actualizar tienda');
}
const result: TiendaResponse = JSON.parse(text);
    return result.tienda;
  },

  /**
   * Obtener tienda del usuario actual
   */
  async obtenerMiTienda(): Promise<Tienda> {
    const response = await fetch(`${API_BASE_URL}/tienda/mi-tienda`, {
      credentials: 'include',
    });
    
if (!response.ok) {
  const text = await response.text();
  if (text.startsWith('<!')) throw new Error('Error del servidor: verifica la ruta /tienda/mi-tienda');
  try {
    const errorData = JSON.parse(text);
    throw new Error(errorData.error || 'Error al obtener tienda');
  } catch (e) {
    throw new Error(text || 'Error al obtener tienda');
  }
}
    
    return await response.json();
  },

  /**
   * Obtener tienda por slug (público)
   */
  async obtenerPorSlug(slug: string): Promise<Tienda> {
    const response = await fetch(`${API_BASE_URL}/tienda/${slug}`);
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Tienda no encontrada');
    }
    
    return await response.json();
  },

  /**
 * Actualizar tienda del usuario
 */
async actualizarMiTienda(data: FormData): Promise<Tienda> {
  const response = await fetch(`${API_BASE_URL}/tienda/actualizar`, {
    method: 'PUT',
    body: data,
    credentials: 'include',
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Error al actualizar tienda');
  }
  
const text = await response.text();
if (!response.ok) {
  if (text.startsWith('<!')) throw new Error('Error del servidor');
  const errorData = JSON.parse(text);
  throw new Error(errorData.error || 'Error al actualizar tienda');
}
const result: TiendaResponse = JSON.parse(text);
  return result.tienda;
},

  /**
   * Listar todas las tiendas (público)
   */
  async listarTodas(): Promise<ListaTiendasResponse> {
    const response = await fetch(`${API_BASE_URL}/tienda/todas`);
    
    if (!response.ok) {
      throw new Error('Error al cargar tiendas');
    }
    
    return await response.json();
  },
};
