import { createContext, useContext, useReducer, useCallback, useMemo } from 'react';
import { EstadoFiltros, ContextoFiltrosInterface, TipoSeccion } from '../types';

// Estado inicial
const estadoInicialFiltros: EstadoFiltros = {
  seccionActiva: 'productos',
  categoriasSeleccionadas: [],
  ciudadSeleccionada: '',
  terminoBusqueda: '',
  filtrosExpandidos: false,
  cargando: false,
  rangoPrecios: {
    minimo: 0,
    maximo: 10000000
  }
};

// Tipos de acciones
type AccionFiltros =
  | { tipo: 'CAMBIAR_SECCION'; seccion: TipoSeccion }
  | { tipo: 'TOGGLE_CATEGORIA'; categoria: string }
  | { tipo: 'SELECCIONAR_CIUDAD'; ciudad: string }
  | { tipo: 'ACTUALIZAR_BUSQUEDA'; termino: string }
  | { tipo: 'TOGGLE_FILTROS' }
  | { tipo: 'LIMPIAR_FILTROS' }
  | { tipo: 'ESTABLECER_CARGANDO'; cargando: boolean };

// Reducer para manejar las acciones
const reductorFiltros = (estado: EstadoFiltros, accion: AccionFiltros): EstadoFiltros => {
  switch (accion.tipo) {
    case 'CAMBIAR_SECCION':
      return {
        ...estado,
        seccionActiva: accion.seccion,
        categoriasSeleccionadas: [], // Limpiar categorías al cambiar sección
        terminoBusqueda: '' // Limpiar búsqueda al cambiar sección
      };

    case 'TOGGLE_CATEGORIA':
      const yaSeleccionada = estado.categoriasSeleccionadas.includes(accion.categoria);
      return {
        ...estado,
        categoriasSeleccionadas: yaSeleccionada
          ? estado.categoriasSeleccionadas.filter(cat => cat !== accion.categoria)
          : [...estado.categoriasSeleccionadas, accion.categoria]
      };

    case 'SELECCIONAR_CIUDAD':
      return {
        ...estado,
        ciudadSeleccionada: accion.ciudad
      };

    case 'ACTUALIZAR_BUSQUEDA':
      return {
        ...estado,
        terminoBusqueda: accion.termino
      };

    case 'TOGGLE_FILTROS':
      return {
        ...estado,
        filtrosExpandidos: !estado.filtrosExpandidos
      };

    case 'LIMPIAR_FILTROS':
      return {
        ...estadoInicialFiltros,
        seccionActiva: estado.seccionActiva, // Mantener la sección actual
        filtrosExpandidos: estado.filtrosExpandidos // Mantener el estado de expansión
      };

    case 'ESTABLECER_CARGANDO':
      return {
        ...estado,
        cargando: accion.cargando
      };

    default:
      return estado;
  }
};

// Crear el contexto
const ContextoFiltros = createContext<ContextoFiltrosInterface | undefined>(undefined);

// Hook personalizado para usar el contexto
export const usarContextoFiltros = (): ContextoFiltrosInterface => {
  const contexto = useContext(ContextoFiltros);
  if (!contexto) {
    throw new Error('usarContextoFiltros debe ser usado dentro de un ProveedorContextoFiltros');
  }
  return contexto;
};

// Props del proveedor
interface PropsProveedorContextoFiltros {
  children: React.ReactNode;
}

// Proveedor del contexto
export const ProveedorContextoFiltros: React.FC<PropsProveedorContextoFiltros> = ({ children }) => {
  const [estado, dispatch] = useReducer(reductorFiltros, estadoInicialFiltros);

  // Acciones memoizadas para evitar re-renders innecesarios
  const cambiarSeccion = useCallback((seccion: TipoSeccion) => {
    dispatch({ tipo: 'CAMBIAR_SECCION', seccion });
  }, []);

  const toggleCategoria = useCallback((categoria: string) => {
    dispatch({ tipo: 'TOGGLE_CATEGORIA', categoria });
  }, []);

  const seleccionarCiudad = useCallback((ciudad: string) => {
    dispatch({ tipo: 'SELECCIONAR_CIUDAD', ciudad });
  }, []);

  const actualizarBusqueda = useCallback((termino: string) => {
    dispatch({ tipo: 'ACTUALIZAR_BUSQUEDA', termino });
  }, []);

  const toggleFiltros = useCallback(() => {
    dispatch({ tipo: 'TOGGLE_FILTROS' });
  }, []);

  const limpiarFiltros = useCallback(() => {
    dispatch({ tipo: 'LIMPIAR_FILTROS' });
  }, []);

  // Memoizar las acciones
  const acciones = useMemo(() => ({
    cambiarSeccion,
    toggleCategoria,
    seleccionarCiudad,
    actualizarBusqueda,
    toggleFiltros,
    limpiarFiltros
  }), [cambiarSeccion, toggleCategoria, seleccionarCiudad, actualizarBusqueda, toggleFiltros, limpiarFiltros]);

  // Memoizar el valor del contexto
  const valorContexto = useMemo(() => ({
    estado,
    acciones
  }), [estado, acciones]);

  return (
    <ContextoFiltros.Provider value={valorContexto}>
      {children}
    </ContextoFiltros.Provider>
  );
};

export default ContextoFiltros;