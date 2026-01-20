import React from 'react';
import { useRouter } from 'next/navigation';
import styles from './FormActions.module.css';

const FormActions = ({ loading, productData, isModal = false, onCancel = null }) => {
  const router = useRouter();

  const handleBack = () => {
    if (isModal && onCancel) {
      onCancel();
    } else {
      router.push('/');
    }
  };

  return (
    <div className={styles.formActions}>
      <button 
        type="button" 
        onClick={handleBack}
        className={styles.btnBack}
        disabled={loading}
      >
        {isModal ? '✕ Cerrar' : '← Volver'}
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