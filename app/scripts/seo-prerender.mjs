/**
 * Post-build SEO: genera HTML por ruta + JSON-LD + sitemap.xml.
 *
 * Cloudflare Pages sirve `dist/menu.html` en `/menu` (sin redirección por barra
 * final), así que cada ruta indexable recibe en el HTML inicial su propio
 * <title>, description, canonical, Open Graph y datos estructurados, sin que el
 * crawler (o el bot de WhatsApp/Facebook) tenga que ejecutar JavaScript.
 *
 * Fuentes de verdad: src/seo/route-meta.ts y src/data/business-profile.ts
 * (importados directamente como TypeScript gracias al type stripping de Node).
 *
 * Uso: se ejecuta automáticamente en `npm run build` (después de `vite build`).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { routeMeta } from '../src/seo/route-meta.ts';
import { structuredDataFor } from '../src/seo/structured-data.ts';
import { SITE_URL, businessProfile, fullAddress, localFaqs } from '../src/data/business-profile.ts';
import { exploreProducts } from '../src/data/products.ts';
import { orderProducts } from '../src/data/frappes.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const templatePath = path.join(dist, 'index.html');

const SEO_BLOCK = /<!-- seo:start -->[\s\S]*?<!-- seo:end -->/;
const ROOT_MOUNT = '<div id="root"></div>';

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const CATEGORY_LABELS = {
  frappe: 'Frappés',
  hot: 'Café Caliente',
  latte: 'Lattes',
  cold: 'Bebidas Frías',
  dessert: 'Delicias',
};

/** JSON seguro para incrustar en <script> (evita cierre prematuro con "</"). */
const safeJson = (data) => JSON.stringify(data).replace(/</g, '\\u003c');

const renderSeoBlock = (meta) => {
  const og = businessProfile.ogImage;
  const robots = meta.indexable ? 'index, follow, max-image-preview:large' : 'noindex, nofollow';
  const lines = [
    `<title>${escapeHtml(meta.title)}</title>`,
    `<meta name="description" content="${escapeHtml(meta.description)}" />`,
    `<link rel="canonical" href="${meta.canonical}" />`,
    `<meta name="robots" content="${robots}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:locale" content="es_CO" />`,
    `<meta property="og:site_name" content="${escapeHtml(businessProfile.name)}" />`,
    `<meta property="og:url" content="${meta.canonical}" />`,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
    `<meta property="og:image" content="${og.url}" />`,
    `<meta property="og:image:width" content="${og.width}" />`,
    `<meta property="og:image:height" content="${og.height}" />`,
    `<meta property="og:image:alt" content="${escapeHtml(og.alt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`,
    `<meta name="twitter:image" content="${og.url}" />`,
    `<script type="application/ld+json">${safeJson(structuredDataFor(meta.path))}</script>`,
  ];
  // LCP: solo el home muestra la imagen del hero en el primer viewport (variantes responsivas AVIF).
  if (meta.path === '/') {
    lines.push(
      '<link rel="preload" as="image" type="image/avif" imagesrcset="/images/frappehero-440w.avif 440w, /images/frappehero-840w.avif 840w" imagesizes="(max-width: 767px) 220px, 420px" fetchpriority="high" />'
    );
  }
  return `<!-- seo:start -->\n    ${lines.join('\n    ')}\n    <!-- seo:end -->`;
};

const renderNavHeader = () => `
  <header class="max-w-5xl mx-auto px-6 py-6 flex items-center justify-between border-b border-white/10">
    <a href="/" class="font-bold uppercase tracking-widest text-[#F4EDDF]">${escapeHtml(businessProfile.name)}</a>
    <nav aria-label="Navegación principal" class="flex gap-6 text-sm text-[#D4B88E]">
      <a href="/">Inicio</a>
      <a href="/menu">Menú</a>
      <a href="/order">Pedir a domicilio</a>
    </nav>
  </header>`;

const renderFooter = () => `
  <footer class="max-w-5xl mx-auto px-6 py-8 border-t border-white/10 text-sm text-white/70">
    <p>${escapeHtml(businessProfile.name)} · ${escapeHtml(fullAddress())} (${escapeHtml(businessProfile.address.reference)})</p>
    <p>Horario: ${escapeHtml(businessProfile.hours.display)} · Teléfono / WhatsApp: ${escapeHtml(businessProfile.phone.display)}</p>
  </footer>`;

