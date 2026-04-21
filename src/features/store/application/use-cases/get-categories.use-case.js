/**
 * Get Categories Use Case
 * Obtiene todas las categorías disponibles desde el API
 * 
 * Este use-case encapsula el acceso al API de categorías.
 * En el futuro, podría migrar a un repositorio que acceda a Supabase directamente.
 */

export async function getCategoriesUseCase() {
  try {
    const response = await fetch('/api/categorias');
    const result = await response.json();
    
    if (!response.ok || !result.success) {
      throw new Error(result.error || 'Error al cargar categorías');
    }

    return {
      success: true,
      data: result.data || [],
      message: 'Categorías cargadas exitosamente'
    };
  } catch (error) {
    console.error('❌ Error en getCategoriesUseCase:', error);
    return {
      success: false,
      data: [],
      error: error.message || 'Error al cargar categorías'
    };
  }
}

export default getCategoriesUseCase;
