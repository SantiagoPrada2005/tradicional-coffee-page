# Checklist de SEO local y verificación post-despliegue

Pasos fuera del código para completar el posicionamiento de **Tradicional Coffee** en Roldanillo, Valle del Cauca.

---

## 1. Confirmar datos del Perfil de Negocio (NAP)

Antes de indexar, verifica que los datos de [`app/src/data/business-profile.ts`](../app/src/data/business-profile.ts) coincidan **carácter por carácter** con tu ficha de Google Maps (los campos marcados con `TODO(GBP)`):

- [ ] **Dirección exacta:** confirmar `Cra. 7 #7-40` (o el formato exacto que figura en Google Maps).
- [ ] **Coordenadas del pin:** en Google Maps, haz clic derecho sobre el pin de Tradicional Coffee y copia la latitud/longitud exactas en `geo`.
- [ ] **Enlace de la ficha (`mapsUrl`):** en Google Maps, abre tu ficha → **Compartir** → copia el enlace (`https://maps.app.goo.gl/...`) y reemplaza el de `business-profile.ts`.
- [ ] **Teléfono / WhatsApp y horario:** confirmar `+57 314 777 4388` y `Todos los días 8:00 a. m. – 10:00 p. m.`
- [ ] **Catálogo de antojitos (opcional):** si vendes burritos, bombas de papa, bolitas de yuca o crepes, agrégalos al catálogo y menciónalos en `LocalSeoSection.tsx` y `route-meta.ts`.

---

## 2. Redirecciones 301 en Cloudflare (`www` y `tradicional-coffee-page.pages.dev` → `tradicional-coffee.shop`)

Recomendado usar **Bulk Redirects** (a nivel de cuenta, sin consumo de Functions y manteniendo funcionando las preview deployments de otras ramas):

1. Entra al **Dashboard de Cloudflare** → **Bulk Redirects** (a nivel de cuenta).
2. Crea una **Bulk Redirect List** (ej. `tradicional_redirects`) con estas dos entradas:
   - **Entrada 1 (`www` → raíz):**
     - **Source URL:** `www.tradicional-coffee.shop`
     - **Target URL:** `https://tradicional-coffee.shop`
     - **Status:** `301`
     - **Parameters:** marca **Preserve query string**, **Subpath matching** y **Preserve path suffix**.
   - **Entrada 2 (`.pages.dev` → dominio propio):**
     - **Source URL:** `tradicional-coffee-page.pages.dev`
     - **Target URL:** `https://tradicional-coffee.shop`
     - **Status:** `301`
     - **Parameters:** marca **Preserve query string**, **Subpath matching** y **Preserve path suffix** (sin *Include subdomains*).
3. Crea o actualiza la **Bulk Redirect Rule** activando esa lista.
4. Después de publicar, verifica desde terminal:
   ```bash
   curl -I https://www.tradicional-coffee.shop/
   curl -I https://tradicional-coffee-page.pages.dev/
   curl -I https://tradicional-coffee-page.pages.dev/menu
   ```
   Todos deben responder `301` con `Location: https://tradicional-coffee.shop/...`.

---

## 3. Google Search Console y Migración desde `.pages.dev`

1. Abre [Google Search Console](https://search.google.com/search-console) y verifica la propiedad de **Dominio** `tradicional-coffee.shop` (ya tienes el registro DNS TXT en Cloudflare).
2. En **Sitemaps**, envía:
   ```
   https://tradicional-coffee.shop/sitemap.xml
   ```
3. Usa **Inspección de URLs** → **Probar URL publicada** → **Solicitar indexación** para:
   - `https://tradicional-coffee.shop/`
   - `https://tradicional-coffee.shop/menu`
   - `https://tradicional-coffee.shop/order`
4. **Transferir señales desde `tradicional-coffee-page.pages.dev`:**
   - Una vez activa la redirección `301` del paso 2, Google transfiere automáticamente la autoridad y las búsquedas acumuladas desde `.pages.dev` hacia `https://tradicional-coffee.shop/` conforme rastrea las URLs antiguas.
   - Si ya tenías `https://tradicional-coffee-page.pages.dev/` verificada en Search Console, también puedes usar **Configuración → Cambio de dirección** apuntando hacia `https://tradicional-coffee.shop/` para acelerar la transición (si no la tenías verificada, la redirección `301` por sí sola cumple la migración sin necesidad de pausar la regla).
   - En enlaces externos que controles (Instagram bio, TikTok bio, Google Maps, WhatsApp Business, QR nuevos), reemplaza cualquier URL `.pages.dev` por `https://tradicional-coffee.shop/`.

---

## 4. Perfil de Negocio de Google (Google Maps)

- [ ] **Sitio web:** `https://tradicional-coffee.shop/` (asegúrate de que no siga apuntando a `.pages.dev`).
- [ ] **Enlace al menú:** `https://tradicional-coffee.shop/menu`.
- [ ] **Categoría principal:** `Cafetería`.
- [ ] **Reseñas locales:** invita a clientes frecuentes a dejar reseña en Maps mencionando lo que pidieron (por ejemplo *"frappé"*, *"café"* o *"parque de Roldanillo"*).

---

## 5. Validación técnica tras el deploy

- [ ] **Rich Results Test:** probar `https://tradicional-coffee.shop/` en [search.google.com/test/rich-results](https://search.google.com/test/rich-results) y validar `CafeOrCoffeeShop` / `FAQPage`.
- [ ] **Open Graph (WhatsApp / Facebook):** verificar la vista previa en [developers.facebook.com/tools/debug](https://developers.facebook.com/tools/debug/) para confirmar que carga `og-tradicional-coffee.jpg`.
- [ ] **Cabeceras de rutas:** comprobar que `/menu` y `/order` devuelven `200 OK` directamente con su `<title>` propio:
  ```bash
  curl -s https://tradicional-coffee.shop/menu | grep -o "<title>.*</title>"
  curl -s https://tradicional-coffee.shop/order | grep -o "<title>.*</title>"
  ```
