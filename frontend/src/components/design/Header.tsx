import { useNavigate } from 'react-router-dom';
import { TipoSeccion } from '../../types';
import { usarContextoFiltros } from '../../contexts/FiltersContext';
import { combinarClases } from '../../utils/formatters';
import { useAuth } from '../../contexts/AuthContext';

const Encabezado = () => {
  const { estado, acciones } = usarContextoFiltros();
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  const secciones: { id: TipoSeccion; nombre: string; icono: string; descripcion: string }[] = [
    {
      id: 'productos',
      nombre: 'Productos',
      icono: '📦',
      descripcion: 'Encuentra productos de todas las categorías'
    },
    {
      id: 'tiendas',
      nombre: 'Tiendas',
      icono: '🏪',
      descripcion: 'Descubre tiendas locales y online'
    },
    {
      id: 'sistemas',
      nombre: 'Sistemas Informáticos',
      icono: '💻',
      descripcion: 'Software y herramientas digitales'
    }
  ];

  const manejarClickNegocio = () => {
    if (usuario) {
      navigate('/dashboard');
    } else {
      // Navegar a la nueva página de autenticación
      navigate('/auth');
    }
  };

  const manejarCambioSeccion = (seccion: TipoSeccion) => {
    acciones.cambiarSeccion(seccion);
  };



  return (
    <header className="shadow-lg sticky top-0 z-50" style={{ backgroundColor: '#ffee11' }}>
      <div className="max-w-full px-4">
        <div className="flex items-center justify-between h-20">
          {/* Logo y nombre de la empresa - Izquierda */}
          <div className="flex items-center space-x-3 group cursor-pointer flex-shrink-0">
            <div className="transition-all duration-300 group-hover:scale-110" style={{ mixBlendMode: 'multiply' }}>
              <img 
                src="/imagenes/logo/logo.jpg" 
                alt="Pasaje del Comercio Logo" 
                className="h-12 w-auto object-contain rounded"
              />
            </div>
            <div className="flex flex-col justify-center -space-y-1 transition-all duration-300 group-hover:scale-105">
              <h1 className="text-2xl font-bold text-negro-texto transition-all duration-300 group-hover:text-negro-boton titulo-empresa">
                Pasaje del Comercio
              </h1>
              <span className="text-base font-semibold text-negro-boton pl-24 transition-all duration-300 group-hover:pl-28 group-hover:text-negro-texto" style={{ fontFamily: 'Inter, system-ui, sans-serif', letterSpacing: '0.05em' }}>
                Centro Comercial
              </span>
            </div>
          </div>

          {/* Pestañas de navegación - Centro */}
          <div className="flex justify-center space-x-1">
            {secciones.map((seccion) => (
              <button
                key={seccion.id}
                onClick={() => manejarCambioSeccion(seccion.id)}
                className={combinarClases(
                  'px-4 py-3 font-medium transition-all duration-300',
                  'flex items-center space-x-2 justify-center group',
                  'hover:scale-105 focus:outline-none',
                  'text-negro-texto hover:text-negro-boton',
                  // Estado activo con borde inferior
                  estado.seccionActiva === seccion.id
                    ? 'text-negro-boton font-semibold border-b-4 border-negro-boton'
                    : 'border-b-4 border-transparent hover:border-negro-boton/30'
                )}
                title={seccion.descripcion}
              >
                <span className="text-lg transition-all duration-300 group-hover:scale-125 group-hover:rotate-12 transform">
                  {seccion.icono}
                </span>
                <span className="transition-all duration-300 group-hover:tracking-wide group-hover:font-semibold text-sm">
                  {seccion.nombre}
                </span>
              </button>
            ))}
          </div>

          {/* Botón de acción - Derecha */}
          <div className="flex items-center flex-shrink-0 space-x-4"> {/* ← Añadir space-x-4 */}
            {/* Info del usuario si está logueado */}
            {usuario && (
              <div className="flex items-center space-x-3">
                <span className="text-negro-texto font-medium">
                  Hola, {usuario.username}
                </span>
                <button
                  onClick={logout}
                  className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                >
                  Cerrar Sesión
                </button>
              </div>
            )}

            {/* Botón principal */}
            <button
              onClick={manejarClickNegocio}
              className="bg-negro-boton text-amarillo-primario px-6 py-3 rounded-lg font-semibold shadow-lg transition-all duration-500 hover:scale-105 hover:shadow-xl relative overflow-hidden group focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-negro-boton"
            >
              <span className="flex items-center space-x-2 relative z-10">
                <span className="inline-block transform transition-all duration-500 group-hover:rotate-12 group-hover:scale-125 group-hover:translate-y-[-2px]">
                  🚀
                </span>
                <span className="transition-all duration-300 group-hover:tracking-wide">
                  {usuario ? 'Mi Panel' : '¡Haz conocer tu negocio!'} {/* ← Texto dinámico */}
                </span>
              </span>
              {/* Efecto de brillo al hover */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Encabezado;

