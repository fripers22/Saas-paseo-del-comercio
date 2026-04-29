// CSS importado en _app.jsx
import { useContactosEmpresa } from '../../context/ContactosEmpresaContext';
import { useRedesSociales } from '../../context/RedesSocialesContext';
import { renderSocialIcon } from '../../data/RedesSociales/socialData';
import { buildImageUrl } from '../../utils/imageTransform';
import { useEffect } from 'react';

export function Footer() {
  const { contactos, empresaInfo, isLoading, refetch: refetchContactos } = useContactosEmpresa();
  const { redesSociales, isLoading: isLoadingRedes, refetch: refetchRedes } = useRedesSociales();

  // ✅ Cargar datos solo cuando el Footer se muestre
  useEffect(() => {
    refetchContactos();
    refetchRedes();
  }, [refetchContactos, refetchRedes]);

  // Función helper para detectar si es URL de imagen
  const isImageUrl = (url) => {
    if (!url) return false;
    const urlStr = typeof url === 'string' ? url : (url?.url_imagen ? String(url.url_imagen) : '');
    return urlStr.startsWith('http://') || urlStr.startsWith('https://');
  };

  return (
    <footer className="site-footer">
      <div className="footer-content">
        <div className="footer-brand">
          <h3 className="footer-logo">{empresaInfo.nombre}</h3>
          <p className="footer-tagline">{empresaInfo.tagline}</p>
        </div>

        <div className="footer-contact">
          <h4 className="footer-section-title">Contacto</h4>
          <ul className="footer-contact-list">
            {!isLoading && contactos.map((contacto) => {
              const contactoUrlIconoStr = typeof contacto.urlIcono === 'string' ? contacto.urlIcono : (contacto.urlIcono?.url_imagen ? String(contacto.urlIcono.url_imagen) : '');
              return (
              <li key={contacto.id} className="footer-contact-item">
                <span className="footer-icon">
                  {isImageUrl(contactoUrlIconoStr) ? (
                    <img 
                      src={buildImageUrl(contactoUrlIconoStr, 'medium')} 
                      alt={contacto.nombre}
                      style={{ width: '24px', height: '24px', objectFit: 'contain' }}
                    />
                  ) : (
                    contactoUrlIconoStr || contacto.nombre[0]
                  )}
                </span>
                {contacto.href ? (
                  <a href={contacto.href} className="footer-link">
                    {contacto.valor}
                  </a>
                ) : (
                  <span className="footer-text">{contacto.valor}</span>
                )}
              </li>
              );
            })}
          </ul>
        </div>

        <div className="footer-social">
          <h4 className="footer-section-title">Síguenos</h4>
          <div className="footer-social-links">
            {!isLoadingRedes && redesSociales.map((redSocial) => {
              // Si tiene urlIcono (imagen desde BD), usarla; si no, usar icono SVG del fallback
              const urlIconoStr = typeof redSocial.urlIcono === 'string' ? redSocial.urlIcono : (redSocial.urlIcono?.url_imagen ? String(redSocial.urlIcono.url_imagen) : '');
              const iconoPersonalizado = urlIconoStr && urlIconoStr.startsWith('http');
              
              return (
                <a 
                  key={redSocial.id}
                  href={redSocial.url} 
                  className="footer-social-link" 
                  aria-label={redSocial.ariaLabel || redSocial.nombre}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {iconoPersonalizado ? (
                    <img 
                      src={buildImageUrl(urlIconoStr, 'medium')} 
                      alt={redSocial.nombre}
                      style={{ width: '24px', height: '24px', objectFit: 'contain' }}
                    />
                  ) : (
                    renderSocialIcon(redSocial)
                  )}
                </a>
              );
            })}
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="footer-bottom-content">
          <p className="footer-copyright">
            © {empresaInfo.año} {empresaInfo.nombreCompleto}. Todos los derechos reservados.
          </p>
          <div className="footer-legal">
            <a href="#" className="footer-legal-link">Términos y Condiciones</a>
            <span className="footer-legal-separator">|</span>
            <a href="#" className="footer-legal-link">Política de Privacidad</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
