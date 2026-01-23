"use client";

/**
 * OrganizationPage Component
 *
 * Main page for displaying organization profile with:
 * - Banner and logo
 * - Description and social media
 * - Grid of associated stores (3x3 with pagination)
 */

import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import styles from "./OrganizationPage.module.css";
import { Header } from "../../../../shared/components/Header";
import { useOrganizationViewModel } from "../../viewmodel/useOrganizationViewModel";
import OrganizationBanner from "../components/OrganizationBanner";
import OrganizationLogo from "../components/OrganizationLogo";
import DescriptionSocialSection from "../components/DescriptionSocialSection";
import StoresGrid from "../components/StoresGrid";
import Pagination from "../components/Pagination";

export default function OrganizationPage({ organizationId }) {
  const router = useRouter();

  const {
    organization,
    stores,
    currentPage,
    totalPages,
    loading,
    error,
    notFound,
    goToPage,
    goToNextPage,
    goToPreviousPage,
  } = useOrganizationViewModel(organizationId);

  // Redirect to 404 page if organization is not found
  useEffect(() => {
    if (notFound) {
      console.log(
        `Organization ${organizationId} not found, redirecting to 404 page`,
      );
      router.replace("/404");
    }
  }, [notFound, organizationId, router]);

  // Early returns in order of priority to prevent flash
  // 1. If organization not found, show nothing (redirect will happen in useEffect)
  if (notFound) {
    return null;
  }

  // 2. If no organizationId, show nothing
  if (!organizationId) {
    return null;
  }

  // 3. Show loading state
  if (loading) {
    return (
      <>
        <Header />
        <div className={styles.page}>
          <div
            style={{
              minHeight: "50vh",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#d4af37",
              fontSize: "1.5rem",
              fontFamily: "system-ui",
              fontWeight: "600",
            }}
          >
            🏪 Cargando organización...
          </div>
        </div>
      </>
    );
  }

  // 4. Handle errors (if we have error here, it's not a 404 since notFound would be true)
  if (error) {
    return (
      <>
        <Header />
        <div className={styles.errorContainer}>
          <h1 className={styles.errorTitle}>Error al cargar la organización</h1>
          <p className={styles.errorMessage}>{error.message || error}</p>
          <div style={{ marginTop: "20px" }}>
            <button
              onClick={() => router.push("/")}
              style={{
                padding: "10px 20px",
                backgroundColor: "#4a90e2",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
                fontSize: "1rem",
              }}
            >
              Volver al inicio
            </button>
          </div>
        </div>
      </>
    );
  }

  // 5. If no organization data after loading, show nothing
  if (!organization) {
    return null;
  }

  const handleStoreClick = (store) => {
    // Aquí podrías navegar a la página de detalle de la tienda
    console.log("Clicked store:", store);
    // Ejemplo: router.push(`/tienda/${store.id}`);
  };

  const handlePageChange = (pageNumber) => {
    goToPage(pageNumber);
    // Scroll suave hacia la cuadrícula de tiendas
    const storesGrid = document.querySelector("[data-stores-grid]");
    if (storesGrid) {
      storesGrid.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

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
