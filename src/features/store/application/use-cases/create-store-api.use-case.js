import {
  countStoresByOwnerId
} from '../../infrastructure/repositories/store-read-api.repository.js';
import { resolveUserIdentityUseCase } from '../../../auth/application/use-cases/resolve-user-identity.use-case.js';
import {
  createStoreImageRecords,
  createStoreRecord,
  createStoreScheduleRecords,
  createStoreTagRecords,
  rollbackCreatedStoreData,
  updateUserRoleForStoreOwner
} from '../../infrastructure/repositories/store-create-api.repository.js';
import {
  invalidateStoreDataCaches,
  invalidateStoreImageCaches
} from '../../infrastructure/repositories/store-cache-api.repository.js';
import { mapStoreCreateError } from '../services/store-create-api-error.service.js';
import { prepareStoreCreateInput } from '../services/store-create-api-validator.service.js';

const MAX_STORES_PER_OWNER = 1;

export async function createStoreApiUseCase(input = {}) {
  const preparedInput = prepareStoreCreateInput(input);
  if (!preparedInput.valid) return preparedInput.response;

  const { store, images, tags, schedules, authIdentity } = preparedInput;
  const { user: userRecord } = await resolveUserIdentityUseCase(authIdentity);

  if (!userRecord?.id) {
    return {
      status: 404,
      body: {
        success: false,
        error: 'Usuario no encontrado. Por favor, sincroniza tu cuenta.'
      }
    };
  }

  const storesCount = await countStoresByOwnerId(userRecord.id);
  if (storesCount >= MAX_STORES_PER_OWNER) {
    return {
      status: 403,
      body: {
        success: false,
        errorType: 'STORE_LIMIT_REACHED',
        error: 'Limite de tiendas alcanzado',
        message: 'Actualmente el limite es de 1 tienda por usuario. Ya tienes una tienda creada.',
        currentCount: storesCount,
        maxAllowed: MAX_STORES_PER_OWNER
      }
    };
  }

  let createdStore = null;
  let createdImages = [];
  let createdTags = [];
  let createdSchedules = [];

  try {
    createdStore = await createStoreRecord({
      ...store,
      id_propietario: userRecord.id
    });

    try {
      await updateUserRoleForStoreOwner(userRecord.id, 5);
    } catch (roleError) {
      console.warn('[create-store-api.use-case] No se pudo actualizar el rol del usuario', roleError.message);
    }

    if (images.length > 0) {
      createdImages = await createStoreImageRecords(createdStore.id, images);
    }

    if (tags.length > 0) {
      createdTags = await createStoreTagRecords(createdStore.id, tags);
    }

    if (schedules.length > 0) {
      createdSchedules = await createStoreScheduleRecords(createdStore.id, schedules);
    }
  } catch (error) {
    if (createdStore?.id) {
      await rollbackCreatedStoreData(createdStore.id).catch(() => null);
    }

    return mapStoreCreateError(error);
  }

  invalidateStoreDataCaches(createdStore.id);
  invalidateStoreImageCaches(createdImages.map((image) => image.url_imagen));

  return {
    status: 201,
    body: {
      success: true,
      tienda: createdStore,
      imagenesCount: createdImages.length,
      etiquetasCount: createdTags.length,
      horariosCount: createdSchedules.length,
      message: 'Tienda creada exitosamente con todas sus relaciones'
    }
  };
}
