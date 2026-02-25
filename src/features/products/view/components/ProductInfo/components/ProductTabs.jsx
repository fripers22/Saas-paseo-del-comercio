/**
 * Header de tabs del producto
 */
import React from 'react';

export function ProductTabs({ 
  activeTab, 
  setActiveTab, 
  totalValoraciones,
  isDark 
}) {
  const tabs = [
    { id: 'informacion', label: 'Información del Producto' },
    { id: 'resenas', label: `Reseñas (${totalValoraciones})` }
  ];

  return (
    <div className="product-info-tabs-header" style={{
      display: 'flex',
      borderBottom: isDark ? '2px solid #374151' : '2px solid #f3f4f6',
      backgroundColor: 'transparent'
    }}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => setActiveTab(tab.id)}
          style={{
            padding: '18px 40px',
            fontSize: '16px',
            fontWeight: 600,
            color: activeTab === tab.id 
              ? (isDark ? '#ffffff' : '#1f2937') 
              : (isDark ? '#e5e7eb' : '#6b7280'),
            backgroundColor: 'transparent',
            border: 'none',
            borderBottom: activeTab === tab.id 
              ? (isDark ? '3px solid #ffffff' : '3px solid #374151') 
              : '3px solid transparent',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            flex: '1'
          }}
          onMouseEnter={(e) => {
            if (activeTab !== tab.id) {
              e.target.style.color = isDark ? '#ffffff' : '#374151';
            }
          }}
          onMouseLeave={(e) => {
            if (activeTab !== tab.id) {
              e.target.style.color = isDark ? '#e5e7eb' : '#6b7280';
            }
          }}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

export default ProductTabs;
