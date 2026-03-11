-- ==========================================
-- DIAGNÓSTICO DE ESTADÍSTICAS
-- ==========================================
-- Ejecuta este script en Supabase SQL Editor
-- para verificar el estado actual del sistema

-- 1. Verificar si tabla interaccion existe
SELECT table_name 
FROM information_schema.tables 
WHERE table_name = 'interaccion';

-- 2. Verificar triggers existentes
SELECT trigger_name, event_manipulation, event_object_table
FROM information_schema.triggers
WHERE event_object_table IN ('producto', 'tienda', 'interaccion')
ORDER BY event_object_table, trigger_name;

-- 3. Contar interacciones por tipo
SELECT 
  tipo_interaccion,
  COUNT(*) as total
FROM public.interaccion
GROUP BY tipo_interaccion
ORDER BY total DESC;

-- 4. Obtener top 10 productos con más interacciones
SELECT 
  p.id,
  p.nombre,
  p.total_visualizaciones,
  p.total_clicks_whatsapp,
  p.total_compartidos,
  p.total_clicks_instagram,
  p.total_clicks_facebook
FROM public.producto p
WHERE p.total_visualizaciones > 0 
   OR p.total_clicks_whatsapp > 0 
   OR p.total_compartidos > 0
ORDER BY (p.total_visualizaciones + p.total_clicks_whatsapp + p.total_compartidos) DESC
LIMIT 10;

-- 5. Obtener top 5 tiendas con más interacciones
SELECT 
  t.id,
  t.nombre,
  t.total_visitas,
  t.total_contactos_whatsapp,
  t.fecha_ultima_visita
FROM public.tienda t
WHERE t.total_visitas > 0 
   OR t.total_contactos_whatsapp > 0
ORDER BY (t.total_visitas + t.total_contactos_whatsapp) DESC
LIMIT 5;

-- 6. Validar integridad de tabla producto (campos requeridos)
SELECT 
  column_name, 
  data_type, 
  is_nullable
FROM information_schema.columns
WHERE table_name = 'producto'
  AND column_name LIKE 'total_%'
ORDER BY column_name;

-- 7. Validar integridad de tabla interaccion
SELECT 
  column_name, 
  data_type, 
  is_nullable
FROM information_schema.columns
WHERE table_name = 'interaccion'
ORDER BY ordinal_position;

-- 8. Últimas 20 interacciones
SELECT 
  id,
  tipo_interaccion,
  producto_id,
  tienda_id,
  sesion_id,
  created_at
FROM public.interaccion
ORDER BY created_at DESC
LIMIT 20;
