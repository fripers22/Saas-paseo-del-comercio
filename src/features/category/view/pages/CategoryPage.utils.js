/**
 * Utilidades puras para CategoryPage
 * Mantienen la página principal más liviana y fácil de mantener.
 */

export const findStoreForProduct = (product, storesList) => {
  if (!product || typeof product !== "object" || !storesList) return null;

  const possibleStoreIdFields = [
    "storeId",
    "tiendaId",
    "tienda_id",
    "store_id",
    "tiendaId",
    "tienda",
  ];

  for (const field of possibleStoreIdFields) {
    const storeId = product[field];
    if (!storeId) continue;

    const store = storesList.find((s) => String(s.id) === String(storeId));
    if (store) return store;
  }

  const storeNameFields = [
    "storeName",
    "tiendaNombre",
    "tienda_nombre",
    "store_name",
  ];

  for (const field of storeNameFields) {
    const storeName = product[field];
    if (!storeName) continue;

    const normalizedName = String(storeName).toLowerCase();
    const store = storesList.find(
      (s) =>
        s.name?.toLowerCase() === normalizedName ||
        s.nombre_tienda?.toLowerCase() === normalizedName ||
        s.nombre?.toLowerCase() === normalizedName,
    );

    if (store) return store;
  }

  return null;
};

export const extractPhoneNumber = (phoneValue) => {
  if (!phoneValue) return "";

  let phoneStr = phoneValue;
  if (typeof phoneValue === "object" && phoneValue.url_imagen) {
    phoneStr = String(phoneValue.url_imagen);
  } else if (typeof phoneValue !== "string") {
    phoneStr = String(phoneValue || "");
  }

  if (phoneStr.includes("wa.me/")) {
    const match = phoneStr.match(/wa\.me\/([^?]+)/);
    if (match && match[1]) {
      const number = match[1].replace(/\D/g, "");
      return number.startsWith("+") ? number : `+${number}`;
    }
  }

  const cleanedNumber = phoneStr.replace(/\D/g, "");
  return cleanedNumber.startsWith("+") ? cleanedNumber : `+${cleanedNumber}`;
};

export const adaptStoreForProductModal = (selectedProductStore) => {
  if (!selectedProductStore) return null;

  const storeName =
    selectedProductStore.name || selectedProductStore.nombre_tienda || "Tienda";

  const whatsappValue =
    selectedProductStore.whatsapp || selectedProductStore.phone || "";
  const phoneValue =
    selectedProductStore.phone || selectedProductStore.whatsapp || "";

  return {
    id: selectedProductStore.id,
    nombre: storeName,
    nombre_tienda: storeName,
    logo: selectedProductStore.logo || selectedProductStore.logo_url || null,
    redesSociales: {
      whatsapp: whatsappValue ? extractPhoneNumber(whatsappValue) : "",
      facebook: selectedProductStore.facebook || "",
      instagram: selectedProductStore.instagram || "",
      tiktok: selectedProductStore.tiktok || "",
    },
    whatsapp: whatsappValue
      ? extractPhoneNumber(whatsappValue)
      : "300-000-0000",
    phone: phoneValue ? extractPhoneNumber(phoneValue) : "300-000-0000",
    telefono: phoneValue ? extractPhoneNumber(phoneValue) : "300-000-0000",
    direccion: selectedProductStore.address || "Bucaramanga, Santander",
    instagram: selectedProductStore.instagram || "",
    facebook: selectedProductStore.facebook || "",
    address: selectedProductStore.address || "Bucaramanga, Santander",
  };
};

export const getPageNumbers = (totalPages) => {
  const pages = [];

  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) {
      pages.push(i);
    }
    return pages;
  }

  pages.push(1, 2);
  pages.push("...");
  pages.push(totalPages - 1, totalPages);

  return pages;
};
