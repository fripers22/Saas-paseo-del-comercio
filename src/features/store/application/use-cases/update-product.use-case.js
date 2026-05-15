/**
 * Update Product Use Case
 * Actualiza un producto existente en el sistema mediante el API
 * 
 * Este use-case encapsula la lógica de actualización de productos.
 * Valida los datos y delega la persistencia al API.
 */

export async function updateProductUseCase(productId, productPayload, options = {}) {
  try {
    if (!productId) {
      throw new Error('ID del producto requerido');
    }

    if (!productPayload) {
      throw new Error('Datos del producto requeridos');
    }

    // Validaciones básicas
    if (!productPayload.tienda_id) {
      throw new Error('ID de tienda requerido');
    }

    if (!productPayload.nombre) {
      throw new Error('Nombre del producto requerido');
    }

  try {
    const response = await fetch(`/api/products/${productId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(productPayload),
      signal: options.signal
    });

    const result = await response.json();
    
    if (!response.ok || !result.success) {
      return {
        success: false,
        error: result.error || result.message || 'Error al actualizar el producto',
        status: response.status,
        product: null
      };
    }

    return {
      success: true,
      product: result.product,
      message: 'Producto actualizado exitosamente',
      status: response.status
    };
  } catch (error) {
    if (error?.name === 'AbortError' || error === 'timeout' || error?.message === 'timeout' || options.signal?.aborted) {
      return {
        success: false,
        error: 'Solicitud cancelada',
        status: 499,
        product: null,
        aborted: true
      };
    }

    console.error('❌ Error en updateProductUseCase:', error);
    return {
      success: false,
      error: error.message || 'Error al actualizar el producto',
      status: 500,
      product: null
    };
  }
}

export default updateProductUseCase;
