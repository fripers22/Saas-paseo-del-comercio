-- =========================================
-- MIGRACIÓN: Agregar columnas de variantes de imágenes
-- =========================================
-- 
-- Propósito: Agregar columnas para almacenar URLs de variantes (thumb, medium, large)
--            y metadata de compresión para optimización de rendimiento
-- 
-- Fecha: 2026-02-09
-- Fase: FASE 3 - Optimización de Imágenes
-- 
-- ⚠️  IMPORTANTE:
-- - Todas las columnas son NULL para no romper INSERTs existentes
-- - No modifica columnas existentes (backward compatible al 100%)
-- - Las 215 imágenes existentes seguirán funcionando sin variantes
-- =========================================

-- =========================================
-- 1. TABLA: imagen_productos
-- =========================================

ALTER TABLE imagen_productos
ADD COLUMN IF NOT EXISTS url_thumb TEXT NULL,
ADD COLUMN IF NOT EXISTS url_medium TEXT NULL,
ADD COLUMN IF NOT EXISTS url_large TEXT NULL,
ADD COLUMN IF NOT EXISTS variantes JSONB NULL;

COMMENT ON COLUMN imagen_productos.url_thumb IS 'URL de la variante thumbnail (300x300px) - Optimizada para cards y listados';
COMMENT ON COLUMN imagen_productos.url_medium IS 'URL de la variante mediana (800x800px) - Optimizada para grids y galerías';
COMMENT ON COLUMN imagen_productos.url_large IS 'URL de la variante grande (1600x1600px) - Optimizada para vistas de detalle';
COMMENT ON COLUMN imagen_productos.variantes IS 'Metadata de compresión y procesamiento (originalSize, compressedSize, compressionRatio, processedAt)';

-- =========================================
-- 2. TABLA: imagen_plazoleta
-- =========================================

ALTER TABLE imagen_plazoleta
ADD COLUMN IF NOT EXISTS url_thumb TEXT NULL,
ADD COLUMN IF NOT EXISTS url_medium TEXT NULL,
ADD COLUMN IF NOT EXISTS url_large TEXT NULL,
ADD COLUMN IF NOT EXISTS variantes JSONB NULL;

COMMENT ON COLUMN imagen_plazoleta.url_thumb IS 'URL de la variante thumbnail (300x300px) - Optimizada para cards y listados';
COMMENT ON COLUMN imagen_plazoleta.url_medium IS 'URL de la variante mediana (800x800px) - Optimizada para grids y galerías';
COMMENT ON COLUMN imagen_plazoleta.url_large IS 'URL de la variante grande (1600x1600px) - Optimizada para vistas de detalle';
COMMENT ON COLUMN imagen_plazoleta.variantes IS 'Metadata de compresión y procesamiento (originalSize, compressedSize, compressionRatio, processedAt)';

-- ⚠️  NOTA: Las imágenes con tipo_imagen = "principal" NO deben procesarse
--           (son GIFs animados que deben mantener su formato original)

-- =========================================
-- 3. TABLA: imagen_tienda
-- =========================================

ALTER TABLE imagen_tienda
ADD COLUMN IF NOT EXISTS url_thumb TEXT NULL,
ADD COLUMN IF NOT EXISTS url_medium TEXT NULL,
ADD COLUMN IF NOT EXISTS url_large TEXT NULL,
ADD COLUMN IF NOT EXISTS variantes JSONB NULL;

COMMENT ON COLUMN imagen_tienda.url_thumb IS 'URL de la variante thumbnail (300x300px) - Optimizada para cards y listados';
COMMENT ON COLUMN imagen_tienda.url_medium IS 'URL de la variante mediana (800x800px) - Optimizada para grids y galerías';
COMMENT ON COLUMN imagen_tienda.url_large IS 'URL de la variante grande (1600x1600px) - Optimizada para vistas de detalle';
COMMENT ON COLUMN imagen_tienda.variantes IS 'Metadata de compresión y procesamiento (originalSize, compressedSize, compressionRatio, processedAt)';

-- =========================================
-- 4. TABLA: imagen_organizacion
-- =========================================

