/**
 * OrganizationLogo Component
 * 
 * Displays a circular logo/icon overlaid on the banner
 * Supports custom image or placeholder
 */

import styles from './OrganizationLogo.module.css';

export default function OrganizationLogo({ organization }) {
  if (!organization) return null;

  return (
    <div className={styles.wrapper}>
      <div className={styles.logo}>
        <img 
          src={organization.logoImage} 
          alt={`${organization.name} logo`}
          className={styles.logoImg}
          onError={(e) => {
            // Fallback to placeholder if image fails
            e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"%3E%3Ccircle cx="50" cy="50" r="50" fill="%234f46e5"/%3E%3Ctext x="50" y="60" font-size="40" font-weight="bold" fill="white" text-anchor="middle"%3E{organization.name.charAt(0)}%3C/text%3E%3C/svg%3E';
          }}
        />
      </div>
    </div>
  );
}
