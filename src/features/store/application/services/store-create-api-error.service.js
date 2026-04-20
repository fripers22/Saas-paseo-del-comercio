function duplicateStoreNameResponse() {
  return {
    status: 409,
    body: {
      success: false,
      errorType: 'DUPLICATE_STORE',
      error: 'Ya existe una tienda con este nombre',
      message: 'El nombre de la tienda ya esta en uso. Por favor, elige un nombre diferente.'
    }
  };
}

export function mapStoreCreateError(error) {
  const code = error?.code;
  const message = String(error?.message || '');

  if (code === '23505' && message.includes('nombre_tienda')) {
    return duplicateStoreNameResponse();
  }

  if (code === '23505') {
    return {
      status: 409,
      body: {
        success: false,
        error: 'Error de duplicidad: ya existe un registro con esos datos'
      }
    };
  }

  if (code === '23503') {
    return {
      status: 400,
      body: {
        success: false,
        error: 'Error de referencia: datos relacionados no encontrados'
      }
    };
  }

  if (code === '23514') {
    return {
      status: 400,
      body: {
        success: false,
        error: 'Datos no validos para crear la tienda'
      }
    };
  }

  return {
    status: 500,
    body: {
      success: false,
      error: 'Error al crear la tienda. Por favor, intenta nuevamente.'
    }
  };
}
