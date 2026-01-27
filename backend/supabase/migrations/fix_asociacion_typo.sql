-- Migración: Corregir typo "asociasion" → "asociacion" en tipo_organizacion
-- Fecha: 2026-01-26
-- Solución: Recrear el enum directamente con los valores correctos

-- PASO 1: Crear un enum temporal con los valores correctos (incluyendo el typo temporalmente)
CREATE TYPE tipo_organizacion_new AS ENUM (
  'fundacion',
  'asociacion',
  'asociasion',
  'cooperativa', 
  'empresa',
  'comunidad',
  'otro'
);

-- PASO 2: Cambiar la columna al nuevo tipo
ALTER TABLE organizacion 
  ALTER COLUMN tipo TYPE tipo_organizacion_new 
  USING tipo::text::tipo_organizacion_new;

-- PASO 3: Actualizar todos los registros existentes que usan "asociasion"
UPDATE organizacion 
SET tipo = 'asociacion' 
WHERE tipo = 'asociasion';

-- PASO 4: Eliminar el enum viejo
DROP TYPE tipo_organizacion;

-- PASO 5: Renombrar el nuevo enum
ALTER TYPE tipo_organizacion_new RENAME TO tipo_organizacion;

-- PASO 6: Ahora recrear el enum sin el typo (opcional pero recomendado)
-- Crear enum final sin "asociasion"
CREATE TYPE tipo_organizacion_final AS ENUM (
  'fundacion',
  'asociacion',
  'cooperativa', 
  'empresa',
  'comunidad',
  'otro'
);

-- Cambiar la columna al tipo final
ALTER TABLE organizacion 
  ALTER COLUMN tipo TYPE tipo_organizacion_final 
  USING tipo::text::tipo_organizacion_final;

-- Eliminar el enum temporal
DROP TYPE tipo_organizacion;

-- Renombrar al nombre original
ALTER TYPE tipo_organizacion_final RENAME TO tipo_organizacion;

-- Verificación: Mostrar todos los tipos de organización después de la migración
SELECT DISTINCT tipo FROM organizacion ORDER BY tipo;
