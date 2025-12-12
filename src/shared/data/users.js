/**
 * USUARIOS - Datos de ejemplo
 */

export const users = [
  {
    id: 'user-1',
    name: 'Juan Pérez',
    email: 'juan@example.com',
    role: 'seller',
    storeId: 'store-1',
    avatar: '/assets/avatars/user-1.jpg',
    createdAt: '2024-01-10'
  },
  {
    id: 'user-2',
    name: 'María García',
    email: 'maria@example.com',
    role: 'seller',
    storeId: 'store-2',
    avatar: '/assets/avatars/user-2.jpg',
    createdAt: '2024-02-15'
  },
  {
    id: 'user-3',
    name: 'Carlos López',
    email: 'carlos@example.com',
    role: 'customer',
    avatar: '/assets/avatars/user-3.jpg',
    createdAt: '2024-03-01'
  }
  // Agregar más usuarios según sea necesario
];

export default users;
