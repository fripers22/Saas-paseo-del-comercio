-- =========================================
-- MIGRACIÓN: Agregar Columnas de Estadísticas
-- =========================================
-- Autor: Comercio en Santander
-- Fecha: 2026-01-25
-- Descripción: Añadir columnas para trackear métricas de productos y tiendas
--              usando contadores simples (sin tabla separada)
-- =========================================

-- =========================================
-- PRODUCTOS: Agregar columnas de estadísticas
-- =========================================

ALTER TABLE producto 
  ADD COLUMN IF NOT EXISTS total_clicks_whatsapp INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS total_compartidos INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS total_clicks_instagram INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS total_clicks_facebook INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS total_visualizaciones INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS fecha_ultima_interaccion TIMESTAMP;

-- Comentarios para documentación
COMMENT ON COLUMN producto.total_clicks_whatsapp IS 'Total acumulado de clicks en botón WhatsApp';
COMMENT ON COLUMN producto.total_compartidos IS 'Total acumulado de veces compartido el producto';
COMMENT ON COLUMN producto.total_clicks_instagram IS 'Total acumulado de clicks en botón Instagram';
COMMENT ON COLUMN producto.total_clicks_facebook IS 'Total acumulado de clicks en botón Facebook';
COMMENT ON COLUMN producto.total_visualizaciones IS 'Total acumulado de visualizaciones del producto';
COMMENT ON COLUMN producto.fecha_ultima_interaccion IS 'Última vez que hubo interacción con el producto';

-- Índices para ordenar por popularidad
CREATE INDEX IF NOT EXISTS idx_producto_clicks_whatsapp ON producto(total_clicks_whatsapp DESC);
CREATE INDEX IF NOT EXISTS idx_producto_visualizaciones ON producto(total_visualizaciones DESC);
CREATE INDEX IF NOT EXISTS idx_producto_compartidos ON producto(total_compartidos DESC);

-- =========================================
-- TIENDAS: Agregar columnas de estadísticas
-- =========================================

ALTER TABLE tienda
  ADD COLUMN IF NOT EXISTS total_visitas INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS total_contactos_whatsapp INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS fecha_ultima_visita TIMESTAMP;

-- Comentarios para documentación
COMMENT ON COLUMN tienda.total_visitas IS 'Total acumulado de visitas a la página de la tienda';
COMMENT ON COLUMN tienda.total_contactos_whatsapp IS 'Total acumulado de contactos vía WhatsApp';
COMMENT ON COLUMN tienda.fecha_ultima_visita IS 'Última vez que se visitó la tienda';

-- Índices para ordenar por popularidad
CREATE INDEX IF NOT EXISTS idx_tienda_visitas ON tienda(total_visitas DESC);
CREATE INDEX IF NOT EXISTS idx_tienda_contactos ON tienda(total_contactos_whatsapp DESC);

-- =========================================
-- FUNCIÓN: Actualizar estadísticas en lote
-- =========================================
-- Esta función se llama desde la API para procesar lotes de interacciones

CREATE OR REPLACE FUNCTION actualizar_estadisticas_lote(
  interacciones_json JSONB
)
RETURNS TABLE(
  success BOOLEAN,
  productos_actualizados INTEGER,
  tiendas_actualizadas INTEGER
) AS $$
DECLARE
  interaccion JSONB;
  prod_count INTEGER := 0;
  store_count INTEGER := 0;
