/**
 * Post-build SEO: genera HTML por ruta + JSON-LD + sitemap.xml.
 *
 * Cloudflare Pages sirve `dist/menu.html` en `/menu` y `dist/guias/<slug>.html`
 * en `/guias/<slug>` (sin redirección por barra final), así que cada ruta
 * indexable recibe en el HTML inicial su propio <title>, description, canonical,
 * Open Graph, contenido semántico y datos estructurados sin requerir JavaScript.
 *
 * Fuentes de verdad: src/seo/route-meta.ts, src/data/business-profile.ts,
 * src/data/guides-meta.ts y src/data/guides-content.ts (importados directamente
 * como TypeScript gracias al type stripping nativo de Node).
 *
 * Uso: se ejecuta automáticamente en `npm run build` (después de `vite build`).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { allPrerenderRoutes } from '../src/seo/route-meta.ts';
import { structuredDataFor } from '../src/seo/structured-data.ts';
import { SITE_URL, businessProfile, fullAddress, localFaqs } from '../src/data/business-profile.ts';
import { exploreProducts } from '../src/data/products.ts';
import { orderProducts } from '../src/data/frappes.ts';
import { GUIDE_AUDIENCE_LABELS, guidesMeta, getGuideMetaBySlug } from '../src/data/guides-meta.ts';
import { guidesContent } from '../src/data/guides-content.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const templatePath = path.join(dist, 'index.html');

const SEO_BLOCK = /<!-- seo:start -->[\s\S]*?<!-- seo:end -->/;
const ROOT_MOUNT = '<div id="root"></div>';

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const isSafeHref = (href) =>
  typeof href === 'string' &&
  ((href.startsWith('/') && !href.startsWith('//')) || href.startsWith('https://'));

const CATEGORY_LABELS = {
  frappe: 'Frappés',
  hot: 'Café Caliente',
  latte: 'Lattes',
  cold: 'Bebidas Frías',
  dessert: 'Delicias',
};

/** JSON seguro para incrustar en <script> (evita cierre prematuro con "</"). */
const safeJson = (data) => JSON.stringify(data).replace(/</g, '\\u003c');

const getGuideSlugFromPath = (routePath) =>
  routePath.startsWith('/guias/') ? routePath.slice('/guias/'.length) : undefined;

const renderSeoBlock = (meta, guideContent) => {
  const og = meta.ogImage ?? businessProfile.ogImage;
  const ogType = meta.ogType ?? 'website';
  const robots = meta.indexable ? 'index, follow, max-image-preview:large' : 'noindex, nofollow';
  const lines = [
    `<title>${escapeHtml(meta.title)}</title>`,
    `<meta name="description" content="${escapeHtml(meta.description)}" />`,
    `<link rel="canonical" href="${escapeHtml(meta.canonical)}" />`,
    `<meta name="robots" content="${robots}" />`,
    `<meta property="og:type" content="${ogType}" />`,
    `<meta property="og:locale" content="es_CO" />`,
    `<meta property="og:site_name" content="${escapeHtml(businessProfile.name)}" />`,
    `<meta property="og:url" content="${escapeHtml(meta.canonical)}" />`,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
    `<meta property="og:image" content="${escapeHtml(og.url)}" />`,
    `<meta property="og:image:width" content="${og.width}" />`,
    `<meta property="og:image:height" content="${og.height}" />`,
    `<meta property="og:image:alt" content="${escapeHtml(og.alt)}" />`,
  ];
  if (ogType === 'article' && meta.publishedAt) {
    lines.push(`<meta property="article:published_time" content="${escapeHtml(meta.publishedAt)}" />`);
  }
  if (ogType === 'article' && meta.updatedAt) {
    lines.push(`<meta property="article:modified_time" content="${escapeHtml(meta.updatedAt)}" />`);
  }
  lines.push(
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(og.url)}" />`,
    `<script type="application/ld+json">${safeJson(structuredDataFor(meta.path, guideContent))}</script>`,
  );
  // LCP: solo el home muestra la imagen del hero en el primer viewport (variantes responsivas AVIF).
  if (meta.path === '/') {
    lines.push(
      '<link rel="preload" as="image" type="image/avif" imagesrcset="/images/frappehero-440w.avif 440w, /images/frappehero-840w.avif 840w" imagesizes="(max-width: 767px) 220px, 420px" fetchpriority="high" />',
    );
  }
  return `<!-- seo:start -->\n    ${lines.join('\n    ')}\n    <!-- seo:end -->`;
};

