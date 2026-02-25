/**
 * Tab de información del producto (descripción, especificaciones, etiquetas, características)
 */
import React from 'react';
import { IconTag } from '@tabler/icons-react';
import { ICON_MAP } from '../constants/iconMap';
import { getIconForType } from '../utils/formatters';

export function InfoTab({ 
  descripcion,
  productDescription,
  detalles_adicionales,
  simpleTags,
  customDetails,
  etiquetas,
  isDark
}) {
  return (
    <div style={{ 
      display: 'flex',
      flexDirection: 'column',
      gap: '48px'
    }}>
      {/* Descripción */}
      {descripcion && (
        <div className="product-info-section">
          <h3 style={{ 
            fontSize: '22px', 
            fontWeight: 700, 
            color: isDark ? '#ffffff' : '#1f2937',
            marginBottom: '20px',
            paddingBottom: '12px',
            borderBottom: isDark ? '2px solid #374151' : '2px solid #e5e7eb',
            margin: 0,
            marginBottom: '20px'
          }}>
            Descripción
          </h3>
          <p style={{ 
            fontSize: '17px', 
            lineHeight: '1.8', 
            color: isDark ? '#e5e7eb' : '#374151',
            margin: 0,
            wordWrap: 'break-word',
            overflowWrap: 'break-word',
            wordBreak: 'break-word'
          }}>
            {productDescription}
          </p>
        </div>
      )}

      {/* Especificaciones */}
      {detalles_adicionales && (
        <div className="product-info-section">
          <h3 style={{ 
            fontSize: '22px', 
            fontWeight: 700, 
            color: isDark ? '#ffffff' : '#1f2937',
            marginBottom: '20px',
            paddingBottom: '12px',
            borderBottom: isDark ? '2px solid #374151' : '2px solid #e5e7eb',
            margin: 0,
            marginBottom: '20px'
          }}>
            Especificaciones
          </h3>
          <div style={{
            backgroundColor: 'transparent',
            padding: '28px',
            borderRadius: '10px',
            border: 'none'
          }}>
            <p style={{ 
              fontSize: '16px', 
              lineHeight: '1.9', 
              color: isDark ? '#d1d5db' : '#4b5563',
              margin: 0,
              whiteSpace: 'pre-line',
              wordWrap: 'break-word',
              overflowWrap: 'break-word',
              wordBreak: 'break-word'
            }}>
              {detalles_adicionales}
            </p>
          </div>
        </div>
      )}
      
      {/* Información Destacada - Todas las etiquetas */}
      {simpleTags && simpleTags.length > 0 && (
        <div className="product-info-section">
          <h3 style={{ 
            fontSize: '22px', 
            fontWeight: 700, 
            color: isDark ? '#ffffff' : '#1f2937',
            marginBottom: '20px',
            paddingBottom: '12px',
            borderBottom: isDark ? '2px solid #374151' : '2px solid #e5e7eb',
            margin: 0,
            marginBottom: '20px'
          }}>
            🏷️ Etiquetas
          </h3>
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '12px',
            marginTop: '10px'
          }}>
            {simpleTags.map((tag) => {
              // Buscar la etiqueta completa con color e icono
              const etiquetaCompleta = etiquetas?.find(e => e.id === tag.id);
              const tagColor = etiquetaCompleta?.color || '#8b5cf6';
              const tagIconName = etiquetaCompleta?.icono || tag.icono;
              
              // Obtener el componente de icono desde el mapeo
              const IconComponent = ICON_MAP[tagIconName] || IconTag;
              
              return (
                <span 
                  key={tag.id}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    background: `linear-gradient(135deg, ${tagColor}15 0%, ${tagColor}25 100%)`,
                    color: tagColor,
                    padding: '10px 18px',
                    borderRadius: '10px',
                    fontSize: '14px',
                    fontWeight: 700,
                    border: `2px solid ${tagColor}40`,
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    cursor: 'default',
                    boxShadow: `0 2px 8px ${tagColor}20`
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-3px) scale(1.02)';
                    e.currentTarget.style.boxShadow = `0 6px 20px ${tagColor}35`;
                    e.currentTarget.style.borderColor = `${tagColor}70`;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0) scale(1)';
                    e.currentTarget.style.boxShadow = `0 2px 8px ${tagColor}20`;
                    e.currentTarget.style.borderColor = `${tagColor}40`;
                  }}
                >
                  <IconComponent 
                    size={20} 
                    style={{ 
                      flexShrink: 0,
                      color: tagColor,
                      strokeWidth: 2.5
                    }} 
                  />
                  <span style={{ 
                    lineHeight: 1,
                    maxWidth: '100%',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}>
                    {tag.content.length > 40 ? `${tag.content.substring(0, 40)}...` : tag.content}
                  </span>
                </span>
              );
            })}
          </div>
        </div>
      )}

      {/* Detalles Adicionales */}
      {customDetails && customDetails.length > 0 && (
        <div className="product-info-section">
          <h3 style={{ 
            fontSize: '22px', 
            fontWeight: 700, 
            color: isDark ? '#ffffff' : '#1f2937',
            marginBottom: '20px',
            paddingBottom: '12px',
            borderBottom: isDark ? '2px solid #374151' : '2px solid #e5e7eb',
            margin: 0,
            marginBottom: '20px'
          }}>
            📋 Características
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {customDetails.map((detail) => (
              <div 
                key={detail.id}
                style={{
                  padding: '20px 0px',
                  backgroundColor: 'transparent',
                  borderRadius: '10px',
                  border: 'none',
                  boxShadow: 'none',
                  width: 'fit-content',
                  minWidth: '100%'
                }}
              >
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '14px', 
                  marginBottom: '14px' 
                }}>
                  <span style={{ fontSize: '28px' }}>
                    {getIconForType(detail.iconType || 'default')}
                  </span>
                  <h4 style={{ 
                    margin: 0, 
                    fontSize: '19px', 
                    fontWeight: 600,
                    color: isDark ? '#ffffff' : '#1f2937',
                    wordWrap: 'break-word',
                    overflowWrap: 'break-word',
                    wordBreak: 'break-word',
                    maxWidth: '100%'
                  }}>
                    {detail.title || detail.label || 'Característica'}
                  </h4>
                </div>
                <p style={{ 
                  margin: 0, 
                  fontSize: '16px', 
                  lineHeight: '1.8', 
                  color: isDark ? '#9ca3af' : '#6b7280',
                  paddingLeft: '40px',
                  wordWrap: 'break-word',
                  overflowWrap: 'break-word',
                  wordBreak: 'break-word',
                  maxWidth: '100%'
                }}>
                  {detail.description || detail.value || ''}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default InfoTab;
