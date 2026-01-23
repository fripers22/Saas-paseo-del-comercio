import React, { useState, useEffect } from 'react';
import styles from './PoliciesModal.module.css';

/**
 * PoliciesModal - Modal de términos y condiciones
 * Requiere aceptación de políticas antes de crear organización
 */
const PoliciesModal = ({ isOpen, onClose, onAccept, isLoading = false }) => {
  const [hasRead, setHasRead] = useState(false);
  const [hasAccepted, setHasAccepted] = useState(false);

  // Cerrar con Escape
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && !isLoading) {
        onClose();
      }
    };
    
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
    }
    
    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, isLoading, onClose]);

  const handleAccept = () => {
    if (hasRead && hasAccepted && !isLoading) {
      onAccept();
    }
  };

  const canAccept = hasRead && hasAccepted && !isLoading;

  if (!isOpen) return null;

  return (
    <div className={styles['policies-modal-overlay']} onClick={!isLoading ? onClose : undefined}>
      <div className={styles['policies-modal-container']} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className={styles['policies-modal-header']}>
          <h2 className={styles['policies-modal-title']}>
            📋 Políticas y Condiciones
          </h2>
          <button
            className={styles['policies-modal-close-btn']}
            onClick={onClose}
            type="button"
            disabled={isLoading}
          >
            ✕
          </button>
        </div>

        {/* Content - Scrollable */}
        <div className={styles['policies-modal-content']}>
          <div className={styles['policies-text']}>
            <h3>Política de Privacidad - Paseo del Comercio</h3>
            
            <p>
              En el Centro Comercial Virtual "Paseo del Comercio", valoramos y respetamos la privacidad de nuestros usuarios, clientes, vendedores y visitantes. Esta Política de Privacidad explica cómo recopilamos, usamos, almacenamos y protegemos la información personal que se obtiene a través de nuestro sitio web.
            </p>

            <h4>1. Información que Recopilamos</h4>
            <p>
              Podemos recopilar los siguientes tipos de información:
            </p>
            <ul>
              <li><strong>Información de identificación personal:</strong> Nombre completo, dirección de correo electrónico, número de teléfono, dirección física.</li>
              <li><strong>Información de la cuenta:</strong> Nombre de usuario, contraseña cifrada.</li>
              <li><strong>Información de la organización:</strong> Nombre de la organización, tipo, descripción, logo y miembros asociados.</li>
              <li><strong>Información de transacciones:</strong> Historial de compras, productos visualizados.</li>
              <li><strong>Información técnica:</strong> Dirección IP, tipo de navegador, sistema operativo, cookies.</li>
            </ul>

            <h4>2. Uso de la Información</h4>
            <p>
              Utilizamos la información recopilada para:
            </p>
            <ul>
              <li>Facilitar la creación y gestión de cuentas de usuario y organizaciones.</li>
              <li>Procesar transacciones y pedidos.</li>
              <li>Mejorar la experiencia del usuario en nuestro sitio.</li>
              <li>Enviar notificaciones importantes sobre cambios en políticas, actualizaciones del servicio o invitaciones a organizaciones.</li>
              <li>Realizar análisis y estadísticas para mejorar nuestros servicios.</li>
              <li>Cumplir con obligaciones legales y regulatorias.</li>
            </ul>

            <h4>3. Compartir Información</h4>
            <p>
              No vendemos, alquilamos ni compartimos su información personal con terceros, excepto en los siguientes casos:
            </p>
            <ul>
              <li><strong>Con su consentimiento:</strong> Cuando usted autorice expresamente compartir su información.</li>
              <li><strong>Miembros de la organización:</strong> La información de contacto puede ser visible para otros miembros de su organización.</li>
              <li><strong>Proveedores de servicios:</strong> Compartimos información con proveedores que nos ayudan a operar nuestro sitio (procesamiento de pagos, hosting, análisis).</li>
              <li><strong>Cumplimiento legal:</strong> Cuando sea requerido por ley o para proteger nuestros derechos.</li>
            </ul>

            <h4>4. Seguridad de los Datos</h4>
            <p>
              Implementamos medidas de seguridad técnicas, administrativas y físicas para proteger su información personal contra acceso no autorizado, alteración, divulgación o destrucción. Sin embargo, ninguna transmisión por Internet o almacenamiento electrónico es 100% segura.
            </p>

            <h4>5. Sus Derechos</h4>
            <p>
              Usted tiene derecho a:
            </p>
            <ul>
              <li>Acceder a su información personal.</li>
              <li>Corregir información inexacta.</li>
              <li>Solicitar la eliminación de su información (sujeto a obligaciones legales).</li>
              <li>Oponerse al procesamiento de su información.</li>
              <li>Retirar su consentimiento en cualquier momento.</li>
            </ul>

            <h4>6. Cookies</h4>
            <p>
              Utilizamos cookies para mejorar la experiencia del usuario, recordar preferencias y analizar el tráfico del sitio. Puede configurar su navegador para rechazar cookies, aunque esto puede afectar la funcionalidad del sitio.
            </p>

            <h4>7. Cambios en esta Política</h4>
            <p>
              Nos reservamos el derecho de actualizar esta Política de Privacidad en cualquier momento. Los cambios serán publicados en esta página con la fecha de actualización.
            </p>

            <h4>8. Contacto</h4>
            <p>
              Si tiene preguntas sobre esta Política de Privacidad, puede contactarnos en:
            </p>
            <ul>
              <li><strong>Email:</strong> privacidad@paseodelcomercio.com</li>
              <li><strong>Teléfono:</strong> +57 300 123 4567</li>
            </ul>

            <p className={styles['policies-date']}>
              <em>Última actualización: {new Date().toLocaleDateString('es-CO', { year: 'numeric', month: 'long', day: 'numeric' })}</em>
            </p>
          </div>
        </div>

        {/* Checkboxes */}
        <div className={styles['policies-checkboxes']}>
          <label className={styles['checkbox-container']}>
            <input
              type="checkbox"
              checked={hasRead}
              onChange={(e) => setHasRead(e.target.checked)}
              disabled={isLoading}
            />
            <span className={styles['checkbox-label']}>
              ✓ He leído atentamente la política de privacidad
            </span>
          </label>

          <label className={styles['checkbox-container']}>
            <input
              type="checkbox"
              checked={hasAccepted}
              onChange={(e) => setHasAccepted(e.target.checked)}
              disabled={isLoading}
            />
            <span className={styles['checkbox-label']}>
              ✓ Acepto los términos y condiciones
            </span>
          </label>

          <div className={styles['terms-link']}>
            <a
              href="/terminos"
              target="_blank"
              rel="noopener noreferrer"
              className={styles['link-external']}
            >
              Leer términos completos →
            </a>
          </div>
        </div>

        {/* Footer */}
        <div className={styles['policies-modal-footer']}>
          <button
            type="button"
            onClick={onClose}
            className={styles['btn-cancel']}
            disabled={isLoading}
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleAccept}
            className={styles['btn-accept']}
            disabled={!canAccept}
            title={!canAccept ? 'Debes marcar ambas casillas para continuar' : ''}
          >
            {isLoading ? (
              <>
                <span className={styles.spinner}></span>
                Creando...
              </>
            ) : (
              'Aceptar y Crear Organización'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PoliciesModal;
