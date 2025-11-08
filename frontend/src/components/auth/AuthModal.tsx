import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { usarAuthModal } from '../../contexts/AuthModalContext';
import { FormularioLogin } from './LoginForm';
import { FormularioRegistro } from './RegisterForm';
import { onboardingService } from '../../data/onboardingService';

export const AuthModal: React.FC = () => {
  const { usuario } = useAuth();
  const { modalAbierto, cerrarModal, mostrarRegistro, cambiarVista } = usarAuthModal();
  const navigate = useNavigate();
  const [verificandoOnboarding, setVerificandoOnboarding] = useState(false);

  // Redirigir después de login/registro exitoso SOLO si el modal está abierto
  useEffect(() => {
    console.log('🔍 [AuthModal useEffect] usuario:', usuario ? '✅ Existe' : '❌ null', 'modalAbierto:', modalAbierto);

    if (usuario && modalAbierto && !verificandoOnboarding) {
      console.log('✅ [AuthModal] Usuario detectado con modal abierto, verificando onboarding...');
      setVerificandoOnboarding(true);

      // Verificar estado de onboarding para decidir a dónde redirigir
      onboardingService.obtenerEstado()
        .then((estado) => {
          console.log('📊 [AuthModal] Estado onboarding recibido:', estado);
          cerrarModal();

          setTimeout(() => {
            if (estado.onboarding_completado) {
              console.log('✅ [AuthModal] Onboarding completado, redirigiendo al inicio');
              navigate('/');
            } else {
              console.log('🚀 [AuthModal] Onboarding incompleto, redirigiendo a /onboarding');
              navigate('/onboarding');
            }
            setVerificandoOnboarding(false);
          }, 100);
        })
        .catch((error) => {
          console.error('❌ [AuthModal] Error verificando onboarding:', error);
          // En caso de error, redirigir a onboarding por seguridad
          cerrarModal();
          setTimeout(() => {
            navigate('/onboarding');
            setVerificandoOnboarding(false);
          }, 100);
        });
    }
  }, [usuario, modalAbierto, verificandoOnboarding, cerrarModal, navigate]);

  // Si el modal no está abierto, no renderizar nada
  if (!modalAbierto) {
    console.log('⏸️ [AuthModal] Modal cerrado, no renderizando');
    return null;
  }

  // Si el usuario ya está logueado, no renderizar el modal
  if (usuario) {
    console.log('👤 [AuthModal] Usuario ya logueado, no renderizando modal');
    return null;
  }

  console.log('🎯 [AuthModal] Renderizando modal de autenticación');

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto shadow-xl">
        {/* Encabezado negro */}
        <div className="bg-black py-6 px-8 rounded-t-lg">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <h2 className="text-3xl font-bold text-center text-yellow-400">
                {mostrarRegistro ? 'Crear Cuenta' : 'Iniciar Sesión'}
              </h2>
              <p className="mt-2 text-center text-sm text-gray-300">
                {mostrarRegistro ? 'Crea tu cuenta para comenzar' : 'Accede a tu cuenta para continuar'}
              </p>
            </div>
            <button
              onClick={cerrarModal}
              className="text-gray-300 hover:text-white text-2xl ml-4 transition-colors duration-150"
            >
              ×
            </button>
          </div>
        </div>

        {/* Contenido del formulario */}
        <div className="p-8">
          {mostrarRegistro ? <FormularioRegistro /> : <FormularioLogin />}

          <div className="text-center mt-6 border-t pt-6">
            <button
              onClick={() => cambiarVista(!mostrarRegistro)}
              className="text-yellow-600 hover:text-yellow-500 font-medium transition-colors duration-150"
            >
              {mostrarRegistro
                ? '¿Ya tienes cuenta? Inicia sesión'
                : '¿No tienes cuenta? Regístrate'
              }
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
