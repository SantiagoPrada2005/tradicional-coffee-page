import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const IMAGES_DIR = path.resolve('public/images');

// Mapping of custom normalized output names if needed
const NAME_MAP = {
  'latte-pequeño.jpeg': 'latte-pequeno.webp',
  'frappe-oreo -fondoblanco.jpeg': 'frappe-oreo-fondoblanco.webp',
  'frappe-techai.jpeg': 'frappe-te-chai.webp',
};

// Responsive variants generated alongside base files (used via <picture> srcSet/sizes)
const RESPONSIVE_VARIANTS = {
  'frappehero.webp': { widths: [440, 840], webpQuality: 78, avifQuality: 58 },
  'frappe-3d.webp': { widths: [448, 640], webpQuality: 76, avifQuality: 56 },
  'fondo-hero.webp': { widths: [768, 1536], webpQuality: 70, avifQuality: 50 },
  'frappe-oreo.webp': { widths: [400, 800], webpQuality: 74, avifQuality: 55 },
  'torta.webp': { widths: [400, 800], webpQuality: 74, avifQuality: 55 },
  'latte-frio.webp': { widths: [400, 800], webpQuality: 74, avifQuality: 55 },
  'chocolatemars.webp': { widths: [400, 800], webpQuality: 74, avifQuality: 55 },
  'limonada-cereza.webp': { widths: [400, 800], webpQuality: 74, avifQuality: 55 },
};

const GENERATED_VARIANT_RE = /-\d+w\.(webp|avif)$/i;

/**
 * Packs an array of { width, height, pngBuffer } entries into a standard ICO buffer.
 */
function buildIco(entries) {
  const headerSize = 6;
  const dirEntrySize = 16;
  const dirSize = dirEntrySize * entries.length;
  let offset = headerSize + dirSize;

  const header = Buffer.alloc(headerSize);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type = 1 (ICO)
  header.writeUInt16LE(entries.length, 4);

  const dirBuffers = [];
  const dataBuffers = [];

  for (const { width, height, pngBuffer } of entries) {
    const dir = Buffer.alloc(dirEntrySize);
    dir.writeUInt8(width >= 256 ? 0 : width, 0);
    dir.writeUInt8(height >= 256 ? 0 : height, 1);
    dir.writeUInt8(0, 2); // color palette
    dir.writeUInt8(0, 3); // reserved
    dir.writeUInt16LE(1, 4); // planes
    dir.writeUInt16LE(32, 6); // bits per pixel
    dir.writeUInt32LE(pngBuffer.length, 8);
    dir.writeUInt32LE(offset, 12);
    dirBuffers.push(dir);
    dataBuffers.push(pngBuffer);
    offset += pngBuffer.length;
  }

  return Buffer.concat([header, ...dirBuffers, ...dataBuffers]);
}

async function optimizeFavicon() {
  const faviconPath = path.resolve('public/favicon.ico');
  if (!fs.existsSync(faviconPath)) return;

  const raw = fs.readFileSync(faviconPath);
  if (raw.length <= 10 * 1024) {
    console.log(`✓ public/favicon.ico already compact (${(raw.length / 1024).toFixed(1)} KB)`);
    return;
  }

  const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const pngStart = raw.indexOf(pngSignature);
  const sourceInput = pngStart !== -1 ? raw.subarray(pngStart) : path.resolve('public/images/logo.webp');

  const sizes = [16, 32];
  const entries = await Promise.all(
    sizes.map(async (size) => {
      const pngBuffer = await sharp(sourceInput)
        .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png({ compressionLevel: 9, palette: true })
        .toBuffer();
      return { width: size, height: size, pngBuffer };
    })
  );

  const icoBuffer = buildIco(entries);
  const tmpPath = `${faviconPath}.tmp`;
  fs.writeFileSync(tmpPath, icoBuffer);
  fs.renameSync(tmpPath, faviconPath);
  console.log(
    `✓ public/favicon.ico | ${(raw.length / 1024).toFixed(1)} KB -> ${(icoBuffer.length / 1024).toFixed(1)} KB (-${(((raw.length - icoBuffer.length) / raw.length) * 100).toFixed(1)}%)`
  );
}

