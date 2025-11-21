import { useState, useEffect } from 'react';
import { fetchStores } from '../../utils/api';
import PromoBanner from './PromoBanner';
import StoresCarousel from './StoresCarousel';
import MarketplaceHeader from './MarketplaceHeader';
import type { MappedStore } from '../../types/marketplace';

// Mock data para las tiendas destacadas (temporal)
const mockStores: MappedStore[] = [
  {
    id: 1,
    nombre: 'TechZone Premium',
    slug: 'techzone-premium',
    descripcion: 'Tecnología de última generación',
    logo_url: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=600&h=400&fit=crop&q=80',
    imageUrl: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=600&h=400&fit=crop&q=80',
    discount: 60,
    isPremium: true,
    calificacion_promedio: 4.8,
    total_calificaciones: 150,
    ubicacion: '',
    horarios_atencion: '',
    whatsapp: '',
    user_id: 1,
    onboarding_completado: true,
    created_at: '',
    updated_at: ''
  },
  {
    id: 2,
    nombre: 'Fashion House',
    slug: 'fashion-house',
    descripcion: 'Moda y estilo para todos',
    logo_url: 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=600&h=400&fit=crop&q=80',
    imageUrl: 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=600&h=400&fit=crop&q=80',
    discount: 50,
    isPremium: true,
    calificacion_promedio: 4.6,
    total_calificaciones: 89,
    ubicacion: '',
    horarios_atencion: '',
    whatsapp: '',
    user_id: 1,
    onboarding_completado: true,
    created_at: '',
    updated_at: ''
  },
  {
    id: 3,
    nombre: 'Home & Living',
    slug: 'home-living',
    descripcion: 'Decoración para tu hogar',
    logo_url: 'https://images.unsplash.com/photo-1556912167-f556f1f39fdf?w=600&h=400&fit=crop&q=80',
    imageUrl: 'https://images.unsplash.com/photo-1556912167-f556f1f39fdf?w=600&h=400&fit=crop&q=80',
    discount: 40,
    isPremium: false,
    calificacion_promedio: 4.3,
    total_calificaciones: 45,
    ubicacion: '',
    horarios_atencion: '',
    whatsapp: '',
    user_id: 1,
    onboarding_completado: true,
    created_at: '',
    updated_at: ''
  },
  {
    id: 4,
    nombre: 'Sports World',
    slug: 'sports-world',
    descripcion: 'Equipamiento deportivo profesional',
    logo_url: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=600&h=400&fit=crop&q=80',
    imageUrl: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=600&h=400&fit=crop&q=80',
    discount: 45,
    isPremium: true,
    calificacion_promedio: 4.7,
    total_calificaciones: 120,
    ubicacion: '',
    horarios_atencion: '',
    whatsapp: '',
    user_id: 1,
    onboarding_completado: true,
    created_at: '',
    updated_at: ''
  },
  {
    id: 5,
    nombre: 'Beauty Zone',
    slug: 'beauty-zone',
    descripcion: 'Productos de belleza y cuidado personal',
    logo_url: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=600&h=400&fit=crop&q=80',
    imageUrl: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=600&h=400&fit=crop&q=80',
    discount: 35,
    isPremium: false,
    calificacion_promedio: 4.5,
    total_calificaciones: 78,
    ubicacion: '',
    horarios_atencion: '',
    whatsapp: '',
    user_id: 1,
    onboarding_completado: true,
    created_at: '',
    updated_at: ''
  },
  {
    id: 6,
    nombre: 'Kids Paradise',
    slug: 'kids-paradise',
    descripcion: 'Todo para los más pequeños',
    logo_url: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=600&h=400&fit=crop&q=80',
    imageUrl: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=600&h=400&fit=crop&q=80',
    discount: 55,
    isPremium: true,
    calificacion_promedio: 4.9,
    total_calificaciones: 200,
    ubicacion: '',
    horarios_atencion: '',
    whatsapp: '',
    user_id: 1,
    onboarding_completado: true,
    created_at: '',
    updated_at: ''
  },
  {
    id: 7,
    nombre: 'Electronics Plus',
    slug: 'electronics-plus',
    descripcion: 'Electrodomésticos y electrónica',
    logo_url: 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?w=600&h=400&fit=crop&q=80',
    imageUrl: 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?w=600&h=400&fit=crop&q=80',
    discount: 65,
    isPremium: true,
    calificacion_promedio: 4.7,
    total_calificaciones: 180,
    ubicacion: '',
    horarios_atencion: '',
    whatsapp: '',
    user_id: 1,
    onboarding_completado: true,
    created_at: '',
    updated_at: ''
  },
  {
    id: 8,
    nombre: 'Books & More',
    slug: 'books-more',
    descripcion: 'Librería y papelería',
    logo_url: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=600&h=400&fit=crop&q=80',
    imageUrl: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=600&h=400&fit=crop&q=80',
    discount: 30,
    isPremium: false,
    calificacion_promedio: 4.4,
    total_calificaciones: 95,
    ubicacion: '',
    horarios_atencion: '',
    whatsapp: '',
    user_id: 1,
    onboarding_completado: true,
    created_at: '',
    updated_at: ''
  },
  {
    id: 9,
    nombre: 'Pet Shop',
    slug: 'pet-shop',
    descripcion: 'Productos para mascotas',
    logo_url: 'https://images.unsplash.com/photo-1450778869180-41d0601e046e?w=600&h=400&fit=crop&q=80',
    imageUrl: 'https://images.unsplash.com/photo-1450778869180-41d0601e046e?w=600&h=400&fit=crop&q=80',
    discount: 40,
    isPremium: false,
    calificacion_promedio: 4.6,
    total_calificaciones: 110,
    ubicacion: '',
    horarios_atencion: '',
    whatsapp: '',
    user_id: 1,
    onboarding_completado: true,
    created_at: '',
    updated_at: ''
  },
  {
    id: 10,
    nombre: 'Gourmet Food',
    slug: 'gourmet-food',
    descripcion: 'Alimentos gourmet y delicatessen',
    logo_url: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&h=400&fit=crop&q=80',
    imageUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&h=400&fit=crop&q=80',
    discount: 25,
    isPremium: false,
    calificacion_promedio: 4.8,
    total_calificaciones: 130,
    ubicacion: '',
    horarios_atencion: '',
    whatsapp: '',
    user_id: 1,
    onboarding_completado: true,
    created_at: '',
    updated_at: ''
  }
];

