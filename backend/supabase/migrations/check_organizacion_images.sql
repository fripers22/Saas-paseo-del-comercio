-- =========================================
-- MIGRACIÓN: VERIFICAR E INSERTAR IMÁGENES DE ORGANIZACIÓN
-- =========================================
--
-- Script para verificar y corregir las imágenes de las organizaciones
-- en la base de datos de Supabase.
--
-- @author Comercio en Santander
-- @created 2026-01-22
-- =========================================

-- =========================================
-- 1. VERIFICAR ORGANIZACIONES EXISTENTES
-- =========================================

SELECT '1. ORGANIZACIONES EXISTENTES' as seccion;

SELECT
    id,
    nombre,
    tipo,
    email_anfitrion,
    created_at
FROM public.organizacion
ORDER BY id;

-- =========================================
-- 2. VERIFICAR IMÁGENES EXISTENTES
-- =========================================

SELECT '2. IMÁGENES EXISTENTES POR ORGANIZACIÓN' as seccion;

SELECT
    o.id as organizacion_id,
    o.nombre,
    io.tipo_imagen,
    io.url_imagen,
    io.alt,
    io.created_at
FROM public.organizacion o
LEFT JOIN public.imagen_organizacion io ON o.id = io.organizacion_id
ORDER BY o.id, io.tipo_imagen;

-- =========================================
-- 3. CONTAR IMÁGENES POR TIPO Y ORGANIZACIÓN
-- =========================================

SELECT '3. RESUMEN DE IMÁGENES' as seccion;

SELECT
    organizacion_id,
    COUNT(*) as total_imagenes,
    SUM(CASE WHEN tipo_imagen = 'banner' THEN 1 ELSE 0 END) as banners,
    SUM(CASE WHEN tipo_imagen = 'logo' THEN 1 ELSE 0 END) as logos,
    SUM(CASE WHEN tipo_imagen = 'fachada' THEN 1 ELSE 0 END) as fachadas,
    SUM(CASE WHEN tipo_imagen = 'interior' THEN 1 ELSE 0 END) as interiores,
    SUM(CASE WHEN tipo_imagen = 'otro' THEN 1 ELSE 0 END) as otros
FROM public.imagen_organizacion
GROUP BY organizacion_id
ORDER BY organizacion_id;

-- =========================================
-- 4. INSERTAR IMÁGENES PARA ORGANIZACIÓN 1 (PASEO DEL COMERCIO)
-- =========================================

SELECT '4. INSERTANDO IMÁGENES PARA ORGANIZACIÓN 1' as seccion;

-- Verificar si la organización 1 existe
DO $$
DECLARE
    org_id bigint;
BEGIN
    SELECT id INTO org_id FROM public.organizacion WHERE id = 1;

    IF org_id IS NOT NULL THEN
        RAISE NOTICE '✅ Organización 1 encontrada, insertando imágenes...';

        -- Insertar BANNER si no existe
        INSERT INTO public.imagen_organizacion
            (url_imagen, tipo_imagen, alt, organizacion_id)
        SELECT
            '/assets/backgrounds/doña.jpg',
            'banner',
            'Banner del Paseo del Comercio',
            1
        WHERE NOT EXISTS (
            SELECT 1 FROM public.imagen_organizacion
            WHERE organizacion_id = 1 AND tipo_imagen = 'banner'
        );

        IF FOUND THEN
            RAISE NOTICE '✅ Banner insertado para organización 1';
        ELSE
            RAISE NOTICE '⚠️ Banner ya existe para organización 1';
        END IF;

        -- Insertar LOGO si no existe
        INSERT INTO public.imagen_organizacion
            (url_imagen, tipo_imagen, alt, organizacion_id)
        SELECT
            '/assets/StoreLogos/dona-marta-logo.svg',
            'logo',
            'Logo del Paseo del Comercio',
            1
        WHERE NOT EXISTS (
            SELECT 1 FROM public.imagen_organizacion
            WHERE organizacion_id = 1 AND tipo_imagen = 'logo'
        );

        IF FOUND THEN
            RAISE NOTICE '✅ Logo insertado para organización 1';
        ELSE
            RAISE NOTICE '⚠️ Logo ya existe para organización 1';
        END IF;
    ELSE
        RAISE NOTICE '❌ Organización 1 no encontrada en la base de datos';
    END IF;
END $$;

-- =========================================
-- 5. INSERTAR IMÁGENES PARA ORGANIZACIÓN 2 (SI EXISTE)
-- =========================================

SELECT '5. VERIFICANDO ORGANIZACIÓN 2' as seccion;

DO $$
DECLARE
    org2_nombre varchar;
    org2_tipo varchar;
