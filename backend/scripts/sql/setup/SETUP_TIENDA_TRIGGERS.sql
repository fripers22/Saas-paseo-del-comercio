-- ==========================================
-- TRIGGERS PARA ACTUALIZAR TABLA TIENDA
-- ==========================================
-- 
-- Crea triggers que automáticamente actualizan
-- los contadores de tienda cuando se insertan
-- interacciones en la tabla interaccion
--
-- Ejecutar en Supabase SQL Editor
--

-- Crear función para actualizar contadores en tabla TIENDA
CREATE OR REPLACE FUNCTION public.actualizar_contadores_tienda()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.tienda_id IS NOT NULL THEN
        IF NEW.tipo_interaccion = 'visita_tienda' THEN
            UPDATE public.tienda SET 
                total_visitas = COALESCE(total_visitas, 0) + 1,
                fecha_ultima_visita = NOW()
            WHERE id = NEW.tienda_id;
        
        ELSIF NEW.tipo_interaccion = 'click_whatsapp' THEN
            UPDATE public.tienda SET 
                total_contactos_whatsapp = COALESCE(total_contactos_whatsapp, 0) + 1,
                fecha_ultima_visita = NOW()
            WHERE id = NEW.tienda_id;
        END IF;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Crear trigger
DROP TRIGGER IF EXISTS trigger_actualizar_contadores_tienda ON public.interaccion CASCADE;
CREATE TRIGGER trigger_actualizar_contadores_tienda
    AFTER INSERT ON public.interaccion
    FOR EACH ROW
    EXECUTE FUNCTION public.actualizar_contadores_tienda();

-- Verificar que el trigger fue creado
SELECT trigger_name, event_manipulation
FROM information_schema.triggers
WHERE trigger_name = 'trigger_actualizar_contadores_tienda';
