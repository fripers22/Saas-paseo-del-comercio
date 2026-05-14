/**
 * =========================================
 * SERVICIO: GESTIÓN DE PRODUCTOS
 * =========================================
 *
 * Servicio simplificado para obtener productos completos
 * con todas sus relaciones (imágenes, características, etiquetas, valoraciones)
 *
 * @module backend/services/products.service
 * @description Servicio de productos con relaciones completas
 * @author Comercio en Santander
 * @created 2026-01-14
 * @updated 2026-01-14 - Simplificado para solo fetchProductComplete
 */

import { supabaseAdmin } from "../config/supabase.client.config.js";
import { getImagenesByProducto } from "../models/imagenes/ImagenProductos.model.js";
import { getCaracteristicasByProducto } from "../models/producto/Caracteristicas.model.js";
import { getEtiquetasByProducto } from "../models/etiquetas/EtiquetaProducto.model.js";
import {
  getValoracionesByProducto,
  ESTADO_VALORACION,
} from "../models/valoraciones/ValoracionProducto.model.js";
import { getStoreBasicInfo } from "../services/store.service.js";
import { getPlazoletaByCategoriaId } from "../models/plazoleta/Plazoleta.model.js";
import {
  VALIDATION_LIMITS,
  validateStringLength,
  validateNumberRange,
  validateArrayLength,
  sanitizeString,
} from "../config/validation.limits.js";
import { Logger } from "../../../lib/logger.js";
import ImageStorageService from "../../../lib/storage/ImageStorageService.js";

// Logger específico para este servicio
const logger = new Logger("productsService");

function parseVariantes(variantes) {
  if (!variantes) return null;
  if (typeof variantes === "object") return variantes;
  if (typeof variantes === "string") {
    try {
      return JSON.parse(variantes);
    } catch {
      return null;
    }
  }
  return null;
}

// =========================================
// FUNCIÓN PRINCIPAL: PRODUCTO COMPLETO
// =========================================

/**
 * Obtener un producto COMPLETO con TODAS sus relaciones
 * Incluye: imágenes, características, etiquetas, valoraciones
 *
 * @param {number} productId - ID del producto
 * @returns {Promise<Object>} Producto completo con todas sus relaciones
 */
