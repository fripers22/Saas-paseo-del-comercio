-- SQL para ejecutar en Supabase SQL Editor
-- Esto mostrará la estructura real de las tablas

SELECT 
  table_name,
  column_name,
  data_type,
  is_nullable,
  column_default
FROM information_schema.columns 
WHERE table_schema = 'public' 
  AND table_name IN ('producto', 'categoria', 'etiqueta_tienda', 'etiqueta_producto', 'imagen_tienda', 'imagen_productos', 'imagen_plazoleta', 'valoracion_producto', 'caracteristicas')
ORDER BY table_name, ordinal_position;
