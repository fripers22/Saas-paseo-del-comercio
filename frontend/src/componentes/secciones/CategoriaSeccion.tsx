import { useState } from 'react';
import { usarContextoFiltros } from '../../contextos/ContextoFiltros';
import { categoriasProductos, categoriasTiendas, categoriasSistemas, productosDestacados, tiendasDestacadas, sistemasDestacados } from '../../datos/datosPrueba';
import TarjetaElemento from '../interfaz/TarjetaElemento';
import { Producto, Tienda, Sistema } from '../../tipos';

const CategoriaSeccion = () => {
  const { estado } = usarContextoFiltros();
  const [indicesPorCategoria, setIndicesPorCategoria] = useState<Record<string, number>>({});

  // Obtener categorías según la sección activa
  const obtenerCategorias = () => {
    switch (estado.seccionActiva) {
      case 'productos': return Object.values(categoriasProductos);
      case 'tiendas': return Object.values(categoriasTiendas);
      case 'sistemas': return Object.values(categoriasSistemas);
      default: return [];
    }
  };

  // Generar elementos por categoría usando los datos destacados como base
  const generarElementosPorCategoria = (categoriaId: string): (Producto | Tienda | Sistema)[] => {
    const baseElements = estado.seccionActiva === 'productos' ? productosDestacados :
                        estado.seccionActiva === 'tiendas' ? tiendasDestacadas :
                        sistemasDestacados;
    
    // Crear variaciones de los elementos base para cada categoría
    return baseElements.map((elemento, index) => ({
      ...elemento,
      id: `${categoriaId}-${elemento.id}-${index}`,
      categoria: categoriaId as any,
      // Variar precios ligeramente para cada categoría
      precio: elemento.precio + (categoriaId.length * 1000) + (index * 500)
    }));
  };

  const categorias = obtenerCategorias();
  const elementosPorPagina = 5;

  // Obtener índice actual para la categoría específica
  const obtenerIndiceCategoria = (categoriaId: string) => {
    return indicesPorCategoria[categoriaId] || 0;
  };

  // Actualizar índice para una categoría específica
  const actualizarIndiceCategoria = (categoriaId: string, nuevoIndice: number) => {
    setIndicesPorCategoria(prev => ({
      ...prev,
      [categoriaId]: nuevoIndice
    }));
  };

  // Navegación para una categoría específica
  const navegarCategoria = (categoriaId: string, direccion: 'anterior' | 'siguiente') => {
    const elementosCategoria = generarElementosPorCategoria(categoriaId);
    const totalPaginas = Math.ceil(elementosCategoria.length / elementosPorPagina);
    const indiceActual = obtenerIndiceCategoria(categoriaId);
    
    if (direccion === 'anterior' && indiceActual > 0) {
      actualizarIndiceCategoria(categoriaId, indiceActual - 1);
    } else if (direccion === 'siguiente' && indiceActual < totalPaginas - 1) {
      actualizarIndiceCategoria(categoriaId, indiceActual + 1);
    }
  };

  return (
    <div className="py-8 w-full" style={{ backgroundColor: '#feffda' }}>
      {/* Título de la sección */}
      <div className="w-full pl-16 pr-8">
        <h2 className="text-2xl font-bold text-left mb-8 text-orange-500 tracking-wide titulo-seccion">
          CATEGORÍAS
        </h2>
      </div>

      {/* Contenedor de categorías */}
      <div className="space-y-12">
        {categorias.slice(0, 6).map((categoria) => {
          const elementosCategoria = generarElementosPorCategoria(categoria.id);
          const indiceActual = obtenerIndiceCategoria(categoria.id);
          const totalPaginas = Math.ceil(elementosCategoria.length / elementosPorPagina);
          const puedeIrAnterior = indiceActual > 0;
          const puedeIrSiguiente = indiceActual < totalPaginas - 1;

          return (
            <div key={categoria.id} className="w-full">
              {/* Contenedor con navegación */}
              <div className="relative w-full">
                {/* Botón navegación anterior */}
                <button
                  onClick={() => navegarCategoria(categoria.id, 'anterior')}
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
                  onClick={() => navegarCategoria(categoria.id, 'siguiente')}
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
                    {/* Contenedor lateral izquierdo con imagen y título de categoría */}
                    <div className="mt-2 flex flex-col items-center justify-center">
                      <div className="w-full h-96 rounded-lg overflow-hidden shadow-md relative group cursor-pointer transition-transform duration-300 hover:scale-105">
                        <img 
                          src={`/imagenes/categorias/${categoria.id}.jpg`}
                          alt={categoria.nombre}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                          onLoad={() => console.log(`✅ Imagen cargada: ${categoria.id}.jpg`)}
                          onError={(e) => {
                            console.log(`❌ Error cargando imagen: ${categoria.id}.jpg`);
                            console.log(`Ruta intentada: /imagenes/categorias/${categoria.id}.jpg`);
                            // Fallback al gradiente y icono si la imagen no existe
                            const target = e.target as HTMLImageElement;
                            const container = target.parentElement!;
                            container.className = "w-full h-96 bg-gradient-to-br from-orange-100 to-orange-200 rounded-lg shadow-md relative group cursor-pointer transition-transform duration-300 hover:scale-105 flex items-center justify-center";
                            target.style.display = 'none';
                            container.innerHTML = `
                              <div class="text-6xl mb-4">${categoria.icono}</div>
                              <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
                              <div class="absolute bottom-0 left-0 right-0 p-4">
                                <h4 class="text-white font-bold text-center text-sm tracking-wide drop-shadow-lg">${categoria.nombre}</h4>
                              </div>
                            `;
                          }}
                        />
                        {/* Overlay degradado */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
                        
                        {/* Título integrado al degradado */}
                        <div className="absolute bottom-0 left-0 right-0 p-4">
                          <h4 className="text-white font-bold text-center text-sm tracking-wide drop-shadow-lg">
                            {categoria.nombre}
                          </h4>
                        </div>
                      </div>
                    </div>
                    
                    {/* Tarjetas de productos */}
                    {elementosCategoria
                      .slice(indiceActual * elementosPorPagina, (indiceActual + 1) * elementosPorPagina)
                      .map((elemento) => (
                        <div key={elemento.id} className="mt-2">
                          <TarjetaElemento 
                            elemento={elemento}
                            alHacerClick={(elem) => console.log('Click en categoría:', categoria.nombre, elem.titulo)}
                          />
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CategoriaSeccion;