export async function fetchProductComplete(productId) {
  try {
    // 1. Obtener producto base
    const { data: producto, error } = await supabaseAdmin
      .from("producto")
      .select("*")
      .eq("id", productId)
      .single();

    if (error) {
      logger.error(`Error en query de producto ID ${productId}`, error);
      throw new Error(`Error al consultar producto: ${error.message}`);
    }

    if (!producto) {
      logger.error(`Producto con ID ${productId} no encontrado`);
      throw new Error(`Producto con ID ${productId} no encontrado`);
    }

    // 2. Obtener todas las relaciones necesarias para el modal

    // Consultar nombre de categoría si existe categoria_id
    let categoriaNombre = null;
    if (producto.categoria_id) {
      try {
        const { data: categoria, error: catError } = await supabaseAdmin
          .from("categoria")
          .select("nombre")
          .eq("id", producto.categoria_id)
          .single();

        if (!catError && categoria) {
          categoriaNombre = categoria.nombre;
        }
      } catch (err) {
        // Error consultando categoría
      }
    }

    const [imagenes, tienda, caracteristicas, etiquetas, plazoleta] =
      await Promise.all([
        getImagenesByProducto(productId).catch((err) => {
          logger.error("Error en getImagenesByProducto", err);
          return [];
        }),
        producto.tienda_id
          ? getStoreBasicInfo(producto.tienda_id).catch((err) => {
              logger.error("Error en getStoreBasicInfo", err);
              return null;
            })
          : Promise.resolve(null),
        getCaracteristicasByProducto(productId).catch((err) => {
          logger.error("Error en getCaracteristicasByProducto", err);
          return [];
        }),
        getEtiquetasByProducto(productId).catch((err) => {
          logger.error("Error en getEtiquetasByProducto", err);
          return [];
        }),
        producto.categoria_id
          ? getPlazoletaByCategoriaId(producto.categoria_id).catch((err) => {
              logger.error("Error en getPlazoletaByCategoriaId", err);
              return null;
            })
          : Promise.resolve(null),
      ]);

    // ⚠️ Valoraciones se consultan bajo demanda en tabs específicos
    const valoraciones = [];

    // 3. Mapear a formato camelCase para frontend (con compatibilidad snake_case)
    const productComplete = {
      // IDs y metadata
      id: producto.id,
      categoryId: producto.categoria_id,
      storeId: producto.tienda_id,

      // Información básica (camelCase)
      name: producto.nombre,
      description: producto.descripcion,
      price: producto.precio_base,
      stock: producto.cantidad,
      rating: producto.calificacion_promedio || 0,
      reviewCount: producto.total_valoracion || 0,
      status: producto.estado_producto,
      category: categoriaNombre, // Nombre de la categoría para el select

      // Información básica (snake_case para compatibilidad)
      nombre_producto: producto.nombre,
      descripcion: producto.descripcion,
      precio_base: producto.precio_base,
      cantidad: producto.cantidad,
      calificacion_promedio: producto.calificacion_promedio || 0,
      total_valoraciones: producto.total_valoracion || 0,
      estado: producto.estado_producto || "PUBLICADO",
      categoria: categoriaNombre, // Nombre de la categoría (compatibilidad)
      categoria_id: producto.categoria_id, // ID para referencia
      categoria_principal: categoriaNombre, // Para el hook useProductForm

      // Campos adicionales
      precio_original: null,
      descuento: 0,
      originalPrice: null,
      discount: 0,
      detalles_adicionales: null,

      // Fechas
      createdAt: producto.fecha_creacion,
      updatedAt: producto.fecha_actualizacion,

      // RELACIONES - Imágenes (con variantes para edición)
      images: imagenes
        .filter((img) => img.activa)
        .sort((a, b) => a.orden - b.orden)
        .map((img) => ({
          url_imagen: img.url_imagen,
          url_thumb: img.url_thumb,
          url_medium: img.url_medium,
          url_large: img.url_large,
          variantes: parseVariantes(img.variantes),
          tipo_imagen: img.tipo_imagen,
          orden: img.orden,
        })),
      image:
        imagenes.find((img) => img.activa && img.orden === 1)?.url_imagen ||
        imagenes.find((img) => img.activa)?.url_imagen ||
        null,

      // RELACIONES - Características técnicas
      caracteristicas: caracteristicas.map((car) => ({
        id: car.id,
        nombre: car.nombre,
        valor: car.valor,
      })),
      customDetails: caracteristicas.map((car) => ({
        id: car.id,
        title: car.nombre,
        description: car.valor,
        label: car.nombre,
        value: car.valor,
        iconType: "default",
      })),

      // RELACIONES - Etiquetas/Tags
      etiquetas: etiquetas.map((etq) => ({
        id: etq.id,
        nombre: etq.nombre,
        icono: etq.icono,
        color: etq.color,
      })),
      simpleTags: etiquetas.map((etq) => ({
        id: etq.id,
        content: etq.nombre,
        icono: etq.icono,
        color: etq.color,
      })),

      // RELACIONES - Valoraciones/Reviews
      valoraciones: valoraciones
        .filter((val) => val.estado_valoracion === ESTADO_VALORACION.PUBLICADO)
        .map((val) => ({
          id: val.id,
          usuarioId: val.usuario_id,
          calificacion: val.calificacion,
          comentario: val.comentario,
          fecha: val.fecha_creacion,
        })),

      // RELACIÓN - Tienda (solo ID, nombre, logo y redes sociales)
      tienda: tienda || null,

      // RELACIÓN - Plazoleta (slug para redirección correcta)
      plazoleta: plazoleta
        ? {
            id: plazoleta.id,
            slug: plazoleta.slug,
            nombre: plazoleta.nombre,
          }
        : null,
    };

    return productComplete;
  } catch (error) {
    logger.error(`Error en fetchProductComplete(${productId})`, error);
    throw new Error(
      `No se pudo obtener el producto completo: ${error.message}`,
    );
  }
}

// =========================================
// FUNCIÓN: CREAR PRODUCTO COMPLETO
// =========================================

/**
 * Crear un producto completo con todas sus relaciones
 * Inserta en: producto, imagenes_productos, etiquetas_producto, caracteristicas
 *
 * @param {Object} productData - Datos del producto
 * @param {Array} imagenes - Array de objetos con info de imágenes
 * @param {Array} etiquetas - Array de objetos con etiquetas
 * @param {Array} caracteristicas - Array de objetos con características
 * @returns {Promise<Object>} Producto creado con su ID
 */
