"use client";

/**
 * StoreCard Component
 *
 * Individual store card with facade image, name banner, and brand icon
 * Now includes automatic navigation to store page on click
 */

import styles from "./StoreCard.module.css";
import { getBrandIcon } from "../../viewmodel/organization-data.contract";
import { useNavigate } from "@/lib/navigation";
import { selectBestImageUrl } from '@/components/OptimizedImage';

export default function StoreCard({ store, onClick }) {
  const navigate = useNavigate();

  // Obtener la ruta del icono desde la data centralizada
  const iconPath = getBrandIcon(store);
  const storeLogoSource = store.logo || store.brandIcon || iconPath;
  const storeLogoUrl = storeLogoSource
    ? selectBestImageUrl(storeLogoSource, 'mdlarge')
    : null;

  const handleCardClick = (e) => {
    e.preventDefault();

    // Validate store ID before navigation
    if (!store?.id) {
      console.warn("StoreCard: No store ID available for navigation");
      return;
    }

    // Navigate to store page
    navigate(`/store/${store.id}`);

    // Call original onClick callback if provided (for backward compatibility)
    if (onClick) {
      onClick(store);
    }
  };

  return (
    <div className={styles.card} onClick={handleCardClick}>
      {/* Facade Image with Store Background */}
      <div className={styles.imageContainer}>
        <div className={styles.storeBackground}>
          {/* Background image is set via CSS background-image property */}
        </div>

        {/* Brand Icon - Always visible in center */}
        {(store.showBrandIcon && storeLogoUrl) && (
          <div className={styles.brandIconCenter}>
            <img
              src={storeLogoUrl}
              alt={`${store.name} icon`}
              style={{ 
                width: "100%", 
                height: "100%", 
                objectFit: "contain",
                imageRendering: '-webkit-optimize-contrast'
              }}
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
          </div>
        )}

        {/* Store name banner - AT BOTTOM on wooden floor */}
        <div className={styles.storeFooter}>
          <span className={styles.nameText}>{store.name}</span>
        </div>
      </div>
    </div>
  );
}
