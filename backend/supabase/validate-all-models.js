/**
 * =========================================
 * TEST COMPLETO: VALIDACIÓN DE MODELOS
 * =========================================
 * 
 * Este script verifica que TODOS los modelos tengan las columnas
 * correctas comparándolas con la estructura real de Supabase.
 * 
 * Ejecutar: node backend/supabase/validate-all-models.js
 */

import { supabaseAdmin } from './config/supabase.client.config.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// =========================================
// MAPEO DE MODELOS Y TABLAS
// =========================================

const MODELS_TO_TEST = [
  {
    name: 'Product',
    path: './models/producto/Product.model.js',
    tableName: 'producto'
  },
  {
    name: 'Caracteristicas',
    path: './models/producto/Caracteristicas.model.js',
    tableName: 'caracteristicas'
  },
  {
    name: 'Store',
    path: './models/tienda/Store.model.js',
    tableName: 'tienda'
  },
  {
    name: 'Usuario',
    path: './models/usuario/Usuario.model.js',
    tableName: 'usuario'
  },
  {
    name: 'ValoracionProducto',
    path: './models/valoraciones/ValoracionProducto.model.js',
    tableName: 'valoracion_producto'
  },
  {
    name: 'EtiquetaProducto',
    path: './models/etiquetas/EtiquetaProducto.model.js',
    tableName: 'etiqueta_producto'
  },
  {
    name: 'EtiquetaTienda',
    path: './models/etiquetas/EtiquetaTienda.model.js',
    tableName: 'etiqueta_tienda'
  },
  {
    name: 'Horario',
    path: './models/horario/Horario.model.js',
    tableName: 'horario'
  },
  {
    name: 'ImagenTienda',
    path: './models/imagenes/ImagenTienda.model.js',
    tableName: 'imagen_tienda'
  },
  {
    name: 'ImagenProductos',
    path: './models/imagenes/ImagenProductos.model.js',
    tableName: 'imagen_productos'
  },
  {
    name: 'ImagenPlazoleta',
    path: './models/imagenes/ImagenPlazoleta.model.js',
    tableName: 'imagen_plazoleta'
  },
  {
    name: 'Plazoleta',
    path: './models/plazoleta/Plazoleta.model.js',
    tableName: 'plazoleta'
  },
  {
    name: 'Categoria',
    path: './models/categoria/Categoria.model.js',
    tableName: 'categoria'
  }
];

// =========================================
// FUNCIÓN: OBTENER ID VÁLIDO PARA FK
// =========================================

async function getValidForeignKeyId(tableName) {
  try {
    // Intentar obtener el primer registro de la tabla referenciada
    const { data, error } = await supabaseAdmin
      .from(tableName)
      .select('id')
      .limit(1);
    
    if (data && data.length > 0) {
      return data[0].id;
    }
    
    return null;
  } catch (err) {
    return null;
  }
}

// =========================================
// FUNCIÓN: OBTENER COLUMNAS REALES
// =========================================

async function getRealColumns(tableName) {
  try {
    // Hacer INSERT vacío para descubrir columnas
    const { error } = await supabaseAdmin
      .from(tableName)
      .insert({})
      .select();
    
    if (error && error.message.includes('null value in column')) {
      // Extraer nombre de columna del error
      const match = error.message.match(/column "([^"]+)"/);
      if (match) {
        // Es una columna requerida
        return await getColumnsBySelect(tableName);
      }
    }
    
    return await getColumnsBySelect(tableName);
    
  } catch (err) {
    return await getColumnsBySelect(tableName);
  }
}

async function getColumnsBySelect(tableName) {
  // Intentar SELECT * para descubrir columnas
  const { data, error } = await supabaseAdmin
    .from(tableName)
    .select('*')
    .limit(1);
  
  if (error) {
    throw new Error(`No se pudo consultar ${tableName}: ${error.message}`);
  }
  
  if (data && data.length > 0) {
    return Object.keys(data[0]);
  }
  
  // Si la tabla está vacía, insertar registro temporal
  return await discoverColumnsByInsert(tableName);
}

