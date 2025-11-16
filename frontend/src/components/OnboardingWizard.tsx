import { useState, useEffect, useRef } from 'react';
import { useOnboarding } from '../hooks/useOnboarding';
import CreateStoreForm, { StorePreview } from './CreateStoreForm';
import ProductForm, { ProductPreview } from './ProductForm';
import ProgressBar from './ProgressBar';
import { Spinner } from './ui/Spinner';
import { toast } from './ui/Toast';
import { SuccessModal } from './ui/SuccessModal';
import { onboardingCache } from '../utils/onboardingCache';
import { onboardingService } from '../data/onboardingService';
import '../styles/SplitLayout.css';
import '../styles/PreviewWindow.css';
import '../styles/ModernFormInputs.css';

type WizardStep = 1 | 2 | 3 | 4;

interface OnboardingWizardProps {
  onComplete?: () => void;
}

export default function OnboardingWizard({ onComplete }: OnboardingWizardProps) {
  const { estado, cargando, recargar, tiendaCreada, productosCreados, estaCompleto } = useOnboarding();
  const [pasoActual, setPasoActual] = useState<WizardStep>(1);
  const [completandoOnboarding, setCompletandoOnboarding] = useState(false);
  const [segundosRestantes, setSegundosRestantes] = useState(4);
  const [mostrarModalExito, setMostrarModalExito] = useState(false);
  const [nombreTienda, setNombreTienda] = useState('');
  const [nombreProducto, setNombreProducto] = useState('');
  
  // Estados para capturar datos de los formularios para el preview
  const [storeFormData, setStoreFormData] = useState<any>({});
  const [productFormData, setProductFormData] = useState<any>({});
  const [storeFotoPerfil, setStoreFotoPerfil] = useState<File | null>(null);
  const [storeFotoPortada, setStoreFotoPortada] = useState<File | null>(null);
  const [storeCountryCode, setStoreCountryCode] = useState('57');
  const [productImages, setProductImages] = useState<File[]>([]);
  const [productPrecioDisplay, setProductPrecioDisplay] = useState('');
  const [productPrecioOriginalDisplay, setProductPrecioOriginalDisplay] = useState('');
  const [productTieneDescuento, setProductTieneDescuento] = useState(false);
  const [editorHeight, setEditorHeight] = useState(500);

  // Handlers para actualizaciones en tiempo real
  const handleStoreFormChange = (data: { formData: any; fotoPerfil: File | null; fotoPortada: File | null; countryCode: string }) => {
    setStoreFormData(data.formData);
    setStoreFotoPerfil(data.fotoPerfil);
    setStoreFotoPortada(data.fotoPortada);
    setStoreCountryCode(data.countryCode);
  };

  const handleProductFormChange = (data: { formData: any; imagenes: File[]; precioDisplay: string; precioOriginalDisplay: string; tieneDescuento: boolean }) => {
    console.log('🔄 [OnboardingWizard] handleProductFormChange:', {
      cantidadImagenes: data.imagenes.length,
      nombresImagenes: data.imagenes.map(img => img.name),
      formDataNombre: data.formData.nombre
    });
    setProductFormData(data.formData);
    setProductImages(data.imagenes);
    setProductPrecioDisplay(data.precioDisplay);
    setProductPrecioOriginalDisplay(data.precioOriginalDisplay);
    setProductTieneDescuento(data.tieneDescuento);
  };

  // Log para detectar cambios en productImages
  useEffect(() => {
    console.log('📦 [OnboardingWizard] productImages cambió:', {
      cantidad: productImages.length,
      nombres: productImages.map(img => img.name)
    });
  }, [productImages]);

  useEffect(() => {
    if (!cargando && estado) {
      if (estaCompleto) {
        setPasoActual(4);
      } else if (productosCreados) {
        setPasoActual(4);
      } else if (tiendaCreada) {
        setPasoActual(3);
      } else {
        // Verificar si hay datos en cache para restaurar el paso
        const cachedData = onboardingCache.getData();
        if (cachedData && onboardingCache.isValid()) {
          const pasoCache = cachedData.pasoActual || 1;
          setPasoActual(pasoCache as WizardStep);
        } else {
          setPasoActual(1);
        }
      }
    }
  }, [estado, cargando, tiendaCreada, productosCreados, estaCompleto]);

  // Auto-completar y redirigir cuando llega al paso 4
  useEffect(() => {
    if (pasoActual === 4 && !estaCompleto && !completandoOnboarding) {
      handleCompletarOnboarding();
    }
  }, [pasoActual, estaCompleto]);

  // Temporizador de 4 segundos para redirigir después de completar
  useEffect(() => {
    if (pasoActual === 4 && estaCompleto) {
      const intervalo = setInterval(() => {
        setSegundosRestantes((prev) => {
          if (prev <= 1) {
            clearInterval(intervalo);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(intervalo);
    }
  }, [pasoActual, estaCompleto]);

  // Manejar navegación cuando los segundos lleguen a 0
  useEffect(() => {
    if (pasoActual === 4 && estaCompleto && segundosRestantes === 0 && onComplete) {
      onComplete();
    }
  }, [segundosRestantes, pasoActual, estaCompleto, onComplete]);

  // ELIMINADO: El interval causaba re-renders cada 500ms
  // Ahora los formularios notifican cambios directamente con onFormChange

  const handleTiendaCreada = async () => {
    // Ya no recargamos estado porque no se guardó en DB todavía
    setPasoActual(3);
    
    // Actualizar paso en cache y guardar nombre de tienda
    const cachedData = onboardingCache.getData();
    if (cachedData) {
      localStorage.setItem('onboarding_cache', JSON.stringify({
        ...cachedData,
        pasoActual: 3
      }));
      // Guardar nombre de tienda para el modal
      if (cachedData.tienda?.data?.nombre) {
        setNombreTienda(cachedData.tienda.data.nombre);
      }
    }
  };

  const handleProductoCreado = async () => {
    // Ya no recargamos estado porque no se guardó en DB todavía
    setPasoActual(4);
    
    // Actualizar paso en cache y guardar nombre de producto
    const cachedData = onboardingCache.getData();
    if (cachedData) {
      localStorage.setItem('onboarding_cache', JSON.stringify({
        ...cachedData,
        pasoActual: 4
      }));
      // Guardar nombre de producto para el modal
      if (cachedData.producto?.data?.nombre) {
        setNombreProducto(cachedData.producto.data.nombre);
      }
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
      
      // Mostrar modal de éxito en lugar de toast
      setMostrarModalExito(true);
    } catch (error) {
      console.error('❌ [OnboardingWizard] ========================================');
      console.error('❌ [OnboardingWizard] ERROR AL COMPLETAR ONBOARDING');
      console.error('❌ [OnboardingWizard] ========================================');
      console.error('❌ [OnboardingWizard] Error:', error);
      console.error('❌ [OnboardingWizard] Tipo:', typeof error);
      console.error('❌ [OnboardingWizard] Mensaje:', error instanceof Error ? error.message : String(error));
      console.error('❌ [OnboardingWizard] Stack:', error instanceof Error ? error.stack : 'N/A');
      
      // Verificar si es un error de sesión expirada
      if (error instanceof Error && (error as any).isSessionExpired) {
        toast.error(error.message, { duration: 5000 });
        
        // Redirigir al login después de 2 segundos
        setTimeout(() => {
          window.location.href = '/auth';
        }, 2000);
      } else {
        toast.error(`Error al completar onboarding: ${error instanceof Error ? error.message : String(error)}`);
      }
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
    <div className="h-screen overflow-hidden" style={{ backgroundColor: 'var(--amarillo-fondo)' }}>
      <div className={pasoActual === 2 || pasoActual === 3 ? 'w-full h-full' : 'max-w-5xl mx-auto py-8 px-4'}>
        {(pasoActual === 1 || pasoActual === 4) && (
          <>
            <div className="bg-white rounded-lg p-8 border-2" style={{ boxShadow: 'var(--shadow-tarjeta)', borderColor: 'var(--amarillo-secundario)' }}>
              <div className="mb-6">
                <h1 className="text-3xl font-bold text-negro-texto mb-2">Bienvenido a Paseo del Comercio</h1>
                <p className="text-negro-texto opacity-70">Completa estos pasos para configurar tu tienda</p>
              </div>
              
              {/* Usar el componente ProgressBar */}
              <div className="mb-8">
                <ProgressBar 
                  currentStep={pasoActual}
                  totalSteps={4}
                  completedSteps={[1, ...(tiendaCreada ? [2] : []), ...(productosCreados ? [3] : [])]}
                  onStepClick={(step) => irAPaso(step as WizardStep)}
                />
              </div>
            </div>
          <div className="mt-8">
            {pasoActual === 1 && (
              <div className="space-y-6">
                <div className="text-center">
                  <div className="text-6xl mb-4 animate-bounce">🏪</div>
                  <h2 className="text-2xl font-bold text-negro-texto mb-4">¡Comencemos tu negocio digital!</h2>
                  <p className="text-negro-texto opacity-70 mb-6">En solo 3 pasos tendrás tu tienda lista para vender</p>
                </div>
                <div className="grid md:grid-cols-3 gap-6">
                  <div 
                    className="welcome-card p-6 border-2 rounded-xl cursor-pointer transform transition-all duration-300 hover:scale-105" 
                    style={{ borderColor: 'var(--amarillo-secundario)', backgroundColor: 'var(--amarillo-suave)' }}
                    onClick={() => setPasoActual(2)}
                  >
                    <div className="text-5xl mb-3 transform transition-transform duration-300">🏪</div>
                    <div className="text-3xl mb-2 font-bold" style={{ color: 'var(--amarillo-secundario)' }}>1</div>
                    <h3 className="font-bold text-lg mb-2" style={{ color: 'var(--negro-texto)' }}>Crea tu tienda</h3>
                    <p className="text-sm opacity-70" style={{ color: 'var(--negro-texto)' }}>Configura la información básica de tu negocio</p>
                  </div>
                  <div 
                    className="welcome-card p-6 border-2 rounded-xl cursor-pointer transform transition-all duration-300 hover:scale-105" 
                    style={{ borderColor: 'var(--amarillo-secundario)', backgroundColor: 'var(--amarillo-suave)' }}
                  >
                    <div className="text-5xl mb-3 transform transition-transform duration-300">📦</div>
                    <div className="text-3xl mb-2 font-bold" style={{ color: 'var(--amarillo-secundario)' }}>2</div>
                    <h3 className="font-bold text-lg mb-2" style={{ color: 'var(--negro-texto)' }}>Agrega un producto</h3>
                    <p className="text-sm opacity-70" style={{ color: 'var(--negro-texto)' }}>Publica tu primer producto con fotos</p>
                  </div>
                  <div 
                    className="welcome-card p-6 border-2 rounded-xl cursor-pointer transform transition-all duration-300 hover:scale-105" 
                    style={{ borderColor: 'var(--amarillo-secundario)', backgroundColor: 'var(--amarillo-suave)' }}
                  >
                    <div className="text-5xl mb-3 transform transition-transform duration-300">🎉</div>
                    <div className="text-3xl mb-2 font-bold" style={{ color: 'var(--amarillo-secundario)' }}>3</div>
                    <h3 className="font-bold text-lg mb-2" style={{ color: 'var(--negro-texto)' }}>¡Listo para vender!</h3>
                    <p className="text-sm opacity-70" style={{ color: 'var(--negro-texto)' }}>Tu tienda estará visible para todos</p>
                  </div>
                </div>
                <div className="flex justify-center mt-8">
                  <button 
                    onClick={() => setPasoActual(2)} 
                    className="px-10 py-4 bg-negro-boton text-amarillo-primario rounded-xl hover:bg-opacity-90 font-bold text-lg transition-all hover:shadow-tarjeta-hover transform hover:scale-105"
                  >
                    Comenzar
                  </button>
                </div>
              </div>
            )}
            {pasoActual === 4 && (
              <div className="space-y-6 text-center">
                <div className="text-6xl mb-4">🎉</div>
                <h2 className="text-2xl font-bold text-negro-texto mb-4">¡Felicitaciones!</h2>
                <p className="text-negro-texto opacity-70 mb-6">Tu tienda está lista. Ahora puedes comenzar a vender tus productos.</p>
                <div className="border-2 rounded-lg p-6 mb-6" style={{ backgroundColor: 'var(--amarillo-suave)', borderColor: 'var(--amarillo-secundario)' }}>
                  <h3 className="font-semibold text-negro-texto mb-2">¿Qué sigue?</h3>
                  <ul className="text-left space-y-2 text-sm text-negro-texto">
                    <li>✅ Agrega más productos a tu catálogo</li>
                    <li>✅ Personaliza la información de tu tienda</li>
                    <li>✅ Comparte tu tienda en redes sociales</li>
                    <li>✅ Gestiona tus pedidos desde el panel</li>
                  </ul>
                </div>
                {completandoOnboarding ? (
                  <div className="flex items-center justify-center gap-2 text-amarillo-secundario">
                    <Spinner size="small" />
                    <span className="text-negro-texto font-medium">Completando onboarding...</span>
                  </div>
                ) : estaCompleto ? (
                  <div className="text-center">
                    <div className="inline-block bg-amarillo-secundario text-negro-boton px-6 py-3 rounded-lg font-semibold mb-4 shadow-tarjeta">
                      ✅ Onboarding completado
                    </div>
                    <p className="text-negro-texto">
                      Redirigiendo al inicio en <span className="font-bold text-amarillo-secundario">{segundosRestantes}</span> segundos...
                    </p>
                  </div>
                ) : null}
              </div>
            )}
          </div>
          </>
        )}
        
        {/* Pasos 2 y 3: Formularios con preview (sin contenedor blanco) */}
        {pasoActual === 2 && (
          <div className="split-layout-container">
            {/* Panel izquierdo: Formulario */}
            <div className="split-layout-form">
              <div className="split-layout-form-header">
                <h2 className="split-layout-form-title">✨ Paso 1: Crea tu tienda</h2>
                <p className="split-layout-form-subtitle">
                  Completa la información y ve cómo se verá tu tienda en tiempo real
                </p>
              </div>
              <CreateStoreForm 
                onSuccess={handleTiendaCreada} 
                onFormChange={handleStoreFormChange}
              />
            </div>

            {/* Panel derecho: Preview */}
            <div className="split-layout-preview">
              <ProgressBar 
                currentStep={pasoActual}
                totalSteps={4}
                completedSteps={[1, ...(tiendaCreada ? [2] : []), ...(productosCreados ? [3] : [])]}
                onStepClick={(step) => irAPaso(step as WizardStep)}
              />
              <div style={{ overflowY: 'auto', overflowX: 'hidden', flex: 1 }}>
                <StorePreview
                  nombre={storeFormData.nombre}
                  descripcion={storeFormData.descripcion}
                  categoria={storeFormData.categoria}
                  horarios={storeFormData.horarios}
                  telefono={storeFormData.telefono}
                  whatsapp={storeCountryCode + (storeFormData.whatsapp || '')}
                  instagram={storeFormData.instagram}
                  facebook={storeFormData.facebook}
                  direccion_fisica={storeFormData.direccion_fisica}
                  fotoPerfil={storeFotoPerfil}
                  fotoPortada={storeFotoPortada}
                  latitud={storeFormData.latitud}
                  longitud={storeFormData.longitud}
                  diasActivos={storeFormData.dias_activos}
                />
              </div>
            </div>
          </div>
        )}
        
        {pasoActual === 3 && (
          <div className="split-layout-container">
            {/* Panel izquierdo: Formulario */}
            <div className="split-layout-form">
              <div className="split-layout-form-header">
                <h2 className="split-layout-form-title">📦 Paso 2: Agrega tu primer producto</h2>
                <p className="split-layout-form-subtitle">
                  Completa los detalles y observa cómo lucirá tu producto
                </p>
              </div>
              <ProductForm 
                onSuccess={handleProductoCreado} 
                onFormChange={handleProductFormChange}
                onEditorHeightChange={setEditorHeight}
              />
            </div>

            {/* Panel derecho: Preview */}
            <div className="split-layout-preview">
              <ProgressBar 
                currentStep={pasoActual}
                totalSteps={4}
                completedSteps={[1, ...(tiendaCreada ? [2] : []), ...(productosCreados ? [3] : [])]}
                onStepClick={(step) => irAPaso(step as WizardStep)}
              />
              <div 
                style={{ overflowY: 'auto', overflowX: 'hidden', flex: 1 }}
                onScroll={(e) => {
                  const target = e.currentTarget;
                  console.log('📜 [OnboardingWizard] Scroll detectado:', {
                    scrollTop: target.scrollTop,
                    scrollHeight: target.scrollHeight,
                    clientHeight: target.clientHeight,
                    canScroll: target.scrollHeight > target.clientHeight
                  });
                }}
              >
                <ProductPreview
                  nombre={productFormData.nombre}
                  descripcion={productFormData.descripcion}
                  precio={productPrecioDisplay}
                  categoria={productFormData.categoria_producto}
                  envioGratis={productFormData.envio_gratis}
                  stockDisponible={productFormData.stock_disponible}
                  cantidadDisponible={productFormData.cantidad_disponible}
                  imagenes={productImages}
                  tieneDescuento={productTieneDescuento}
                  precioOriginal={productPrecioOriginalDisplay}
                  talla={productFormData.talla}
                  color={productFormData.color}
                  material={productFormData.material}
                  marca={productFormData.marca}
                  modelo={productFormData.modelo}
                  peso={productFormData.peso}
                  dimensiones={productFormData.dimensiones}
                  garantia={productFormData.garantia}
                  editorHeight={editorHeight}
                />
              </div>
            </div>
          </div>
        )}
      </div>
      
      {/* Modal de éxito (fuera del contenedor del wizard) */}
      <SuccessModal
        isOpen={mostrarModalExito}
        title="¡Felicitaciones!"
        message="Tu tienda y primer producto han sido creados exitosamente."
        storeName={nombreTienda}
        productName={nombreProducto}
        onClose={() => {
          setMostrarModalExito(false);
          if (onComplete) {
            onComplete();
          }
        }}
      />
    </div>
  );
}
