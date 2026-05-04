/**
 * =========================================
 * SCRIPT: BUILD DE VIDEOS DE INTRO
 * =========================================
 *
 * Lee los videos fuente en `public/assets/intro/videos/source/` y genera
 * tres variantes de calidad por archivo:
 *   - ultra: calidad máxima para desktop/red rápida
 *   - high:  calidad intermedia para fallback visual sólido
 *   - low:   arranque rápido para red lenta o mobile limitado
 *
 * USO:
 *   node scripts/intro/build-intro-videos.js
 *   node scripts/intro/build-intro-videos.js --dry-run
 *   node scripts/intro/build-intro-videos.js --file=intro-main-desktop-source.mp4
 *
 * REQUISITO: ffmpeg instalado y disponible en PATH.
 *   - Windows: https://ffmpeg.org/download.html o `winget install ffmpeg`
 *   - Mac:     `brew install ffmpeg`
 *   - Linux:   `apt install ffmpeg`
 *
 * PERFILES DE COMPRESIÓN:
 *   ultra → CRF 16, 1440p max, bitrate video ~8Mbps, audio 160kbps
 *   high  → CRF 23, 1080p max, bitrate video ~3Mbps, audio 128kbps
 *   low   → CRF 32, 720p max, bitrate video ~800kbps, audio 64kbps
 */

import { execSync, spawnSync } from 'child_process';
import { existsSync, readdirSync, statSync, mkdirSync } from 'fs';
import { join, basename, dirname } from 'path';
import { fileURLToPath } from 'url';

// ─── Rutas base ───────────────────────────────────────────────────────────────

const __dirname = dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = join(__dirname, '..', '..');
const SOURCE_DIR  = join(PROJECT_ROOT, 'public', 'assets', 'intro', 'videos', 'source');
const ULTRA_DIR   = join(PROJECT_ROOT, 'public', 'assets', 'intro', 'videos', 'ultra');
const HIGH_DIR    = join(PROJECT_ROOT, 'public', 'assets', 'intro', 'videos', 'high');
const LOW_DIR     = join(PROJECT_ROOT, 'public', 'assets', 'intro', 'videos', 'low');

// ─── Perfiles ─────────────────────────────────────────────────────────────────

const PROFILES = {
  ultra: {
    dir: ULTRA_DIR,
    suffix: 'ultra',
    flags: [
      '-c:v', 'libx264',
      '-crf', '16',
      '-preset', 'slow',
      '-vf', 'scale=trunc(min(iw\\,2560)/2)*2:-2',
      '-b:v', '8000k',
      '-maxrate', '10000k',
      '-bufsize', '16000k',
      '-c:a', 'aac',
      '-b:a', '160k',
      '-movflags', '+faststart',
    ],
  },
  high: {
    dir: HIGH_DIR,
    suffix: 'high',
    flags: [
      '-c:v', 'libx264',
      '-crf', '23',
      '-preset', 'slow',
      '-vf', 'scale=trunc(min(iw\\,1920)/2)*2:-2',
      '-b:v', '3000k',
      '-maxrate', '3500k',
      '-bufsize', '6000k',
      '-c:a', 'aac',
      '-b:a', '128k',
      '-movflags', '+faststart',
    ],
  },
  low: {
    dir: LOW_DIR,
    suffix: 'low',
    flags: [
      '-c:v', 'libx264',
      '-crf', '32',
      '-preset', 'fast',
      '-vf', 'scale=trunc(min(iw\\,1280)/2)*2:-2',
      '-b:v', '800k',
      '-maxrate', '1000k',
      '-bufsize', '2000k',
      '-c:a', 'aac',
      '-b:a', '64k',
      '-movflags', '+faststart',
    ],
  },
};

// ─── Args ─────────────────────────────────────────────────────────────────────

const args = process.argv.slice(2).reduce((acc, arg) => {
  const [key, value] = arg.split('=');
  acc[key.replace(/^--/, '')] = value ?? true;
  return acc;
}, {});

const DRY_RUN     = args['dry-run'] === true || args['dry-run'] === 'true';
const FILE_FILTER = args['file'] || null;

// ─── Utilidades ───────────────────────────────────────────────────────────────

/**
 * Formatea bytes a unidad legible (KB / MB).
 * @param {number} bytes
 * @returns {string}
 */
function formatSize(bytes) {
  if (bytes >= 1_000_000) return `${(bytes / 1_000_000).toFixed(2)} MB`;
  return `${(bytes / 1_000).toFixed(1)} KB`;
}

/**
 * Construye el nombre de salida reemplazando el sufijo "source" por el perfil.
 * Ej: intro-main-desktop-source.mp4 → intro-main-desktop-high.mp4
 * @param {string} sourceFilename
 * @param {'ultra'|'high'|'low'} profile
 * @returns {string}
 */
function buildOutputName(sourceFilename, profile) {
  return sourceFilename.replace(/-source\.mp4$/, `-${profile}.mp4`);
}

// ─── Verificación de ffmpeg ────────────────────────────────────────────────────

function checkFfmpeg() {
  const result = spawnSync('ffmpeg', ['-version'], { encoding: 'utf8' });
  if (result.error || result.status !== 0) {
    console.error('');
    console.error('❌ ffmpeg no está instalado o no está en PATH.');
    console.error('   Instálalo antes de ejecutar este script:');
    console.error('   - Windows: winget install ffmpeg');
    console.error('   - Mac:     brew install ffmpeg');
    console.error('   - Linux:   sudo apt install ffmpeg');
    console.error('');
    process.exit(1);
  }
}

