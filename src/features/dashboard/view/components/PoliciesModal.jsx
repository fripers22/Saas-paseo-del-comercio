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
    <div className={styles['policies-modal-overlay']}>
      <div className={styles['policies-modal-container']}>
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
            <h3>Políticas de Creación y Gestión de Organizaciones</h3>
            
            <p>
              Al crear una organización en "Paseo del Comercio", usted acepta y comprende los siguientes términos relacionados con la administración, gestión y responsabilidades asociadas a su organización.
            </p>

            <h4>1. Control y Propiedad de la Organización</h4>
            <p>
              Como creador de la organización, usted tiene el control total y exclusivo sobre la misma. Nos comprometemos a garantizar que:
            </p>
            <ul>
              <li><strong>Control exclusivo:</strong> Solo usted, como creador, tendrá permisos de administrador y control total sobre la organización.</li>
              <li><strong>Gestión de miembros:</strong> Usted decide qué tiendas o usuarios invitar, agregar o remover de su organización.</li>
              <li><strong>Configuración:</strong> Tiene autoridad completa para modificar la información, descripción, logo y demás configuraciones de su organización.</li>
              <li><strong>Privacidad:</strong> Nadie más podrá tomar control o modificar su organización sin su autorización expresa.</li>
            </ul>

            <h4>2. Seguridad de la Organización</h4>
            <p>
              Implementamos medidas de seguridad para proteger su organización:
            </p>
            <ul>
              <li>Protección de datos mediante cifrado y autenticación segura.</li>
              <li>Sistemas de respaldo para prevenir pérdida de información.</li>
              <li>Monitoreo de accesos no autorizados.</li>
              <li>Protocolos de seguridad para garantizar la integridad de su organización.</li>
            </ul>

            <h4>3. Responsabilidades del Usuario</h4>
            <p>
              Como administrador de su organización, usted es responsable de:
            </p>
            <ul>
              <li><strong>Gestión de invitaciones:</strong> Verificar y seleccionar cuidadosamente las tiendas que invita a unirse.</li>
              <li><strong>Contenido publicado:</strong> El contenido, productos y servicios que las tiendas miembro publiquen bajo su organización.</li>
              <li><strong>Cumplimiento de normativas:</strong> Asegurar que las tiendas asociadas cumplan con las leyes y regulaciones aplicables.</li>
              <li><strong>Uso apropiado:</strong> Utilizar la organización de manera ética y conforme a los términos de servicio de la plataforma.</li>
            </ul>

            <h4>4. Limitación de Responsabilidad de la Plataforma</h4>
            <p>
              Paseo del Comercio NO se hace responsable de:
            </p>
            <ul>
              <li><strong>Tiendas invitadas:</strong> La calidad, legalidad o contenido de las tiendas que usted invite a su organización.</li>
              <li><strong>Gestión interna:</strong> Las decisiones administrativas, operativas o comerciales que tome respecto a su organización.</li>
              <li><strong>Disputas entre miembros:</strong> Conflictos, desacuerdos o problemas entre los miembros de su organización.</li>
              <li><strong>Contenido de terceros:</strong> Productos, servicios, descripciones o imágenes publicadas por las tiendas miembro.</li>
              <li><strong>Transacciones comerciales:</strong> Acuerdos, ventas o negociaciones realizadas entre su organización y terceros.</li>
            </ul>

            <h4>5. Nuestro Compromiso</h4>
            <p>
              Nos comprometemos exclusivamente a:
            </p>
            <ul>
              <li>Proporcionar una plataforma segura y funcional para la gestión de su organización.</li>
              <li>Garantizar que usted mantenga el control total como creador y administrador.</li>
              <li>Proteger la seguridad e integridad de los datos de su organización.</li>
              <li>Asegurar que ningún tercero pueda acceder o modificar su organización sin su autorización.</li>
              <li>Brindar herramientas y funcionalidades para administrar eficientemente su organización.</li>
            </ul>

            <h4>6. Modificación y Eliminación</h4>
            <p>
              Usted puede modificar o eliminar su organización en cualquier momento. Al eliminar una organización, se removerán todos los datos asociados conforme a nuestra política de retención de datos.
            </p>

            <h4>7. Contacto</h4>
            <p>
              Si tiene preguntas sobre estas políticas o necesita asistencia con su organización, puede contactarnos en:
            </p>
            <ul>
              <li><strong>Email:</strong> soporte@paseodelcomercio.com</li>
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
              He leído atentamente la política de privacidad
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
              Acepto los términos y condiciones
            </span>
          </label>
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
