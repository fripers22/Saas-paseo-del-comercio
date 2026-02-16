/**
 * =========================================
 * API: STREAM DE NOTIFICACIONES (SSE)
 * =========================================
 * 
 * Server-Sent Events endpoint para notificaciones en tiempo real
 * Usa Supabase Realtime para escuchar cambios en la tabla de notificaciones
 * 
 * @route GET /api/notificaciones/stream
 * @author Comercio en Santander
 * @created 2026-01-22
 */

import { getAuth } from '@clerk/nextjs/server';
import { supabaseAdmin } from '../../../backend/supabase/config/supabase.client.config.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  try {
    // Verificar autenticación
    const { userId: clerkUserId } = getAuth(req);
    if (!clerkUserId) {
      return res.status(401).json({ error: 'No autenticado' });
    }

    // Obtener usuario de la base de datos
    const { data: usuario, error: userError } = await supabaseAdmin
      .from('usuario')
      .select('id')
      .eq('clerk_user_id', clerkUserId)
      .single();

    if (userError || !usuario) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    const usuarioId = usuario.id;

    // Configurar headers para SSE
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no'); // Desactivar buffering en nginx

    // Enviar mensaje inicial
    res.write(`data: ${JSON.stringify({ type: 'connected', timestamp: new Date().toISOString() })}\n\n`);

    // Enviar conteo inicial de notificaciones no leídas
    const { count: unreadCount } = await supabaseAdmin
      .from('notificacion')
      .select('*', { count: 'exact', head: true })
      .eq('destinatario_id', usuarioId)
      .eq('leida', false);

    res.write(`data: ${JSON.stringify({ 
      type: 'count', 
      count: unreadCount || 0,
      timestamp: new Date().toISOString()
    })}\n\n`);

    // Suscribirse a cambios en la tabla de notificaciones usando Supabase Realtime
    const channel = supabaseAdmin
      .channel(`notifications:${usuarioId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notificacion',
          filter: `destinatario_id=eq.${usuarioId}`
        },
        async (payload) => {
          try {
            const { count: newCount } = await supabaseAdmin
              .from('notificacion')
              .select('*', { count: 'exact', head: true })
              .eq('destinatario_id', usuarioId)
              .eq('leida', false);

            // Enviar evento al cliente
            res.write(`data: ${JSON.stringify({
              type: 'new_notification',
              count: newCount || 0,
              notification: payload.new,
              timestamp: new Date().toISOString()
            })}\n\n`);
          } catch (error) {
            // Error silencioso
          }
        }
      )
      .subscribe();

    // Mantener la conexión abierta
    const keepAliveInterval = setInterval(() => {
      res.write(`: keepalive\n\n`);
    }, 30000); // Heartbeat cada 30 segundos

    // Cleanup cuando el cliente se desconecta
    req.on('close', () => {
      clearInterval(keepAliveInterval);
      supabaseAdmin.removeChannel(channel);
    });

  } catch (error) {
    res.write(`data: ${JSON.stringify({ type: 'error', message: error.message })}\n\n`);
    res.end();
  }
}
