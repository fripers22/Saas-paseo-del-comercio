import redesSocialesService from '../../../backend/supabase/services/redes-sociales.service.js';
export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, error: 'MÃ©todo no permitido', message: 'Solo se permite GET' });
  }

  try {
    const parsedLimit = Number.parseInt(req.query.limit, 10);
    const options = { limit: Number.isNaN(parsedLimit) ? null : parsedLimit };
    const redesSociales = await redesSocialesService.getAllRedesSociales(options);

    return res.status(200).json({ success: true, count: redesSociales.length, data: redesSociales, message: 'Redes sociales obtenidas exitosamente' });
  } catch (error) {
    console.error('âŒ Error en /api/redes-sociales/get-all:', error);
    return res.status(500).json({ success: false, error: 'Error al obtener redes sociales', message: 'No fue posible consultar las redes sociales desde la base de datos' });
  }
}

