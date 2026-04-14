/**
 * Create Product Use Case
 */

import { Product } from '../../domain/Product';

export async function createProductUseCase(productData, productRepository) {
  try {
    if (!productData.name || !productData.name.trim()) {
      return {
        success: false,
        error: 'El nombre del producto es obligatorio'
      };
    }

    if (productData.price === undefined || productData.price < 0) {
      return {
        success: false,
        error: 'El precio debe ser válido'
      };
    }

    if (!productData.storeId) {
      return {
        success: false,
        error: 'La tienda es obligatoria'
      };
    }

    const product = new Product({
      name: productData.name.trim(),
      description: productData.description || '',
      price: productData.price,
      stock: productData.stock || 0,
      storeId: productData.storeId,
      category: productData.category || 'Sin categoría',
      image: productData.image || null,
      images: productData.images || [],
      status: 'active'
    });

    if (!product.isValid()) {
      return {
        success: false,
        error: 'Datos del producto inválidos'
      };
    }

    const created = await productRepository.create(product);

    return {
      success: true,
      product: created,
      message: 'Producto creado exitosamente'
    };
  } catch (error) {
    console.error('❌ Error en createProductUseCase:', error);
    return {
      success: false,
      error: error.message || 'Error al crear producto'
    };
  }
}

export default createProductUseCase;
