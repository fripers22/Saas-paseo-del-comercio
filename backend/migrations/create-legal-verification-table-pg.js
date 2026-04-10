import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import pg from 'pg';

const { Client } = pg;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../..');

// Cargar variables primero desde .env raíz y luego permitir override desde backend/.env.local
dotenv.config({ path: path.join(projectRoot, '.env') });
dotenv.config({ path: path.join(projectRoot, 'backend/.env.local'), override: true });

function required(name) {
  const value = process.env[name];
  if (!value || String(value).trim() === '') {
    throw new Error(`Falta variable de entorno requerida: ${name}`);
  }
  return value;
}

async function run() {
  const client = new Client({
    host: required('SUPABASE_DB_HOST'),
    port: Number(process.env.SUPABASE_DB_PORT || 5432),
    database: required('SUPABASE_DB_NAME'),
    user: required('SUPABASE_DB_USER'),
    password: required('SUPABASE_DB_PASSWORD'),
    ssl: process.env.SUPABASE_DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
  });

  const sql = `
    CREATE TABLE IF NOT EXISTS public.usuario_verificacion_legal (
      id BIGSERIAL PRIMARY KEY,
      usuario_id BIGINT NOT NULL UNIQUE REFERENCES public.usuario(id) ON DELETE CASCADE,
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
      revisado_por_usuario_id BIGINT REFERENCES public.usuario(id) ON DELETE SET NULL,
      fecha_revision TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      CONSTRAINT chk_estado_verificacion
        CHECK (estado_verificacion IN ('pendiente', 'aprobado', 'rechazado'))
    );

    CREATE INDEX IF NOT EXISTS idx_verif_usuario_id
      ON public.usuario_verificacion_legal(usuario_id);

    CREATE INDEX IF NOT EXISTS idx_verif_estado
      ON public.usuario_verificacion_legal(estado_verificacion);

    CREATE INDEX IF NOT EXISTS idx_verif_updated_at
      ON public.usuario_verificacion_legal(updated_at DESC);

    CREATE OR REPLACE FUNCTION public.set_updated_at_usuario_verif_legal()
    RETURNS TRIGGER AS $$
    BEGIN
      NEW.updated_at = NOW();
      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;

    DROP TRIGGER IF EXISTS trg_usuario_verif_legal_updated_at
      ON public.usuario_verificacion_legal;

    CREATE TRIGGER trg_usuario_verif_legal_updated_at
      BEFORE UPDATE ON public.usuario_verificacion_legal
      FOR EACH ROW
      EXECUTE FUNCTION public.set_updated_at_usuario_verif_legal();
  `;

  await client.connect();

  try {
    await client.query(sql);
    const check = await client.query(`
      SELECT to_regclass('public.usuario_verificacion_legal') AS table_name
    `);

    const tableName = check.rows?.[0]?.table_name;
    if (!tableName) {
      throw new Error('No se pudo verificar la creación de la tabla usuario_verificacion_legal');
    }

    console.log('✅ Tabla usuario_verificacion_legal lista:', tableName);
  } finally {
    await client.end();
  }
}

run().catch((error) => {
  console.error('❌ Error creando tabla usuario_verificacion_legal:', error.message);
  process.exit(1);
});