BEGIN
    SELECT nombre, tipo INTO org2_nombre, org2_tipo
    FROM public.organizacion WHERE id = 2;

    IF org2_nombre IS NOT NULL THEN
        RAISE NOTICE '✅ Organización 2 encontrada: % (tipo: %)', org2_nombre, org2_tipo;

        -- Determinar imágenes basadas en el nombre/tipo de la organización
        -- Para este ejemplo, usaremos imágenes por defecto
        -- Insertar BANNER por defecto si no existe
        INSERT INTO public.imagen_organizacion
            (url_imagen, tipo_imagen, alt, organizacion_id)
        SELECT
            '/assets/backgrounds/default-banner.jpg',
            'banner',
            'Banner de ' || org2_nombre,
            2
        WHERE NOT EXISTS (
            SELECT 1 FROM public.imagen_organizacion
            WHERE organizacion_id = 2 AND tipo_imagen = 'banner'
        );

        IF FOUND THEN
            RAISE NOTICE '✅ Banner insertado para organización 2';
        ELSE
            RAISE NOTICE '⚠️ Banner ya existe para organización 2';
        END IF;

        -- Insertar LOGO por defecto si no existe
        INSERT INTO public.imagen_organizacion
            (url_imagen, tipo_imagen, alt, organizacion_id)
        SELECT
            '/assets/StoreLogos/default-logo.svg',
            'logo',
            'Logo de ' || org2_nombre,
            2
        WHERE NOT EXISTS (
            SELECT 1 FROM public.imagen_organizacion
            WHERE organizacion_id = 2 AND tipo_imagen = 'logo'
        );

        IF FOUND THEN
            RAISE NOTICE '✅ Logo insertado para organización 2';
        ELSE
            RAISE NOTICE '⚠️ Logo ya existe para organización 2';
        END IF;
    ELSE
        RAISE NOTICE 'ℹ️ Organización 2 no encontrada, omitiendo...';
    END IF;
END $$;

-- =========================================
-- 6. VERIFICACIÓN FINAL
-- =========================================

SELECT '6. VERIFICACIÓN FINAL' as seccion;

-- Mostrar todas las organizaciones con sus imágenes
SELECT
    o.id,
    o.nombre,
    o.tipo,
    o.email_anfitrion,
    (
        SELECT COUNT(*)
        FROM public.imagen_organizacion io
        WHERE io.organizacion_id = o.id
    ) as total_imagenes,
    (
        SELECT STRING_AGG(tipo_imagen || ': ' || url_imagen, ', ')
        FROM public.imagen_organizacion io
        WHERE io.organizacion_id = o.id
    ) as imagenes
FROM public.organizacion o
ORDER BY o.id;

-- =========================================
-- 7. RECOMENDACIONES
-- =========================================

SELECT '7. RECOMENDACIONES' as seccion;

-- Verificar que las rutas de imágenes existen en el frontend
SELECT 'Verificar que existen los archivos en el frontend:' as nota;
SELECT '  - /assets/backgrounds/doña.jpg' as archivo;
SELECT '  - /assets/StoreLogos/dona-marta-logo.svg' as archivo;
SELECT '  - /assets/backgrounds/default-banner.jpg' as archivo;
SELECT '  - /assets/StoreLogos/default-logo.svg' as archivo;

-- Para nuevas organizaciones
SELECT 'Para agregar imágenes a nuevas organizaciones:' as nota;
SELECT '  1. Subir imágenes a la carpeta pública correspondiente' as paso;
SELECT '  2. Ejecutar INSERT similar a las líneas 70-110 de este script' as paso;
SELECT '  3. Verificar que tipo_imagen esté en minúscula (banner, logo, etc.)' as paso;

-- =========================================
-- NOTAS IMPORTANTES
-- =========================================
--
-- 1. RUTAS DE ARCHIVOS:
--    Las rutas de imágenes son relativas al directorio público del frontend.
--    Ejemplo: '/assets/backgrounds/doña.jpg' corresponde a:
--    `src/public/assets/backgrounds/doña.jpg` en el proyecto.
--
-- 2. TIPOS DE IMAGEN:
--    Los valores válidos para `tipo_imagen` son (en minúscula):
--    - 'banner'
--    - 'logo'
--    - 'fachada'
--    - 'interior'
--    - 'otro'
--
-- 3. EJECUCIÓN:
--    Ejecutar este script completo en el SQL Editor de Supabase.
--    Revisar los mensajes (NOTICE) en la consola para ver el progreso.
--
-- 4. PROBLEMAS COMUNES:
--    - Error 404: Verificar que el archivo existe en la ruta especificada
--    - Error de enum: Asegurarse que tipo_imagen esté en minúscula
--    - Organización no encontrada: Verificar que la organización existe
--
-- =========================================
