import { useRef } from 'react';
import StoreCard from './StoreCard';
import type { StoresCarouselProps } from '../../types/marketplace';

const StoresCarousel = ({ stores, title }: StoresCarouselProps) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = 320; // Ancho de tarjeta + gap
      const newScrollPosition =
        scrollContainerRef.current.scrollLeft +
        (direction === 'left' ? -scrollAmount : scrollAmount);

      scrollContainerRef.current.scrollTo({
        left: newScrollPosition,
        behavior: 'smooth',
      });
    }
  };

  if (!stores || stores.length === 0) {
    return (
      <section className="py-8 px-4 md:px-8 bg-white">
        <h2 className="text-3xl font-bold text-[#212121] mb-6">
          {title}
        </h2>
        <p className="text-[#757575]">No hay tiendas disponibles en este momento.</p>
      </section>
    );
  }

  return (
    <section className="bg-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Título de la sección - CENTRADO */}
        <div className="text-center mb-8">
          <h2 className="text-3xl md:text-4xl font-bold text-[#212121] mb-2">
            {title}
          </h2>
          <div className="w-24 h-1 bg-[#E53935] mx-auto rounded-full"></div>
        </div>
        
        {/* Contenedor con difuminado lateral */}
        <div className="relative max-w-6xl mx-auto">
          
          {/* GRADIENTE DIFUMINADO IZQUIERDO */}
          <div className="absolute left-0 top-0 bottom-0 w-20 md:w-32 bg-gradient-to-r from-white via-white/80 to-transparent z-10 pointer-events-none hidden md:block" />
          
          {/* GRADIENTE DIFUMINADO DERECHO */}
          <div className="absolute right-0 top-0 bottom-0 w-20 md:w-32 bg-gradient-to-l from-white via-white/80 to-transparent z-10 pointer-events-none hidden md:block" />
          
          {/* Botón de navegación IZQUIERDO */}
          <button
            onClick={() => scroll('left')}
            className="absolute left-2 top-1/2 -translate-y-1/2 z-20 bg-white/90 hover:bg-white text-[#E53935] rounded-full p-3 shadow-lg hover:shadow-xl transition-all duration-300 group hidden md:flex items-center justify-center"
            aria-label="Scroll left"
          >
            <svg className="w-6 h-6 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          
          {/* Botón de navegación DERECHO */}
          <button
            onClick={() => scroll('right')}
            className="absolute right-2 top-1/2 -translate-y-1/2 z-20 bg-white/90 hover:bg-white text-[#E53935] rounded-full p-3 shadow-lg hover:shadow-xl transition-all duration-300 group hidden md:flex items-center justify-center"
            aria-label="Scroll right"
          >
            <svg className="w-6 h-6 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
            </svg>
          </button>
          
          {/* Contenedor de scroll horizontal */}
          <div
            ref={scrollContainerRef}
            className="flex gap-4 md:gap-6 overflow-x-auto scroll-smooth scrollbar-hide px-2 md:px-4 py-4"
            style={{
              scrollbarWidth: 'none',
              msOverflowStyle: 'none',
            }}
          >
            {stores.map((store) => (
              <div key={store.id} className="flex-none w-72">
                <StoreCard store={store} />
              </div>
            ))}
          </div>
        </div>
        
        {/* Botón "Ver todas" centrado */}
        <div className="text-center mt-10">
          <button className="bg-white hover:bg-gray-50 text-[#E53935] border-2 border-[#E53935] font-semibold px-10 py-3 rounded-full transition-all duration-300 shadow-md hover:shadow-lg">
            Ver todas las tiendas →
          </button>
        </div>
        
      </div>
    </section>
  );
};

export default StoresCarousel;
