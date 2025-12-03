import { useState } from 'react';

export function useHomeViewModel() {
  const [showNext, setShowNext] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);

  const onIntroComplete = () => setShowNext(true);
  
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
