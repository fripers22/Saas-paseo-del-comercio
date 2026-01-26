-- =========================================
-- FUNCIONES RPC PARA ESTADÍSTICAS
-- =========================================
-- Agregan funcionalidad para obtener estadísticas agrupadas
-- desde la tabla estadisticas_diarias que tiene registros por producto+tienda+fecha

-- =========================================
-- FUNCIÓN: Obtener estadísticas históricas agregadas por fecha
-- =========================================
-- Agrupa todos los productos de una tienda por fecha y suma las métricas
CREATE OR REPLACE FUNCTION obtener_estadisticas_historico(
  p_tienda_id BIGINT,
  p_fecha_inicio DATE,
  p_fecha_fin DATE
)
RETURNS TABLE (
  fecha DATE,
  visualizaciones BIGINT,
  clicks_whatsapp BIGINT,
  compartidos BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    ed.fecha,
    COALESCE(SUM(ed.visualizaciones), 0) AS visualizaciones,
    COALESCE(SUM(ed.clicks_whatsapp), 0) AS clicks_whatsapp,
    COALESCE(SUM(ed.compartidos), 0) AS compartidos
  FROM estadisticas_diarias ed
  WHERE ed.tienda_id = p_tienda_id
    AND ed.fecha >= p_fecha_inicio
    AND ed.fecha <= p_fecha_fin
  GROUP BY ed.fecha
  ORDER BY ed.fecha ASC;
END;
$$ LANGUAGE plpgsql STABLE;

COMMENT ON FUNCTION obtener_estadisticas_historico IS 'Obtiene estadísticas agregadas por fecha para una tienda (suma todos los productos)';

-- =========================================
-- FUNCIÓN: Obtener KPIs agregados de una tienda
-- =========================================
-- Calcula totales de todas las métricas para un rango de fechas
CREATE OR REPLACE FUNCTION obtener_kpis_tienda(
  p_tienda_id BIGINT,
  p_fecha_inicio DATE,
  p_fecha_fin DATE
)
RETURNS TABLE (
  total_visualizaciones BIGINT,
  total_clicks_whatsapp BIGINT,
  total_compartidos BIGINT,
  total_clicks_instagram BIGINT,
  total_clicks_facebook BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COALESCE(SUM(ed.visualizaciones), 0) AS total_visualizaciones,
    COALESCE(SUM(ed.clicks_whatsapp), 0) AS total_clicks_whatsapp,
    COALESCE(SUM(ed.compartidos), 0) AS total_compartidos,
    COALESCE(SUM(ed.clicks_instagram), 0) AS total_clicks_instagram,
    COALESCE(SUM(ed.clicks_facebook), 0) AS total_clicks_facebook
  FROM estadisticas_diarias ed
  WHERE ed.tienda_id = p_tienda_id
    AND ed.fecha >= p_fecha_inicio
    AND ed.fecha <= p_fecha_fin;
END;
$$ LANGUAGE plpgsql STABLE;

COMMENT ON FUNCTION obtener_kpis_tienda IS 'Obtiene KPIs totales de una tienda para un rango de fechas';

-- =========================================
-- FUNCIÓN: Obtener productos top por métrica
-- =========================================
-- Obtiene los productos con mejor desempeño en una métrica específica
-- sumando sus estadísticas en un rango de fechas
CREATE OR REPLACE FUNCTION obtener_productos_top(
  p_tienda_id BIGINT,
  p_metrica TEXT,
  p_limite INTEGER DEFAULT 5,
  p_fecha_inicio DATE DEFAULT NULL,
  p_fecha_fin DATE DEFAULT NULL
)
RETURNS TABLE (
  producto_id BIGINT,
  producto_nombre character varying,
  valor_metrica BIGINT
) AS $$
DECLARE
  v_fecha_inicio DATE;
  v_fecha_fin DATE;
BEGIN
  -- Si no se especifican fechas, usar últimos 30 días
  v_fecha_inicio := COALESCE(p_fecha_inicio, CURRENT_DATE - INTERVAL '30 days');
  v_fecha_fin := COALESCE(p_fecha_fin, CURRENT_DATE);
  
  -- Validar métrica
  IF p_metrica NOT IN ('visualizaciones', 'clicks_whatsapp', 'compartidos', 'clicks_instagram', 'clicks_facebook') THEN
    RAISE EXCEPTION 'Métrica inválida: %', p_metrica;
  END IF;
  
  -- Retornar productos ordenados por la métrica
  RETURN QUERY EXECUTE format('
    SELECT 
      ed.producto_id,
      p.nombre AS producto_nombre,
      COALESCE(SUM(ed.%I), 0)::BIGINT AS valor_metrica
    FROM estadisticas_diarias ed
    INNER JOIN producto p ON p.id = ed.producto_id
    WHERE ed.tienda_id = $1
      AND ed.fecha >= $2
      AND ed.fecha <= $3
      AND ed.producto_id IS NOT NULL
    GROUP BY ed.producto_id, p.nombre
    ORDER BY valor_metrica DESC
    LIMIT $4
  ', p_metrica)
  USING p_tienda_id, v_fecha_inicio, v_fecha_fin, p_limite;
END;
$$ LANGUAGE plpgsql STABLE;

COMMENT ON FUNCTION obtener_productos_top IS 'Obtiene los productos con mejor desempeño en una métrica (visualizaciones, clicks, compartidos)';

-- =========================================
-- FUNCIÓN: Obtener comparativa entre períodos
-- =========================================
-- Compara métricas entre dos períodos de tiempo
CREATE OR REPLACE FUNCTION obtener_comparativa_periodos(
  p_tienda_id BIGINT,
  p_fecha_inicio_actual DATE,
  p_fecha_fin_actual DATE,
  p_fecha_inicio_anterior DATE,
  p_fecha_fin_anterior DATE
)
RETURNS TABLE (
  metrica TEXT,
  valor_actual BIGINT,
  valor_anterior BIGINT,
  diferencia BIGINT,
  porcentaje_cambio NUMERIC
) AS $$
BEGIN
  RETURN QUERY
  WITH estadisticas_actual AS (
    SELECT 
      COALESCE(SUM(visualizaciones), 0) AS visualizaciones,
      COALESCE(SUM(clicks_whatsapp), 0) AS clicks_whatsapp,
      COALESCE(SUM(compartidos), 0) AS compartidos
    FROM estadisticas_diarias
    WHERE tienda_id = p_tienda_id
      AND fecha >= p_fecha_inicio_actual
      AND fecha <= p_fecha_fin_actual
  ),
  estadisticas_anterior AS (
    SELECT 
      COALESCE(SUM(visualizaciones), 0) AS visualizaciones,
      COALESCE(SUM(clicks_whatsapp), 0) AS clicks_whatsapp,
      COALESCE(SUM(compartidos), 0) AS compartidos
    FROM estadisticas_diarias
    WHERE tienda_id = p_tienda_id
      AND fecha >= p_fecha_inicio_anterior
      AND fecha <= p_fecha_fin_anterior
  )
  SELECT 
    'visualizaciones'::TEXT AS metrica,
    ea.visualizaciones AS valor_actual,
    eant.visualizaciones AS valor_anterior,
    (ea.visualizaciones - eant.visualizaciones) AS diferencia,
    CASE 
      WHEN eant.visualizaciones = 0 THEN 
        CASE WHEN ea.visualizaciones > 0 THEN 100.0 ELSE 0.0 END
      ELSE 
        ROUND(((ea.visualizaciones - eant.visualizaciones)::NUMERIC / eant.visualizaciones * 100), 2)
    END AS porcentaje_cambio
  FROM estadisticas_actual ea, estadisticas_anterior eant
  
  UNION ALL
  
  SELECT 
    'clicks_whatsapp'::TEXT,
    ea.clicks_whatsapp,
    eant.clicks_whatsapp,
    (ea.clicks_whatsapp - eant.clicks_whatsapp),
    CASE 
      WHEN eant.clicks_whatsapp = 0 THEN 
        CASE WHEN ea.clicks_whatsapp > 0 THEN 100.0 ELSE 0.0 END
      ELSE 
        ROUND(((ea.clicks_whatsapp - eant.clicks_whatsapp)::NUMERIC / eant.clicks_whatsapp * 100), 2)
    END
  FROM estadisticas_actual ea, estadisticas_anterior eant
  
  UNION ALL
  
  SELECT 
    'compartidos'::TEXT,
    ea.compartidos,
    eant.compartidos,
    (ea.compartidos - eant.compartidos),
    CASE 
      WHEN eant.compartidos = 0 THEN 
        CASE WHEN ea.compartidos > 0 THEN 100.0 ELSE 0.0 END
      ELSE 
        ROUND(((ea.compartidos - eant.compartidos)::NUMERIC / eant.compartidos * 100), 2)
    END
  FROM estadisticas_actual ea, estadisticas_anterior eant;
END;
$$ LANGUAGE plpgsql STABLE;

COMMENT ON FUNCTION obtener_comparativa_periodos IS 'Compara estadísticas entre dos períodos de tiempo y calcula crecimiento';

-- =========================================
-- PERMISOS
-- =========================================
-- Permitir ejecución autenticada de las funciones
GRANT EXECUTE ON FUNCTION obtener_estadisticas_historico TO authenticated;
GRANT EXECUTE ON FUNCTION obtener_kpis_tienda TO authenticated;
GRANT EXECUTE ON FUNCTION obtener_productos_top TO authenticated;
GRANT EXECUTE ON FUNCTION obtener_comparativa_periodos TO authenticated;
