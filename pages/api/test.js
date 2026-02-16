/**
 * Endpoint de prueba simple
 */
export default function handler(req, res) {
  return res.status(200).json({
    success: true,
    message: 'Endpoint de prueba funcionando',
    timestamp: new Date().toISOString()
  });
}
