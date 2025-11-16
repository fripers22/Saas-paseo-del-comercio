// Tipos principales del sistema
export type TipoSeccion = 'productos' | 'tiendas' | 'sistemas';

// ============================================
// NUEVOS TIPOS - Sistema de Onboarding
// ============================================

export interface OnboardingStatus {
  id: number;
  usuario_id: number;
  tienda_creada: boolean;
  productos_creados: boolean;
  onboarding_completado: boolean;
  fecha_inicio: string;
  fecha_completado: string | null;
}

export interface ProductoImagen {
  imagen_id: number;
  producto_id: number;
  url_imagen: string;
  es_principal: boolean;
  orden: number;
  fecha_subida: string;
}

export interface Producto {
  producto_id: number;
  tienda_id: number;
  nombre: string;
  descripcion: string;
  descripcion_altura?: number; // Altura del editor de descripción en píxeles
  precio: number;
  precio_envio?: number;
  precio_descuento?: number;
  descuento_porcentaje?: number;
  categoria_producto: CategoriaProducto;
  tiene_envio: boolean;
  stock_disponible: boolean;
  cantidad_disponible: number;
  estado: 'activo' | 'inactivo' | 'agotado';
  fecha_creacion: string;
  fecha_actualizacion: string;
  imagenes: ProductoImagen[];
}

export interface Tienda {
  tienda_id?: number;
  slug: string;
  nombre: string;
  foto_perfil_url?: string;
  foto_portada_url?: string;
  descripcion: string;
  categoria: CategoriaTienda;
  direccion?: string;
  latitud?: number;
  longitud?: number;
  contacto?: string;
  correo_electronico?: string;
  instagram?: string;
  facebook?: string;
  whatsapp?: string;
  horario_apertura?: string;
  horario_cierre?: string;
  dias_activos?: string[];
  calificacion_estrellas?: number;
  fecha_creacion: string;
  usuario_id: number;
}

// Legacy types (mantener por compatibilidad)
export interface ElementoBase {
  id: string;
  titulo: string;
  imagen: string;
  precio: number;
  ubicacion: string;
  calificacion: number;
  destacado: boolean;
  fechaCreacion: Date;
}

export interface Sistema extends ElementoBase {
  tipo: 'sistema';
  categoria: CategoriaSistema;
  descripcion: string;
  caracteristicas: string[];
  tipoPlan: 'mensual' | 'anual' | 'unico';
}

// Categorías específicas (actualizadas con backend)
export type CategoriaProducto = 
  | 'tecnologia' 
  | 'ropa' 
  | 'hogar' 
  | 'alimentacion' 
  | 'salud' 
  | 'deportes'
  | 'electronica'
  | 'muebles'
  | 'juguetes'
  | 'libros';

export type CategoriaTienda = 
  | 'local' 
  | 'online' 
  | 'servicios' 
  | 'restaurante' 
  | 'belleza' 
  | 'automotriz'
  | 'ropa'
  | 'tecnologia'
  | 'hogar'
  | 'salud';

export type CategoriaSistema = 'generacion-ia' | 'ecommerce' | 'gestion' | 'marketing' | 'contabilidad' | 'inventario';

// Interfaz para categorías con información adicional
export interface InfoCategoria {
  id: string;
  nombre: string;
  icono: string;
  descripcion: string;
}

// Estado de filtros
export interface EstadoFiltros {
  seccionActiva: TipoSeccion;
  categoriasSeleccionadas: string[];
  ciudadSeleccionada: string;
  terminoBusqueda: string;
  filtrosExpandidos: boolean;
  cargando: boolean;
  rangoPrecios: {
    minimo: number;
    maximo: number;
  };
}

// Contexto de filtros
export interface ContextoFiltrosInterface {
  estado: EstadoFiltros;
  acciones: {
    cambiarSeccion: (seccion: TipoSeccion) => void;
    toggleCategoria: (categoria: string) => void;
    seleccionarCiudad: (ciudad: string) => void;
    actualizarBusqueda: (termino: string) => void;
    toggleFiltros: () => void;
    limpiarFiltros: () => void;
  };
}

// Props de componentes
export interface PropsTarjetaElemento {
  elemento: Producto | Tienda | Sistema;
  alHacerClick?: (elemento: Producto | Tienda | Sistema) => void;
  esDestacado?: boolean;
}

export interface PropsCalificacionEstrellas {
  calificacion: number;
  tamano?: 'pequeno' | 'mediano' | 'grande';
  soloLectura?: boolean;
  alCambiar?: (nuevaCalificacion: number) => void;
}



// Datos de respuesta
export interface RespuestaElementos {
  elementos: (Producto | Tienda | Sistema)[];
  total: number;
  pagina: number;
  totalPaginas: number;
}


// Sección de autenticación y usarios

export interface Rol {
  id_rol: number;
  nombre_rol: string;
}

export interface Usuario {
  id_usuario?: number;
  rol_id: number;
  email: string;
  username: string;
  telefono?: string;
  password_hash?: string;
  date_joined?: string;
  rol?: Rol;
}

export interface CredencialesLogin {
  email: string;
  password: string;
}

export interface DatosRegistro {
  email: string;
  username: string;
  telefono?: string;
  password: string;
  // rol_id se asigna automáticamente como 3 (Cliente) en el backend
}

// ============================================
// TIPOS PARA FORMULARIOS
// ============================================

export interface TiendaFormData {
  nombre: string;
  descripcion: string;
  categoria: CategoriaTienda;
  telefono: string;
  email: string;
  whatsapp: string; // Campo obligatorio para contacto de ventas
  direccion_fisica?: string;
  horarios?: string;
  hora_apertura?: string;
  hora_cierre?: string;
  latitud?: number;
  longitud?: number;
  dias_activos: string[];
  instagram?: string;
  facebook?: string;
  foto_perfil?: File;
  foto_portada?: File;
}

export interface ProductoFormData {
  nombre: string;
  descripcion: string;
  descripcion_altura?: number; // Altura del editor de descripción en píxeles
  precio: string; // String con formato (ej: "15.000")
  categoria_producto: CategoriaProducto;
  envio_gratis: boolean; // true = envío gratis, false = con costo de envío
  stock_disponible: boolean;
  cantidad_disponible: number;
  imagenes: File[];
  // Campos de descuento
  tiene_descuento?: boolean;
  precio_original?: string; // Precio antes del descuento
  // Campos específicos de categoría (opcionales)
  talla?: string;
  color?: string;
  material?: string;
  marca?: string;
  modelo?: string;
  peso?: string;
  dimensiones?: string;
  garantia?: string;
  fecha_vencimiento?: string;
  ingredientes?: string;
  edad_recomendada?: string;
  autor?: string;
  editorial?: string;
  isbn?: string;
}

// ============================================
// TIPOS PARA RESPUESTAS DE API
// ============================================

export interface ApiResponse<T> {
  mensaje?: string;
  error?: string;
  data?: T;
}

export interface TiendaResponse {
  mensaje: string;
  tienda: Tienda;
}

export interface ProductoResponse {
  mensaje: string;
  producto: Producto;
  requiere_imagenes?: boolean;
}

export interface OnboardingResponse {
  mensaje?: string;
  onboarding: OnboardingStatus;
}

export interface ListaTiendasResponse {
  tiendas: Tienda[];
  total: number;
}

export interface ListaProductosResponse {
  productos: Producto[];
  total: number;
}