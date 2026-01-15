import { IconPhone } from '@tabler/icons-react';
import styles from './ContactInfoSection.module.css'; // Importar el CSS correcto
export const ContactInfoSection = ({ storeData, handleChange }) => {
  return (
    <div className={styles["form-section"]}>
      <h2>
        <IconPhone size={24} style={{ marginRight: '10px' }} />
        Información de Contacto
      </h2>
      
      <div className={styles["form-group"]}>
        <label htmlFor="contactEmail">Email de Contacto *</label>
        <input
          type="email"
          id="contactEmail"
          name="contactEmail"
          value={storeData.contactEmail}
          onChange={handleChange}
          placeholder="contacto@mitienda.com"
          required
          className={styles["form-input"]}
        />
        <small className={styles["form-help"]}>Los clientes usarán este email para contactarte</small>
      </div>

      <div className={styles["form-group"]}>
        <label htmlFor="contactPhone">Teléfono (opcional)</label>
        <input
          type="tel"
          id="contactPhone"
          name="contactPhone"
          value={storeData.contactPhone}
          onChange={handleChange}
          placeholder="+34 123 456 789"
          pattern="[+]?[0-9\s\-]+"
          className={styles["form-input"]}
        />
        <small className={styles["form-help"]}>Para que los clientes puedan llamarte si lo prefieren</small>
      </div>
    </div>
  );
};