/**
 * Create Product Use Case
 * Crea un nuevo producto en el sistema mediante el API
 * 
 * Este use-case encapsula la lógica de creación de productos.
 * Valida los datos y delega la persistencia al API.
 */

export async function createProductUseCase(productPayload, options = {}) {
  try {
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
    const response = await fetch('/api/products/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(productPayload),
      signal: options.signal
    });

    const result = await response.json();
    
    if (!response.ok || !result.success) {
      return {
        success: false,
        error: result.error || result.message || 'Error al crear el producto',
        status: response.status,
        product: null
      };
    }

    return {
      success: true,
      product: result.product,
      message: 'Producto creado exitosamente',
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

    console.error('❌ Error en createProductUseCase:', error);
    return {
      success: false,
      error: error.message || 'Error al crear el producto',
      status: 500,
      product: null
    };
  }
}

export default createProductUseCase;
