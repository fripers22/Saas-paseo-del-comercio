import React from 'react';
import { IconTag, IconFolder, IconCheckCircle, IconPhoto } from '@tabler/icons-react';
import style from './SummarySection.module.css';

const SummarySection = ({
  productData,
  simpleTags,
  customDetails,
  imagePreviews,
  formatPrice
}) => {
  return (
    <div className={style.section}>
      <h3> Resumen del Producto</h3>
      
      <div className={style.summaryStatsGrid}>
        <div className={style.statCard}>
          <div className={style.statIcon}>💰</div>
          <div className={style.statContent}>
            <div className={style.statValue}>
              {productData.precio_base ? formatPrice(parseFloat(productData.precio_base)) : '$0'}
            </div>
            <div className={style.statLabel}>Precio</div>
          </div>
        </div>
        
        <div className={style.statCard}>
          <div className={style.statIcon}>📦</div>
          <div className={style.statContent}>
            <div className={style.statValue}>{productData.cantidad || '0'}</div>
            <div className={style.statLabel}>Stock</div>
          </div>
        </div>
        
        <div className={style.statCard}>
          <div className={style.statIcon}>🏷️</div>
          <div className={style.statContent}>
            <div className={style.statValue}>{simpleTags.length}</div>
            <div className={style.statLabel}>Etiquetas</div>
          </div>
        </div>
        
        <div className={style.statCard}>
          <div className={style.statIcon}>📋</div>
          <div className={style.statContent}>
            <div className={style.statValue}>{customDetails.length}</div>
            <div className={style.statLabel}>Detalles</div>
          </div>
        </div>
      </div>
      
      <div className={style.summaryDetailsCard}>
        <div className={style.detailsGrid}>
          <div className={style.detailItem}>
            <div className={style.detailIcon}>
              <IconTag size={20} />
            </div>
            <div className={style.detailContent}>
              <div className={style.detailLabel}>Nombre</div>
              <div className={style.detailValue}>{productData.nombre_producto || 'No definido'}</div>
            </div>
          </div>
          
          <div className={style.detailItem}>
            <div className={style.detailIcon}>
              <IconFolder size={20} />
            </div>
            <div className={style.detailContent}>
              <div className={style.detailLabel}>Categoría</div>
              <div className={style.detailValue}>{productData.categoria || 'No definida'}</div>
            </div>
          </div>
          
          <div className={style.detailItem}>
            <div className={style.detailIcon}>
              <IconCheckCircle size={20} />
            </div>
            <div className={style.detailContent}>
              <div className={style.detailLabel}>Estado</div>
              <div className={style.detailValue}>
                <span className={`${style.productStatus} ${
                  productData.estado === 'PUBLICADO' ? style.statusPublished : 
                  productData.estado === 'BORRADOR' ? style.statusDraft : 
                  productData.estado === 'AGOTADO' ? style.statusOut : ''
                }`}>
                  {productData.estado === 'PUBLICADO' ? 'Publicado' : 
                   productData.estado === 'BORRADOR' ? 'Borrador' : 
                   productData.estado === 'AGOTADO' ? 'Agotado' : 'Sin definir'}
                </span>
              </div>
            </div>
          </div>
          
          <div className={style.detailItem}>
            <div className={style.detailIcon}>
              <IconPhoto size={20} />
            </div>
            <div className={style.detailContent}>
              <div className={style.detailLabel}>Imágenes</div>
              <div className={style.detailValue}>{imagePreviews.length} subidas</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SummarySection;