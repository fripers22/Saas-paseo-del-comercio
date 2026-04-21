function getLogoImage(images = []) {
  if (!Array.isArray(images)) return null;
  return images.find((image) => image.activa && image.tipo_imagen === 'logo') || null;
}

function mapImageVariants(image) {
  if (!image) return null;

  return {
    url_imagen: image.url_imagen,
    url_thumb: image.url_thumb,
    url_medium: image.url_medium,
    url_large: image.url_large
  };
}

function buildBusinessDaysFromSchedules(schedules = []) {
  return Array(7).fill(null).map((_, index) => {
    const scheduleDay = index + 1;
    const schedule = schedules.find((item) => item.dia_semana === scheduleDay);

    if (schedule) {
      return {
        isOpen: !schedule.cerrado,
        openTime: schedule.apertura || '08:00',
        closeTime: schedule.cierre || '22:00'
      };
    }

    return {
      isOpen: false,
      openTime: '00:00',
      closeTime: '00:00'
    };
  });
}

export function mapStoreListItem(store) {
  const logoImage = getLogoImage(store.imagen_tienda);
  const logoWithVariants = mapImageVariants(logoImage);

  return {
    id: store.id,
    nombre: store.nombre_tienda,
    name: store.nombre_tienda,
    descripcion: store.descripcion,
    description: store.descripcion,
    redesSociales: store.redes_sociales,
    fechaCreacion: store.fecha_creacion,
    organizacion_id: store.organizacion_id,
    id_propietario: store.id_propietario,
    logo: logoWithVariants,
    image: logoWithVariants
  };
}

export function mapStoreDetail(store, productCount, schedules, tags) {
  const logoImage = getLogoImage(store.imagen_tienda);

  return {
    id: store.id,
    nombre: store.nombre_tienda,
    name: store.nombre_tienda,
    descripcion: store.descripcion,
    description: store.descripcion,
    direccion: store.direccion,
    email: store.email_contacto,
    phone: store.telefono_contacto,
    redesSociales: store.redes_sociales,
    fechaCreacion: store.fecha_creacion,
    idPropietario: store.id_propietario,
    productCount: productCount || 0,
    logo: logoImage?.url_imagen || null,
    image: logoImage?.url_imagen || null,
    businessDays: buildBusinessDaysFromSchedules(schedules),
    tags: tags || []
  };
}
