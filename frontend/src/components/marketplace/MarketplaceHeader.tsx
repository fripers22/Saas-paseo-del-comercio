import { Link } from 'react-router-dom';
import CategoryMenu from './CategoryMenu';
import NotificationsMenu from './NotificationsMenu';

const MarketplaceHeader = () => {
  return (
    <header className="bg-[#2C2C2C] shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between gap-6">
          {/* Logo y Título */}
          <Link to="/" className="flex items-center gap-3 group flex-shrink-0">
            <img 
              src="/logo-carrito.png" 
              alt="Logo Pasaje del Comercio" 
              className="w-16 h-16 transition-transform duration-300 group-hover:scale-110"
            />
            <div className="flex flex-col">
              <span className="text-xl md:text-2xl font-black text-white leading-tight">
                Pasaje del Comercio
              </span>
              <span className="text-xs md:text-sm font-semibold text-[#9E9E9E] -mt-1">
                Centro Comercial
              </span>
            </div>
          </Link>

          {/* Categorías */}
          <div className="hidden lg:block">
            <CategoryMenu />
          </div>

          {/* Barra de búsqueda */}
          <div className="flex-1 max-w-xl">
            <div className="relative">
              <input
                type="text"
                placeholder="Buscar productos, tiendas..."
                className="w-full px-4 py-2.5 pr-12 bg-white text-[#212121] border-2 border-[#E0E0E0] rounded-lg focus:border-[#E53935] focus:outline-none placeholder-[#757575] shadow-sm"
              />
              <button className="absolute right-2 top-1/2 -translate-y-1/2 bg-[#E53935] hover:bg-[#C62828] p-2 rounded-lg transition-all duration-300">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </button>
            </div>
          </div>

          {/* Iconos de navegación */}
          <div className="flex items-center gap-6">
            {/* Notificaciones - Menu desplegable */}
            <NotificationsMenu />

            {/* Mi cuenta */}
            <Link to="/auth" className="hidden md:flex items-center gap-2 text-[#9E9E9E] hover:text-white transition-colors duration-200">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <span className="text-sm font-medium">Mi cuenta</span>
            </Link>

            {/* Vende con nosotros */}
            <Link to="/auth?vista=registro" className="hidden lg:flex flex-col items-start bg-gradient-to-r from-[#E53935] to-[#C62828] hover:from-[#C62828] hover:to-[#B71C1C] px-4 py-2 rounded-lg transition-all duration-300 shadow-md hover:shadow-lg">
              <span className="text-xs text-white/90 font-medium">¡Haz conocer tu negocio!</span>
              <span className="text-sm text-white font-bold">Únete como vendedor</span>
            </Link>
          </div>
        </div>

        {/* Navegación secundaria */}
        <nav className="mt-3 flex gap-6 text-sm overflow-x-auto pb-2">
          <Link to="/ofertas" className="whitespace-nowrap text-[#9E9E9E] hover:text-white transition-colors duration-300 font-medium">
            Ofertas y promociones
          </Link>
          <Link to="/nuevas-tiendas" className="whitespace-nowrap text-[#9E9E9E] hover:text-white transition-colors duration-300 font-medium">
            Tiendas nuevas
          </Link>
          <Link to="/mas-vendidos" className="whitespace-nowrap text-[#9E9E9E] hover:text-white transition-colors duration-300 font-medium">
            Más vendidos
          </Link>
          <Link to="/black-days" className="whitespace-nowrap text-[#E53935] hover:text-[#C62828] transition-colors duration-300 font-bold">
            🔥 BLACK DAYS
          </Link>
        </nav>
      </div>
    </header>
  );
};

export default MarketplaceHeader;
