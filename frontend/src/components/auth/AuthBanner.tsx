import React, { useState, useEffect } from 'react';

export const AuthBanner: React.FC = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      title: "Impulsa tu Negocio",
      subtitle: "Llega a miles de clientes en Santander",
      description: "Conecta con tu comunidad y haz crecer tus ventas",
      icon: "🚀"
    },
    {
      title: "Gestión Simplificada",
      subtitle: "Control total de tu tienda",
      description: "Administra productos, pedidos y clientes desde un solo lugar",
      icon: "📊"
    },
    {
      title: "Visibilidad 24/7",
      subtitle: "Tu negocio siempre abierto",
      description: "Los clientes pueden encontrarte y conocer tus productos en cualquier momento",
      icon: "🌟"
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [slides.length]);

  return (
    <div className="relative h-full bg-gradient-to-br from-black via-gray-900 to-black overflow-hidden">
      {/* Patrón de fondo decorativo */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 left-0 w-64 h-64 bg-yellow-400 rounded-full filter blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-yellow-500 rounded-full filter blur-3xl"></div>
      </div>

      {/* Contenido principal */}
      <div className="relative h-full flex flex-col items-center justify-center px-12 text-white">
        {/* Carousel de slides */}
        <div className="w-full max-w-lg">
          {slides.map((slide, index) => (
            <div
              key={index}
              className={`transition-all duration-700 ${
                index === currentSlide 
                  ? 'opacity-100 transform translate-y-0' 
                  : 'opacity-0 absolute transform translate-y-10'
              }`}
            >
              {/* Icono grande */}
              <div className="text-center mb-8">
                <span className="text-8xl inline-block animate-bounce-slow">
                  {slide.icon}
                </span>
              </div>

              {/* Título */}
              <h2 className="text-4xl font-bold text-yellow-400 mb-4 text-center">
                {slide.title}
              </h2>

              {/* Subtítulo */}
              <p className="text-2xl font-semibold mb-4 text-center">
                {slide.subtitle}
              </p>

              {/* Descripción */}
              <p className="text-lg text-gray-300 text-center leading-relaxed">
                {slide.description}
              </p>
            </div>
          ))}
        </div>

        {/* Indicadores de slide */}
        <div className="flex space-x-3 mt-12">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`transition-all duration-300 rounded-full ${
                index === currentSlide
                  ? 'w-12 h-3 bg-yellow-400'
                  : 'w-3 h-3 bg-gray-600 hover:bg-gray-500'
              }`}
              aria-label={`Ir al slide ${index + 1}`}
            />
          ))}
        </div>

        {/* Estadísticas o características adicionales */}
        <div className="mt-16 grid grid-cols-3 gap-8 w-full max-w-lg text-center">
          <div>
            <div className="text-3xl font-bold text-yellow-400 mb-2">500+</div>
            <div className="text-sm text-gray-400">Negocios</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-yellow-400 mb-2">24/7</div>
            <div className="text-sm text-gray-400">Soporte</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-yellow-400 mb-2">100%</div>
            <div className="text-sm text-gray-400">Gratis</div>
          </div>
        </div>
      </div>
    </div>
  );
};
