/**
 * =========================================
 * CONFIGURACIÓN: CONTABO S3 STORAGE
 * =========================================
 * 
 * Configuración para el almacenamiento de imágenes en Contabo Object Storage
 * Compatible con la API de AWS S3
 * 
 * @module backend/image_storage/config
 * @author Comercio en Santander
 * @created 2026-01-15
 */

import { S3Client } from '@aws-sdk/client-s3';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Cargar variables de entorno
dotenv.config({ path: path.join(__dirname, '../.env.local') });

// =========================================
// CONFIGURACIÓN DEL CLIENTE S3
// =========================================

export const s3Config = {
  region: process.env.AWS_REGION || 'us-central-1',
  endpoint: process.env.S3_ENDPOINT_URL || 'https://usc1.contabostorage.com',
  forcePathStyle: true, // Necesario para Contabo
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || ''
  }
};

export const s3Client = new S3Client(s3Config);

// =========================================
// CONFIGURACIÓN DEL BUCKET
// =========================================

export const bucketConfig = {
  name: process.env.AWS_S3_BUCKET_NAME || 'paseocomercio',
  tenantId: process.env.CONTABO_TENANT_ID || '12552a4c7eec483c95e0775164233023',
  folderName: process.env.CONTABO_BUCKET_FOLDER || 'paseocomercio',
  baseUrl: process.env.S3_BASE_URL || 'https://usc1.contabostorage.com',
  
  // Carpetas para organizar las imágenes
  folders: {
    tiendas: 'tiendas',
    productos: 'productos',
    plazoletas: 'plazoletas',
    organizaciones: 'organizaciones', // Para imágenes de organizaciones (logo/banner)
    usuarios: 'usuarios',
    categorias: 'categorias',
    reviews: 'reviews', // Para imágenes de reseñas
    uploads: 'uploads' // Para archivos temporales o sin categorizar
  },
  
  // Configuración de límites
  maxFileSize: 5 * 1024 * 1024, // 5MB
  allowedMimeTypes: [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
    'image/avif',
    'image/gif'
  ]
};

/**
 * Construye la URL pública de Contabo (path-style)
 * NOTA: Si el bucket es privado, usar getSignedUrl() en su lugar
 * @param {string} key - Key del archivo en S3
 * @returns {string} URL pública completa
 */
export function buildPublicUrl(key) {
  // Formato path-style: https://usc1.contabostorage.com/bucket/key
  return `${bucketConfig.baseUrl}/${bucketConfig.name}/${key}`;
}

/**
 * Genera una URL firmada temporal (signed URL) para buckets privados
 * @param {string} key - Key del archivo en S3
 * @param {number} expiresIn - Tiempo de expiración en segundos (default: 3600 = 1 hora)
 * @returns {Promise<string>} URL firmada temporal
 */
export async function getSignedUrl(key, expiresIn = 3600) {
  const { getSignedUrl: awsGetSignedUrl } = await import('@aws-sdk/s3-request-presigner');
  const { GetObjectCommand } = await import('@aws-sdk/client-s3');
  
  const command = new GetObjectCommand({
    Bucket: bucketConfig.name,
    Key: key
  });
  
  return await awsGetSignedUrl(s3Client, command, { expiresIn });
}

// =========================================
// FUNCIÓN DE VERIFICACIÓN
// =========================================

export async function testS3Connection() {
  try {
    const { HeadBucketCommand } = await import('@aws-sdk/client-s3');
    const command = new HeadBucketCommand({ Bucket: bucketConfig.name });
    await s3Client.send(command);
    
    return {
      success: true,
      message: 'Conexión con Contabo S3 exitosa',
      bucket: bucketConfig.name,
      endpoint: s3Config.endpoint,
      baseUrl: bucketConfig.baseUrl
    };
  } catch (error) {
    return {
      success: false,
      message: 'Error al conectar con Contabo S3',
      error: error.message
    };
  }
}

// =========================================
// VALIDACIÓN DE CONFIGURACIÓN
// =========================================

const requiredEnvVars = [
  'AWS_ACCESS_KEY_ID',
  'AWS_SECRET_ACCESS_KEY',
  'S3_ENDPOINT_URL',
  'AWS_S3_BUCKET_NAME'
];

const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);

if (missingVars.length > 0) {
  console.warn('⚠️  Variables de entorno faltantes para Contabo S3:');
  missingVars.forEach(varName => console.warn(`   - ${varName}`));
}

// =========================================
// EXPORTACIONES
// =========================================

export default {
  s3Client,
  s3Config,
  bucketConfig,
  buildPublicUrl,
  getSignedUrl,
  testS3Connection
};
