import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { FormularioLogin } from '../components/auth/LoginForm';
import { FormularioRegistro } from '../components/auth/RegisterForm';
import { AuthBanner } from '../components/auth/AuthBanner';
import { onboardingService } from '../data/onboardingService';

export const AuthPage: React.FC = () => {
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [mostrarRegistro, setMostrarRegistro] = useState(false);
  const [verificandoOnboarding, setVerificandoOnboarding] = useState(false);

  // Leer parámetro de URL para determinar si mostrar login o registro
  useEffect(() => {
    const vista = searchParams.get('vista');
    if (vista === 'registro') {
      setMostrarRegistro(true);
    } else {
      setMostrarRegistro(false);
    }
  }, [searchParams]);

  // Redirigir después de login/registro exitoso
  useEffect(() => {
    if (usuario && !verificandoOnboarding) {
      setVerificandoOnboarding(true);

      // Verificar estado de onboarding para decidir a dónde redirigir
      onboardingService.obtenerEstado()
        .then((estado) => {
          setTimeout(() => {
            if (estado.onboarding_completado) {
              navigate('/');
            } else {
              navigate('/onboarding');
            }
            setVerificandoOnboarding(false);
          }, 100);
        })
        .catch(() => {
          // En caso de error, redirigir a onboarding por seguridad
          setTimeout(() => {
            navigate('/onboarding');
            setVerificandoOnboarding(false);
          }, 100);
        });
    }
  }, [usuario, verificandoOnboarding, navigate]);

  // Si el usuario ya está logueado, mostrar loading mientras redirige
  if (usuario) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-yellow-400 mx-auto mb-4"></div>
          <p className="text-gray-600">Redirigiendo...</p>
        </div>
      </div>
    );
  }

  const cambiarVista = (registro: boolean) => {
    setMostrarRegistro(registro);
    navigate(registro ? '/auth?vista=registro' : '/auth');
  };

  return (
    <div className="min-h-screen flex overflow-hidden">
      {/* Columna izquierda - Formularios */}
      <div className="w-full lg:w-2/5 flex flex-col bg-white overflow-y-auto">
        {/* Header con botón volver pegado a la izquierda */}
        <div className="p-6 border-b border-gray-200">
          <button
            onClick={() => navigate('/')}
            className="flex items-center text-gray-600 hover:text-gray-900 hover:scale-105 transition-all duration-300 group"
          >
            <svg 
              className="w-6 h-6 mr-2 transform group-hover:-translate-x-2 transition-transform duration-300" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            <span className="font-semibold text-lg">Volver al inicio</span>
          </button>
        </div>

        {/* Contenido del formulario */}
        <div className="flex-1 flex items-center justify-center px-8 py-12">
          <div className="w-full max-w-lg">
            {/* Encabezado */}
            <div className="mb-10 text-center">
              <div className="inline-block bg-black text-yellow-400 px-8 py-4 rounded-xl mb-6 hover:scale-105 transition-transform duration-300 cursor-default shadow-lg">
                <h1 className="text-4xl font-bold">
                  {mostrarRegistro ? 'Crear Cuenta' : 'Iniciar Sesión'}
                </h1>
              </div>
              <p className="text-gray-600 text-xl hover:text-gray-800 transition-colors duration-300">
                {mostrarRegistro 
                  ? '✨ Únete a nuestra comunidad de comerciantes' 
                  : '🏪 Santander 24/7'}
              </p>
            </div>

            {/* Formulario */}
            <div className="mb-10">
              {mostrarRegistro ? <FormularioRegistro /> : <FormularioLogin />}
            </div>

            {/* Toggle entre Login y Registro */}
            <div className="text-center border-t-2 border-gray-200 pt-8">
              <button
                onClick={() => cambiarVista(!mostrarRegistro)}
                className="text-yellow-600 hover:text-yellow-500 hover:scale-105 font-semibold transition-all duration-300 text-xl relative group"
              >
                <span className="relative z-10">
                  {mostrarRegistro
                    ? '¿Ya tienes cuenta? Inicia sesión'
                    : '¿No tienes cuenta? Regístrate'
                  }
                </span>
                <span className="absolute inset-0 bg-yellow-50 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10 transform scale-110"></span>
              </button>
            </div>

            {/* Info adicional */}
            <div className="mt-10 text-center text-base text-gray-500">
              <p className="hover:text-gray-700 transition-colors duration-300">Al continuar, aceptas nuestros</p>
              <p className="mt-2">
                <a href="#" className="text-yellow-600 hover:text-yellow-500 hover:underline transition-all duration-300 font-medium">Términos de Servicio</a>
                <span className="mx-2">y</span>
                <a href="#" className="text-yellow-600 hover:text-yellow-500 hover:underline transition-all duration-300 font-medium">Política de Privacidad</a>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Columna derecha - Banner (oculto en móvil) */}
      <div className="hidden lg:block lg:w-3/5">
        <AuthBanner />
      </div>
    </div>
  );
};
