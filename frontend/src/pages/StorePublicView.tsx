import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { storeService } from '../data/storeService';
import { productService } from '../data/productService';
import { Spinner } from '../components/ui/Spinner';
import type { Tienda, Producto } from '../types';

export default function StorePublicView() {
  const { slug } = useParams<{ slug: string }>();
  const [tienda, setTienda] = useState<Tienda | null>(null);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (slug) {
      cargarTienda();
    }
  }, [slug]);

  const cargarTienda = async () => {
    try {
      setCargando(true);
      setError(null);
      const tiendaData = await storeService.obtenerPorSlug(slug!);
      setTienda(tiendaData);
      if (tiendaData.tienda_id) {
        const listado = await productService.listarPorTienda(tiendaData.tienda_id);
        setProductos(listado.productos);
      }
    } catch (err) {
      setError('Tienda no encontrada');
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

  if (error || !tienda) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-4">Tienda no encontrada</h1>
          <p className="text-gray-600 mb-6">{error}</p>
          <Link to="/" className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold inline-block">
            Volver al inicio
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="relative bg-gradient-to-r from-blue-600 to-blue-800 text-white">
        {tienda.foto_portada_url && (
          <div className="absolute inset-0 opacity-30">
            <img src={tienda.foto_portada_url} alt="Portada" className="w-full h-full object-cover" />
          </div>
        )}
        <div className="relative max-w-7xl mx-auto px-4 py-12">
          <div className="flex items-center gap-6">
            {tienda.foto_perfil_url && (
              <img src={tienda.foto_perfil_url} alt={tienda.nombre} className="w-24 h-24 rounded-full border-4 border-white shadow-lg object-cover" />
            )}
            <div>
              <h1 className="text-4xl font-bold mb-2">{tienda.nombre}</h1>
              <p className="text-blue-100 mb-4">{tienda.descripcion}</p>
              <div className="flex gap-4 text-sm">
                {tienda.contacto && <span> {tienda.contacto}</span>}
                {!tienda.contacto && tienda.whatsapp && <span> {tienda.whatsapp}</span>}
                {tienda.direccion && <span> {tienda.direccion}</span>}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h2 className="text-2xl font-bold mb-2">Productos</h2>
          <p className="text-gray-600">{productos.length} productos disponibles</p>
        </div>
        {productos.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <div className="text-6xl mb-4"></div>
            <h3 className="text-xl font-semibold mb-2">Sin productos aún</h3>
            <p className="text-gray-600">Esta tienda aún no ha publicado productos</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {productos.map((producto) => (
              <Link key={producto.producto_id} to={'/producto/' + producto.producto_id} className="bg-white rounded-lg shadow hover:shadow-xl transition-shadow">
                <div className="aspect-square bg-gray-200 rounded-t-lg overflow-hidden">
                  {producto.imagenes[0] ? (
                    <img src={producto.imagenes[0].url_imagen} alt={producto.nombre} className="w-full h-full object-cover hover:scale-105 transition-transform" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400 text-4xl"></div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-semibold mb-1 line-clamp-1">{producto.nombre}</h3>
                  <p className="text-gray-600 text-sm mb-2 line-clamp-2">{producto.descripcion}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xl font-bold text-blue-600"></span>
                    {producto.stock_disponible ? (
                      <span className="text-xs text-green-600 font-medium">Disponible</span>
                    ) : (
                      <span className="text-xs text-red-600 font-medium">Agotado</span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
