import {
  incrementProductViewCounterDirectly,
  registerProductViewInteraction
} from '../../infrastructure/repositories/product-api-write.repository.js';

export async function incrementProductViewApiUseCase(productId) {
  const parsedProductId = Number.parseInt(productId, 10);

  if (Number.isNaN(parsedProductId) || parsedProductId <= 0) {
    return {
      status: 400,
      body: {
        success: false,
        message: 'ID de producto inválido'
      }
    };
  }

  let tracked = false;

  try {
    tracked = await registerProductViewInteraction(parsedProductId);

    if (!tracked) {
      tracked = await incrementProductViewCounterDirectly(parsedProductId);
    }
  } catch {
    tracked = false;
  }

  return {
    status: 200,
    body: {
      success: true,
      tracked
    }
  };
}