const FrontPage = () => {
  const [stores, setStores] = useState<MappedStore[]>(mockStores);

  useEffect(() => {
    // Intentar cargar tiendas reales de la API
    loadStores();
  }, []);

  const loadStores = async () => {
    try {
      const storesData = await fetchStores();
      if (storesData && storesData.length > 0) {
        const mappedStores: MappedStore[] = storesData.map((store: any) => ({
          ...store,
          imageUrl: store.logo_url || '/default-store.jpg',
          discount: Math.floor(Math.random() * 60) + 20,
          isPremium: store.calificacion_promedio >= 4.5,
        }));
        setStores(mappedStores);
      }
    } catch (err) {
      // Usar mock data si falla la API
      console.log('Usando datos de ejemplo');
    }
  };

  const featuredStores = stores.filter(store => store.isPremium).slice(0, 10);
  const allStores = stores.slice(0, 10);

  return (
    <div className="min-h-screen bg-white">
      {/* Barra superior amarilla */}
      <div className="bg-[#FFA726] text-center py-2 px-4">
        <p className="text-sm font-medium text-white">
          📍 ¿Cómo quieres recibir tu pedido?
        </p>
      </div>

      {/* Header principal */}
      <MarketplaceHeader />

      {/* Banner promocional rotativo */}
      <PromoBanner />

      {/* Sección de tiendas destacadas */}
      {featuredStores.length > 0 && (
        <StoresCarousel stores={featuredStores} title="Tiendas Destacadas" />
      )}

      {/* Sección promociones especiales */}
      <section className="py-8 px-4 md:px-8 bg-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* iPhone Promo */}
          <div className="bg-gray-900 text-white rounded-lg overflow-hidden relative h-64">
            <img 
              src="https://images.unsplash.com/photo-1592286927505-c2c0e2d0894f?w=600&h=400&fit=crop" 
              alt="iPhone 15" 
              className="absolute inset-0 w-full h-full object-cover opacity-30"
            />
            <div className="relative z-10 p-6 h-full flex flex-col justify-between">
              <div>
                <p className="text-3xl font-bold mb-2">iPhone 15 128 GB</p>
                <p className="text-yellow-400 text-4xl font-black mb-1">$2'344.632</p>
                <p className="text-sm mb-4">con tu tarjeta</p>
              </div>
              <button className="w-full bg-yellow-400 hover:bg-yellow-500 text-black font-bold py-3 rounded-lg">
                ¡Compra ya!
              </button>
            </div>
          </div>

          {/* Licores Promo */}
          <div className="bg-amber-800 text-white rounded-lg overflow-hidden relative h-64">
            <img 
              src="https://images.unsplash.com/photo-1569529465841-dfecdab7503b?w=600&h=400&fit=crop" 
              alt="Licores" 
              className="absolute inset-0 w-full h-full object-cover opacity-40"
            />
            <div className="relative z-10 p-6 h-full flex flex-col justify-between">
              <div>
                <p className="text-3xl font-bold mb-2">Hasta 44%</p>
                <p className="text-lg mb-4">en los mejores licores</p>
              </div>
              <button className="w-full bg-white hover:bg-gray-100 text-amber-800 font-bold py-3 rounded-lg">
                ¡Compra ya!
              </button>
            </div>
          </div>

          {/* Consolas Promo */}
          <div className="bg-blue-900 text-white rounded-lg overflow-hidden relative h-64">
            <img 
              src="https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=600&h=400&fit=crop" 
              alt="Consolas" 
              className="absolute inset-0 w-full h-full object-cover opacity-30"
            />
            <div className="relative z-10 p-6 h-full flex flex-col justify-between">
              <div>
                <p className="text-3xl font-bold mb-2">Hasta 30%</p>
                <p className="text-lg mb-1">en consolas</p>
                <p className="text-sm mb-4">De Jets</p>
              </div>
              <button className="w-full bg-yellow-400 hover:bg-yellow-500 text-black font-bold py-3 rounded-lg">
                ¡Compra ya!
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Black Days Section */}
      <section className="bg-gray-900 text-white py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-black mb-4">Black days</h2>
          <p className="text-xl mb-8">Envío gratis en todo televisores, tecnología, celulares y electrodomésticos</p>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-gray-800 rounded-lg overflow-hidden hover:bg-gray-700 cursor-pointer transition-all group">
              <div className="relative h-32">
                <img 
                  src="https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=400&h=300&fit=crop" 
                  alt="Televisores" 
                  className="w-full h-full object-cover opacity-50 group-hover:opacity-70 transition-opacity"
                />
              </div>
              <div className="p-4 text-center">
                <p className="font-medium">Televisores</p>
              </div>
            </div>
            <div className="bg-gray-800 rounded-lg overflow-hidden hover:bg-gray-700 cursor-pointer transition-all group">
              <div className="relative h-32">
                <img 
                  src="https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&h=300&fit=crop" 
                  alt="Tecnología" 
                  className="w-full h-full object-cover opacity-50 group-hover:opacity-70 transition-opacity"
                />
              </div>
              <div className="p-4 text-center">
                <p className="font-medium">Tecnología</p>
              </div>
            </div>
            <div className="bg-gray-800 rounded-lg overflow-hidden hover:bg-gray-700 cursor-pointer transition-all group">
              <div className="relative h-32">
                <img 
                  src="https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=300&fit=crop" 
                  alt="Celulares" 
                  className="w-full h-full object-cover opacity-50 group-hover:opacity-70 transition-opacity"
                />
              </div>
              <div className="p-4 text-center">
                <p className="font-medium">Celulares</p>
              </div>
            </div>
            <div className="bg-gray-800 rounded-lg overflow-hidden hover:bg-gray-700 cursor-pointer transition-all group">
              <div className="relative h-32">
                <img 
                  src="https://images.unsplash.com/photo-1556911220-bff31c812dba?w=400&h=300&fit=crop" 
                  alt="Electrodomésticos" 
                  className="w-full h-full object-cover opacity-50 group-hover:opacity-70 transition-opacity"
                />
              </div>
              <div className="p-4 text-center">
                <p className="font-medium">Electrodomésticos</p>
              </div>
            </div>
          </div>

          <button className="mt-8 bg-yellow-400 hover:bg-yellow-500 text-black font-bold py-3 px-8 rounded-lg">
            Envío gratis!
          </button>
        </div>
      </section>

      {/* Más ofertas */}
      {allStores.length > 0 && (
        <StoresCarousel stores={allStores} title="Más Ofertas para Ti" />
      )}

      {/* Footer */}
      <footer className="bg-[#2C2C2C] text-white py-8 mt-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-xl font-bold text-[#E53935] mb-4">PASAJE DEL COMERCIO</h3>
              <p className="text-sm text-[#9E9E9E]">
                Tu tienda en línea de confianza. Encuentra las mejores ofertas y productos de calidad.
              </p>
            </div>

            <div>
              <h4 className="font-bold mb-4">Categorías</h4>
              <ul className="space-y-2 text-sm text-[#9E9E9E]">
                <li><a href="#" className="hover:text-white transition-colors duration-200">Tecnología</a></li>
                <li><a href="#" className="hover:text-white transition-colors duration-200">Moda</a></li>
                <li><a href="#" className="hover:text-white transition-colors duration-200">Hogar</a></li>
                <li><a href="#" className="hover:text-white transition-colors duration-200">Deportes</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-4">Ayuda</h4>
              <ul className="space-y-2 text-sm text-[#9E9E9E]">
                <li><a href="#" className="hover:text-white transition-colors duration-200">Preguntas frecuentes</a></li>
                <li><a href="#" className="hover:text-white transition-colors duration-200">Envíos</a></li>
                <li><a href="#" className="hover:text-white transition-colors duration-200">Devoluciones</a></li>
                <li><a href="#" className="hover:text-white transition-colors duration-200">Contacto</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-4">Síguenos</h4>
              <div className="flex gap-4">
                <a href="#" className="text-[#9E9E9E] hover:text-white transition-colors duration-200">
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                </a>
                <a href="#" className="text-[#9E9E9E] hover:text-white transition-colors duration-200">
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default FrontPage;
