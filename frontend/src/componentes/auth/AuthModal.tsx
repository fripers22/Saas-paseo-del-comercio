import React from 'react';
import { useAuth } from '../../contextos/ContextoAuth';
import { usarAuthModal } from '../../contextos/ContextoAuthModal';
import { FormularioLogin } from './FormularioLogin';
import { FormularioRegistro } from './FormularioRegistro';

export const AuthModal: React.FC = () => {
  const { usuario } = useAuth();
  const { modalAbierto, cerrarModal, mostrarRegistro, cambiarVista } = usarAuthModal();

  // Si el usuario está logueado o el modal no está abierto, no renderizar nada
  if (usuario || !modalAbierto) {
    return null;
  }

  console.log('🎯 Renderizando modal...');

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-gray-800">
              {mostrarRegistro ? 'Crear Cuenta' : 'Iniciar Sesión'}
            </h2>
            <button
              onClick={cerrarModal}
              className="text-gray-500 hover:text-gray-700 text-2xl"
            >
              ×
            </button>
          </div>

          {mostrarRegistro ? <FormularioRegistro /> : <FormularioLogin />}
          
          <div className="text-center mt-4 border-t pt-4">
            <button
              onClick={() => cambiarVista(!mostrarRegistro)}
              className="text-blue-600 hover:text-blue-800 font-medium"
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