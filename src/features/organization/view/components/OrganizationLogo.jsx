/**
 * OrganizationLogo Component
 * 
 * Displays a circular logo/icon overlaid on the banner
 * Supports custom image or placeholder
 */

import styles from './OrganizationLogo.module.css';
import { selectBestImageUrl } from '@/components/OptimizedImage';

export default function OrganizationLogo({ organization }) {
  if (!organization) return null;

  const logoSource = organization.logoData || organization.logoImage || organization.logo;
  const logoUrl = logoSource ? selectBestImageUrl(logoSource, 'mdlarge') : null;
  const initial = (organization.name || 'O').trim().charAt(0).toUpperCase();
  const fallbackSvg = encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
      <circle cx="50" cy="50" r="50" fill="#4f46e5"/>
      <text x="50" y="60" font-size="40" font-weight="bold" fill="white" text-anchor="middle">${initial}</text>
    </svg>`
  );
  const fallbackSrc = `data:image/svg+xml,${fallbackSvg}`;

  return (
    <div className={styles.wrapper}>
      <div className={styles.logo}>
        <img 
          src={logoUrl || fallbackSrc}
          alt={`${organization.name} logo`}
          className={styles.logoImg}
          style={{
            imageRendering: '-webkit-optimize-contrast',
            imageRendering: 'high-quality'
          }}
          onError={(e) => {
            e.target.src = fallbackSrc;
          }}
        />
      </div>
    </div>
  );
}
