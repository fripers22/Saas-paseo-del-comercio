/**
 * Test de validación de nuevos tamaños de imagen R2 Transform
 * FASE 1 del plan de optimización
 * @see .github/tasks/PLAN-IMG-OPTIMIZATION-BY-CONTAINER.md
 */

import { describe, it, expect } from 'vitest';
import { buildImageUrl } from '../src/shared/utils/imageTransform';

describe('imageTransform - Nuevos tamaños FASE 1', () => {
  const testImageUrl = 'https://img.paseodelcomercio.com/test/product.jpg';
  const expectedBase = 'https://images.paseodelcomercio.com/test/product.jpg';

  describe('Iconos y miniaturas muy pequeñas', () => {
    it('micro (40px q=90) - Footer icons', () => {
      const url = buildImageUrl(testImageUrl, 'micro');
      expect(url).toBe(`${expectedBase}?w=40&h=40&q=90&f=webp&fit=cover`);
    });

    it('tiny (80px q=90) - Search results', () => {
      const url = buildImageUrl(testImageUrl, 'tiny');
      expect(url).toBe(`${expectedBase}?w=80&h=80&q=90&f=webp&fit=cover`);
    });

    it('icon (120px q=92) - Store logos mini', () => {
      const url = buildImageUrl(testImageUrl, 'icon');
      expect(url).toBe(`${expectedBase}?w=120&h=120&q=92&f=webp&fit=cover`);
    });
  });

  describe('Cards pequeñas y medianas', () => {
    it('xsmall (180px q=92) - Store stand logos', () => {
      const url = buildImageUrl(testImageUrl, 'xsmall');
      expect(url).toBe(`${expectedBase}?w=180&h=180&q=92&f=webp&fit=cover`);
    });

    it('small (240px q=92) - PlazaCards Home', () => {
      const url = buildImageUrl(testImageUrl, 'small');
      expect(url).toBe(`${expectedBase}?w=240&h=240&q=92&f=webp&fit=cover`);
    });

    it('card (320px q=92) - Product/Store cards', () => {
      const url = buildImageUrl(testImageUrl, 'card');
      expect(url).toBe(`${expectedBase}?w=320&h=320&q=92&f=webp&fit=cover`);
    });
  });

  describe('Imágenes medianas', () => {
    it('medium (400px q=92) - Sliders, previews [DEFAULT]', () => {
      const url = buildImageUrl(testImageUrl, 'medium');
      expect(url).toBe(`${expectedBase}?w=400&h=400&q=92&f=webp&fit=cover`);
    });

    it('mdlarge (600px q=95) - Product modals', () => {
      const url = buildImageUrl(testImageUrl, 'mdlarge');
      expect(url).toBe(`${expectedBase}?w=600&h=600&q=95&f=webp&fit=cover`);
    });
  });

  describe('Imágenes grandes', () => {
    it('large (800px q=95) - Galería principal', () => {
      const url = buildImageUrl(testImageUrl, 'large');
      expect(url).toBe(`${expectedBase}?w=800&h=800&q=95&f=webp&fit=cover`);
    });

    it('xlarge (1000px q=95) - Review modals', () => {
      const url = buildImageUrl(testImageUrl, 'xlarge');
      expect(url).toBe(`${expectedBase}?w=1000&h=1000&q=95&f=webp&fit=cover`);
    });

    it('xxlarge (1200px q=95) - Organization banners', () => {
      const url = buildImageUrl(testImageUrl, 'xxlarge');
      expect(url).toBe(`${expectedBase}?w=1200&h=1200&q=95&f=webp&fit=cover`);
    });
  });

  describe('Compatibilidad backward (DEPRECATED)', () => {
    it('thumb alias -> small (240px)', () => {
      const url = buildImageUrl(testImageUrl, 'thumb');
      expect(url).toBe(`${expectedBase}?w=240&h=240&q=92&f=webp&fit=cover`);
    });

    it('md alias -> medium (400px)', () => {
      const url = buildImageUrl(testImageUrl, 'md');
      expect(url).toBe(`${expectedBase}?w=400&h=400&q=92&f=webp&fit=cover`);
    });

    it('lg alias -> large (800px)', () => {
      const url = buildImageUrl(testImageUrl, 'lg');
      expect(url).toBe(`${expectedBase}?w=800&h=800&q=95&f=webp&fit=cover`);
    });
  });

  describe('Sin transform', () => {
    it('original - no aplica transform', () => {
      const url = buildImageUrl(testImageUrl, 'original');
      // Debe retornar URL original sin cambiar dominio
      expect(url).toBe(testImageUrl);
    });

    it('full alias - no aplica transform', () => {
      const url = buildImageUrl(testImageUrl, 'full');
      // Debe retornar URL original sin cambiar dominio
      expect(url).toBe(testImageUrl);
    });
  });

  describe('Manejo de objetos con url_imagen', () => {
    it('procesa objeto con url_imagen correctamente', () => {
      const imageData = { url_imagen: testImageUrl };
      const url = buildImageUrl(imageData, 'card');
      expect(url).toBe(`${expectedBase}?w=320&h=320&q=92&f=webp&fit=cover`);
    });

    it('fallback a url_large cuando no hay url_imagen', () => {
      const imageData = { url_large: testImageUrl };
      const url = buildImageUrl(imageData, 'icon');
      expect(url).toBe(`${expectedBase}?w=120&h=120&q=92&f=webp&fit=cover`);
    });
  });

  describe('Mejoras de calidad vs configuración anterior', () => {
    it('micro/tiny/icon incrementan calidad de q=80 a q=90-92', () => {
      const urlMicro = buildImageUrl(testImageUrl, 'micro');
      expect(urlMicro).toContain('q=90');
      
      const urlIcon = buildImageUrl(testImageUrl, 'icon');
      expect(urlIcon).toContain('q=92');
    });

    it('large incrementa calidad de q=90 a q=95', () => {
      const url = buildImageUrl(testImageUrl, 'large');
      expect(url).toContain('q=95');
    });

    it('medium reduce tamaño de 800px a 400px (mejora bandwidth)', () => {
      const url = buildImageUrl(testImageUrl, 'medium');
      expect(url).toContain('w=400&h=400');
    });
  });
});
