/**
 * Category ViewModel Hook
 * 
 * Hook personalizado que maneja la lógica de negocio y datos para las páginas de categoría.
 * Proporciona tiendas, productos y funcionalidad de filtrado para categorías de tecnología y comida.
 * 
 * Funcionalidades principales:
 * - Determina automáticamente si es categoría de comida o tecnología
 * - Carga los datos apropiados desde los módulos de datos
 * - Filtra productos por tienda seleccionada
 * - Proporciona productos destacados para el slider
 * - Formatea precios en pesos colombianos (COP)
 * 
 * @param {string} categoryName - Identificador de categoría ('tecnologia' o 'comida')
 * @param {string} categoryIcon - Icono emoji para mostrar en el header
 * @returns {Object} Datos de categoría y valores computados (stores, products, handlers)
 */

import { useState, useMemo } from 'react';

// Importar datos de tiendas y productos desde módulos separados
import { techStores } from '../data/techStores';       // Tiendas de tecnología
import { techProducts } from '../data/techProducts';   // Productos tecnológicos
import { foodStores } from '../data/foodStores';       // Tiendas de comida
import { foodProducts } from '../data/foodProducts';   // Productos de comida
import { fashionStores } from '../data/fashionStores'; // Tiendas de moda
import { fashionProducts } from '../data/fashionProducts'; // Productos de moda
import { homeStores } from '../data/homeStores';       // Tiendas de hogar
import { homeProducts } from '../data/homeProducts';   // Productos de hogar
import { healthStores } from '../data/healthStores';   // Tiendas de salud
import { healthProducts } from '../data/healthProducts'; // Productos de salud
import { servicesStores } from '../data/servicesStores'; // Tiendas de servicios
import { servicesProducts } from '../data/servicesProducts'; // Productos de servicios
import { automotiveStores } from '../data/automotiveStores'; // Tiendas de automóviles
import { automotiveProducts } from '../data/automotiveProducts'; // Productos de automóviles
import { toysStores } from '../data/toysStores';       // Tiendas de juguetes
import { toysProducts } from '../data/toysProducts';   // Productos de juguetes
import { professionalStores } from '../data/professionalStores'; // Tiendas de profesionales
import { professionalProducts } from '../data/professionalProducts'; // Productos de profesionales
import { sportsStores } from '../data/sportsStores'; // Tiendas de deportes
import { sportsProducts } from '../data/sportsProducts'; // Productos de deportes
import { beautyStores } from '../data/beautyStores'; // Tiendas de belleza
import { beautyProducts } from '../data/beautyProducts'; // Productos de belleza

/**
 * Función helper que determina el tipo de categoría basándose en palabras clave
 * 
 * @param {string} categoryName - Nombre de la categoría a evaluar
 * @returns {string} tipo de categoría ('food', 'technology', 'fashion', 'home', 'health', 'services')
 */
const getCategoryType = (categoryName) => {
  const name = categoryName?.toLowerCase() || '';
  
  // Primero verificar si es un ID directo de categoría
  const directIds = ['food', 'technology', 'fashion', 'home', 'health', 'services', 'automotive', 'toys', 'professional', 'sports', 'beauty'];
  if (directIds.includes(name)) {
    return name;
  }
  
  if (name.includes('comida') || name.includes('restaurant')) {
    return 'food';
  }
  if (name.includes('tecnolog') || name.includes('tech')) {
    return 'technology';
  }
  if (name.includes('moda') || name.includes('ropa')) {
    return 'fashion';
  }
  if (name.includes('hogar') || name.includes('mueble')) {
    return 'home';
  }
  if (name.includes('salud') || name.includes('farmacia')) {
    return 'health';
  }
  if (name.includes('servicio')) {
    return 'services';
  }
  if (name.includes('auto') || name.includes('carro')) {
    return 'automotive';
  }
  if (name.includes('juguete')) {
    return 'toys';
  }
  if (name.includes('profesional')) {
    return 'professional';
  }
  if (name.includes('deporte') || name.includes('sport')) {
    return 'sports';
  }
  if (name.includes('belleza') || name.includes('beauty') || name.includes('cosmético')) {
    return 'beauty';
  }
  
  // Por defecto, retornar technology
  return 'technology';
};

