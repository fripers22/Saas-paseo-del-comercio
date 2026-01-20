/**
 * OrganizationBanner Component
 * 
 * Displays the organization banner with its name centered
 * Features a text box overlay for better readability
 */

import styles from './OrganizationBanner.module.css';

export default function OrganizationBanner({ organization, children }) {
  if (!organization) return null;

  return (
    <div className={styles.container}>
      <div 
        className={styles.banner}
        style={{
          backgroundImage: `url('${organization.bannerImage}')`,
        }}
      >
        {/* Semi-transparent overlay for readability */}
        <div className={styles.overlay} />
      </div>
      
      {/* Logo superpuesto - passed as children */}
      {children && <div className={styles.logoOverlay}>{children}</div>}
    </div>
  );
}
