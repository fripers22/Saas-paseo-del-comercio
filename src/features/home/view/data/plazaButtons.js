// Datos normalizados para el switcher móvil
// Cada botón puede navegar por path o ejecutar onClick.

export const plazaGroups = [
  {
    id: 'technology',
    title: 'Tecnología',
    buttons: [
      { id: 'tech-1', label: 'Tecnología', iconSrc: '/assets/IconsButtonsHome/computadora.avif', path: '/category/technology' },
      { id: 'tech-2', label: 'Audio', iconSrc: '/assets/IconsButtonsHome/computadora.avif', path: '/category/technology' },
      { id: 'tech-3', label: 'Accesorios', iconSrc: '/assets/IconsButtonsHome/computadora.avif', path: '/category/technology' },
      { id: 'tech-4', label: 'Gaming', iconSrc: '/assets/IconsButtonsHome/computadora.avif', path: '/category/technology' },
      { id: 'tech-5', label: 'Smart Home', iconSrc: '/assets/IconsButtonsHome/computadora.avif', path: '/category/technology' },
      { id: 'tech-6', label: 'Oficina', iconSrc: '/assets/IconsButtonsHome/computadora.avif', path: '/category/technology' },
      { id: 'tech-7', label: 'Drones', iconSrc: '/assets/IconsButtonsHome/computadora.avif', path: '/category/technology' },
    ],
  },
  {
    id: 'food',
    title: 'Comidas',
    buttons: [
      { id: 'food-1', label: 'Restaurantes', iconSrc: '/assets/IconsButtonsHome/ropa.avif', path: '/category/food' },
      { id: 'food-2', label: 'Cafés', iconSrc: '/assets/IconsButtonsHome/ropa.avif', path: '/category/food' },
      { id: 'food-3', label: 'Postres', iconSrc: '/assets/IconsButtonsHome/ropa.avif', path: '/category/food' },
      { id: 'food-4', label: 'Rápida', iconSrc: '/assets/IconsButtonsHome/ropa.avif', path: '/category/food' },
    ],
  },
  {
    id: 'home',
    title: 'Hogar',
    buttons: [
      { id: 'home-1', label: 'Muebles', iconSrc: '/assets/IconsButtonsHome/muebles.avif', path: '/category/home' },
      { id: 'home-2', label: 'Decoración', iconSrc: '/assets/IconsButtonsHome/muebles.avif', path: '/category/home' },
    ],
  },
  {
    id: 'services',
    title: 'Servicios',
    buttons: [
      { id: 'srv-1', label: 'Servicios', iconSrc: '/assets/IconsButtonsHome/llave.avif', path: '/category/services' },
    ],
  },
  {
    id: 'beauty',
    title: 'Belleza',
    buttons: [
      { id: 'beauty-1', label: 'Belleza', iconSrc: '/assets/IconsButtonsHome/esmalte.avif', path: '/category/beauty' },
    ],
  },
  {
    id: 'medicine',
    title: 'Medicina',
    buttons: [
      { id: 'med-1', label: 'Salud', iconSrc: '/assets/IconsButtonsHome/medicina.avif', path: '/category/medicine' },
    ],
  },
  {
    id: 'vehicles',
    title: 'Vehículos',
    buttons: [
      { id: 'veh-1', label: 'Autos', iconSrc: '/assets/IconsButtonsHome/concesionario.avif', path: '/category/vehicles' },
    ],
  },
  {
    id: 'toys',
    title: 'Juguetes',
    buttons: [
      { id: 'toy-1', label: 'Juguetes', iconSrc: '/assets/IconsButtonsHome/juguetes.avif', path: '/category/toys' },
    ],
  },
];
