/**
 * =========================================
 * API ROUTE: DELETE IMAGEN
 * =========================================
 * 
 * Endpoint para eliminar imágenes de Contabo S3
 * 
 * DELETE /api/imagenes/delete
 * 
 * Body (JSON):
 *   - url: string (URL completa de la imagen a eliminar)
 *   - key: string (alternativa: key directo del archivo en S3)
 * 
 * @route DELETE /api/imagenes/delete
 * @body {url: string} URL de la imagen a eliminar
 * @returns {Object} Resultado de la operación
 * @author Comercio en Santander
 * @created 2026-02-13
 */

import imageStorageService from '../../../backend/contabo_images/service';

export default async function handler(req, res) {
  // Solo permitir DELETE
  if (req.method !== 'DELETE') {
    return res.status(405).json({ 
      success: false, 
      error: 'Método no permitido. Usa DELETE.' 
    });
  }

  try {
    const { url, key } = req.body;

    // Validar que se proporcione url o key
    if (!url && !key) {
      return res.status(400).json({
        success: false,
        error: 'Se requiere "url" o "key" en el body',
        message: 'Debes proporcionar la URL completa o el key del archivo'
      });
    }

    // Eliminar imagen
    let result;
    if (url) {
      // Validar que sea una URL de Contabo (no eliminar emojis o URLs externas)
      if (!url.includes('contabostorage.com')) {
        return res.status(400).json({
          success: false,
          error: 'URL inválida',
          message: 'Solo se pueden eliminar imágenes de Contabo'
        });
      }

      console.log('🗑️ [DELETE IMAGE] Eliminando por URL:', url);
      result = await imageStorageService.deleteImageByUrl(url);
    } else {
      console.log('🗑️ [DELETE IMAGE] Eliminando por key:', key);
      result = await imageStorageService.deleteImage(key);
    }

    // Respuesta exitosa
    if (result.success) {
      return res.status(200).json({
        success: true,
        message: 'Imagen eliminada exitosamente',
        data: {
          deletedUrl: url || key,
          timestamp: new Date().toISOString()
        }
      });
    } else {
      // Error en la eliminación
      return res.status(500).json({
        success: false,
        error: result.error || 'Error al eliminar imagen',
        message: 'No fue posible eliminar la imagen de Contabo'
      });
    }

  } catch (error) {
    console.error('❌ Error en /api/imagenes/delete:', error);
    
    return res.status(500).json({
      success: false,
      error: error.message || 'Error al eliminar imagen',
      message: 'Ocurrió un error inesperado al procesar la eliminación',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}
