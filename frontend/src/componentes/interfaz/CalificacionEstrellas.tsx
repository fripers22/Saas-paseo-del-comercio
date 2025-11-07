import { useState } from 'react';
import { PropsCalificacionEstrellas } from '../../tipos';
import { combinarClases } from '../../utilidades/formateadores';

const CalificacionEstrellas = ({
  calificacion,
  tamano = 'mediano',
  soloLectura = true,
  alCambiar
}: PropsCalificacionEstrellas) => {
  const [calificacionHover, setCalificacionHover] = useState<number>(0);
  
  // Clases según el tamaño
  const clasesTamano = {
    pequeno: 'w-4 h-4',
    mediano: 'w-5 h-5',
    grande: 'w-6 h-6'
  };
  
  // Crear array de 5 estrellas
  const estrellas = Array.from({ length: 5 }, (_, indice) => indice + 1);
  
  // Determinar si una estrella debe estar llena
  const estrellLlena = (numeroEstrella: number): boolean => {
    const calificacionActual = calificacionHover || calificacion;
    return numeroEstrella <= calificacionActual;
  };
  
  // Manejar hover en estrella
  const manejarHoverEstrella = (numeroEstrella: number) => {
    if (!soloLectura) {
      setCalificacionHover(numeroEstrella);
    }
  };
  
  // Manejar salida de hover
  const manejarSalidaHover = () => {
    if (!soloLectura) {
      setCalificacionHover(0);
    }
  };
  
  // Manejar click en estrella
  const manejarClickEstrella = (numeroEstrella: number) => {
    if (!soloLectura && alCambiar) {
      alCambiar(numeroEstrella);
    }
  };
  
  return (
    <div className="flex items-center gap-1">
      {estrellas.map((numeroEstrella) => (
        <button
          key={numeroEstrella}
          type="button"
          className={combinarClases(
            'focus:outline-none transicion-suave',
            clasesTamano[tamano],
            !soloLectura && 'hover:scale-110 cursor-pointer'
          )}
          onClick={() => manejarClickEstrella(numeroEstrella)}
          onMouseEnter={() => manejarHoverEstrella(numeroEstrella)}
          onMouseLeave={manejarSalidaHover}
          disabled={soloLectura}
        >
          <svg
            className={combinarClases(
              'fill-current transicion-suave',
              estrellLlena(numeroEstrella) 
                ? 'text-yellow-400' 
                : 'text-gray-300'
            )}
            viewBox="0 0 20 20"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        </button>
      ))}
      
      {/* Mostrar calificación numérica */}
      <span className="ml-2 text-sm text-negro-texto font-medium">
  {(typeof calificacion === "number" && !isNaN(calificacion) ? calificacion : 0).toFixed(1)}
      </span>
    </div>
  );
};

export default CalificacionEstrellas;