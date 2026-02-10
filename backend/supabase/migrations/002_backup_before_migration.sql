-- =========================================
-- BACKUP: Tablas de Imágenes
-- =========================================
-- 
-- Crear backup antes de la migración de variantes
-- Ejecutar en Supabase SQL Editor
--
-- Fecha: 2026-02-09
-- =========================================

-- Backup imagen_productos
CREATE TABLE IF NOT EXISTS imagen_productos_backup AS 
SELECT * FROM imagen_productos;

-- Backup imagen_plazoleta
CREATE TABLE IF NOT EXISTS imagen_plazoleta_backup AS 
SELECT * FROM imagen_plazoleta;

-- Backup imagen_tienda
CREATE TABLE IF NOT EXISTS imagen_tienda_backup AS 
SELECT * FROM imagen_tienda;

-- Backup imagen_organizacion
CREATE TABLE IF NOT EXISTS imagen_organizacion_backup AS 
SELECT * FROM imagen_organizacion;

-- Verificar backups
SELECT 
  'imagen_productos' as tabla, 
  (SELECT COUNT(*) FROM imagen_productos) as original,
  (SELECT COUNT(*) FROM imagen_productos_backup) as backup
UNION ALL
SELECT 
  'imagen_plazoleta' as tabla,
  (SELECT COUNT(*) FROM imagen_plazoleta) as original,
  (SELECT COUNT(*) FROM imagen_plazoleta_backup) as backup
UNION ALL
SELECT 
  'imagen_tienda' as tabla,
  (SELECT COUNT(*) FROM imagen_tienda) as original,
  (SELECT COUNT(*) FROM imagen_tienda_backup) as backup
UNION ALL
SELECT 
  'imagen_organizacion' as tabla,
  (SELECT COUNT(*) FROM imagen_organizacion) as original,
  (SELECT COUNT(*) FROM imagen_organizacion_backup) as backup;

-- =========================================
-- Si todo está correcto, deberías ver:
-- - Misma cantidad en original y backup para cada tabla
-- =========================================
