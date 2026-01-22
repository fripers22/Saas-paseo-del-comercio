-- =========================================
-- MIGRACIÓN: INSERTAR IMÁGENES DE ORGANIZACIÓN
-- =========================================
--
-- Script simple para insertar las imágenes de las organizaciones
-- en la base de datos de Supabase.
--
-- IMPORTANTE: Los valores de tipo_imagen deben estar en MINÚSCULA
-- Valores válidos: 'banner', 'logo', 'fachada', 'interior', 'otro'
--
-- @author Comercio en Santander
-- @created 2026-01-22
-- =========================================

-- =========================================
-- 1. IMÁGENES PARA ORGANIZACIÓN 1 (PASEO DEL COMERCIO)
-- =========================================

-- Insertar BANNER para organización 1 (si no existe)
INSERT INTO public.imagen_organizacion (url_imagen, tipo_imagen, alt, organizacion_id)
SELECT
    '/assets/backgrounds/doña.jpg',
    'banner',
    'Banner del Paseo del Comercio',
    1
WHERE NOT EXISTS (
    SELECT 1 FROM public.imagen_organizacion
    WHERE organizacion_id = 1 AND tipo_imagen = 'banner'
);

-- Insertar LOGO para organización 1 (si no existe)
INSERT INTO public.imagen_organizacion (url_imagen, tipo_imagen, alt, organizacion_id)
SELECT
    '/assets/StoreLogos/dona-marta-logo.svg',
    'logo',
    'Logo del Paseo del Comercio',
    1
WHERE NOT EXISTS (
    SELECT 1 FROM public.imagen_organizacion
    WHERE organizacion_id = 1 AND tipo_imagen = 'logo'
);

-- =========================================
-- 2. IMÁGENES PARA ORGANIZACIÓN 2 (SI EXISTE)
-- =========================================

-- Insertar BANNER para organización 2 (si existe la organización y no tiene banner)
INSERT INTO public.imagen_organizacion (url_imagen, tipo_imagen, alt, organizacion_id)
SELECT
    '/assets/backgrounds/default-banner.jpg',
    'banner',
    'Banner de organización',
    2
WHERE EXISTS (
    SELECT 1 FROM public.organizacion WHERE id = 2
) AND NOT EXISTS (
    SELECT 1 FROM public.imagen_organizacion
    WHERE organizacion_id = 2 AND tipo_imagen = 'banner'
);

-- Insertar LOGO para organización 2 (si existe la organización y no tiene logo)
INSERT INTO public.imagen_organizacion (url_imagen, tipo_imagen, alt, organizacion_id)
SELECT
    '/assets/StoreLogos/default-logo.svg',
    'logo',
    'Logo de organización',
    2
WHERE EXISTS (
    SELECT 1 FROM public.organizacion WHERE id = 2
) AND NOT EXISTS (
    SELECT 1 FROM public.imagen_organizacion
    WHERE organizacion_id = 2 AND tipo_imagen = 'logo'
);

-- =========================================
-- 3. VERIFICACIÓN
-- =========================================

-- Mostrar todas las organizaciones con sus imágenes
SELECT
    o.id,
    o.nombre,
    o.tipo,
    COUNT(io.id) as total_imagenes,
    STRING_AGG(
        io.tipo_imagen || ': ' || io.url_imagen,
        ', ' ORDER BY io.tipo_imagen
    ) as imagenes
FROM public.organizacion o
LEFT JOIN public.imagen_organizacion io ON o.id = io.organizacion_id
WHERE o.id IN (1, 2)
GROUP BY o.id, o.nombre, o.tipo
ORDER BY o.id;

-- =========================================
-- NOTAS
-- =========================================
--
-- Rutas de archivos (deben existir en el frontend):
--   - /assets/backgrounds/doña.jpg
--   - /assets/StoreLogos/dona-marta-logo.svg
--   - /assets/backgrounds/default-banner.jpg
--   - /assets/StoreLogos/default-logo.svg
--
-- Si obtienes error 404 en el frontend, verifica que los archivos existan
-- en la carpeta pública correspondiente.
--
-- =========================================
