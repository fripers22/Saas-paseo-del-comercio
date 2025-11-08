import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { productService } from '../data/productService';
import { Spinner } from '../components/ui/Spinner';
import type { Producto } from '../types';

export default function ProductPublicView() {
  const { id } = useParams<{ id: string }>();
  const [producto, setProducto] = useState<Producto | null>(null);
  const [imagenActual, setImagenActual] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      cargarProducto();
    }
  }, [id]);

  const cargarProducto = async () => {
    try {
      setCargando(true);
      setError(null);
      const productoData = await productService.obtenerPorId(Number(id));
      setProducto(productoData);
    } catch (err) {
      setError('Producto no encontrado');
    } finally {
      setCargando(false);
    }
  };

  if (cargando) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner size="large" />
      </div>
    );
  }

  if (error || !producto) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-4">Producto no encontrado</h1>
          <p className="text-gray-600 mb-6">{error}</p>
          <Link to="/" className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold inline-block">
            Volver al inicio
          </Link>
        </div>
      </div>
    );
  }

  const imagenes = producto.imagenes.sort((a, b) => a.orden - b.orden);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <Link to="/" className="text-blue-600 hover:text-blue-700 mb-6 inline-flex items-center">
           Volver
        </Link>
        <div className="bg-white rounded-lg shadow-lg overflow-hidden mt-4">
          <div className="grid md:grid-cols-2 gap-8 p-8">
            <div>
              <div className="aspect-square bg-gray-200 rounded-lg overflow-hidden mb-4">
                {imagenes[imagenActual] ? (
                  <img src={imagenes[imagenActual].url_imagen} alt={producto.nombre} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400 text-6xl"></div>
                )}
              </div>
              {imagenes.length > 1 && (
                <div className="grid grid-cols-5 gap-2">
                  {imagenes.map((img, index) => (
                    <button key={img.imagen_id} onClick={() => setImagenActual(index)} className={'aspect-square rounded overflow-hidden border-2 transition-colors ' + (imagenActual === index ? 'border-blue-600' : 'border-gray-200 hover:border-gray-400')}>
                      <img src={img.url_imagen} alt={'Imagen ' + (index + 1)} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div>
              <h1 className="text-3xl font-bold mb-4">{producto.nombre}</h1>
              <div className="flex items-center gap-3 mb-6">
                <span className="text-4xl font-bold text-blue-600"></span>
                {producto.stock_disponible ? (
                  <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">En stock</span>
                ) : (
                  <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm font-medium">Agotado</span>
                )}
              </div>
              <div className="mb-6">
                <h2 className="font-semibold text-lg mb-2">Descripción</h2>
                <p className="text-gray-700 leading-relaxed">{producto.descripcion}</p>
              </div>
              <div className="border-t pt-6 space-y-3">
                <div className="flex items-center gap-2 text-gray-600">
                  <span className="font-medium">Categoría:</span>
                  <span className="px-2 py-1 bg-gray-100 rounded text-sm">{producto.categoria_producto}</span>
                </div>
                {producto.tiene_envio && (
                  <div className="flex items-center gap-2 text-green-600">
                    <span></span>
                    <span>Envío disponible</span>
                  </div>
                )}
                {producto.cantidad_disponible > 0 && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <span className="font-medium">Cantidad disponible:</span>
                    <span>{producto.cantidad_disponible} unidades</span>
                  </div>
                )}
              </div>
              <div className="mt-8">
                <a href={'https://wa.me/57' + '3001234567' + '?text=Hola, estoy interesado en: ' + producto.nombre} target="_blank" rel="noopener noreferrer" className="w-full block text-center px-6 py-4 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold text-lg">
                  Contactar por WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
