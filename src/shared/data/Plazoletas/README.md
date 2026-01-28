/**
 * =========================================
 * MÓDULO: PLAZOLETAS (CATEGORÍAS)
 * =========================================
 * 
 * Este directorio contiene todos los archivos relacionados con
 * la gestión centralizada de plazoletas/categorías del centro comercial.
 * 
 * ESTRUCTURA:
 * - categories.js: Diccionario maestro de categorías (CATEGORIES_DICT, CATEGORIES_ARRAY)
 * - categoryIcons.js: Mapeo de iconos visuales y funciones helper de transformación
 * 
 * RESPONSABILIDADES:
 * ✅ Vista de inicio (HomePage) - cards del carrusel principal
 * ✅ Header - desplegable de categorías
 * ✅ Vista de categoría (CategoryPage) - navegación entre plazas
 * 
 * CONEXIÓN CON BACKEND:
 * Cuando se conecte con Supabase (/api/get-plazoletas), solo se necesita
 * modificar categories.js para cargar los datos dinámicamente.
 * 
 * Las funciones helper (mapCategoriesToPlazas, mapCategoriesToDropdown)
 * seguirán funcionando sin cambios.
 * 
 * EJEMPLO DE USO:
 * ```javascript
 * // Importar categorías
 * import { CATEGORIES_ARRAY } from 'shared/data/Plazoletas/categories';
 * 
 * // Importar helpers de mapeo
 * import { mapCategoriesToPlazas, mapCategoriesToDropdown } from 'shared/data/Plazoletas/categoryIcons';
 * 
 * // O importar desde el índice general
 * import { CATEGORIES_ARRAY, mapCategoriesToPlazas } from 'shared/data';
 * ```
 * 
 * @module shared/data/Plazoletas
 * @description Centralización de datos de plazoletas/categorías
 * @author Comercio en Santander
 * @created 2026-01-15
 */

// Este archivo sirve como documentación de la carpeta
export default {};
