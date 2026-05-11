/**
 * API Route: /api/admin/productos
 * 
 * Endpoint PROTEGIDO para crear productos desde el panel de administración.
 * Solo accesible por usuarios con rol admin.
 * Maneja subida de imágenes al storage activo y guarda en Supabase.
 */

import { requireAdmin } from "@/pages/api/_middleware/auth.js";
import formidable from 'formidable';
import fs from 'fs';
import path from 'path';
import { createAdminProductUseCase } from '@/features/legacy-api/application/use-cases/create-admin-product.use-case.js';

// Ya no usamos mapeo hardcodeado, las plazoletas crean categorías con su propio nombre
// El trigger de la BD sincroniza automáticamente plazoleta.nombre → categoria.nombre

export const config = {
  api: {
    bodyParser: false, // Necesario para procesar FormData
  },
};

async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  console.log('=== INICIO CREACIÓN DE PRODUCTO ===');

  try {
    // Parsear FormData
    const form = formidable({ 
      multiples: true, 
      maxFileSize: 5 * 1024 * 1024, // 5MB por archivo
      maxTotalFileSize: 25 * 1024 * 1024 // 25MB total
    });
    
    console.log('1. Parseando FormData...');
    const [fields, files] = await new Promise((resolve, reject) => {
      form.parse(req, (err, fields, files) => {
        if (err) reject(err);
        resolve([fields, files]);
      });
    });

    // Extraer datos del producto
    const categoriaString = fields.categoria_id[0]; // 'technology', 'food', etc.
    
    console.log('3. Categoría recibida:', categoriaString);
    
    const productData = {
      nombre: fields.nombre[0],
      descripcion: fields.descripcion?.[0] || '',
      precio_base: parseFloat(fields.precio_base[0]),
      cantidad: parseInt(fields.cantidad[0]),
      tienda_id: parseInt(fields.tienda_id[0]),
      calificacion_promedio: parseFloat(fields.calificacion_promedio?.[0] || 0),
      total_valoracion: parseInt(fields.total_valoracion?.[0] || 0),
      estado_producto: fields.estado_producto[0]
    };

    // Validaciones básicas
    if (!productData.nombre || !productData.precio_base || !productData.cantidad || !categoriaString || !productData.tienda_id) {
      console.error('5. VALIDACIÓN FALLIDA - Faltan campos requeridos');
      return res.status(400).json({ error: 'Faltan campos requeridos' });
    }

    console.log('5. Validación básica OK');

    const imageRows = [];

    // 3. Procesar y subir imágenes
    const totalImagenes = parseInt(fields.total_imagenes[0]);
    const imagenesSubidas = [];

    console.log('13. Procesando imágenes:', { totalImagenes });

    for (let i = 0; i < totalImagenes; i++) {
      const imageFile = files[`imagen_${i}`];
      
      if (imageFile && imageFile[0]) {
        const file = imageFile[0];
        
        console.log(`14.${i + 1}. Procesando imagen ${i + 1}:`, {
          nombre: file.originalFilename,
          tamaño: file.size
        });
        
        try {
          // Leer archivo
          const fileBuffer = fs.readFileSync(file.filepath);
          const fileName = `producto_${producto.id}_${i + 1}_${Date.now()}${path.extname(file.originalFilename || '.jpg')}`;
          
          // Por ahora guardar localmente (puedes cambiar de proveedor después)
          const publicPath = path.join(process.cwd(), 'public', 'uploads', 'productos');
          
          // Crear directorio si no existe
          if (!fs.existsSync(publicPath)) {
            fs.mkdirSync(publicPath, { recursive: true });
          }
          
          const filePath = path.join(publicPath, fileName);
          fs.writeFileSync(filePath, fileBuffer);
          
          const url_imagen = `/uploads/productos/${fileName}`;
          
          imageRows.push({
            url_imagen,
            tipo_imagen: i === 0 ? 'principal' : 'adicional',
            orden: i + 1,
            activa: true,
            alt_text: `${productData.nombre} - Imagen ${i + 1}`
          });
          
        } catch (imgError) {
          console.error(`16.${i + 1}. ERROR al procesar imagen ${i}:`, imgError);
        }
      }
    }

    console.log('17. PRODUCTO CREADO EXITOSAMENTE:', {
      productoId: producto.id,
      nombre: producto.nombre,
      categoria_id: producto.categoria_id,
      tienda_id: producto.tienda_id,
      totalImagenes: imagenesSubidas.length
    });

    // 4. Procesar características
    const caracteristicasData = [];
    if (fields.caracteristicas && fields.caracteristicas[0]) {
      try {
        const caracteristicas = JSON.parse(fields.caracteristicas[0]);
        console.log('18. Procesando características:', caracteristicas.length);
        
        if (caracteristicas.length > 0) {
          const mappedCaracteristicas = caracteristicas.map(c => ({
            producto_id: producto.id,
            nombre: c.nombre,
            valor: c.valor,
            unidad: c.unidad || null
          }));
          caracteristicasData.push(...mappedCaracteristicas.map((item) => ({
            nombre: item.nombre,
            valor: item.valor,
            unidad: item.unidad,
          })));
        }
      } catch (error) {
        console.error('ERROR al procesar características:', error);
      }
    }

    // 5. Procesar etiquetas
    const etiquetasData = [];
    if (fields.etiquetas && fields.etiquetas[0]) {
      try {
        const etiquetas = JSON.parse(fields.etiquetas[0]);
        console.log('20. Procesando etiquetas:', etiquetas.length);
        
        if (etiquetas.length > 0) {
          const mappedEtiquetas = etiquetas.map(e => ({
            nombre: e.nombre,
            icono: e.icono || null,
            color: e.color || '#8b5cf6'
          }));
          etiquetasData.push(...mappedEtiquetas.map((item) => ({
            nombre: item.nombre,
            icono: item.icono,
            color: item.color,
          })));
        }
      } catch (error) {
        console.error('ERROR al procesar etiquetas:', error);
      }
    }

    const {
      product: producto,
      insertedImages,
      insertedFeatures,
      insertedTags,
    } = await createAdminProductUseCase({
      categoryName: categoriaString,
      productData,
      imageRows,
      featureRows: caracteristicasData,
      tagRows: etiquetasData,
    });

    imagenesSubidas.push(...insertedImages);
    const caracteristicasInsertadas = insertedFeatures;
    const etiquetasInsertadas = insertedTags;

    console.log('=== FIN CREACIÓN DE PRODUCTO ===\n');

    return res.status(200).json({
      success: true,
      message: 'Producto creado exitosamente',
      productoId: producto.id,
      producto: producto,
      imagenes: imagenesSubidas.length,
      caracteristicas: caracteristicasInsertadas.length,
      etiquetas: etiquetasInsertadas.length
    });

  } catch (error) {
    console.error('=== ERROR GENERAL EN /api/admin/productos ===');
    console.error('Tipo de error:', error.constructor?.name || 'Error');
    console.error('Error:', error);
    console.error('==============================================\n');
    
    return res.status(500).json({ 
      error: 'Error interno del servidor',
      message: 'Error al procesar la solicitud'
    });
  }
}

// Exportar handler protegido con middleware requireAdmin
export default requireAdmin(handler);
