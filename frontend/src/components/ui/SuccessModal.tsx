import React from 'react';

interface SuccessModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  storeName?: string;
  productName?: string;
  onClose: () => void;
}

export const SuccessModal: React.FC<SuccessModalProps> = ({
  isOpen,
  title,
  message,
  storeName,
  productName,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full shadow-2xl animate-fadeIn">
        {/* Encabezado con icono de éxito */}
        <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-6 rounded-t-lg">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-white rounded-full p-3">
              <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
          </div>
          <h2 className="text-2xl font-bold text-white text-center">{title}</h2>
        </div>

        {/* Contenido */}
        <div className="p-6 space-y-4">
          <p className="text-gray-700 text-center text-lg">{message}</p>

          {/* Detalles de lo creado */}
          {(storeName || productName) && (
            <div className="bg-gray-50 rounded-lg p-4 space-y-2">
              {storeName && (
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                  <div className="flex-1">
                    <p className="text-sm text-gray-600">Tienda creada:</p>
                    <p className="font-semibold text-gray-900">{storeName}</p>
                  </div>
                </div>
              )}
              {productName && (
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                  <div className="flex-1">
                    <p className="text-sm text-gray-600">Primer producto:</p>
                    <p className="font-semibold text-gray-900">{productName}</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Mensaje adicional */}
          <div className="bg-blue-50 border-l-4 border-blue-500 p-4">
            <p className="text-sm text-blue-800">
              🎉 ¡Ya puedes comenzar a vender! Tu tienda y producto están listos.
            </p>
          </div>
        </div>

        {/* Botón de cerrar */}
        <div className="p-6 pt-0">
          <button
            onClick={onClose}
            className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold py-3 px-6 rounded-lg hover:from-green-600 hover:to-emerald-700 transition-all duration-200 shadow-lg hover:shadow-xl"
          >
            ¡Entendido!
          </button>
        </div>
      </div>
    </div>
  );
};
