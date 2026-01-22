# 📋 GUÍA DE MIGRACIÓN SEGURA - MÓDULO DE ORGANIZACIÓN

## 🎯 OBJETIVO
Migrar de datos mockeados a base de datos real SIN perder datos existentes y SIN romper el frontend.

## 📊 ESTADO ACTUAL
- ✅ Frontend de organizaciones funcionando con datos mockeados
- ✅ Tablas de organización YA EXISTEN en la base de datos
- ✅ Backend completo desarrollado (modelos, servicios, APIs)
- ❌ Frontend aún consume datos mockeados

## 🔄 FLUJO DE MIGRACIÓN

### FASE 1: VERIFICACIÓN (5 minutos)
**Objetivo:** Confirmar estructura actual de la base de datos.

1. **Ejecutar script de verificación:**
   ```sql
   -- Copiar y pegar en Supabase SQL Editor
   \i backend/supabase/migrations/verify_organizacion_structure.sql
   ```

2. **Revisar resultados:**
   - Verificar que las tablas `organizacion` e `imagen_organizacion` existen
   - Confirmar que tienen todas las columnas requeridas
   - Verificar que los ENUMs `tipo_organizacion` y `tipo_imagen` existen
   - Revisar si hay datos existentes

3. **Resultados esperados:**
   ```
   ✅ Tabla "organizacion": EXISTE
   ✅ Tabla "imagen_organizacion": EXISTE
   ✅ Todas las columnas requeridas están presentes
   ✅ ENUMs existen
   📊 Registros en "organizacion": X
   📊 Registros en "imagen_organizacion": Y
   ```

### FASE 2: ACTUALIZACIÓN SEGURA (2 minutos)
**Objetivo:** Agregar solo lo que falta, sin modificar lo existente.

1. **Ejecutar migración segura:**
   ```sql
   -- Copiar y pegar en Supabase SQL Editor
   \i backend/supabase/migrations/update_organizacion_tables_safe.sql
   ```

2. **El script hará:**
   - ✅ Crear ENUMs si no existen
   - ✅ Agregar columnas faltantes a tablas existentes
   - ✅ Crear índices si no existen
   - ✅ Configurar RLS (Row Level Security) si no está configurado
   - ✅ Verificar relación con tabla `tienda`

3. **Resultados esperados:**
   ```
   🎉 MIGRACIÓN SEGURA COMPLETADA
   ✅ Solo se agregaron elementos faltantes
   ✅ No se sobreescribió información existente
   ✅ Se mantuvieron los datos existentes
   ```

### FASE 3: MIGRACIÓN DE DATOS (OPCIONAL - Solo si tienes datos mockeados importantes)
**Objetivo:** Migrar datos mockeados a la base de datos.

1. **Crear script de migración personalizado:**
   ```javascript
   // scripts/migrate-mock-data.js
   import { MOCK_ORGANIZATIONS, MOCK_STORES } from '../src/shared/data/organizaciones';
   import organizacionService from './backend/supabase/services/organizacion/organizacion.service.js';
   import { StoreModel } from './backend/supabase/models';

   async function migrateMockData() {
     console.log('🚀 Iniciando migración de datos mockeados...');
     
     for (const [slug, orgData] of Object.entries(MOCK_ORGANIZATIONS)) {
       console.log(`📦 Migrando organización: ${orgData.name}`);
       
       // 1. Crear organización en base de datos
       const orgDB = {
         anfitrion_id: 1, // ID del usuario administrador
         nombre: orgData.name,
         descripcion: orgData.description,
         email_anfitrion: 'admin@example.com',
         tipo: 'empresa' // Ajustar según corresponda
       };
       
       const imagenes = [
         {
           url_imagen: orgData.bannerImage,
           tipo_imagen: 'banner',
           alt: `Banner de ${orgData.name}`
         },
         {
           url_imagen: orgData.logoImage,
           tipo_imagen: 'logo',
           alt: `Logo de ${orgData.name}`
         }
       ];
       
       try {
         const orgCreada = await organizacionService.crearOrganizacionCompleta(orgDB, imagenes);
         console.log(`✅ Organización creada: ${orgCreada.name} (ID: ${orgCreada.id})`);
         
         // 2. Migrar tiendas mockeadas (si existen)
         const tiendasMock = MOCK_STORES[slug] || [];
         for (const tiendaMock of tiendasMock) {
           // Buscar o crear tienda
           // Actualizar con organizacion_id
         }
         
       } catch (error) {
         console.error(`❌ Error migrando ${orgData.name}:`, error.message);
       }
     }
     
     console.log('🎉 Migración completada');
   }
   
   migrateMockData().catch(console.error);
   ```

