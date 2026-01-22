/**
 * OrganizationBanner Component
 *
 * Displays the organization banner with its name centered
 * Features a text box overlay for better readability
 *
 * Compatible with both API formats:
 * - `banner` (from API: /api/organizaciones/[id])
 * - `bannerImage` (from mock data)
 */

import styles from "./OrganizationBanner.module.css";

export default function OrganizationBanner({ organization, children }) {
  if (!organization) return null;

  // Support both API formats: 'banner' and 'bannerImage'
  const bannerUrl =
    organization.banner ||
    organization.bannerImage ||
    "/assets/backgrounds/default-banner.jpg";

  return (
    <div className={styles.container}>
      <div
        className={styles.banner}
        style={{
          backgroundImage: `url('${bannerUrl}')`,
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
