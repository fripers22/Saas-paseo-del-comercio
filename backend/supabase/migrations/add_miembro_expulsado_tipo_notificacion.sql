-- =========================================
-- MIGRACIÓN: Agregar tipo 'miembro_expulsado' a notificaciones
-- =========================================
-- Fecha: 2026-01-23
-- Descripción: Agrega el nuevo tipo de notificación para cuando 
--              un administrador expulsa a un miembro de una organización
-- =========================================

-- Eliminar el constraint existente
ALTER TABLE notificacion 
DROP CONSTRAINT IF EXISTS notificacion_tipo_check;

-- Recrear el constraint con el nuevo tipo incluido
ALTER TABLE notificacion 
ADD CONSTRAINT notificacion_tipo_check 
CHECK (tipo IN (
  'invitacion_organizacion',
  'aceptacion_invitacion',
  'rechazo_invitacion',
  'organizacion_eliminada',
  'miembro_expulsado',
  'mensaje_sistema',
  'alerta'
));

-- Verificar que el constraint se aplicó correctamente
SELECT constraint_name, check_clause 
FROM information_schema.check_constraints 
WHERE constraint_name = 'notificacion_tipo_check';
