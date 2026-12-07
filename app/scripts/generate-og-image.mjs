/**
 * Genera la imagen Open Graph (1200x630 JPG) usada al compartir el sitio en
 * WhatsApp, Facebook, etc. Se usa JPG porque no todos los scrapers sociales
 * soportan WebP en og:image.
 *
 * Uso: node scripts/generate-og-image.mjs
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const img = (name) => path.join(root, 'public/images', name);

const WIDTH = 1200;
const HEIGHT = 630;

const background = await sharp(img('fondo-hero.webp'))
  .resize(WIDTH, HEIGHT, { fit: 'cover' })
  .modulate({ brightness: 0.45 })
  .toBuffer();

const product = await sharp(img('frappehero.webp'))
  .resize({ height: 580, fit: 'inside' })
  .toBuffer();
const { width: pw = 0, height: ph = 0 } = await sharp(product).metadata();

const title = Buffer.from(`
<svg width="${WIDTH}" height="${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
  <style>
    .t { font: italic 700 76px Georgia, serif; fill: #FFFFFF; }
    .s { font: 600 30px Helvetica, Arial, sans-serif; fill: #D4B88E; letter-spacing: 4px; }
  </style>
  <text x="80" y="270" class="t">Tradicional</text>
  <text x="80" y="355" class="t">Coffee</text>
  <text x="82" y="430" class="s">CAFETERÍA · ROLDANILLO</text>
</svg>`);

await sharp(background)
  .composite([
    { input: title, top: 0, left: 0 },
    { input: product, top: Math.round((HEIGHT - ph) / 2), left: WIDTH - pw - 90 },
  ])
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile(img('og-tradicional-coffee.jpg'));

console.log('✔ public/images/og-tradicional-coffee.jpg');
