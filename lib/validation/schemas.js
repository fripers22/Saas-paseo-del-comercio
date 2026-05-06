import { z } from 'zod';

const requiredText = (label) => z.string().min(1, `${label} es requerido`);

export const storeIdParamSchema = z.object({
  id: z.coerce.number().int().positive('ID invalido')
});

export const createStoreSchema = z
  .object({
    tienda: z
      .object({
        nombre_tienda: requiredText('Nombre de tienda'),
        descripcion: requiredText('Descripcion de tienda')
      })
      .passthrough(),
    imagenes: z.array(z.any()).optional(),
    etiquetas: z.array(z.any()).optional(),
    horarios: z.array(z.any()).optional(),
    clerkUserId: z.string().optional(),
    firebaseUserId: z.string().optional(),
    authUserId: z.string().optional(),
    authProvider: z.string().optional()
  })
  .passthrough()
  .refine(
    (data) => Boolean(data.clerkUserId || data.firebaseUserId || data.authUserId),
    {
      message: 'Se requiere identificacion de usuario'
    }
  );

export const updateStoreSchema = z
  .object({
    tiendaData: z.object({}).passthrough(),
    tags: z.array(z.any()).optional(),
    businessDays: z.array(z.any()).optional(),
    logo: z.any().optional()
  })
  .passthrough();

export const deleteStoreSchema = z.object({
  userId: z.union([z.string(), z.number()]).transform((value) => String(value))
});

export const createProductSchema = z
  .object({
    tienda_id: z.union([z.string(), z.number()]).transform((value) => String(value)),
    categoria_id: z.union([z.string(), z.number()]).transform((value) => String(value)),
    nombre: requiredText('Nombre del producto'),
    descripcion: z.string().optional(),
    imagenes: z.array(z.any()).optional(),
    etiquetas: z.array(z.any()).optional(),
    caracteristicas: z.array(z.any()).optional(),
    precio_base: z.union([z.string(), z.number()]).optional(),
    cantidad: z.union([z.string(), z.number()]).optional(),
    estado_producto: z.string().optional()
  })
  .passthrough();

export const searchSchema = z.object({
  query: z.string().min(2, 'Query debe tener al menos 2 caracteres'),
  searchType: z.enum(['all', 'products', 'stores']).default('all'),
  limit: z.coerce.number().int().positive().max(100).default(50),
  offset: z.coerce.number().int().nonnegative().default(0)
});
