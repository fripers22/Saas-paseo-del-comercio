import { useState, useEffect } from 'react';
import type { PromoBannerSlide } from '../../types/marketplace';

const PromoBanner = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Slides con imágenes de fondo temáticas
  const slides: PromoBannerSlide[] = [
    {
      id: 1,
      title: 'Black Days',
      subtitle: 'Descuentos de hasta 80%',
      discount: 'Hasta 80%',
      buttonText: '¡Compra ahora!',
      imageUrl: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1920&h=800&fit=crop&q=80',
      backgroundColor: 'linear-gradient(135deg, #1a1a1a 0%, #2C2C2C 100%)',
      textColor: '#FFFFFF',
      brands: 'MODA • TECH • HOGAR',
      terms: 'Válido desde 20/11/2025 hasta 25/11/2025. Stock limitado. Aplican T&C.',
      backgroundOpacity: 0.5,
      overlayColor: 'rgba(0, 0, 0, 0.4)'
    },
    {
      id: 2,
      title: 'Cyber Monday',
      subtitle: 'Tecnología hasta 70% de descuento',
      discount: 'Hasta 70%',
      buttonText: '¡Compra ahora!',
      imageUrl: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=1920&h=800&fit=crop&q=80',
      backgroundColor: 'linear-gradient(135deg, #0D47A1 0%, #1565C0 100%)',
      textColor: '#FFFFFF',
      brands: 'SAMSUNG • LG • APPLE',
      terms: 'Válido desde 14/11/2025 hasta 2/12/2025. 2000 unidades disponibles. Aplican T&C.',
      backgroundOpacity: 0.4,
      overlayColor: 'rgba(13, 71, 161, 0.3)'
    },
    {
      id: 3,
      title: 'Moda de Temporada',
      subtitle: 'Nueva colección con hasta 60% de descuento',
      discount: 'Hasta 60%',
      buttonText: '¡Compra ahora!',
      imageUrl: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1920&h=800&fit=crop&q=80',
      backgroundColor: 'linear-gradient(135deg, #C2185B 0%, #E91E63 100%)',
      textColor: '#FFFFFF',
      brands: 'ZARA • H&M • MANGO',
      terms: 'Válido hasta agotar existencias. Aplican T&C.',
      backgroundOpacity: 0.35,
      overlayColor: 'rgba(194, 24, 91, 0.2)'
    },
    {
      id: 4,
      title: 'Hogar & Deco',
      subtitle: 'Renueva tu hogar con hasta 55% de descuento',
      discount: 'Hasta 55%',
      buttonText: '¡Explora ahora!',
      imageUrl: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=1920&h=800&fit=crop&q=80',
      backgroundColor: 'linear-gradient(135deg, #5D4037 0%, #6D4C41 100%)',
      textColor: '#FFFFFF',
      brands: 'IKEA • HOME • DECO',
      terms: 'Válido desde 14/11/2025 hasta 2/12/2025. Stock limitado. Aplican T&C.',
      backgroundOpacity: 0.45,
      overlayColor: 'rgba(93, 64, 55, 0.3)'
    }
  ];

  // Auto-rotación cada 5 segundos
  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [isPaused, slides.length]);

  const handlePrev = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
    handlePause();
  };

  const handleNext = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
    handlePause();
  };

  const handleDotClick = (index: number) => {
    setCurrentSlide(index);
    handlePause();
  };

  const handlePause = () => {
    setIsPaused(true);
    setTimeout(() => setIsPaused(false), 10000); // Resume después de 10 segundos
  };

  const currentSlideData = slides[currentSlide];

  return (
    <div className="relative w-full min-h-[400px] md:min-h-[500px] overflow-hidden">
      {/* Slide actual con imagen de fondo */}
      <div
        className="absolute inset-0 transition-all duration-700 ease-in-out"
        style={{ 
          background: currentSlideData.backgroundColor 
        }}
      >
        {/* IMAGEN DE FONDO */}
        <div 
          className="absolute inset-0 bg-cover bg-center transition-all duration-700"
          style={{ 
            backgroundImage: `url(${currentSlideData.imageUrl})`,
            opacity: currentSlideData.backgroundOpacity || 0.4
          }}
        />
        
        {/* OVERLAY para legibilidad del texto */}
        <div 
          className="absolute inset-0 transition-all duration-700" 
          style={{ 
            backgroundColor: currentSlideData.overlayColor || 'rgba(0, 0, 0, 0.4)' 
          }}
        />
        
        {/* Gradiente decorativo adicional */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/30 via-transparent to-black/30" />
        
        {/* Contenido del slide - TODO CENTRADO */}
        <div className="relative h-full min-h-[400px] md:min-h-[500px] flex items-center justify-center px-8 md:px-16">
          {/* Contenido centrado */}
          <div className="z-10 max-w-3xl text-center text-white animate-fadeIn">
            {/* Título principal */}
            <h2
              className="text-4xl md:text-7xl font-bold mb-6 animate-slideUp"
              style={{ color: currentSlideData.textColor }}
            >
              {currentSlideData.title}
            </h2>
            
            {/* Badges de descuento flotantes */}
            {currentSlideData.discount && (
              <div className="relative flex items-center justify-center gap-4 mb-6">
                <div className="bg-white text-[#E53935] px-6 py-3 rounded-full text-lg font-bold shadow-xl transform -rotate-6 animate-fadeIn">
                  {currentSlideData.discount}
                </div>
                <div className="bg-[#E53935] text-white px-4 py-2 rounded-full text-sm font-bold shadow-xl transform rotate-12 animate-fadeIn" style={{ animationDelay: '0.2s' }}>
                  {currentSlide === 0 ? 'en Todo' : currentSlide === 1 ? 'en Tech' : currentSlide === 2 ? 'en Moda' : 'en Hogar'}
                </div>
              </div>
            )}

            {/* Subtítulo */}
            <p
              className="text-2xl md:text-4xl font-semibold mb-3 animate-slideUp"
              style={{ color: currentSlideData.textColor, animationDelay: '0.3s' }}
            >
              {currentSlideData.subtitle}
            </p>

            {/* Descripción */}
            {currentSlideData.brands && (
              <p
                className="text-lg md:text-xl mb-4 opacity-90 animate-slideUp"
                style={{ color: currentSlideData.textColor, animationDelay: '0.4s' }}
              >
                {currentSlide === 0 ? 'en toda la tienda' : 'en productos seleccionados'}
              </p>
            )}
            
            {/* Marcas */}
            {currentSlideData.brands && (
              <p
                className="text-lg md:text-xl mb-8 opacity-80 animate-fadeIn"
                style={{ color: currentSlideData.textColor, animationDelay: '0.5s' }}
              >
                {currentSlideData.brands}
              </p>
            )}

            {/* BOTÓN PRINCIPAL CENTRADO */}
            <button 
              className="bg-[#E53935] hover:bg-[#C62828] text-white font-bold text-base md:text-lg px-10 md:px-12 py-3 md:py-4 rounded-full shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:scale-110 animate-fadeIn mb-6"
              style={{ animationDelay: '0.6s' }}
            >
              {currentSlideData.buttonText}
            </button>

            {/* Texto legal pequeño */}
            {currentSlideData.terms && (
              <p
                className="text-xs md:text-sm opacity-70 max-w-2xl mx-auto animate-fadeIn"
                style={{ color: currentSlideData.textColor, animationDelay: '0.7s' }}
              >
                {currentSlideData.terms}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Botones de navegación - Semi-transparentes */}
      <button
        onClick={handlePrev}
        className="absolute left-4 md:left-6 top-1/2 -translate-y-1/2 bg-white/20 backdrop-blur-md hover:bg-white/40 text-white p-3 md:p-4 rounded-full z-20 transition-all duration-300 shadow-lg group"
        aria-label="Anterior"
      >
        <svg className="w-6 h-6 md:w-7 md:h-7 group-hover:scale-125 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      <button
        onClick={handleNext}
        className="absolute right-4 md:right-6 top-1/2 -translate-y-1/2 bg-white/20 backdrop-blur-md hover:bg-white/40 text-white p-3 md:p-4 rounded-full z-20 transition-all duration-300 shadow-lg group"
        aria-label="Siguiente"
      >
        <svg className="w-6 h-6 md:w-7 md:h-7 group-hover:scale-125 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" />
        </svg>
      </button>

      {/* Indicadores (dots) en la parte inferior */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-3 z-20">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => handleDotClick(index)}
            className={`h-3 rounded-full transition-all ${
              index === currentSlide
                ? 'w-10 bg-[#E53935] shadow-md'
                : 'w-3 bg-white/60 hover:bg-white'
            }`}
            aria-label={`Ir al slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
};

export default PromoBanner;
