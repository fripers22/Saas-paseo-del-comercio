/**
 * API Route: Obtener usuario por ID
 * 
 * @route GET /api/usuarios/:id
 * @description Obtiene la información de un usuario específico por su ID
 */

import * as UsuarioModel from '../../../backend/supabase/models/usuario/Usuario.model.js';

export default async function handler(req, res) {
  const { id } = req.query;

  // Solo permitir GET
  if (req.method !== 'GET') {
    return res.status(405).json({
      success: false,
      error: 'Método no permitido',
      allowed: ['GET']
    });
  }

  try {
    console.log('🔍 [API /usuarios/:id] Buscando usuario con ID:', id);
    
    // Validar que el ID sea un número válido
    const userId = parseInt(id, 10);
    if (isNaN(userId)) {
      console.log('❌ [API /usuarios/:id] ID inválido:', id);
      return res.status(400).json({
        success: false,
        error: 'ID de usuario inválido'
      });
    }

    console.log('📡 [API /usuarios/:id] Consultando usuario con ID parseado:', userId);
    
    // Obtener usuario por ID
    const usuario = await UsuarioModel.getUsuarioById(userId);

    console.log('📋 [API /usuarios/:id] Resultado de la consulta:', usuario ? {
      id: usuario.id,
      nombre_completo: usuario.nombre_completo,
      email: usuario.email
    } : null);

    if (!usuario) {
      console.log('⚠️ [API /usuarios/:id] Usuario no encontrado');
      return res.status(404).json({
        success: false,
        error: 'Usuario no encontrado'
      });
    }

    // Retornar solo la información necesaria (sin datos sensibles)
    console.log('✅ [API /usuarios/:id] Usuario encontrado, devolviendo datos');
    return res.status(200).json({
      success: true,
      data: {
        id: usuario.id,
        nombre_completo: usuario.nombre_completo,
        email: usuario.email,
        telefono: usuario.telefono,
        perfil_publico: usuario.perfil_publico
      }
    });

  } catch (error) {
    console.error('Error al obtener usuario:', error);
    return res.status(500).json({
      success: false,
      error: 'Error al obtener usuario',
      details: error.message
    });
  }
}
