import { Link } from 'react-router-dom';
import type { StoreCardProps } from '../../types/marketplace';

const StoreCard = ({ store }: StoreCardProps) => {
  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  const getImageUrl = (logoUrl: string) => {
    if (!logoUrl) return 'https://images.unsplash.com/photo-1555421689-491a97ff2040?w=400&h=300&fit=crop';
    if (logoUrl.startsWith('http')) return logoUrl;
    return `${API_BASE_URL}${logoUrl}`;
  };

  // Usar imageUrl preferentemente, si no existe usar logo_url
  const imageSource = store.imageUrl || store.logo_url;

  return (
    <Link to={`/tienda/${store.slug}`} className="block">
      <div className="group bg-white rounded-xl overflow-hidden border border-[#E0E0E0] hover:shadow-[0_8px_16px_rgba(0,0,0,0.2)] transition-all duration-300 hover:-translate-y-1 w-72 flex-shrink-0">
        {/* Imagen de la tienda */}
        <div className="relative h-56 overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200">
          {imageSource ? (
            <img
              src={getImageUrl(imageSource)}
              alt={store.nombre}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
              onError={(e) => {
                console.error('Error cargando imagen:', imageSource);
                e.currentTarget.src = 'https://images.unsplash.com/photo-1555421689-491a97ff2040?w=400&h=300&fit=crop';
              }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-200 to-gray-300">
              <svg className="w-20 h-20 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          )}

          {/* Badge de descuento */}
          {store.discount > 0 && (
            <div className="absolute top-3 left-3 bg-[#E53935] text-white px-3 py-1 rounded-full text-sm font-bold shadow-[0_4px_6px_rgba(0,0,0,0.15)] z-10">
              Hasta {store.discount}%
            </div>
          )}

          {/* Badge Premium */}
          {store.isPremium && (
            <div className="absolute top-3 right-3 bg-gradient-to-r from-[#D4A017] to-[#F4D03F] text-white px-3 py-1 rounded-full text-xs font-semibold shadow-[0_4px_6px_rgba(0,0,0,0.15)] flex items-center gap-1 z-10">
              <span>⭐</span>
              <span>Premium</span>
            </div>
          )}
        </div>

        {/* Información de la tienda */}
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

          {/* Botón CTA */}
          <button className="w-full bg-[#E53935] hover:bg-[#C62828] text-white font-semibold py-2 px-4 rounded-lg shadow-[0_4px_6px_rgba(0,0,0,0.15)] hover:shadow-[0_6px_12px_rgba(0,0,0,0.25)] transition-all duration-300 hover:scale-105">
            ¡Compra ya!
          </button>
        </div>
      </div>
    </Link>
  );
};

export default StoreCard;
