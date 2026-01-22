-- =========================================
-- SCRIPT DE VERIFICACIÓN: ESTRUCTURA ORGANIZACIÓN
-- =========================================
--
-- Este script verifica la estructura actual de las tablas
-- de organización en la base de datos.
--
-- Ejecutar en Supabase SQL Editor para ver qué tablas y columnas existen.
-- =========================================

-- =========================================
-- 1. VERIFICAR EXISTENCIA DE TABLAS
-- =========================================

SELECT '1. TABLAS EXISTENTES' as seccion;

SELECT
    table_schema,
    table_name,
    table_type
FROM
    information_schema.tables
WHERE
    table_schema = 'public'
    AND table_name IN ('organizacion', 'imagen_organizacion')
ORDER BY
    table_name;

-- =========================================
-- 2. VERIFICAR ESTRUCTURA DE TABLA ORGANIZACIÓN
-- =========================================

SELECT '2. ESTRUCTURA TABLA ORGANIZACION' as seccion;

SELECT
    column_name,
    data_type,
    is_nullable,
    column_default
FROM
    information_schema.columns
WHERE
    table_schema = 'public'
    AND table_name = 'organizacion'
ORDER BY
    ordinal_position;

-- =========================================
-- 3. VERIFICAR ESTRUCTURA DE TABLA IMAGEN_ORGANIZACION
-- =========================================

SELECT '3. ESTRUCTURA TABLA IMAGEN_ORGANIZACION' as seccion;

SELECT
    column_name,
    data_type,
    is_nullable,
    column_default
FROM
    information_schema.columns
WHERE
    table_schema = 'public'
    AND table_name = 'imagen_organizacion'
ORDER BY
    ordinal_position;

-- =========================================
-- 4. VERIFICAR ENUMS
-- =========================================

SELECT '4. ENUMS EXISTENTES' as seccion;

SELECT
    t.typname as enum_name,
    e.enumlabel as enum_value
FROM
    pg_type t
    JOIN pg_enum e ON t.oid = e.enumtypid
WHERE
    t.typname IN ('tipo_organizacion', 'tipo_imagen')
ORDER BY
    t.typname, e.enumsortorder;

-- =========================================
-- 5. VERIFICAR ÍNDICES
-- =========================================

SELECT '5. ÍNDICES EXISTENTES' as seccion;

SELECT
    tablename,
    indexname,
    indexdef
FROM
    pg_indexes
WHERE
    schemaname = 'public'
    AND tablename IN ('organizacion', 'imagen_organizacion')
ORDER BY
    tablename, indexname;

-- =========================================
-- 6. VERIFICAR CONSTRAINTS (FOREIGN KEYS)
-- =========================================

SELECT '6. CONSTRAINTS Y FOREIGN KEYS' as seccion;

SELECT
    tc.table_schema,
    tc.table_name,
    tc.constraint_name,
    tc.constraint_type,
    kcu.column_name,
    ccu.table_schema AS foreign_table_schema,
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name
FROM
    information_schema.table_constraints AS tc
    JOIN information_schema.key_column_usage AS kcu
      ON tc.constraint_name = kcu.constraint_name
      AND tc.table_schema = kcu.table_schema
    JOIN information_schema.constraint_column_usage AS ccu
      ON ccu.constraint_name = tc.constraint_name
WHERE
    tc.table_schema = 'public'
    AND tc.table_name IN ('organizacion', 'imagen_organizacion')
    AND tc.constraint_type IN ('FOREIGN KEY', 'PRIMARY KEY')
ORDER BY
    tc.table_name, tc.constraint_type;

-- =========================================
-- 7. VERIFICAR POLÍTICAS RLS (ROW LEVEL SECURITY)
-- =========================================

SELECT '7. POLÍTICAS RLS' as seccion;

-- Verificar si RLS está habilitado
SELECT
    tablename,
    rowsecurity
FROM
    pg_tables
WHERE
    schemaname = 'public'
    AND tablename IN ('organizacion', 'imagen_organizacion');

-- Verificar políticas existentes
SELECT
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM
    pg_policies
WHERE
    schemaname = 'public'
    AND tablename IN ('organizacion', 'imagen_organizacion')
ORDER BY
    tablename, policyname;

-- =========================================
-- 8. VERIFICAR DATOS EXISTENTES
-- =========================================

SELECT '8. DATOS EXISTENTES - ORGANIZACION' as seccion;

SELECT
    COUNT(*) as total_organizaciones,
    CASE WHEN COUNT(*) > 0 THEN 'SI' ELSE 'NO' END as tiene_datos
FROM public.organizacion;

-- Mostrar algunas organizaciones si existen
SELECT * FROM public.organizacion LIMIT 5;

SELECT '8. DATOS EXISTENTES - IMAGEN_ORGANIZACION' as seccion;

