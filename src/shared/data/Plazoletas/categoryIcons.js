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
  console.log('\n🗺️ [MAP CATEGORIES] Mapeando categorías a plazas:', categories.length);
  
  return categories.map((category, idx) => {
    const mapped = {
      id: `plaza-${category.slug}`,
      name: category.name,
      path: `/plazoleta/${category.slug}`,
      image: category.iconoPlaza || categoryIcons[category.slug] || '🏬',
      backgroundImage: category.imagenFondo,
      onClick: () => navigate(`/plazoleta/${category.slug}`),
    };
    
    console.log(`  🏬 ${idx + 1}. ${category.name}:`, {
      slug: category.slug,
      iconoPlaza: category.iconoPlaza || 'FALLBACK',
      imagenFondo: category.imagenFondo || 'NO BACKGROUND',
      mappedImage: mapped.image,
      mappedBackground: mapped.backgroundImage
    });
    
    return mapped;
  });
};

/**
 * Función helper para mapear categorías al formato del dropdown del header
 * Compartida entre Header y otras vistas que usen el desplegable
 * 
 * @param {Array} categories - Array de categorías desde CATEGORIES_ARRAY
 * @returns {Array} Array de categorías formateadas para el dropdown
 */
export const mapCategoriesToDropdown = (categories) => {
  return categories.map((category) => ({
    id: category.slug, // Usar slug como identificador
    label: category.name,
    path: `/plazoleta/${category.slug}`,
    icon: category.iconoPlaza || categoryIcons[category.slug] || '🏬', // Prioridad: BD → fallback estático → emoji
    description: category.description,
    subcategories: [], // Preparado para futuras subcategorías
  }));
};

export default categoryIcons;
