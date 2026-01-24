import React, { useState } from 'react';

export default function StoreInfoSection() {
  const [storeName, setStoreName] = useState("Tienda de Ejemplo");
  const [storeTagline, setStoreTagline] = useState("Tecnología • Plaza Tecnología");
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Detectar tema oscuro
  React.useEffect(() => {
    const checkTheme = () => {
      const theme = document.documentElement.getAttribute('data-theme');
      setIsDarkMode(theme === 'dark');
    };
    
    checkTheme();
    
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });
    
    return () => observer.disconnect();
  }, []);

  return (
    <div style={{
      padding: '24px',
      maxWidth: '1200px',
      margin: '0 auto'
    }}>
      <div style={{
        marginBottom: '32px'
      }}>
        <h1 style={{
          fontSize: '28px',
          fontWeight: '700',
          color: isDarkMode ? '#f9fafb' : '#1f2937',
          marginBottom: '8px'
        }}>
          Información de la Tienda
        </h1>
        <p style={{
          fontSize: '14px',
          color: isDarkMode ? '#9ca3af' : '#6b7280'
        }}>
          Gestiona los datos y configuración de tu tienda
        </p>
      </div>

      {/* Información básica de la tienda */}
      <div style={{
        background: isDarkMode 
          ? 'linear-gradient(135deg, #1f2937 0%, #111827 100%)' 
          : 'linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)',
        borderRadius: '16px',
        padding: '32px',
        marginBottom: '24px',
        boxShadow: isDarkMode 
          ? '0 10px 25px rgba(0, 0, 0, 0.3)' 
          : '0 10px 25px rgba(0, 0, 0, 0.1)',
        border: isDarkMode ? '1px solid #374151' : '1px solid #e5e7eb'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '24px',
          marginBottom: '32px'
        }}>
          <div style={{
            fontSize: '64px',
            background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)',
            borderRadius: '50%',
            width: '100px',
            height: '100px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 8px 16px rgba(251, 191, 36, 0.3)'
          }}>
            🏪
          </div>
          <div style={{ flex: 1 }}>
            <h2 
              style={{
                fontSize: '32px',
                fontWeight: '700',
                color: isDarkMode ? '#f9fafb' : '#1f2937',
                marginBottom: '8px',
                cursor: 'text'
              }}
              contentEditable
              suppressContentEditableWarning
              onBlur={(e) => setStoreName(e.target.textContent)}
            >
              {storeName}
            </h2>
            <p 
              style={{
                fontSize: '16px',
                color: isDarkMode ? '#9ca3af' : '#6b7280',
                marginBottom: '12px',
                cursor: 'text'
              }}
              contentEditable
              suppressContentEditableWarning
              onBlur={(e) => setStoreTagline(e.target.textContent)}
            >
              {storeTagline}
            </p>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}>
                <span style={{ fontSize: '20px' }}>⭐⭐⭐⭐⭐</span>
              </div>
              <span style={{
                fontSize: '18px',
                fontWeight: '700',
                color: '#fbbf24'
              }}>
                4.8/5
              </span>
              <span style={{
                fontSize: '14px',
                color: isDarkMode ? '#9ca3af' : '#6b7280'
              }}>
                (248 valoraciones)
              </span>
            </div>
          </div>
        </div>

        {/* Botón Mi tienda */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center',
          marginBottom: '24px'
        }}>
          <a
            href="http://localhost:3000/store/1?category=technology"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              padding: '16px 32px',
              border: 'none',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)',
              color: '#1f2937',
              fontWeight: '700',
              fontSize: '16px',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(251, 191, 36, 0.3)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '12px',
              textDecoration: 'none',
              transition: 'all 0.2s'
            }}
            onMouseEnter={e => {
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 6px 20px rgba(251, 191, 36, 0.4)';
            }}
            onMouseLeave={e => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 4px 12px rgba(251, 191, 36, 0.3)';
            }}
          >
            <span style={{ fontSize: '24px' }}>🏬</span>
            Ver Mi Tienda
          </a>
        </div>

        {/* Información adicional */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px',
          paddingTop: '24px',
          borderTop: isDarkMode ? '1px solid #374151' : '1px solid #e5e7eb'
        }}>
          <div>
            <div style={{
              fontSize: '12px',
              color: isDarkMode ? '#9ca3af' : '#6b7280',
              marginBottom: '4px',
              textTransform: 'uppercase',
              fontWeight: '600'
            }}>
              Productos Activos
            </div>
            <div style={{
              fontSize: '24px',
              fontWeight: '700',
              color: isDarkMode ? '#f9fafb' : '#1f2937'
            }}>
              24
            </div>
          </div>

          <div>
            <div style={{
              fontSize: '12px',
              color: isDarkMode ? '#9ca3af' : '#6b7280',
              marginBottom: '4px',
              textTransform: 'uppercase',
              fontWeight: '600'
            }}>
              Visitas este mes
            </div>
            <div style={{
              fontSize: '24px',
              fontWeight: '700',
              color: isDarkMode ? '#f9fafb' : '#1f2937'
            }}>
              1,234
            </div>
          </div>

          <div>
            <div style={{
              fontSize: '12px',
              color: isDarkMode ? '#9ca3af' : '#6b7280',
              marginBottom: '4px',
              textTransform: 'uppercase',
              fontWeight: '600'
            }}>
              Fecha de creación
            </div>
            <div style={{
              fontSize: '24px',
              fontWeight: '700',
              color: isDarkMode ? '#f9fafb' : '#1f2937'
            }}>
              Enero 2025
            </div>
          </div>

          <div>
            <div style={{
              fontSize: '12px',
              color: isDarkMode ? '#9ca3af' : '#6b7280',
              marginBottom: '4px',
              textTransform: 'uppercase',
              fontWeight: '600'
            }}>
              Estado
            </div>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 12px',
              borderRadius: '20px',
              background: 'rgba(34, 197, 94, 0.1)',
              border: '1px solid #22c55e',
              fontSize: '14px',
              fontWeight: '600',
              color: '#22c55e'
            }}>
              <span style={{ fontSize: '8px' }}>●</span>
              Activa
            </div>
          </div>
        </div>
      </div>

      {/* Tarjetas de información adicional */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '20px'
      }}>
        {/* Información de Contacto */}
        <div style={{
          background: isDarkMode ? '#1f2937' : '#ffffff',
          borderRadius: '12px',
          padding: '24px',
          boxShadow: isDarkMode 
            ? '0 4px 12px rgba(0, 0, 0, 0.3)' 
            : '0 4px 12px rgba(0, 0, 0, 0.1)',
          border: isDarkMode ? '1px solid #374151' : '1px solid #e5e7eb'
        }}>
          <h3 style={{
            fontSize: '18px',
            fontWeight: '700',
            color: isDarkMode ? '#f9fafb' : '#1f2937',
            marginBottom: '16px'
          }}>
            📞 Información de Contacto
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div>
              <div style={{
                fontSize: '12px',
                color: isDarkMode ? '#9ca3af' : '#6b7280',
                marginBottom: '4px'
              }}>
                Email
              </div>
              <div style={{
                fontSize: '14px',
                color: isDarkMode ? '#f9fafb' : '#1f2937',
                fontWeight: '500'
              }}>
                tienda@ejemplo.com
              </div>
            </div>
            <div>
              <div style={{
                fontSize: '12px',
                color: isDarkMode ? '#9ca3af' : '#6b7280',
                marginBottom: '4px'
              }}>
                Teléfono
              </div>
              <div style={{
                fontSize: '14px',
                color: isDarkMode ? '#f9fafb' : '#1f2937',
                fontWeight: '500'
              }}>
                +57 300 123 4567
              </div>
            </div>
          </div>
        </div>

        {/* Ubicación */}
        <div style={{
          background: isDarkMode ? '#1f2937' : '#ffffff',
          borderRadius: '12px',
          padding: '24px',
          boxShadow: isDarkMode 
            ? '0 4px 12px rgba(0, 0, 0, 0.3)' 
            : '0 4px 12px rgba(0, 0, 0, 0.1)',
          border: isDarkMode ? '1px solid #374151' : '1px solid #e5e7eb'
        }}>
          <h3 style={{
            fontSize: '18px',
            fontWeight: '700',
            color: isDarkMode ? '#f9fafb' : '#1f2937',
            marginBottom: '16px'
          }}>
            📍 Ubicación
          </h3>
          <div style={{
            fontSize: '14px',
            color: isDarkMode ? '#f9fafb' : '#1f2937',
            fontWeight: '500',
            lineHeight: '1.6'
          }}>
            Plaza Tecnología<br />
            Santander, Colombia
          </div>
        </div>

        {/* Redes Sociales */}
        <div style={{
          background: isDarkMode ? '#1f2937' : '#ffffff',
          borderRadius: '12px',
          padding: '24px',
          boxShadow: isDarkMode 
            ? '0 4px 12px rgba(0, 0, 0, 0.3)' 
            : '0 4px 12px rgba(0, 0, 0, 0.1)',
          border: isDarkMode ? '1px solid #374151' : '1px solid #e5e7eb'
        }}>
          <h3 style={{
            fontSize: '18px',
            fontWeight: '700',
            color: isDarkMode ? '#f9fafb' : '#1f2937',
            marginBottom: '16px'
          }}>
            🌐 Redes Sociales
          </h3>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'flex-start' }}>
            <a 
              href="#" 
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                background: isDarkMode ? '#374151' : '#f3f4f6',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s'
              }}
              title="WhatsApp"
              onMouseEnter={e => {
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.background = '#25D366';
              }}
              onMouseLeave={e => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.background = isDarkMode ? '#374151' : '#f3f4f6';
              }}
            >
              <img 
                src="/assets/redes_sociales/whatsapp.png" 
                alt="WhatsApp" 
                style={{ width: '24px', height: '24px' }} 
              />
            </a>
            <a 
              href="#" 
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                background: isDarkMode ? '#374151' : '#f3f4f6',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s'
              }}
              title="Instagram"
              onMouseEnter={e => {
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.background = '#E1306C';
              }}
              onMouseLeave={e => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.background = isDarkMode ? '#374151' : '#f3f4f6';
              }}
            >
              <img 
                src="/assets/redes_sociales/instagram.png" 
                alt="Instagram" 
                style={{ width: '24px', height: '24px' }} 
              />
            </a>
            <a 
              href="#" 
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                background: isDarkMode ? '#374151' : '#f3f4f6',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s'
              }}
              title="Facebook"
              onMouseEnter={e => {
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.background = '#1877F2';
              }}
              onMouseLeave={e => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.background = isDarkMode ? '#374151' : '#f3f4f6';
              }}
            >
              <img 
                src="/assets/redes_sociales/facebook.png" 
                alt="Facebook" 
                style={{ width: '24px', height: '24px' }} 
              />
            </a>
          </div>
        </div>
      </div>

      {/* Nota informativa */}
      <div style={{
        marginTop: '32px',
        padding: '16px 20px',
        background: isDarkMode 
          ? 'rgba(59, 130, 246, 0.1)' 
          : 'rgba(59, 130, 246, 0.05)',
        border: `2px solid ${isDarkMode ? '#3b82f6' : '#60a5fa'}`,
        borderRadius: '12px',
        display: 'flex',
        alignItems: 'flex-start',
        gap: '12px'
      }}>
        <span style={{ fontSize: '24px' }}>💡</span>
        <div>
          <div style={{
            fontSize: '14px',
            fontWeight: '600',
            color: isDarkMode ? '#93c5fd' : '#3b82f6',
            marginBottom: '4px'
          }}>
            Tip profesional
          </div>
          <div style={{
            fontSize: '13px',
            color: isDarkMode ? '#bfdbfe' : '#1e40af',
            lineHeight: '1.5'
          }}>
            Mantén actualizada la información de tu tienda para mejorar la experiencia de tus clientes. 
            Haz doble clic en los campos editables para modificarlos.
          </div>
        </div>
      </div>
    </div>
  );
}
