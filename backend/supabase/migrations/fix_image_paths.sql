-- =========================================
-- MIGRACIÓN: CORRECCIÓN DE RUTAS DE IMÁGENES
-- =========================================
--
-- Script para corregir las rutas de imágenes en la base de datos
-- y asegurar que apunten a ubicaciones correctas accesibles por Next.js
--
-- Problema identificado:
-- - Las imágenes no se cargan en el frontend (error 404)
-- - Rutas incorrectas en la base de datos
-- - Next.js espera rutas relativas a /public
--
-- Solución:
-- - Todas las rutas deben comenzar con '/assets/' (sin 'src/public')
-- - Next.js servirá archivos desde /public/assets/ (enlace simbólico a src/public/assets)
--
-- @author Comercio en Santander
-- @created 2026-01-22
-- =========================================

-- =========================================
-- 1. VERIFICAR RUTAS ACTUALES
-- =========================================

SELECT '1. RUTAS ACTUALES EN LA BASE DE DATOS' as seccion;

SELECT
    id,
    url_imagen,
    tipo_imagen,
    alt,
    organizacion_id
FROM public.imagen_organizacion
ORDER BY organizacion_id, tipo_imagen;

-- =========================================
-- 2. CORREGIR RUTAS PARA ORGANIZACIÓN 1
-- =========================================

SELECT '2. CORRIGIENDO RUTAS PARA ORGANIZACIÓN 1' as seccion;

-- Actualizar banner de organización 1 (Paseo del Comercio)
UPDATE public.imagen_organizacion
SET url_imagen = '/assets/backgrounds/doña.jpg'
WHERE organizacion_id = 1
  AND tipo_imagen = 'banner'
  AND url_imagen != '/assets/backgrounds/doña.jpg';

-- Verificar si se actualizó
SELECT
    CASE
        WHEN FOUND THEN '✅ Banner actualizado para organización 1'
        ELSE 'ℹ️ Banner ya tenía la ruta correcta'
    END as resultado;

-- Actualizar logo de organización 1 (Paseo del Comercio)
UPDATE public.imagen_organizacion
SET url_imagen = '/assets/StoreLogos/dona-marta-logo.svg'
WHERE organizacion_id = 1
  AND tipo_imagen = 'logo'
  AND url_imagen != '/assets/StoreLogos/dona-marta-logo.svg';

-- Verificar si se actualizó
SELECT
    CASE
        WHEN FOUND THEN '✅ Logo actualizado para organización 1'
        ELSE 'ℹ️ Logo ya tenía la ruta correcta'
    END as resultado;

-- =========================================
-- 3. CORREGIR RUTAS PARA ORGANIZACIÓN 2
-- =========================================

SELECT '3. VERIFICANDO ORGANIZACIÓN 2' as seccion;

-- Verificar si organización 2 existe y tiene imágenes
SELECT
    o.id,
    o.nombre,
    COUNT(io.id) as total_imagenes
FROM public.organizacion o
LEFT JOIN public.imagen_organizacion io ON o.id = io.organizacion_id
WHERE o.id = 2
GROUP BY o.id, o.nombre;

-- Si organización 2 existe, asegurar que tenga imágenes
DO $$
DECLARE
    org2_exists boolean;
BEGIN
    -- Verificar si organización 2 existe
    SELECT EXISTS(SELECT 1 FROM public.organizacion WHERE id = 2) INTO org2_exists;

    IF org2_exists THEN
        RAISE NOTICE '✅ Organización 2 existe, verificando imágenes...';

        -- Insertar o actualizar banner para organización 2
        INSERT INTO public.imagen_organizacion (url_imagen, tipo_imagen, alt, organizacion_id)
        VALUES (
            '/assets/backgrounds/default-banner.jpg',
            'banner',
            'Banner de organización',
            2
        )
        ON CONFLICT (organizacion_id, tipo_imagen)
        DO UPDATE SET
            url_imagen = EXCLUDED.url_imagen,
            alt = EXCLUDED.alt
        WHERE imagen_organizacion.tipo_imagen = 'banner';

        RAISE NOTICE '✅ Banner configurado para organización 2';

        -- Insertar o actualizar logo para organización 2
        INSERT INTO public.imagen_organizacion (url_imagen, tipo_imagen, alt, organizacion_id)
        VALUES (
            '/assets/StoreLogos/default-logo.svg',
            'logo',
            'Logo de organización',
            2
        )
        ON CONFLICT (organizacion_id, tipo_imagen)
        DO UPDATE SET
            url_imagen = EXCLUDED.url_imagen,
            alt = EXCLUDED.alt
        WHERE imagen_organizacion.tipo_imagen = 'logo';

        RAISE NOTICE '✅ Logo configurado para organización 2';
    ELSE
        RAISE NOTICE 'ℹ️ Organización 2 no existe en la base de datos';
    END IF;
