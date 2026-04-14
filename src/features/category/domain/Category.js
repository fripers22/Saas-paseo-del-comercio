/**
 * Category Domain Entity
 */

export class Category {
  constructor({ id, name, description, icon, storeId, status = 'active' }) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.icon = icon;
    this.storeId = storeId;
    this.status = status;
  }

  isValid() {
    return this.name && this.name.trim().length >= 2 && this.storeId;
  }
}

export default Category;
