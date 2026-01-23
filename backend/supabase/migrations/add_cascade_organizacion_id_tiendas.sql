    /**
    * =========================================
    * MIGRACIÓN: Configurar CASCADE en organizacion_id
    * =========================================
    * 
    * Modifica la llave foránea organizacion_id en la tabla tienda
    * para que automáticamente se limpie (SET NULL) cuando se elimine
    * una organización de la tabla organizacion.
    * 
    * Esto permite hacer pruebas rápidas eliminando organizaciones
    * sin dejar referencias huérfanas en las tiendas.
    * 
    * @author Comercio en Santander
    * @created 2026-01-22
    */

    -- =========================================
-- PASO 1: Eliminar constraint existente y crear nueva
-- =========================================

DO $$ 
DECLARE
    constraint_name TEXT;
BEGIN
    -- Buscar el nombre de la constraint de FK para organizacion_id
    SELECT conname INTO constraint_name
    FROM pg_constraint
    WHERE conrelid = 'public.tienda'::regclass
    AND contype = 'f'
    AND pg_get_constraintdef(oid) LIKE '%organizacion_id%';
    
    IF constraint_name IS NOT NULL THEN
        -- Eliminar constraint existente
        EXECUTE format('ALTER TABLE public.tienda DROP CONSTRAINT IF EXISTS %I', constraint_name);
        RAISE NOTICE '✅ Constraint antigua "%" eliminada', constraint_name;
    ELSE
        RAISE NOTICE 'ℹ️ No se encontró constraint existente para organizacion_id';
    END IF;

    -- Crear nueva constraint con ON DELETE SET NULL
    ALTER TABLE public.tienda
    ADD CONSTRAINT tienda_organizacion_id_fkey 
    FOREIGN KEY (organizacion_id) 
    REFERENCES public.organizacion(id) 
    ON DELETE SET NULL
    ON UPDATE CASCADE;
    
    RAISE NOTICE '✅ Nueva constraint creada con ON DELETE SET NULL';
    
    -- Agregar comentario
    COMMENT ON CONSTRAINT tienda_organizacion_id_fkey ON public.tienda IS 
    'Relación con organización. Se limpia automáticamente (SET NULL) al eliminar la organización.';
    
    RAISE NOTICE '🎉 Migración completada exitosamente!';
    RAISE NOTICE 'ℹ️ Ahora al eliminar una organización, el campo organizacion_id en tiendas se pondrá en NULL automáticamente';
END $$;

-- =========================================
-- PASO 2: Verificar la constraint
-- =========================================

SELECT 
    conname AS constraint_name,
    pg_get_constraintdef(oid) AS constraint_definition
FROM pg_constraint
WHERE conrelid = 'public.tienda'::regclass
AND contype = 'f'
AND conname = 'tienda_organizacion_id_fkey';
