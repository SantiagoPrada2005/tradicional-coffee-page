# Diseño: Guías locales de Roldanillo sobre Vite + Prerender SEO (Opción C)

- **Fecha:** 2026-12-25
- **Estado:** Borrador para aprobación (pendiente de revisión de usuario)
- **Alcance:** Arquitectura de contenido editorial SEO local para `tradicional-coffee.shop` sin migrar a Astro

---

## 1. Intención y el porqué

Capturar nuevas intenciones de búsqueda orgánica en **Roldanillo, Valle del Cauca** ("Pueblo Mágico") para tres audiencias reales:

1. **Personas que vienen por primera vez** (itinerario de 1 día, lugares imperdibles, cómo moverse).
2. **Visitantes recurrentes o de paso** (turismo cultural, parapente/vuelo libre, escapadas del Valle y Eje Cafetero).
3. **Habitantes locales de Roldanillo** (opciones gastronómicas, planes de tarde/noche, entretenimiento, postres, café y domicilios).

En lugar de páginas promocionales repetitivas, cada guía resuelve una necesidad real de la ciudad. **Tradicional Coffee** aparece de forma orgánica como parada recomendada en el **Parque Central Elías Guerrero, frente al Ara**, conectando al lector con `/menu`, `/order`, WhatsApp y Google Maps.

---

## 2. Metas, no-metas y anti-metas

### Metas
- Crear un hub (`/guias`) y un conjunto compacto de **6 guías pilar** curadas y diferenciadas (7 URLs nuevas; total 10 URLs indexables en `sitemap.xml`).
- Mantener **una sola fuente de verdad** tipada y pura en TypeScript separada en dos módulos puros (`app/src/data/guides-meta.ts` con solo metadatos ligeros y `app/src/data/guides-content.ts` con los cuerpos completos indexados por `slug`), alimentando la SPA en React y el prerender estático en `app/scripts/seo-prerender.mjs` sin duplicar datos ni arrastrar los textos completos al bundle del Home.
- Entregar HTML estático completo por cada guía en el build de Cloudflare Pages (`dist/guias.html` y `dist/guias/<slug>.html`) con `<title>`, `description`, `canonical`, Open Graph, Twitter Cards y JSON-LD (`BreadcrumbList`, `Article`/`CollectionPage`, `FAQPage`) **sin requerir JS**.
- Aprovechar **sin código extra de analítica** la infraestructura ya instalada: `useRouteSeo`, Meta Pixel `PageView` y seguimiento en D1 (`/api/metrics/track` + `App.tsx`).
- Mantener intactos `/order`, `/menu`, `/admin`, `app/functions/`, `wrangler.toml`, `d1-schema.sql` y la tubería actual de build (`vite build`).
- Consistencia NAP estricta desde `app/src/data/business-profile.ts` (`Cra. 7 #7-40, Parque Central Elías Guerrero, frente al Ara`, `Todos los días, 8:00 a. m. – 10:00 p. m.`, `+57 314 777 4388`).

### No-metas
- No migrar a Astro ni introducir una segunda cadena de build / Workers con Static Assets.
- No construir un blog masivo, CMS externo, panel de edición en `/admin` ni páginas programáticas por palabra clave.
- No crear fichas individuales por producto (`/menu/<producto>`) en esta fase.
- No modificar el esquema de Cloudflare D1 ni las 6 Pages Functions existentes.

### Anti-metas (lo que sería un fracaso aunque compile)
- **Doorway pages / contenido delgado:** páginas casi idénticas que solo intercambian keywords ("café cerca de X").
- **Datos locales inventados o de terceros privados:** no se nombran otros negocios, restaurantes ni operadores privados; solo se describen **lugares públicos/referentes conocidos** (Parque Central Elías Guerrero, Museo Rayo, La Ermita de Nuestra Señora de Chiquinquirá, Cerro El Volador, Calle de los Poetas / Calle 8, murales/arte urbano) + Tradicional Coffee. Sin horarios ni tarifas de terceros (redacción atemporal y verificable, cero `TODO(VERIFICAR)` pendientes en producción).
- **Engordar el bundle del Home (`/`):** `guides.ts` completo y las vistas de `/guias` no deben cargarse en el chunk inicial de `/`.
- **Redirecciones `308` por barra final** que rompan los `canonical` (evitar `dist/guias/<slug>/index.html` si el canonical no lleva barra final).

