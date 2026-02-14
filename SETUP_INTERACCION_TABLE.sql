-- ==========================================
-- EJECUTAR ESTO EN SUPABASE SQL EDITOR
-- ==========================================
-- 
-- Pasos:
-- 1. Ve a https://supabase.com/dashboard/projects
-- 2. Selecciona tu proyecto "paseo_comercio"
-- 3. Ve a "SQL Editor" (izquierda)
-- 4. Copia TODO este contenido
-- 5. Pega en el editor
-- 6. Click en "Run"
--
-- ==========================================

-- Crear tabla INTERACCION
CREATE TABLE IF NOT EXISTS public.interaccion (
    id BIGSERIAL PRIMARY KEY,
    
    -- Tipo de interacción
    tipo_interaccion VARCHAR(50) NOT NULL,
    
    -- Referencias
    producto_id BIGINT REFERENCES public.producto(id) ON DELETE SET NULL,
    tienda_id BIGINT REFERENCES public.tienda(id) ON DELETE SET NULL,
    
    -- Sesión y dispositivo
    sesion_id UUID,
    dispositivo VARCHAR(20),
    ip_cliente VARCHAR(45),
    
    -- Timestamps
    fecha_creacion TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Validación
    CONSTRAINT check_tipo_valido CHECK (tipo_interaccion IN (
        'visualizacion', 'click_whatsapp', 'compartido', 
        'click_instagram', 'click_facebook', 'visita_tienda'
    ))
);

-- Crear índices
CREATE INDEX IF NOT EXISTS idx_interaccion_producto_id ON public.interaccion(producto_id);
CREATE INDEX IF NOT EXISTS idx_interaccion_tienda_id ON public.interaccion(tienda_id);
CREATE INDEX IF NOT EXISTS idx_interaccion_tipo ON public.interaccion(tipo_interaccion);
CREATE INDEX IF NOT EXISTS idx_interaccion_sesion ON public.interaccion(sesion_id);
CREATE INDEX IF NOT EXISTS idx_interaccion_fecha ON public.interaccion(fecha_creacion);
CREATE INDEX IF NOT EXISTS idx_interaccion_producto_fecha ON public.interaccion(producto_id, fecha_creacion);

-- Trigger para actualizar fecha_actualizacion automáticamente
CREATE OR REPLACE FUNCTION public.actualizar_fecha_actualizacion_interaccion()
RETURNS TRIGGER AS $$
BEGIN
    NEW.fecha_actualizacion = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_actualizar_interaccion ON public.interaccion;
CREATE TRIGGER trigger_actualizar_interaccion
    BEFORE UPDATE ON public.interaccion
    FOR EACH ROW
    EXECUTE FUNCTION public.actualizar_fecha_actualizacion_interaccion();

-- Trigger CRÍTICO: Actualizar contadores en tabla PRODUCTO automáticamente
CREATE OR REPLACE FUNCTION public.actualizar_contadores_producto()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.producto_id IS NOT NULL THEN
        -- Actualizar el campo correspondiente del producto
        IF NEW.tipo_interaccion = 'visualizacion' THEN
            UPDATE public.producto SET 
                total_visualizaciones = COALESCE(total_visualizaciones, 0) + 1,
                fecha_ultima_interaccion = CURRENT_TIMESTAMP
            WHERE id = NEW.producto_id;
        
        ELSIF NEW.tipo_interaccion = 'click_whatsapp' THEN
            UPDATE public.producto SET 
                total_clicks_whatsapp = COALESCE(total_clicks_whatsapp, 0) + 1,
                fecha_ultima_interaccion = CURRENT_TIMESTAMP
            WHERE id = NEW.producto_id;
        
        ELSIF NEW.tipo_interaccion = 'compartido' THEN
            UPDATE public.producto SET 
                total_compartidos = COALESCE(total_compartidos, 0) + 1,
                fecha_ultima_interaccion = CURRENT_TIMESTAMP
            WHERE id = NEW.producto_id;
        
        ELSIF NEW.tipo_interaccion = 'click_instagram' THEN
            UPDATE public.producto SET 
                total_clicks_instagram = COALESCE(total_clicks_instagram, 0) + 1,
                fecha_ultima_interaccion = CURRENT_TIMESTAMP
            WHERE id = NEW.producto_id;
        
        ELSIF NEW.tipo_interaccion = 'click_facebook' THEN
            UPDATE public.producto SET 
                total_clicks_facebook = COALESCE(total_clicks_facebook, 0) + 1,
                fecha_ultima_interaccion = CURRENT_TIMESTAMP
            WHERE id = NEW.producto_id;
        END IF;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_actualizar_contadores ON public.interaccion;
CREATE TRIGGER trigger_actualizar_contadores
    AFTER INSERT ON public.interaccion
    FOR EACH ROW
    EXECUTE FUNCTION public.actualizar_contadores_producto();

-- Listo! Ahora el sistema de tracking funciona completamente.
-- Los contadores se actualizan AUTOMÁTICAMENTE cuando hay interacciones.