const renderNavHeader = () => `
  <header class="border-b border-white/10 bg-[#1C110C]">
    <div class="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
      <a href="/" class="font-bold uppercase tracking-widest text-[#F4EDDF]">${escapeHtml(businessProfile.name)}</a>
      <nav aria-label="Navegación principal" class="flex gap-5 text-xs uppercase tracking-widest text-[#D4B88E]">
        <a href="/guias">Guías</a>
        <a href="/menu">Menú</a>
        <a href="/order">Pedir</a>
      </nav>
    </div>
  </header>`;

const renderFooter = () => `
  <footer class="border-t border-white/10 bg-[#170E09] px-6 py-10 mt-16 text-xs text-white/60">
    <div class="max-w-5xl mx-auto space-y-1">
      <p class="font-semibold text-[#F4EDDF]/90">${escapeHtml(businessProfile.name)} · ${escapeHtml(fullAddress())} (${escapeHtml(businessProfile.address.reference)})</p>
      <p>Horario: ${escapeHtml(businessProfile.hours.display)} · Teléfono / WhatsApp: ${escapeHtml(businessProfile.phone.display)}</p>
    </div>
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
      <p>Tu parada obligada si visitas Roldanillo Pueblo Mágico. Disfruta frappés (Oreo, Nutella, Milo, mocca, té chai), café de origen, lattes fríos y postres en el ${escapeHtml(businessProfile.address.reference)}.</p>
      <p><a href="/menu">Ver menú digital con precios</a> · <a href="/order">Pedir a domicilio o para recoger</a> · <a href="/guias">Guías de Roldanillo</a></p>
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
    <p><a href="/order">Armar pedido a domicilio</a> · <a href="/guias">Guías de Roldanillo</a> · <a href="/">Volver al inicio</a></p>
    ${sectionsHtml}
  </main>`;
};

const renderOrderBody = () => `
  <main class="max-w-5xl mx-auto px-6 py-12 space-y-8">
    <h1>Pedir Frappés y Café a Domicilio en Roldanillo</h1>
    <p>Elige tus bebidas favoritas de ${escapeHtml(businessProfile.name)} en Roldanillo Pueblo Mágico, personaliza cantidad o notas de preparación y confirma tu pedido a domicilio o para recoger en el Parque Central por WhatsApp.</p>
    <p><a href="/menu">Explorar menú completo</a> · <a href="/guias">Guías de Roldanillo</a> · <a href="/">Volver al inicio</a></p>
    <section>
      <h2>Bebidas disponibles para pedir en línea</h2>
      ${orderProducts.map((item) => renderProductArticle(item)).join('\n')}
    </section>
  </main>`;

const renderGuideBlocksHtml = (blocks) =>
  blocks
    .map((block) => {
      if (block.type === 'paragraph') {
        return `<p class="text-white/80 text-base leading-relaxed">${escapeHtml(block.text)}</p>`;
      }
      if (block.type === 'list') {
        const items = block.items
          .map(
            (item) =>
              `<li class="text-white/80 text-base leading-relaxed">${item.title ? `<strong class="text-[#F4EDDF] font-semibold">${escapeHtml(item.title)}: </strong>` : ''}${escapeHtml(item.text)}</li>`,
          )
          .join('\n');
        return `<ul class="space-y-3 pl-5 list-disc marker:text-[#D4B88E]">${items}</ul>`;
      }
      if (block.type === 'spot') {
        return `
        <div class="rounded-2xl border border-white/10 bg-[#241710]/90 p-5 md:p-6 space-y-2">
          <h3 class="font-display italic text-2xl text-[#D4B88E] leading-snug">${escapeHtml(block.name)}</h3>
          ${block.distanceNote ? `<p class="font-modern text-[10px] font-bold uppercase tracking-[0.2em] text-[#B89B72]">${escapeHtml(block.distanceNote)}</p>` : ''}
          <p class="text-white/80 text-sm md:text-base leading-relaxed">${escapeHtml(block.summary)}</p>
          ${block.tip ? `<p class="pt-1 text-xs md:text-sm text-[#D4B88E]/90"><strong class="text-[#F4EDDF]">Consejo: </strong>${escapeHtml(block.tip)}</p>` : ''}
        </div>`;
      }
      if (block.type === 'callout') {
        const ctaHtml =
          block.cta && isSafeHref(block.cta.href)
            ? `<p><a href="${escapeHtml(block.cta.href)}" class="font-modern text-[10px] font-bold uppercase tracking-[0.22em] text-[#D4B88E] underline underline-offset-4">${escapeHtml(block.cta.label)}</a></p>`
            : '';
        return `
        <aside class="rounded-2xl border border-[#D4B88E]/30 bg-[#3A2818]/45 p-5 md:p-6 space-y-3">
          <p class="font-modern text-[10px] font-bold uppercase tracking-[0.28em] text-[#D4B88E]">${escapeHtml(block.label)}</p>
          <p class="text-white/85 text-sm md:text-base leading-relaxed">${escapeHtml(block.text)}</p>
          ${ctaHtml}
        </aside>`;
      }
      return '';
    })
    .join('\n');

