/**
 * =========================================
 * TIPOS Y ESTRUCTURAS DE DATOS: TIENDA
 * =========================================
 * 
 * Define los tipos, interfaces y estructuras de datos
 * para las tiendas y sus datos relacionados.
 * 
 * @module shared/data/Tienda/storeTypes
 */

// =========================================
// CAMPOS DE TIENDA
// =========================================

/**
 * Campos de la tabla tienda en la base de datos
 */
export const STORE_FIELDS = {
  ID: 'id',
  NOMBRE_TIENDA: 'nombre_tienda',
  DESCRIPCION: 'descripcion',
  ID_PROPIETARIO: 'id_propietario',
  ORGANIZACION_ID: 'organizacion_id',
  REDES_SOCIALES: 'redes_sociales',
  EMAIL_CONTACTO: 'email_contacto',
  TELEFONO_CONTACTO: 'telefono_contacto',
  DIRECCION: 'direccion',
  FECHA_CREACION: 'fecha_creacion',
};

/**
 * Campos de la tabla etiqueta_tienda
 */
export const ETIQUETA_FIELDS = {
  ID: 'id',
  FECHA_CREACION: 'fecha_creacion',
  TIENDA_ID: 'tienda_id',
  NOMBRE: 'nombre',
  ICONO: 'icono',
  COLOR: 'color',
};

/**
 * Campos de la tabla horario
 */
export const HORARIO_FIELDS = {
  ID_HORARIO: 'id_horario',
  FECHA_CREACION: 'fecha_creacion',
  TIENDA_ID: 'tienda_id',
  DIA_SEMANA: 'dia_semana',
  APERTURA: 'apertura',
  CIERRE: 'cierre',
  CERRADO: 'cerrado',
  FECHA_ESPECIFICA: 'fecha_especifica',
  TIPO_HORARIO: 'tipo_horario',
};

/**
 * Campos de la tabla imagen_tienda
 */
export const IMAGEN_FIELDS = {
  ID_IMAGEN: 'id_imagen',
  FECHA_SUBIDA: 'fecha_subida',
  TIENDA_ID: 'tienda_id',
  URL_IMAGEN: 'url_imagen',
  TIPO_IMAGEN: 'tipo_imagen',
  ORDEN: 'orden',
  ALT_TEXT: 'alt_text',
  ACTIVA: 'activa',
};

// =========================================
// CONSTANTES
// =========================================

/**
 * Días de la semana (0 = Domingo, 6 = Sábado)
 */
export const DIAS_SEMANA = [
  'Domingo',
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado'
];

/**
 * Tipos de horario
 */
export const TIPO_HORARIO = {
  NORMAL: 'normal',
  FESTIVO: 'festivo',
  ESPECIAL: 'especial',
  VACACIONES: 'vacaciones'
};

/**
 * Tipos de imagen de tienda
 */
export const TIPO_IMAGEN = {
  LOGO: 'logo',
  BANNER: 'banner',
  GALERIA: 'galeria',
  PRODUCTO: 'producto',
  FACHADA: 'fachada'
};

/**
 * Redes sociales disponibles
 */
export const REDES_SOCIALES = {
  WHATSAPP: 'whatsapp',
  INSTAGRAM: 'instagram',
  FACEBOOK: 'facebook',
  TWITTER: 'twitter',
  TIKTOK: 'tiktok',
  YOUTUBE: 'youtube'
};

/**
 * Configuración de iconos para redes sociales
 */
export const SOCIAL_ICONS = {
  whatsapp: {
    icon: '/assets/redes_sociales/whatsapp.png',
    color: '#25D366',
    urlTemplate: 'https://wa.me/{handle}'
  },
  instagram: {
    icon: '/assets/redes_sociales/instagram.png',
    color: '#E1306C',
    urlTemplate: 'https://instagram.com/{handle}'
  },
  facebook: {
    icon: '/assets/redes_sociales/facebook.png',
    color: '#1877F2',
    urlTemplate: 'https://facebook.com/{handle}'
  },
  twitter: {
    icon: '/assets/redes_sociales/twitter.png',
    color: '#1DA1F2',
    urlTemplate: 'https://twitter.com/{handle}'
  },
  tiktok: {
    icon: '/assets/redes_sociales/tiktok.png',
    color: '#EE1D52',
    urlTemplate: 'https://tiktok.com/@{handle}'
  },
  youtube: {
    icon: '/assets/redes_sociales/youtube.png',
    color: '#FF0000',
    urlTemplate: 'https://youtube.com/@{handle}'
  }
};

// =========================================
// ESTRUCTURAS DE DATOS
// =========================================

/**
 * Estructura inicial de una tienda
 */
export const initialStoreData = {
  id: null,
  nombre_tienda: '',
  descripcion: '',
  id_propietario: null,
  organizacion_id: null,
  redes_sociales: {},
  email_contacto: '',
  telefono_contacto: '',
  direccion: '',
  fecha_creacion: null
};

/**
 * Estructura inicial de una etiqueta
 */
export const initialEtiquetaData = {
  id: null,
  tienda_id: null,
  nombre: '',
  icono: '',
  color: '#3b82f6'
};

/**
 * Estructura inicial de un horario
 */
export const initialHorarioData = {
  id_horario: null,
  tienda_id: null,
  dia_semana: 0,
  apertura: '09:00',
  cierre: '18:00',
  cerrado: false,
  fecha_especifica: null,
  tipo_horario: TIPO_HORARIO.NORMAL
};

/**
 * Estructura inicial de una imagen
 */
export const initialImagenData = {
  id_imagen: null,
  tienda_id: null,
  url_imagen: '',
  tipo_imagen: TIPO_IMAGEN.GALERIA,
  orden: 0,
  alt_text: '',
  activa: true
};

export default {
  STORE_FIELDS,
  ETIQUETA_FIELDS,
  HORARIO_FIELDS,
  IMAGEN_FIELDS,
  DIAS_SEMANA,
  TIPO_HORARIO,
  TIPO_IMAGEN,
  REDES_SOCIALES,
  SOCIAL_ICONS,
  initialStoreData,
  initialEtiquetaData,
  initialHorarioData,
  initialImagenData
};
