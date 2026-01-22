'use client';

/**
 * OrganizationPage Component
 * 
 * Main page for displaying organization profile with:
 * - Banner and logo
 * - Description and social media
 * - Grid of associated stores (3x3 with pagination)
 */

import { useEffect } from 'react';
import styles from './OrganizationPage.module.css';
import { Header } from '../../../../shared/components/Header';
import { useFlexibleTheme } from '../../../../shared/context/useFlexibleTheme';
import { useOrganizationViewModel } from '../../viewmodel/useOrganizationViewModel';
import OrganizationBanner from '../components/OrganizationBanner';
import OrganizationLogo from '../components/OrganizationLogo';
import DescriptionSocialSection from '../components/DescriptionSocialSection';
import StoresGrid from '../components/StoresGrid';
import Pagination from '../components/Pagination';

export default function OrganizationPage({ organizationId = 'paseo-del-comercio' }) {
  const { isDark } = useFlexibleTheme();
  const {
    organization,
    stores,
    currentPage,
    totalPages,
    loading,
    error,
    goToPage,
    goToNextPage,
    goToPreviousPage
  } = useOrganizationViewModel(organizationId);

  const handleStoreClick = (store) => {
    // Aquí podrías navegar a la página de detalle de la tienda
    console.log('Clicked store:', store);
    // Ejemplo: router.push(`/tienda/${store.id}`);
  };

  const handlePageChange = (pageNumber) => {
    goToPage(pageNumber);
    // Scroll suave hacia la cuadrícula de tiendas
    const storesGrid = document.querySelector('[data-stores-grid]');
    if (storesGrid) {
      storesGrid.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (error) {
    return (
      <>
        <Header />
        <div className={styles.errorContainer}>
          <h1>Error al cargar la organización</h1>
          <p>{error}</p>
        </div>
      </>
    );
  }

  return (
    <>
      {/* Header Global */}
      <Header />

      <div className={styles.page}>
        {/* Banner con logo superpuesto */}
        <OrganizationBanner organization={organization}>
          <OrganizationLogo organization={organization} />
        </OrganizationBanner>

        {/* Descripción y redes sociales */}
        <DescriptionSocialSection organization={organization} />

        {/* Cuadrícula de tiendas */}
        <div data-stores-grid>
          <StoresGrid 
            stores={stores} 
            loading={loading}
            onStoreClick={handleStoreClick}
          />
        </div>

        {/* Paginación */}
        {!loading && stores.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPreviousPage={goToPreviousPage}
            onNextPage={goToNextPage}
            onGoToPage={handlePageChange}
          />
        )}
      </div>
    </>
  );
}
