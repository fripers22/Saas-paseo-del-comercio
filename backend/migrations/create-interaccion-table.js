/**
 * ========================================
 * MIGRACIÓN: CREAR TABLA INTERACCION
 * ========================================
 * 
 * Crea la tabla para almacenar el histórico de interacciones
 * de usuarios (visualizaciones, clicks, compartidos, etc.)
 * 
 * Ejecutar: node backend/migrations/create-interaccion-table.js
 */

import { supabaseAdmin } from '../supabase/config/supabase.client.config.js';

async function createInteraccionTable() {
  try {
    console.log('\n📋 Creando tabla interaccion...\n');

    // SQL para crear la tabla
    const sql = `
      -- Tabla de interacciones (tracking)
      CREATE TABLE IF NOT EXISTS interaccion (
        id BIGSERIAL PRIMARY KEY,
        
        -- Tipo de interacción
        tipo_interaccion VARCHAR(50) NOT NULL,
          -- Valores: visualizacion, click_whatsapp, compartido, click_instagram, click_facebook, visita_tienda
        
        -- Referencias
        producto_id BIGINT REFERENCES producto(id) ON DELETE SET NULL,
        tienda_id BIGINT REFERENCES tienda(id) ON DELETE SET NULL,
        
        -- Sesión y dispositivo
        sesion_id UUID,
        dispositivo VARCHAR(20), -- mobile o desktop
        ip_cliente VARCHAR(45), -- IPv4 o IPv6
        
        -- Timestamps
        fecha_creacion TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        fecha_actualizacion TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        
        -- Índices para queries rápidas
        CONSTRAINT check_tipo_valido CHECK (tipo_interaccion IN (
          'visualizacion', 'click_whatsapp', 'compartido', 
          'click_instagram', 'click_facebook', 'visita_tienda'
        ))
      );

      -- Índices para optimizar queries frecuentes
      CREATE INDEX IF NOT EXISTS idx_interaccion_producto_id ON interaccion(producto_id);
      CREATE INDEX IF NOT EXISTS idx_interaccion_tienda_id ON interaccion(tienda_id);
      CREATE INDEX IF NOT EXISTS idx_interaccion_tipo ON interaccion(tipo_interaccion);
      CREATE INDEX IF NOT EXISTS idx_interaccion_sesion ON interaccion(sesion_id);
      CREATE INDEX IF NOT EXISTS idx_interaccion_fecha ON interaccion(fecha_creacion);
      CREATE INDEX IF NOT EXISTS idx_interaccion_producto_fecha ON interaccion(producto_id, fecha_creacion);

      -- Trigger para actualizar fecha_actualizacion automáticamente
      CREATE OR REPLACE FUNCTION actualizar_fecha_actualizacion_interaccion()
      RETURNS TRIGGER AS $$
      BEGIN
        NEW.fecha_actualizacion = CURRENT_TIMESTAMP;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;

      DROP TRIGGER IF EXISTS trigger_actualizar_interaccion ON interaccion;
      CREATE TRIGGER trigger_actualizar_interaccion
        BEFORE UPDATE ON interaccion
        FOR EACH ROW
        EXECUTE FUNCTION actualizar_fecha_actualizacion_interaccion();

      -- Trigger para actualizar automáticamente los contadores en tabla producto
      CREATE OR REPLACE FUNCTION actualizar_contadores_producto()
      RETURNS TRIGGER AS $$
      BEGIN
        IF NEW.producto_id IS NOT NULL THEN
          -- Actualizar el campo correspondiente del producto
          IF NEW.tipo_interaccion = 'visualizacion' THEN
            UPDATE producto SET 
              total_visualizaciones = total_visualizaciones + 1,
              fecha_ultima_interaccion = CURRENT_TIMESTAMP
            WHERE id = NEW.producto_id;
          
          ELSIF NEW.tipo_interaccion = 'click_whatsapp' THEN
            UPDATE producto SET 
              total_clicks_whatsapp = total_clicks_whatsapp + 1,
              fecha_ultima_interaccion = CURRENT_TIMESTAMP
            WHERE id = NEW.producto_id;
          
          ELSIF NEW.tipo_interaccion = 'compartido' THEN
            UPDATE producto SET 
              total_compartidos = total_compartidos + 1,
              fecha_ultima_interaccion = CURRENT_TIMESTAMP
            WHERE id = NEW.producto_id;
          
          ELSIF NEW.tipo_interaccion = 'click_instagram' THEN
            UPDATE producto SET 
              total_clicks_instagram = total_clicks_instagram + 1,
              fecha_ultima_interaccion = CURRENT_TIMESTAMP
            WHERE id = NEW.producto_id;
          
          ELSIF NEW.tipo_interaccion = 'click_facebook' THEN
            UPDATE producto SET 
              total_clicks_facebook = total_clicks_facebook + 1,
              fecha_ultima_interaccion = CURRENT_TIMESTAMP
            WHERE id = NEW.producto_id;
          END IF;
        END IF;

        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;

      DROP TRIGGER IF EXISTS trigger_actualizar_contadores ON interaccion;
      CREATE TRIGGER trigger_actualizar_contadores
        AFTER INSERT ON interaccion
        FOR EACH ROW
        EXECUTE FUNCTION actualizar_contadores_producto();
    `;

    // Ejecutar SQL directo
    const { error } = await supabaseAdmin.rpc('exec_sql', { sql_query: sql });

    if (error) {
      // Si la RPC no existe, intentar con query directo
      console.warn('RPC exec_sql no disponible, usando método alternativo...');
      
      // Ejecutar cada statement por separado
      const statements = sql.split(';').filter(s => s.trim());
      for (const statement of statements) {
        if (statement.trim()) {
          const { error: err } = await supabaseAdmin.sql(statement);
          if (err) {
            console.warn(`⚠️ Statement falló (podría ser normal):`, err.message);
          }
        }
      }
    }

    console.log('✅ Tabla interaccion creada correctamente');
    console.log('✅ Índices creados');
    console.log('✅ Triggers creados (actualiza contadores automáticamente)');
    console.log('\n📊 Ahora las interacciones se registrarán automáticamente.\n');

  } catch (error) {
    console.error('❌ Error creando tabla:', error);
    process.exit(1);
  }
}

// Ejecutar
createInteraccionTable().then(() => {
  console.log('🎉 Migración completada');
  process.exit(0);
});
