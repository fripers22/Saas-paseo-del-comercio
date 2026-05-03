/**
 * Test de integración para Actividad #1 - Refactorización useProductForm
 * Valida que los 4 hooks especializados funcionan correctamente
 * y que no hay regresiones en el flujo CRUD de productos
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';

// Mock de Clerk
vi.mock('@clerk/nextjs', () => ({
  useUser: vi.fn(() => ({
    user: { id: 'clerk-user-123' },
    isLoaded: true
  }))
}));

// Mock de Next Navigation
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    back: vi.fn()
  })
}));

// Mock de fetch global
global.fetch = vi.fn();

describe('Actividad #1 - Integración useProductForm refactorizado', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    global.fetch.mockReset();
  });

  describe('useProductFormState - Estado + Categorías + Store', () => {
    it('debe cargar tiendas del usuario usando getUserStoresUseCase', async () => {
      // Mock de la respuesta de la API
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: [{ id: 'store-123', name: 'Mi Tienda' }]
        })
      });

      const { useProductFormState } = await import('../src/features/store/viewmodel/useProductFormState');
      const { result } = renderHook(() => useProductFormState());

      await waitFor(() => {
        expect(result.current.storeId).toBeDefined();
      });

      // Verificar que llamó al endpoint correcto
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/tiendas/by-user?clerkUserId=')
      );
    });

    it('debe cargar categorías usando getCategoriesUseCase', async () => {
      global.fetch
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ success: true, data: [] }) // tiendas
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            success: true,
            data: [
              { id: 1, nombre: 'Electrónica' },
              { id: 2, nombre: 'Ropa' }
            ]
          })
        });

      const { useProductFormState } = await import('../src/features/store/viewmodel/useProductFormState');
      const { result } = renderHook(() => useProductFormState());

      await waitFor(() => {
        expect(result.current.categories.length).toBeGreaterThan(0);
      });

      // Verificar que llamó al endpoint de categorías
      expect(global.fetch).toHaveBeenCalledWith('/api/categorias');
    });

    it('debe inicializar con datos limpios cuando no hay producto inicial', async () => {
      global.fetch.mockResolvedValue({
        ok: true,
        json: async () => ({ success: true, data: [] })
      });

      const { useProductFormState } = await import('../src/features/store/viewmodel/useProductFormState');
      const { result } = renderHook(() => useProductFormState());

      expect(result.current.productData).toBeDefined();
      expect(result.current.productData.nombre_producto).toBe('');
      expect(result.current.loading).toBe(false);
    });
  });

  describe('useProductSubmit - Validación + Persistencia', () => {
    it('debe usar createProductUseCase para crear producto nuevo', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          product: { id: 'new-product-123', nombre: 'Nuevo Producto' }
        })
      });

      const { createProductUseCase } = await import('../src/features/store/application/use-cases/create-product.use-case');
      
      const result = await createProductUseCase({
        tienda_id: 'store-123',
        nombre: 'Nuevo Producto',
        descripcion: 'Test',
        precio_original: 10000
      });

      expect(result.success).toBe(true);
      expect(result.product).toBeDefined();
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/products/create',
        expect.objectContaining({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        })
      );
    });

    it('debe usar updateProductUseCase para actualizar producto existente', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          product: { id: 'product-456', nombre: 'Producto Actualizado' }
        })
      });

      const { updateProductUseCase } = await import('../src/features/store/application/use-cases/update-product.use-case');
      
      const result = await updateProductUseCase('product-456', {
        nombre: 'Producto Actualizado',
        precio_original: 15000
      });

      expect(result.success).toBe(true);
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/products/product-456',
        expect.objectContaining({
          method: 'PUT'
        })
      );
    });

    it('debe manejar errores de validación (400)', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: false,
        status: 400,
        json: async () => ({
          success: false,
          error: 'El nombre del producto es requerido'
        })
      });

      const { createProductUseCase } = await import('../src/features/store/application/use-cases/create-product.use-case');
      
      const result = await createProductUseCase({
        tienda_id: 'store-123',
        nombre: '' // nombre vacío
      });

      expect(result.success).toBe(false);
      expect(result.status).toBe(400);
    });
  });

  describe('Use-cases - Arquitectura Clean', () => {
    it('getUserStoresUseCase debe rechazar cuando no hay clerkUserId', async () => {
      const { getUserStoresUseCase } = await import('../src/features/store/application/use-cases/get-user-stores.use-case');
      
      const result = await getUserStoresUseCase(null);

      expect(result.success).toBe(false);
      expect(result.error).toContain('no autenticado');
      expect(global.fetch).not.toHaveBeenCalled();
    });

    it('getCategoriesUseCase debe transformar respuesta correctamente', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: [
            { id: 1, nombre: 'Cat1' },
            { id: 2, nombre: 'Cat2' }
          ]
        })
      });

      const { getCategoriesUseCase } = await import('../src/features/store/application/use-cases/get-categories.use-case');
      
      const result = await getCategoriesUseCase();

      expect(result.success).toBe(true);
      expect(result.data).toHaveLength(2);
      expect(result.data[0].nombre).toBe('Cat1');
    });

    it('createProductUseCase debe validar tienda_id antes de llamar API', async () => {
      const { createProductUseCase } = await import('../src/features/store/application/use-cases/create-product.use-case');
      
      await expect(
        createProductUseCase({ nombre: 'Test' }) // sin tienda_id
      ).rejects.toThrow('ID de tienda requerido');

      expect(global.fetch).not.toHaveBeenCalled();
    });

    it('updateProductUseCase debe validar productId antes de llamar API', async () => {
      const { updateProductUseCase } = await import('../src/features/store/application/use-cases/update-product.use-case');
      
      await expect(
        updateProductUseCase(null, { nombre: 'Test' })
      ).rejects.toThrow('ID del producto requerido');

      expect(global.fetch).not.toHaveBeenCalled();
    });
  });

  describe('Regresión - Flujos CRUD completos', () => {
    it('NO debe haber fetch directo en capa viewmodel', async () => {
      const fs = await import('fs/promises');
      const path = await import('path');

      const viewmodelFiles = [
        'src/features/store/viewmodel/useProductFormState.js',
        'src/features/store/viewmodel/useProductImages.js',
        'src/features/store/viewmodel/useProductTags.js',
        'src/features/store/viewmodel/useProductSubmit.js'
      ];

      for (const file of viewmodelFiles) {
        const content = await fs.readFile(file, 'utf-8');
        const hasFetch = /fetch\s*\(/.test(content);
        const hasUseCaseImport = /from.*use-cases/.test(content);

        // Si tiene fetch, debe ser parte de un import/comentario, no una llamada real
        if (hasFetch && !hasUseCaseImport) {
          throw new Error(`VIOLACIÓN ARQUITECTÓNICA: ${file} tiene fetch directo sin use-case`);
        }
      }
    });

    it('useProductForm debe mantener API pública compatible', async () => {
      global.fetch.mockResolvedValue({
        ok: true,
        json: async () => ({ success: true, data: [] })
      });

      const { useProductForm } = await import('../src/features/store/viewmodel/useProductForm');
      const { result } = renderHook(() => useProductForm());

      // Verificar que mantiene la misma interfaz pública
      const expectedKeys = [
        'productData',
        'setProductData',
        'imagePreviews',
        'handleImageUpload',
        'removeImage',
        'simpleTags',
        'addSimpleTag',
        'handleSubmit',
        'validateForm',
        'loading',
        'categories'
      ];

      expectedKeys.forEach(key => {
        expect(result.current).toHaveProperty(key);
      });
    });
  });
});
