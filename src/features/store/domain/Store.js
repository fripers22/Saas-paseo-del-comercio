/**
 * Store Domain Entity
 * Entidad de dominio pura: CERO dependencias externas
 * Encapsula la lógica de negocio de una tienda
 */

export class Store {
  constructor({
    id,
    name,
    description,
    userId,
    logo,
    banner,
    country = 'CO',
    createdAt,
    status = 'active'
  }) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.userId = userId;
    this.logo = logo;
    this.banner = banner;
    this.country = country;
    this.createdAt = createdAt;
    this.status = status;
  }

  /**
   * Validar que la tienda tiene los datos mínimos requeridos
   */
  isValid() {
    return (
      this.name &&
      this.name.trim().length >= 3 &&
      this.name.trim().length <= 100 &&
      this.userId &&
      this.status === 'active'
    );
  }

  /**
   * Validar que el nombre es válido
   */
  isNameValid() {
    return this.name && this.name.trim().length >= 3;
  }

  /**
   * Cambiar estado de la tienda
   */
  setStatus(newStatus) {
    if (!['active', 'inactive', 'suspended'].includes(newStatus)) {
      throw new Error(`Estado inválido: ${newStatus}`);
    }
    this.status = newStatus;
  }

  /**
   * Obtener resumen público de la tienda
   */
  getPublicSummary() {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      logo: this.logo,
      banner: this.banner,
      country: this.country
    };
  }
}

export default Store;
