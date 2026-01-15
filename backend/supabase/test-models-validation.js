/**
 * =========================================
 * TEST DE VALIDACIÓN DE MODELOS Y ESQUEMA
 * =========================================
 * 
 * Script para verificar que:
 * 1. Todos los campos de los modelos coinciden con la BD de Supabase
 * 2. Las referencias entre tablas están correctamente configuradas
 * 3. No hay campos faltantes o incorrectos
 * 
 * @author Comercio en Santander
 * @created 2026-01-15
 */

import { supabaseAdmin } from './config/database.connection.config.js';

// Importar todos los modelos
import StoreModel, { STORE_COLUMNS, TABLE_NAME as STORE_TABLE } from './models/Store.model.js';
import ProductModel, { PRODUCT_COLUMNS, TABLE_NAME as PRODUCT_TABLE } from './models/Product.model.js';
import UsuarioModel, { USUARIO_COLUMNS, TABLE_NAME as USUARIO_TABLE } from './models/Usuario.model.js';
import CategoriaModel, { CATEGORIA_COLUMNS, TABLE_NAME as CATEGORIA_TABLE } from './models/Categoria.model.js';
import HorarioModel, { HORARIO_COLUMNS, TABLE_NAME as HORARIO_TABLE } from './models/Horario.model.js';
import PlazoletaModel, { PLAZOLETA_COLUMNS, TABLE_NAME as PLAZOLETA_TABLE } from './models/Plazoleta.model.js';

console.log('🔍 Iniciando validación de modelos y esquema de base de datos...\n');
console.log('═'.repeat(70));
console.log('  VALIDACIÓN DE MODELOS Y ESQUEMA DE BASE DE DATOS');
console.log('═'.repeat(70));

// =========================================
// CONFIGURACIÓN DE MODELOS A VALIDAR
// =========================================

const MODELS_CONFIG = [
  {
    name: 'Store (Tienda)',
    table: STORE_TABLE,
    columns: STORE_COLUMNS,
    model: StoreModel,
    references: [
      { column: 'id_propietario', referencesTable: 'usuario', referencesColumn: 'id' },
      { column: 'id_ubicacion', referencesTable: 'plazoleta', referencesColumn: 'id' }
    ]
  },
  {
    name: 'Product (Producto)',
    table: PRODUCT_TABLE,
    columns: PRODUCT_COLUMNS,
    model: ProductModel,
    references: [
      { column: 'tienda_id', referencesTable: 'tienda', referencesColumn: 'id' },
      { column: 'categoria_id', referencesTable: 'categoria', referencesColumn: 'id' }
    ]
  },
  {
    name: 'Usuario',
    table: USUARIO_TABLE,
    columns: USUARIO_COLUMNS,
    model: UsuarioModel,
    references: []
  },
  {
    name: 'Categoria',
    table: CATEGORIA_TABLE,
    columns: CATEGORIA_COLUMNS,
    model: CategoriaModel,
    references: []
  },
  {
    name: 'Horario',
    table: HORARIO_TABLE,
    columns: HORARIO_COLUMNS,
    model: HorarioModel,
    references: [
      { column: 'tienda_id', referencesTable: 'tienda', referencesColumn: 'id' }
    ]
  },
  {
    name: 'Plazoleta',
    table: PLAZOLETA_TABLE,
    columns: PLAZOLETA_COLUMNS,
    model: PlazoletaModel,
    references: []
  }
];

// =========================================
// FUNCIONES DE VALIDACIÓN
// =========================================

/**
 * Obtener la estructura real de una tabla desde Supabase
 */
async function getTableStructure(tableName) {
  try {
    const { data, error } = await supabaseAdmin
      .from(tableName)
      .select('*')
      .limit(1);

    if (error) {
      // Si la tabla está vacía, intentar hacer una consulta sin datos
      const { error: emptyError } = await supabaseAdmin
        .from(tableName)
        .select('*')
        .limit(0);
      
      if (emptyError) {
        throw new Error(`No se puede acceder a la tabla: ${emptyError.message}`);
      }
      
      return { columns: [], isEmpty: true };
    }

    if (data && data.length > 0) {
      const columns = Object.keys(data[0]);
      return { columns, isEmpty: false, sampleData: data[0] };
    }

    return { columns: [], isEmpty: true };
  } catch (error) {
    throw error;
  }
}

/**
 * Validar que los campos del modelo coinciden con la BD
 */
function validateModelColumns(modelColumns, dbColumns, modelName) {
  const results = {
    valid: true,
    errors: [],
    warnings: [],
    columnCount: { model: 0, db: dbColumns.length }
  };

  // Obtener columnas definidas en el modelo
  const modelColumnNames = Object.values(modelColumns);
  results.columnCount.model = modelColumnNames.length;

  // Verificar columnas del modelo que no existen en la BD
  for (const [key, columnName] of Object.entries(modelColumns)) {
    if (!dbColumns.includes(columnName)) {
      results.errors.push(`❌ Columna '${columnName}' (${key}) definida en el modelo pero NO existe en la BD`);
      results.valid = false;
    }
  }

  // Verificar columnas de la BD que no están en el modelo
  for (const dbColumn of dbColumns) {
    if (!modelColumnNames.includes(dbColumn)) {
      results.warnings.push(`⚠️  Columna '${dbColumn}' existe en la BD pero NO está definida en el modelo`);
    }
  }

  return results;
}

/**
 * Validar que las referencias entre tablas son correctas
 */