const renderGuidesIndexBody = () => {
  const cardsHtml = guidesMeta
    .map(
      (guide) => `
      <article class="flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#241710]">
        <img src="${escapeHtml(guide.heroImage.src)}" alt="${escapeHtml(guide.heroImage.alt)}" width="${guide.heroImage.width}" height="${guide.heroImage.height}" loading="lazy" class="aspect-[16/10] w-full object-cover" />
        <div class="p-6 space-y-3">
          <p class="font-modern text-[9px] font-bold uppercase tracking-[0.25em] text-[#B89B72]">${escapeHtml(guide.audience.map((aud) => GUIDE_AUDIENCE_LABELS[aud]).join(' · '))} · ${guide.readingMinutes} min</p>
          <h2 class="font-display italic text-2xl text-[#F4EDDF]"><a href="/guias/${escapeHtml(guide.slug)}">${escapeHtml(guide.title)}</a></h2>
          <p class="text-sm text-white/70 leading-relaxed">${escapeHtml(guide.excerpt)}</p>
        </div>
      </article>`,
    )
    .join('\n');

  return `
  <main class="max-w-5xl mx-auto px-6 py-12 md:py-16 space-y-12">
    <nav aria-label="Ruta de navegación" class="text-xs text-white/55">
      <a href="/">Inicio</a> / <span class="text-[#D4B88E]">Guías de Roldanillo</span>
    </nav>
    <header class="space-y-4 max-w-3xl">
      <p class="font-modern text-[10px] font-bold uppercase tracking-[0.35em] text-[#B89B72]">Roldanillo · Pueblo Mágico, Valle del Cauca</p>
      <h1 class="font-display italic text-4xl md:text-6xl text-[#F4EDDF]">Guías locales de Roldanillo</h1>
      <p class="text-white/75 text-base md:text-lg leading-relaxed">Rutas prácticas, referentes culturales, consejos de clima y planes de tarde o noche para quienes visitan por primera vez, regresan a volar en parapente o viven aquí y buscan nuevos parches.</p>
    </header>
    <section class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      ${cardsHtml}
    </section>
  </main>`;
};

