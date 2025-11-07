// Tipos principales del sistema
export type TipoSeccion = 'productos' | 'tiendas' | 'sistemas';

export interface ElementoBase {
  id: string;
  titulo: string;
  imagen: string;
  precio: number;
  ubicacion: string;
  calificacion: number; // 0-5
  destacado: boolean;
  fechaCreacion: Date;
}

export interface Producto extends ElementoBase {
  tipo: 'producto';
  categoria: CategoriaProducto;
  descripcion: string;
  tienda: {
    id: string;
    nombre: string;
  };
}

export interface Tienda extends ElementoBase {
  tipo: 'tienda';
  categoria: CategoriaTienda;
  descripcion: string;
  telefono: string;
  horarios: string;
  productos: number; // cantidad de productos
}

export interface Sistema extends ElementoBase {
  tipo: 'sistema';
  categoria: CategoriaSistema;
  descripcion: string;
  caracteristicas: string[];
  tipoPlan: 'mensual' | 'anual' | 'unico';
}

// Categorías específicas
export type CategoriaProducto = 'tecnologia' | 'ropa' | 'hogar' | 'alimentacion' | 'salud' | 'deportes';
export type CategoriaTienda = 'local' | 'online' | 'servicios' | 'restaurante' | 'belleza' | 'automotriz';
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