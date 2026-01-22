-- =========================================
-- MIGRACIÓN SEGURA: ACTUALIZACIÓN DE TABLAS ORGANIZACIÓN
-- =========================================
--
-- Este script actualiza las tablas de organización SOLO si es necesario.
-- No sobreescribe tablas existentes, solo agrega lo que falta.
--
-- @author Comercio en Santander
-- @created 2026-01-15
-- =========================================

-- =========================================
-- 1. CREAR ENUMS SI NO EXISTEN
-- =========================================

-- Crear tipo_organizacion si no existe
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'tipo_organizacion') THEN
        CREATE TYPE public.tipo_organizacion AS ENUM (
            'fundacion',
            'asociacion',
            'cooperativa',
            'empresa',
            'comunidad',
            'otro'
        );
        RAISE NOTICE '✅ Tipo ENUM "tipo_organizacion" creado';
    ELSE
        RAISE NOTICE '✅ Tipo ENUM "tipo_organizacion" ya existe';
    END IF;
END $$;

-- Crear tipo_imagen si no existe
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'tipo_imagen') THEN
        CREATE TYPE public.tipo_imagen AS ENUM (
            'banner',
            'logo',
            'fachada',
            'interior',
            'otro'
        );
        RAISE NOTICE '✅ Tipo ENUM "tipo_imagen" creado';
    ELSE
        RAISE NOTICE '✅ Tipo ENUM "tipo_imagen" ya existe';
    END IF;
END $$;

-- =========================================
-- 2. VERIFICAR Y AGREGAR COLUMNAS FALTANTES
-- =========================================

-- Verificar y agregar columnas a tabla organizacion
DO $$
BEGIN
    -- Verificar si existe la tabla organizacion
    IF EXISTS (
        SELECT FROM information_schema.tables
        WHERE table_schema = 'public'
        AND table_name = 'organizacion'
    ) THEN
        RAISE NOTICE '✅ Tabla "organizacion" existe';

        -- Columna: anfitrion_id
        IF NOT EXISTS (
            SELECT FROM information_schema.columns
            WHERE table_schema = 'public'
            AND table_name = 'organizacion'
            AND column_name = 'anfitrion_id'
        ) THEN
            ALTER TABLE public.organizacion ADD COLUMN anfitrion_id bigint not null;
            RAISE NOTICE '✅ Columna "anfitrion_id" agregada a "organizacion"';
        END IF;

        -- Columna: nombre
        IF NOT EXISTS (
            SELECT FROM information_schema.columns
            WHERE table_schema = 'public'
            AND table_name = 'organizacion'
            AND column_name = 'nombre'
        ) THEN
            ALTER TABLE public.organizacion ADD COLUMN nombre character varying null;
            RAISE NOTICE '✅ Columna "nombre" agregada a "organizacion"';
        END IF;

        -- Columna: descripcion
        IF NOT EXISTS (
            SELECT FROM information_schema.columns
            WHERE table_schema = 'public'
            AND table_name = 'organizacion'
            AND column_name = 'descripcion'
        ) THEN
            ALTER TABLE public.organizacion ADD COLUMN descripcion text null;
            RAISE NOTICE '✅ Columna "descripcion" agregada a "organizacion"';
        END IF;

        -- Columna: email_anfitrion
        IF NOT EXISTS (
            SELECT FROM information_schema.columns
            WHERE table_schema = 'public'
            AND table_name = 'organizacion'
            AND column_name = 'email_anfitrion'
        ) THEN
            ALTER TABLE public.organizacion ADD COLUMN email_anfitrion character varying not null;
            RAISE NOTICE '✅ Columna "email_anfitrion" agregada a "organizacion"';
        END IF;

        -- Columna: tipo
        IF NOT EXISTS (
            SELECT FROM information_schema.columns
            WHERE table_schema = 'public'
            AND table_name = 'organizacion'
            AND column_name = 'tipo'
        ) THEN
            ALTER TABLE public.organizacion ADD COLUMN tipo public.tipo_organizacion not null;
            RAISE NOTICE '✅ Columna "tipo" agregada a "organizacion"';
        END IF;
    ELSE
        RAISE NOTICE '❌ Tabla "organizacion" NO existe - Crear tabla manualmente';
    END IF;
