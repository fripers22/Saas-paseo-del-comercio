/**
 * Store Stand Component
 * 
 * Renders customizable store facade with color palette and display icons.
 * Provides 10 color palette options (turquoise, red, blue, gold, purple, orange, green, pink, navy, brown).
 * Allows up to 3 category icons to be displayed in showcase boxes.
 * Icons are organized by category (technology: smartphone, laptop, headphones, camera, gaming, watch, tv, printer;
 * food: burger, pizza, coffee, icecream, soda, cake, fire, star, heart).
 * 
 * @param {Object} props - Component props
 * @param {Object} props.store - Store data object
 * @param {string} props.store.name - Store name
 * @param {string} props.store.logo - Logo URL
 * @param {number} props.store.rating - Store rating (0-5)
 * @param {number} props.store.reviewCount - Number of reviews
 * @param {string} props.store.description - Store description
 * @param {Array<string>} props.store.displayIcons - Array of icon IDs to display (max 3)
 * @param {string} props.colorPalette - Color palette ID (default: 'turquoise')
 * @component
 */

import { toProxyUrl } from '@/shared/utils/imageProxy';

import React from 'react';
// CSS importado en _app.jsx

/**
 * Paletas de colores disponibles para personalización del stand.
 * Los dueños de tienda pueden seleccionar entre estas opciones al crear su tienda.
 * 
 * Cada paleta contiene:
 * - primary: Color principal del stand (fondo)
 * - secondary: Color secundario (texto y detalles)
 * - name: Nombre descriptivo de la paleta
 * 
 * Uso en el componente:
 * const palette = STAND_COLOR_PALETTES[colorPalette] || STAND_COLOR_PALETTES.turquoise;
 */
export const STAND_COLOR_PALETTES = {
  turquoise: { primary: '#7ECFC0', secondary: '#FFFFFF', name: 'Turquesa' },  // Verde agua con texto blanco
  red: { primary: '#E63946', secondary: '#FFFFFF', name: 'Rojo' },           // Rojo vibrante con texto blanco
  blue: { primary: '#457B9D', secondary: '#FFFFFF', name: 'Azul' },          // Azul corporativo con texto blanco
  gold: { primary: '#C9A227', secondary: '#1a1a1a', name: 'Dorado' },        // Dorado premium con texto oscuro
  purple: { primary: '#7B2D8E', secondary: '#FFFFFF', name: 'Morado' },      // Morado elegante con texto blanco
  orange: { primary: '#F4A261', secondary: '#FFFFFF', name: 'Naranja' },     // Naranja cálido con texto blanco
  green: { primary: '#2D6A4F', secondary: '#FFFFFF', name: 'Verde' },        // Verde natural con texto blanco
  pink: { primary: '#E91E8C', secondary: '#FFFFFF', name: 'Rosa' },          // Rosa vibrante con texto blanco
  navy: { primary: '#1D3557', secondary: '#FFFFFF', name: 'Azul Marino' },   // Azul marino profesional con texto blanco
  brown: { primary: '#8B4513', secondary: '#F5DEB3', name: 'Marrón' },       // Marrón rústico con texto beige
};

/**
 * Iconos de sub-categorías disponibles para decorar la vitrina del stand.
 * El dueño de la tienda puede escoger hasta 3 iconos para mostrar en los recuadros.
 * 
 * Cada icono contiene:
 * - icon: Emoji que se muestra visualmente
 * - name: Nombre descriptivo del icono
 * - category: Categoría a la que pertenece ('technology' o 'food')
 * 
 * Uso en el store data:
 * displayIcons: ['smartphone', 'laptop', 'watch'] // Array de IDs de iconos
 */