async function discoverColumnsByInsert(tableName) {
  // Estrategia: intentar múltiples veces con datos dummy
  const testData = {};
  let attempts = 0;
  const maxAttempts = 10;
  const discoveredColumns = [];
  
  while (attempts < maxAttempts) {
    const { data, error } = await supabaseAdmin
      .from(tableName)
      .insert(testData)
      .select();
    
    if (error) {
      // Extraer columna faltante del error
      const match = error.message.match(/column "([^"]+)"/);
      
      if (match) {
        const requiredColumn = match[1];
        discoveredColumns.push(requiredColumn);
        
        // Agregar valor dummy según el tipo de columna
        if (requiredColumn.includes('_id') || requiredColumn === 'tienda_id' || requiredColumn === 'producto_id') {
          // Es un foreign key, intentar obtener un ID válido
          const refTable = requiredColumn.replace('_id', '').replace('id_', '');
          const validId = await getValidForeignKeyId(refTable);
          testData[requiredColumn] = validId || 1;
        } else if (requiredColumn === 'calificacion' || requiredColumn === 'puntuacion') {
          // Calificación tipo smallint (1-5)
          testData[requiredColumn] = 5;
        } else if (requiredColumn === 'nombre' || requiredColumn.includes('descripcion') || requiredColumn === 'comentario') {
          testData[requiredColumn] = 'test';
        } else if (requiredColumn.includes('precio') || requiredColumn.includes('cantidad')) {
          testData[requiredColumn] = 0;
        } else if (requiredColumn.includes('fecha')) {
          testData[requiredColumn] = new Date().toISOString();
        } else if (requiredColumn.includes('activ') || requiredColumn.includes('cerrado')) {
          testData[requiredColumn] = false;
        } else {
          // Por defecto, usar string vacío
          testData[requiredColumn] = 'test';
        }
        
        attempts++;
        continue; // Intentar de nuevo
      } else {
        // Error diferente, no podemos continuar
        throw new Error(`No se pudo descubrir columnas de ${tableName}: ${error.message}`);
      }
    }
    
    // ¡Éxito! Se insertó el registro
    if (data && data.length > 0) {
      const columns = Object.keys(data[0]);
      
      // Limpiar registro temporal
      await supabaseAdmin
        .from(tableName)
        .delete()
        .eq('id', data[0].id || data[0].id_horario);
      
      return columns;
    }
    
    break;
  }
  
  throw new Error(`No se pudo descubrir columnas de ${tableName} después de ${attempts} intentos`);
}

// =========================================
// FUNCIÓN: EXTRAER COLUMNAS DEL MODELO
// =========================================

async function getModelColumns(modelPath) {
  try {
    const module = await import(modelPath);
    
    // Buscar objeto con sufijo _COLUMNS
    const columnsKey = Object.keys(module).find(key => key.endsWith('_COLUMNS'));
    
    if (!columnsKey) {
      return { found: false, columns: [] };
    }
    
    const columnsObj = module[columnsKey];
    const columns = Object.values(columnsObj);
    
    return { found: true, columns };
    
  } catch (err) {
    return { found: false, error: err.message };
  }
}

// =========================================
// FUNCIÓN: COMPARAR COLUMNAS
// =========================================

function compareColumns(modelColumns, realColumns) {
  const modelSet = new Set(modelColumns);
  const realSet = new Set(realColumns);
  
  // Columnas en el modelo que NO existen en la tabla real
  const notInDB = modelColumns.filter(col => !realSet.has(col));
  
  // Columnas en la tabla real que NO están en el modelo
  const notInModel = realColumns.filter(col => !modelSet.has(col));
  
  const isValid = notInDB.length === 0 && notInModel.length === 0;
  
  return {
    isValid,
    notInDB,
    notInModel,
    modelColumns,
    realColumns
  };
}

// =========================================
// FUNCIÓN PRINCIPAL: VALIDAR TODOS
// =========================================

