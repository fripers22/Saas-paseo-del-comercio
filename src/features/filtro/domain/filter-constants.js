/**
 * Domain: Constantes de Filtros
 * 
 * Definiciones estáticas de opciones de filtrado para productos.
 * Migrado desde src/shared/data/Filtro/index.js
 */

export const filtrosData = {
  categorias: [
    { id: 1, nombre: "Electrónica", valor: "electronica" },
    { id: 2, nombre: "Ropa", valor: "ropa" },
    { id: 3, nombre: "Hogar", valor: "hogar" },
    { id: 4, nombre: "Deportes", valor: "deportes" },
    { id: 5, nombre: "Libros", valor: "libros" },
    { id: 6, nombre: "Alimentos", valor: "alimentos" },
    { id: 7, nombre: "Belleza", valor: "belleza" },
    { id: 8, nombre: "Juguetes", valor: "juguetes" },
    { id: 9, nombre: "Tecnología", valor: "tecnologia" },
    { id: 10, nombre: "Muebles", valor: "muebles" }
  ],

  precios: [
    { id: 1, nombre: "Menos de $50", min: 0, max: 50 },
    { id: 2, nombre: "$50 - $100", min: 50, max: 100 },
    { id: 3, nombre: "$100 - $200", min: 100, max: 200 },
    { id: 4, nombre: "Más de $200", min: 200, max: Infinity }
  ],

  ordenarPor: [
    { id: 1, nombre: "Precio: Menor a Mayor", valor: "precio-asc" },
    { id: 2, nombre: "Precio: Mayor a Menor", valor: "precio-desc" },
    { id: 3, nombre: "Nombre A-Z", valor: "nombre-asc" },
    { id: 4, nombre: "Nombre Z-A", valor: "nombre-desc" },
    { id: 5, nombre: "Más Recientes", valor: "fecha-desc" }
  ],

  marcas: [
    { id: 1, nombre: "Samsung", valor: "samsung" },
    { id: 2, nombre: "Apple", valor: "apple" },
    { id: 3, nombre: "Sony", valor: "sony" },
    { id: 4, nombre: "Nike", valor: "nike" },
    { id: 5, nombre: "Adidas", valor: "adidas" }
  ],

  // Función para aplicar filtros
  aplicarFiltros: (productos, filtros) => {
    return productos.filter(producto => {
      // Filtro por categoría
      if (filtros.categoria && producto.categoria !== filtros.categoria) {
        return false;
      }
      
      // Filtro por rango de precio
      if (filtros.precioMin && producto.precio < filtros.precioMin) {
        return false;
      }
      
      if (filtros.precioMax && producto.precio > filtros.precioMax) {
        return false;
      }

      // Filtro por marca
      if (filtros.marca && producto.marca !== filtros.marca) {
        return false;
      }

      // Filtro por tienda
      if (filtros.tienda && producto.tienda !== filtros.tienda) {
        return false;
      }

      // Filtro por rating mínimo
      if (filtros.ratingMin && producto.calificacion < filtros.ratingMin) {
        return false;
      }

      return true;
    });
  }
};

export default filtrosData;