async function validateReferences(references, tableName) {
  const results = {
    valid: true,
    errors: [],
    success: []
  };

  for (const ref of references) {
    try {
      // Verificar que la tabla referenciada existe
      const { error: tableError } = await supabaseAdmin
        .from(ref.referencesTable)
        .select(ref.referencesColumn)
        .limit(1);

      if (tableError) {
        results.errors.push(
          `❌ Referencia inválida: ${ref.column} → ${ref.referencesTable}.${ref.referencesColumn} (${tableError.message})`
        );
        results.valid = false;
      } else {
        results.success.push(
          `✅ ${ref.column} → ${ref.referencesTable}.${ref.referencesColumn}`
        );
      }
    } catch (error) {
      results.errors.push(
        `❌ Error al validar referencia ${ref.column}: ${error.message}`
      );
      results.valid = false;
    }
  }

  return results;
}

/**
 * Probar las operaciones básicas del modelo
 */
async function testModelOperations(model, tableName) {
  const results = {
    valid: true,
    tests: []
  };

  try {
    // Test 1: getAll()
    const allData = await model.getAll();
    results.tests.push(`✅ getAll() - Retornó ${allData.length} registros`);
  } catch (error) {
    results.tests.push(`❌ getAll() - Error: ${error.message}`);
    results.valid = false;
  }

  try {
    // Test 2: getById() con ID inexistente
    const singleData = await model.getById(999999);
    if (singleData === null) {
      results.tests.push(`✅ getById() - Maneja correctamente IDs inexistentes`);
    }
  } catch (error) {
    // Es normal que falle si no hay datos
    results.tests.push(`⚠️  getById() - ${error.message}`);
  }

  return results;
}

// =========================================
// EJECUTAR VALIDACIONES
// =========================================

async function runValidation() {
  let totalErrors = 0;
  let totalWarnings = 0;
  let modelsValidated = 0;

  for (const config of MODELS_CONFIG) {
    console.log(`\n${'▀'.repeat(70)}`);
    console.log(`📋 Modelo: ${config.name}`);
    console.log(`   Tabla: ${config.table}`);
    console.log('─'.repeat(70));

    try {
      // 1. Obtener estructura de la BD
      console.log('\n🔍 Consultando estructura en Supabase...');
      const dbStructure = await getTableStructure(config.table);
      
      if (dbStructure.isEmpty) {
        console.log('   ⚠️  Tabla vacía (no se pueden inferir todos los tipos de datos)');
      } else {
        console.log(`   ✅ Tabla consultada exitosamente (${dbStructure.columns.length} columnas)`);
      }

      // 2. Validar columnas del modelo vs BD
      console.log('\n📊 Validando columnas del modelo...');
      const columnValidation = validateModelColumns(
        config.columns,
        dbStructure.columns,
        config.name
      );

      console.log(`   Columnas en modelo: ${columnValidation.columnCount.model}`);
      console.log(`   Columnas en BD: ${columnValidation.columnCount.db}`);

      if (columnValidation.errors.length > 0) {
        console.log('\n   ❌ ERRORES ENCONTRADOS:');
        columnValidation.errors.forEach(err => console.log(`      ${err}`));
        totalErrors += columnValidation.errors.length;
      }

      if (columnValidation.warnings.length > 0) {
        console.log('\n   ⚠️  ADVERTENCIAS:');
        columnValidation.warnings.forEach(warn => console.log(`      ${warn}`));
        totalWarnings += columnValidation.warnings.length;
      }

      if (columnValidation.errors.length === 0 && columnValidation.warnings.length === 0) {
        console.log('   ✅ Todas las columnas coinciden correctamente');
      }

      // 3. Validar referencias
      if (config.references.length > 0) {
        console.log('\n🔗 Validando referencias a otras tablas...');
        const refValidation = await validateReferences(config.references, config.table);
        
        if (refValidation.success.length > 0) {
          refValidation.success.forEach(msg => console.log(`   ${msg}`));
        }

        if (refValidation.errors.length > 0) {
          console.log('\n   ❌ ERRORES EN REFERENCIAS:');
          refValidation.errors.forEach(err => console.log(`      ${err}`));
          totalErrors += refValidation.errors.length;
        }
      } else {
        console.log('\n🔗 Sin referencias a otras tablas');
      }

      // 4. Probar operaciones del modelo
      console.log('\n🧪 Probando operaciones del modelo...');
      const operationsTest = await testModelOperations(config.model, config.table);
      operationsTest.tests.forEach(test => console.log(`   ${test}`));

      if (!operationsTest.valid) {
        totalErrors++;
      }

      modelsValidated++;

    } catch (error) {
      console.error(`\n   ❌ ERROR CRÍTICO: ${error.message}`);
      totalErrors++;
    }
  }

  // =========================================
  // RESUMEN FINAL
  // =========================================

  console.log('\n' + '═'.repeat(70));
  console.log('  RESUMEN DE VALIDACIÓN');
  console.log('═'.repeat(70));
  console.log(`\n📊 Modelos validados: ${modelsValidated}/${MODELS_CONFIG.length}`);
  console.log(`❌ Total de errores: ${totalErrors}`);
  console.log(`⚠️  Total de advertencias: ${totalWarnings}`);

  if (totalErrors === 0) {
    console.log('\n✅ ¡VALIDACIÓN EXITOSA! Todos los modelos están correctamente configurados.');
  } else {
    console.log('\n❌ VALIDACIÓN FALLIDA. Corrige los errores encontrados.');
  }

  if (totalWarnings > 0) {
    console.log('\n💡 Considera agregar las columnas faltantes a los modelos para tener acceso completo a todos los datos.');
  }

  console.log('\n' + '═'.repeat(70));

  process.exit(totalErrors > 0 ? 1 : 0);
}

// Ejecutar validación
runValidation().catch(error => {
  console.error('\n❌ Error fatal durante la validación:', error);
  process.exit(1);
});
