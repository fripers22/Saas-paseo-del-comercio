'use client';

import { useEffect, useState } from 'react';
import HomePage from '../src/features/home/view/pages/HomePage';

export default function Home() {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  // Renderizar solo en el cliente para evitar error de window is not defined
  if (!isClient) {
    return <div>Cargando...</div>;
  }

  return <HomePage />;
}
