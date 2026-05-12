import { useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { getCategoryIdByName } from "../utils/categoryHelper";
import { touchImageUrlsFromData } from "../../../shared/utils/imageProxy";
import { createProductUseCase } from "../application/use-cases/create-product.use-case";
import { updateProductUseCase } from "../application/use-cases/update-product.use-case";
import {
  exampleProductData,
  exampleSimpleTags,
  exampleCustomDetails,
} from "./create-product.contract";

const LIMITS = {
  PRODUCT_NAME: { min: 3, max: 100 },
  DESCRIPTION: { min: 10, max: 1000 },
  PRICE: { min: 100, max: 99999999999, maxDigits: 11 },
  QUANTITY: { min: 0, max: 99999, maxDigits: 5 },
  IMAGES: { min: 1, max: 5 },
};

const UPLOAD_TIMEOUT_MS = 90000;
const CREATE_TIMEOUT_MS = 45000;

const safeAbort = (controller, reason = "manual-cancel") => {
  if (!controller || controller.signal?.aborted) return;
  try {
    controller.abort(reason);
  } catch {
    // Fallback defensivo para runtimes que no soporten reason
    controller.abort();
  }
};

/**
 * Hook que gestiona la validación y envío del formulario de productos.
 * - Validación de campos requeridos
 * - Validación de límites (longitud, rangos numéricos)
 * - Submit del formulario (crear/editar producto)
 * - Manejo de errores y estados de resultado
 */
export function useProductSubmit({
  initialProduct,
  productData,
  simpleTags,
  customDetails,
  storeId,
  imagesModified,
  originalImages,
  convertFilesToBase64,
  setLoading,
  setErrorMessages,
  setErrorSuggestion,
  setShowErrorModal,
  setShowSuccessModal,
  setShowSecurityModal,
  setFieldErrors,
}) {
  const router = useRouter();
  const activeAbortControllerRef = useRef(null);
  const abortReasonRef = useRef(null);
  const isEditMode = Boolean(initialProduct && initialProduct.id);

  // Validar formulario
  const validateForm = () => {
    const errors = [];
    const newFieldErrors = {};

    // Validar nombre
    if (!productData.nombre_producto.trim()) {
      errors.push("El nombre del producto es requerido");
      newFieldErrors.nombre_producto = "El nombre del producto es requerido";
    } else if (
      productData.nombre_producto.trim().length < LIMITS.PRODUCT_NAME.min
    ) {
      errors.push(
        `El nombre debe tener al menos ${LIMITS.PRODUCT_NAME.min} caracteres`,
      );
      newFieldErrors.nombre_producto = `Debe tener al menos ${LIMITS.PRODUCT_NAME.min} caracteres`;
    } else if (
      productData.nombre_producto.trim().length > LIMITS.PRODUCT_NAME.max
    ) {
      errors.push(
        `El nombre no puede superar ${LIMITS.PRODUCT_NAME.max} caracteres`,
      );
      newFieldErrors.nombre_producto = `No puede superar ${LIMITS.PRODUCT_NAME.max} caracteres`;
    }

    // Validar descripción
    if (!productData.descripcion.trim()) {
      errors.push("La descripción es requerida");
      newFieldErrors.descripcion = "La descripción es requerida";
    } else if (productData.descripcion.trim().length < LIMITS.DESCRIPTION.min) {
      errors.push(
        `La descripción debe tener al menos ${LIMITS.DESCRIPTION.min} caracteres`,
      );
      newFieldErrors.descripcion = `Debe tener al menos ${LIMITS.DESCRIPTION.min} caracteres`;
    } else if (productData.descripcion.trim().length > LIMITS.DESCRIPTION.max) {
      errors.push(
        `La descripción no puede superar ${LIMITS.DESCRIPTION.max} caracteres`,
      );
      newFieldErrors.descripcion = `No puede superar ${LIMITS.DESCRIPTION.max} caracteres`;
    }

    // Validar precio
    if (!productData.precio_base) {
      errors.push("El precio es requerido");
      newFieldErrors.precio_base = "El precio es requerido";
    } else {
      const precio = parseFloat(productData.precio_base);
      if (precio < LIMITS.PRICE.min) {
        errors.push(
          `El precio debe ser al menos $${LIMITS.PRICE.min.toLocaleString()}`,
        );
        newFieldErrors.precio_base = `Debe ser al menos $${LIMITS.PRICE.min.toLocaleString()}`;
      } else if (precio > LIMITS.PRICE.max) {
        errors.push(
          `El precio no puede superar $${LIMITS.PRICE.max.toLocaleString()}`,
        );
        newFieldErrors.precio_base = `No puede superar $${LIMITS.PRICE.max.toLocaleString()}`;
      }
    }

    // Validar cantidad
    if (
      productData.cantidad === "" ||
      productData.cantidad === null ||
      productData.cantidad === undefined
    ) {
      errors.push("La cantidad es requerida");
      newFieldErrors.cantidad = "La cantidad en stock es requerida";
    } else {
      const cantidad = parseInt(productData.cantidad);
      if (cantidad < LIMITS.QUANTITY.min) {
        errors.push(`La cantidad no puede ser negativa`);
        newFieldErrors.cantidad = "No puede ser negativa";
      } else if (cantidad > LIMITS.QUANTITY.max) {
        errors.push(
          `La cantidad no puede superar ${LIMITS.QUANTITY.max} unidades`,
        );
        newFieldErrors.cantidad = `No puede superar ${LIMITS.QUANTITY.max} unidades`;
      }
    }

    // Validar categoría
    if (!productData.categoria_principal) {
      errors.push("La categoría es requerida");
      newFieldErrors.categoria = "Debes seleccionar una categoría";
    }

    // Validar estado
    if (!productData.estado) {
      errors.push("El estado del producto es requerido");
      newFieldErrors.estado = "Debes seleccionar un estado";
    }

    // Validar imágenes
    const images = productData.images || [];
    if (!isEditMode && images.length < LIMITS.IMAGES.min) {
      errors.push(`Debes subir al menos ${LIMITS.IMAGES.min} imagen`);
      newFieldErrors.images = `Debes subir al menos ${LIMITS.IMAGES.min} imagen`;
    }

    if (images.length > LIMITS.IMAGES.max) {
      errors.push(`No puedes subir más de ${LIMITS.IMAGES.max} imágenes`);
      newFieldErrors.images = `Máximo ${LIMITS.IMAGES.max} imágenes`;
    }

    setFieldErrors(newFieldErrors);

    // Scroll al primer campo con error
    if (Object.keys(newFieldErrors).length > 0) {
      const firstErrorField = Object.keys(newFieldErrors)[0];
      scrollToField(firstErrorField);
      return false;
    }

    return true;
  };

  // Scroll al campo con error
  const scrollToField = (fieldName) => {
    let elementId = fieldName;

    if (fieldName === "images") {
      elementId = "images-section";
    }

    const element = document.getElementById(elementId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "center" });
      if (
        element.tagName === "INPUT" ||
        element.tagName === "TEXTAREA" ||
        element.tagName === "SELECT"
      ) {
        setTimeout(() => element.focus(), 500);
      }
    }
  };

  // Verificar si son datos de ejemplo
  const isExampleData = () => {
    const isProductDataExample =
      productData.nombre_producto === exampleProductData.nombre_producto &&
      productData.descripcion === exampleProductData.descripcion &&
      productData.precio_base === exampleProductData.precio_base &&
      productData.cantidad === exampleProductData.cantidad &&
      productData.categoria === exampleProductData.categoria &&
      productData.estado === exampleProductData.estado;

    const isSimpleTagsExample =
      simpleTags.length === exampleSimpleTags.length &&
      simpleTags.every(
        (tag, index) =>
          index < exampleSimpleTags.length &&
          tag.content === exampleSimpleTags[index].content,
      );

    const isCustomDetailsExample =
      customDetails.length === exampleCustomDetails.length &&
      customDetails.every(
        (detail, index) =>
          index < exampleCustomDetails.length &&
          detail.title === exampleCustomDetails[index].title &&
          detail.description === exampleCustomDetails[index].description,
      );

    return (
      isProductDataExample && isSimpleTagsExample && isCustomDetailsExample
    );
  };

  // Submit principal
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isExampleData()) {
      setShowSecurityModal(true);
      return;
    }

    const isValid = validateForm();
    if (!isValid) {
      return;
    }

    if (!storeId) {
      setErrorMessages(["No tienes una tienda creada"]);
      setErrorSuggestion(
        "Primero debes crear una tienda antes de poder agregar productos.",
      );
      setShowErrorModal(true);
      router.push("/crear-tienda");
      return;
    }

    if (activeAbortControllerRef.current) {
      safeAbort(activeAbortControllerRef.current, "replace-submit");
      activeAbortControllerRef.current = null;
    }

    setLoading(true);
    const abortController = new AbortController();
    activeAbortControllerRef.current = abortController;
    abortReasonRef.current = null;
    let timeoutId = null;
    const armTimeout = (reason, ms) => {
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        if (activeAbortControllerRef.current === abortController) {
          abortReasonRef.current = reason;
          safeAbort(abortController, reason);
        }
      }, ms);
    };

    try {
      // 1. Resolver categoria_id desde nombre
      let categoria_id = getCategoryIdByName(productData.categoria_principal);

      // Fallback: si ya llega un ID numérico en el campo, usarlo directamente
      if (!categoria_id) {
        const maybeNumericId = Number(productData.categoria_principal);
        if (!Number.isNaN(maybeNumericId)) {
          categoria_id = maybeNumericId;
        }
      }

      if (!categoria_id) {
        throw new Error(
          `Categoría "${productData.categoria_principal}" no encontrada`,
        );
      }

      // 2. Procesar imágenes si fueron modificadas
      console.log(
        `🖼️ [${isEditMode ? "EDITAR" : "CREAR"}] Procesando imágenes...`,
      );

      let imagenesData = [];
      const debenProcesarseImagenes = !isEditMode || imagesModified;

      if (
        debenProcesarseImagenes &&
        productData.images &&
        productData.images.length > 0
      ) {
        try {
          armTimeout("upload-timeout", UPLOAD_TIMEOUT_MS);
          const { uploadMultipleImages } =
            await import("../services/imageUploadService");

          const imagesToUpload = await convertFilesToBase64(productData.images);

          imagenesData = await uploadMultipleImages(
            imagesToUpload,
            `temp_${Date.now()}`,
            productData.nombre_producto,
            originalImages,
            { signal: abortController.signal },
          );

          console.log(
            "✅ uploadMultipleImages retornó:",
            imagenesData.length,
            "imágenes",
          );
        } catch (imgError) {
          if (
            imgError?.name === "AbortError" ||
            abortController.signal.aborted
          ) {
            throw imgError;
          }
          console.error("❌ Error al subir imágenes:", imgError);
          throw new Error("Error al subir imágenes");
        }
      }

      // 3. Preparar payload
      const etiquetasData = simpleTags.map((tag) => ({
        nombre: tag.content,
        color: tag.color || "#4CAF50",
        icono: tag.icon?.id || null,
      }));

      const caracteristicasData = customDetails.map((detail) => ({
        nombre: detail.title,
        valor: detail.description,
      }));

      const productPayload = {
        tienda_id: storeId,
        categoria_id: categoria_id,
        nombre: productData.nombre_producto,
        descripcion: productData.descripcion,
        precio_base: parseFloat(productData.precio_base),
        cantidad: parseInt(productData.cantidad),
        estado_producto: productData.estado || "publicado",
        etiquetas: etiquetasData,
        caracteristicas: caracteristicasData,
      };

      // Solo incluir imágenes si hay cambios
      if (imagenesData.length > 0) {
        productPayload.imagenes = imagenesData;
      } else if (!isEditMode) {
        setErrorMessages([
          "Debes incluir al menos 1 imagen para crear el producto",
        ]);
        setErrorSuggestion(
          "Sube una imagen válida antes de crear el producto.",
        );
        setShowErrorModal(true);
        return;
      }

      console.log("📦 Payload final:", {
        estado_producto: productPayload.estado_producto,
        imagenes_count: productPayload.imagenes?.length || "NO_ENVIADO",
      });

      // 4. Llamar al use-case correspondiente
      armTimeout("create-timeout", CREATE_TIMEOUT_MS);
      const result = isEditMode
        ? await updateProductUseCase(initialProduct.id, productPayload, {
            signal: abortController.signal,
          })
        : await createProductUseCase(productPayload, {
            signal: abortController.signal,
          });

      if (result?.aborted) {
        if (abortReasonRef.current === "upload-timeout") {
          setErrorMessages([
            "La subida de imágenes tardó demasiado y fue cancelada",
          ]);
          setErrorSuggestion(
            "Intenta con imágenes más livianas o verifica tu conexión.",
          );
          setShowErrorModal(true);
        } else if (abortReasonRef.current === "create-timeout") {
          setErrorMessages([
            "La creación del producto tardó demasiado y fue cancelada",
          ]);
          setErrorSuggestion(
            "Verifica tu conexión e inténtalo nuevamente. Si persiste, revisa el estado del servidor.",
          );
          setShowErrorModal(true);
        }
        return;
      }

      console.log("📬 Respuesta del use-case:", {
        success: result.success,
        status: result.status,
      });

      if (!result.success) {
        const backendError =
          result.error ||
          `Error al ${isEditMode ? "actualizar" : "crear"} el producto`;

        if (result.status === 400) {
          setErrorMessages([backendError]);
          setErrorSuggestion(
            "Verifica que todos los datos sean correctos y vuelve a intentarlo.",
          );
        } else if (result.status === 401 || result.status === 403) {
          setErrorMessages(["No tienes permisos para realizar esta acción"]);
          setErrorSuggestion(
            "Verifica que hayas iniciado sesión correctamente.",
          );
        } else if (result.status === 409) {
          setErrorMessages([backendError]);
          setErrorSuggestion(
            "Ya existe un producto con ese nombre en tu tienda.",
          );
        } else if (result.status === 413) {
          setErrorMessages(["Los archivos son demasiado grandes"]);
          setErrorSuggestion(
            "Reduce el tamaño de las imágenes antes de subirlas.",
          );
        } else if (result.status >= 500) {
          setErrorMessages(["Error del servidor. Por favor intenta más tarde"]);
          setErrorSuggestion(
            "Si el problema persiste, contacta con soporte técnico.",
          );
        } else {
          setErrorMessages([backendError]);
          setErrorSuggestion("Revisa los datos e intenta nuevamente.");
        }

        setShowErrorModal(true);
        return;
      }

      touchImageUrlsFromData(
        initialProduct,
        productPayload,
        result,
        imagenesData,
        originalImages,
      );
      setShowSuccessModal(true);
    } catch (error) {
      console.error("Error al crear producto:", error);

      if (error?.name === "AbortError") {
        if (abortReasonRef.current === "upload-timeout") {
          setErrorMessages([
            "La subida de imágenes tardó demasiado y fue cancelada",
          ]);
          setErrorSuggestion(
            "Intenta con imágenes más livianas o verifica tu conexión.",
          );
          setShowErrorModal(true);
        } else if (abortReasonRef.current === "create-timeout") {
          setErrorMessages([
            "La creación del producto tardó demasiado y fue cancelada",
          ]);
          setErrorSuggestion(
            "Verifica tu conexión e inténtalo nuevamente. Si persiste, revisa el estado del servidor.",
          );
          setShowErrorModal(true);
        }
        return;
      }

      if (
        error.message.includes("Failed to fetch") ||
        error.message.includes("NetworkError")
      ) {
        setErrorMessages(["Error de conexión. Verifica tu internet"]);
        setErrorSuggestion(
          "Asegúrate de tener una conexión estable a internet e intenta nuevamente.",
        );
      } else if (error.message.includes("Categoría")) {
        setErrorMessages([error.message]);
        setErrorSuggestion("Selecciona una categoría válida de la lista.");
      } else if (error.message.includes("imagen")) {
        setErrorMessages(["Error al procesar las imágenes"]);
        setErrorSuggestion(
          "Verifica que las imágenes sean válidas y no superen el tamaño máximo.",
        );
      } else {
        setErrorMessages([
          `Error inesperado al ${isEditMode ? "actualizar" : "crear"} el producto`,
          error.message || "Por favor intenta de nuevo",
        ]);
        setErrorSuggestion(
          "Si el problema persiste, contacta con soporte técnico.",
        );
      }

      setShowErrorModal(true);
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
      if (activeAbortControllerRef.current === abortController) {
        activeAbortControllerRef.current = null;
      }
      abortReasonRef.current = null;
      setLoading(false);
    }
  };

  const cancelSubmit = useCallback(() => {
    if (activeAbortControllerRef.current) {
      abortReasonRef.current = "manual-cancel";
      safeAbort(activeAbortControllerRef.current, "manual-cancel");
      activeAbortControllerRef.current = null;
    }
    setLoading((prev) => (prev ? false : prev));
  }, [setLoading]);

  return {
    validateForm,
    handleSubmit,
    isExampleData,
    cancelSubmit,
  };
}
