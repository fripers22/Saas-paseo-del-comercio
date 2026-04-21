import { requireAdmin } from "../_middleware/auth.js";
import { getAuth } from "@clerk/nextjs/server";

async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, error: 'MÃ©todo no permitido' });
  }

  try {
    const { userId } = getAuth(req);
    return res.status(200).json({
      success: true,
      message: "Bienvenido al panel de administraciÃ³n",
      user: { id: userId },
      data: {
        stats: {
          totalUsuarios: 150,
          totalTiendas: 45,
          totalProductos: 1200,
        },
      },
    });
  } catch (error) {
    console.error("❌ Error en dashboard admin:", error);
    return res.status(500).json({ success: false, error: "Error del servidor", message: 'Error en el servidor' });
  }
}

export default requireAdmin(handler);