END $$;

-- Verificar y agregar columnas a tabla imagen_organizacion
DO $$
BEGIN
    -- Verificar si existe la tabla imagen_organizacion
    IF EXISTS (
        SELECT FROM information_schema.tables
        WHERE table_schema = 'public'
        AND table_name = 'imagen_organizacion'
    ) THEN
        RAISE NOTICE '✅ Tabla "imagen_organizacion" existe';

        -- Columna: url_imagen
        IF NOT EXISTS (
            SELECT FROM information_schema.columns
            WHERE table_schema = 'public'
            AND table_name = 'imagen_organizacion'
            AND column_name = 'url_imagen'
        ) THEN
            ALTER TABLE public.imagen_organizacion ADD COLUMN url_imagen character varying not null;
            RAISE NOTICE '✅ Columna "url_imagen" agregada a "imagen_organizacion"';
        END IF;

        -- Columna: tipo_imagen
        IF NOT EXISTS (
            SELECT FROM information_schema.columns
            WHERE table_schema = 'public'
            AND table_name = 'imagen_organizacion'
            AND column_name = 'tipo_imagen'
        ) THEN
            ALTER TABLE public.imagen_organizacion ADD COLUMN tipo_imagen public.tipo_imagen not null;
            RAISE NOTICE '✅ Columna "tipo_imagen" agregada a "imagen_organizacion"';
        END IF;

        -- Columna: alt
        IF NOT EXISTS (
            SELECT FROM information_schema.columns
            WHERE table_schema = 'public'
            AND table_name = 'imagen_organizacion'
            AND column_name = 'alt'
        ) THEN
            ALTER TABLE public.imagen_organizacion ADD COLUMN alt text null;
            RAISE NOTICE '✅ Columna "alt" agregada a "imagen_organizacion"';
        END IF;

        -- Columna: organizacion_id
        IF NOT EXISTS (
            SELECT FROM information_schema.columns
            WHERE table_schema = 'public'
            AND table_name = 'imagen_organizacion'
            AND column_name = 'organizacion_id'
        ) THEN
            ALTER TABLE public.imagen_organizacion ADD COLUMN organizacion_id bigint not null;
            RAISE NOTICE '✅ Columna "organizacion_id" agregada a "imagen_organizacion"';
        END IF;

        -- Verificar y agregar foreign key si no existe
        IF NOT EXISTS (
            SELECT FROM information_schema.table_constraints
            WHERE table_schema = 'public'
            AND table_name = 'imagen_organizacion'
            AND constraint_name = 'imagen_organizacion_organizacion_id_fkey'
        ) THEN
            ALTER TABLE public.imagen_organizacion
            ADD CONSTRAINT imagen_organizacion_organizacion_id_fkey
            FOREIGN KEY (organizacion_id)
            REFERENCES public.organizacion (id)
            ON UPDATE CASCADE
            ON DELETE CASCADE;
            RAISE NOTICE '✅ Foreign key "imagen_organizacion_organizacion_id_fkey" agregada';
        END IF;
    ELSE
        RAISE NOTICE '❌ Tabla "imagen_organizacion" NO existe - Crear tabla manualmente';
    END IF;
END $$;

-- =========================================
-- 3. AGREGAR ÍNDICES SI NO EXISTEN
-- =========================================

