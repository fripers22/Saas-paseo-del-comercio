import { mkdirSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import sharp from 'sharp';

const DEFAULT_QUALITY = 72;

const IMAGE_PLAN = [
  {
    input: 'public/assets/intro/images-fallback/desktop/intro-scene-01-desktop.png',
    output: 'public/assets/intro/images-fallback/desktop/intro-scene-01-desktop.webp',
    maxWidth: 1920,
  },
  {
    input: 'public/assets/intro/images-fallback/desktop/intro-scene-02-desktop.png',
    output: 'public/assets/intro/images-fallback/desktop/intro-scene-02-desktop.webp',
    maxWidth: 1920,
  },
  {
    input: 'public/assets/intro/images-fallback/mobile/intro-scene-01-mobile.png',
    output: 'public/assets/intro/images-fallback/mobile/intro-scene-01-mobile.webp',
    maxWidth: 1080,
  },
  {
    input: 'public/assets/intro/images-fallback/mobile/intro-scene-02-mobile.png',
    output: 'public/assets/intro/images-fallback/mobile/intro-scene-02-mobile.webp',
    maxWidth: 1080,
  },
];

const parseArgs = () => {
  const args = process.argv.slice(2);
  return {
    dryRun: args.includes('--dry-run'),
    quality: Number(args.find((arg) => arg.startsWith('--quality='))?.split('=')[1] || DEFAULT_QUALITY),
  };
};

const formatBytes = (bytes) => {
  if (bytes >= 1_000_000) return `${(bytes / 1_000_000).toFixed(2)} MB`;
  if (bytes >= 1_000) return `${(bytes / 1_000).toFixed(1)} KB`;
  return `${bytes} B`;
};

const main = async () => {
  const { dryRun, quality } = parseArgs();

  if (!Number.isFinite(quality) || quality < 1 || quality > 100) {
    throw new Error('Parametro --quality invalido. Usa un valor entre 1 y 100.');
  }

  console.log('');
  console.log('Optimizar fallback intro (PNG -> WEBP)');
  console.log('--------------------------------------');
  console.log(`Calidad WEBP: ${quality}`);
  if (dryRun) console.log('Modo DRY-RUN: no se escribiran archivos.');
  console.log('');

  let totalBefore = 0;
  let totalAfter = 0;

  for (const item of IMAGE_PLAN) {
    const inputPath = resolve(item.input);
    const outputPath = resolve(item.output);
    const sourceStats = statSync(inputPath);
    totalBefore += sourceStats.size;

    const transformer = sharp(inputPath)
      .rotate()
      .resize({ width: item.maxWidth, withoutEnlargement: true, fit: 'inside' })
      .webp({ quality, effort: 5 });

    if (!dryRun) {
      mkdirSync(dirname(outputPath), { recursive: true });
      await transformer.toFile(outputPath);
      const targetStats = statSync(outputPath);
      totalAfter += targetStats.size;

      const reduction = ((1 - targetStats.size / sourceStats.size) * 100).toFixed(1);
      console.log(`${item.output} -> ${formatBytes(targetStats.size)} (antes ${formatBytes(sourceStats.size)}, reduccion ${reduction}%)`);
    } else {
      const { size, width, height } = await transformer.toBuffer({ resolveWithObject: true });
      totalAfter += size;
      const reduction = ((1 - size / sourceStats.size) * 100).toFixed(1);
      console.log(`${item.output} [preview ${width}x${height}] -> ${formatBytes(size)} (antes ${formatBytes(sourceStats.size)}, reduccion ${reduction}%)`);
    }
  }

  const globalReduction = ((1 - totalAfter / totalBefore) * 100).toFixed(1);
  console.log('');
  console.log(`TOTAL antes: ${formatBytes(totalBefore)}`);
  console.log(`TOTAL despues: ${formatBytes(totalAfter)}`);
  console.log(`REDUCCION total: ${globalReduction}%`);
  console.log('');
};

main().catch((error) => {
  console.error('Error optimizando imagenes fallback:', error.message);
  process.exit(1);
});