export async function createProductComplete(
  productData,
  imagenes = [],
  etiquetas = [],
  caracteristicas = [],
) {
  try {
    // 1. Validar datos requeridos básicos
    if (!productData.tienda_id) {
      throw new Error("tienda_id es requerido");
    }
    if (!productData.categoria_id) {
      throw new Error("categoria_id es requerido");
    }

    // 2. Validar y sanitizar nombre
    const nombreValidation = validateStringLength(
      productData.nombre,
      "Nombre del producto",
      VALIDATION_LIMITS.PRODUCT_NAME.min,
      VALIDATION_LIMITS.PRODUCT_NAME.max,
    );
    if (!nombreValidation.valid) {
      throw new Error(nombreValidation.error);
    }

    // 3. Validar y sanitizar descripción
    const descripcionValidation = validateStringLength(
      productData.descripcion || "",
      "Descripción",
      VALIDATION_LIMITS.PRODUCT_DESCRIPTION.min,
      VALIDATION_LIMITS.PRODUCT_DESCRIPTION.max,
    );
    if (!descripcionValidation.valid) {
      throw new Error(descripcionValidation.error);
    }

    // 4. Validar precio
    const precioValidation = validateNumberRange(
      productData.precio_base,
      "Precio",
      VALIDATION_LIMITS.PRODUCT_PRICE.min,
      VALIDATION_LIMITS.PRODUCT_PRICE.max,
    );
    if (!precioValidation.valid) {
      throw new Error(precioValidation.error);
    }

    // 5. Validar cantidad
    const cantidadValidation = validateNumberRange(
      productData.cantidad,
      "Cantidad",
      VALIDATION_LIMITS.PRODUCT_QUANTITY.min,
      VALIDATION_LIMITS.PRODUCT_QUANTITY.max,
    );
    if (!cantidadValidation.valid) {
      throw new Error(cantidadValidation.error);
    }

    // 6. Validar arrays de imágenes
    const imagenesValidation = validateArrayLength(
      imagenes,
      "imágenes",
      VALIDATION_LIMITS.IMAGES.min,
      VALIDATION_LIMITS.IMAGES.max,
    );
    if (!imagenesValidation.valid) {
      throw new Error(imagenesValidation.error);
    }

    // 7. Validar arrays de etiquetas
    const etiquetasValidation = validateArrayLength(
      etiquetas,
      "etiquetas",
      VALIDATION_LIMITS.TAGS.min,
      VALIDATION_LIMITS.TAGS.max,
    );
    if (!etiquetasValidation.valid) {
      throw new Error(etiquetasValidation.error);
    }

    // 8. Validar cada etiqueta
    for (let i = 0; i < etiquetas.length; i++) {
      const etq = etiquetas[i];
      const nombreEtqValidation = validateStringLength(
        etq.nombre || etq.content,
        `Etiqueta #${i + 1}`,
        1,
        VALIDATION_LIMITS.TAGS.nameMax,
      );
      if (!nombreEtqValidation.valid) {
        throw new Error(nombreEtqValidation.error);
      }
    }

    // 9. Validar arrays de características
    const caracteristicasValidation = validateArrayLength(
      caracteristicas,
      "características",
      VALIDATION_LIMITS.DETAILS.min,
      VALIDATION_LIMITS.DETAILS.max,
    );
    if (!caracteristicasValidation.valid) {
      throw new Error(caracteristicasValidation.error);
    }

    // 10. Validar cada característica
    for (let i = 0; i < caracteristicas.length; i++) {
      const car = caracteristicas[i];
      const nombreCarValidation = validateStringLength(
        car.nombre || car.title,
        `Nombre de característica #${i + 1}`,
        1,
        VALIDATION_LIMITS.DETAILS.nameMax,
      );
      if (!nombreCarValidation.valid) {
        throw new Error(nombreCarValidation.error);
      }

      const valorCarValidation = validateStringLength(
        car.valor || car.description,
        `Valor de característica #${i + 1}`,
        1,
        VALIDATION_LIMITS.DETAILS.valueMax,
      );
      if (!valorCarValidation.valid) {
        throw new Error(valorCarValidation.error);
      }
    }

    // 11. Preparar objeto producto para inserción (con sanitización)
    // 11. Preparar objeto producto para inserción (con sanitización)
    const fechaCreacion = new Date().toISOString();
    const productoInsert = {
      tienda_id: productData.tienda_id,
      categoria_id: productData.categoria_id,
      nombre: sanitizeString(nombreValidation.value),
      descripcion: sanitizeString(descripcionValidation.value),
      precio_base: precioValidation.value,
      cantidad: cantidadValidation.value,
      calificacion_promedio: 0,
      total_valoracion: 0,
      estado_producto: productData.estado_producto || "publicado",
      fecha_creacion: fechaCreacion,
      fecha_actualizacion: fechaCreacion,
    };

    // 12. Insertar producto base
    const { data: productoCreado, error: errorProducto } = await supabaseAdmin
      .from("producto")
      .insert([productoInsert])
      .select()
      .single();

    if (errorProducto) {
      logger.error("Error al insertar producto", errorProducto);
      throw new Error(`Error al crear producto: ${errorProducto.message}`);
    }

    const productoId = productoCreado.id;

    // 13. Insertar imágenes (si existen) CON VARIANTES
    if (imagenes && imagenes.length > 0) {
      const imagenesInsert = imagenes.map((img, index) => {
        const imagenData = {
          id_producto: productoId,
          url_imagen: img.url_imagen || img.url || img.publicUrl,
          // ✅ GUARDAR VARIANTES (thumb, medium, large)
          url_thumb: img.url_thumb || null,
          url_medium: img.url_medium || null,
          url_large: img.url_large || img.url_imagen || img.url,
          variantes:
            typeof img.variantes === "string"
              ? img.variantes
              : img.variantes
                ? JSON.stringify(img.variantes)
                : null,
          tipo_imagen:
            img.tipo_imagen || (index === 0 ? "principal" : "galeria"),
          orden: img.orden !== undefined ? img.orden : index + 1,
          alt_text:
            img.alt_text || `Imagen del producto ${productoCreado.nombre}`,
          activa: img.activa !== undefined ? img.activa : true,
          fecha_creacion: fechaCreacion,
        };
        return imagenData;
      });

      const { data: imagenesData, error: errorImagenes } = await supabaseAdmin
        .from("imagen_productos")
        .insert(imagenesInsert)
        .select();

      if (errorImagenes) {
        logger.error("Error al insertar imágenes", errorImagenes);
      } else {
        logger.info(
          `${imagenesInsert.length} imágenes insertadas exitosamente CON VARIANTES`,
        );
      }
    }

    // 14. Insertar etiquetas (si existen)
    if (etiquetas && etiquetas.length > 0) {
      const etiquetasInsert = etiquetas.map((etq) => {
        const etiquetaData = {
          producto_id: productoId,
          nombre: sanitizeString(etq.nombre || etq.content).substring(
            0,
            VALIDATION_LIMITS.TAGS.nameMax,
          ),
          icono: etq.icono || null,
          color: sanitizeString(etq.color || "#4CAF50").substring(
            0,
            VALIDATION_LIMITS.TAGS.colorMax,
          ),
          fecha_creacion: fechaCreacion,
        };
        return etiquetaData;
      });

      const { data: etiquetasData, error: errorEtiquetas } = await supabaseAdmin
        .from("etiqueta_producto")
        .insert(etiquetasInsert)
        .select();

      if (errorEtiquetas) {
        logger.error("Error al insertar etiquetas", errorEtiquetas);
      }
    }

    // 15. Insertar características (si existen)
    if (caracteristicas && caracteristicas.length > 0) {
      const caracteristicasInsert = caracteristicas.map((car, index) => {
        const caracteristicaData = {
          producto_id: productoId,
          nombre: sanitizeString(car.nombre || car.title).substring(
            0,
            VALIDATION_LIMITS.DETAILS.nameMax,
          ),
          valor: sanitizeString(car.valor || car.description).substring(
            0,
            VALIDATION_LIMITS.DETAILS.valueMax,
          ),
          fecha_creacion: fechaCreacion,
        };
        return caracteristicaData;
      });

      const { data: caracteristicasData, error: errorCaracteristicas } =
        await supabaseAdmin
          .from("caracteristicas")
          .insert(caracteristicasInsert)
          .select();

      if (errorCaracteristicas) {
        logger.error("Error al insertar características", errorCaracteristicas);
        logger.warn("Algunas características no se pudieron insertar");
      } else {
        logger.info(
          `${caracteristicasInsert.length} características insertadas exitosamente`,
        );
      }
    }

    // 16. Retornar producto completo
    return {
      success: true,
      producto: productoCreado,
      id: productoId,
      message: "Producto creado exitosamente",
    };
  } catch (error) {
    logger.error("Error en createProductComplete", error);
    throw error;
  }
}

