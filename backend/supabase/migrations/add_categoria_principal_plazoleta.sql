-- =========================================
-- MIGRACIÓN: Sincronizar Plazoletas con Categorías
-- =========================================
-- 
-- Agrega el campo categoria_principal_id a la tabla plazoleta
-- y crea un trigger automático que sincroniza categorías con plazoletas.
-- 
-- Cuando se crea una plazoleta con nombre "Tecnología", automáticamente
-- se crea (o busca) una categoría "Tecnología" y se vincula.
--
-- @author Comercio en Santander
-- @created 2026-01-16

-- =========================================
-- PASO 1: Agregar campo categoria_principal_id
-- =========================================

ALTER TABLE plazoleta 
ADD COLUMN IF NOT EXISTS categoria_principal_id int8 REFERENCES categoria(id);

COMMENT ON COLUMN plazoleta.categoria_principal_id IS 
'Categoría principal de la plazoleta. Se sincroniza automáticamente con el nombre de la plazoleta.';

-- =========================================
-- PASO 2: Función de sincronización automática
-- =========================================

CREATE OR REPLACE FUNCTION sincronizar_categoria_plazoleta()
RETURNS TRIGGER AS $$
DECLARE
  categoria_id_encontrada int8;
  nombre_normalizado varchar;
BEGIN
  -- Normalizar nombre (trim y lowercase para comparación)
  nombre_normalizado := LOWER(TRIM(NEW.nombre));

  -- Buscar categoría existente con el mismo nombre
  SELECT id INTO categoria_id_encontrada
  FROM categoria
  WHERE LOWER(TRIM(nombre)) = nombre_normalizado;

  -- Si no existe la categoría, crearla automáticamente
  IF categoria_id_encontrada IS NULL THEN
    INSERT INTO categoria (nombre, descripcion, activa)
    VALUES (
      NEW.nombre,
      'Categoría de ' || NEW.nombre || ' - Generada automáticamente desde plazoleta',
      true
    )
    RETURNING id INTO categoria_id_encontrada;
    
    RAISE NOTICE 'Categoría creada automáticamente: % (ID: %)', NEW.nombre, categoria_id_encontrada;
  ELSE
    RAISE NOTICE 'Categoría existente encontrada: % (ID: %)', NEW.nombre, categoria_id_encontrada;
  END IF;

  -- Asignar categoria_principal_id a la plazoleta
  NEW.categoria_principal_id := categoria_id_encontrada;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION sincronizar_categoria_plazoleta() IS 
'Función que sincroniza automáticamente categorías con plazoletas. Crea una categoría si no existe.';

-- =========================================
-- PASO 3: Crear trigger
-- =========================================

DROP TRIGGER IF EXISTS trigger_sincronizar_categoria ON plazoleta;

CREATE TRIGGER trigger_sincronizar_categoria
BEFORE INSERT OR UPDATE OF nombre ON plazoleta
FOR EACH ROW
EXECUTE FUNCTION sincronizar_categoria_plazoleta();

COMMENT ON TRIGGER trigger_sincronizar_categoria ON plazoleta IS 
'Trigger que ejecuta la sincronización automática de categorías al crear o actualizar plazoletas.';

-- =========================================
-- PASO 4: Sincronizar plazoletas existentes (si las hay)
-- =========================================

-- Este UPDATE ejecutará el trigger para cada plazoleta existente
UPDATE plazoleta 
SET nombre = nombre
WHERE categoria_principal_id IS NULL;

-- =========================================
-- PASO 5: Verificación
-- =========================================

-- Ver resultado de la sincronización
SELECT 
  p.id as plazoleta_id,
  p.nombre as plazoleta_nombre,
  p.categoria_principal_id,
  c.nombre as categoria_nombre
FROM plazoleta p
LEFT JOIN categoria c ON c.id = p.categoria_principal_id
ORDER BY p.nombre;
