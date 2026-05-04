import { describe, it, expect, beforeEach, vi } from 'vitest';
import { getAllProducts, getProductById } from '../src/shared/data/CardsProductos/service';
import { getStoresByCategory } from '../src/shared/data/BannerTienda/service';

describe('Services Integration Tests', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  describe('Productos Service', () => {
    it('debe obtener productos por categoría', async () => {
      const mockProducts = {
        products: [
          { id: 1, nombre: 'Laptop', categoria: 'technology', precio: 1000 },
          { id: 2, nombre: 'Mouse', categoria: 'technology', precio: 50 },
        ],
      };

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => mockProducts,
      });

      const result = await getAllProducts({ category: 'technology' });

      expect(result).toHaveLength(2);
      expect(result[0].nombre).toBe('Laptop');
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/cardsproductos',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({ 'Content-Type': 'application/json' }),
        })
      );
    });

    it('debe obtener un producto específico por ID', async () => {
      const mockProduct = {
        product: {
          id: 1,
          nombre: 'Laptop HP',
          precio: 1500,
          descripcion: 'Laptop de alto rendimiento',
        },
      };

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => mockProduct,
      });

      const result = await getProductById(1);

      expect(result.id).toBe(1);
      expect(result.nombre).toBe('Laptop HP');
      expect(global.fetch).toHaveBeenCalledWith('/api/products/1');
    });

    it('debe retornar array vacío en caso de error', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        json: async () => ({ error: 'Error de servidor' }),
      });

      const result = await getAllProducts({ category: 'technology' });
      expect(result).toEqual([]);
    });
  });

  describe('Tiendas Service', () => {
    it('debe obtener tiendas por categoría', async () => {
      const mockStores = {
        stores: [
          { id: 1, name: 'TechStore', categoria: 'technology' },
          { id: 2, name: 'GadgetShop', categoria: 'technology' },
        ],
      };

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => mockStores,
      });

      const result = await getStoresByCategory('technology');

      expect(result).toHaveLength(2);
      expect(result[0].name).toBe('TechStore');
      expect(global.fetch).toHaveBeenCalledWith('/api/tiendas?categoria=technology');
    });

    it('NO debe cachear tiendas en cliente (cache solo en servidor)', async () => {
      const mockTech = { stores: [{ id: 1, name: 'Tech' }] };
      const mockFashion = { stores: [{ id: 2, name: 'Fashion' }] };

      global.fetch = vi
        .fn()
        .mockResolvedValueOnce({
          ok: true,
          json: async () => mockTech,
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => mockFashion,
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => mockTech,
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => mockFashion,
        });

      // Primera categoría
      const tech1 = await getStoresByCategory('technology');
      expect(tech1[0].name).toBe('Tech');

      // Segunda categoría
      const fashion1 = await getStoresByCategory('fashion');
      expect(fashion1[0].name).toBe('Fashion');

      // Sin cache de cliente: repite fetch
      const tech2 = await getStoresByCategory('technology');
      const fashion2 = await getStoresByCategory('fashion');

      expect(global.fetch).toHaveBeenCalledTimes(4); // Sin cache de cliente
      expect(tech2).toEqual(tech1);
      expect(fashion2).toEqual(fashion1);
    });
  });

  describe('Error Handling', () => {
    it('debe manejar errores de red', async () => {
      global.fetch = vi.fn().mockRejectedValue(new Error('Network error'));

      const result = await getAllProducts({ category: 'technology' });
      expect(result).toEqual([]);
    });

    it('debe manejar respuestas malformadas', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ invalid: 'structure' }),
      });

      const result = await getAllProducts({ category: 'technology' });
      expect(result).toEqual([]);
    });

    it('debe retornar null cuando un producto no existe', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
      });

      const result = await getProductById(999);
      expect(result).toBeNull();
    });
  });
});