---

## 3. Restricciones técnicas del repo

- **Node native type stripping:** `app/scripts/seo-prerender.mjs` importa archivos `.ts` directamente desde Node (sin bundler). `app/src/data/guides-meta.ts` y `app/src/data/guides-content.ts` deben ser **TypeScript puro**: sin JSX, sin APIs del navegador, sin `enum`, imports relativos con extensión `.ts` y compatibles con `verbatimModuleSyntax: true` (`app/tsconfig.app.json`).
- **Cloudflare Pages clean URLs:** `dist/menu.html` se sirve en `/menu` sin redirección; el mismo patrón aplica a `dist/guias.html` → `/guias` y `dist/guias/<slug>.html` → `/guias/<slug>`.
- **ESLint:** debe seguir en **0 errores y 0 warnings** (`npm run lint`).
- **Identidad visual:** paleta `#1C110C`, `#241710`, `#F4EDDF`, `#D4B88E`, `#B89B72`; fuentes self-hosted `Cormorant Garamond` italic (`font-display`), `Plus Jakarta Sans` (`font-body`) y `Syne` (`font-modern`).
- **Imágenes:** inicialmente solo se usarán imágenes propias ya existentes en `app/public/images/` (o nuevas fotos reales aportadas por el dueño); prohibido enlazar stock externo.
- **Ruteo SPA y fallback 404:** los enlaces internos entre `/`, `/menu`, `/order` y `/guias/*` usan `<Link>` de `react-router-dom`. **No** se crea `app/public/404.html` porque deshabilita el fallback SPA global de Cloudflare Pages y rompería `/admin` (no existe `dist/admin.html`). Para un `/guias/:slug` inexistente se muestra un fallback en cliente con `noindex, nofollow` y enlace a `/guias`.

---

## 4. Enfoques evaluados

| Opción | Descripción | Tradeoffs | Decisión |
| :--- | :--- | :--- | :--- |
| **A. Astro solo en `/guias/*`** | Paquete Astro paralelo con Content Collections compilando a `app/dist/guias/` en el mismo deploy de Pages. | 0 JS en guías y MDX nativo, pero agrega una segunda herramienta, segundo build y un snippet de analítica duplicado para solo ~7 páginas. | Descartada (sobre-ingeniería para el volumen actual). |
| **B. Migración completa a Astro + Workers** | Reescribir `app/` a Astro con islas React y portar las 6 Functions a endpoints con `@astrojs/cloudflare`. | Un solo modelo mental y 0 JS en `/`, pero alto costo/riesgo de regresión en `/order`, Functions, D1, Access y Pixel/CAPI. | Descartada para esta etapa. |
| **C. Ampliar Vite + `seo-prerender.mjs` con datos tipados** | Mantener la app actual y modelar `/guias` y `/guias/:slug` desde `app/src/data/guides.ts` puro, consumido por vistas React lazy y `seo-prerender.mjs`. | Cero toolchain nueva, cero riesgo en `/order` y D1, analítica y `<Link>` nativos, fácil de migrar luego si el contenido crece. Requiere disciplina en el esquema de bloques para no concatenar HTML desordenado. | **Elegida por el usuario.** |

---

## 5. Arquitectura propuesta (Opción C limpia)

### 5.1 Modelo de datos puro (`app/src/data/guides-meta.ts` + `app/src/data/guides-content.ts`)

Para evitar arrastrar el texto de los 6 artículos al chunk inicial de `/` (porque `App.tsx` importa `useRouteSeo` → `route-meta.ts` estáticamente), los datos se dividen en:

- **`app/src/data/guides-meta.ts`:** lista ligera de metadatos (`slug`, `title`, `seoTitle`, `seoDescription`, `excerpt`, `audience`, `readingMinutes`, `publishedAt`, `updatedAt`, `heroImage`, `relatedSlugs`, `priority`). Seguro para importar desde `route-meta.ts`, `GuidesIndexPage` y `seo-prerender.mjs`.
- **`app/src/data/guides-content.ts`:** cuerpos completos (`Record<GuideSlug, GuideContent>`) con **bloques tipados** — sin HTML crudo, sin riesgo XSS, renderizados de forma idéntica por React y `seo-prerender.mjs`. Solo lo importan el chunk lazy de `GuideDetailPage.tsx` y `seo-prerender.mjs`.

