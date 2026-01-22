-- =========================================
-- MIGRACIÓN: Agregar Constraint UNIQUE
-- para prevenir múltiples tiendas por usuario
-- =========================================

-- 1. Agregar constraint UNIQUE en id_propietario
-- Esto garantiza que un usuario solo pueda tener una tienda
ALTER TABLE tienda 
ADD CONSTRAINT tienda_id_propietario_unique 
UNIQUE (id_propietario);

-- 2. Agregar índice para mejorar rendimiento de búsquedas
CREATE INDEX IF NOT EXISTS idx_tienda_propietario 
ON tienda(id_propietario);

-- 3. Agregar índice en nombre_tienda para búsquedas rápidas
CREATE INDEX IF NOT EXISTS idx_tienda_nombre 
ON tienda(nombre_tienda);

-- 4. Verificar constraint
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 
    FROM information_schema.table_constraints 
    WHERE constraint_name = 'tienda_id_propietario_unique'
  ) THEN
    RAISE NOTICE '✅ Constraint tienda_id_propietario_unique creado exitosamente';
  ELSE
    RAISE EXCEPTION '❌ Error: Constraint no fue creado';
  END IF;
END $$;

-- Comentarios
COMMENT ON CONSTRAINT tienda_id_propietario_unique ON tienda IS 
'Previene que un usuario cree múltiples tiendas (límite: 1 tienda por usuario)';
