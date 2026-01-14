import React from 'react';
import { useRouter } from 'next/navigation';
import styles from './FormActions.module.css';

const FormActions = ({ loading, productData }) => {
  const router = useRouter();

  return (
    <div className={styles.formActions}>
      <button 
        type="button" 
        onClick={() => router.push('/')}
        className={styles.btnBack}
        disabled={loading}
      >
        ← Volver 
      </button>
      <button 
        type="submit" 
        className={styles.btnSubmit}
        disabled={loading || !productData.nombre_producto || !productData.precio_base}
      >
        {loading ? (
          <>
            <span className={styles.spinner}></span>
            Creando...
          </>
        ) : (
          '🛒 Crear Producto'
        )}
      </button>
    </div>
  );
};

export default FormActions;