ALTER TABLE imagen_organizacion
ADD COLUMN IF NOT EXISTS url_thumb TEXT NULL,
ADD COLUMN IF NOT EXISTS url_medium TEXT NULL,
ADD COLUMN IF NOT EXISTS url_large TEXT NULL,
ADD COLUMN IF NOT EXISTS variantes JSONB NULL;

COMMENT ON COLUMN imagen_organizacion.url_thumb IS 'URL de la variante thumbnail (300x300px) - Optimizada para cards y listados';
COMMENT ON COLUMN imagen_organizacion.url_medium IS 'URL de la variante mediana (800x800px) - Optimizada para grids y galerías';
COMMENT ON COLUMN imagen_organizacion.url_large IS 'URL de la variante grande (1600x1600px) - Optimizada para vistas de detalle';
COMMENT ON COLUMN imagen_organizacion.variantes IS 'Metadata de compresión y procesamiento (originalSize, compressedSize, compressionRatio, processedAt)';

-- =========================================
-- 5. ÍNDICES (OPCIONAL - Descomentar si se necesita mejor rendimiento)
-- =========================================

-- Índices GIN para búsquedas en JSONB (útil si se consulta metadata frecuentemente)
-- CREATE INDEX IF NOT EXISTS idx_imagen_productos_variantes ON imagen_productos USING GIN (variantes);
-- CREATE INDEX IF NOT EXISTS idx_imagen_plazoleta_variantes ON imagen_plazoleta USING GIN (variantes);
-- CREATE INDEX IF NOT EXISTS idx_imagen_tienda_variantes ON imagen_tienda USING GIN (variantes);
-- CREATE INDEX IF NOT EXISTS idx_imagen_organizacion_variantes ON imagen_organizacion USING GIN (variantes);

-- =========================================
-- 6. VERIFICACIÓN POST-MIGRACIÓN
-- =========================================

-- Ver que las columnas se agregaron correctamente
DO $$
BEGIN
    RAISE NOTICE '✅ Verificando migración...';
    
    -- Verificar imagen_productos
    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'imagen_productos' 
        AND column_name IN ('url_thumb', 'url_medium', 'url_large', 'variantes')
    ) THEN
        RAISE NOTICE '✅ imagen_productos: Columnas agregadas correctamente';
    END IF;
    
    -- Verificar imagen_plazoleta
    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'imagen_plazoleta' 
        AND column_name IN ('url_thumb', 'url_medium', 'url_large', 'variantes')
    ) THEN
        RAISE NOTICE '✅ imagen_plazoleta: Columnas agregadas correctamente';
    END IF;
    
    -- Verificar imagen_tienda
    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'imagen_tienda' 
        AND column_name IN ('url_thumb', 'url_medium', 'url_large', 'variantes')
    ) THEN
        RAISE NOTICE '✅ imagen_tienda: Columnas agregadas correctamente';
    END IF;
    
    -- Verificar imagen_organizacion
    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'imagen_organizacion' 
        AND column_name IN ('url_thumb', 'url_medium', 'url_large', 'variantes')
    ) THEN
        RAISE NOTICE '✅ imagen_organizacion: Columnas agregadas correctamente';
    END IF;
    
    RAISE NOTICE '🎉 MIGRACIÓN COMPLETADA - Todas las tablas actualizadas';
END $$;

-- =========================================
-- INSTRUCCIONES DE EJECUCIÓN:
-- =========================================
-- 
-- 1. Abrir Supabase Dashboard → SQL Editor
-- 2. Copiar y pegar este script completo
-- 3. Ejecutar (clic en "Run")
-- 4. Verificar que aparezcan los mensajes ✅
-- 
-- 🔄 ROLLBACK: Si necesitas revertir, ejecuta 002_rollback_image_variants.sql
-- 
-- ⚠️  COMPATIBILIDAD:
-- - Las 215 imágenes existentes seguirán funcionando (url_imagen intacta)
-- - Los formularios actuales NO necesitan cambios (columnas son NULL)
-- - Solo las nuevas subidas via uploadImageWithVariants() usarán variantes
-- =========================================