2. **Ejecutar migración:**
   ```bash
   node scripts/migrate-mock-data.js
   ```

### FASE 4: CONFIGURACIÓN DE TIENDAS (Si aplica)
**Objetivo:** Relacionar tiendas existentes con organizaciones.

1. **Verificar si la tabla `tienda` tiene `organizacion_id`:**
   ```sql
   SELECT column_name, data_type 
   FROM information_schema.columns 
   WHERE table_name = 'tienda' 
   AND column_name = 'organizacion_id';
   ```

2. **Si NO tiene la columna, agregarla:**
   ```sql
   ALTER TABLE public.tienda 
   ADD COLUMN IF NOT EXISTS organizacion_id bigint;
   
   ALTER TABLE public.tienda 
   ADD CONSTRAINT fk_tienda_organizacion 
   FOREIGN KEY (organizacion_id) 
   REFERENCES public.organizacion(id);
   ```

3. **Actualizar tiendas existentes:**
   ```sql
   -- Ejemplo: Asignar todas las tiendas a una organización específica
   UPDATE public.tienda 
   SET organizacion_id = 1 
   WHERE organizacion_id IS NULL;
   ```

### FASE 5: PRUEBAS (10 minutos)
**Objetivo:** Verificar que todo funciona correctamente.

1. **Probar endpoints API:**
   ```bash
   # 1. Obtener todas las organizaciones
   curl http://localhost:3000/api/organizaciones
   
   # 2. Obtener organización específica
   curl http://localhost:3000/api/organizaciones/1
   
   # 3. Obtener tiendas de organización
   curl http://localhost:3000/api/organizaciones/1/tiendas
   
   # 4. Buscar organizaciones
   curl "http://localhost:3000/api/organizaciones/search?q=comercio"
   ```

2. **Respuestas esperadas:**
   - ✅ Status 200 OK
   - ✅ Estructura de datos correcta
   - ✅ Datos reales de la base de datos

3. **Probar frontend:**
   - Visitar `http://localhost:3000/organizaciones`
   - Visitar `http://localhost:3000/organizacion/1`
   - Verificar que se muestran datos reales
   - Probar paginación de tiendas

### FASE 6: SWITCH FINAL (1 minuto)
**Objetivo:** Cambiar del modo mock al modo real.

1. **El frontend YA está configurado para:**
   - Consumir API real (`fetchOrganization`, `fetchOrganizationStores`)
   - Fallback a datos mockeados si la API falla
   - Usar variables de entorno para configuración

2. **Verificar que está funcionando:**
   - Abrir consola del navegador
   - Verificar llamadas a `/api/organizaciones/*`
   - Confirmar que no hay errores

## 🚨 POSIBLES PROBLEMAS Y SOLUCIONES

### Problema 1: "Tablas no existen"
**Solución:**
```sql
-- Ejecutar creación completa (SOLO si no hay datos importantes)
\i backend/supabase/migrations/create_organizacion_tables.sql
```

### Problema 2: "Estructura de columnas diferente"
**Solución:**
1. Verificar estructura actual con script de verificación
2. Crear script de migración personalizado:
   ```sql
   -- Ejemplo: Renombrar columna
   ALTER TABLE public.organizacion 
   RENAME COLUMN nombre_organizacion TO nombre;
   
   -- Ejemplo: Cambiar tipo de dato
   ALTER TABLE public.organizacion 
   ALTER COLUMN descripcion TYPE text;
   ```

