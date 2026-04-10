import { supabaseAdmin } from '../supabase/config/supabase.client.config.js';

async function createLegalVerificationTable() {
  const sql = `
    CREATE TABLE IF NOT EXISTS usuario_verificacion_legal (
      id BIGSERIAL PRIMARY KEY,
      usuario_id BIGINT NOT NULL UNIQUE REFERENCES usuario(id) ON DELETE CASCADE,
      clerk_user_id TEXT NOT NULL,
      nombre_comercio TEXT NOT NULL,
      razon_social TEXT,
      tipo_documento TEXT NOT NULL,
      numero_documento TEXT NOT NULL,
      numero_registro_camara TEXT,
      url_documento_identidad TEXT,
      url_documento_camara_comercio TEXT,
      url_documento_rut TEXT,
      estado_verificacion TEXT NOT NULL DEFAULT 'pendiente',
      observaciones_admin TEXT,
      revisado_por_usuario_id BIGINT REFERENCES usuario(id) ON DELETE SET NULL,
      fecha_revision TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      CONSTRAINT chk_estado_verificacion
        CHECK (estado_verificacion IN ('pendiente', 'aprobado', 'rechazado'))
    );

    CREATE INDEX IF NOT EXISTS idx_verif_usuario_id ON usuario_verificacion_legal(usuario_id);
    CREATE INDEX IF NOT EXISTS idx_verif_estado ON usuario_verificacion_legal(estado_verificacion);
    CREATE INDEX IF NOT EXISTS idx_verif_updated_at ON usuario_verificacion_legal(updated_at DESC);

    CREATE OR REPLACE FUNCTION set_updated_at_usuario_verif_legal()
    RETURNS TRIGGER AS $$
    BEGIN
      NEW.updated_at = NOW();
      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;

    DROP TRIGGER IF EXISTS trg_usuario_verif_legal_updated_at ON usuario_verificacion_legal;
    CREATE TRIGGER trg_usuario_verif_legal_updated_at
      BEFORE UPDATE ON usuario_verificacion_legal
      FOR EACH ROW
      EXECUTE FUNCTION set_updated_at_usuario_verif_legal();
  `;

  const { error } = await supabaseAdmin.rpc('exec_sql', { sql_query: sql });

  if (error) {
    console.error('Error ejecutando migración usuario_verificacion_legal:', error.message);
    process.exit(1);
  }

  console.log('Tabla usuario_verificacion_legal creada/actualizada correctamente.');
}

createLegalVerificationTable()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Error en migración:', error);
    process.exit(1);
  });
