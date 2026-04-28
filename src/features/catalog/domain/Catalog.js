/**
 * Catalog Domain Entity
 * Representación del catálogo público de la tienda
 */

export class Catalog {
  constructor({ id, storeId, products = [], featuredProducts = [] }) {
    this.id = id;
    this.storeId = storeId;
    this.products = products;
    this.featuredProducts = featuredProducts;
  }

  isValid() {
    return this.storeId;
  }

  getProductCount() {
    return this.products.length;
  }
}

export default Catalog;
