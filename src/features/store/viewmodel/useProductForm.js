import { useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  initialProductData,
  exampleProductData,
  exampleSimpleTags,
  exampleCustomDetails,
} from "@/features/store/viewmodel/create-product.contract";
import { useProductFormState } from "@/features/store/viewmodel/useProductFormState";
import { useProductImages } from "@/features/store/viewmodel/useProductImages";
import { useProductTags } from "@/features/store/viewmodel/useProductTags";
import { useProductSubmit } from "@/features/store/viewmodel/useProductSubmit";

const LIMITS = {
  PRODUCT_NAME: { min: 3, max: 100 },
  DESCRIPTION: { min: 10, max: 1000 },
  PRICE: { min: 100, max: 99999999999, maxDigits: 11 },
  QUANTITY: { min: 0, max: 99999, maxDigits: 5 },
  IMAGES: { min: 0, max: 5, sizeInMB: 5 },
  TAGS: { min: 0, max: 10, contentMax: 100 },
  DETAILS: { min: 0, max: 15, titleMax: 50, descMax: 500 },
};

export const useProductForm = (initialProduct = null) => {
  const router = useRouter();

  const {
    productData,
    setProductData,
    loading,
    setLoading,
    categories,
    storeId,
    showSuccessModal,
    setShowSuccessModal,
    showClearFormModal,
    setShowClearFormModal,
    showSecurityModal,
    setShowSecurityModal,
    showErrorModal,
    setShowErrorModal,
    errorMessages,
    setErrorMessages,
    errorSuggestion,
    setErrorSuggestion,
    fieldErrors,
    setFieldErrors,
    handleChange,
  } = useProductFormState(initialProduct);

  const {
    imagePreviews,
    setImagePreviews,
    imagesModified,
    setImagesModified,
    originalImages,
    setOriginalImages,
    imageFieldErrors,
    handleImageUpload: handleImageUploadBase,
    removeImage: removeImageBase,
    convertFilesToBase64,
  } = useProductImages(initialProduct, setProductData);

  const {
    simpleTags,
    setSimpleTags,
    newSimpleTagContent,
    setNewSimpleTagContent,
    newSimpleTagColor,
    setNewSimpleTagColor,
    tagIcon,
    setTagIcon,
    showIconPicker,
    setShowIconPicker,
    showColorPicker,
    setShowColorPicker,
    searchIcon,
    setSearchIcon,
    iconPickerRef,
    colorPickerRef,
    addSimpleTag: addSimpleTagBase,
    removeSimpleTag,
    selectIcon,
    customDetails,
    setCustomDetails,
    newDetailTitle,
    setNewDetailTitle,
    newDetailDescription,
    setNewDetailDescription,
    nextDetailId,
    setNextDetailId,
    addCustomDetail: addCustomDetailBase,
    removeCustomDetail,
    updateCustomDetailTitle,
    updateCustomDetailDescription,
    getIconType,
  } = useProductTags(initialProduct);

  const {
    validateForm,
    handleSubmit: handleSubmitBase,
    isExampleData,
    cancelSubmit,
  } = useProductSubmit({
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
  });

  const handleImageUpload = (e) => {
    handleImageUploadBase(
      e.target.files,
      productData.images,
      setProductData,
      setFieldErrors,
    );
    e.target.value = "";
  };

  const removeImage = (index) => removeImageBase(index, setProductData);
  const addSimpleTag = (icon) => addSimpleTagBase(icon, setFieldErrors);
  const addCustomDetail = () => addCustomDetailBase(setFieldErrors);
  const handleSubmit = (e) => handleSubmitBase(e);

  const fillExampleData = useCallback(() => {
    setProductData(exampleProductData);
    setSimpleTags(exampleSimpleTags);
    setCustomDetails(exampleCustomDetails);
    setNextDetailId(4);
    setImagePreviews([]);
  }, [
    setProductData,
    setSimpleTags,
    setCustomDetails,
    setNextDetailId,
    setImagePreviews,
  ]);

  const clearForm = useCallback(() => {
    setProductData(initialProductData);
    setSimpleTags([]);
    setCustomDetails([]);
    setNewSimpleTagContent("");
    setNewSimpleTagColor("#4CAF50");
    setNewDetailTitle("");
    setNewDetailDescription("");
    setNextDetailId(1);
    setImagePreviews([]);
    setShowClearFormModal(false);
  }, [
    setProductData,
    setSimpleTags,
    setCustomDetails,
    setNewSimpleTagContent,
    setNewSimpleTagColor,
    setNewDetailTitle,
    setNewDetailDescription,
    setNextDetailId,
    setImagePreviews,
    setShowClearFormModal,
  ]);

  const handleGoToDashboard = () => {
    setShowSuccessModal(false);
    router.push("/dashboard");
  };
  const handleAddAnotherProduct = () => {
    setShowSuccessModal(false);
    setShowClearFormModal(true);
  };
  const handleCloseSecurityModal = () => {
    setShowSecurityModal(false);
  };
  const handleClearAndContinue = () => {
    clearForm();
    setShowSecurityModal(false);
  };
  const formatPrice = (price) =>
    new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);

  const getIconForType = (type) => {
    switch (type) {
      case "ingredients":
        return "??";
      case "delivery":
        return "??";
      case "tips":
        return "??";
      default:
        return "??";
    }
  };

  return {
    productData,
    setProductData,
    simpleTags,
    customDetails,
    imagePreviews,
    loading,
    categories,
    newSimpleTagContent,
    setNewSimpleTagContent,
    newSimpleTagColor,
    setNewSimpleTagColor,
    tagIcon,
    setTagIcon,
    showIconPicker,
    setShowIconPicker,
    showColorPicker,
    setShowColorPicker,
    searchIcon,
    setSearchIcon,
    iconPickerRef,
    colorPickerRef,
    selectIcon,
    newDetailTitle,
    setNewDetailTitle,
    newDetailDescription,
    setNewDetailDescription,
    handleChange,
    handleImageUpload,
    removeImage,
    addSimpleTag,
    removeSimpleTag,
    addCustomDetail,
    removeCustomDetail,
    updateCustomDetailTitle,
    updateCustomDetailDescription,
    handleSubmit,
    fillExampleData,
    clearForm,
    formatPrice,
    getIconForType,
    showSuccessModal,
    setShowSuccessModal,
    showClearFormModal,
    setShowClearFormModal,
    showSecurityModal,
    setShowSecurityModal,
    showErrorModal,
    setShowErrorModal,
    errorMessages,
    errorSuggestion,
    fieldErrors,
    setFieldErrors,
    handleGoToDashboard,
    handleAddAnotherProduct,
    handleCloseSecurityModal,
    handleClearAndContinue,
    LIMITS,
    cancelSubmit,
    validateForm,
  };
};