END $$;

-- =========================================
-- 4. NORMALIZAR TODAS LAS RUTAS
-- =========================================

SELECT '4. NORMALIZANDO TODAS LAS RUTAS DE IMÁGENES' as seccion;

-- Eliminar prefijos incorrectos (src/public, ./src/public, /src/public)
UPDATE public.imagen_organizacion
SET url_imagen = REPLACE(url_imagen, 'src/public/', '')
WHERE url_imagen LIKE '%src/public/%';

UPDATE public.imagen_organizacion
SET url_imagen = REPLACE(url_imagen, './src/public/', '')
WHERE url_imagen LIKE '%./src/public/%';

UPDATE public.imagen_organizacion
SET url_imagen = REPLACE(url_imagen, '/src/public/', '')
WHERE url_imagen LIKE '%/src/public/%';

-- Asegurar que todas las rutas comiencen con '/assets/'
UPDATE public.imagen_organizacion
SET url_imagen = '/assets' || url_imagen
WHERE url_imagen NOT LIKE '/assets/%'
  AND url_imagen NOT LIKE 'http%'
  AND url_imagen LIKE 'backgrounds/%';

UPDATE public.imagen_organizacion
SET url_imagen = '/assets' || url_imagen
WHERE url_imagen NOT LIKE '/assets/%'
  AND url_imagen NOT LIKE 'http%'
  AND url_imagen LIKE 'StoreLogos/%';

-- =========================================
-- 5. VERIFICACIÓN FINAL
-- =========================================

SELECT '5. VERIFICACIÓN FINAL DE RUTAS' as seccion;

SELECT
    o.id,
    o.nombre,
    io.tipo_imagen,
    io.url_imagen,
    CASE
        WHEN io.url_imagen LIKE '/assets/%' THEN '✅ CORRECTA'
        WHEN io.url_imagen LIKE 'http%' THEN '⚠️ EXTERNA'
        ELSE '❌ INCORRECTA'
    END as estado
FROM public.organizacion o
LEFT JOIN public.imagen_organizacion io ON o.id = io.organizacion_id
ORDER BY o.id, io.tipo_imagen;

-- =========================================
-- 6. RECOMENDACIONES
-- =========================================

SELECT '6. RECOMENDACIONES PARA EL FRONTEND' as seccion;

SELECT 'Verificar que los archivos existen en el sistema:' as nota;
SELECT '  - /assets/backgrounds/doña.jpg' as archivo;
SELECT '  - /assets/StoreLogos/dona-marta-logo.svg' as archivo;
SELECT '  - /assets/backgrounds/default-banner.jpg' as archivo;
SELECT '  - /assets/StoreLogos/default-logo.svg' as archivo;

SELECT 'Archivos necesarios para tiendas:' as nota;
SELECT '  - /assets/facades/fachada_tienda_mobile.png' as archivo;
SELECT '  - /assets/brand-icons/default.png' as archivo;

SELECT 'Si persisten errores 404:' as nota;
SELECT '  1. Verificar que el enlace simbólico public -> src/public existe' as paso;
SELECT '  2. Reiniciar el servidor de desarrollo (npm run dev)' as paso;
SELECT '  3. Verificar permisos de archivos' as paso;
SELECT '  4. Verificar configuración de Next.js (next.config.js)' as paso;

-- =========================================
-- NOTAS IMPORTANTES
-- =========================================
--
-- 1. ESTRUCTURA DE ARCHIVOS:
--    El proyecto tiene un enlace simbólico: public -> src/public
--    Por lo tanto, /assets/ en URLs corresponde a src/public/assets/
--
-- 2. RUTAS CORRECTAS:
--    - Imágenes de organización: /assets/backgrounds/doña.jpg
--    - Logos de organización: /assets/StoreLogos/dona-marta-logo.svg
--    - Imágenes de tiendas: /assets/facades/fachada_tienda_mobile.png
--    - Iconos de marca: /assets/brand-icons/default.png
--
-- 3. ARCHIVOS EXISTENTES (verificados):
--    - src/public/assets/backgrounds/doña.jpg
--    - src/public/assets/StoreLogos/dona-marta-logo.svg
--    - src/public/assets/facades/fachada_tienda_mobile.png
--    - src/public/assets/brand-icons/default.png
--
-- 4. EJECUCIÓN:
--    Ejecutar este script completo en el SQL Editor de Supabase.
--    Los mensajes mostrarán el progreso y cualquier problema.
--
-- 5. POST-EJECUCIÓN:
--    - Reiniciar el servidor de desarrollo
--    - Limpiar caché del navegador
--    - Verificar que las imágenes se carguen correctamente
--
-- =========================================
