/**
 * Hook para gestionar la subida de imágenes con preview
 */

import { useState, useCallback } from 'react';

export interface ImagePreview {
  file: File;
  url: string;
  orden: number;
  originalFile?: File; // Archivo original sin recortar
}

export const useImageUpload = (maxImages: number = 5, minImages: number = 2) => {
  const [imagenes, setImagenes] = useState<ImagePreview[]>([]);
  const [error, setError] = useState<string | null>(null);

  const agregarImagenes = useCallback((files: FileList | File[], originalFiles?: File[]) => {
    const filesArray = Array.from(files);
    
    // Validar número de imágenes
    if (imagenes.length + filesArray.length > maxImages) {
      setError(`Máximo ${maxImages} imágenes permitidas`);
      return false;
    }

    // Validar tipo de archivo
    const imagenesValidas = filesArray.filter(file => {
      if (!file.type.startsWith('image/')) {
        setError(`${file.name} no es una imagen válida`);
        return false;
      }
      return true;
    });

    // Crear previews
    const nuevasPreviews: ImagePreview[] = imagenesValidas.map((file, index) => ({
      file,
      url: URL.createObjectURL(file),
      orden: imagenes.length + index,
      originalFile: originalFiles?.[index] || file, // Guardar original si se proporciona
    }));

    setImagenes(prev => [...prev, ...nuevasPreviews]);
    setError(null);
    return true;
  }, [imagenes.length, maxImages]);

  const eliminarImagen = useCallback((orden: number) => {
    setImagenes(prev => {
      const nuevas = prev.filter(img => img.orden !== orden);
      // Liberar URL del objeto eliminado
      const eliminada = prev.find(img => img.orden === orden);
      if (eliminada) {
        URL.revokeObjectURL(eliminada.url);
      }
      // Reordenar
      return nuevas.map((img, index) => ({ ...img, orden: index }));
    });
    setError(null);
  }, []);

  const reordenar = useCallback((fromIndex: number, toIndex: number) => {
    setImagenes(prev => {
      const nuevas = [...prev];
      const [removed] = nuevas.splice(fromIndex, 1);
      nuevas.splice(toIndex, 0, removed);
      // Actualizar orden
      return nuevas.map((img, index) => ({ ...img, orden: index }));
    });
  }, []);

  const marcarComoPrincipal = useCallback((orden: number) => {
    reordenar(orden, 0);
  }, [reordenar]);

  const limpiar = useCallback(() => {
    // Liberar todas las URLs
    imagenes.forEach(img => URL.revokeObjectURL(img.url));
    setImagenes([]);
    setError(null);
  }, [imagenes]);

  const obtenerArchivos = useCallback((): File[] => {
    return imagenes.map(img => img.file);
  }, [imagenes]);

  const esValido = useCallback((): boolean => {
    if (imagenes.length < minImages) {
      setError(`Se requieren mínimo ${minImages} imágenes`);
      return false;
    }
    if (imagenes.length > maxImages) {
      setError(`Máximo ${maxImages} imágenes permitidas`);
      return false;
    }
    setError(null);
    return true;
  }, [imagenes.length, minImages, maxImages]);

  const reemplazarImagen = useCallback((orden: number, nuevoFile: File, originalFile?: File) => {
    setImagenes(prev => {
      return prev.map(img => {
        if (img.orden === orden) {
          // Liberar URL anterior
          URL.revokeObjectURL(img.url);
          return {
            ...img,
            file: nuevoFile,
            url: URL.createObjectURL(nuevoFile),
            originalFile: originalFile || img.originalFile
          };
        }
        return img;
      });
    });
  }, []);

  return {
    imagenes,
    error,
    agregarImagenes,
    eliminarImagen,
    reordenar,
    marcarComoPrincipal,
    limpiar,
    obtenerArchivos,
    esValido,
    reemplazarImagen,
    cantidad: imagenes.length,
    puedeAgregar: imagenes.length < maxImages,
    cumpleMinimo: imagenes.length >= minImages,
  };
};