/**
 * Actualizar un producto COMPLETO con gestión de relaciones
 * Incluye: actualización de campos, gestión de imágenes, etiquetas y características
 *
 * @param {number} productId - ID del producto a actualizar
 * @param {Object} productData - Datos del producto actualizados
 * @returns {Promise<Object>} Producto actualizado
 */
export async function updateProductComplete(productId, productData) {
  try {
    // 1. Verificar que el producto existe
    const { data: productoExistente, error: errorVerificacion } =
      await supabaseAdmin
        .from("producto")
        .select("id")
        .eq("id", productId)
        .single();

    if (errorVerificacion || !productoExistente) {
      throw new Error(`Producto con ID ${productId} no encontrado`);
    }

    // 2. Preparar datos del producto para actualizar (solo campos base)
    const productoUpdate = {
      fecha_actualizacion: new Date().toISOString(),
    };

    // Solo incluir campos que vienen en productData
    if (productData.nombre !== undefined) {
      productoUpdate.nombre = sanitizeString(productData.nombre);
    }
    if (productData.descripcion !== undefined) {
      productoUpdate.descripcion = sanitizeString(productData.descripcion);
    }
    if (productData.precio_base !== undefined) {
      productoUpdate.precio_base = productData.precio_base;
    }
    if (productData.cantidad !== undefined) {
      productoUpdate.cantidad = productData.cantidad;
    }
    if (productData.categoria_id !== undefined) {
      productoUpdate.categoria_id = productData.categoria_id;
    }
    if (productData.estado_producto !== undefined) {
      productoUpdate.estado_producto = productData.estado_producto;
    }

    // 3. Actualizar producto base
    const { data: productoActualizado, error: errorUpdate } =
      await supabaseAdmin
        .from("producto")
        .update(productoUpdate)
        .eq("id", productId)
        .select()
        .single();

    if (errorUpdate) {
      logger.error("Error en operaci�n");
      throw new Error(`Error al actualizar producto: ${errorUpdate.message}`);
    }

    // 4. GESTIÓN DE IMÁGENES
    // ⚠️ IMPORTANTE: Solo procesar imágenes si se envían explícitamente Y no están vacías
    // Si productData.imagenes es undefined, NO tocar las imágenes existentes
    // Si productData.imagenes es [], tampoco tocar (el usuario no modificó imágenes)
    const tieneImagenesParaProcesar =
      productData.imagenes !== undefined &&
      Array.isArray(productData.imagenes) &&
      productData.imagenes.length > 0;

    console.log("[productsService] 🖼️ Control de imágenes:", {
      tieneImagenesParaProcesar,
      imagenesEnPayload: productData.imagenes?.length || 0,
      definido: productData.imagenes !== undefined,
      TIMESTAMP: new Date().toISOString(),
      IMPORTANTE:
        productData.imagenes !== undefined && productData.imagenes.length === 0
          ? "⚠️ ARRAY VACÍO DETECTADO - NO PROCESAR"
          : "OK",
    });

    if (tieneImagenesParaProcesar) {
      // Logs removidos para rendimiento
      // Logs removidos para rendimiento

      // Obtener imágenes actuales de la base de datos
      const { data: imagenesActuales, error: errorImagenesActuales } =
        await supabaseAdmin
          .from("imagen_productos")
          .select("*")
          .eq("id_producto", productId);

      if (errorImagenesActuales) {
        logger.error("Error en operaci�n");
      } else {
        // Logs removidos para rendimiento

        const imagenesNuevas = productData.imagenes;
        const urlsNuevas = imagenesNuevas
          .filter((img) => img && img.url_imagen)
          .map((img) => img.url_imagen);

        const urlsActuales = imagenesActuales.map((img) => img.url_imagen);

        // Logs removidos para rendimiento

        // Identificar imágenes a eliminar (están en BD pero no en las nuevas)
        const imagenesAEliminar = imagenesActuales.filter(
          (img) => !urlsNuevas.includes(img.url_imagen),
        );

        console.log(
          `[productsService] 🗑️  Imágenes a eliminar: ${imagenesAEliminar.length}`,
          imagenesAEliminar.map((img) => img.url_imagen?.substring(0, 60)),
        );

        // ✅ Eliminar imagen principal y variantes
        for (const imagen of imagenesAEliminar) {
          try {
            console.log(
              `[productsService] 🗑️  Eliminando imagen y variantes: ${imagen.url_imagen?.substring(0, 60)}`,
            );

            // ✅ Eliminar imagen principal
            if (imagen.url_imagen) {
              await ImageStorageService.deleteImageByUrl(imagen.url_imagen);
              console.log(`[productsService] ✅ Principal eliminada`);
            }

            // ✅ Eliminar VARIANTES (thumb, medium, large)
            if (imagen.url_thumb) {
              await ImageStorageService.deleteImageByUrl(imagen.url_thumb);
              console.log(`[productsService] ✅ Thumb eliminada`);
            }

            if (imagen.url_medium) {
              await ImageStorageService.deleteImageByUrl(imagen.url_medium);
              console.log(`[productsService] ✅ Medium eliminada`);
            }

            if (imagen.url_large && imagen.url_large !== imagen.url_imagen) {
              await ImageStorageService.deleteImageByUrl(imagen.url_large);
              console.log(`[productsService] ✅ Large eliminada`);
            }

            // Eliminar de BD
            const { error: errorDelete } = await supabaseAdmin
              .from("imagen_productos")
              .delete()
              .eq("id", imagen.id);

            if (errorDelete) {
              console.error(
                `[productsService] ❌ Error al eliminar de BD:`,
                errorDelete,
              );
            } else {
              console.log(
                `[productsService] ✅ Eliminada de BD (ID: ${imagen.id})`,
              );
            }
          } catch (error) {
            console.error(
              `[productsService] ⚠️ Error al eliminar imagen ${imagen.url_imagen}:`,
              error,
            );
          }
        }

        // Identificar imágenes nuevas (no tienen ID de BD o son URLs nuevas)
        const imagenesAAgregar = imagenesNuevas.filter(
          (img) => img.url_imagen && !urlsActuales.includes(img.url_imagen),
        );

        logger.debug(`Imágenes a agregar: ${imagenesAAgregar.length}`);

        // ✅ Insertar nuevas imágenes en BD CON VARIANTES
        if (imagenesAAgregar.length > 0) {
          const imagenesInsert = imagenesAAgregar.map((img, index) => ({
            id_producto: productId,
            url_imagen: img.url_imagen,
            // ✅ GUARDAR VARIANTES (thumb, medium, large)
            url_thumb: img.url_thumb || null,
            url_medium: img.url_medium || null,
            url_large: img.url_large || img.url_imagen,
            variantes:
              typeof img.variantes === "string"
                ? img.variantes
                : img.variantes
                  ? JSON.stringify(img.variantes)
                  : null,
            tipo_imagen: img.tipo_imagen || "galeria",
            orden: img.orden !== undefined ? img.orden : index + 1,
            alt_text: img.alt_text || `Imagen del producto`,
            activa: img.activa !== undefined ? img.activa : true,
            fecha_creacion: new Date().toISOString(),
          }));

          const { error: errorInsertImagenes } = await supabaseAdmin
            .from("imagen_productos")
            .insert(imagenesInsert);

          if (errorInsertImagenes) {
            logger.error(
              "Error al insertar nuevas imágenes",
              errorInsertImagenes,
            );
          } else {
            logger.info(
              `${imagenesAAgregar.length} imágenes agregadas exitosamente CON VARIANTES`,
            );
          }
        }

        // Actualizar orden y tipo de imágenes existentes
        // ⚠️ IMPORTANTE: Preserve variantes (url_thumb, url_medium, url_large, variantes)
        // Solo actualizar campos que el cliente envía, no sobrescribir con null
        const imagenesExistentes = imagenesNuevas.filter(
          (img) => img.url_imagen && urlsActuales.includes(img.url_imagen),
        );

        console.log(
          `[productsService] 🔄 Actualizando ${imagenesExistentes.length} imágenes existentes (preservando variantes)`,
        );

        for (const img of imagenesExistentes) {
          const imagenBD = imagenesActuales.find(
            (i) => i.url_imagen === img.url_imagen,
          );
          if (imagenBD) {
            // ✅ Construir objeto de actualización SOLO con campos enviados
            const updateData = {};

            // Siempre actualizar estos
            updateData.tipo_imagen = img.tipo_imagen || imagenBD.tipo_imagen;
            updateData.orden =
              img.orden !== undefined ? img.orden : imagenBD.orden;
            updateData.alt_text = img.alt_text || imagenBD.alt_text;
            updateData.activa =
              img.activa !== undefined ? img.activa : imagenBD.activa;

            // ✅ PRESERVE variantes SOLO si no vienen explícitamente en el payload
            // Si vienen vacías/null, significa "no cambiar"
            if (img.url_thumb !== undefined)
              updateData.url_thumb = img.url_thumb;
            if (img.url_medium !== undefined)
              updateData.url_medium = img.url_medium;
            if (img.url_large !== undefined)
              updateData.url_large = img.url_large;
            if (img.variantes !== undefined) {
              updateData.variantes =
                typeof img.variantes === "string"
                  ? img.variantes
                  : img.variantes
                    ? JSON.stringify(img.variantes)
                    : img.variantes;
            }

            console.log(
              `[productsService] 📝 Actualizando imagen ID ${imagenBD.id}:`,
              {
                campos_actualizados: Object.keys(updateData),
                variantes_preservadas:
                  !img.url_thumb &&
                  !img.url_medium &&
                  !img.url_large &&
                  !img.variantes,
              },
            );

            await supabaseAdmin
              .from("imagen_productos")
              .update(updateData)
              .eq("id", imagenBD.id);
          }
        }
      }
    }

    // 5. GESTIÓN DE ETIQUETAS (eliminar todas y recrear)
    if (productData.etiquetas !== undefined) {
      // Eliminar etiquetas existentes
      await supabaseAdmin
        .from("etiqueta_producto")
        .delete()
        .eq("producto_id", productId);

      // Insertar nuevas etiquetas
      if (productData.etiquetas && productData.etiquetas.length > 0) {
        const etiquetasInsert = productData.etiquetas.map((etq) => ({
          producto_id: productId,
          nombre: sanitizeString(etq.nombre || etq.content),
          icono: etq.icono || null,
          color: etq.color || "#4CAF50",
          fecha_creacion: new Date().toISOString(),
        }));

        const { error: errorEtiquetas } = await supabaseAdmin
          .from("etiqueta_producto")
          .insert(etiquetasInsert);

        if (errorEtiquetas) {
          logger.error("Error en operaci�n");
        }
      }
    }

    // 6. GESTIÓN DE CARACTERÍSTICAS (eliminar todas y recrear)
    if (productData.caracteristicas !== undefined) {
      // Eliminar características existentes
      await supabaseAdmin
        .from("caracteristicas")
        .delete()
        .eq("producto_id", productId);

      // Insertar nuevas características
      if (
        productData.caracteristicas &&
        productData.caracteristicas.length > 0
      ) {
        const caracteristicasInsert = productData.caracteristicas.map(
          (car) => ({
            producto_id: productId,
            nombre: sanitizeString(car.nombre || car.title),
            valor: sanitizeString(car.valor || car.description),
            fecha_creacion: new Date().toISOString(),
          }),
        );

        const { error: errorCaracteristicas } = await supabaseAdmin
          .from("caracteristicas")
          .insert(caracteristicasInsert);

        if (errorCaracteristicas) {
          logger.error("Error en operaci�n");
        }
      }
    }

    // 7. Retornar producto completo actualizado
    return await fetchProductComplete(productId);
  } catch (error) {
    logger.error("Error en operaci�n");
    throw error;
  }
}

