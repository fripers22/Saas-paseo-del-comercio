-- Agregar nuevo valor al enum tipo_imagen
-- Este script debe ejecutarse en Supabase SQL Editor

-- Opción 1: Agregar valor al enum existente
ALTER TYPE tipo_imagen ADD VALUE IF NOT EXISTS 'plazoleta_productos_fondo';

-- Verificar los valores del enum
SELECT unnest(enum_range(NULL::tipo_imagen)) AS tipo_imagen_values;