BEGIN
  -- Iterar sobre cada interacción del JSON
  FOR interaccion IN SELECT * FROM jsonb_array_elements(interacciones_json)
  LOOP
    -- Actualizar producto según tipo de interacción
    IF (interaccion->>'producto_id') IS NOT NULL THEN
      CASE interaccion->>'tipo_interaccion'
        WHEN 'visualizacion' THEN
          UPDATE producto 
          SET 
            total_visualizaciones = total_visualizaciones + 1,
            fecha_ultima_interaccion = NOW()
          WHERE id = (interaccion->>'producto_id')::BIGINT;
          
        WHEN 'click_whatsapp' THEN
          UPDATE producto 
          SET 
            total_clicks_whatsapp = total_clicks_whatsapp + 1,
            fecha_ultima_interaccion = NOW()
          WHERE id = (interaccion->>'producto_id')::BIGINT;
          
        WHEN 'compartido' THEN
          UPDATE producto 
          SET 
            total_compartidos = total_compartidos + 1,
            fecha_ultima_interaccion = NOW()
          WHERE id = (interaccion->>'producto_id')::BIGINT;
          
        WHEN 'click_instagram' THEN
          UPDATE producto 
          SET 
            total_clicks_instagram = total_clicks_instagram + 1,
            fecha_ultima_interaccion = NOW()
          WHERE id = (interaccion->>'producto_id')::BIGINT;
          
        WHEN 'click_facebook' THEN
          UPDATE producto 
          SET 
            total_clicks_facebook = total_clicks_facebook + 1,
            fecha_ultima_interaccion = NOW()
          WHERE id = (interaccion->>'producto_id')::BIGINT;
      END CASE;
      
      prod_count := prod_count + 1;
    END IF;
    
    -- Actualizar tienda si es visita a tienda
    IF (interaccion->>'tienda_id') IS NOT NULL AND (interaccion->>'tipo_interaccion') = 'visita_tienda' THEN
      UPDATE tienda 
      SET 
        total_visitas = total_visitas + 1,
        fecha_ultima_visita = NOW()
      WHERE id = (interaccion->>'tienda_id')::BIGINT;
      
      store_count := store_count + 1;
    END IF;
    
    -- Actualizar contador de contactos de tienda
    IF (interaccion->>'tienda_id') IS NOT NULL AND (interaccion->>'tipo_interaccion') = 'click_whatsapp' THEN
      UPDATE tienda 
      SET total_contactos_whatsapp = total_contactos_whatsapp + 1
      WHERE id = (interaccion->>'tienda_id')::BIGINT;
    END IF;
  END LOOP;
  
  RETURN QUERY SELECT TRUE, prod_count, store_count;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION actualizar_estadisticas_lote IS 'Actualiza estadísticas de productos y tiendas en lote a partir de JSON';

-- =========================================
-- FUNCIÓN: Obtener estadísticas de tienda
-- =========================================