SELECT
    COUNT(*) as total_imagenes,
    CASE WHEN COUNT(*) > 0 THEN 'SI' ELSE 'NO' END as tiene_datos
FROM public.imagen_organizacion;

-- Mostrar algunas imágenes si existen
SELECT * FROM public.imagen_organizacion LIMIT 5;

-- =========================================
-- 9. VERIFICAR RELACIÓN CON TIENDAS
-- =========================================

SELECT '9. RELACIÓN CON TIENDAS' as seccion;

-- Verificar si la tabla tienda tiene columna organizacion_id
SELECT
    column_name,
    data_type,
    is_nullable
FROM
    information_schema.columns
WHERE
    table_schema = 'public'
    AND table_name = 'tienda'
    AND column_name = 'organizacion_id';

-- Verificar si hay tiendas asociadas a organizaciones
SELECT
    'Tiendas con organización' as tipo,
    COUNT(*) as cantidad
FROM public.tienda
WHERE organizacion_id IS NOT NULL
UNION ALL
SELECT
    'Tiendas sin organización' as tipo,
    COUNT(*) as cantidad
FROM public.tienda
WHERE organizacion_id IS NULL;

-- Mostrar distribución si hay datos
SELECT
    organizacion_id,
    COUNT(*) as total_tiendas
FROM
    public.tienda
WHERE
    organizacion_id IS NOT NULL
GROUP BY
    organizacion_id
ORDER BY
    total_tiendas DESC
LIMIT 10;

-- =========================================
-- 10. RESUMEN DE VERIFICACIÓN
-- =========================================

SELECT '10. RESUMEN DE VERIFICACIÓN' as seccion;

-- Resumen de tablas
SELECT
    'TABLAS' as categoria,
    table_name as elemento,
    CASE
        WHEN table_name = 'organizacion' THEN
            (SELECT CASE WHEN COUNT(*) > 0 THEN 'EXISTE' ELSE 'NO EXISTE' END
             FROM information_schema.tables
             WHERE table_schema = 'public' AND table_name = 'organizacion')
        WHEN table_name = 'imagen_organizacion' THEN
            (SELECT CASE WHEN COUNT(*) > 0 THEN 'EXISTE' ELSE 'NO EXISTE' END
             FROM information_schema.tables
             WHERE table_schema = 'public' AND table_name = 'imagen_organizacion')
    END as estado
FROM (VALUES ('organizacion'), ('imagen_organizacion')) as tablas(table_name);

-- Resumen de ENUMs
SELECT
    'ENUMS' as categoria,
    enum_name as elemento,
    CASE
        WHEN enum_name = 'tipo_organizacion' THEN
            (SELECT CASE WHEN COUNT(*) > 0 THEN 'EXISTE' ELSE 'NO EXISTE' END
             FROM pg_type t JOIN pg_enum e ON t.oid = e.enumtypid
             WHERE t.typname = 'tipo_organizacion')
        WHEN enum_name = 'tipo_imagen' THEN
            (SELECT CASE WHEN COUNT(*) > 0 THEN 'EXISTE' ELSE 'NO EXISTE' END
             FROM pg_type t JOIN pg_enum e ON t.oid = e.enumtypid
             WHERE t.typname = 'tipo_imagen')
    END as estado
FROM (VALUES ('tipo_organizacion'), ('tipo_imagen')) as enums(enum_name);

-- Resumen de columnas requeridas para organizacion
SELECT
    'COLUMNAS ORGANIZACION' as categoria,
    columna as elemento,
    CASE
        WHEN EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_schema = 'public'
            AND table_name = 'organizacion'
            AND column_name = columna
        ) THEN 'EXISTE'
        ELSE 'FALTA'
    END as estado
FROM (VALUES
    ('id'), ('created_at'), ('anfitrion_id'), ('nombre'),
    ('descripcion'), ('email_anfitrion'), ('tipo')
) as columnas_org(columna);

-- Resumen de columnas requeridas para imagen_organizacion
SELECT
    'COLUMNAS IMAGEN_ORGANIZACION' as categoria,
    columna as elemento,
    CASE
        WHEN EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_schema = 'public'
            AND table_name = 'imagen_organizacion'
            AND column_name = columna
        ) THEN 'EXISTE'
        ELSE 'FALTA'
    END as estado
FROM (VALUES
    ('id'), ('created_at'), ('url_imagen'), ('tipo_imagen'),
    ('alt'), ('organizacion_id')
) as columnas_img(columna);

-- =========================================
-- INSTRUCCIONES DE USO:
-- =========================================
-- 1. Copiar TODO este script
-- 2. Ir a Supabase Dashboard → SQL Editor
-- 3. Pegar el script en el editor
-- 4. Hacer clic en "Run"
-- 5. Revisar los resultados en la pestaña "Results"
-- 6. Cada sección mostrará información diferente
-- =========================================
