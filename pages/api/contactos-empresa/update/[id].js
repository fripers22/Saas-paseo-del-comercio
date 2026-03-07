/**
 * =========================================
 * API ROUTE: UPDATE CONTACTO EMPRESA
 * =========================================
 * 
 * Endpoint para actualizar un contacto de empresa existente.
 * 
 * @route PUT /api/contactos-empresa/update/[id]
 * @body {nombre, valor, urlIcono}
 * @returns {Object} Contacto actualizado
 * @author Comercio en Santander
 * @created 2026-01-16
 */

import contactosEmpresaService from '../../../../backend/supabase/services/contactos-empresa.service.js';
import { invalidateImages } from '../../../../backend/cache/imageStorageCache.js';

function isHttpUrl(value) {
  return typeof value === 'string' && /^https?:\/\//i.test(value.trim());
}

/**
 * Handler principal de la API
 * @param {Object} req - Request de Next.js
 * @param {Object} res - Response de Next.js
 */
export default async function handler(req, res) {
  // Solo permitir método PUT
  if (req.method !== 'PUT') {
    return res.status(405).json({ 
      success: false, 
      error: 'Método no permitido',
      message: 'Solo se permite PUT'
    });
  }

  try {
    const { id } = req.query;
    const { nombre, valor, urlIcono } = req.body;

    // Validar ID
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({
        success: false,
        error: 'ID inválido',
        message: 'Debe proporcionar un ID válido'
      });
    }

    // Preparar datos a actualizar
    const updates = {};
    if (nombre !== undefined) updates.nombre = nombre;
    if (valor !== undefined) updates.valor = valor;
    if (urlIcono !== undefined) updates.urlIcono = urlIcono;

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Sin datos para actualizar',
        message: 'Debe proporcionar al menos un campo para actualizar'
      });
    }

    let urlIconoAnterior = null;
    if (urlIcono !== undefined) {
      const contactoActual = await contactosEmpresaService.getContactoEmpresaById(parseInt(id));
      urlIconoAnterior = contactoActual?.urlIcono || null;
    }

    // Actualizar contacto
    const contactoActualizado = await contactosEmpresaService.updateContactoEmpresa(
      parseInt(id),
      updates
    );

    if (urlIcono !== undefined) {
      const urlsToInvalidate = [];
      if (isHttpUrl(urlIcono) && urlIcono !== urlIconoAnterior) {
        urlsToInvalidate.push(urlIcono);
      }
      if (isHttpUrl(urlIconoAnterior) && urlIconoAnterior !== urlIcono) {
        urlsToInvalidate.push(urlIconoAnterior);
      }

      if (urlsToInvalidate.length > 0) {
        try {
          invalidateImages(urlsToInvalidate);
        } catch (cacheError) {
          console.warn('[CONTACTOS UPDATE] Advertencia invalidando cache de imagen:', cacheError.message);
        }
      }
    }

    // Respuesta exitosa
    // 🔄 Notificar al cliente que debe invalidar caché (opcional)
    res.setHeader('X-Invalidate-Cache', 'contactos');
    
    return res.status(200).json({
      success: true,
      data: contactoActualizado,
      message: 'Contacto actualizado exitosamente'
    });

  } catch (error) {
    console.error('❌ Error en /api/update-contacto-empresa:', error);
    
    return res.status(500).json({
      success: false,
      error: error.message || 'Error al actualizar contacto',
      message: 'No fue posible actualizar el contacto en la base de datos',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}
