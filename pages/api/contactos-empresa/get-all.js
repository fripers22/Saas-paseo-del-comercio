import contactosEmpresaService from '../../../backend/supabase/services/contactos-empresa.service.js';
export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, error: 'MÃ©todo no permitido', message: 'Solo se permite GET' });
  }

  try {
    const parsedLimit = Number.parseInt(req.query.limit, 10);
    const options = { limit: Number.isNaN(parsedLimit) ? null : parsedLimit };
    const contactos = await contactosEmpresaService.getAllContactosEmpresa(options);

    return res.status(200).json({ success: true, count: contactos.length, data: contactos, message: 'Contactos de empresa obtenidos exitosamente' });
  } catch (error) {
    console.error('âŒ Error en /api/contactos-empresa/get-all:', error);
    return res.status(500).json({ success: false, error: 'Error al obtener contactos de empresa', message: 'No fue posible consultar los contactos desde la base de datos' });
  }
}

