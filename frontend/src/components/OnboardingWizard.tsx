import { useState, useEffect } from 'react';
import { useOnboarding } from '../hooks/useOnboarding';
import CreateStoreForm from './CreateStoreForm';
import ProductForm from './ProductForm';
import { Spinner } from './ui/Spinner';
import { toast } from './ui/Toast';
import { onboardingCache } from '../utils/onboardingCache';
import { onboardingService } from '../data/onboardingService';

type WizardStep = 1 | 2 | 3 | 4;

interface OnboardingWizardProps {
  onComplete?: () => void;
}

export default function OnboardingWizard({ onComplete }: OnboardingWizardProps) {
  const { estado, cargando, recargar, tiendaCreada, productosCreados, estaCompleto } = useOnboarding();
  const [pasoActual, setPasoActual] = useState<WizardStep>(1);
  const [completandoOnboarding, setCompletandoOnboarding] = useState(false);
  const [segundosRestantes, setSegundosRestantes] = useState(4);

  console.log('🧙 [OnboardingWizard] Montado. Estado:', { cargando, tiendaCreada, productosCreados, estaCompleto, pasoActual });

  useEffect(() => {
    console.log('🔄 [OnboardingWizard useEffect] Detectando paso inicial...', { cargando, estado, estaCompleto, productosCreados, tiendaCreada });
    if (!cargando && estado) {
      if (estaCompleto) {
        console.log('✅ [OnboardingWizard] Onboarding completo, paso 4');
        setPasoActual(4);
      } else if (productosCreados) {
        console.log('📦 [OnboardingWizard] Productos creados, paso 4');
        setPasoActual(4);
      } else if (tiendaCreada) {
        console.log('🏪 [OnboardingWizard] Tienda creada, paso 3');
        setPasoActual(3);
      } else {
        // Verificar si hay datos en cache para restaurar el paso
        const cachedData = onboardingCache.getData();
        if (cachedData && onboardingCache.isValid()) {
          const pasoCache = cachedData.pasoActual || 1;
          console.log(`📦 [OnboardingWizard] Datos en cache detectados, restaurando paso ${pasoCache}`);
          setPasoActual(pasoCache as WizardStep);
        } else {
          console.log('🆕 [OnboardingWizard] Iniciando desde paso 1 (bienvenida)');
          setPasoActual(1);
        }
      }
    }
  }, [estado, cargando, tiendaCreada, productosCreados, estaCompleto]);

  // Auto-completar y redirigir cuando llega al paso 4
  useEffect(() => {
    if (pasoActual === 4 && !estaCompleto && !completandoOnboarding) {
      console.log('🎉 [OnboardingWizard] Paso 4 alcanzado, enviando datos al backend...');
      handleCompletarOnboarding();
    }
  }, [pasoActual, estaCompleto]);

  // Temporizador de 4 segundos para redirigir después de completar
  useEffect(() => {
    if (pasoActual === 4 && estaCompleto) {
      console.log('⏱️ [OnboardingWizard] Iniciando temporizador de 4 segundos...');
      const intervalo = setInterval(() => {
        setSegundosRestantes((prev) => {
          if (prev <= 1) {
            clearInterval(intervalo);
            console.log('✅ [OnboardingWizard] Temporizador completado, redirigiendo al inicio...');
            if (onComplete) {
              onComplete();
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(intervalo);
    }
  }, [pasoActual, estaCompleto, onComplete]);

  const handleTiendaCreada = async () => {
    console.log('🏪 [OnboardingWizard] Tienda guardada en cache, avanzando al paso 3...');
    // Ya no recargamos estado porque no se guardó en DB todavía
    setPasoActual(3);
    
    // Actualizar paso en cache
    const cachedData = onboardingCache.getData();
    if (cachedData) {
      localStorage.setItem('onboarding_cache', JSON.stringify({
        ...cachedData,
        pasoActual: 3
      }));
    }
    
    toast.success('¡Tienda guardada! Ahora agrega tu primer producto');
  };

  const handleProductoCreado = async () => {
    console.log('📦 [OnboardingWizard] Producto guardado en cache, avanzando al paso 4...');
    // Ya no recargamos estado porque no se guardó en DB todavía
    setPasoActual(4);
    
    // Actualizar paso en cache
    const cachedData = onboardingCache.getData();
    if (cachedData) {
      localStorage.setItem('onboarding_cache', JSON.stringify({
        ...cachedData,
        pasoActual: 4
      }));
    }
  };

  const handleCompletarOnboarding = async () => {
    try {
      console.log('🎉 [OnboardingWizard] ========================================');
      console.log('🎉 [OnboardingWizard] INICIANDO COMPLETAR ONBOARDING');
      console.log('🎉 [OnboardingWizard] ========================================');
      setCompletandoOnboarding(true);
      
      // Obtener datos del cache
      console.log('📦 [OnboardingWizard] Paso 1: Obteniendo datos del cache...');
      const cachedData = onboardingCache.getData();
      
      if (!cachedData) {
        console.error('❌ [OnboardingWizard] ERROR: No hay datos en cache');
        throw new Error('No hay datos en cache para completar el onboarding');
      }
      
      console.log('✅ [OnboardingWizard] Cache obtenido exitosamente');
      console.log('📊 [OnboardingWizard] Estructura del cache:', {
        tieneTienda: !!cachedData.tienda,
        tieneProducto: !!cachedData.producto,
        pasoActual: cachedData.pasoActual,
        timestamp: cachedData.timestamp
      });
      
      if (!cachedData.tienda) {
        console.error('❌ [OnboardingWizard] ERROR: No hay datos de tienda en cache');
        throw new Error('No hay datos de tienda en el cache');
      }
      
      if (!cachedData.producto) {
        console.error('❌ [OnboardingWizard] ERROR: No hay datos de producto en cache');
        throw new Error('No hay datos de producto en el cache');
      }
      
      console.log('� [OnboardingWizard] Datos de tienda:', {
        nombre: cachedData.tienda.data?.nombre,
        categoria: cachedData.tienda.data?.categoria,
        whatsapp: cachedData.tienda.data?.whatsapp,
        tieneFotoPerfil: !!cachedData.tienda.fotoPerfil,
        tieneFotoPortada: !!cachedData.tienda.fotoPortada,
        tamañoFotoPerfil: cachedData.tienda.fotoPerfil?.length || 0,
        tamañoFotoPortada: cachedData.tienda.fotoPortada?.length || 0
      });
      
      console.log('📦 [OnboardingWizard] Datos de producto:', {
        nombre: cachedData.producto.data?.nombre,
        precio: cachedData.producto.data?.precio,
        categoria: cachedData.producto.data?.categoria_producto,
        cantidadImagenes: cachedData.producto.imagenes?.length || 0,
        tamañoImagenes: cachedData.producto.imagenes?.map(img => img?.length || 0)
      });
      
      // Preparar datos para enviar
      console.log('📤 [OnboardingWizard] Paso 2: Preparando payload para el backend...');
      const payload = {
        tienda: cachedData.tienda.data,
        producto: cachedData.producto.data,
        foto_perfil_base64: cachedData.tienda.fotoPerfil,
        foto_portada_base64: cachedData.tienda.fotoPortada,
        imagenes_producto_base64: cachedData.producto.imagenes || [],
      };
      
      console.log('📤 [OnboardingWizard] Payload preparado:', {
        tienda: Object.keys(payload.tienda || {}),
        producto: Object.keys(payload.producto || {}),
        tieneFotoPerfil: !!payload.foto_perfil_base64,
        tieneFotoPortada: !!payload.foto_portada_base64,
        cantidadImagenesProducto: payload.imagenes_producto_base64.length
      });
      
      // Enviar todos los datos al backend
      console.log('🌐 [OnboardingWizard] Paso 3: Enviando datos al backend...');
      console.log('🌐 [OnboardingWizard] URL: http://localhost:5000/onboarding/completar-todo');
      const resultado = await onboardingService.completarTodo(payload);
      
      console.log('✅ [OnboardingWizard] ========================================');
      console.log('✅ [OnboardingWizard] RESPUESTA EXITOSA DEL BACKEND');
      console.log('✅ [OnboardingWizard] ========================================');
      console.log('✅ [OnboardingWizard] Resultado:', resultado);
      console.log('✅ [OnboardingWizard] Tienda creada:', resultado.tienda);
      console.log('✅ [OnboardingWizard] Producto creado:', resultado.producto);
      
      // Limpiar cache después de éxito
      console.log('🗑️ [OnboardingWizard] Paso 4: Limpiando cache...');
      onboardingCache.clear();
      console.log('✅ [OnboardingWizard] Cache limpiado exitosamente');
      
      // Recargar estado
      console.log('🔄 [OnboardingWizard] Paso 5: Recargando estado de onboarding...');
      await recargar();
      console.log('✅ [OnboardingWizard] Estado recargado');
      
      console.log('🎉 [OnboardingWizard] ========================================');
      console.log('🎉 [OnboardingWizard] ONBOARDING COMPLETADO EXITOSAMENTE');
      console.log('🎉 [OnboardingWizard] ========================================');
      
      toast.success('¡Onboarding completado! Redirigiendo...');
      
      setTimeout(() => {
        if (onComplete) {
          console.log('✅ [OnboardingWizard] Ejecutando callback onComplete');
          onComplete();
        }
      }, 1500);
    } catch (error) {
      console.error('❌ [OnboardingWizard] ========================================');
      console.error('❌ [OnboardingWizard] ERROR AL COMPLETAR ONBOARDING');
      console.error('❌ [OnboardingWizard] ========================================');
      console.error('❌ [OnboardingWizard] Error:', error);
      console.error('❌ [OnboardingWizard] Tipo:', typeof error);
      console.error('❌ [OnboardingWizard] Mensaje:', error instanceof Error ? error.message : String(error));
      console.error('❌ [OnboardingWizard] Stack:', error instanceof Error ? error.stack : 'N/A');
      toast.error(`Error al completar onboarding: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      setCompletandoOnboarding(false);
    }
  };

  const irAPaso = (paso: WizardStep) => {
    if (paso === 2 || (paso === 3 && tiendaCreada) || (paso === 4 && productosCreados)) {
      setPasoActual(paso);
    }
  };

  if (cargando) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner size="large" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Bienvenido a Pasaje del Comercio</h1>
            <p className="text-gray-600">Completa estos pasos para configurar tu tienda</p>
          </div>
          <div className="mb-8">
            <div className="flex items-center justify-between">
              {[1, 2, 3, 4].map((paso) => (
                <div key={paso} className="flex items-center flex-1">
                  <button onClick={() => irAPaso(paso as WizardStep)} disabled={paso === 3 && !tiendaCreada || paso === 4 && !productosCreados} className={'w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-colors ' + (pasoActual === paso ? 'bg-blue-600 text-white' : pasoActual > paso ? 'bg-green-600 text-white' : 'bg-gray-300 text-gray-600')} >
                    {pasoActual > paso ? '' : paso}
                  </button>
                  {paso < 4 && <div className={'flex-1 h-1 mx-2 ' + (pasoActual > paso ? 'bg-green-600' : 'bg-gray-300')} />}
                </div>
              ))}
            </div>
            <div className="flex justify-between mt-2">
              <span className="text-xs text-gray-600">Bienvenida</span>
              <span className="text-xs text-gray-600">Crear Tienda</span>
              <span className="text-xs text-gray-600">Agregar Producto</span>
              <span className="text-xs text-gray-600">Completado</span>
            </div>
          </div>
          <div className="mt-8">
            {pasoActual === 1 && (
              <div className="space-y-6">
                <div className="text-center">
                  <div className="text-6xl mb-4"></div>
                  <h2 className="text-2xl font-bold mb-4">¡Comencemos tu negocio digital!</h2>
                  <p className="text-gray-600 mb-6">En solo 3 pasos tendrás tu tienda lista para vender</p>
                </div>
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="p-4 border rounded-lg">
                    <div className="text-3xl mb-2">1</div>
                    <h3 className="font-semibold mb-1">Crea tu tienda</h3>
                    <p className="text-sm text-gray-600">Configura la información básica de tu negocio</p>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <div className="text-3xl mb-2">2</div>
                    <h3 className="font-semibold mb-1">Agrega un producto</h3>
                    <p className="text-sm text-gray-600">Publica tu primer producto con fotos</p>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <div className="text-3xl mb-2">3</div>
                    <h3 className="font-semibold mb-1">¡Listo para vender!</h3>
                    <p className="text-sm text-gray-600">Tu tienda estará visible para todos</p>
                  </div>
                </div>
                <div className="flex justify-center mt-8">
                  <button onClick={() => setPasoActual(2)} className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold">Comenzar</button>
                </div>
              </div>
            )}
            {pasoActual === 2 && (
              <div>
                <h2 className="text-2xl font-bold mb-4">Paso 1: Crea tu tienda</h2>
                <p className="text-gray-600 mb-6">Completa la información de tu negocio. Podrás editarla después.</p>
                <CreateStoreForm onSuccess={handleTiendaCreada} />
              </div>
            )}
            {pasoActual === 3 && (
              <div>
                <h2 className="text-2xl font-bold mb-4">Paso 2: Agrega tu primer producto</h2>
                <p className="text-gray-600 mb-6">Publica un producto para que los clientes vean lo que ofreces.</p>
                <ProductForm onSuccess={handleProductoCreado} />
              </div>
            )}
            {pasoActual === 4 && (
              <div className="space-y-6 text-center">
                <div className="text-6xl mb-4">🎉</div>
                <h2 className="text-2xl font-bold mb-4">¡Felicitaciones!</h2>
                <p className="text-gray-600 mb-6">Tu tienda está lista. Ahora puedes comenzar a vender tus productos.</p>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
                  <h3 className="font-semibold mb-2">¿Qué sigue?</h3>
                  <ul className="text-left space-y-2 text-sm text-gray-700">
                    <li>✅ Agrega más productos a tu catálogo</li>
                    <li>✅ Personaliza la información de tu tienda</li>
                    <li>✅ Comparte tu tienda en redes sociales</li>
                    <li>✅ Gestiona tus pedidos desde el panel</li>
                  </ul>
                </div>
                {completandoOnboarding ? (
                  <div className="flex items-center justify-center gap-2 text-blue-600">
                    <Spinner size="small" />
                    <span>Completando onboarding...</span>
                  </div>
                ) : estaCompleto ? (
                  <div className="text-center">
                    <div className="inline-block bg-green-100 text-green-800 px-6 py-3 rounded-lg font-semibold mb-4">
                      ✅ Onboarding completado
                    </div>
                    <p className="text-gray-600">
                      Redirigiendo al inicio en <span className="font-bold text-blue-600">{segundosRestantes}</span> segundos...
                    </p>
                  </div>
                ) : null}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
