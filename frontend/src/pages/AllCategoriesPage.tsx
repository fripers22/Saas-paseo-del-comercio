import { Link } from 'react-router-dom';
import MarketplaceHeader from '../components/marketplace/MarketplaceHeader';

interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  icon: React.ReactNode;
  color: string;
}

const AllCategoriesPage = () => {
  const categories: Category[] = [
    {
      id: 1,
      name: 'Tecnología',
      slug: 'tecnologia',
      description: 'Computadores, celulares, tablets y más',
      color: 'bg-blue-500',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
        </svg>
      )
    },
    {
      id: 2,
      name: 'Moda',
      slug: 'moda',
      description: 'Ropa, calzado y accesorios',
      color: 'bg-pink-500',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
        </svg>
      )
    },
    {
      id: 3,
      name: 'Hogar y Decoración',
      slug: 'hogar',
      description: 'Muebles, decoración y electrodomésticos',
      color: 'bg-orange-500',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      )
    },
    {
      id: 4,
      name: 'Deportes',
      slug: 'deportes',
      description: 'Equipamiento deportivo y fitness',
      color: 'bg-green-500',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      )
    },
    {
      id: 5,
      name: 'Belleza',
      slug: 'belleza',
      description: 'Cosméticos, cuidado personal y más',
      color: 'bg-purple-500',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
      )
    },
    {
      id: 6,
      name: 'Juguetes',
      slug: 'juguetes',
      description: 'Juguetes y entretenimiento infantil',
      color: 'bg-yellow-500',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      )
    },
    {
      id: 7,
      name: 'Electrónica',
      slug: 'electronica',
      description: 'Audio, video y electrónica general',
      color: 'bg-indigo-500',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      )
    },
    {
      id: 8,
      name: 'Libros',
      slug: 'libros',
      description: 'Libros físicos y digitales',
      color: 'bg-red-500',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      )
    },
    {
      id: 9,
      name: 'Mascotas',
      slug: 'mascotas',
      description: 'Alimentos y accesorios para mascotas',
      color: 'bg-teal-500',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
      )
    },
    {
      id: 10,
      name: 'Alimentos',
      slug: 'alimentos',
      description: 'Alimentos y bebidas',
      color: 'bg-amber-500',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
        </svg>
      )
    }
  ];

  return (
    <div className="min-h-screen bg-white">
      <MarketplaceHeader />

      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#E53935] to-[#C62828] text-white py-12">
        <div className="max-w-7xl mx-auto px-4">
          <Link to="/" className="inline-flex items-center gap-2 text-white/80 hover:text-white mb-4 transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Volver al inicio
          </Link>
          <h1 className="text-4xl md:text-5xl font-bold mb-3">Todas las Categorías</h1>
          <p className="text-xl text-white/90">Explora nuestro catálogo completo de productos y tiendas</p>
        </div>
      </div>

      {/* Categories Grid */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {categories.map((category) => (
            <Link
              key={category.id}
              to={`/categoria/${category.slug}`}
              className="group bg-white rounded-2xl border-2 border-[#E0E0E0] hover:border-[#E53935] hover:shadow-xl transition-all duration-300 overflow-hidden"
            >
              <div className={`${category.color} p-6 flex items-center justify-center group-hover:scale-105 transition-transform duration-300`}>
                <div className="text-white">
                  {category.icon}
                </div>
              </div>
              <div className="p-5">
                <h3 className="text-xl font-bold text-[#212121] mb-2 group-hover:text-[#E53935] transition-colors">
                  {category.name}
                </h3>
                <p className="text-sm text-[#757575]">
                  {category.description}
                </p>
                <div className="mt-4 flex items-center gap-2 text-[#E53935] font-semibold text-sm">
                  Ver productos
                  <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* CTA Section */}
        <div className="mt-16 bg-gradient-to-r from-[#F5F5F5] to-[#E0E0E0] rounded-2xl p-8 md:p-12 text-center">
          <h2 className="text-3xl font-bold text-[#212121] mb-4">¿No encuentras lo que buscas?</h2>
          <p className="text-lg text-[#757575] mb-6 max-w-2xl mx-auto">
            Contáctanos o busca directamente en nuestro buscador. Tenemos miles de productos esperándote.
          </p>
          <Link
            to="/"
            className="inline-block bg-[#E53935] hover:bg-[#C62828] text-white font-bold px-8 py-4 rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl"
          >
            Ir al buscador
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AllCategoriesPage;
