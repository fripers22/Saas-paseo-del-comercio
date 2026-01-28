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
  if (req.method !== 'GET') {
    return res.status(405).json({ 
      success: false,
      error: 'Método no permitido. Use GET' 
    });
  }

  try {
    const categorias = await getAllCategorias({ activa: true });
    
    return res.status(200).json({
      success: true,
      data: categorias,
      count: categorias.length
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      error: 'Error al obtener categorías',
      message: error.message,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}
