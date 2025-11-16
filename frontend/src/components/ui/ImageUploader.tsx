/**
 * Componente ImageUploader con drag & drop
 */

import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import type { ImagePreview } from '../../hooks/useImageUpload';

interface ImageUploaderProps {
  imagenes: ImagePreview[];
  onAgregarImagenes: (files: FileList | File[]) => boolean;
  onEliminarImagen: (orden: number) => void;
  onMarcarPrincipal: (orden: number) => void;
  onReajustarImagen?: (orden: number) => void;
  maxImages?: number;
  minImages?: number;
  puedeAgregar: boolean;
}

export const ImageUploader = ({
  imagenes,
  onAgregarImagenes,
  onEliminarImagen,
  onMarcarPrincipal,
  onReajustarImagen,
  maxImages = 5,
  minImages = 2,
  puedeAgregar,
}: ImageUploaderProps) => {
  const onDrop = useCallback((acceptedFiles: File[]) => {
    onAgregarImagenes(acceptedFiles);
  }, [onAgregarImagenes]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp', '.gif'],
    },
    maxFiles: maxImages,
    disabled: !puedeAgregar,
  });

  return (
    <div className="space-y-4">
      {/* Dropzone */}
      {puedeAgregar && (
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
            isDragActive
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-300 hover:border-blue-400'
          }`}
        >
          <input {...getInputProps()} />
          <div className="flex flex-col items-center gap-2">
            <svg
              className="w-12 h-12 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            {isDragActive ? (
              <p className="text-blue-600 font-medium">Suelta las imágenes aquí</p>
            ) : (
              <>
                <p className="text-gray-600">
                  Arrastra imágenes aquí o haz clic para seleccionar
                </p>
                <p className="text-sm text-gray-400">
                  {minImages} - {maxImages} imágenes (JPG, PNG, WebP)
                </p>
              </>
            )}
          </div>
        </div>
      )}

      {/* Preview de imágenes */}
      {imagenes.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {imagenes.map((imagen) => (
            <div
              key={imagen.orden}
              className="relative group aspect-square rounded-lg overflow-hidden border-2 border-gray-200"
            >
              <img
                src={imagen.url}
                alt={`Imagen ${imagen.orden + 1}`}
                className="w-full h-full object-cover"
              />
              
              {/* Badge de principal */}
              {imagen.orden === 0 && (
                <div className="absolute top-2 left-2 bg-blue-600 text-white text-xs px-2 py-1 rounded">
                  Principal
                </div>
              )}

              {/* Overlay con acciones */}
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all opacity-0 group-hover:opacity-100">
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 flex gap-2 -mt-4">
                  {imagen.orden !== 0 && (
                    <button
                      type="button"
                      onClick={() => onMarcarPrincipal(imagen.orden)}
                      className="bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700 transition-colors"
                      title="Marcar como principal"
                    >
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onEliminarImagen(imagen.orden)}
                    className="bg-red-600 text-white p-2 rounded-full hover:bg-red-700 transition-colors"
                    title="Eliminar imagen"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Número de orden */}
              <div className="absolute bottom-2 right-2 bg-gray-900 bg-opacity-75 text-white text-xs px-2 py-1 rounded">
                {imagen.orden + 1}
              </div>

              {/* Botón de editar recorte en la parte inferior */}
              {onReajustarImagen && (
                <button
                  type="button"
                  onClick={() => onReajustarImagen(imagen.orden)}
                  className="absolute bottom-0 left-0 right-0 bg-green-600 text-white text-xs py-2 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-green-700 flex items-center justify-center gap-1"
                  title="Reajustar recorte"
                >
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  <span>Editar recorte</span>
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Info de validación */}
      <div className="text-sm text-gray-500">
        {imagenes.length} de {maxImages} imágenes
        {imagenes.length < minImages && (
          <span className="text-red-600 ml-2">
            (Mínimo {minImages} requeridas)
          </span>
        )}
      </div>
    </div>
  );
};
