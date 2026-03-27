/**
 * =========================================
 * MODELO DE DATOS: CONFIG EQUIPO MARKETING
 * =========================================
 * 
 * Define CRUD para configuración global del equipo de marketing
 * (WhatsApp, título, descripción)
 * 
 * @module backend/models/equipo_marketing/EquipoMarketingConfig.model
 * @author Comercio en Santander
 * @created 2026-03-12
 */

import { supabaseClient, supabaseAdmin } from '../../config/supabase.client.config.js';

export const TABLE_NAME = 'configuracion_equipo_marketing';

export const CONFIG_COLUMNS = {
  ID: 'id',
  NUMERO_WHATSAPP: 'numero_whatsapp',
  TITULO_SECCION: 'titulo_seccion',
  DESCRIPCION_GENERAL: 'descripcion_general',
  LOGO: 'logo',
  CREADO_EN: 'creado_en',
  ACTUALIZADO_EN: 'actualizado_en',
};

/**
 * Obtener configuración (generalmente una sola fila)
 */
export async function getConfig() {
  try {
    const { data, error } = await supabaseClient
      .from(TABLE_NAME)
      .select('*')
      .limit(1)
      .maybeSingle();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('❌ Error al obtener configuración equipo marketing:', error);
    throw error;
  }
}

/**
 * Obtener configuración por ID (para unicidad)
 */
export async function getConfigById(id) {
  try {
    const { data, error } = await supabaseClient
      .from(TABLE_NAME)
      .select('*')
      .eq(CONFIG_COLUMNS.ID, id)
      .maybeSingle();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('❌ Error al obtener configuración por ID:', error);
    throw error;
  }
}

/**
 * Actualizar configuración
 */
export async function updateConfig(id, updates) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .update({
        ...updates,
        actualizado_en: new Date().toISOString(),
      })
      .eq(CONFIG_COLUMNS.ID, id)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('❌ Error al actualizar configuración:', error);
    throw error;
  }
}

/**
 * Crear configuración (en caso de que no exista)
 */
export async function createConfig(configData) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .insert({
        numero_whatsapp: configData.numero_whatsapp,
        titulo_seccion: configData.titulo_seccion || 'Equipo de Marketing',
        descripcion_general: configData.descripcion_general,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('❌ Error al crear configuración:', error);
    throw error;
  }
}

// Exportar como default y con alias
export default {
  getConfig,
  getConfigById,
  updateConfig,
  createConfig,
};