```ts
export type GuideAudience = 'primerizos' | 'visitantes' | 'locales';

export type GuideBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'list'; items: Array<{ title?: string; text: string }> }
  | { type: 'callout'; label: string; text: string; cta?: { label: string; href: string } }
  | { type: 'spot'; name: string; summary: string; tip?: string; distanceNote?: string };

export interface GuideSection {
  id: string;
  heading: string;
  blocks: GuideBlock[];
}

export interface GuideFaq {
  question: string;
  answer: string;
}

export interface GuideMeta {
  slug: string;
  title: string;              // H1 visible
  seoTitle: string;           // <title> <= ~60 chars cuando sea posible
  seoDescription: string;     // meta description ~145–160 chars
  excerpt: string;            // resumen para tarjeta en /guias
  audience: GuideAudience[];
  readingMinutes: number;
  publishedAt: string;        // YYYY-MM-DD
  updatedAt: string;          // YYYY-MM-DD
  heroImage: {
    src: string;              // ruta bajo /images/... (visual dentro de la página)
    alt: string;
    width: number;
    height: number;
  };
  relatedSlugs: string[];
  priority: number;           // para sitemap.xml
}

export interface GuideContent {
  intro: string;
  sections: GuideSection[];
  coffeeBridge: {             // puente editorial natural hacia Tradicional Coffee
    heading: string;
    text: string;
    recommendedItems: string[]; // nombres/ids reales de products.ts / frappes.ts
    primaryCta: { label: string; href: '/menu' | '/order' };
  };
  faqs: GuideFaq[];
}
```

Los enlaces desde el Home (`/`) usan `<Link to="/guias">` en `LocalSeoSection.tsx` (sin importar `guides-content.ts` ni arrastrar artículos al bundle inicial).

### 5.2 Catálogo inicial de rutas (1 hub + 6 guías pilar)

| Ruta | Audiencia principal | Intención de búsqueda | Ángulo único / valor real |
| :--- | :--- | :--- | :--- |
| `/guias` | Todas | Guía local de Roldanillo | Hub con filtro visual simple por audiencia (*Primera vez*, *Visitantes*, *Locales*), acceso directo a las 6 guías y puente a `/menu` y `/order`. |
| `/guias/que-hacer-en-roldanillo-un-dia` | Primerizos | qué hacer en Roldanillo en un día / Pueblo Mágico | Itinerario profundo mañana–tarde–noche alrededor del Parque Central, Museo Rayo, arte urbano y descanso (complementa el resumen breve de `LocalSeoSection.tsx` en `/`, sin duplicarlo). |
| `/guias/museo-rayo-y-ruta-cultural` | Primerizos / Visitantes | Museo Rayo Roldanillo / turismo cultural | Contexto del maestro Omar Rayo, qué esperar del recorrido por el Museo Rayo, La Ermita de Nuestra Señora de Chiquinquirá y caminata por murales/arte urbano (redacción atemporal, recomendando confirmar horarios vigentes en canales oficiales del museo). |
| `/guias/parapente-en-roldanillo` | Visitantes | parapente en Roldanillo / Cerro El Volador | Por qué Roldanillo es capital del vuelo libre, temporada habitual (inicio de año), recomendaciones de clima cálido/hidratación y dónde refrescarse al bajar (sin nombrar operadores privados ni precios). |
| `/guias/donde-comer-y-tomar-cafe-roldanillo` | Locales / Visitantes | dónde comer en Roldanillo / cafeterías | Panorama por zonas públicas (Parque Central Elías Guerrero, Calle de los Poetas / Calle 8), tipos de planes y cuándo elegir café frío o caliente, sin listar otros negocios privados. |
| `/guias/planes-tarde-noche-roldanillo` | Locales | planes en Roldanillo / qué hacer en la noche | Opciones de tardeo, caminatas por el parque, parche con amigos/pareja y cierre dulce/café (`8:00 a. m. – 10:00 p. m.`). |
| `/guias/que-tomar-en-roldanillo-frappes-y-cafe` | Locales / Visitantes | qué tomar en Roldanillo / frappés para el calor | Guía informativa por clima y antojo usando productos y precios **reales**: bebidas frías/frappés de `frappes.ts` enlazando a `/order`, y café caliente, limonada de coco y postres de `products.ts` enlazando a `/menu` (sin canibalizar la intención transaccional `"pedir a domicilio"` de `/order`). |

