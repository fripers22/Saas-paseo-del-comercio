import { describe, it, expect, beforeEach, vi } from 'vitest';
import { getAllPlazoletas } from '../src/shared/data/Plazoletas/service';

describe('Mapeo de Datos Backend → Frontend', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  describe('Plazoletas Mapping', () => {
    it('debe mapear correctamente url_imagen → iconoPlaza', async () => {
      const backendData = {
        success: true,
        data: [
          {
            id: 1,
            nombre: 'Tecnología',
            slug: 'tecnologia',
            descripcion: 'Plaza de tecnología',
            url_imagen: 'https://example.com/tech-icon.png',
            backgroundImage: 'https://example.com/tech-bg.png',
            productsBackgroundImage: 'https://example.com/products-bg.png',
          },
        ],
      };

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => backendData,
      });

      const result = await getAllPlazoletas();

      expect(result[0]).toEqual({
        id: 1,
        name: 'Tecnología',
        slug: 'tecnologia',
        description: 'Plaza de tecnología',
        iconoPlaza: 'https://example.com/tech-icon.png',
        imagenFondo: 'https://example.com/tech-bg.png',
        productsBackgroundImage: 'https://example.com/products-bg.png',
      });
    });

    it('debe usar fallbacks cuando faltan imágenes', async () => {
      const backendData = {
        success: true,
        data: [
          {
            id: 2,
            nombre: 'Moda',
            slug: 'moda',
            descripcion: '',
            url_imagen: null,
            backgroundImage: null,
            productsBackgroundImage: null,
          },
        ],
      };

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => backendData,
      });

      const result = await getAllPlazoletas();

      expect(result[0].iconoPlaza).toBe('/assets/IconsButtonsHome/default.avif');
      expect(result[0].imagenFondo).toBe('/assets/fondocards/default.avif');
      expect(result[0].productsBackgroundImage).toBe('');
    });

    it('debe manejar strings vacíos como fallback', async () => {
      const backendData = {
        success: true,
        data: [
          {
            id: 3,
            nombre: 'Test',
            slug: 'test',
            url_imagen: '',
            backgroundImage: '',
          },
        ],
      };

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => backendData,
      });

      const result = await getAllPlazoletas();

      expect(result[0].iconoPlaza).toBe('/assets/IconsButtonsHome/default.avif');
      expect(result[0].imagenFondo).toBe('/assets/fondocards/default.avif');
    });
  });

  describe('Estructura de Respuesta', () => {
    it('debe manejar respuesta vacía correctamente', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ success: true, data: [] }),
      });

      const result = await getAllPlazoletas();
      expect(result).toEqual([]);
    });

    it('debe retornar array vacío si la respuesta no es exitosa', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
      });

      const result = await getAllPlazoletas();
      expect(result).toEqual([]);
    });

    it('debe retornar array vacío si falta el campo data', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: false }),
      });

      const result = await getAllPlazoletas();
      expect(result).toEqual([]);
    });
  });

  describe('Consistencia de Datos', () => {
    it('debe mantener consistencia entre cache y API', async () => {
      const backendData = {
        success: true,
        data: [
          {
            id: 1,
            nombre: 'Test',
            slug: 'test',
            url_imagen: 'https://test.com/icon.png',
            backgroundImage: 'https://test.com/bg.png',
          },
        ],
      };

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => backendData,
      });

      // Primera llamada - API
      const result1 = await getAllPlazoletas();

      // Segunda llamada - Cache
      const result2 = await getAllPlazoletas();

      // Deben ser idénticos
      expect(result1).toEqual(result2);
      expect(result1[0].iconoPlaza).toBe('https://test.com/icon.png');
      expect(result2[0].iconoPlaza).toBe('https://test.com/icon.png');
    });
  });
});
