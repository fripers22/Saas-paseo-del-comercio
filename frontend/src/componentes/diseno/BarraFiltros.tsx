import { useState, useRef, useEffect } from 'react';
import { usarContextoFiltros } from '../../contextos/ContextoFiltros';
import { ciudadesSantander, categoriasProductos, categoriasTiendas, categoriasSistemas } from '../../datos/datosPrueba';

const BarraFiltros = () => {
  const { estado, acciones } = usarContextoFiltros();
  const [mostrarFiltros, setMostrarFiltros] = useState(false);
  const [mostrarCategorias, setMostrarCategorias] = useState(false);
  const [mostrarCiudades, setMostrarCiudades] = useState(false);
  const [terminoBusqueda, setTerminoBusqueda] = useState('');
  
  const refCategorias = useRef<HTMLDivElement>(null);
  const refCiudades = useRef<HTMLDivElement>(null);

  // Obtener categorías según la sección activa
  const obtenerCategorias = () => {
    switch (estado.seccionActiva) {
      case 'productos': return Object.values(categoriasProductos);
      case 'tiendas': return Object.values(categoriasTiendas);
      case 'sistemas': return Object.values(categoriasSistemas);
      default: return [];
    }
  };

  const categorias = obtenerCategorias();
  
  // Obtener texto del filtro de categorías seleccionadas
  const textoCategoriasSeleccionadas = () => {
    if (estado.categoriasSeleccionadas.length === 0) return 'Todas las categorías';
    if (estado.categoriasSeleccionadas.length === 1) {
      const categoria = categorias.find(c => c.id === estado.categoriasSeleccionadas[0]);
      return categoria?.nombre || 'Categoría';
    }
    return `${estado.categoriasSeleccionadas.length} categorías`;
  };

  // Obtener texto de ciudad seleccionada
  const textoCiudadSeleccionada = () => {
    if (!estado.ciudadSeleccionada) return 'Todas las ciudades';
    return estado.ciudadSeleccionada;
  };

  // Cerrar dropdowns al hacer clic fuera
  useEffect(() => {
    const manejarClickFuera = (event: MouseEvent) => {
      if (refCategorias.current && !refCategorias.current.contains(event.target as Node)) {
        setMostrarCategorias(false);
      }
      if (refCiudades.current && !refCiudades.current.contains(event.target as Node)) {
        setMostrarCiudades(false);
      }
    };

    document.addEventListener('mousedown', manejarClickFuera);
    return () => document.removeEventListener('mousedown', manejarClickFuera);
  }, []);

  const toggleFiltros = () => {
    setMostrarFiltros(!mostrarFiltros);
    // Cerrar dropdowns al ocultar panel
    if (mostrarFiltros) {
      setMostrarCategorias(false);
      setMostrarCiudades(false);
    }
  };

  const manejarLimpiar = () => {
    acciones.limpiarFiltros();
    setTerminoBusqueda('');
  };

  const manejarAplicar = () => {
    acciones.actualizarBusqueda(terminoBusqueda);
    console.log('Filtros aplicados:', {
      categorias: estado.categoriasSeleccionadas,
      ciudad: estado.ciudadSeleccionada,
      busqueda: terminoBusqueda
    });
  };

  return (
    <div className="py-4" style={{ backgroundColor: '#feffda' }}>
      <div className="w-full max-w-none px-4">
        {/* Botón para mostrar/ocultar filtros */}
        <div className="flex justify-start mb-4" style={{ width: '98%', margin: '0 auto' }}>
          <button
            onClick={toggleFiltros}
            className="bg-negro-boton text-amarillo-primario px-6 py-3 rounded-lg font-medium hover:bg-gray-800 hover:scale-105 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-negro-boton shadow-lg flex items-center gap-2"
          >
            <svg 
              className={`w-5 h-5 transition-transform duration-300 ${mostrarFiltros ? 'transform rotate-180' : ''}`}
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
            </svg>
            {mostrarFiltros ? 'Ocultar filtros' : 'Mostrar filtros'}
          </button>
        </div>

        {/* Panel de filtros colapsable */}
        {mostrarFiltros && (
          <div 
            className="animate-in slide-in-from-top-2 duration-300 ease-out"
            style={{ width: '98%', margin: '0 auto' }}
          >
            <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4 shadow-lg space-y-4">
              
              {/* Fila principal de controles */}
              <div className="flex items-center gap-4 w-full">
                
                {/* Select de Categorías */}
                <div className="flex-shrink-0 w-64" ref={refCategorias}>
                  <button
                    onClick={() => setMostrarCategorias(!mostrarCategorias)}
                    className="w-full bg-white border-2 border-gray-300 rounded-lg px-4 py-3 text-left flex items-center justify-between hover:border-negro-boton transition-all duration-300 focus:outline-none focus:border-negro-boton shadow-sm"
                  >
                    <span className="text-negro-texto font-medium truncate">
                      {textoCategoriasSeleccionadas()}
                    </span>
                    <svg 
                      className={`w-5 h-5 text-gray-400 transition-transform duration-300 ${mostrarCategorias ? 'transform rotate-180' : ''}`}
                      fill="none" 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                </div>

                {/* Select de Ciudades */}
                <div className="flex-shrink-0 w-56" ref={refCiudades}>
                  <button
                    onClick={() => setMostrarCiudades(!mostrarCiudades)}
                    className="w-full bg-white border-2 border-gray-300 rounded-lg px-4 py-3 text-left flex items-center justify-between hover:border-negro-boton transition-all duration-300 focus:outline-none focus:border-negro-boton shadow-sm"
                  >
                    <span className="text-negro-texto font-medium truncate">
                      {textoCiudadSeleccionada()}
                    </span>
                    <svg 
                      className={`w-5 h-5 text-gray-400 transition-transform duration-300 ${mostrarCiudades ? 'transform rotate-180' : ''}`}
                      fill="none" 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                </div>

                {/* Barra de Búsqueda */}
                <div className="flex-1 min-w-0">
                  <input
                    type="text"
                    placeholder="Buscar productos, tiendas o sistemas..."
                    value={terminoBusqueda}
                    onChange={(e) => setTerminoBusqueda(e.target.value)}
                    className="w-full bg-white border-2 border-gray-300 rounded-lg px-4 py-3 text-negro-texto placeholder-gray-400 hover:border-negro-boton focus:outline-none focus:border-negro-boton transition-all duration-300 shadow-sm"
                  />
                </div>

                {/* Botones de Acción */}
                <div className="flex items-center gap-3 flex-shrink-0">
                  <button
                    onClick={manejarLimpiar}
                    className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300 transition-all duration-300 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-gray-400"
                  >
                    Limpiar
                  </button>
                  <button
                    onClick={manejarAplicar}
                    className="px-6 py-3 bg-negro-boton text-amarillo-primario rounded-lg font-medium hover:bg-gray-800 hover:scale-105 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-negro-boton shadow-lg"
                  >
                    Aplicar
                  </button>
                </div>
              </div>

              {/* Dropdown de Categorías - Horizontal */}
              {mostrarCategorias && (
                <div className="animate-in slide-in-from-top-1 duration-200 ease-out">
                  <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-4">
                    <h3 className="text-sm font-semibold text-gray-700 mb-3">Seleccionar categorías:</h3>
                    <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
                      {categorias.map((categoria) => (
                        <label
                          key={categoria.id}
                          className="flex items-center space-x-2 bg-gray-50 hover:bg-gray-100 px-3 py-2 rounded-lg cursor-pointer transition-colors duration-200 border border-gray-200 hover:border-negro-boton"
                        >
                          <input
                            type="checkbox"
                            checked={estado.categoriasSeleccionadas.includes(categoria.id)}
                            onChange={() => acciones.toggleCategoria(categoria.id)}
                            className="w-4 h-4 text-negro-boton border-gray-300 rounded focus:ring-negro-boton"
                          />
                          <span className="text-sm">
                            {categoria.icono}
                          </span>
                          <span className="text-sm text-gray-700 whitespace-nowrap">
                            {categoria.nombre}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Dropdown de Ciudades - Horizontal */}
              {mostrarCiudades && (
                <div className="animate-in slide-in-from-top-1 duration-200 ease-out">
                  <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-4">
                    <h3 className="text-sm font-semibold text-gray-700 mb-3">Seleccionar ciudad:</h3>
                    <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
                      <button
                        onClick={() => {
                          acciones.seleccionarCiudad('');
                          setMostrarCiudades(false);
                        }}
                        className={`px-3 py-2 rounded-lg text-sm transition-colors duration-200 border ${
                          estado.ciudadSeleccionada === '' 
                            ? 'bg-negro-boton text-amarillo-primario border-negro-boton' 
                            : 'bg-gray-50 hover:bg-gray-100 text-gray-700 border-gray-200 hover:border-negro-boton'
                        }`}
                      >
                        Todas las ciudades
                      </button>
                      {ciudadesSantander.map((ciudad) => (
                        <button
                          key={ciudad}
                          onClick={() => {
                            acciones.seleccionarCiudad(ciudad);
                            setMostrarCiudades(false);
                          }}
                          className={`px-3 py-2 rounded-lg text-sm transition-colors duration-200 border whitespace-nowrap ${
                            estado.ciudadSeleccionada === ciudad
                              ? 'bg-negro-boton text-amarillo-primario border-negro-boton'
                              : 'bg-gray-50 hover:bg-gray-100 text-gray-700 border-gray-200 hover:border-negro-boton'
                          }`}
                        >
                          {ciudad}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BarraFiltros;