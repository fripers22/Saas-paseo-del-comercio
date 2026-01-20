/**
 * Category ViewModel Hook
 * 
 * Hook personalizado que maneja la lógica de negocio y datos para las páginas de categoría.
 * Proporciona tiendas y productos integrados con Supabase para datos dinámicos.
 * 
 * Funcionalidades principales:
 * - Determina automáticamente la categoría según el nombre
 * - Carga tiendas desde Supabase filtradas por categoría
 * - Carga productos desde Supabase de forma asíncrona
 * - Filtra productos por tienda seleccionada
 * - Proporciona productos destacados para el slider
 * - Formatea precios en pesos colombianos (COP)
 * 
 * @param {string} categoryName - Identificador de categoría
 * @param {string} categoryIcon - Icono emoji para mostrar en el header
 * @returns {Object} Datos de categoría y valores computados (stores, products, handlers)
 */

import { useState, useMemo, useEffect, useRef } from 'react';

// Importar funciones de servicio de productos desde CardsProductos
import {
  getProductsByCategory,
  getProductsByStore as getProductsByStoreService,
  PRODUCT_CATEGORIES,
} from '../../../shared/data/CardsProductos';

// Importar servicio de tiendas
import {
  getStoresByCategory,
} from '../../../shared/data/BannerTienda';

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
  
  // Estado de carga para llamadas asíncronas a Supabase
  const [isLoading, setIsLoading] = useState(true);
  
  // Estado para almacenar productos cargados desde Supabase
  const [allProducts, setAllProducts] = useState([]);
  
  // Estado para almacenar tiendas cargadas desde Supabase
  const [stores, setStores] = useState([]);
  
  // 🔒 Prevenir race conditions en cargas duplicadas
  const loadingRef = useRef(false);
  const loadedCategoryRef = useRef(null);

  // Determinar el tipo de categoría basándose en el nombre
  const categoryType = useMemo(() => getCategoryType(categoryName), [categoryName]);
  
  // Variable booleana para saber si es categoría de comida
  const isFood = categoryType === 'food';

  // Efecto para cargar tiendas y productos desde Supabase cuando cambia la categoría
  useEffect(() => {
    const loadData = async () => {
      // 🔒 Prevenir múltiples llamadas simultáneas para la misma categoría
      if (loadingRef.current && loadedCategoryRef.current === categoryType) {
        return;
      }
      
      loadingRef.current = true;
      loadedCategoryRef.current = categoryType;
      setIsLoading(true);
      
      try {
        // Cargar TODOS los productos de la plazoleta (límite alto para cubrir plazoletas grandes)
        // El cache de 15 minutos optimiza consultas repetidas
        const [tiendas, products] = await Promise.all([
          getStoresByCategory(categoryType),
          getProductsByCategory(categoryType, { limit: 500 }) // ✅ Límite alto para plazoletas con muchos productos
        ]);
        
        setStores(tiendas);
        setAllProducts(products);
      } catch (error) {
        console.error('Error al cargar datos de categoría:', error);
        setStores([]);
        setAllProducts([]);
      } finally {
        setIsLoading(false);
        loadingRef.current = false;
      }
    };

    loadData();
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
    // Sin acción por ahora
  };

  // Handler para cuando se hace clic en una tienda
  // Actualmente solo registra el clic en consola
  // TODO: Implementar navegación a página de tienda
  const handleStoreClick = (store) => {
    // Sin acción por ahora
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