export const DISPLAY_ICONS = {
  // Iconos de Tecnología - Para tiendas del piso de tecnología
  smartphone: { icon: '📱', name: 'Smartphone', category: 'technology' },
  laptop: { icon: '💻', name: 'Laptop', category: 'technology' },
  headphones: { icon: '🎧', name: 'Audífonos', category: 'technology' },
  camera: { icon: '📷', name: 'Cámara', category: 'technology' },
  gaming: { icon: '🎮', name: 'Gaming', category: 'technology' },
  watch: { icon: '⌚', name: 'Smartwatch', category: 'technology' },
  tv: { icon: '📺', name: 'Televisor', category: 'technology' },
  printer: { icon: '🖨️', name: 'Impresora', category: 'technology' },
  
  // Iconos de Comida y Bebidas - Para tiendas de la plazoleta
  burger: { icon: '🍔', name: 'Hamburguesas', category: 'food' },
  pizza: { icon: '🍕', name: 'Pizza', category: 'food' },
  coffee: { icon: '☕', name: 'Café', category: 'food' },
  icecream: { icon: '🍦', name: 'Helados', category: 'food' },
  cake: { icon: '🎂', name: 'Pasteles', category: 'food' },
  soda: { icon: '🥤', name: 'Bebidas', category: 'food' },
  salad: { icon: '🥗', name: 'Ensaladas', category: 'food' },
  sushi: { icon: '🍣', name: 'Sushi', category: 'food' },
  
  // Ropa y Moda
  shirt: { icon: '👕', name: 'Camisas', category: 'fashion' },
  dress: { icon: '👗', name: 'Vestidos', category: 'fashion' },
  shoes: { icon: '👟', name: 'Zapatos', category: 'fashion' },
  bag: { icon: '👜', name: 'Bolsos', category: 'fashion' },
  glasses: { icon: '👓', name: 'Lentes', category: 'fashion' },
  hat: { icon: '🎩', name: 'Sombreros', category: 'fashion' },
  
  // Hogar y Decoración
  sofa: { icon: '🛋️', name: 'Muebles', category: 'home' },
  lamp: { icon: '💡', name: 'Iluminación', category: 'home' },
  plant: { icon: '🪴', name: 'Plantas', category: 'home' },
  bed: { icon: '🛏️', name: 'Dormitorio', category: 'home' },
  
  // Belleza y Cuidado
  lipstick: { icon: '💄', name: 'Maquillaje', category: 'beauty' },
  perfume: { icon: '🧴', name: 'Perfumes', category: 'beauty' },
  nail: { icon: '💅', name: 'Uñas', category: 'beauty' },
  
  // Deportes
  soccer: { icon: '⚽', name: 'Fútbol', category: 'sports' },
  basketball: { icon: '🏀', name: 'Básquet', category: 'sports' },
  tennis: { icon: '🎾', name: 'Tenis', category: 'sports' },
  gym: { icon: '🏋️', name: 'Gimnasio', category: 'sports' },
  bike: { icon: '🚴', name: 'Ciclismo', category: 'sports' },
  
  // Servicios
  tools: { icon: '🔧', name: 'Reparación', category: 'services' },
  scissors: { icon: '✂️', name: 'Peluquería', category: 'services' },
  car: { icon: '🚗', name: 'Automotriz', category: 'services' },
  
  // Genéricos
  star: { icon: '⭐', name: 'Destacado', category: 'general' },
  gift: { icon: '🎁', name: 'Regalos', category: 'general' },
  tag: { icon: '🏷️', name: 'Ofertas', category: 'general' },
  new: { icon: '✨', name: 'Nuevo', category: 'general' },
  fire: { icon: '🔥', name: 'Popular', category: 'general' },
  heart: { icon: '❤️', name: 'Favoritos', category: 'general' },
};

/**
 * Obtener iconos por categoría
 */
export const getIconsByCategory = (category) => {
  return Object.entries(DISPLAY_ICONS)
    .filter(([_, icon]) => icon.category === category)
    .reduce((acc, [key, value]) => ({ ...acc, [key]: value }), {});
};

/**
 * StoreStand - Componente visual del puesto/stand de la tienda
 * Diseño inspirado en puestos de mercado con techo a rayas y estructura de madera
 * 
 * @param {Object} store - Datos de la tienda (incluye displayIcons: array de hasta 3 keys)
 * @param {string} colorPalette - Nombre de la paleta de colores (ej: 'turquoise', 'red', etc.)
 */