/**
 * Eliminar un producto COMPLETO de forma jerárquica
 * Incluye: eliminación de imágenes (storage + BD), etiquetas, características y producto
 *
 * @param {number} productId - ID del producto a eliminar
 * @returns {Promise<Object>} Resultado de la operación
 */
export async function deleteProductComplete(productId) {
  try {
    console.log(
      `[productsService] 🗑️ Iniciando deleteProductComplete para ID: ${productId}`,
    );

    // 1. Verificar que el producto existe
    const { data: productoExistente, error: errorVerificacion } =
      await supabaseAdmin
        .from("producto")
        .select("id, nombre")
        .eq("id", productId)
        .single();

    if (errorVerificacion || !productoExistente) {
      throw new Error(`Producto con ID ${productId} no encontrado`);
    }

    console.log(
      `[productsService] 📦 Eliminando producto: ${productoExistente.nombre}`,
    );

    // 2. Obtener todas las imágenes del producto
    const { data: imagenesProducto, error: errorImagenes } = await supabaseAdmin
      .from("imagen_productos")
      .select("*")
      .eq("id_producto", productId);

    if (!errorImagenes && imagenesProducto && imagenesProducto.length > 0) {
      console.log(
        `[productsService] 🖼️ Eliminando ${imagenesProducto.length} imágenes (con variantes)...`,
      );

      for (const imagen of imagenesProducto) {
        try {
          // ✅ Eliminar imagen principal
          if (imagen.url_imagen) {
            console.log(
              `[productsService] 🗑️ Eliminando principal: ${imagen.url_imagen.substring(0, 60)}`,
            );
            await ImageStorageService.deleteImageByUrl(imagen.url_imagen);
          }

          // ✅ Eliminar VARIANTES (thumb, medium, large)
          if (imagen.url_thumb) {
            console.log(
              `[productsService] 🗑️ Eliminando thumb: ${imagen.url_thumb.substring(0, 60)}`,
            );
            await ImageStorageService.deleteImageByUrl(imagen.url_thumb);
          }

          if (imagen.url_medium) {
            console.log(
              `[productsService] 🗑️ Eliminando medium: ${imagen.url_medium.substring(0, 60)}`,
            );
            await ImageStorageService.deleteImageByUrl(imagen.url_medium);
          }

          if (imagen.url_large && imagen.url_large !== imagen.url_imagen) {
            console.log(
              `[productsService] 🗑️ Eliminando large: ${imagen.url_large.substring(0, 60)}`,
            );
            await ImageStorageService.deleteImageByUrl(imagen.url_large);
          }

          console.log(`[productsService] ✅ Imagen y variantes eliminadas`);
        } catch (error) {
          console.error(
            `[productsService] ⚠️ Error al eliminar imagen:`,
            error,
          );
          // Continuar con la siguiente imagen
        }
      }

      // Eliminar registros de imagen_productos
      const { error: errorDeleteImagenes } = await supabaseAdmin
        .from("imagen_productos")
        .delete()
        .eq("id_producto", productId);

      if (errorDeleteImagenes) {
        logger.error("Error en operaci�n");
      } else {
        console.log(
          `[productsService] ✅ ${imagenesProducto.length} imágenes eliminadas de BD`,
        );
      }
    }

    // 3. Eliminar etiquetas del producto
    const { error: errorDeleteEtiquetas } = await supabaseAdmin
      .from("etiqueta_producto")
      .delete()
      .eq("producto_id", productId);

    if (errorDeleteEtiquetas) {
      logger.error("Error en operaci�n");
    } else {
      // Logs removidos para rendimiento
    }

    // 4. Eliminar características del producto
    const { error: errorDeleteCaracteristicas } = await supabaseAdmin
      .from("caracteristicas")
      .delete()
      .eq("producto_id", productId);

    if (errorDeleteCaracteristicas) {
      logger.error("Error en operaci�n");
    } else {
      // Logs removidos para rendimiento
    }

    // 5. Eliminar estadísticas históricas del producto
    const { error: errorDeleteEstadisticas } = await supabaseAdmin
      .from("estadisticas_diarias")
      .delete()
      .eq("producto_id", productId);

    if (errorDeleteEstadisticas) {
      logger.error("Error en operaci�n");
    } else {
      // Logs removidos para rendimiento
    }

    // 6. Eliminar valoraciones del producto
    const { error: errorDeleteValoraciones } = await supabaseAdmin
      .from("valoracion_producto")
      .delete()
      .eq("producto_id", productId);

    if (errorDeleteValoraciones) {
      logger.error("Error en operaci�n");
    } else {
      // Logs removidos para rendimiento
    }

    // 7. Eliminar favoritos del producto
    const { error: errorDeleteFavoritos } = await supabaseAdmin
      .from("producto_favorito")
      .delete()
      .eq("producto_id", productId);

    if (errorDeleteFavoritos) {
      logger.error("Error en operaci�n");
    } else {
      // Logs removidos para rendimiento
    }

    // 8. Eliminar producto principal
    const { error: errorDeleteProducto } = await supabaseAdmin
      .from("producto")
      .delete()
      .eq("id", productId);

    if (errorDeleteProducto) {
      logger.error("Error en operaci�n");
      throw new Error(
        `Error al eliminar producto: ${errorDeleteProducto.message}`,
      );
    }

    // Logs removidos para rendimiento

    return {
      success: true,
      message: `Producto "${productoExistente.nombre}" eliminado exitosamente`,
      productId: productId,
    };
  } catch (error) {
    logger.error("Error en operaci�n");
    throw error;
  }
}

// =========================================
// EXPORTACIONES
// =========================================

export default {
  fetchComplete: fetchProductComplete,
  createComplete: createProductComplete,
  update: updateProductComplete,
  delete: deleteProductComplete,
};
