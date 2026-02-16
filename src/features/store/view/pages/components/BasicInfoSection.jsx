import React from 'react';
import { productStatusOptions } from '../../../../../shared/data/CreateProduct/productData';
import styles from './BasicInfoSection.module.css';

const BasicInfoSection = ({ productData, onChange, categories = [], LIMITS, fieldErrors = {} }) => {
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
          maxLength={LIMITS?.PRODUCT_NAME?.max || 100}
          className={fieldErrors.nombre_producto ? styles.inputError : ''}
        />
        {fieldErrors.nombre_producto && (
          <small className={styles.errorText}>{fieldErrors.nombre_producto}</small>
        )}
        {!fieldErrors.nombre_producto && (
          <small className={styles.formHelp}>
            {productData.nombre_producto.length}/{LIMITS?.PRODUCT_NAME?.max || 100} caracteres
          </small>
        )}
      </div>

      <div className={styles.formGroup}>
        <label htmlFor="descripcion">Descripción *</label>
        <textarea
          id="descripcion"
          name="descripcion"
          value={productData.descripcion}
          onChange={onChange}
          placeholder="Describe las características, beneficios y usos del producto..."
          rows="4"
          required
          maxLength={LIMITS?.DESCRIPTION?.max || 1000}
          className={fieldErrors.descripcion ? styles.inputError : ''}
        />
        {fieldErrors.descripcion && (
          <small className={styles.errorText}>{fieldErrors.descripcion}</small>
        )}
        {!fieldErrors.descripcion && (
          <small className={styles.formHelp}>
            {productData.descripcion.length}/{LIMITS?.DESCRIPTION?.max || 1000} caracteres (mín. {LIMITS?.DESCRIPTION?.min || 10})
          </small>
        )}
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
            className={fieldErrors.precio_base ? styles.inputError : ''}
          />
          {fieldErrors.precio_base && (
            <small className={styles.errorText}>{fieldErrors.precio_base}</small>
          )}
          {!fieldErrors.precio_base && productData.precio_base && (
            <small className={styles.formHelp}>
              ${parseInt(productData.precio_base).toLocaleString('es-CO')}
            </small>
          )}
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
            className={fieldErrors.cantidad ? styles.inputError : ''}
          />
          {fieldErrors.cantidad && (
            <small className={styles.errorText}>{fieldErrors.cantidad}</small>
          )}
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="categoria">Categoría *</label>
          <select
            id="categoria"
            name="categoria"
            value={productData.categoria}
            onChange={onChange}
            required
            className={fieldErrors.categoria ? styles.inputError : ''}
          >
            <option value="">Selecciona una categoría</option>
            {categories.map(cat => (
              <option key={cat.id} value={cat.nombre}>{cat.nombre}</option>
            ))}
          </select>
          {fieldErrors.categoria && (
            <small className={styles.errorText}>{fieldErrors.categoria}</small>
          )}
        </div>
      </div>

      <div className={styles.formGroup}>
        <label htmlFor="estado">Estado del Producto *</label>
        <select
          id="estado"
          name="estado"
          value={productData.estado}
          onChange={onChange}
          required
          className={fieldErrors.estado ? styles.inputError : ''}
        >
          {productStatusOptions.map(status => (
            <option key={status.value} value={status.value}>{status.label}</option>
          ))}
        </select>
        {fieldErrors.estado && (
          <small className={styles.errorText}>{fieldErrors.estado}</small>
        )}
        {!fieldErrors.estado && (
          <small className={styles.formHelp}>
            PUBLICADO: Visible para clientes | BORRADOR: Solo visible para ti
          </small>
        )}
      </div>
    </div>
  );
};

export default BasicInfoSection;