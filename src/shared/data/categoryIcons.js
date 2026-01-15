/**
 * MAPEO DE ICONOS DE CATEGORÍAS
 * 
 * Iconos específicos del diseño visual (archivos de assets)
 * Compartido entre HomePage y CategoryPage
 * 
 * Nota: Estos iconos son parte del diseño visual y se mantienen
 * separados de los datos de categorías (categories.js)
 */

export const categoryIcons = {
  'technology': '/assets/IconsButtonsHome/computadora.avif',
  'food': '/assets/IconsButtonsHome/pizza.svg',
  'fashion': '/assets/IconsButtonsHome/ropa.avif',
  'automotive': '/assets/IconsButtonsHome/concesionario.avif',
  'home': '/assets/IconsButtonsHome/muebles.avif',
  'services': '/assets/IconsButtonsHome/llave.avif',
  'professional': '/assets/IconsButtonsHome/esmalte.avif',
  'health': '/assets/IconsButtonsHome/medicina.avif',
  'toys': '/assets/IconsButtonsHome/juguetes.avif',
  'sports': '/assets/IconsButtonsHome/deportes.avif',
  'beauty': '/assets/IconsButtonsHome/esmalte.avif',
};

/**
 * Función helper para mapear categorías a plazas con handlers
 * Compartida entre HomePage y CategoryPage
 * 
 * @param {Array} categories - Array de categorías desde CATEGORIES_ARRAY
 * @param {Function} navigate - Función de navegación
 * @returns {Array} Array de plazas con handlers listos para usar
 */
export const mapCategoriesToPlazas = (categories, navigate) => {
  return categories.map((category) => ({
    id: `plaza-${category.id}`,
    name: category.name,
    path: `/category/${category.slug}`,
    image: categoryIcons[category.id] || category.icon, // Usar icono de assets o emoji como fallback
    backgroundImage: category.backgroundImage,
    onClick: () => navigate(`/category/${category.slug}`),
  }));
};

export default categoryIcons;