-- Índices para tabla organizacion
DO $$
BEGIN
    IF EXISTS (
        SELECT FROM information_schema.tables
        WHERE table_schema = 'public'
        AND table_name = 'organizacion'
    ) THEN
        -- Índice en anfitrion_id
        IF NOT EXISTS (
            SELECT FROM pg_indexes
            WHERE schemaname = 'public'
            AND tablename = 'organizacion'
            AND indexname = 'idx_organizacion_anfitrion_id'
        ) THEN
            CREATE INDEX idx_organizacion_anfitrion_id ON public.organizacion(anfitrion_id);
            RAISE NOTICE '✅ Índice "idx_organizacion_anfitrion_id" creado';
        END IF;

        -- Índice en tipo
        IF NOT EXISTS (
            SELECT FROM pg_indexes
            WHERE schemaname = 'public'
            AND tablename = 'organizacion'
            AND indexname = 'idx_organizacion_tipo'
        ) THEN
            CREATE INDEX idx_organizacion_tipo ON public.organizacion(tipo);
            RAISE NOTICE '✅ Índice "idx_organizacion_tipo" creado';
        END IF;

        -- Índice en created_at
        IF NOT EXISTS (
            SELECT FROM pg_indexes
            WHERE schemaname = 'public'
            AND tablename = 'organizacion'
            AND indexname = 'idx_organizacion_created_at'
        ) THEN
            CREATE INDEX idx_organizacion_created_at ON public.organizacion(created_at DESC);
            RAISE NOTICE '✅ Índice "idx_organizacion_created_at" creado';
        END IF;
    END IF;
END $$;

-- Índices para tabla imagen_organizacion
DO $$
BEGIN
    IF EXISTS (
        SELECT FROM information_schema.tables
        WHERE table_schema = 'public'
        AND table_name = 'imagen_organizacion'
    ) THEN
        -- Índice en organizacion_id
        IF NOT EXISTS (
            SELECT FROM pg_indexes
            WHERE schemaname = 'public'
            AND tablename = 'imagen_organizacion'
            AND indexname = 'idx_imagen_organizacion_organizacion_id'
        ) THEN
            CREATE INDEX idx_imagen_organizacion_organizacion_id ON public.imagen_organizacion(organizacion_id);
            RAISE NOTICE '✅ Índice "idx_imagen_organizacion_organizacion_id" creado';
        END IF;

        -- Índice en tipo_imagen
        IF NOT EXISTS (
            SELECT FROM pg_indexes
            WHERE schemaname = 'public'
            AND tablename = 'imagen_organizacion'
            AND indexname = 'idx_imagen_organizacion_tipo_imagen'
        ) THEN
            CREATE INDEX idx_imagen_organizacion_tipo_imagen ON public.imagen_organizacion(tipo_imagen);
            RAISE NOTICE '✅ Índice "idx_imagen_organizacion_tipo_imagen" creado';
        END IF;
    END IF;
END $$;

-- =========================================
-- 4. RESUMEN FINAL
-- =========================================

DO $$
BEGIN
    RAISE NOTICE '=========================================';
    RAISE NOTICE '🎉 MIGRACIÓN SEGURA COMPLETADA';
    RAISE NOTICE '=========================================';
    RAISE NOTICE '✅ Se verificaron las tablas de organización';
    RAISE NOTICE '✅ Solo se agregaron elementos faltantes';
    RAISE NOTICE '✅ No se sobreescribió información existente';
    RAISE NOTICE '✅ Se mantuvieron los datos existentes';
    RAISE NOTICE '=========================================';
    RAISE NOTICE '📋 PRÓXIMOS PASOS:';
    RAISE NOTICE '=========================================';
    RAISE NOTICE '1. Verificar que las tablas funcionen correctamente';
    RAISE NOTICE '2. Probar los endpoints API de organización';
    RAISE NOTICE '3. Si las tablas no existen, crearlas manualmente';
    RAISE NOTICE '=========================================';
END $$;

-- =========================================
-- INSTRUCCIONES DE USO:
-- =========================================
-- 1. Copiar TODO este script
-- 2. Ir a Supabase Dashboard → SQL Editor
-- 3. Pegar el script en el editor
-- 4. Hacer clic en "Run"
-- 5. Revisar los resultados en la pestaña "Notifications"
-- 6. El script es idempotente: se puede ejecutar múltiples veces
-- 7. Solo agrega lo que falta, no modifica lo existente
-- =========================================
