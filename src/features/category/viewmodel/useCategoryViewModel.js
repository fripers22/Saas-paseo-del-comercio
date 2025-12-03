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
import { techStores } from '../data/techStores';       // 10 tiendas de tecnología
import { techProducts } from '../data/techProducts';   // 27 productos tecnológicos
import { foodStores } from '../data/foodStores';       // 10 tiendas de comida
import { foodProducts } from '../data/foodProducts';   // 25 productos de comida

/**
 * Función helper que determina si una categoría es de comida basándose en palabras clave
 * Permite flexibilidad en los nombres de categoría (soporta español e inglés)
 * 
 * @param {string} categoryName - Nombre de la categoría a evaluar
 * @returns {boolean} true si la categoría es de comida, false si no
 */
const isFoodCategory = (categoryName) => {
  const foodKeywords = ['comida', 'food', 'restaurant', 'plazoleta', 'comidas'];
  return foodKeywords.some(keyword => 
    categoryName?.toLowerCase().includes(keyword)
  );
};

export function useCategoryViewModel(categoryName, categoryIcon) {
  // Estado para la tienda actualmente seleccionada (null = ninguna seleccionada)
  const [selectedStore, setSelectedStore] = useState(null);
  
  // Estado de carga (para futuras llamadas asíncronas si se necesitan)
  const [isLoading, setIsLoading] = useState(false);

  // Determinar si es categoría de comida o tecnología usando la función helper
  // useMemo evita recalcular en cada render si categoryName no cambia
  const isFood = useMemo(() => isFoodCategory(categoryName), [categoryName]);

  // Obtener las tiendas apropiadas según el tipo de categoría
  // useMemo cachea el resultado para evitar recálculos innecesarios
  const stores = useMemo(() => {
    return isFood ? foodStores : techStores;
  }, [isFood]);

  // Obtener todos los productos de la categoría actual
  // Estos se usan como fuente base para filtrar y mostrar
  const allProducts = useMemo(() => {
    return isFood ? foodProducts : techProducts;
  }, [isFood]);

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
