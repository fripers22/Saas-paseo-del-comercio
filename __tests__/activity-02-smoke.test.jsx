/**
 * Smoke Test - Actividad #2 (Feature Products)
 * Valida que los flujos CRUD y de listado de productos funcionan sin errores
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';

// Mock de Clerk
vi.mock('@clerk/nextjs', () => ({
  useUser: vi.fn(() => ({
    user: { 
      id: 'clerk-user-test-123',
      fullName: 'Test User',
      firstName: 'Test'
    },
    isLoaded: true,
    isSignedIn: true
  }))
}));

// Mock de Toast
vi.mock('@/shared/components/Toast/Toast', () => ({
  useToast: vi.fn(() => ({
    success: vi.fn(),
    error: vi.fn()
  }))
}));

// Mock de fetch global
global.fetch = vi.fn();

describe('Actividad #2 - Smoke Test Feature Products', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    global.fetch.mockReset();
  });

  describe('Use-Cases de Reviews - Arquitectura', () => {
    it('getProductReviewsUseCase debe obtener reseñas correctamente', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          reviews: [
            { id: 1, calificacion: 5, comentario: 'Excelente' },
            { id: 2, calificacion: 4, comentario: 'Muy bueno' }
          ]
        })
      });

      const { getProductReviewsUseCase } = await import('../src/features/products/application/use-cases/get-product-reviews.use-case');
      
      const result = await getProductReviewsUseCase('product-123');

      expect(result.success).toBe(true);
      expect(result.reviews).toHaveLength(2);
      expect(global.fetch).toHaveBeenCalledWith('/api/products/product-123/reviews');
    });

    it('getUserReviewUseCase debe obtener reseña del usuario', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          review: {
            id: 5,
            calificacion: 5,
            comentario: 'Mi reseña'
          }
        })
      });

      const { getUserReviewUseCase } = await import('../src/features/products/application/use-cases/get-user-review.use-case');
      
      const result = await getUserReviewUseCase('product-123', 'user-456');

      expect(result.success).toBe(true);
      expect(result.hasReviewed).toBe(true);
      expect(result.review.calificacion).toBe(5);
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/products/product-123/reviews?user_clerk_id=user-456'
      );
    });

    it('submitReviewUseCase debe validar datos antes de enviar', async () => {
      const { submitReviewUseCase } = await import('../src/features/products/application/use-cases/submit-review.use-case');
      
      // Sin productId
      await expect(
        submitReviewUseCase(null, { clerk_user_id: 'user-123' })
      ).rejects.toThrow('ID del producto es requerido');

      // Sin usuario
      await expect(
        submitReviewUseCase('product-123', { })
      ).rejects.toThrow('Usuario no autenticado');

      // Calificación inválida
      await expect(
        submitReviewUseCase('product-123', { 
          clerk_user_id: 'user-123',
          calificacion: 0
        })
      ).rejects.toThrow('Calificación inválida');

      // Comentario muy corto
      await expect(
        submitReviewUseCase('product-123', { 
          clerk_user_id: 'user-123',
          calificacion: 5,
          comentario: 'corto'
        })
      ).rejects.toThrow('al menos 10 caracteres');

      // No debe haber llamado a fetch en ningún caso
      expect(global.fetch).not.toHaveBeenCalled();
    });

    it('submitReviewUseCase debe enviar reseña válida', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          review: {
            id: 10,
            calificacion: 5,
            comentario: 'Excelente producto, muy recomendado'
          },
          message: 'Reseña creada'
        })
      });

      const { submitReviewUseCase } = await import('../src/features/products/application/use-cases/submit-review.use-case');
      
      const result = await submitReviewUseCase('product-123', {
        clerk_user_id: 'user-456',
        nombre_usuario: 'Test User',
        calificacion: 5,
        comentario: 'Excelente producto, muy recomendado',
        images: [],
        existing_images: []
      });

      expect(result.success).toBe(true);
      expect(result.review.id).toBe(10);
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/products/product-123/reviews',
        expect.objectContaining({
          method: 'POST'
        })
      );
    });

    it('getProductSuggestionsUseCase debe obtener productos relacionados', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          suggestions: [
            { id: 1, nombre_producto: 'Producto A' },
            { id: 2, nombre_producto: 'Producto B' }
          ]
        })
      });

      const { getProductSuggestionsUseCase } = await import('../src/features/products/application/use-cases/get-product-suggestions.use-case');
      
      const result = await getProductSuggestionsUseCase('product-123');

      expect(result.success).toBe(true);
      expect(result.suggestions).toHaveLength(2);
      expect(global.fetch).toHaveBeenCalledWith('/api/products/product-123/suggestions');
    });
  });

  describe('Hook useProductReviews - Viewmodel', () => {
    it('debe estar correctamente ubicado en viewmodel/', async () => {
      const fs = await import('fs/promises');
      const viewmodelPath = 'src/features/products/viewmodel/useProductReviews.js';
      const legacyPath = 'src/features/products/view/components/ProductInfo/hooks/useReviews.js';

      // Debe existir en viewmodel
      const viewmodelExists = await fs.access(viewmodelPath).then(() => true).catch(() => false);
      expect(viewmodelExists).toBe(true);

      // NO debe existir en view (debe estar deprecated)
      const legacyExists = await fs.access(legacyPath).then(() => true).catch(() => false);
      expect(legacyExists).toBe(false);
    });

    it('debe importar use-cases de application/', async () => {
      const fs = await import('fs/promises');
      const content = await fs.readFile('src/features/products/viewmodel/useProductReviews.js', 'utf-8');

      // Verificar imports de use-cases
      expect(content).toContain('from \'../application/use-cases/get-product-reviews.use-case\'');
      expect(content).toContain('from \'../application/use-cases/get-user-review.use-case\'');
      expect(content).toContain('from \'../application/use-cases/submit-review.use-case\'');

      // NO debe tener fetch directo
      const fetchMatches = content.match(/fetch\s*\(/g);
      expect(fetchMatches).toBeNull(); // Debe ser null (no debe haber fetch directo)
    });
  });

  describe('Componentes View - Sin lógica de datos', () => {
    it('ProductInfo.jsx debe importar hook desde viewmodel', async () => {
      const fs = await import('fs/promises');
      const content = await fs.readFile('src/features/products/view/components/ProductInfo/ProductInfo.jsx', 'utf-8');

      // Debe importar desde viewmodel
      expect(content).toContain('from \'../../../viewmodel/useProductReviews\'');

      // NO debe tener fetch directo
      const fetchMatches = content.match(/fetch\s*\(/g);
      expect(fetchMatches).toBeNull();

      // NO debe tener acceso a Supabase
      expect(content).not.toContain('createClient');
      expect(content).not.toContain('supabase.from');
    });

    it('ProductDetailModal.jsx debe usar use-case de suggestions', async () => {
      const fs = await import('fs/promises');
      const content = await fs.readFile('src/features/products/view/components/ProductDetailModal/ProductDetailModal.jsx', 'utf-8');

      // Debe importar use-case (flexibilizar comillas simples o dobles)
      expect(content).toMatch(/from ['"].*application\/use-cases\/get-product-suggestions\.use-case['"]/);
      expect(content).toContain('getProductSuggestionsUseCase');

      // NO debe tener fetch directo
      const fetchMatches = content.match(/fetch\s*\(/g);
      expect(fetchMatches).toBeNull();
    });
  });

  describe('Regresión - Feature Store (Actividad #1)', () => {
    it('NO debe haber regresiones en feature store', async () => {
      const fs = await import('fs/promises');
      
      // Verificar que use-cases de store siguen existiendo
      const storeUseCases = [
        'src/features/store/application/use-cases/get-categories.use-case.js',
        'src/features/store/application/use-cases/get-user-stores.use-case.js',
        'src/features/store/application/use-cases/create-product.use-case.js',
        'src/features/store/application/use-cases/update-product.use-case.js'
      ];

      for (const file of storeUseCases) {
        const exists = await fs.access(file).then(() => true).catch(() => false);
        expect(exists).toBe(true);
      }

      // Verificar que viewmodel de store sigue sin fetch directo
      const useProductFormState = await fs.readFile(
        'src/features/store/viewmodel/useProductFormState.js',
        'utf-8'
      );
      
      // Debe tener imports de use-cases
      expect(useProductFormState).toContain('from \'../application/use-cases/');
      
      // NO debe tener fetch directo
      const fetchMatches = useProductFormState.match(/fetch\s*\(/g);
      expect(fetchMatches).toBeNull();
    });
  });
});