const renderProductArticle = (product, includeAnchor = false) => `
  <article${includeAnchor ? ` id="prod-${escapeHtml(product.id)}"` : ''} class="py-4 border-b border-white/10">
    ${product.image ? `<img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.alt || product.name)}" width="160" height="192" loading="lazy" />` : ''}
    <h3>${escapeHtml(product.name)} — ${escapeHtml(product.price)}</h3>
    <p>${escapeHtml(product.description)}</p>
  </article>`;

const renderHomeBody = () => {
  const faqHtml = localFaqs
    .map(
      (faq) => `
      <details open>
        <summary>${escapeHtml(faq.question)}</summary>
        <p>${escapeHtml(faq.answer)}</p>
      </details>`,
    )
    .join('\n');

  return `
  <main class="max-w-5xl mx-auto px-6 py-12 space-y-8">
    <section>
      <p>Roldanillo · Pueblo Mágico, ${escapeHtml(businessProfile.address.region)}</p>
      <h1>Cafetería y frappés en Roldanillo — ${escapeHtml(businessProfile.name)}</h1>
      <picture>
        <source type="image/avif" srcset="/images/frappehero-440w.avif 440w, /images/frappehero-840w.avif 840w" sizes="(max-width: 767px) 220px, 420px" />
        <source type="image/webp" srcset="/images/frappehero-440w.webp 440w, /images/frappehero-840w.webp 840w" sizes="(max-width: 767px) 220px, 420px" />
        <img src="/images/frappehero-840w.webp" alt="Frappé Oreo de Tradicional Coffee en Roldanillo Pueblo Mágico" width="420" height="562" fetchpriority="high" decoding="async" />
      </picture>
      <p>Tu parada obligada si visitas Roldanillo Pueblo Mágico. Disfruta frappés (Oreo, Nutella, Milo, mocca, té chai), café de origen, lattes fríos y postres frente al ${escapeHtml(businessProfile.address.reference)}.</p>
      <p><a href="/menu">Ver menú digital con precios</a> · <a href="/order">Pedir a domicilio o para recoger</a></p>
    </section>
    <section>
      <h2>Qué hacer y dónde tomar café en Roldanillo Pueblo Mágico</h2>
      <p>Estamos en ${escapeHtml(fullAddress())}, ${escapeHtml(businessProfile.address.reference)}: el punto ideal después de recorrer el Parque Central, el Museo Rayo o volar en parapente en Roldanillo. Abrimos ${escapeHtml(businessProfile.hours.display.toLowerCase())}.</p>
    </section>
    <section>
      <h2>Preguntas frecuentes</h2>
      ${faqHtml}
    </section>
  </main>`;
};

const renderMenuBody = () => {
  const sectionsHtml = Object.entries(CATEGORY_LABELS)
    .map(([categoryKey, label]) => {
      const items = exploreProducts.filter((p) => p.category === categoryKey);
      if (items.length === 0) return '';
      return `
      <section>
        <h2>${escapeHtml(label)}</h2>
        ${items.map((item) => renderProductArticle(item, true)).join('\n')}
      </section>`;
    })
    .join('\n');

  return `
  <main class="max-w-5xl mx-auto px-6 py-12 space-y-8">
    <h1>Café y Frappés en Roldanillo — Menú Digital ${escapeHtml(businessProfile.name)}</h1>
    <p>Carta completa con precios en el Parque Central de Roldanillo Pueblo Mágico, Valle del Cauca: frappés, café caliente de especialidad, lattes fríos, limonadas y postres para tu visita o domicilio.</p>
    <p><a href="/order">Armar pedido a domicilio</a> · <a href="/">Volver al inicio</a></p>
    ${sectionsHtml}
  </main>`;
};

const renderOrderBody = () => `
  <main class="max-w-5xl mx-auto px-6 py-12 space-y-8">
    <h1>Pedir Frappés y Café a Domicilio en Roldanillo</h1>
    <p>Elige tus bebidas favoritas de ${escapeHtml(businessProfile.name)} en Roldanillo Pueblo Mágico, personaliza cantidad o notas de preparación y confirma tu pedido a domicilio o para recoger en el Parque Central por WhatsApp.</p>
    <p><a href="/menu">Explorar menú completo</a> · <a href="/">Volver al inicio</a></p>
    <section>
      <h2>Bebidas disponibles para pedir en línea</h2>
      ${orderProducts.map((item) => renderProductArticle(item)).join('\n')}
    </section>
  </main>`;

/**
 * Contenido HTML inicial dentro de `#root` para que Googlebot y otros
 * crawlers lean `<h1>`, catálogo, NAP y enlaces internos desde la primera
 * respuesta HTTP sin esperar a JS. React reemplaza este contenido al montar.
 */
const renderInitialBody = (meta) => {
  let content = renderHomeBody();
  if (meta.path === '/menu') content = renderMenuBody();
  else if (meta.path === '/order') content = renderOrderBody();

  return `<div id="root"><div class="min-h-screen bg-[#1C110C] text-[#F4EDDF] font-body">${renderNavHeader()}${content}${renderFooter()}</div></div>`;
};

const renderSitemap = (routes, lastmod) => {
  const urls = routes
    .filter((r) => r.indexable)
    .map(
      (r) => `  <url>
    <loc>${r.canonical}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${r.changefreq ?? 'monthly'}</changefreq>
    <priority>${(r.priority ?? 0.5).toFixed(1)}</priority>
  </url>`,
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
};

// --- main -------------------------------------------------------------------
if (!fs.existsSync(templatePath)) {
  console.error('✖ dist/index.html no existe. Ejecuta `vite build` primero.');
  process.exit(1);
}

const template = fs.readFileSync(templatePath, 'utf8');
if (!SEO_BLOCK.test(template)) {
  console.error('✖ index.html no contiene los marcadores <!-- seo:start --> / <!-- seo:end -->.');
  process.exit(1);
}
if (!template.includes(ROOT_MOUNT)) {
  console.error('✖ dist/index.html no contiene <div id="root"></div>.');
  process.exit(1);
}

const routes = Object.values(routeMeta);
for (const meta of routes) {
  if (!meta.outputFile) continue;
  const html = template
    .replace(SEO_BLOCK, renderSeoBlock(meta))
    .replace(ROOT_MOUNT, renderInitialBody(meta));
  fs.writeFileSync(path.join(dist, meta.outputFile), html);
  console.log(`✔ dist/${meta.outputFile} → ${meta.title}`);
}

const lastmod = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(dist, 'sitemap.xml'), renderSitemap(routes, lastmod));
console.log(`✔ dist/sitemap.xml (${routes.filter((r) => r.indexable).length} URLs, ${SITE_URL})`);
