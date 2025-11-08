/**
 * Servicio para gestión de productos
 */

import type {
  Producto,
  ProductoFormData,
  ProductoResponse,
  ListaProductosResponse,
} from '../types';

const API_BASE_URL = 'http://localhost:5000';

export const productService = {
  /**
   * Crear producto sin imágenes (se agregan después)
   */
  async crear(data: Omit<ProductoFormData, 'imagenes'>): Promise<Producto> {
    // Importar utilidades de formateo
    const { limpiarPrecioFormateado } = await import('../utils/formatters');
    
    // Convertir precios formateados a números
    const payload = {
      ...data,
      precio: limpiarPrecioFormateado(data.precio),
      // Envío gratis se envía como boolean, pero también controlamos tiene_envio
      tiene_envio: !data.envio_gratis,
    };
    
    const response = await fetch(`${API_BASE_URL}/producto/crear`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify(payload),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Error al crear producto');
    }
    
    const result: ProductoResponse = await response.json();
    return result.producto;
  },

  /**
   * Agregar imágenes a producto existente
   */
  async agregarImagenes(productoId: number, imagenes: File[]): Promise<Producto> {
    const formData = new FormData();
    
    imagenes.forEach((imagen) => {
      formData.append('imagenes', imagen);
    });
    
    const response = await fetch(`${API_BASE_URL}/producto/${productoId}/imagenes`, {
      method: 'POST',
      body: formData,
      credentials: 'include',
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Error al agregar imágenes');
    }
    
    const result: ProductoResponse = await response.json();
    return result.producto;
  },

  /**
   * Obtener producto por ID (público)
   */
  async obtenerPorId(id: number): Promise<Producto> {
    const response = await fetch(`${API_BASE_URL}/producto/${id}`);
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Producto no encontrado');
    }
    
    return await response.json();
  },

  /**
   * Listar productos de una tienda (público)
   */
  async listarPorTienda(tiendaId: number): Promise<ListaProductosResponse> {
    const response = await fetch(`${API_BASE_URL}/producto/tienda/${tiendaId}`);
    
    if (!response.ok) {
      throw new Error('Error al cargar productos');
    }
    
    return await response.json();
  },

  /**
   * Actualizar producto
   */
  async actualizar(id: number, data: Partial<ProductoFormData>): Promise<Producto> {
    const response = await fetch(`${API_BASE_URL}/producto/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify(data),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Error al actualizar producto');
    }
    
    const result: ProductoResponse = await response.json();
    return result.producto;
  },

  /**
   * Eliminar producto
   */
  async eliminar(id: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/producto/${id}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Error al eliminar producto');
    }
  },

  /**
   * Eliminar imagen de producto
   */
  async eliminarImagen(imagenId: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/producto/imagen/${imagenId}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Error al eliminar imagen');
    }
  },
};