async function generateResponsiveVariants(sourcePath, fileName) {
  const config = RESPONSIVE_VARIANTS[fileName];
  if (!config) return;

  const dirName = path.dirname(sourcePath);
  const baseName = path.parse(fileName).name;
  const meta = await sharp(sourcePath).metadata();

  for (const width of config.widths) {
    const targetWidth = meta.width && meta.width < width ? meta.width : width;

    const webpOut = path.join(dirName, `${baseName}-${width}w.webp`);
    const avifOut = path.join(dirName, `${baseName}-${width}w.avif`);

    const webpBuf = await sharp(sourcePath)
      .resize({ width: targetWidth, withoutEnlargement: true })
      .webp({ quality: config.webpQuality, effort: 6 })
      .toBuffer();
    fs.writeFileSync(webpOut, webpBuf);

    const avifBuf = await sharp(sourcePath)
      .resize({ width: targetWidth, withoutEnlargement: true })
      .avif({ quality: config.avifQuality, effort: 6 })
      .toBuffer();
    fs.writeFileSync(avifOut, avifBuf);

    console.log(
      `  ↳ ${baseName}-${width}w: webp ${(webpBuf.length / 1024).toFixed(1)} KB | avif ${(avifBuf.length / 1024).toFixed(1)} KB`
    );
  }
}

async function optimizeImage(filePath, relativePath) {
  const ext = path.extname(filePath).toLowerCase();
  const fileName = path.basename(filePath);
  if (!['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) return null;
  if (GENERATED_VARIANT_RE.test(fileName) || fileName.startsWith('og-tradicional-coffee')) return null;

  const dirName = path.dirname(filePath);
  
  let targetName = NAME_MAP[fileName] || `${path.parse(fileName).name}.webp`;
  const targetPath = path.join(dirName, targetName);

  const initialStat = fs.statSync(filePath);
  const initialSize = initialStat.size;

  const image = sharp(filePath);
  const metadata = await image.metadata();

  // Determine max width based on usage
  let maxWidth = 800; // default for product cards
  let quality = 80;

  if (fileName.includes('fondo-hero')) {
    maxWidth = 1600;
    quality = 80;
  } else if (fileName.includes('hero') || fileName.includes('3d')) {
    maxWidth = 1200;
    quality = 82;
  } else if (fileName.includes('logo')) {
    maxWidth = 500;
    quality = 90;
  }

  const isAlreadyOptimalWebp =
    ext === '.webp' &&
    filePath === targetPath &&
    (!metadata.width || metadata.width <= maxWidth);

  if (!isAlreadyOptimalWebp) {
    let transform = image.rotate(); // auto-rotate based on EXIF

    if (metadata.width && metadata.width > maxWidth) {
      transform = transform.resize({ width: maxWidth, withoutEnlargement: true });
    }

    // Convert to webp
    const buffer = await transform
      .webp({ quality, effort: 6 })
      .toBuffer();

    // Only replace same-format webp if it actually saved bytes or was resized
    if (ext !== '.webp' || (metadata.width && metadata.width > maxWidth) || buffer.length < initialSize) {
      const tempPath = targetPath + '.tmp';
      fs.writeFileSync(tempPath, buffer);

      if (filePath !== targetPath && fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      fs.renameSync(tempPath, targetPath);
    }
  }

  if (dirName === IMAGES_DIR) {
    await generateResponsiveVariants(targetPath, targetName);
  }

  const finalStat = fs.statSync(targetPath);
  const finalSize = finalStat.size;

  return {
    source: relativePath,
    target: path.relative(IMAGES_DIR, targetPath),
    initialSize,
    finalSize,
    reduction: (((initialSize - finalSize) / initialSize) * 100).toFixed(1)
  };
}

async function run() {
  console.log('🚀 Starting image optimization in', IMAGES_DIR);
  await optimizeFavicon();

  function getAllFiles(dir, fileList = []) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
      if (file.startsWith('.') || file.endsWith('.tmp')) continue;
      const fullPath = path.join(dir, file);
      if (fs.statSync(fullPath).isDirectory()) {
        getAllFiles(fullPath, fileList);
      } else {
        fileList.push(fullPath);
      }
    }
    return fileList;
  }

  const allFiles = getAllFiles(IMAGES_DIR);
  let totalInitial = 0;
  let totalFinal = 0;
  const results = [];

  for (const file of allFiles) {
    const rel = path.relative(IMAGES_DIR, file);
    try {
      const result = await optimizeImage(file, rel);
      if (result) {
        results.push(result);
        totalInitial += result.initialSize;
        totalFinal += result.finalSize;
        console.log(
          `✓ ${result.source.padEnd(35)} -> ${result.target.padEnd(30)} | ${(result.initialSize / 1024).toFixed(1)} KB -> ${(result.finalSize / 1024).toFixed(1)} KB (-${result.reduction}%)`
        );
      }
    } catch (err) {
      console.error(`✗ Error processing ${rel}:`, err.message);
    }
  }

  console.log('\n=======================================');
  console.log(`🎉 Optimization Complete!`);
  console.log(`Original total size: ${(totalInitial / (1024 * 1024)).toFixed(2)} MB`);
  console.log(`Optimized total size: ${(totalFinal / (1024 * 1024)).toFixed(2)} MB`);
  console.log(`Total space saved:    ${(((totalInitial - totalFinal) / totalInitial) * 100).toFixed(1)}%`);
  console.log('=======================================\n');
}

run();
