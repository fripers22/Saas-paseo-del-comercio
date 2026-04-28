/**
 * User Domain Entity
 * Entidad de usuario para el contexto de autenticación
 */

export class User {
  constructor({
    id,
    email,
    name,
    role = 'seller', // seller, admin
    status = 'active',
    createdAt
  }) {
    this.id = id;
    this.email = email;
    this.name = name;
    this.role = role;
    this.status = status;
    this.createdAt = createdAt;
  }

  isValid() {
    return this.email && this.email.includes('@') && this.name;
  }

  isSeller() {
    return this.role === 'seller';
  }

  isAdmin() {
    return this.role === 'admin';
  }
}

export default User;
