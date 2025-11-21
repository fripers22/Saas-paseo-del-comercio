import { useParams, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import MarketplaceHeader from '../components/marketplace/MarketplaceHeader';

interface Store {
  id: number;
  nombre: string;
  slug: string;
  descripcion: string;
  logo_url: string;
  categoria: string;
  calificacion_promedio: number;
  total_calificaciones: number;
  es_premium: boolean;
  descuento_maximo: number;
  imageUrl?: string;
}

const CategoryPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryName, setCategoryName] = useState('');

  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  // Mapeo de slugs a nombres
  const categoryNames: Record<string, string> = {
    'tecnologia': 'Tecnología',
    'moda': 'Moda',
    'hogar': 'Hogar y Decoración',
    'deportes': 'Deportes',
    'belleza': 'Belleza',
    'juguetes': 'Juguetes',
    'electronica': 'Electrónica',
    'libros': 'Libros',
    'mascotas': 'Mascotas',
    'alimentos': 'Alimentos'
  };

  useEffect(() => {
    const fetchStores = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${API_BASE_URL}/api/tienda/todas?categoria=${slug}`);
        const data = await response.json();
        setStores(data.tiendas || []);
        setCategoryName(categoryNames[slug || ''] || slug || 'Categoría');
      } catch (error) {
        console.error('Error al cargar tiendas:', error);
      } finally {
        setLoading(false);
      }
    };

    if (slug) {
      fetchStores();
    }
  }, [slug]);

  const getImageUrl = (logoUrl: string) => {
    if (!logoUrl) return 'https://images.unsplash.com/photo-1555421689-491a97ff2040?w=400&h=300&fit=crop';
    if (logoUrl.startsWith('http')) return logoUrl;
    return `${API_BASE_URL}${logoUrl}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#E53935] border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-[#757575]">Cargando tiendas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <MarketplaceHeader />
      {/* Header */}
      <div className="bg-gradient-to-r from-[#E53935] to-[#C62828] text-white py-12">
        <div className="max-w-7xl mx-auto px-4">
          <Link to="/" className="inline-flex items-center gap-2 text-white/80 hover:text-white mb-4">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Volver al inicio
          </Link>
          <h1 className="text-4xl font-bold">{categoryName}</h1>
          <p className="mt-2 text-white/90">
            {stores.length} {stores.length === 1 ? 'tienda encontrada' : 'tiendas encontradas'}
          </p>
        </div>
      </div>

      {/* Contenido */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {stores.length === 0 ? (
          <div className="text-center py-16">
            <svg className="w-24 h-24 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
            <h3 className="text-xl font-semibold text-[#212121] mb-2">No hay tiendas en esta categoría</h3>
            <p className="text-[#757575] mb-6">Aún no tenemos tiendas registradas en {categoryName}</p>
            <Link to="/" className="inline-block bg-[#E53935] hover:bg-[#C62828] text-white px-6 py-3 rounded-lg font-semibold transition-colors">
              Ver todas las tiendas
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {stores.map((store) => (
              <Link
                key={store.id}
                to={`/tienda/${store.slug}`}
                className="group bg-white rounded-xl overflow-hidden border border-[#E0E0E0] hover:shadow-[0_8px_16px_rgba(0,0,0,0.2)] transition-all duration-300 hover:-translate-y-1"
              >
                {/* Imagen */}
                <div className="relative h-48 overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200">
                  <img
                    src={store.imageUrl || getImageUrl(store.logo_url)}
                    alt={store.nombre}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src = 'https://images.unsplash.com/photo-1555421689-491a97ff2040?w=400&h=300&fit=crop';
                    }}
                  />
                  
                  {/* Badge de descuento */}
                  {store.descuento_maximo > 0 && (
                    <div className="absolute top-3 left-3 bg-[#E53935] text-white px-3 py-1 rounded-full text-sm font-bold shadow-lg">
                      Hasta {store.descuento_maximo}%
                    </div>
                  )}

                  {/* Badge Premium */}
                  {store.es_premium && (
                    <div className="absolute top-3 right-3 bg-gradient-to-r from-[#D4A017] to-[#F4D03F] text-white px-3 py-1 rounded-full text-xs font-semibold shadow-lg flex items-center gap-1">
                      <span>⭐</span>
                      <span>Premium</span>
                    </div>
                  )}
                </div>

                {/* Información */}
                <div className="p-4 bg-[#F5F5F5]">
                  <h3 className="text-lg font-semibold text-[#212121] mb-2 truncate">
                    {store.nombre}
                  </h3>

                  {store.descripcion && (
                    <p className="text-sm text-[#757575] line-clamp-2 mb-3">
                      {store.descripcion}
                    </p>
                  )}

                  {/* Calificación */}
                  {store.total_calificaciones > 0 && (
                    <div className="flex items-center gap-2 mb-3">
                      <div className="flex items-center">
                        {[...Array(5)].map((_, i) => (
                          <svg
                            key={i}
                            className={`w-4 h-4 ${
                              i < Math.round(store.calificacion_promedio)
                                ? 'text-yellow-400'
                                : 'text-gray-300'
                            }`}
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                        ))}
                      </div>
                      <span className="text-xs text-gray-600">
                        ({store.total_calificaciones})
                      </span>
                    </div>
                  )}

                  {/* Botón */}
                  <button className="w-full bg-[#E53935] hover:bg-[#C62828] text-white font-semibold py-2 px-4 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 hover:scale-105">
                    Ver tienda
                  </button>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoryPage;
