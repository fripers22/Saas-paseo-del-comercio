import { useState, useEffect } from 'react';
import { useOnboarding } from '../hooks/useOnboarding';
import CreateStoreForm from './CreateStoreForm';
import ProductForm from './ProductForm';
import { Spinner } from './ui/Spinner';
import { toast } from './ui/Toast';
import { SuccessModal } from './ui/SuccessModal';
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
  const [mostrarModalExito, setMostrarModalExito] = useState(false);
  const [nombreTienda, setNombreTienda] = useState('');
  const [nombreProducto, setNombreProducto] = useState('');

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
      <div className="onboarding-loading">
        <Spinner size="large" />
      </div>
    );
  }

  return (
    <div className="onboarding-container">
      <div className="onboarding-card">
        <div className="onboarding-header">
          <h1 className="onboarding-title">Bienvenido a Pasaje del Comercio</h1>
          <p className="onboarding-subtitle">Completa estos pasos para configurar tu tienda</p>
        </div>
        
        <div className="progress-bar-container">
          <div className="progress-bar">
            {[1, 2, 3, 4].map((paso) => (
              <div key={paso} className="progress-step">
                <button 
                  onClick={() => irAPaso(paso as WizardStep)} 
                  disabled={paso === 3 && !tiendaCreada || paso === 4 && !productosCreados} 
                  className={`progress-circle ${pasoActual === paso ? 'active' : pasoActual > paso ? 'completed' : ''}`}
                >
                  {pasoActual > paso ? '✓' : paso}
                </button>
                {paso < 4 && <div className={`progress-line ${pasoActual > paso ? 'completed' : ''}`} />}
              </div>
            ))}
          </div>
          <div className="progress-labels">
            <span className="progress-label">Bienvenida</span>
            <span className="progress-label">Crear Tienda</span>
            <span className="progress-label">Agregar Producto</span>
            <span className="progress-label">Completado</span>
          </div>
        </div>
        
        <div className="onboarding-content">
            {pasoActual === 1 && (
              <div className="welcome-step">
                <div className="welcome-hero">
                  <div className="welcome-icon">🎉</div>
                  <h2 className="welcome-title">¡Comencemos tu negocio digital!</h2>
                  <p className="welcome-description">En solo 3 pasos tendrás tu tienda lista para vender</p>
                </div>
                <div className="welcome-steps-grid">
                  <div className="welcome-card">
                    <div className="welcome-card-number">1️⃣</div>
                    <h3 className="welcome-card-title">Crea tu tienda</h3>
                    <p className="welcome-card-text">Configura la información básica de tu negocio</p>
                  </div>
                  <div className="welcome-card">
                    <div className="welcome-card-number">2️⃣</div>
                    <h3 className="welcome-card-title">Agrega un producto</h3>
                    <p className="welcome-card-text">Publica tu primer producto con fotos</p>
                  </div>
                  <div className="welcome-card">
                    <div className="welcome-card-number">3️⃣</div>
                    <h3 className="welcome-card-title">¡Listo para vender!</h3>
                    <p className="welcome-card-text">Tu tienda estará visible para todos</p>
                  </div>
                </div>
                <div className="welcome-actions">
                  <button onClick={() => setPasoActual(2)} className="btn btn-primary btn-lg">
                    Comenzar
                  </button>
                </div>
              </div>
            )}
            {pasoActual === 2 && (
              <div className="form-step">
                <h2 className="step-title">Paso 1: Crea tu tienda</h2>
                <p className="step-description">Completa la información de tu negocio. Podrás editarla después.</p>
                <CreateStoreForm onSuccess={handleTiendaCreada} />
              </div>
            )}
            {pasoActual === 3 && (
              <div className="form-step">
                <h2 className="step-title">Paso 2: Agrega tu primer producto</h2>
                <p className="step-description">Publica un producto para que los clientes vean lo que ofreces.</p>
                <ProductForm onSuccess={handleProductoCreado} />
              </div>
            )}
            {pasoActual === 4 && (
              <div className="completion-step">
                <div className="completion-icon">🎉</div>
                <h2 className="completion-title">¡Felicitaciones!</h2>
                <p className="completion-message">Tu tienda está lista. Ahora puedes comenzar a vender tus productos.</p>
                <div className="completion-next-steps">
                  <h3 className="next-steps-title">¿Qué sigue?</h3>
                  <ul className="next-steps-list">
                    <li className="next-step-item">✅ Agrega más productos a tu catálogo</li>
                    <li className="next-step-item">✅ Personaliza la información de tu tienda</li>
                    <li className="next-step-item">✅ Comparte tu tienda en redes sociales</li>
                    <li className="next-step-item">✅ Gestiona tus pedidos desde el panel</li>
                  </ul>
                </div>
                {completandoOnboarding ? (
                  <div className="loading-state">
                    <Spinner size="small" />
                    <span>Completando onboarding...</span>
                  </div>
                ) : estaCompleto ? (
                  <div className="completion-redirect">
                    <div className="success-badge">
                      ✅ Onboarding completado
                    </div>
                    <p className="redirect-message">
                      Redirigiendo al inicio en <span className="countdown">{segundosRestantes}</span> segundos...
                    </p>
                  </div>
                ) : null}
              </div>
            )}
          </div>
      
      {/* Modal de éxito */}
      {/* Modal de éxito */}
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
    </div>
  );
}