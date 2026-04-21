export default async function handler(req, res) {
  return res.status(503).json({
    success: false,
    error: 'Servicio temporalmente no disponible',
    message: 'El modulo de pagos ePayco se encuentra en mantenimiento temporal.'
  });
}
