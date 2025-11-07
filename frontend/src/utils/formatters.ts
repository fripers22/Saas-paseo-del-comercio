// Función para formatear precios en pesos colombianos
export const formatearPrecio = (precio: number): string => {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0
  }).format(precio);
};

// Función para truncar texto
export const truncarTexto = (texto: string, longitudMaxima: number): string => {
  if (!texto) return "";
  if (texto.length <= longitudMaxima) return texto;
  return texto.slice(0, longitudMaxima).trim() + '...';
};

// Función para generar nombre de clase CSS concatenada
export const combinarClases = (...clases: (string | undefined | false)[]): string => {
  return clases.filter(Boolean).join(' ');
};