// CSS importado en _app.jsx

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="footer-content">
        <div className="footer-brand">
          <h3 className="footer-logo">Paseo del Comercio</h3>
          <p className="footer-tagline">Tu centro comercial virtual</p>
        </div>

        <div className="footer-contact">
          <h4 className="footer-section-title">Contacto</h4>
          <ul className="footer-contact-list">
            <li className="footer-contact-item">
              <span className="footer-icon">📧</span>
              <a href="mailto:contacto@paseodelcomercio.com" className="footer-link">
                contacto@paseodelcomercio.com
              </a>
            </li>
            <li className="footer-contact-item">
              <span className="footer-icon">📞</span>
              <a href="tel:+573016700759" className="footer-link">
                +57 301 6700759
              </a>
            </li>
            <li className="footer-contact-item">
              <span className="footer-icon">🏢</span>
              <span className="footer-text">Paseo del Comercio S.A.</span>
            </li>
          </ul>
        </div>

        <div className="footer-social">
          <h4 className="footer-section-title">Síguenos</h4>
          <div className="footer-social-links">
            <a href="#" className="footer-social-link" aria-label="Facebook">
              <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
              </svg>
            </a>
            <a href="#" className="footer-social-link" aria-label="Instagram">
              <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" fill="none" stroke="currentColor" strokeWidth="2"/>
                <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2"/>
                <circle cx="18" cy="6" r="1.5"/>
              </svg>
            </a>
            <a href="#" className="footer-social-link" aria-label="WhatsApp">
              <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
                <path d="M12 0C5.373 0 0 5.373 0 12c0 2.625.846 5.059 2.284 7.034L.789 23.492l4.574-1.456A11.93 11.93 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-2.239 0-4.332-.737-6.019-1.981l-.432-.324-2.713.864.91-2.631-.356-.566A9.935 9.935 0 0 1 2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z" fillRule="evenodd" clipRule="evenodd"/>
              </svg>
            </a>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="footer-bottom-content">
          <p className="footer-copyright">
            © {currentYear} Paseo del Comercio S.A. Todos los derechos reservados.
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
