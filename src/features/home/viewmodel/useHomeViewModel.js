import { useState } from 'react';

export function useHomeViewModel() {
  const [showNext, setShowNext] = useState(false);

  const onIntroComplete = () => setShowNext(true);
  const onFoodClick = () => console.log('Click en botón de comida');
  const onComputerClick = () => console.log('Click en botón computadora');
  const onSearch = (q) => console.log('search:', q);

  return { showNext, onIntroComplete, onFoodClick, onComputerClick, onSearch };
}