*(Decisión del constructor: ajustar redacción final de títulos SEO y `relatedSlugs` cuidando que cada guía enlace al menos a otras 2 guías relacionadas + `/menu` + `/order` + Google Maps.)*

### 5.3 Metadatos y JSON-LD (`route-meta.ts` + `structured-data.ts`)

- **`app/src/seo/route-meta.ts`:**
  - Extender `RouteMeta` con `ogType?: 'website' | 'article'`, `ogImage?: { url: string; alt: string; width: number; height: number }`, `publishedAt?: string`, `updatedAt?: string`.
  - Agregar `guidesIndexMeta` (`/guias`, `outputFile: 'guias.html'`) y generar dinámicamente `guideRouteMetas` a partir de `guides-meta.ts` (`outputFile: 'guias/<slug>.html'`).
  - Actualizar `getRouteMeta(pathname)` para resolver `/guias` y `/guias/:slug` (y devolver una meta `noindex` segura si el slug no existe).
  - Mantener `routeMeta` exportado sin romper consumidores existentes.
- **`app/src/seo/useRouteSeo.ts`:**
  - Sincronizar también `og:type`, `og:image`, `og:image:width`, `og:image:height`, `og:image:alt` y `twitter:image` al navegar entre rutas SPA.
- **`app/src/seo/structured-data.ts`:**
  - `breadcrumbSchema` generalizado para aceptar 2 o 3 niveles (`Inicio → Guías de Roldanillo → <Título>`).
  - `/guias`: `cafeSchema` + `websiteSchema` + `BreadcrumbList` + `CollectionPage` con `ItemList` de guías.
  - `/guias/<slug>`: `cafeSchema` + `websiteSchema` + `BreadcrumbList` + `Article` (`headline`, `description`, `image`, `datePublished`, `dateModified`, `author`/`publisher` apuntando a `{ '@id': BUSINESS_ID }`, `mainEntityOfPage`, `inLanguage: 'es-CO'`) + `FAQPage` usando las FAQs propias de esa guía.

### 5.4 Prerender estático (`app/scripts/seo-prerender.mjs`)

- Extraer una función compartida de renderizado de `GuideBlock` a HTML escapado (con `escapeHtml` en todo texto y `escapeHtml` en URLs, validando que solo se acepten rutas internas `/` o `https://`).
- Garantizar creación de `dist/guias/` con `fs.mkdirSync(path.dirname(outPath), { recursive: true })` antes de escribir `dist/guias/<slug>.html`.
- Incluir `og:type`, `og:image*` y `article:published_time` / `article:modified_time` cuando `meta.ogType === 'article'`.
- Inyectar el contenido editorial completo (H1, intro, secciones, puente a Tradicional Coffee, FAQs en `<details open>`, enlaces a guías relacionadas y navegación a `/`, `/menu`, `/order`) dentro de `<div id="root">` usando clases Tailwind ya compiladas para reducir saltos visuales y asegurar lectura total sin JS.
- Incluir `/guias` y las 6 guías en `dist/sitemap.xml` (con `lastmod` usando `guide.updatedAt` para cada artículo).

### 5.5 Vistas React y navegación (`app/src/features/guides/` + `App.tsx`)

- `GuidesIndexPage.tsx` (lazy): cabecera editorial, filtro simple en cliente por audiencia (`Todos`, `Primera vez`, `Visitantes`, `Locales`), grid de tarjetas de guías, CTA final a `/menu` y `/order`.
- `GuideDetailPage.tsx` (lazy): lectura limpia centrada (`max-w-3xl`), breadcrumb visible, cabecera con `heroImage`, tabla de contenidos / anclas de sección, renderizador tipado de `GuideBlock`, tarjeta editorial `coffeeBridge` (con botones a `/menu`, `/order` y Maps), FAQs en `<details>`, guías relacionadas y pie con NAP.
- `GuideBlockRenderer.tsx`: componente presentacional puro para `GuideBlock[]`.
- `app/src/App.tsx`: agregar `<Route path="/guias" ... />` y `<Route path="/guias/:slug" ... />` envueltos en `<Suspense>`. En caso de slug inexistente, renderizar aviso claro con enlace a `/guias` (sin crash).
- Enlaces de descubrimiento:
  - `app/src/data/site-config.ts`: añadir `"Guías"` (`/guias`) en `navigation.header` (o verificar que quepa bien en desktop sin saturar el header — decisión del constructor; al menos en `LocalSeoSection.tsx` y `SocialLocationHub.tsx`).
  - `app/src/features/home/components/LocalSeoSection.tsx`: añadir CTA secundario / enlace `"Explorar guías de Roldanillo"` hacia `/guias`.

