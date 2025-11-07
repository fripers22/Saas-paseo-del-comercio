import { useState } from 'react';
import { PropsTarjetaElemento } from '../../types';
import { truncarTexto, combinarClases } from '../../utils/formatters';
import CalificacionEstrellas from './StarRating';

const TarjetaElemento = ({ elemento, alHacerClick, esDestacado = false }: PropsTarjetaElemento) => {
  const [imagenCargada, setImagenCargada] = useState(false);
  const [errorImagen, setErrorImagen] = useState(false);
  
  // Manejar carga exitosa de imagen
  const manejarCargaImagen = () => {
    setImagenCargada(true);
    setErrorImagen(false);
  };
  
  // Manejar error en carga de imagen
  const manejarErrorImagen = () => {
    setErrorImagen(true);
    setImagenCargada(false);
  };
  
  // Manejar click en tarjeta
  const manejarClick = () => {
    if (alHacerClick) {
      alHacerClick(elemento);
    }
  };
  
  // Obtener icono según tipo de elemento
  const obtenerIconoTipo = () => {
    switch (elemento.tipo) {
      case 'producto': return '📦';
      case 'tienda': return '🏪';
      case 'sistema': return '💻';
      default: return '📋';
    }
  };
  
  // Funciones comentadas temporalmente - código legacy no utilizado actualmente
  // const obtenerClasePrecio = () => {
  //   if (elemento.tipo === 'tienda') return 'text-gray-500 text-sm';
  //   if (elemento.tipo === 'sistema') return 'text-green-600 font-bold text-lg';
  //   return 'text-negro-texto font-bold text-lg';
  // };
  
  // const renderizarPrecio = () => {
  //   if (elemento.tipo === 'tienda') {
  //     const tienda = elemento as any;
  //     return typeof tienda.productos === 'number' && !isNaN(tienda.productos)
  //       ? `${tienda.productos} productos`
  //       : 'Sin productos';
  //   }
  //   if (elemento.tipo === 'sistema') {
  //     const sistema = elemento as any;
  //     const textoTipo = sistema.tipoPlan === 'mensual' ? '/mes' : 
  //                      sistema.tipoPlan === 'anual' ? '/año' : '';
  //     return typeof elemento.precio === 'number' && !isNaN(elemento.precio)
  //       ? `${formatearPrecio(elemento.precio)}${textoTipo}`
  //       : `Sin precio${textoTipo}`;
  //   }
  //   return typeof elemento.precio === 'number' && !isNaN(elemento.precio)
  //     ? formatearPrecio(elemento.precio)
  //     : 'Sin precio';
  // };
  
  return (
    <div
      className={combinarClases(
        'cursor-pointer group',
        'transicion-suave hover:-translate-y-1 hover:scale-[1.01]'
      )}
      onClick={manejarClick}
    >
      {/* Imagen del elemento */}
      <div className="relative aspect-[4/3] bg-gray-200 overflow-hidden rounded-lg shadow-lg mb-4">
        {!imagenCargada && !errorImagen && (
          <div className="absolute inset-0 bg-gray-200 animate-pulse flex items-center justify-center">
            <span className="text-4xl">{obtenerIconoTipo()}</span>
          </div>
        )}
        {errorImagen && (
          <div className="absolute inset-0 bg-gray-200 flex items-center justify-center">
            <div className="text-center text-gray-500">
              <span className="text-4xl block mb-2">{obtenerIconoTipo()}</span>
              <span className="text-sm">Imagen no disponible</span>
            </div>
          </div>
        )}
        <img
          src={elemento.tipo === 'tienda' && (elemento as any).foto_perfil_url
            ? `http://localhost:5000${(elemento as any).foto_perfil_url}`
            : elemento.imagen}
          alt={elemento.titulo}
          className={combinarClases(
            'w-full h-full object-cover transicion-suave',
            'group-hover:scale-[1.03]',
            !imagenCargada && 'opacity-0'
          )}
          onLoad={manejarCargaImagen}
          onError={manejarErrorImagen}
        />
        {/* Badge de destacado - solo icono de estrella */}
        {elemento.destacado && esDestacado && (
          <div className="absolute top-2 right-2 bg-orange-500 text-white w-8 h-8 rounded-full flex items-center justify-center shadow-lg">
            <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          </div>
        )}
      </div>
      {/* Contenido de la tarjeta - ahora fuera del contenedor */}
      <div className="space-y-2">
        {/* Nombre */}
        <h3 className="font-semibold text-negro-texto line-clamp-2 text-sm">
          {truncarTexto(elemento.titulo, 50)}
        </h3>
        {/* Dirección/Ubicación */}
        <div className="flex items-center text-gray-600 text-sm">
          <span className="mr-1 text-pink-500">📍</span>
          <span>{elemento.ubicacion}</span>
        </div>
        {/* Calificación */}
        <div className="flex items-center justify-between">
          <CalificacionEstrellas
            calificacion={typeof elemento.calificacion === 'number' && !isNaN(elemento.calificacion) ? elemento.calificacion : 0}
            tamano="pequeno"
            soloLectura={true}
          />
        </div>
      </div>
    </div>
  );
};

export default TarjetaElemento;