export function useCategoryViewModel(categoryName, categoryIcon) {
  // Estado para la tienda actualmente seleccionada (null = ninguna seleccionada)
  const [selectedStore, setSelectedStore] = useState(null);
  
  // Estado de carga (para futuras llamadas asíncronas si se necesitan)
  const [isLoading, setIsLoading] = useState(false);

  // Determinar el tipo de categoría basándose en el nombre
  const categoryType = useMemo(() => getCategoryType(categoryName), [categoryName]);
  
  // Variable booleana para saber si es categoría de comida
  const isFood = categoryType === 'food';

  const stores = useMemo(() => {
    switch (categoryType) {
      case 'food':
        return foodStores;
      case 'technology':
        return techStores;
      case 'fashion':
        return fashionStores;
      case 'home':
        return homeStores;
      case 'health':
        return healthStores;
      case 'services':
        return servicesStores;
      case 'automotive':
        return automotiveStores;
      case 'toys':
        return toysStores;
      case 'professional':
        return professionalStores;
      case 'sports':
        return sportsStores;
      case 'beauty':
        return beautyStores;
      default:
        return techStores;
    }
  }, [categoryType]);

  // Obtener todos los productos de la categoría actual
  // Estos se usan como fuente base para filtrar y mostrar
  const allProducts = useMemo(() => {
    switch (categoryType) {
      case 'food':
        return foodProducts;
      case 'technology':
        return techProducts;
      case 'fashion':
        return fashionProducts;
      case 'home':
        return homeProducts;
      case 'health':
        return healthProducts;
      case 'services':
        return servicesProducts;
      case 'automotive':
        return automotiveProducts;
      case 'toys':
        return toysProducts;
      case 'professional':
        return professionalProducts;
      case 'sports':
        return sportsProducts;
      case 'beauty':
        return beautyProducts;
      default:
        return techProducts;
    }
  }, [categoryType]);

  // Obtener productos para mostrar, filtrados por tienda si hay una seleccionada
  // Si selectedStore es null, muestra todos los productos de la categoría
  // Si hay tienda seleccionada, solo muestra productos de esa tienda
  const products = useMemo(() => {
    if (selectedStore) {
      return allProducts.filter(p => p.storeId === selectedStore.id);
    }
    return allProducts;
  }, [selectedStore, allProducts]);

  // Productos destacados para mostrar en slider/carrusel
  // Toma los primeros 8 productos de la categoría
  const featuredProducts = useMemo(() => {
    return allProducts.slice(0, 8);
  }, [allProducts]);

  // Handler para seleccionar/deseleccionar una tienda
  // Si la tienda ya está seleccionada, la deselecciona (toggle)
  // Si es una tienda diferente, la selecciona
  const handleStoreSelect = (store) => {
    setSelectedStore(prev => prev?.id === store.id ? null : store);
  };

  // Handler para cuando se hace clic en un producto
  // Actualmente solo registra el clic en consola
  // TODO: Implementar apertura de modal de producto
  const handleProductClick = (product) => {
    console.log('Producto seleccionado:', product);
  };

  // Handler para cuando se hace clic en una tienda
  // Actualmente solo registra el clic en consola
  // TODO: Implementar navegación a página de tienda
  const handleStoreClick = (store) => {
    console.log('Tienda seleccionada:', store);
  };

  // Handler para el botón de retroceso
  // Si hay una tienda seleccionada, la deselecciona
  // Si no hay tienda seleccionada, no hace nada (el componente debe manejar navegación)
  const handleBack = () => {
    if (selectedStore) {
      setSelectedStore(null);
    }
  };

  // Función para formatear precios en pesos colombianos (COP)
  // Formato: $1.000.000 (sin centavos, con separadores de miles)
  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0, // Sin decimales
      maximumFractionDigits: 0, // Sin decimales
    }).format(price);
  };

  // Retornar todos los datos y funciones que el componente necesita
  return {
    categoryName,         // Nombre de la categoría pasado como prop
    categoryIcon,         // Icono emoji de la categoría
    stores,              // Array de tiendas de la categoría actual
    products,            // Array de productos (todos o filtrados por tienda)
    featuredProducts,    // Primeros 8 productos para slider
    selectedStore,       // Tienda actualmente seleccionada (null si ninguna)
    isLoading,          // Estado de carga (para futuras implementaciones)
    isFood,             // Boolean: true si es categoría de comida, false si tecnología
    handleStoreSelect,  // Función para seleccionar/deseleccionar tienda
    handleProductClick, // Función para manejar clic en producto
    handleStoreClick,   // Función para manejar clic en tienda
    handleBack,         // Función para retroceder/deseleccionar
    formatPrice,        // Función para formatear precios en COP
  };
}