---

## 6. Decisiones confirmadas y llamadas del diseñador

### Confirmadas por el usuario
- **Enfoque:** Opción C (Vite + `seo-prerender.mjs` ampliado, sin Astro).
- **Alcance editorial:** solo **lugares públicos / referentes conocidos** + Tradicional Coffee, con redacción atemporal (sin negocios privados de terceros, horarios ni tarifas de terceros).
- **Analítica:** bastan las **vistas por guía (`pageview`)** que `App.tsx` ya envía a D1 (`/api/metrics/track`) y Meta Pixel; sin eventos nuevos `link_click` en CTAs.

### Llamadas del diseñador (revisar al aprobar)
1. **Prefijo de URL:** `/guias` y `/guias/<slug>` (en español, limpio y sin barra final para evitar `308` en Cloudflare Pages).
2. **Esquema de bloques tipados (`GuideBlock`)** en `guides-meta.ts` + `guides-content.ts` (en vez de HTML/Markdown crudo): cero dependencias nuevas, cero riesgo XSS y sin arrastrar los cuerpos de los artículos al bundle del Home (`/`).
3. **Imágenes iniciales y vistas previas sociales (`og:image` / `Article.image`):** usar `og-tradicional-coffee.jpg` (`1200×630` JPEG) como `og:image`, `twitter:image` y `Article.image` en todas las guías hasta contar con fotos reales horizontales de Roldanillo; las WebP existentes en `app/public/images/` se usan solo dentro de la página.
4. **Fallback seguro para `/guias/:slug` inexistente:** sin `dist/404.html` global para no romper `/admin` en Cloudflare Pages; se resuelve en cliente con `noindex, nofollow` y enlace a `/guias`.
5. **No canibalizar `/` ni `/order`:** la guía de bebidas se enfoca en recomendación por clima/antojo (enlazando `/order` solo para frappés/frías presentes en `frappes.ts`, y `/menu` para café caliente/postres de `products.ts`); `LocalSeoSection.tsx` en `/` se mantiene breve y enlaza a `/guias`.

---

## 7. Verificación esperada al implementar

- `npm run lint`: **0 errores, 0 warnings**.
- `npm run build`: genera `dist/index.html`, `dist/menu.html`, `dist/order.html`, `dist/guias.html`, los 6 `dist/guias/<slug>.html` y `dist/sitemap.xml` con **10 URLs**.
- Validar que el chunk de entrada del Home (`/`) **no** importe `guides-content.ts` ni las vistas de `features/guides/` (solo metadatos mínimos si se necesitan para `useRouteSeo`).
- Validar cada HTML generado en `dist/guias/` (JSON-LD parseable sin `</script>` roto, `canonical` sin barra final, `<h1>` único, sin `TODO(VERIFICAR)` en el texto, 0 enlaces internos rotos).
- Comprobar navegación real (`/` → `/guias` → `/guias/<slug>` → `/menu` → `/order`) y comportamiento sin redirección `308` en Cloudflare Pages local (`wrangler pages dev dist`) si está disponible.

---

## 8. Lo que queda al planificador / constructor

- Redacción pulida y natural en español colombiano de las 6 guías, evitando superlativos vacíos o texto repetitivo entre artículos.
- Evitar superlativos vacíos, horarios/tarifas de terceros y texto repetitivo entre artículos.
- Ajuste fino de espaciado responsivo, contraste y accesibilidad (`aria-label` en breadcrumbs/filtros, `alt` descriptivo, `width`/`height` en imágenes para `CLS = 0`).
- Confirmar si el enlace `"Guías"` va también en el header principal de `MinimalistHero` (cuidando que no se rompa el espaciado) además de `LocalSeoSection`.
