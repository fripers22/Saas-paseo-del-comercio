const ORGANIZATION_TYPE_LABELS = {
  fundacion: 'Fundacion',
  asociacion: 'Asociacion',
  cooperativa: 'Cooperativa',
  empresa: 'Empresa',
  comunidad: 'Comunidad',
  otro: 'Otro'
};

function buildImageVariantObject(image, fallbackUrl, altFallback) {
  if (!image) {
    return null;
  }

  return {
    url_imagen: image.url_imagen || fallbackUrl,
    url_thumb: image.url_thumb || null,
    url_medium: image.url_medium || null,
    url_large: image.url_large || null,
    variantes: image.variantes || null,
    alt: image.alt || altFallback
  };
}

export function mapOrganizationByIdResponse(organization, images = [], hostName = 'No especificado') {
  const logo = images.find((item) => item.tipo_imagen === 'logo');
  const banner = images.find((item) => item.tipo_imagen === 'banner');

  const logoObject = buildImageVariantObject(
    logo,
    '/assets/StoreLogos/default-logo.svg',
    `Logo de ${organization?.nombre || 'organizacion'}`
  );
  const bannerObject = buildImageVariantObject(
    banner,
    '/assets/backgrounds/default-banner.jpg',
    `Banner de ${organization?.nombre || 'organizacion'}`
  );

  const organizationName = organization?.nombre || 'Organizacion sin nombre';
  const description = organization?.descripcion || 'Descripcion no disponible';
  const typeRaw = organization?.tipo || 'otro';
  const typeLabel = ORGANIZATION_TYPE_LABELS[typeRaw] || typeRaw;

  return {
    id: String(organization?.id || ''),
    nombre: organizationName,
    name: organizationName,
    descripcion: description,
    description: description,
    tipo: typeLabel,
    type: typeLabel,
    tipo_original: typeRaw,
    banner: bannerObject?.url_imagen || '/assets/backgrounds/default-banner.jpg',
    logo: logoObject?.url_imagen || '/assets/StoreLogos/default-logo.svg',
    bannerData: bannerObject,
    logoData: logoObject,
    socialMedia: organization?.organizacion_redes_sociales || {},
    organizacion_redes_sociales: organization?.organizacion_redes_sociales || {},
    nombre_anfitrion: hostName,
    email_anfitrion: organization?.email_anfitrion || 'contacto@organizacion.com',
    email: organization?.email_anfitrion || 'contacto@organizacion.com',
    hostId: organization?.anfitrion_id || '1',
    createdAt: organization?.created_at,
    updatedAt: organization?.created_at,
    bannerAlt: banner?.alt || `Banner de ${organizationName}`,
    logoAlt: logo?.alt || `Logo de ${organizationName}`,
    slug: organizationName.toLowerCase().replace(/\s+/g, '-') || `organizacion-${organization?.id}`,
    isActive: true,
    stats: {
      stores: 0,
      followers: 0,
      rating: 4.5
    }
  };
}
