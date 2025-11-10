import React, { useState } from 'react';
import { usarContextoFiltros } from '../../contexts/FiltersContext';
import { productosDestacados, sistemasDestacados } from '../../data/mockData';
import TarjetaElemento from '../ui/ItemCard';
import type { Tienda } from '../../types';

const ElementosDestacados = () => {
  const { estado } = usarContextoFiltros();
  const [indiceActual, setIndiceActual] = useState(0);

  // Obtener elementos destacados según la sección activa
  const [tiendas, setTiendas] = useState<Tienda[]>([]);

  React.useEffect(() => {
    if (estado.seccionActiva === 'tiendas') {
      const cargarTiendas = () => {
        fetch('http://localhost:5000/tienda/todas', { credentials: 'include' })
          .then(res => res.json())
          .then(data => {
            const tiendasArray = Array.isArray(data) ? data : (data.tiendas || []);
            setTiendas(tiendasArray);
          })
          .catch(error => {
            console.error('Error cargando tiendas:', error);
            setTiendas([]);
          });
      };
      cargarTiendas();
      window.addEventListener('tiendaCreada', cargarTiendas as EventListener);
      return () => {
        window.removeEventListener('tiendaCreada', cargarTiendas as EventListener);
      };
    }
  }, [estado.seccionActiva]);

  const elementosDestacados = estado.seccionActiva === 'tiendas' ? (Array.isArray(tiendas) ? tiendas : []) :
    estado.seccionActiva === 'productos' ? productosDestacados :
    estado.seccionActiva === 'sistemas' ? sistemasDestacados : [];
  const tituloSeccion = estado.seccionActiva.toUpperCase() + ' DESTACADOS';

  // Configuración de navegación
  const elementosPorPagina = 5;
  const totalPaginas = Math.ceil(elementosDestacados.length / elementosPorPagina);
  const puedeIrAnterior = indiceActual > 0;
  const puedeIrSiguiente = indiceActual < totalPaginas - 1;

  const navegarAnterior = () => {
    if (puedeIrAnterior) {
      setIndiceActual(indiceActual - 1);
    }
  };

  const navegarSiguiente = () => {
    if (puedeIrSiguiente) {
      setIndiceActual(indiceActual + 1);
    }
  };

  return (
    <div className="py-8 w-full" style={{ backgroundColor: '#feffda' }}>
      {/* Título de la sección */}
      <h2 className="text-2xl font-bold text-center mb-8 text-orange-500 tracking-wide titulo-seccion">
        {tituloSeccion}
      </h2>

      {/* Contenedor con navegación */}
      <div className="relative w-full">
        {/* Botón navegación anterior */}
        <button
          onClick={navegarAnterior}
          disabled={!puedeIrAnterior}
          className={`absolute left-4 top-1/2 transform -translate-y-1/2 z-10 w-12 h-12 rounded-full shadow-lg transition-all duration-300 flex items-center justify-center ${
            puedeIrAnterior 
              ? 'bg-negro-boton text-amarillo-primario hover:scale-110 hover:shadow-xl cursor-pointer' 
              : 'bg-gray-300 text-gray-500 cursor-not-allowed opacity-50'
          }`}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        {/* Botón navegación siguiente */}
        <button
          onClick={navegarSiguiente}
          disabled={!puedeIrSiguiente}
          className={`absolute right-4 top-1/2 transform -translate-y-1/2 z-10 w-12 h-12 rounded-full shadow-lg transition-all duration-300 flex items-center justify-center ${
            puedeIrSiguiente 
              ? 'bg-negro-boton text-amarillo-primario hover:scale-110 hover:shadow-xl cursor-pointer' 
              : 'bg-gray-300 text-gray-500 cursor-not-allowed opacity-50'
          }`}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>

        {/* Grid con contenedor lateral y productos */}
        <div className="overflow-hidden px-20">
          <div className="grid grid-cols-6 gap-4 pt-4">
            {/* Contenedor lateral izquierdo con imagen y título de sección */}
            <div className="mt-2 flex flex-col items-center justify-center">
              <div className="w-full h-96 rounded-lg overflow-hidden shadow-md relative group cursor-pointer transition-transform duration-300 hover:scale-105">
                <img 
                  src={`/imagenes/secciones/${estado.seccionActiva}.jpg`}
                  alt={estado.seccionActiva}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                  onError={(e) => {
                    // Fallback al gradiente y estrella si la imagen no existe
                    const target = e.target as HTMLImageElement;
                    const container = target.parentElement!;
                    container.className = "w-full h-96 bg-gradient-to-br from-orange-100 to-orange-200 rounded-lg shadow-md relative group cursor-pointer transition-transform duration-300 hover:scale-105 flex items-center justify-center";
                    target.style.display = 'none';
                    container.innerHTML = `
                      <div class="text-6xl mb-4">⭐</div>
                      <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
                      <div class="absolute bottom-0 left-0 right-0 p-4">
                        <h4 class="text-white font-bold text-center text-sm tracking-wide drop-shadow-lg">${estado.seccionActiva.toUpperCase()}</h4>
                      </div>
                    `;
                  }}
                />
                {/* Overlay degradado */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
                
                {/* Título integrado al degradado */}
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <h4 className="text-white font-bold text-center text-sm tracking-wide drop-shadow-lg">
                    {estado.seccionActiva.toUpperCase()}
                  </h4>
                </div>
              </div>
            </div>
            
            {/* Tarjetas de productos */}
            {elementosDestacados
              .slice(indiceActual * elementosPorPagina, (indiceActual + 1) * elementosPorPagina)
              .map((elemento) => (
                <div key={elemento.id ?? (elemento as any).tienda_id} className="mt-2">
                  <TarjetaElemento 
                    elemento={elemento}
                    alHacerClick={(elem) => console.log('Click en destacado:', elem.titulo)}
                    esDestacado={true}
                  />
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ElementosDestacados;