CREATE OR REPLACE FUNCTION obtener_estadisticas_tienda(
  p_tienda_id BIGINT,
  p_fecha_inicio DATE DEFAULT CURRENT_DATE - INTERVAL '30 days',
  p_fecha_fin DATE DEFAULT CURRENT_DATE
)
RETURNS TABLE(
  total_productos INTEGER,
  total_visualizaciones BIGINT,
  total_clicks_whatsapp BIGINT,
  total_compartidos BIGINT,
  producto_mas_visto TEXT,
  producto_mas_contactado TEXT,
  tasa_contacto DECIMAL
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COUNT(p.id)::INTEGER as total_productos,
    COALESCE(SUM(p.total_visualizaciones), 0) as total_visualizaciones,
    COALESCE(SUM(p.total_clicks_whatsapp), 0) as total_clicks_whatsapp,
    COALESCE(SUM(p.total_compartidos), 0) as total_compartidos,
    (SELECT nombre FROM producto WHERE tienda_id = p_tienda_id ORDER BY total_visualizaciones DESC LIMIT 1) as producto_mas_visto,
    (SELECT nombre FROM producto WHERE tienda_id = p_tienda_id ORDER BY total_clicks_whatsapp DESC LIMIT 1) as producto_mas_contactado,
    CASE 
      WHEN COALESCE(SUM(p.total_visualizaciones), 0) > 0 
      THEN (COALESCE(SUM(p.total_clicks_whatsapp), 0)::DECIMAL / SUM(p.total_visualizaciones) * 100)
      ELSE 0 
    END as tasa_contacto
  FROM producto p
  WHERE p.tienda_id = p_tienda_id
    AND p.estado_producto = 'publicado';
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION obtener_estadisticas_tienda IS 'Obtiene resumen de estadísticas de una tienda';

-- =========================================
-- TABLA: Estadísticas Históricas Diarias
-- =========================================
-- Permite consultar histórico de estadísticas por rango de fechas
-- Se actualiza automáticamente cuando llegan lotes de interacciones

CREATE TABLE IF NOT EXISTS estadisticas_diarias (
  id BIGSERIAL PRIMARY KEY,
  tienda_id BIGINT REFERENCES tienda(id) ON DELETE CASCADE,
  producto_id BIGINT REFERENCES producto(id) ON DELETE CASCADE,
  fecha DATE NOT NULL,
  
  -- Contadores del día
  visualizaciones INTEGER DEFAULT 0,
  clicks_whatsapp INTEGER DEFAULT 0,
  compartidos INTEGER DEFAULT 0,
  clicks_instagram INTEGER DEFAULT 0,
  clicks_facebook INTEGER DEFAULT 0,
  
  -- Metadata
  sesiones_unicas INTEGER DEFAULT 0,
  dispositivos_mobile INTEGER DEFAULT 0,
  dispositivos_desktop INTEGER DEFAULT 0,
  
  -- Timestamps
  creado_en TIMESTAMP DEFAULT NOW(),
  actualizado_en TIMESTAMP DEFAULT NOW(),
  
  -- Constraint para evitar duplicados por producto/tienda/fecha
  UNIQUE(tienda_id, producto_id, fecha)
);

-- Índices para consultas por rango de fechas
CREATE INDEX idx_estadisticas_diarias_tienda_fecha ON estadisticas_diarias(tienda_id, fecha DESC);
CREATE INDEX idx_estadisticas_diarias_producto_fecha ON estadisticas_diarias(producto_id, fecha DESC);
CREATE INDEX idx_estadisticas_diarias_fecha ON estadisticas_diarias(fecha DESC);

-- Comentarios
COMMENT ON TABLE estadisticas_diarias IS 'Histórico de estadísticas agregadas por día para análisis temporal';
COMMENT ON COLUMN estadisticas_diarias.sesiones_unicas IS 'Número de sesiones únicas del día';

-- =========================================
-- FUNCIÓN: Registrar estadísticas diarias
-- =========================================
-- Se llama automáticamente al procesar lotes

CREATE OR REPLACE FUNCTION registrar_estadistica_diaria(
  p_tienda_id BIGINT,
  p_producto_id BIGINT,
  p_fecha DATE,
  p_tipo VARCHAR,
  p_sesion_id VARCHAR DEFAULT NULL,
  p_dispositivo VARCHAR DEFAULT NULL
)
RETURNS VOID AS $$
BEGIN
  -- Insertar o actualizar estadísticas del día
  INSERT INTO estadisticas_diarias (
    tienda_id,
    producto_id,
    fecha,
    visualizaciones,
    clicks_whatsapp,
    compartidos,
    clicks_instagram,
    clicks_facebook,
    dispositivos_mobile,
    dispositivos_desktop
  ) VALUES (
    p_tienda_id,
    p_producto_id,
    p_fecha,
    CASE WHEN p_tipo = 'visualizacion' THEN 1 ELSE 0 END,
    CASE WHEN p_tipo = 'click_whatsapp' THEN 1 ELSE 0 END,
    CASE WHEN p_tipo = 'compartido' THEN 1 ELSE 0 END,
    CASE WHEN p_tipo = 'click_instagram' THEN 1 ELSE 0 END,
    CASE WHEN p_tipo = 'click_facebook' THEN 1 ELSE 0 END,
    CASE WHEN p_dispositivo = 'mobile' THEN 1 ELSE 0 END,
    CASE WHEN p_dispositivo = 'desktop' THEN 1 ELSE 0 END
  )
  ON CONFLICT (tienda_id, producto_id, fecha)
  DO UPDATE SET
    visualizaciones = estadisticas_diarias.visualizaciones + 
      CASE WHEN p_tipo = 'visualizacion' THEN 1 ELSE 0 END,
    clicks_whatsapp = estadisticas_diarias.clicks_whatsapp + 
      CASE WHEN p_tipo = 'click_whatsapp' THEN 1 ELSE 0 END,
    compartidos = estadisticas_diarias.compartidos + 
      CASE WHEN p_tipo = 'compartido' THEN 1 ELSE 0 END,
    clicks_instagram = estadisticas_diarias.clicks_instagram + 
      CASE WHEN p_tipo = 'click_instagram' THEN 1 ELSE 0 END,
    clicks_facebook = estadisticas_diarias.clicks_facebook + 
      CASE WHEN p_tipo = 'click_facebook' THEN 1 ELSE 0 END,
    dispositivos_mobile = estadisticas_diarias.dispositivos_mobile + 
      CASE WHEN p_dispositivo = 'mobile' THEN 1 ELSE 0 END,
    dispositivos_desktop = estadisticas_diarias.dispositivos_desktop + 
      CASE WHEN p_dispositivo = 'desktop' THEN 1 ELSE 0 END,
    actualizado_en = NOW();
END;
$$ LANGUAGE plpgsql;

-- =========================================
-- FUNCIÓN: Actualizar estadísticas en lote (MEJORADA)
-- =========================================
-- Ahora también registra en la tabla de histórico

CREATE OR REPLACE FUNCTION actualizar_estadisticas_lote(
  interacciones_json JSONB
)
RETURNS TABLE(
  success BOOLEAN,
  productos_actualizados INTEGER,
  tiendas_actualizadas INTEGER
) AS $$
DECLARE
  interaccion JSONB;
  prod_count INTEGER := 0;
  store_count INTEGER := 0;
BEGIN
  -- Iterar sobre cada interacción del JSON
  FOR interaccion IN SELECT * FROM jsonb_array_elements(interacciones_json)
  LOOP
    -- Actualizar contadores totales en producto
    IF (interaccion->>'producto_id') IS NOT NULL THEN
      CASE interaccion->>'tipo_interaccion'
        WHEN 'visualizacion' THEN
          UPDATE producto 
          SET 
            total_visualizaciones = total_visualizaciones + 1,
            fecha_ultima_interaccion = NOW()
          WHERE id = (interaccion->>'producto_id')::BIGINT;
          
        WHEN 'click_whatsapp' THEN
          UPDATE producto 
          SET 
            total_clicks_whatsapp = total_clicks_whatsapp + 1,
            fecha_ultima_interaccion = NOW()
          WHERE id = (interaccion->>'producto_id')::BIGINT;
          
        WHEN 'compartido' THEN
          UPDATE producto 
          SET 
            total_compartidos = total_compartidos + 1,
            fecha_ultima_interaccion = NOW()
          WHERE id = (interaccion->>'producto_id')::BIGINT;
          
        WHEN 'click_instagram' THEN
          UPDATE producto 
          SET 
            total_clicks_instagram = total_clicks_instagram + 1,
            fecha_ultima_interaccion = NOW()
          WHERE id = (interaccion->>'producto_id')::BIGINT;
          
        WHEN 'click_facebook' THEN
          UPDATE producto 
          SET 
            total_clicks_facebook = total_clicks_facebook + 1,
            fecha_ultima_interaccion = NOW()
          WHERE id = (interaccion->>'producto_id')::BIGINT;
      END CASE;
      
      -- Registrar en histórico diario
      PERFORM registrar_estadistica_diaria(
        (interaccion->>'tienda_id')::BIGINT,
        (interaccion->>'producto_id')::BIGINT,
        CURRENT_DATE,
        interaccion->>'tipo_interaccion',
        interaccion->>'sesion_id',
        interaccion->>'dispositivo'
      );
      
      prod_count := prod_count + 1;
    END IF;
    
    -- Actualizar tienda si es visita a tienda
    IF (interaccion->>'tienda_id') IS NOT NULL AND (interaccion->>'tipo_interaccion') = 'visita_tienda' THEN
      UPDATE tienda 
      SET 
        total_visitas = total_visitas + 1,
        fecha_ultima_visita = NOW()
      WHERE id = (interaccion->>'tienda_id')::BIGINT;
      
      store_count := store_count + 1;
    END IF;
    
    -- Actualizar contador de contactos de tienda
    IF (interaccion->>'tienda_id') IS NOT NULL AND (interaccion->>'tipo_interaccion') = 'click_whatsapp' THEN
      UPDATE tienda 
      SET total_contactos_whatsapp = total_contactos_whatsapp + 1
      WHERE id = (interaccion->>'tienda_id')::BIGINT;
    END IF;
  END LOOP;
  
  RETURN QUERY SELECT TRUE, prod_count, store_count;
END;
$$ LANGUAGE plpgsql;

-- =========================================
-- FUNCIÓN: Obtener estadísticas por rango de fechas
-- =========================================

CREATE OR REPLACE FUNCTION obtener_estadisticas_por_rango(
  p_tienda_id BIGINT,
  p_producto_id BIGINT DEFAULT NULL,
  p_fecha_inicio DATE DEFAULT CURRENT_DATE - INTERVAL '30 days',
  p_fecha_fin DATE DEFAULT CURRENT_DATE
)
RETURNS TABLE(
  fecha DATE,
  visualizaciones BIGINT,
  clicks_whatsapp BIGINT,
  compartidos BIGINT,
  clicks_instagram BIGINT,
  clicks_facebook BIGINT,
  dispositivos_mobile BIGINT,
  dispositivos_desktop BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    e.fecha,
    COALESCE(SUM(e.visualizaciones), 0) as visualizaciones,
    COALESCE(SUM(e.clicks_whatsapp), 0) as clicks_whatsapp,
    COALESCE(SUM(e.compartidos), 0) as compartidos,
    COALESCE(SUM(e.clicks_instagram), 0) as clicks_instagram,
    COALESCE(SUM(e.clicks_facebook), 0) as clicks_facebook,
    COALESCE(SUM(e.dispositivos_mobile), 0) as dispositivos_mobile,
    COALESCE(SUM(e.dispositivos_desktop), 0) as dispositivos_desktop
  FROM estadisticas_diarias e
  WHERE e.tienda_id = p_tienda_id
    AND (p_producto_id IS NULL OR e.producto_id = p_producto_id)
    AND e.fecha BETWEEN p_fecha_inicio AND p_fecha_fin
  GROUP BY e.fecha
  ORDER BY e.fecha DESC;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION obtener_estadisticas_por_rango IS 'Obtiene estadísticas históricas por rango de fechas';

-- =========================================
-- POLÍTICAS DE SEGURIDAD (RLS)
-- =========================================

-- Habilitar RLS en tabla de histórico
ALTER TABLE estadisticas_diarias ENABLE ROW LEVEL SECURITY;

-- Política simple: permitir lectura a usuarios autenticados
-- NOTA: Más adelante integrar con Clerk para filtrar por propietario
CREATE POLICY "Usuarios autenticados ven estadísticas"
  ON estadisticas_diarias
  FOR SELECT
  TO authenticated, anon
  USING (true);

-- TODO: Cuando integres Clerk con Supabase RLS, cambiar por:
-- CREATE POLICY "Propietarios ven sus estadísticas"
--   ON estadisticas_diarias
--   FOR SELECT
--   USING (
--     tienda_id IN (
--       SELECT id FROM tienda 
--       WHERE id_propietario = (
--         SELECT id FROM usuario WHERE clerk_id = current_setting('request.jwt.claims', true)::json->>'sub'
--       )
--     )
--   );

-- =========================================
-- GRANT PERMISSIONS
-- =========================================

-- Permitir ejecución de funciones
GRANT EXECUTE ON FUNCTION actualizar_estadisticas_lote TO authenticated, anon;
GRANT EXECUTE ON FUNCTION obtener_estadisticas_tienda TO authenticated;
GRANT EXECUTE ON FUNCTION obtener_estadisticas_por_rango TO authenticated;
GRANT EXECUTE ON FUNCTION registrar_estadistica_diaria TO authenticated;

-- Permitir acceso a tabla de histórico
GRANT SELECT ON estadisticas_diarias TO authenticated;

-- =========================================
-- FIN DE MIGRACIÓN
-- =========================================
