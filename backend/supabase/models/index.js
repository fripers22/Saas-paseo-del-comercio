/**
 * =========================================
 * ÍNDICE DE MODELOS
 * =========================================
 *
 * Exporta todos los modelos de datos para facilitar su importación
 *
 * @module backend/models
 * @author Comercio en Santander
 * @created 2026-01-15
 */

// Modelos principales
export { default as StoreModel } from "./tienda/Store.model.js";
export { default as ProductModel } from "./producto/Product.model.js";
export { default as UsuarioModel } from "./usuario/Usuario.model.js";
export { default as LegalVerificationModel } from "./usuario/LegalVerification.model.js";
export { default as RolesModel } from "./roles/Roles.model.js";
export { default as CategoriaModel } from "./categoria/Categoria.model.js";
export { default as OrganizacionModel } from "./organizacion/Organizacion.model.js";
export { default as ImagenOrganizacionModel } from "./organizacion/ImagenOrganizacion.model.js";

// Modelos de relaciones y configuración
export { default as HorarioModel } from "./horario/Horario.model.js";
export { default as PlazoletaModel } from "./plazoleta/Plazoleta.model.js";

// Modelos de características y etiquetas
export { default as CaracteristicasModel } from "./producto/Caracteristicas.model.js";
export { default as EtiquetaTiendaModel } from "./etiquetas/EtiquetaTienda.model.js";
export { default as EtiquetaProductoModel } from "./etiquetas/EtiquetaProducto.model.js";

// Modelos de imágenes
export { default as ImagenTiendaModel } from "./imagenes/ImagenTienda.model.js";
export { default as ImagenProductosModel } from "./imagenes/ImagenProductos.model.js";
export { default as ImagenPlazoletaModel } from "./imagenes/ImagenPlazoleta.model.js";
export { default as ImagenValoracionProductoModel } from "./imagenes/ImagenValoracionProducto.model.js";

// Modelos de valoraciones
export { default as ValoracionProductoModel } from "./valoraciones/ValoracionProducto.model.js";

// Modelos de estadísticas (agregados 2026-01-25)
export { default as EstadisticasDiariasModel } from "./estadisticas/EstadisticasDiarias.model.js";
export { 
  getEstadisticasPorRango,
  getEstadisticasAgregadas,
  getProductosTop,
  getKPIsPrincipales
} from "./estadisticas/EstadisticasDiarias.model.js";

/**
 * Ejemplo de uso:
 *
 * // Importar un modelo específico
 * import { StoreModel } from '@/backend/models';
 * const tiendas = await StoreModel.getAll();
 *
 * // Importar múltiples modelos
 * import { StoreModel, ProductModel, UsuarioModel } from '@/backend/models';
 *
 * // O importar directamente
 * import StoreModel from '@/backend/models/Store.model';
 */
