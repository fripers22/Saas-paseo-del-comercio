/**
 * TIENDAS - Datos de ejemplo
 */

export const stores = [
  {
    id: 'store-1',
    name: 'Tech Store',
    description: 'Los mejores productos tecnológicos',
    categoryId: 'technology',
    logo: '/assets/StoreLogos/tech-store.png',
    rating: 4.5,
    reviewCount: 120,
    owner: 'user-1',
    createdAt: '2024-01-15',
    socialLinks: {
      facebook: 'https://facebook.com/techstore',
      instagram: 'https://instagram.com/techstore',
      whatsapp: '+573001234567'
    }
  },
  {
    id: 'store-2',
    name: 'Fashion Hub',
    description: 'Moda moderna para todos',
    categoryId: 'fashion',
    logo: '/assets/StoreLogos/fashion-hub.png',
    rating: 4.8,
    reviewCount: 95,
    owner: 'user-2',
    createdAt: '2024-02-20',
    socialLinks: {
      instagram: 'https://instagram.com/fashionhub',
      whatsapp: '+573007654321'
    }
  }
  // Agregar más tiendas según sea necesario
];

export default stores;
