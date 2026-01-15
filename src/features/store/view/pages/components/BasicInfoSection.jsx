import React from 'react';
import { productCategories, productStatusOptions } from '../../../../../shared/data/CreateProduct/productData';
import styles from './BasicInfoSection.module.css';

const BasicInfoSection = ({ productData, onChange }) => {
  return (
    <div className={styles.section}>
      <h2> Información Básica</h2>
      
      <div className={styles.formGroup}>
        <label htmlFor="nombre_producto">Nombre del Producto *</label>
        <input
          type="text"
          id="nombre_producto"
          name="nombre_producto"
          value={productData.nombre_producto}
          onChange={onChange}
          placeholder="Ej: Camiseta de algodón, Zapatos deportivos..."
          required
          maxLength={50}
        />
        <small className={styles.formHelp}>Nombre descriptivo (máx. 50 caracteres)</small>
      </div>

      <div className={styles.formGroup}>
        <label htmlFor="descripcion">Descripción *</label>
        <textarea
          id="descripcion"
          name="descripcion"
          value={productData.descripcion}
          onChange={onChange}
          placeholder="Describe las características, beneficios y usos del producto..."
          rows="3"
          required
        />
      </div>

      <div className={styles.formGroupGrid}>
        <div className={styles.formGroup}>
          <label htmlFor="precio_base">Precio (COP) *</label>
          <input
            type="number"
            id="precio_base"
            name="precio_base"
            value={productData.precio_base}
            onChange={onChange}
            placeholder="49900"
            required
            min="0"
            step="1"
          />
          <small className={styles.formHelp}>
            {productData.precio_base && `$${parseInt(productData.precio_base).toLocaleString('es-CO')}`}
          </small>
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="cantidad">Cantidad en Stock *</label>
          <input
            type="number"
            id="cantidad"
            name="cantidad"
            value={productData.cantidad}
            onChange={onChange}
            placeholder="50"
            required
            min="0"
          />
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="categoria">Categoría *</label>
          <select
            id="categoria"
            name="categoria"
            value={productData.categoria}
            onChange={onChange}
            required
          >
            <option value="">Selecciona una categoría</option>
            {productCategories.map(cat => (
              <option key={cat.id} value={cat.name}>{cat.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className={styles.formGroup}>
        <label htmlFor="estado">Estado del Producto</label>
        <select
          id="estado"
          name="estado"
          value={productData.estado}
          onChange={onChange}
        >
          {productStatusOptions.map(status => (
            <option key={status.value} value={status.value}>{status.label}</option>
          ))}
        </select>
        <small className={styles.formHelp}>
          PUBLICADO: Visible para clientes | BORRADOR: Solo visible para ti
        </small>
      </div>
    </div>
  );
};

export default BasicInfoSection;