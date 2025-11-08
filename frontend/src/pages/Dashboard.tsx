import { useState, useEffect } from 'react';
import { storeService } from '../data/storeService';
import { productService } from '../data/productService';
import { toast } from '../components/ui/Toast';
import { Spinner } from '../components/ui/Spinner';
import ProductForm from '../components/ProductForm';
import type { Tienda, Producto } from '../types';

export default function Dashboard() {
  const [tienda, setTienda] = useState<Tienda | null>(null);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [modalProductoAbierto, setModalProductoAbierto] = useState(false);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      setCargando(true);
      const miTienda = await storeService.obtenerMiTienda();
      setTienda(miTienda);
      if (miTienda.tienda_id) {
        const listado = await productService.listarPorTienda(miTienda.tienda_id);
        setProductos(listado.productos);
      }
    } catch (error) {
      toast.error('Error al cargar datos');
    } finally {
      setCargando(false);
    }
  };

  const handleProductoCreado = async () => {
    setModalProductoAbierto(false);
    await cargarDatos();
    toast.success('Producto agregado exitosamente');
  };

  if (cargando) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner size="large" />
      </div>
    );
  }

  if (!tienda) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-3xl font-bold mb-4">No tienes tienda</h1>
          <p className="text-gray-600">Completa el onboarding para crear tu tienda</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{tienda.nombre}</h1>
              <p className="text-gray-600 mt-1">{tienda.descripcion}</p>
            </div>
            <button onClick={() => setModalProductoAbierto(true)} className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold">
              Agregar Producto
            </button>
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h2 className="text-2xl font-bold mb-2">Mis Productos</h2>
          <p className="text-gray-600">Gestiona tu catálogo de productos</p>
        </div>
        {productos.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <div className="text-6xl mb-4"></div>
            <h3 className="text-xl font-semibold mb-2">No tienes productos</h3>
            <p className="text-gray-600 mb-6">Comienza agregando tu primer producto</p>
            <button onClick={() => setModalProductoAbierto(true)} className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold">
              Agregar Primer Producto
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {productos.map((producto) => (
              <div key={producto.producto_id} className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow">
                <div className="aspect-video bg-gray-200 rounded-t-lg overflow-hidden">
                  {producto.imagenes[0] ? (
                    <img src={producto.imagenes[0].url_imagen} alt={producto.nombre} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400 text-4xl"></div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-lg mb-1">{producto.nombre}</h3>
                  <p className="text-gray-600 text-sm mb-2 line-clamp-2">{producto.descripcion}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold text-blue-600"></span>
                    <span className={'px-2 py-1 rounded text-xs font-medium ' + (producto.stock_disponible ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800')}>
                      {producto.stock_disponible ? 'En stock' : 'Agotado'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {modalProductoAbierto && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex justify-between items-center p-4 border-b">
              <h2 className="text-2xl font-bold text-gray-800">Agregar Producto</h2>
              <button onClick={() => setModalProductoAbierto(false)} className="text-gray-500 hover:text-gray-700 text-2xl"></button>
            </div>
            <div className="p-6">
              <ProductForm onSuccess={handleProductoCreado} onCancel={() => setModalProductoAbierto(false)} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
