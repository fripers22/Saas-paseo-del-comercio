/**
 * PRODUCTOS - Datos de ejemplo
 */

export const products = [
  {
    id: 'prod-1',
    name: 'Laptop HP 15"',
    description: 'Laptop HP con procesador Intel i5, 8GB RAM, 256GB SSD',
    price: 2500000,
    originalPrice: 3000000,
    discount: 17,
    categoryId: 'technology',
    storeId: 'store-1',
    image: '/assets/products/laptop-hp.jpg',
    images: [
      '/assets/products/laptop-hp-1.jpg',
      '/assets/products/laptop-hp-2.jpg'
    ],
    stock: 15,
    rating: 4.5,
    reviewCount: 45,
    tags: ['laptop', 'hp', 'tecnología'],
    createdAt: '2024-03-10'
  },
  {
    id: 'prod-2',
    name: 'Camiseta Deportiva',
    description: 'Camiseta de alta calidad para deportes',
    price: 45000,
    originalPrice: 60000,
    discount: 25,
    categoryId: 'fashion',
    storeId: 'store-2',
    image: '/assets/products/camiseta.jpg',
    images: ['/assets/products/camiseta-1.jpg'],
    stock: 50,
    rating: 4.2,
    reviewCount: 30,
    tags: ['ropa', 'deportes', 'camiseta'],
    createdAt: '2024-03-15'
  }
  // Agregar más productos según sea necesario
];

export default products;
