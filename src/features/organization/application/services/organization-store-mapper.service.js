const CATEGORY_LABELS = {
  ROPA: 'Ropa',
  CALZADO: 'Calzado',
  ACCESORIOS: 'Accesorios',
  TECNOLOGIA: 'Tecnologia',
  HOGAR: 'Hogar',
  ALIMENTOS: 'Alimentos',
  BELLEZA: 'Belleza',
  DEPORTES: 'Deportes',
  JUGUETES: 'Juguetes',
  LIBROS: 'Libros',
  OTROS: 'Otros',
  GENERAL: 'General'
};

const DEFAULT_STORE_LOGO = '/assets/brand-icons/nike.png';
const DEFAULT_FACADE = '/assets/facades/fachada_tienda_mobile.png';

function getFirstLogo(images = []) {
  const activeImages = images.filter((image) => image?.activa === true);

  return (
    activeImages.find((image) => image.tipo_imagen === 'logo') ||
    activeImages[0] ||
    images[0] ||
    null
  );
}

function getStoreLogoUrl(images = []) {
  return getFirstLogo(images)?.url_imagen || DEFAULT_STORE_LOGO;
}

function getStoreName(store) {
  return store?.nombre_tienda || 'Tienda sin nombre';
}

function getStoreSlug(store) {
  const name = getStoreName(store);
  return name.toLowerCase().replace(/\s+/g, '-') || `tienda-${store?.id}`;
}

function getStoreCategory(store) {
  return CATEGORY_LABELS[store?.categoria] || store?.categoria || 'General';
}

export function mapStoreForOrganizationView(store, images = [], includeImages = false) {
  const logoUrl = getStoreLogoUrl(images);

  const mappedStore = {
    id: String(store?.id || 0),
    name: getStoreName(store),
    description: store?.descripcion || 'Descripcion no disponible',
    category: getStoreCategory(store),
    farefaImage: store?.imagen_fachada || DEFAULT_FACADE,
    logo: logoUrl,
    brandIcon: logoUrl,
    showBrandIcon: true,
    slug: getStoreSlug(store),
    isActive: store?.activa !== false,
    rating: store?.calificacion || 4.5,
    createdAt: store?.fecha_creacion,
    updatedAt: store?.fecha_creacion,
    email: store?.email_contacto || 'contacto@tienda.com',
    phone: store?.telefono_contacto || '',
    address: store?.direccion || '',
    views: store?.vistas || 0,
    followers: store?.seguidores || 0,
    organizacionId: store?.organizacion_id ? String(store.organizacion_id) : '',
    anfitrionId: store?.id_propietario ? String(store.id_propietario) : ''
  };

  if (includeImages) {
    mappedStore.imagenes = images;
  }

  return mappedStore;
}

export function mapStoreForMemberOwnerView(store, owner, images = []) {
  return {
    id: store.id,
    nombre: getStoreName(store),
    logo_url: getStoreLogoUrl(images),
    propietario: owner
  };
}

export function buildStoreFallback(store) {
  return {
    id: String(store?.id || 0),
    name: getStoreName(store),
    description: store?.descripcion || 'Descripcion no disponible',
    category: getStoreCategory(store),
    farefaImage: store?.imagen_fachada || DEFAULT_FACADE,
    logo: DEFAULT_STORE_LOGO,
    brandIcon: DEFAULT_STORE_LOGO,
    showBrandIcon: true,
    slug: getStoreSlug(store),
    isActive: store?.activa !== false,
    rating: store?.calificacion || 4.5,
    createdAt: store?.fecha_creacion,
    updatedAt: store?.fecha_creacion,
    email: store?.email_contacto || 'contacto@tienda.com',
    phone: store?.telefono_contacto || '',
    address: store?.direccion || '',
    views: store?.vistas || 0,
    followers: store?.seguidores || 0,
    organizacionId: store?.organizacion_id ? String(store.organizacion_id) : '',
    anfitrionId: store?.id_propietario ? String(store.id_propietario) : ''
  };
}
