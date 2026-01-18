/**
 * API Route: /api/admin/productos
 * 
 * Endpoint para crear productos desde el panel de administración.
 * Maneja subida de imágenes a Contabo y guarda en Supabase.
 */

import { createClient } from '@supabase/supabase-js';
import formidable from 'formidable';
import fs from 'fs';
import path from 'path';

// Cliente admin de Supabase (bypasea RLS)
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
);

// Mapeo de categorías (ID string -> nombre en español)
const CATEGORY_MAPPING = {
  'technology': 'Tecnología',
  'automotive': 'Automotriz',
  'fashion': 'Moda',
  'food': 'Alimentos',
  'toys': 'Juguetería',
  'beauty': 'Belleza',
  'sports': 'Deportes',
  'home': 'Hogar',
  'health': 'Salud',
  'services': 'Servicios',
  'professional': 'Profesionales'
};

export const config = {
  api: {
    bodyParser: false, // Necesario para procesar FormData
  },
};

export default async function handler(req, res) {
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

    console.log('2. Datos recibidos:', {
      fields: Object.keys(fields).reduce((acc, key) => {
        acc[key] = fields[key];
        return acc;
      }, {}),
      filesCount: Object.keys(files).length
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

    console.log('4. Datos del producto extraídos:', productData);

    // Validaciones básicas
    if (!productData.nombre || !productData.precio_base || !productData.cantidad || !categoriaString || !productData.tienda_id) {
      console.error('5. VALIDACIÓN FALLIDA - Faltan campos requeridos');
      return res.status(400).json({ error: 'Faltan campos requeridos' });
    }

    console.log('5. Validación básica OK');

    // 1. Obtener o crear la categoría
    const categoriaNombre = CATEGORY_MAPPING[categoriaString] || categoriaString;
    
    console.log('6. Buscando categoría:', { categoriaString, categoriaNombre });
    
    // Buscar si la categoría existe
    let { data: categoriaExistente, error: categoriaSearchError } = await supabaseAdmin
      .from('categoria')
      .select('id')
      .eq('nombre', categoriaNombre)
      .eq('activa', true)
      .limit(1)
      .single();

    console.log('7. Resultado búsqueda categoría:', { 
      encontrada: !!categoriaExistente, 
      categoriaId: categoriaExistente?.id,
      error: categoriaSearchError?.message 
    });

    let categoriaId;
    
    if (categoriaSearchError && categoriaSearchError.code !== 'PGRST116') {
      // Error diferente a "no encontrado"
      console.error('8. ERROR al buscar categoría:', categoriaSearchError);
      return res.status(500).json({ 
        error: 'Error al verificar categoría',
        details: categoriaSearchError.message 
      });
    }

    if (categoriaExistente) {
      categoriaId = categoriaExistente.id;
      console.log('8. Categoría existente encontrada, ID:', categoriaId);
    } else {
      // Crear nueva categoría
      console.log('8. Categoría no existe, creando nueva...');
      const { data: nuevaCategoria, error: categoriaCreateError } = await supabaseAdmin
        .from('categoria')
        .insert([{
          nombre: categoriaNombre,
          descripcion: `Categoría de ${categoriaNombre}`,
          activa: true
        }])
        .select('id')
        .single();

      console.log('9. Resultado creación categoría:', { 
        creada: !!nuevaCategoria, 
        categoriaId: nuevaCategoria?.id,
        error: categoriaCreateError?.message 
      });

      if (categoriaCreateError) {
        console.error('ERROR al crear categoría:', categoriaCreateError);
        return res.status(500).json({ 
          error: 'Error al crear categoría',
          details: categoriaCreateError.message 
        });
      }

      categoriaId = nuevaCategoria.id;
    }

    // Agregar categoria_id al productData
    productData.categoria_id = categoriaId;
    
    console.log('10. Datos finales del producto a insertar:', productData);

    // 2. Insertar producto en Supabase
    console.log('11. Insertando producto en Supabase...');
    const { data: producto, error: productoError } = await supabaseAdmin
      .from('producto')
      .insert([productData])
      .select()
      .single();

    if (productoError) {
      console.error('12. ERROR al insertar producto:', productoError);
      return res.status(500).json({ 
        error: 'Error al crear producto en BD',
        details: productoError.message,
        code: productoError.code
      });
    }

    console.log('12. Producto insertado exitosamente:', { 
      id: producto.id, 
      nombre: producto.nombre 
    });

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
          
          // Por ahora guardar localmente (puedes cambiar a Contabo después)
          const publicPath = path.join(process.cwd(), 'public', 'uploads', 'productos');
          
          // Crear directorio si no existe
          if (!fs.existsSync(publicPath)) {
            fs.mkdirSync(publicPath, { recursive: true });
          }
          
          const filePath = path.join(publicPath, fileName);
          fs.writeFileSync(filePath, fileBuffer);
          
          const url_imagen = `/uploads/productos/${fileName}`;
          
          // Insertar referencia de imagen en BD
          const { data: imagen, error: imagenError } = await supabaseAdmin
            .from('imagen_productos')
            .insert([{
              id_producto: producto.id,
              url_imagen: url_imagen,
              tipo_imagen: i === 0 ? 'principal' : 'adicional',
              orden: i + 1,
              activa: true,
              alt_text: `${productData.nombre} - Imagen ${i + 1}`
            }])
            .select()
            .single();

          if (imagenError) {
            console.error(`15.${i + 1}. ERROR al insertar imagen en BD:`, imagenError);
          } else {
            console.log(`15.${i + 1}. Imagen guardada exitosamente:`, imagen.id);
            imagenesSubidas.push(imagen);
          }
          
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
    const caracteristicasInsertadas = [];
    if (fields.caracteristicas && fields.caracteristicas[0]) {
      try {
        const caracteristicas = JSON.parse(fields.caracteristicas[0]);
        console.log('18. Procesando características:', caracteristicas.length);
        
        if (caracteristicas.length > 0) {
          const caracteristicasData = caracteristicas.map(c => ({
            producto_id: producto.id,
            nombre: c.nombre,
            valor: c.valor,
            unidad: c.unidad || null
          }));

          const { data: caracteristicasResult, error: caracteristicasError } = await supabaseAdmin
            .from('caracteristicas')
            .insert(caracteristicasData)
            .select();

          if (caracteristicasError) {
            console.error('19. ERROR al insertar características:', caracteristicasError);
          } else {
            console.log('19. Características insertadas:', caracteristicasResult.length);
            caracteristicasInsertadas.push(...caracteristicasResult);
          }
        }
      } catch (error) {
        console.error('ERROR al procesar características:', error);
      }
    }

    // 5. Procesar etiquetas
    const etiquetasInsertadas = [];
    if (fields.etiquetas && fields.etiquetas[0]) {
      try {
        const etiquetas = JSON.parse(fields.etiquetas[0]);
        console.log('20. Procesando etiquetas:', etiquetas.length);
        
        if (etiquetas.length > 0) {
          const etiquetasData = etiquetas.map(e => ({
            producto_id: producto.id,
            nombre: e.nombre,
            icono: e.icono || null,
            color: e.color || '#8b5cf6'
          }));

          const { data: etiquetasResult, error: etiquetasError } = await supabaseAdmin
            .from('etiqueta_producto')
            .insert(etiquetasData)
            .select();

          if (etiquetasError) {
            console.error('21. ERROR al insertar etiquetas:', etiquetasError);
          } else {
            console.log('21. Etiquetas insertadas:', etiquetasResult.length);
            etiquetasInsertadas.push(...etiquetasResult);
          }
        }
      } catch (error) {
        console.error('ERROR al procesar etiquetas:', error);
      }
    }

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
    console.error('Tipo de error:', error.constructor.name);
    console.error('Mensaje:', error.message);
    console.error('Stack:', error.stack);
    console.error('==============================================\n');
    
    return res.status(500).json({ 
      error: 'Error interno del servidor',
      details: error.message 
    });
  }
}
