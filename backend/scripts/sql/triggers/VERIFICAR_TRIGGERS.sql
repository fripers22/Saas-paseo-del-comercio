-- ==========================================
-- VERIFICACIÓN COMPLETA DE TRIGGERS
-- ==========================================
-- Ejecuta esto en Supabase SQL Editor

-- 1️⃣ VERIFICAR QUE LOS TRIGGERS EXISTEN
SELECT 
  trigger_name,
  event_manipulation,
  event_object_table,
  action_statement
FROM information_schema.triggers
WHERE event_object_table IN ('producto', 'tienda', 'interaccion')
ORDER BY event_object_table, trigger_name;

-- 2️⃣ CONTAR INTERACCIONES POR TIPO
SELECT 
  tipo_interaccion,
  COUNT(*) as total
FROM public.interaccion
GROUP BY tipo_interaccion
ORDER BY total DESC;

-- 3️⃣ ESTADO DE TIENDAS (deberían tener números > 0)
SELECT 
  id,
  nombre,
  total_visitas,
  total_contactos_whatsapp,
  fecha_ultima_visita
FROM public.tienda
WHERE total_visitas > 0 OR total_contactos_whatsapp > 0
ORDER BY total_visitas DESC;

-- 4️⃣ SI TIENDAS ESTÁN EN CERO, VER TODAS LAS TIENDAS
SELECT 
  id,
  nombre,
  total_visitas,
  total_contactos_whatsapp,
  fecha_ultima_visita
FROM public.tienda
LIMIT 20;

-- 5️⃣ PROBAR TRIGGER MANUALMENTE: Insertar una interacción de prueba
-- Nota: Asegúrate de reemplazar tienda_id con una tienda que exista
-- DELETE FROM public.interaccion WHERE id > 999999; -- Si quieres limpiar tests
INSERT INTO public.interaccion (tipo_interaccion, tienda_id, sesion_id)
VALUES ('visita_tienda', 73, '00000000-0000-0000-0000-000000000001')
RETURNING id, tipo_interaccion, tienda_id;

-- 6️⃣ VERIFICAR SI EL TRIGGER SE EJECUTÓ
SELECT 
  id,
  nombre,
  total_visitas,
  fecha_ultima_visita
FROM public.tienda
WHERE id = 73;

-- 7️⃣ CONTAR INTERACCIONES EN TIENDA 73
SELECT 
  tipo_interaccion,
  COUNT(*) as total
FROM public.interaccion
WHERE tienda_id = 73
GROUP BY tipo_interaccion
ORDER BY total DESC;

-- 8️⃣ VER TODAS LAS FUNCIONES Y TRIGGERS RELACIONADAS
SELECT 
  routine_name,
  routine_type
FROM information_schema.routines
WHERE routine_schema = 'public'
  AND routine_name LIKE '%contadores%'
ORDER BY routine_name;

-- 9️⃣ BUSCAR ERRORES EN EL TRIGGER (si existen)
-- Esto intenta ver si hay algún problema de sintaxis
SELECT 
  proname as function_name,
  prosrc as function_source
FROM pg_proc
WHERE proname LIKE 'actualizar_contadores%';
