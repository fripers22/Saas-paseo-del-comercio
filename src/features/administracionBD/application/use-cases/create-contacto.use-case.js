/**
 * Use Case: Crear contacto de empresa
 * 
 * Crea un nuevo contacto empresarial en el sistema.
 * 
 * @param {Object} data - Datos del contacto
 * @param {string} data.nombre - Nombre/tipo del contacto (email, phone, etc.)
 * @param {string} data.valor - Valor del contacto (dirección, número, etc.)
 * @param {string} [data.urlIcono] - URL del icono o emoji (opcional)
 * @returns {Promise<{success: boolean, data?: Object, error?: string}>}
 */
export async function createContactoUseCase(data) {
  try {
    if (!data.nombre || !data.valor) {
      return {
        success: false,
        error: 'Nombre y valor son requeridos'
      };
    }

    const response = await fetch('/api/contactos-empresa/create', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        nombre: data.nombre,
        valor: data.valor,
        urlIcono: data.urlIcono || null
      })
    });

    if (!response.ok) {
      return {
        success: false,
        error: `Error HTTP: ${response.status}`
      };
    }

    const result = await response.json();

    if (result.success) {
      return {
        success: true,
        data: result.data
      };
    } else {
      return {
        success: false,
        error: result.message || 'Error al crear contacto'
      };
    }
  } catch (error) {
    console.error('❌ Error en createContactoUseCase:', error);
    return {
      success: false,
      error: error.message || 'Error al crear contacto'
    };
  }
}
