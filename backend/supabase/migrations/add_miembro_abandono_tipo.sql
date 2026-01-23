-- =====================================================
-- Migración: Agregar tipo 'miembro_abandono' a notificaciones
-- Fecha: 2024
-- Descripción: Agrega el nuevo tipo de notificación para cuando
--              un miembro abandona voluntariamente una organización
-- =====================================================

-- PASO 1: Ver los constraints existentes en la tabla notificacion
-- Ejecutar esta consulta para revisar qué constraints existen:
-- SELECT conname, pg_get_constraintdef(oid) 
-- FROM pg_constraint 
-- WHERE conrelid = 'notificacion'::regclass 
-- AND conname LIKE '%tipo%';

-- PASO 2: Ver los valores actuales únicos en la columna tipo
-- Ejecutar esta consulta para ver qué valores existen actualmente:
-- SELECT DISTINCT tipo FROM notificacion ORDER BY tipo;

-- PASO 3: Eliminar el constraint existente (si existe)
-- Este comando es seguro - si el constraint no existe, solo mostrará un aviso
ALTER TABLE notificacion 
DROP CONSTRAINT IF EXISTS notificacion_tipo_check;

-- PASO 4: Agregar el nuevo constraint con todos los tipos incluyendo 'miembro_abandono'
ALTER TABLE notificacion 
ADD CONSTRAINT notificacion_tipo_check 
CHECK (tipo IN (
  'invitacion_organizacion',
  'aceptacion_invitacion',
  'rechazo_invitacion',
  'organizacion_eliminada',
  'miembro_expulsado',
  'miembro_abandono',
  'mensaje_sistema',
  'alerta'
));

-- PASO 5: Verificar que el nuevo constraint se aplicó correctamente
-- Ejecutar esta consulta después de aplicar la migración:
-- SELECT conname, pg_get_constraintdef(oid) 
-- FROM pg_constraint 
-- WHERE conrelid = 'notificacion'::regclass 
-- AND conname = 'notificacion_tipo_check';

-- PASO 6: Intentar insertar una notificación de prueba (OPCIONAL)
-- Descomentar y modificar con datos reales para probar:
-- INSERT INTO notificacion (
--   remitente_id,
--   destinatario_id,
--   tipo,
--   asunto,
--   mensaje,
--   metadatos
-- ) VALUES (
--   'uuid-del-usuario-que-abandona',
--   'uuid-del-anfitrion',
--   'miembro_abandono',
--   'Juan Pérez abandonó "Mi Organización"',
--   'Juan Pérez (juan@example.com) ha decidido abandonar la organización voluntariamente.',
--   '{"organizacion_id": "uuid-organizacion", "tipo_accion": "abandono_voluntario"}'::jsonb
-- );

-- PASO 7: Si todo funciona, eliminar la notificación de prueba:
-- DELETE FROM notificacion WHERE tipo = 'miembro_abandono' AND mensaje LIKE '%ha decidido abandonar la organización voluntariamente%';

-- =====================================================
-- NOTAS IMPORTANTES:
-- =====================================================
-- 1. Esta migración NO elimina datos existentes
-- 2. Solo modifica el constraint de validación de la columna 'tipo'
-- 3. Si ya tienes notificaciones con otros tipos no listados, 
--    agrégalos al constraint antes de ejecutar
-- 4. Ejecuta primero las consultas SELECT (PASO 1 y 2) para 
--    verificar el estado actual de tu base de datos
-- =====================================================
