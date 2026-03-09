/**
 * Helpers para transformación de datos
 */

/**
 * Transforma organizaciones en formato con handlers para navegación
 */
export const mapOrganizationData = (organizaciones, navigate) => {
  return organizaciones.map((org) => {
    return {
      // Datos para PlazaCard
      id: org.id,
      name: org.name || org.nombre || "Sin nombre",
      image: org.logoImage || org.logo || org.logo_url || "/assets/StoreLogos/default-logo.svg",
      backgroundImage: org.bannerImage || org.banner || org.banner_url || "/assets/backgrounds/default-banner.jpg",
      onClick: () => navigate(`/organizacion/${org.id}`),
      
      // Datos completos de la organización (para usar en otras vistas)
      ...org,
    };
  });
};
