import {
  findActiveCategoryByName,
  createCategory,
  createProduct,
  insertProductImage,
  insertProductFeatures,
  insertProductTags,
} from '@/features/legacy-api/infrastructure/repositories/admin-products.repository.js';

async function resolveCategoryId(categoryName) {
  const existing = await findActiveCategoryByName(categoryName);
  if (existing) return existing.id;

  const created = await createCategory(categoryName);
  return created.id;
}

export async function createAdminProductUseCase({
  categoryName,
  productData,
  imageRows,
  featureRows,
  tagRows,
}) {
  const categoryId = await resolveCategoryId(categoryName);
  const product = await createProduct({ ...productData, categoria_id: categoryId });

  const insertedImages = [];
  for (const row of imageRows || []) {
    try {
      const inserted = await insertProductImage({ ...row, id_producto: product.id });
      insertedImages.push(inserted);
    } catch {
      // La creaciÃ³n del producto no debe fallar por una imagen individual.
    }
  }

  const insertedFeatures = await insertProductFeatures(
    (featureRows || []).map((row) => ({ ...row, producto_id: product.id }))
  );

  const insertedTags = await insertProductTags(
    (tagRows || []).map((row) => ({ ...row, producto_id: product.id }))
  );

  return {
    product,
    insertedImages,
    insertedFeatures,
    insertedTags,
    categoryId,
  };
}

