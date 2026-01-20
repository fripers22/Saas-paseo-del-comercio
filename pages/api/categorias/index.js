/**
 * =========================================
 * API ROUTE: /api/categorias
 * =========================================
 * 
 * Endpoint para obtener categorías desde Supabase
 * 
 * @method GET
 */

import { getAllCategorias } from '../../../backend/supabase/models/categoria/Categoria.model';

export default async function handler(req, res) {
  console.log('🔍 [API /api/categorias] Método:', req.method);
  
  // Solo permitir GET
  if (req.method !== 'GET') {
    return res.status(405).json({ 
      success: false,
      error: 'Método no permitido. Use GET' 
    });
  }

  try {
    console.log('🔄 [API /api/categorias] Consultando categorías activas...');
    
    // Obtener solo categorías activas
    const categorias = await getAllCategorias({ activa: true });
    
    console.log('✅ [API /api/categorias] Categorías encontradas:', categorias.length);
    console.log('📦 [API /api/categorias] Datos:', categorias);
    
    return res.status(200).json({
      success: true,
      data: categorias,
      count: categorias.length
    });

  } catch (error) {
    console.error('❌ [API /api/categorias] Error:', error);
    
    return res.status(500).json({
      success: false,
      error: 'Error al obtener categorías',
      message: error.message,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}
