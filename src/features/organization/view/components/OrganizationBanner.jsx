/**
 * OrganizationBanner Component
 *
 * Displays the organization banner with its name centered in a prominent box
 * similar to the category view. Features a text box overlay for better readability.
 *
 * Compatible with both API formats:
 * - `banner` (from API: /api/organizaciones/[id])
 * - `bannerImage` (from mock data)
 */

import styles from "./OrganizationBanner.module.css";
import { selectBestImageUrl } from '@/components/OptimizedImage';

export default function OrganizationBanner({ organization, children }) {
  if (!organization) return null;

  // Support both API formats: bannerData/banner and bannerImage
  const bannerSource =
    organization.bannerData ||
    organization.banner ||
    organization.bannerImage ||
    "/assets/backgrounds/default-banner.jpg";
  const bannerUrl = selectBestImageUrl(bannerSource, "xxlarge");

  // Extract organization name
  const organizationName =
    organization.name || organization.nombre || "Organización";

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

        {/* Organization name displayed in prominent box - similar to category view */}
        <div className={styles.organizationNameContainer}>
          <h1 className={styles.organizationName}>{organizationName}</h1>
        </div>
      </div>

      {/* Logo superpuesto - passed as children */}
      {children && <div className={styles.logoOverlay}>{children}</div>}
    </div>
  );
}
