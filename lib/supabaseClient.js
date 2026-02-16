/**
 * Cliente de Supabase para el Frontend
 * Incluye soporte para Realtime (WebSockets)
 */
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Faltan variables de entorno de Supabase');
}

// Determinar el protocolo WebSocket correcto basado en la URL HTTP
const wsProtocol = supabaseUrl?.startsWith('https') ? 'wss' : 'ws';
const realtimeUrl = supabaseUrl?.replace(/^http(s)?:\/\//, `${wsProtocol}://`);

// Cliente de Supabase con Realtime habilitado
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  realtime: {
    transport: typeof WebSocket !== 'undefined' ? WebSocket : null,
    timeout: 10000,
    params: {
      eventsPerSecond: 10
    },
    headers: {
      'X-Client-Info': 'supabase-js-web'
    }
  },
  auth: {
    persistSession: true,
    autoRefreshToken: true
  }
});

export default supabase;
