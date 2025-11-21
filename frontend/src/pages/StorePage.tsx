import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchStoreBySlug } from '../utils/api';
import MarketplaceHeader from '../components/marketplace/MarketplaceHeader';

interface Store {
  id: number;
  nombre: string;
  slug: string;
  descripcion: string;
  logo_url: string;
  ubicacion?: string;
  horarios_atencion?: string;
  whatsapp?: string;
  calificacion_promedio: number;
  total_calificaciones: number;
}

const StorePage = () => {
  const { slug } = useParams<{ slug: string }>();
  const [store, setStore] = useState<Store | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'productos' | 'info' | 'resenas'>('productos');

  useEffect(() => {
    loadStore();
  }, [slug]);

  const loadStore = async () => {
    try {
      setLoading(true);
      const data = await fetchStoreBySlug(slug!);
      setStore(data);
    } catch (error) {
      console.error('Error cargando tienda:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-[#E53935] mx-auto mb-4"></div>
          <p className="text-[#757575] text-lg">Cargando tienda...</p>
        </div>
      </div>
    );
  }

  if (!store) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center max-w-md">
          <svg className="w-24 h-24 text-[#E0E0E0] mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
          <h2 className="text-2xl font-bold text-[#212121] mb-2">Tienda no encontrada</h2>
          <p className="text-[#757575] mb-6">La tienda que buscas no existe o ha sido eliminada.</p>
          <Link to="/" className="bg-[#E53935] hover:bg-[#C62828] text-white font-semibold px-8 py-3 rounded-full inline-block transition-all duration-300">
            Volver al inicio
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <MarketplaceHeader />
      {/* Banner de la tienda */}
      <div className="relative h-64 bg-gradient-to-r from-[#E53935] to-[#C62828] overflow-hidden">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="absolute inset-0 flex items-end">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pb-8">
            <div className="flex items-end gap-6">
              {/* Logo de la tienda */}
              <div className="relative">
                <div className="w-32 h-32 rounded-xl bg-white shadow-2xl overflow-hidden border-4 border-white">
                  <img
                    src={store.logo_url || 'https://images.unsplash.com/photo-1555421689-491a97ff2040?w=200&h=200&fit=crop'}
                    alt={store.nombre}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              {/* Información básica */}
              <div className="flex-1 pb-2">
                <h1 className="text-4xl font-bold text-white mb-2 drop-shadow-lg">{store.nombre}</h1>
                <div className="flex items-center gap-4 text-white/90">
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <svg
                        key={i}
                        className={`w-5 h-5 ${i < Math.round(store.calificacion_promedio) ? 'text-yellow-400' : 'text-white/40'}`}
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                    <span className="ml-2 font-semibold">{store.calificacion_promedio.toFixed(1)}</span>
                    <span className="text-white/70">({store.total_calificaciones} reseñas)</span>
                  </div>
                </div>
              </div>

              {/* Botón de acción */}
              <div className="pb-2">
                {store.whatsapp && (
                  <a
                    href={`https://wa.me/${store.whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-green-500 hover:bg-green-600 text-white font-semibold px-6 py-3 rounded-full inline-flex items-center gap-2 transition-all duration-300 shadow-lg hover:shadow-xl"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.890-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                    </svg>
                    Contactar
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs de navegación */}
      <div className="border-b border-[#E0E0E0] bg-white sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-8">
            <button
              onClick={() => setActiveTab('productos')}
              className={`py-4 px-2 font-semibold border-b-2 transition-colors duration-200 ${
                activeTab === 'productos'
                  ? 'border-[#E53935] text-[#E53935]'
                  : 'border-transparent text-[#757575] hover:text-[#212121]'
              }`}
            >
              Productos
            </button>
            <button
              onClick={() => setActiveTab('info')}
              className={`py-4 px-2 font-semibold border-b-2 transition-colors duration-200 ${
                activeTab === 'info'
                  ? 'border-[#E53935] text-[#E53935]'
                  : 'border-transparent text-[#757575] hover:text-[#212121]'
              }`}
            >
              Información
            </button>
            <button
              onClick={() => setActiveTab('resenas')}
              className={`py-4 px-2 font-semibold border-b-2 transition-colors duration-200 ${
                activeTab === 'resenas'
                  ? 'border-[#E53935] text-[#E53935]'
                  : 'border-transparent text-[#757575] hover:text-[#212121]'
              }`}
            >
              Reseñas ({store.total_calificaciones})
            </button>
          </div>
        </div>
      </div>

      {/* Contenido de los tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'productos' && (
          <div>
            <h2 className="text-2xl font-bold text-[#212121] mb-6">Productos de la tienda</h2>
            <div className="text-center py-12">
              <svg className="w-20 h-20 text-[#E0E0E0] mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
              <p className="text-[#757575] text-lg">Esta tienda aún no tiene productos publicados</p>
            </div>
          </div>
        )}

        {activeTab === 'info' && (
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h2 className="text-2xl font-bold text-[#212121] mb-4">Sobre la tienda</h2>
              <p className="text-[#757575] mb-6 leading-relaxed">
                {store.descripcion || 'Esta tienda no tiene descripción disponible.'}
              </p>

              {store.horarios_atencion && (
                <div className="mb-4">
                  <h3 className="font-semibold text-[#212121] mb-2 flex items-center gap-2">
                    <svg className="w-5 h-5 text-[#E53935]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Horarios de atención
                  </h3>
                  <p className="text-[#757575] ml-7">{store.horarios_atencion}</p>
                </div>
              )}

              {store.ubicacion && (
                <div className="mb-4">
                  <h3 className="font-semibold text-[#212121] mb-2 flex items-center gap-2">
                    <svg className="w-5 h-5 text-[#E53935]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    Ubicación
                  </h3>
                  <p className="text-[#757575] ml-7">{store.ubicacion}</p>
                </div>
              )}
            </div>

            <div>
              <div className="bg-[#F5F5F5] rounded-xl p-6">
                <h3 className="font-semibold text-[#212121] mb-4">Estadísticas</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-[#757575]">Calificación</span>
                    <span className="font-bold text-[#212121]">{store.calificacion_promedio.toFixed(1)} ⭐</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[#757575]">Total de reseñas</span>
                    <span className="font-bold text-[#212121]">{store.total_calificaciones}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'resenas' && (
          <div>
            <h2 className="text-2xl font-bold text-[#212121] mb-6">Reseñas de clientes</h2>
            <div className="text-center py-12">
              <svg className="w-20 h-20 text-[#E0E0E0] mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
              <p className="text-[#757575] text-lg">Aún no hay reseñas para esta tienda</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StorePage;
