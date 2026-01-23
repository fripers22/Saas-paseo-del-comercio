/**
 * ÍNDICE CENTRALIZADO DE DATOS
 * 
 * Punto único de acceso para importar datos en toda la aplicación.
 * Cuando se conecte a Supabase, solo se necesitará modificar
 * las implementaciones en este archivo.
 */

// =========================================
// PLAZOLETAS (CATEGORÍAS)
// =========================================
// Exportar todo desde Plazoletas/categories (Diccionario y Helpers)
export {
  CATEGORIES_DICT,
  CATEGORIES_ARRAY,
  getCategoryById,
  getAllCategories,
  searchCategories,
  getCategoryIds,
  categoryExists
} from './Plazoletas/categories';

// Re-exportar el diccionario completo como default
export { default as CATEGORIES } from './Plazoletas/categories';

// Exportar helpers de iconos y mapeo
export {
  categoryIcons,
  mapCategoriesToPlazas,
  mapCategoriesToDropdown
} from './Plazoletas/categoryIcons';

// =========================================
// AUTENTICACIÓN Y LOGIN
// =========================================
// Exportar funciones y hook de autenticación con Clerk
export {
  transformClerkUserData,
  syncUserWithDatabase,
  getAuthenticatedUserData,
  hasRole,
  getAuthProvider,
  getExternalAccountInfo
} from './Login';

export { useAuthUser } from './Login/useAuthUser';
export { UserSyncProvider } from './Login/UserSyncProvider';

// =========================================
// CREAR ORGANIZACIÓN
// =========================================
// Exportar datos centralizados del formulario de organización
export {
  // Datos iniciales
  initialOrganizationData,
  exampleOrganizationData,
  
  // Configuración
  organizationTypes,
  organizationConfig,
  
  // Textos
  placeholders as organizationPlaceholders,
  helpTexts as organizationHelpTexts,
  validationMessages as organizationValidationMessages,
  labels as organizationLabels,
  icons as organizationIcons,
  
  // Validaciones
  validateNombre,
  validateTipo,
  validateDescripcion,
  validateEmail,
  validateLogoFile,
  validateOrganizationForm,
  
  // Mapeo
  mapFormDataToDatabase as mapOrganizationToDatabase,
  mapDatabaseToFormData as mapDatabaseToOrganization,
  
  // Utilidades
  getCharCount as getOrganizationCharCount,
  hasUnsavedChanges as hasOrganizationUnsavedChanges,
  resetForm as resetOrganizationForm
} from './CrearOrganizacion/organizationFormData';

// TODO: Exportar datos de productos y tiendas cuando estén listos
// export * from './products';
// export * from './stores';
// export * from './users';

export default {
  // Placeholder para datos adicionales
};
