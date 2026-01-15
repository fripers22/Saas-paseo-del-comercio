import { IconPackage } from '@tabler/icons-react';
import { categories } from '../../../../../shared/data/CreateStore/storeData';
import styles from './_form-sections.module.css';

export const BasicInfoSection = ({ storeData, handleChange }) => {
  return (
    <div className={styles['form-section']}>
      <h2>
        <IconPackage size={24} style={{ marginRight: '10px' }} />
        Información Básica
      </h2>
      
      <div className={styles['form-group']}>
        <label htmlFor="name">Nombre de la Tienda *</label>
        <input
          type="text"
          id="name"
          name="name"
          value={storeData.name}
          onChange={handleChange}
          placeholder="Ej: Boutique Elegante, Tech Store, Dulces Artesanales..."
          required
          maxLength={50}
        />
        <small className={styles['form-help']}>Elige un nombre atractivo y memorable (máx. 50 caracteres)</small>
        <div className={styles['char-counter']}>
          {storeData.name.length}/50
        </div>
      </div>

      <div className={styles['form-group']}>
        <label htmlFor="description">Descripción Corta *</label>
        <textarea
          id="description"
          name="description"
          value={storeData.description}
          onChange={handleChange}
          placeholder="Describe brevemente tu tienda en 1-2 líneas..."
          rows="2"
          required
          maxLength={200}
        />
        <small className={styles['form-help']}>Descripción breve que aparecerá en listados y tarjetas</small>
        <div className={styles['char-counter']}>
          {storeData.description.length}/100
        </div>
      </div>

      <div className={styles['form-group']}>
        <label htmlFor="category">Categoría *</label>
        <select
          id="category"
          name="category"
          value={storeData.category}
          onChange={handleChange}
          required
        >
          <option value="">Selecciona una categoría</option>
          {categories.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
        <small className={styles['form-help']}>Ayuda a los clientes a encontrar tu tienda más fácilmente</small>
      </div>
    </div>
  );
};