### Problema 3: "Datos mockeados no coinciden"
**Solución:**
1. Mantener datos mockeados como fallback
2. Crear script de transformación personalizado
3. Migrar gradualmente

### Problema 4: "Permisos RLS bloquean acceso"
**Solución:**
```sql
-- Temporalmente deshabilitar RLS para pruebas
ALTER TABLE public.organizacion DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.imagen_organizacion DISABLE ROW LEVEL SECURITY;

-- Después de pruebas, habilitar con políticas correctas
ALTER TABLE public.organizacion ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.imagen_organizacion ENABLE ROW LEVEL SECURITY;
```

## 📝 CHECKLIST FINAL

### ✅ Verificación
- [ ] Tablas `organizacion` e `imagen_organizacion` existen
- [ ] Todas las columnas requeridas están presentes
- [ ] ENUMs `tipo_organizacion` y `tipo_imagen` existen
- [ ] Índices creados
- [ ] RLS configurado correctamente

### ✅ Datos
- [ ] Datos existentes preservados
- [ ] Datos mockeados migrados (si aplica)
- [ ] Tiendas relacionadas con organizaciones

### ✅ API
- [ ] Endpoint `/api/organizaciones/[id]` funciona
- [ ] Endpoint `/api/organizaciones/[id]/tiendas` funciona
- [ ] Endpoint `/api/organizaciones` funciona
- [ ] Endpoint `/api/organizaciones/search` funciona
- [ ] Respuestas en formato correcto para frontend

### ✅ Frontend
- [ ] Página `/organizaciones` carga correctamente
- [ ] Página `/organizacion/[id]` carga correctamente
- [ ] Paginación de tiendas funciona
- [ ] Imágenes se muestran correctamente
- [ ] No hay errores en consola

### ✅ Seguridad
- [ ] RLS permite lectura pública
- [ ] RLS restringe escritura a usuarios autenticados
- [ ] Foreign keys configuradas correctamente

## 🔧 CONFIGURACIÓN AVANZADA

### Variables de entorno
```env
# .env.local
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_USE_MOCK_DATA=false  # Cambiar a true para usar datos mockeados
```

### Modo desarrollo con fallback
El servicio frontend (`src/services/organizationService.js`) tiene:
- ✅ Llamadas reales a API
- ✅ Fallback a datos mockeados si API falla
- ✅ Solo en modo desarrollo (`NODE_ENV=development`)

### Monitoreo
```javascript
// Agregar en servicios para monitoreo
console.log('🔍 Organization Service Stats:', getServiceStats());
console.log('🌐 API Health:', await checkApiHealth());
```

## 📞 SOPORTE

### Si algo sale mal:
1. **Revisar logs:** Consola del navegador y servidor
2. **Verificar conexión:** Supabase → Settings → API
3. **Probar directamente:** 
   ```bash
   curl https://[project].supabase.co/rest/v1/organizacion?apikey=[anon-key]
   ```
4. **Revisar políticas RLS:** 
   ```sql
   SELECT * FROM pg_policies WHERE tablename IN ('organizacion', 'imagen_organizacion');
   ```

### Rollback plan:
1. **Revertir cambios en base de datos:** Backup previo
2. **Revertir frontend:** Cambiar `USE_MOCK_DATA=true`
3. **Mantener ambos sistemas:** API real + fallback mock

## 🎉 ÉXITO
Cuando completes esta guía, tendrás:
- ✅ Base de datos real con datos de organizaciones
- ✅ Frontend consumiendo datos reales
- ✅ Sistema resiliente con fallback a mock
- ✅ API completa documentada
- ✅ Sistema listo para producción

---

**Última actualización:** 2026-01-15  
**Tiempo estimado:** 20-30 minutos  
**Riesgo:** Bajo (migración segura, no destructiva)  
**Backup recomendado:** ✅ SIEMPRE hacer backup antes de migraciones

> 💡 **Consejo:** Ejecuta cada fase por separado y verifica antes de continuar.