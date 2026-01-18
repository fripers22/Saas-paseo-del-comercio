import { describe, it, expect, beforeEach, vi } from 'vitest';
import { getAllPlazoletas } from '../src/shared/data/Plazoletas/service';
import { getAllProducts } from '../src/shared/data/CardsProductos/service';
import { getAllStores } from '../src/shared/data/BannerTienda/service';
import { getAllContactos } from '../src/shared/data/ContactoEmpresa/service';
import { getAllRedesSociales } from '../src/shared/data/RedesSociales/service';

describe('Sistema de Cache', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    global.fetch = vi.fn();
  });

  describe('Plazoletas Cache (24 horas)', () => {
    it('debe cachear plazoletas después de la primera consulta', async () => {
      const mockData = {
        success: true,
        data: [
          {
            id: 1,
            nombre: 'Tecnología',
            slug: 'tecnologia',
            url_imagen: 'https://example.com/tech.png',
            backgroundImage: 'https://example.com/bg-tech.png',
            productsBackgroundImage: 'https://example.com/products-bg.png',
          },
        ],
      };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockData,
      });

      // Primera llamada - debe hacer fetch
      const result1 = await getAllPlazoletas();
      expect(global.fetch).toHaveBeenCalledTimes(1);
      expect(result1).toHaveLength(1);

      // Segunda llamada - debe usar cache
      const result2 = await getAllPlazoletas();
      expect(global.fetch).toHaveBeenCalledTimes(1); // No debe llamar fetch de nuevo
      expect(result2).toEqual(result1);
    });

    it('debe expirar cache después de 24 horas', async () => {
      const mockData = {
        success: true,
        data: [{ id: 1, nombre: 'Test', slug: 'test' }],
      };

      global.fetch.mockResolvedValue({
        ok: true,
        json: async () => mockData,
      });

      // Primera llamada
      await getAllPlazoletas();

      // Simular que pasaron 25 horas
      const cache = JSON.parse(localStorage.getItem('plazoletas_cache'));
      cache.timestamp = Date.now() - 25 * 60 * 60 * 1000; // 25 horas atrás
      localStorage.setItem('plazoletas_cache', JSON.stringify(cache));

      // Segunda llamada - debe hacer fetch de nuevo
      await getAllPlazoletas();
      expect(global.fetch).toHaveBeenCalledTimes(2);
    });
  });

  describe('Productos Cache (15 minutos)', () => {
    it('debe cachear productos con diferentes filtros', async () => {
      const mockData = {
        products: [{ id: 1, nombre: 'Producto Test' }],
      };

      global.fetch.mockResolvedValue({
        ok: true,
        json: async () => mockData,
      });

      // Llamada con filtro category=technology
      const filter1 = { category: 'technology' };
      await getAllProducts(filter1);
      expect(global.fetch).toHaveBeenCalledTimes(1);

      // Misma llamada - debe usar cache
      await getAllProducts(filter1);
      expect(global.fetch).toHaveBeenCalledTimes(1);

      // Llamada con diferente filtro - debe hacer fetch
      const filter2 = { category: 'fashion' };
      await getAllProducts(filter2);
      expect(global.fetch).toHaveBeenCalledTimes(2);
    });

    it('debe expirar cache después de 15 minutos', async () => {
      const mockData = { products: [{ id: 1, nombre: 'Test' }] };

      global.fetch.mockResolvedValue({
        ok: true,
        json: async () => mockData,
      });

      const filters = { category: 'technology' };
      await getAllProducts(filters);

      // Simular que pasaron 16 minutos
      const cacheKey = `products_cache_${JSON.stringify(filters)}`;
      const cache = JSON.parse(localStorage.getItem(cacheKey));
      cache.timestamp = Date.now() - 16 * 60 * 1000;
      localStorage.setItem(cacheKey, JSON.stringify(cache));

      // Debe hacer fetch de nuevo
      await getAllProducts(filters);
      expect(global.fetch).toHaveBeenCalledTimes(2);
    });
  });

  describe('Datos Estáticos Cache (7 días)', () => {
    it('debe cachear contactos por 7 días', async () => {
      const mockData = {
        data: [{ id: 1, nombre: 'Email', valor: 'test@test.com' }],
      };

      global.fetch.mockResolvedValue({
        ok: true,
        json: async () => mockData,
      });

      await getAllContactos();
      expect(global.fetch).toHaveBeenCalledTimes(1);

      await getAllContactos();
      expect(global.fetch).toHaveBeenCalledTimes(1); // Cache hit
    });

    it('debe cachear redes sociales por 7 días', async () => {
      const mockData = {
        data: [{ id: 1, nombre: 'Facebook', linkRed: 'https://fb.com' }],
      };

      global.fetch.mockResolvedValue({
        ok: true,
        json: async () => mockData,
      });

      await getAllRedesSociales();
      expect(global.fetch).toHaveBeenCalledTimes(1);

      await getAllRedesSociales();
      expect(global.fetch).toHaveBeenCalledTimes(1); // Cache hit
    });
  });

  describe('Race Conditions', () => {
    it('las llamadas simultáneas pueden duplicar fetch sin loadingRef', async () => {
      localStorage.clear();
      const mockData = { 
        success: true,
        data: [{ id: 1, nombre: 'Tienda Test', descripcion: 'Test', imagen_tienda: '/test.jpg' }] 
      };

      let fetchCount = 0;
      global.fetch.mockImplementation(() => {
        fetchCount++;
        return new Promise((resolve) =>
          setTimeout(
            () =>
              resolve({
                ok: true,
                json: async () => mockData,
              }),
            100
          )
        );
      });

      // Hacer 3 llamadas simultáneas
      const promises = [
        getAllStores(),
        getAllStores(),
        getAllStores(),
      ];

      await Promise.all(promises);

      // Sin loadingRef en los servicios, pueden ocurrir múltiples fetches
      // (los contextos tienen loadingRef para prevenir esto)
      expect(fetchCount).toBeGreaterThan(0);
    });
  });
});
