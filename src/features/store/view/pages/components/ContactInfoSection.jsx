import { IconPhone } from "@tabler/icons-react";
import styles from "./ContactInfoSection.module.css"; // Importar el CSS correcto
export const ContactInfoSection = ({
  flat = false,
  unified = false,
  storeData,
  handleChange,
  fieldErrors = {},
}) => {
  const content = (
    <>
      <h2 className={styles["contact-section-title"]}>
        <span className={styles['title-content']}>
          <IconPhone size={24} />
          <span>Información de Contacto</span>
        </span>
      </h2>

      <div className={styles["contact-fields"]}>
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
            maxLength={100}
            className={styles["form-input"]}
            style={fieldErrors.contactEmail ? { borderColor: "#f44336" } : {}}
          />
          {fieldErrors.contactEmail && (
            <small
              style={{
                color: "#f44336",
                fontWeight: "bold",
                display: "block",
                marginTop: "5px",
              }}
            >
              {fieldErrors.contactEmail}
            </small>
          )}
          <small className={styles["form-help"]}>
            Los clientes usarán este email para contactarte
          </small>
        </div>

        <div className={styles["form-group"]}>
          <label htmlFor="contactPhone">Teléfono *</label>
          <input
            type="tel"
            id="contactPhone"
            name="contactPhone"
            value={storeData.contactPhone}
            onChange={handleChange}
            placeholder="+34 123 456 789"
            pattern="[+]?[0-9\s\-]+"
            required
            maxLength={20}
            className={styles["form-input"]}
            style={fieldErrors.contactPhone ? { borderColor: "#f44336" } : {}}
          />
          {fieldErrors.contactPhone && (
            <small
              style={{
                color: "#f44336",
                fontWeight: "bold",
                display: "block",
                marginTop: "5px",
              }}
            >
              {fieldErrors.contactPhone}
            </small>
          )}
          <small className={styles["form-help"]}>
            Para que los clientes puedan llamarte directamente
          </small>
        </div>
      </div>
    </>
  );

  if (unified) {
    return content;
  }

  return (
    <div className={`${styles["contact-info-container"]} ${flat ? styles["flat-section"] : ''}`}>
      <div className={`${styles.contactInfoSection} ${styles["form-section"]} ${flat ? styles["flat-inner"] : ''}`}>
      {content}
      </div>
    </div>
  );
};