const StoreStand = ({ store, colorPalette = 'turquoise' }) => {
  // Obtener colores de la paleta seleccionada o usar turquesa por defecto
  const colors = STAND_COLOR_PALETTES[store?.colorPalette || colorPalette] || STAND_COLOR_PALETTES.turquoise;
  
  // Obtener iconos de display configurados por la tienda (máximo 3)
  const displayIcons = store?.displayIcons || [];
  
  // Variables CSS dinámicas para personalización de colores
  const standStyle = {
    '--stand-primary-color': colors.primary,
    '--stand-secondary-color': colors.secondary,
  };

  // Renderizar el contenido de cada recuadro de la vitrina
  // Los recuadros muestran los iconos/emojis de sub-categoría configurados por el dueño
  const renderDisplaySlot = (index) => {
    const iconKey = displayIcons[index];
    const iconData = iconKey ? DISPLAY_ICONS[iconKey] : null;
    
    // Si hay icono configurado, mostrar el emoji/icono de la sub-categoría
    if (iconData) {
      return (
        <div key={`icon-${index}`} className="display-product display-product--icon">
          <span className="display-icon" title={iconData.name}>
            {iconData.icon}
          </span>
        </div>
      );
    }
    
    // Si no hay icono configurado, mostrar placeholder vacío
    return (
      <div key={`empty-${index}`} className="display-product display-product--empty">
        <div className="product-placeholder"></div>
      </div>
    );
  };

  return (
    <div className="store-stand" style={standStyle}>
      {/* Letrero superior con logo/marca */}
      <div className="stand-sign">
        <div className="sign-frame">
          {store?.image || store?.logo ? (
            <img 
              src={selectBestImageUrl(store.image || store.logo, 'thumb')} 
              alt={store.name} 
              className="sign-logo"
            />
          ) : (
            <span className="sign-text">{store?.name || 'SU MARCA AQUÍ'}</span>
          )}
        </div>
        <div className="sign-hooks">
          <div className="hook"></div>
          <div className="hook"></div>
        </div>
      </div>

      {/* Techo a rayas (toldo) */}
      <div className="stand-awning">
        <div className="awning-stripes">
          {[...Array(12)].map((_, i) => (
            <div key={i} className="stripe"></div>
          ))}
        </div>
        <div className="awning-edge"></div>
      </div>

      {/* Estructura principal del puesto */}
      <div className="stand-structure">
        {/* Postes laterales */}
        <div className="stand-post stand-post--left"></div>
        <div className="stand-post stand-post--right"></div>

        {/* Techo interior a rayas */}
        <div className="stand-inner-roof">
          <div className="inner-roof-stripes">
            {[...Array(16)].map((_, i) => (
              <div key={i} className="inner-stripe"></div>
            ))}
          </div>
        </div>

        {/* Vitrina con productos destacados o iconos de sub-categoría */}
        <div className="stand-display">
          <div className="display-frame">
            <div className="display-products">
              {[0, 1, 2].map(renderDisplaySlot)}
            </div>
          </div>
        </div>

        {/* Base/mostrador de madera */}
        <div className="stand-counter">
          <div className="counter-top"></div>
          <div className="counter-body">
            <div className="counter-slat"></div>
            <div className="counter-slat"></div>
            <div className="counter-slat"></div>
          </div>
          <div className="counter-base">
            <div className="base-slat"></div>
            <div className="base-slat"></div>
            <div className="base-slat"></div>
          </div>
        </div>
      </div>

      {/* Información de la tienda */}
      <div className="stand-info">
        <h1 className="stand-store-name">{store?.name}</h1>
        <p className="stand-store-description">{store?.description}</p>
        <div className="stand-store-rating">
          <span className="rating-stars">
            {'★'.repeat(Math.floor(store?.rating || 0))}
            {'☆'.repeat(5 - Math.floor(store?.rating || 0))}
          </span>
          <span className="rating-value">{store?.rating}</span>
          <span className="rating-count">({store?.reviewCount} reseñas)</span>
        </div>
      </div>
    </div>
  );
};

export default StoreStand;
