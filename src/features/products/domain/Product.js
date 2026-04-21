/**
 * Product Domain Entity
 * Entidad de dominio pura para productos
 */

export class Product {
  constructor({
    id,
    name,
    description,
    price,
    stock,
    storeId,
    category,
    image,
    images = [],
    status = 'active',
    createdAt
  }) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.price = price;
    this.stock = stock;
    this.storeId = storeId;
    this.category = category;
    this.image = image;
    this.images = images;
    this.status = status;
    this.createdAt = createdAt;
  }

  /**
   * Validación básica
   */
  isValid() {
    return (
      this.name &&
      this.name.trim().length >= 3 &&
      this.price >= 0 &&
      this.stock >= 0 &&
      this.storeId &&
      this.status === 'active'
    );
  }

  /**
   * Verificar si hay stock disponible
   */
  hasStock(quantity = 1) {
    return this.stock >= quantity;
  }

  /**
   * Reducir stock (para venta)
   */
  reduceStock(quantity) {
    if (!this.hasStock(quantity)) {
      throw new Error('Stock insuficiente');
    }
    this.stock -= quantity;
  }

  /**
   * Aumentar stock
   */
  increaseStock(quantity) {
    this.stock += quantity;
  }
}

export default Product;