const renderGuideDetailBody = (meta, guideContent) => {
  const sectionsHtml = guideContent.sections
    .map(
      (section) => `
      <section id="${escapeHtml(section.id)}" class="space-y-5">
        <h2 class="font-display italic text-3xl text-[#D4B88E] leading-snug">${escapeHtml(section.heading)}</h2>
        ${renderGuideBlocksHtml(section.blocks)}
      </section>`,
    )
    .join('\n');

  const faqHtml = guideContent.faqs
    .map(
      (faq) => `
      <details open class="py-4 border-b border-white/10">
        <summary class="font-medium text-[#F4EDDF]">${escapeHtml(faq.question)}</summary>
        <p class="mt-2 text-white/70 text-sm leading-relaxed">${escapeHtml(faq.answer)}</p>
      </details>`,
    )
    .join('\n');

  const relatedHtml = meta.relatedSlugs
    .map((slug) => getGuideMetaBySlug(slug))
    .filter(Boolean)
    .map(
      (related) =>
        `<a href="/guias/${escapeHtml(related.slug)}" class="rounded-2xl border border-white/10 bg-[#241710] p-5 block font-display italic text-xl text-[#F4EDDF]">${escapeHtml(related.title)}</a>`,
    )
    .join('\n');

  const bridgeItems = guideContent.coffeeBridge.recommendedItems
    .map(
      (item) =>
        `<span class="rounded-full border border-[#D4B88E]/30 bg-[#1C110C]/80 px-3.5 py-1.5 text-xs text-[#F4EDDF]/90">${escapeHtml(item)}</span>`,
    )
    .join('\n');

  return `
  <main class="max-w-3xl mx-auto px-6 py-10 md:py-16 space-y-12">
    <article class="space-y-12">
      <nav aria-label="Ruta de navegación" class="text-xs text-white/55">
        <a href="/">Inicio</a> / <a href="/guias">Guías de Roldanillo</a> / <span class="text-[#D4B88E]">${escapeHtml(meta.title)}</span>
      </nav>
      <header class="space-y-6">
        <p class="font-modern text-[10px] font-bold uppercase tracking-[0.25em] text-[#B89B72]">${escapeHtml(meta.audience.map((aud) => GUIDE_AUDIENCE_LABELS[aud]).join(' · '))} · ${meta.readingMinutes} min de lectura</p>
        <h1 class="font-display italic text-4xl md:text-5xl text-[#F4EDDF] leading-[1.08]">${escapeHtml(meta.title)}</h1>
        <p class="text-white/80 text-base md:text-lg leading-relaxed">${escapeHtml(guideContent.intro)}</p>
        <img src="${escapeHtml(meta.heroImage.src)}" alt="${escapeHtml(meta.heroImage.alt)}" width="${meta.heroImage.width}" height="${meta.heroImage.height}" class="aspect-[16/10] w-full rounded-3xl object-cover" />
      </header>
      <div class="space-y-12">
        ${sectionsHtml}
      </div>
      <section class="rounded-3xl border border-[#D4B88E]/35 bg-[#2A1B14] p-7 md:p-9 space-y-5">
        <h2 class="font-display italic text-3xl text-[#F4EDDF]">${escapeHtml(guideContent.coffeeBridge.heading)}</h2>
        <p class="text-white/80 text-sm md:text-base leading-relaxed">${escapeHtml(guideContent.coffeeBridge.text)}</p>
        <div class="flex flex-wrap gap-2">${bridgeItems}</div>
        <p class="flex flex-wrap gap-4 pt-2 text-xs font-bold uppercase tracking-widest">
          <a href="${escapeHtml(guideContent.coffeeBridge.primaryCta.href)}" class="rounded-full bg-[#D4B88E] text-[#2A1B14] px-6 py-3">${escapeHtml(guideContent.coffeeBridge.primaryCta.label)}</a>
          <a href="${guideContent.coffeeBridge.primaryCta.href === '/order' ? '/menu' : '/order'}" class="rounded-full border border-[#D4B88E]/40 text-[#D4B88E] px-6 py-3">${guideContent.coffeeBridge.primaryCta.href === '/order' ? 'Ver menú completo' : 'Pedir bebidas frías'}</a>
          <a href="${escapeHtml(businessProfile.mapsUrl)}" target="_blank" rel="noopener noreferrer" class="rounded-full border border-white/15 text-white/80 px-6 py-3">Cómo llegar</a>
        </p>
      </section>
      <section id="preguntas-frecuentes" class="space-y-4">
        <h2 class="font-modern text-[10px] font-bold uppercase tracking-[0.3em] text-[#B89B72]">Preguntas frecuentes</h2>
        ${faqHtml}
      </section>
      <section class="space-y-5">
        <h2 class="font-modern text-[10px] font-bold uppercase tracking-[0.3em] text-[#B89B72]">Sigue explorando Roldanillo</h2>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">${relatedHtml}</div>
      </section>
    </article>
  </main>`;
};

/**
 * Contenido HTML inicial dentro de `#root` para que Googlebot y otros
 * crawlers lean `<h1>`, guías, catálogo, NAP y enlaces internos desde la
 * primera respuesta HTTP sin esperar a JS. React reemplaza al montar.
 */
const renderInitialBody = (meta, guideContent) => {
  let content = renderHomeBody();
  if (meta.path === '/menu') content = renderMenuBody();
  else if (meta.path === '/order') content = renderOrderBody();
  else if (meta.path === '/guias') content = renderGuidesIndexBody();
  else if (meta.path.startsWith('/guias/') && guideContent) {
    const slug = getGuideSlugFromPath(meta.path);
    const guideMeta = slug ? getGuideMetaBySlug(slug) : undefined;
    if (guideMeta) content = renderGuideDetailBody(guideMeta, guideContent);
  }

  return `<div id="root"><div class="min-h-screen bg-[#1C110C] text-[#F4EDDF] font-body flex flex-col">${renderNavHeader()}${content}${renderFooter()}</div></div>`;
};

const renderSitemap = (routes, defaultLastmod) => {
  const urls = routes
    .filter((r) => r.indexable)
    .map(
      (r) => `  <url>
    <loc>${escapeHtml(r.canonical)}</loc>
    <lastmod>${escapeHtml(r.updatedAt ?? defaultLastmod)}</lastmod>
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

for (const meta of allPrerenderRoutes) {
  if (!meta.outputFile) continue;
  const slug = getGuideSlugFromPath(meta.path);
  const guideContent = slug ? guidesContent[slug] : undefined;
  const html = template
    .replace(SEO_BLOCK, renderSeoBlock(meta, guideContent))
    .replace(ROOT_MOUNT, renderInitialBody(meta, guideContent));
  const outPath = path.join(dist, meta.outputFile);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html);
  console.log(`✔ dist/${meta.outputFile} → ${meta.title}`);
}

const lastmod = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(dist, 'sitemap.xml'), renderSitemap(allPrerenderRoutes, lastmod));
console.log(
  `✔ dist/sitemap.xml (${allPrerenderRoutes.filter((r) => r.indexable).length} URLs, ${SITE_URL})`,
);
