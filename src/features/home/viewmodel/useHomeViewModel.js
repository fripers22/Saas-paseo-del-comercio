import { useState, useEffect } from 'react';

export function useHomeViewModel(skipIntro = false) {
  // Verificar si el usuario ya vio la introducción en esta sesión
  const hasSeenIntro = typeof window !== 'undefined' && sessionStorage.getItem('hasSeenIntro') === 'true';
  const [showNext, setShowNext] = useState(skipIntro || hasSeenIntro);
  const [selectedCategory, setSelectedCategory] = useState(null);

  const onIntroComplete = () => {
    setShowNext(true);
    // Guardar en sessionStorage que ya vio la introducción
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('hasSeenIntro', 'true');
    }
  };
  
  const onFoodClick = () => {
    setSelectedCategory({
      name: 'Plazoleta de Comidas',
      icon: '/assets/IconsButtonsHome/pizza.svg',
    });
  };
  
  const onComputerClick = () => {
    setSelectedCategory({
      name: 'Tecnología',
      icon: '/assets/IconsButtonsHome/computadora.avif',
    });
  };
  
  const onSearch = (q) => console.log('search:', q);
  
  const onBackFromCategory = () => {
    setSelectedCategory(null);
  };

  return { 
    showNext, 
    selectedCategory,
    onIntroComplete, 
    onFoodClick, 
    onComputerClick, 
    onSearch,
    onBackFromCategory,
  };
}