// ─── Compresión ───────────────────────────────────────────────────────────────

/**
 * Comprime un video fuente con el perfil dado.
 * @param {string} sourcePath  Ruta absoluta del archivo fuente
 * @param {string} outputPath  Ruta absoluta del archivo de salida
 * @param {'ultra'|'high'|'low'} profileName
 * @returns {{ ok: boolean, sourceSize: number, outputSize: number }}
 */
function compressVideo(sourcePath, outputPath, profileName) {
  const profile = PROFILES[profileName];
  const sourceSize = statSync(sourcePath).size;

  const ffmpegArgs = [
    '-y',           // sobreescribir sin preguntar
    '-i', sourcePath,
    ...profile.flags,
    outputPath,
  ];

  if (DRY_RUN) {
    console.log(`  [dry-run] ffmpeg ${ffmpegArgs.join(' ')}`);
    return { ok: true, sourceSize, outputSize: 0 };
  }

  const result = spawnSync('ffmpeg', ffmpegArgs, { encoding: 'utf8', stdio: 'pipe' });

  if (result.status !== 0) {
    console.error(`  ❌ Error al comprimir con perfil ${profileName}:`);
    console.error(result.stderr?.slice(-500) ?? 'Sin detalle');
    return { ok: false, sourceSize, outputSize: 0 };
  }

  const outputSize = statSync(outputPath).size;
  return { ok: true, sourceSize, outputSize };
}

// ─── Main ─────────────────────────────────────────────────────────────────────

function main() {
  console.log('');
  console.log('🎬 BUILD INTRO VIDEOS');
  console.log('─────────────────────────────────────────');
  if (DRY_RUN) console.log('⚠️  Modo DRY-RUN: no se generarán archivos');
  console.log('');

  // Verificar ffmpeg (se omite en dry-run para facilitar CI sin ffmpeg)
  if (!DRY_RUN) checkFfmpeg();

  // Verificar carpeta fuente
  if (!existsSync(SOURCE_DIR)) {
    console.error(`❌ Carpeta fuente no encontrada: ${SOURCE_DIR}`);
    process.exit(1);
  }

  // Crear carpetas de salida
  if (!DRY_RUN) {
    mkdirSync(ULTRA_DIR, { recursive: true });
    mkdirSync(HIGH_DIR, { recursive: true });
    mkdirSync(LOW_DIR,  { recursive: true });
  }

  // Leer archivos fuente
  const allFiles = readdirSync(SOURCE_DIR).filter(
    (f) => f.endsWith('-source.mp4')
  );

  const files = FILE_FILTER
    ? allFiles.filter((f) => f === FILE_FILTER)
    : allFiles;

  if (files.length === 0) {
    console.warn('⚠️  No se encontraron archivos *-source.mp4 en la carpeta fuente.');
    console.warn(`   Ruta revisada: ${SOURCE_DIR}`);
    console.warn('   Coloca los videos originales con el nombre:');
    console.warn('   - intro-main-desktop-source.mp4');
    console.warn('   - intro-main-mobile-source.mp4');
    console.log('');
    process.exit(0);
  }

  console.log(`📂 Fuente: ${SOURCE_DIR}`);
  console.log(`📁 Archivos encontrados: ${files.length}`);
  console.log('');

  // ─── Resumen de resultados ────────────────────────────────────────────────

  const report = [];

  for (const file of files) {
    const sourcePath = join(SOURCE_DIR, file);
    const sourceSize = statSync(sourcePath).size;

    console.log(`▶ ${file} (${formatSize(sourceSize)})`);

    // Verificar que no se modifica el fuente
    const sourceSizeAfter = statSync(sourcePath).size;
    if (sourceSizeAfter !== sourceSize) {
      console.error('  ❌ El archivo fuente fue modificado. Abortando.');
      process.exit(1);
    }

    for (const profileName of ['ultra', 'high', 'low']) {
      const profile = PROFILES[profileName];
      const outputName = buildOutputName(file, profileName);
      const outputPath = join(profile.dir, outputName);

      process.stdout.write(`  → ${profileName.padEnd(4)} ${outputName} ... `);

      const { ok, outputSize } = compressVideo(sourcePath, outputPath, profileName);

      if (ok && !DRY_RUN) {
        const ratio = ((1 - outputSize / sourceSize) * 100).toFixed(1);
        console.log(`✅ ${formatSize(outputSize)} (reducción ${ratio}%)`);
        report.push({ file, profile: profileName, outputSize, sourceSize, ratio });
      } else if (DRY_RUN) {
        console.log('(dry-run)');
        report.push({ file, profile: profileName, outputSize: 0, sourceSize, ratio: 'N/A' });
      } else {
        console.log('❌ FALLÓ');
      }
    }

    console.log('');
  }

  // ─── Tabla de resumen ─────────────────────────────────────────────────────

  if (!DRY_RUN && report.length > 0) {
    console.log('─────────────────────────────────────────');
    console.log('📊 RESUMEN');
    console.log('─────────────────────────────────────────');
    console.log('Archivo                                Perfil  Tamaño        Reducción');
    console.log('─────────────────────────────────────────────────────────────────────');
    for (const r of report) {
      const outputName = buildOutputName(r.file, r.profile);
      console.log(
        `${outputName.padEnd(40)} ${r.profile.padEnd(7)} ${formatSize(r.outputSize).padEnd(13)} ${r.ratio}%`
      );
    }
    console.log('');
  }

  console.log('✅ Build finalizado.');
  console.log('');
}

main();