async function validateAllModels() {
  console.log('🔍 VALIDACIÓN COMPLETA DE MODELOS\n');
  console.log('='.repeat(70));
  console.log('\n');
  
  const results = [];
  let totalErrors = 0;
  
  for (const model of MODELS_TO_TEST) {
    console.log(`\n📋 Validando: ${model.name} (${model.tableName})`);
    console.log('-'.repeat(70));
    
    try {
      // 1. Obtener columnas del modelo
      const modelInfo = await getModelColumns(model.path);
      
      if (!modelInfo.found) {
        console.log(`❌ No se encontró objeto *_COLUMNS en ${model.name}`);
        if (modelInfo.error) {
          console.log(`   Error: ${modelInfo.error}`);
        }
        totalErrors++;
        results.push({
          model: model.name,
          table: model.tableName,
          status: 'error',
          message: 'No se encontró objeto de columnas'
        });
        continue;
      }
      
      // 2. Obtener columnas reales de Supabase
      console.log('   Consultando tabla en Supabase...');
      const realColumns = await getRealColumns(model.tableName);
      
      // 3. Comparar
      const comparison = compareColumns(modelInfo.columns, realColumns);
      
      if (comparison.isValid) {
        console.log('   ✅ VÁLIDO - Todas las columnas coinciden');
        console.log(`   Columnas: ${comparison.realColumns.join(', ')}`);
        
        results.push({
          model: model.name,
          table: model.tableName,
          status: 'valid',
          columnsCount: realColumns.length
        });
      } else {
        console.log('   ❌ INVÁLIDO - Discrepancias encontradas:');
        
        if (comparison.notInDB.length > 0) {
          console.log(`   ⚠️  En modelo pero NO en BD: ${comparison.notInDB.join(', ')}`);
        }
        
        if (comparison.notInModel.length > 0) {
          console.log(`   ⚠️  En BD pero NO en modelo: ${comparison.notInModel.join(', ')}`);
        }
        
        console.log(`\n   📊 Comparación:`);
        console.log(`   Modelo: ${comparison.modelColumns.join(', ')}`);
        console.log(`   BD:     ${comparison.realColumns.join(', ')}`);
        
        totalErrors++;
        
        results.push({
          model: model.name,
          table: model.tableName,
          status: 'invalid',
          notInDB: comparison.notInDB,
          notInModel: comparison.notInModel,
          modelColumns: comparison.modelColumns,
          realColumns: comparison.realColumns
        });
      }
      
    } catch (err) {
      console.log(`   ❌ ERROR: ${err.message}`);
      totalErrors++;
      
      results.push({
        model: model.name,
        table: model.tableName,
        status: 'error',
        error: err.message
      });
    }
  }
  
  // =========================================
  // RESUMEN FINAL
  // =========================================
  
  console.log('\n');
  console.log('='.repeat(70));
  console.log('📊 RESUMEN FINAL');
  console.log('='.repeat(70));
  console.log('\n');
  
  const validCount = results.filter(r => r.status === 'valid').length;
  const invalidCount = results.filter(r => r.status === 'invalid').length;
  const errorCount = results.filter(r => r.status === 'error').length;
  
  console.log(`Total de modelos: ${MODELS_TO_TEST.length}`);
  console.log(`✅ Válidos: ${validCount}`);
  console.log(`❌ Inválidos: ${invalidCount}`);
  console.log(`⚠️  Errores: ${errorCount}`);
  console.log('');
  
  if (invalidCount > 0) {
    console.log('🔧 MODELOS QUE REQUIEREN CORRECCIÓN:\n');
    
    results
      .filter(r => r.status === 'invalid')
      .forEach(r => {
        console.log(`\n📝 ${r.model} (${r.table}):`);
        
        if (r.notInDB.length > 0) {
          console.log(`   Eliminar del modelo: ${r.notInDB.join(', ')}`);
        }
        
        if (r.notInModel.length > 0) {
          console.log(`   Agregar al modelo: ${r.notInModel.join(', ')}`);
        }
      });
  }
  
  if (errorCount > 0) {
    console.log('\n⚠️  ERRORES ENCONTRADOS:\n');
    
    results
      .filter(r => r.status === 'error')
      .forEach(r => {
        console.log(`   ${r.model}: ${r.error || r.message}`);
      });
  }
  
  console.log('\n');
  console.log('='.repeat(70));
  
  if (totalErrors === 0) {
    console.log('🎉 ¡TODOS LOS MODELOS ESTÁN CORRECTOS!');
  } else {
    console.log(`⚠️  Se encontraron ${totalErrors} problemas que deben corregirse`);
  }
  
  console.log('='.repeat(70));
  console.log('\n');
  
  process.exit(totalErrors > 0 ? 1 : 0);
}

// =========================================
// EJECUTAR VALIDACIÓN
// =========================================

validateAllModels().catch(err => {
  console.error('💥 Error fatal:', err);
  process.exit(1);
});
