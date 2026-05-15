/**
 * =========================================
 * CONFIGURACIÓN DEL CLIENTE DE SUPABASE
 * =========================================
 * 
 * Este archivo configura el cliente de Supabase para conectarse
 * a la base de datos PostgreSQL en la nube.
 * 
 * @module backend/config/supabase.client.config
 * @description Cliente principal de Supabase para operaciones de base de datos
 * @author Comercio en Santander
 * @created 2026-01-14
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Configurar __dirname para ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Cargar variables de entorno desde backend/.env.local (dos niveles arriba)
dotenv.config({ path: path.join(__dirname, '../../.env.local') });
// Fallback: cargar desde el .env.local de la raiz del proyecto
dotenv.config({ path: path.join(__dirname, '../../../.env.local') });

// =========================================
// VALIDACIÓN DE VARIABLES DE ENTORNO
// =========================================
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    '❌ ERROR: Faltan credenciales de Supabase.\n' +
    'Asegúrate de configurar en backend/.env.local:\n' +
    '  - NEXT_PUBLIC_SUPABASE_URL\n' +
    '  - NEXT_PUBLIC_SUPABASE_ANON_KEY\n' +
    'Obtén estas credenciales en: https://supabase.com/dashboard/project/_/settings/api'
  );
}

// =========================================
// CLIENTE DE SUPABASE (CON ANON KEY)
// =========================================
/**
 * Cliente de Supabase para operaciones públicas
 * Usa la clave anónima (anon key) que respeta Row Level Security (RLS)
 * 
 * @type {import('@supabase/supabase-js').SupabaseClient}
 * @description Cliente para consultas que respetan las políticas de seguridad
 */
export const supabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
  db: {
    schema: 'public',
  },
  global: {
    headers: {
      'x-application-name': 'comercio-santander-frontend',
    },
  },
});

// =========================================
// CLIENTE ADMIN (CON SERVICE ROLE)
// =========================================
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseServiceKey) {
  console.warn(
    '⚠️ ADVERTENCIA: SUPABASE_SERVICE_ROLE_KEY no está configurado.\n' +
    'El cliente admin no estará disponible. Configúralo en backend/.env.local'
  );
}

/**
 * Cliente de Supabase con privilegios administrativos
 * Usa la clave de Service Role que bypasea Row Level Security (RLS)
 * 
 * ⚠️ USAR SOLO EN BACKEND - NO EXPONER EN FRONTEND
 * 
 * @type {import('@supabase/supabase-js').SupabaseClient}
 * @description Cliente para operaciones administrativas (migraciones, scripts)
 */
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey || supabaseAnonKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
  db: {
    schema: 'public',
  },
  global: {
    headers: {
      'x-application-name': 'comercio-santander-admin',
    },
  },
});

// =========================================
// UTILIDADES DE CONEXIÓN
// =========================================

/**
 * Verifica la conexión con Supabase
 * @returns {Promise<boolean>} true si la conexión es exitosa
 */
export async function testConnection() {
  try {
    const { data, error } = await supabaseClient
      .from('tienda')
      .select('id')
      .limit(1);
    
    if (error) {
      console.error('❌ Error al conectar con Supabase:', error.message);
      return false;
    }
    
    console.log('✅ Conexión con Supabase exitosa');
    return true;
  } catch (error) {
    console.error('❌ Error crítico al conectar con Supabase:', error);
    return false;
  }
}

/**
 * Obtiene información de la base de datos
 * @returns {Promise<Object>} Información de la base de datos
 */
export async function getDatabaseInfo() {
  try {
    const { data: stores } = await supabaseClient
      .from('tienda')
      .select('id', { count: 'exact', head: true });
    
    const { data: products } = await supabaseClient
      .from('producto')
      .select('id', { count: 'exact', head: true });
    
    return {
      url: supabaseUrl,
      connected: true,
      tables: {
        stores: stores?.length || 0,
        products: products?.length || 0,
      },
    };
  } catch (error) {
    return {
      url: supabaseUrl,
      connected: false,
      error: error.message,
    };
  }
}

// Exportar por defecto el cliente principal
export default supabaseClient;
