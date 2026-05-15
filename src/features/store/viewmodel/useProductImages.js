import { useState, useEffect } from "react";
import { buildImageUrl } from "../../../shared/utils/imageTransform";

const LIMITS = {
  IMAGES: { min: 0, max: 5, sizeInMB: 5 },
};

const ALLOWED_FORMATS = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB en bytes

/**
 * Hook que gestiona el upload, preview y validación de imágenes del producto.
 * - Upload de archivos
 * - Generación de previews
 * - Validación de formato y tamaño
 * - Eliminación de imágenes
 * - Tracking de modificaciones en modo edición
 */
export function useProductImages(initialProduct = null, setProductData = null) {
  const [imagePreviews, setImagePreviews] = useState([]);
  const [imagesModified, setImagesModified] = useState(false);
  const [originalImages, setOriginalImages] = useState([]);
  const [imageFieldErrors, setImageFieldErrors] = useState(null);

  // Pre-poblar imágenes en modo edición
  useEffect(() => {
    if (!initialProduct) return;

    const images = initialProduct.images || initialProduct.imagenes || [];
    const singleImage = initialProduct.image || initialProduct.imagen;
    const allImages =
      images.length > 0 ? images : singleImage ? [singleImage] : [];

    if (allImages.length > 0) {
      // Normalizar imágenes a URLs proxy
      const normalizedImages = allImages
        .map((img) => {
          let rawUrl = "";

          if (typeof img === "object" && img !== null) {
            rawUrl = img.url_imagen || img.url || img.src || "";
          } else {
            rawUrl = typeof img === "string" ? img : "";
          }

          return buildImageUrl(rawUrl, "mdlarge");
        })
        .filter((url) => url);

      console.log("🖼️ Imágenes normalizadas para preview:", normalizedImages);

      setOriginalImages(allImages);
      setImagePreviews(normalizedImages);

      // También guardar en productData.images para que el submit las detecte
      // Usamos las URLs originales (no proxy) para no perderlas al guardar
      const originalUrls = allImages
        .map((img) => {
          if (typeof img === "object" && img !== null) {
            return img.url_imagen || img.url || img.src || "";
          }
          return typeof img === "string" ? img : "";
        })
        .filter((url) => url);

      setProductData((prev) => ({
        ...prev,
        images: originalUrls,
      }));

      setImagesModified(false);
    }
  }, [initialProduct, setProductData]);

  const handleImageUpload = (
    files,
    currentImages,
    setProductData,
    setFieldErrors,
  ) => {
    const filesArray = Array.from(files);
    const invalidFiles = [];
    const validFiles = [];

    filesArray.forEach((file) => {
      const errors = [];

      // Validar formato
      if (!ALLOWED_FORMATS.includes(file.type)) {
        errors.push(`Formato no permitido: ${file.type || "desconocido"}`);
      }

      // Validar tamaño
      if (file.size > MAX_FILE_SIZE) {
        const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
        errors.push(`Tamaño excedido: ${sizeMB}MB (máximo 5MB)`);
      }

      // Validar límite de imágenes
      const existingImages = currentImages || [];
      if (existingImages.length + validFiles.length >= LIMITS.IMAGES.max) {
        errors.push(`Límite alcanzado: ${LIMITS.IMAGES.max} imágenes máximo`);
      }

      if (errors.length > 0) {
        invalidFiles.push({ name: file.name, errors });
      } else {
        validFiles.push(file);
      }
    });

    // Mostrar advertencia si hay archivos inválidos
    if (invalidFiles.length > 0) {
      const errorMessages = invalidFiles
        .map(
          (file) =>
            `📄 ${file.name}:\n${file.errors.map((err) => `  • ${err}`).join("\n")}`,
        )
        .join("\n\n");

      const warningMessage =
        `⚠️ No se pudieron agregar ${invalidFiles.length} archivo(s):\n\n${errorMessages}\n\n` +
        `✅ Formatos permitidos: JPG, PNG, WEBP\n` +
        `✅ Tamaño máximo: 5MB por imagen\n` +
        `✅ Máximo ${LIMITS.IMAGES.max} imágenes`;

      setImageFieldErrors(warningMessage);
      setFieldErrors((prev) => ({
        ...prev,
        images: warningMessage,
      }));

      if (validFiles.length === 0) {
        return;
      }
    }

    // Limpiar error de imágenes si hay archivos válidos
    if (validFiles.length > 0) {
      setImageFieldErrors(null);
      setFieldErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors.images;
        return newErrors;
      });
    }

    // Procesar archivos válidos
    validFiles.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const previewBase64 = reader.result;

        setProductData((prev) => ({
          ...prev,
          images: [...prev.images, file],
        }));

        setImagePreviews((prev) => [...prev, previewBase64]);
      };
      reader.readAsDataURL(file);
    });

    setImagesModified(true);
  };

  const removeImage = (index, setProductData) => {
    setProductData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
    setImagePreviews(imagePreviews.filter((_, i) => i !== index));
    setImagesModified(true);
  };

  const convertFilesToBase64 = async (images) => {
    return Promise.all(
      images.map(async (image) => {
        if (typeof image === "string") {
          return image;
        }

        if (image instanceof File || image instanceof Blob) {
          return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(image);
          });
        }

        if (typeof image === "object" && image?.url_imagen) {
          return image.url_imagen;
        }

        return image;
      }),
    );
  };

  return {
    imagePreviews,
    setImagePreviews,
    imagesModified,
    setImagesModified,
    originalImages,
    setOriginalImages,
    imageFieldErrors,
    handleImageUpload,
    removeImage,
    convertFilesToBase64,
  };
}
