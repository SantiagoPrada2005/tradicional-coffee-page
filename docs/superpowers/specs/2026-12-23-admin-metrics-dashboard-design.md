# Diseño: Dashboard de Métricas Admin, Filtros por Fecha y Corrección de Medición

**Fecha:** 2026-12-23  
**Proyecto:** `tradicional-coffee-page` (`/admin`)  
**Tamaño:** Proyecto completo (backend D1, ingestión, tracking cliente y rediseño UI mobile-first)

---

## 1. Intención y el porqué

Hoy la vista de métricas en `/admin` no filtra por fechas, no tiene gráficos reales legibles en celular y computador, trunca resultados en `1000` eventos, desperdicia los datos de productos ya guardados en `metadata`, presenta fallos graves de medición (etapa `Ver Producto` siempre en `0`, doble conteo en enlaces cortos `/l/[slug]`, conteo de dispositivos y embudo por evento en vez de por sesión, `/admin` y cambios de query generando `pageview`) y mezcla datos simulados/locales (`localStorage`, `70/30`) cuando no hay datos reales.

El objetivo es convertir `/admin` en una herramienta confiable, ultra rápida, estrictamente respaldada por Cloudflare D1 y cómoda de leer desde un celular en segundos: que responda **cuánto se vendió, qué productos rinden mejor, a qué horas y qué campañas/canales convierten**, con gráficos claros que no agreguen librerías pesadas al stack.

---

## 2. Objetivos, no-objetivos y anti-objetivos

### Objetivos
- **Filtro real por fechas** (`Hoy`, `7 días`, `30 días`, `90 días` y rango `Personalizado`) calculado en zona horaria de Colombia (`America/Bogota`, UTC-5 fijo sin horario de verano) y comparado contra el período anterior equivalente.
- **Gráficos claros y táctiles en móvil (`360px+`) y computador** construidos con SVG propio + HTML/Tailwind (`0 KB` de dependencias nuevas).
- **Aprovechar al 100% los logs de productos en `metadata`**: ranking de productos más vendidos, mayores ingresos, más agregados al carrito y más vistos, con tasa de conversión por producto.
- **Métricas de alto valor accionable**: ingresos, pedidos WhatsApp, ticket promedio (AOV), tasa de conversión, visitantes únicos, vistas de producto, tendencia diaria, horas pico, embudo por sesiones únicas, rendimiento por campaña/fuente/etiqueta, dispositivos y ciudades/países.
- **Corrección exhaustiva de medición**: datos consistentes, sin duplicados, sin eventos de `/admin` ni bots.
- **Persistencia estrictamente en Cloudflare D1**: eliminar fallbacks silenciosos a `localStorage`, datos inventados y respuestas `200 OK` falsas cuando falta el binding de D1.

### No-objetivos
- No se rediseña la pestaña `Generador de Links & QR` (`LinkBuilderView.tsx`) más allá de asegurar que sus operaciones persistan estrictamente en D1 (sin fallback local a `tc_campaign_links`) y muestren errores reales si D1 falla.
- No se añaden nuevas tablas en D1 ni migraciones destructivas: todo se resuelve sobre `analytics_events` y `campaign_links` existentes.
- No se implementan exportaciones CSV/PDF, alertas automáticas por correo/WhatsApp ni zoom/pan avanzado para series de decenas de miles de puntos.
- No se modifica el tracking de Meta Pixel / CAPI salvo compartir guardas de deduplicación donde tenga sentido sin romper la medición de anuncios.

### Anti-objetivos (lo que sería un fracaso aunque funcione)
- Agregar librerías pesadas (`echarts`, `plotly`, `recharts`) o empeorar el rendimiento de carga.
- Mostrar cualquier dato simulado, `localStorage` o porcentaje inventado (`70/30`) haciéndolo pasar por métrica real.
- Usar tablas con scroll horizontal forzado como vista principal en móvil o tooltips que solo funcionen con hover de mouse.
- Mostrar métricas infladas (contar clics de `/l/[slug]` como 2 visitas o inflar el embudo al agregar varias unidades al carrito).

---

## 3. Restricciones técnicas

- **Stack existente:** React `19.2`, Vite `7.3`, Tailwind CSS `4.2`, TypeScript `5.9`, Lucide icons, Cloudflare Pages Functions + Cloudflare D1 (`drizzle-orm`).
- **Zona horaria:** `CURRENT_TIMESTAMP` de SQLite guarda UTC en formato `'YYYY-MM-DD HH:MM:SS'` (con espacio, sin `T` ni `Z`). Colombia usa `UTC-5` todo el año (sin DST). Los filtros SQL deben convertir fechas locales de Colombia a límites UTC en formato `'YYYY-MM-DD HH:MM:SS'` (nunca ISO `'T'...'Z'`, porque en comparación lexicográfica de SQLite `'T' > ' '`).
- **Rendimiento:** `/admin` ya usa `lazy()` en `App.tsx`, y los gráficos agregan `0 KB` en `package.json`.
- **Esquema D1:** Se conserva `d1-schema.sql` intacto (solo lectura/escritura sobre `campaign_links` y `analytics_events`).

---

## 4. Enfoques considerados

| Enfoque | Peso extra | Pros | Contras | Decisión |
|---|---|---|---|---|
| **Opción 1: SVG propio + HTML/Tailwind** | `0 KB` | Cero dependencias, compatibilidad total con React 19, nitidez Retina, estética exacta de la marca, UX táctil superior en móvil (tap para fijar detalle). | ~350–450 líneas propias; orientado a rangos de tienda (7–365 días, top productos). | **Elegida por el usuario** |
| **Opción 2: `uPlot` (Canvas 2D)** | ~22 KB gzip | Muy rápido para series masivas, soporte IANA timezone. | No incluye barras horizontales, donas ni embudo (igual requieren HTML/SVG); más fricción con Retina/resize y touch en móvil. | Descartada |
| **Opción 3: `Recharts` / `Chart.js`** | ~68–135 KB gzip | Componentes estándar listos. | Peso alto para una sola ruta (Recharts arrastra D3), ajustes delicados en `360px` y UX centrada en hover. | Descartada |

*(Se descartaron de entrada ECharts ~360 KB gzip y Plotly ~1.4 MB gzip por peso excesivo.)*

---

## 5. Diseño detallado

### A. Persistencia estricta en D1 y corrección exhaustiva de medición

#### 1. Eliminación de datos falsos y fallbacks locales
- **`app/functions/api/metrics/track.ts`**:
  - Si `!env.DB`, devolver HTTP `503` con `{ success: false, error: 'Database binding missing' }` (deja de devolver `200 OK`).
  - Validar `event_type` contra allowlist: `'pageview' | 'view_content' | 'add_to_cart' | 'initiate_checkout' | 'purchase' | 'link_click'`. Rechazar otros valores con `400`.
  - Validar/sanitizar `session_id` (string no vacío, máx 128 chars), `path` (string que empiece con `/`, máx 256 chars), `value` (número finito `>= 0`, `0` si falta o es inválido), `metadata` (JSON válido, máx 4 KB serializado).
  - Excluir bots/crawlers por `user-agent` (`bot|crawler|spider|slurp|bingpreview|lighthouse|headless|facebookexternalhit|whatsapp` — devolviendo `200 { success: true, ignored: 'bot' }` sin insertar basura en D1). Nota: para `link_click`, también ignorar prefetches/bots de vista previa de enlaces sociales (WhatsApp/Facebook/Telegram preview bots!).
  - Excluir rutas internas: si `path.startsWith('/admin')` o `path.startsWith('/api')`, ignorar sin insertar.
  - Guardar explícitamente `createdAt` en UTC `'YYYY-MM-DD HH:MM:SS'` (coincidiendo con `CURRENT_TIMESTAMP` de SQLite) para consistencia total en consultas por rango.
- **`app/functions/api/admin/metrics.ts`**:
  - Si `!env.DB`, devolver HTTP `503` con `{ error: 'Cloudflare D1 is not bound to this environment.' }` (eliminar `isMock: true`).
  - Si la consulta falla, devolver `500` con mensaje limpio (nunca caer a mock).
- **`app/src/lib/analytics.ts`**:
  - Eliminar el almacenamiento en `localStorage` (`tc_local_events`, `saveToLocalBuffer`, `getLocalBufferedEvents`). Los eventos se envían **estrictamente** a `/api/metrics/track`.
  - Mantener `tc_session_id` en `sessionStorage` y `tc_attribution` en `sessionStorage`/`localStorage` solo para persistir atribución UTM de la sesión (no métricas).
  - Usar `fetch('/api/metrics/track', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body })` como mecanismo principal (o `sendBeacon` en `purchase`/navegación externa con `Blob` `application/json`, donde `sendBeacon` sí sobrevive al abrir WhatsApp). En `DEV`, no guardar localmente ni mentir: solo omitir si no hay backend o enviar normal si se corre con `wrangler pages dev`! (Decisión: enviar siempre a `/api/metrics/track` salvo si `vite.config.ts` dev mock responde `devMock: true`, en cuyo caso `console.debug` avisa que no se persistió en D1; mejor aún, quitar el mock silencioso de `/api/admin/*` y `/api/metrics/*` en `vite.config.ts` o hacer que `/api/admin/*` en dev devuelva `503` indicando que requiere `wrangler pages dev` con D1, para evitar `200 OK` falsos!)
  - Añadir helpers de deduplicación en `sessionStorage`:
    - `view_content`: máximo 1 registro por `product.id` por sesión (o ventana de 30 min) para que hacer swipe rápido no infle vistas.
    - `initiate_checkout`: deduplicar por huella del carrito (`items` ordenados + `totalAmount`) dentro de la sesión o ventana de 5 min, para que abrir y cerrar el carrito sin cambios no sume varios checkouts.
    - `purchase`: deduplicar por huella del carrito (`items` + `totalAmount`) con ventana corta de 15 s para evitar doble clic / doble tap al botón de WhatsApp sin bloquear pedidos reales repetidos minutos después.
  - Excluir `/admin` también en cliente antes de emitir `pageview`.
  - Corregir `captureAttribution()` para que no recicle atribución vieja de `localStorage` de hace meses (usar `sessionStorage` como fuente principal; si se guarda en `localStorage`, expirar a los 7 días con timestamp `savedAt`).
- **`app/src/features/admin/pages/AdminDashboard.tsx`**:
  - Eliminar por completo el cálculo local desde `getLocalBufferedEvents()`, el `70/30` inventado, `isMock` y los fallbacks `localStorage` de `tc_campaign_links`.
  - Si `/api/admin/metrics` devuelve `503`/`500` o falla la red, mostrar estado de error real con el detalle y botón **Reintentar**.
  - Si `/api/admin/links` falla al crear/editar/borrar, mostrar mensaje de error claro y devolver `false` (no simular guardado local).

#### 2. Corrección de disparadores de eventos en la tienda
- **`app/src/App.tsx`**:
  - No disparar `trackAnalyticsPageView` en `/admin`.
  - Depender solo de `location.pathname` (no de `location.search`) con guarda contra doble disparo en React `StrictMode` (evitar `pageview` duplicados si solo cambia query param o mount doble en desarrollo).
- **`app/src/features/order/components/OrderPage.tsx`**:
  - *(Decisión del usuario: Opción B)* Añadir `trackEcommerceEvent('view_content', parseProductPrice(currentProduct.price), { id: currentProduct.id, name: currentProduct.name, category: currentProduct.category, price: parseProductPrice(currentProduct.price) })` tras un retardo de `600 ms` (cancelable si el usuario sigue deslizando o cambia de categoría), incluyendo el producto inicial por defecto (`Frappé de Café`, `id: 29`) y deduplicación por producto en la sesión. Así se mide exposición real alineada con Meta Pixel; en la UI de `Más vistos` añadir una nota discreta indicando que el primer producto del carrusel recibe exposición inicial automática.
  - Seguir llamando a `trackViewContent` de Meta Pixel como hasta ahora (sin romper campañas de Meta).
- **`app/src/features/menu/components/ProductModal.tsx`**:
  - Añadir `trackEcommerceEvent('view_content', parseProductPrice(product.price), { id: product.id, name: product.name, category: product.category, price: parseProductPrice(product.price) })` cuando `isOpen && product` (con deduplicación por producto/sesión).
- **`app/src/features/order/components/ProductDetails.tsx` y `DesktopConfigPanel.tsx`**:
  - Enriquecer `metadata` de `add_to_cart` incluyendo `category` y `price` unitario junto a `id`, `name`, `quantity`, para que el ranking de productos funcione de forma uniforme.
- **`app/src/features/order/components/CartDrawer.tsx`**:
  - Incluir `items` (`[{ id, name, category, quantity, price }]`) y `totalCount` en `metadata` de `initiate_checkout`.
  - Disparar `initiate_checkout` solo una vez por huella del carrito (`items` + `totalAmount`) dentro de la ventana de deduplicación.
- **Flujos de checkout directo (`DesktopConfigPanel.tsx`, `OrderBar.tsx`, `DeliveryAddressModal.tsx`)**:
  - *(Decisión del usuario)* Emitir también `initiate_checkout` hacia **D1 únicamente** (sin tocar Meta Pixel) al iniciar el pedido directo (tanto al abrir `DeliveryAddressModal` desde `DesktopConfigPanel` / `OrderBar` como antes de `trackOrderPlacement` si ya existe dirección), reutilizando un helper `trackCheckoutStart(items, totalAmount, totalCount)` en `app/src/features/order/utils/whatsapp.ts` con la misma deduplicación por huella del carrito (`5 min`) que `CartDrawer`.
- **`app/src/features/order/utils/whatsapp.ts`**:
  - Todos los botones de pedido (`CartDrawer`, `DeliveryAddressModal`, `OrderBar`, `DesktopConfigPanel`) ya pasan por `trackOrderPlacement`. Centralizar ahí:
    - `trackCheckoutStart` (solo D1, dedupe `5 min` por huella de carrito)
    - `trackOrderPlacement` (guarda de deduplicación de `purchase` con ventana de `15 s` por huella de carrito, incluyendo `category` en cada ítem de `metadata.items`).
  - Asegurar que `sendBeacon` / `keepalive` se ejecute antes de `window.open(url, '_blank', ...)` en todos esos puntos (ya es así).
- **`app/functions/l/[slug].ts`**:
  - **Eliminar el `insert` de `eventType: 'pageview'` con `sessionId: 'link_...'`** que duplicaba la visita al redirigir.
  - *(Decisión del implementador)* Aplicar el filtro de bots/previewers (`WhatsApp`, `Meta`, `Telegram`, crawlers) **tanto** al incremento de `campaign_links.clicks_count` **como** al registro del evento `eventType: 'link_click'` (para que `Links & QR` y `Métricas` coincidan). El evento `link_click` guarda `sessionId: 'click_' + crypto.randomUUID().slice(0, 8)`, `utm_*`, `tag`, `path: link.targetPath`, `deviceType`, `country`, `city`.
  - `link_click` se usa **únicamente** para medir clics de enlaces cortos filtrados por fecha (y compararlos contra sesiones aterrizadas), **jamás** como `pageview`, visitante ni etapa del embudo.
  - *(Decisión del usuario — compatibilidad histórica)* En `/api/admin/metrics`, las filas antiguas `eventType === 'pageview'` cuyo `sessionId` empiece por `'link_'` **jamás** se cuentan como visitantes únicos, `pageViews`, dispositivos ni embudo; en cambio, **sí** se cuentan como clics históricos de enlace y se **segmentan** en el contrato y la UI (`linkClicksClean` vs `linkClicksLegacy`, aclarando que el segmento histórico puede incluir bots de vista previa).
  - *(Decisión del implementador)* Al leer en `/api/admin/metrics`, excluir también filas históricas con `path` empezando por `'/admin'` o `'/api'` para no distorsionar `30d`/`90d` con visitas internas previas.

---

### B. Contrato backend: `GET /api/admin/metrics`

#### Parámetros de consulta
- `range`: `'today' | '7d' | '30d' | '90d' | 'custom'` (default `'30d'`).
- `from`: `'YYYY-MM-DD'` (fecha local Colombia, usada cuando `range=custom`).
- `to`: `'YYYY-MM-DD'` (fecha local Colombia inclusive, usada cuando `range=custom`).
- Validar fechas (`YYYY-MM-DD`, `from <= to`, rango máximo 366 días para proteger D1); si son inválidas, responder `400`.
- `compare`: no es necesario flag aparte — siempre se calcula el período anterior inmediatamente contiguo de la misma duración en días (`prevFrom`..`prevTo`).

#### Cálculo de rangos en zona horaria Colombia (`UTC-5`)
- Un día local `YYYY-MM-DD` en Colombia va desde `YYYY-MM-DD 05:00:00` UTC inclusive hasta `(YYYY-MM-DD + 1) 05:00:00` UTC exclusivo.
- Sin `.limit(1000)` en las consultas agregadas: traer las filas del rango actual y del rango anterior usando `WHERE created_at >= ? AND created_at < ?` (aprovechando `idx_events_created_at`).
- Para la lista `recentEvents`, devolver los últimos `40` eventos del rango actual (excluyendo `link_click` si se prefiere, o marcándolos claramente con etiqueta `Clic enlace` y filtro opcional en UI).
- Nota de escala: si a futuro un rango de 365 días superara decenas de miles de filas, se migraría a `GROUP BY` SQL; hoy el parseo de `metadata` JSON para productos en Worker es rapidísimo (<50 ms para varios miles de eventos). Para seguridad, aplicar un tope alto y explícito en lectura (p. ej. `25000` filas) y exponer `truncated: boolean` si se alcanzara, de modo que nunca se corte silenciosamente como el `limit(1000)` anterior.

#### Respuesta JSON (`200 OK`)
```ts
interface MetricsResponse {
  period: {
    range: 'today' | '7d' | '30d' | '90d' | 'custom';
    from: string;        // YYYY-MM-DD (Colombia)
    to: string;          // YYYY-MM-DD (Colombia)
    days: number;
    prevFrom: string;
    prevTo: string;
    timezone: 'America/Bogota';
  };
  truncated: boolean;
  summary: {
    revenue: number;
    orders: number;
    avgOrderValue: number;        // revenue / orders (0 si no hay pedidos)
    conversionRate: number;       // (sesiones con compra / sesiones únicas) * 100
    uniqueSessions: number;       // excluye link_click y legacy link_*
    pageViews: number;            // solo pageview humanos
    productViews: number;         // view_content
    addToCartCount: number;       // add_to_cart (eventos)
    addToCartSessions: number;    // sesiones únicas con add_to_cart
    checkoutCount: number;        // initiate_checkout (eventos)
    checkoutSessions: number;     // sesiones únicas con initiate_checkout
    purchaseSessions: number;     // sesiones únicas con purchase
    linkClicks: number;           // linkClicksClean + linkClicksLegacy
    linkClicksClean: number;      // eventos 'link_click' filtrados de bots
    linkClicksLegacy: number;     // antiguos 'pageview' con session_id 'link_*' (pueden incluir bots)
    cartAbandonmentRate: number;  // (1 - purchaseSessions / addToCartSessions) * 100
  };
  previousSummary: {
    revenue: number;
    orders: number;
    avgOrderValue: number;
    conversionRate: number;
    uniqueSessions: number;
    productViews: number;
    linkClicks: number;
    linkClicksClean: number;
    linkClicksLegacy: number;
  };
  daily: Array<{
    date: string;         // YYYY-MM-DD (Colombia) — todos los días del rango rellenados con 0 si no hubo actividad
    revenue: number;
    orders: number;
    sessions: number;
    pageViews: number;
    productViews: number;
  }>;
  hourly: Array<{
    hour: number;         // 0..23 (hora Colombia)
    sessions: number;     // sesiones activas en esa hora
    orders: number;       // pedidos hechos en esa hora
    revenue: number;
  }>;
  funnel: Array<{
    id: 'visit' | 'view_content' | 'add_to_cart' | 'initiate_checkout' | 'purchase';
    stage: string;
    sessions: number;     // sesiones únicas acumulativas (monotónicas) que alcanzaron al menos esta etapa
    events: number;       // conteo bruto real del evento (contexto secundario)
    stepRate: number | null; // % que pasa desde la etapa anterior (0–100%)
    overallRate: number;     // % respecto a etapa 1 (Visita, 0–100%)
  }>;
  topProducts: Array<{
    id: string;
    name: string;
    category: string | null;
    views: number;           // conteo de eventos view_content
    viewSessions: number;    // sesiones únicas con view_content
    cartAdds: number;        // suma de quantity en add_to_cart (o 1 si falta)
    cartSessions: number;    // sesiones únicas con add_to_cart
    unitsSold: number;       // suma de quantity en purchase.metadata.items
    orders: number;          // pedidos únicos donde apareció el producto
    orderSessions: number;   // sesiones únicas con purchase del producto
    revenue: number;         // price * quantity acumulado en purchase
    viewToCartRate: number;  // cartSessions / viewSessions * 100 (acotado 0–100%, 0 si viewSessions=0)
    cartToOrderRate: number; // orderSessions / cartSessions * 100 (acotado 0–100%, 0 si cartSessions=0)
    conversionRate: number;  // orderSessions / viewSessions * 100 (acotado 0–100%, 0 si viewSessions=0)
  }>;
  campaigns: Array<{
    campaign: string;
    sessions: number;
    orders: number;
    revenue: number;
    conversionRate: number;
    linkClicks: number;       // linkClicksClean + linkClicksLegacy
    linkClicksClean: number;
    linkClicksLegacy: number;
  }>;
  sources: Array<{
    source: string;
    sessions: number;
    orders: number;
    revenue: number;
    conversionRate: number;
  }>;
  tags: Array<{
    tag: string;
    sessions: number;
    orders: number;
    revenue: number;
    conversionRate: number;
  }>;
  devices: Array<{
    device: 'mobile' | 'desktop' | 'tablet';
    sessions: number;
    orders: number;
    revenue: number;
    percentage: number;
  }>;
  locations: Array<{
    label: string;        // ej. "Bogotá, CO" o "Colombia" si no hay ciudad
    city: string | null;
    country: string;
    sessions: number;
    orders: number;
  }>;
  recentEvents: Array<{
    id: number;
    eventType: string;    // incluye 'link_click_legacy' al mapear antiguos 'link_*' para distinguirlos claramente
    path: string;
    utmSource: string | null;
    utmCampaign: string | null;
    tag: string | null;
    deviceType: string | null;
    city: string | null;
    country: string | null;
    value: number;
    productSummary: string | null; // ej. "2x Frappé Oreo (+1 más)" o nombre de producto
    createdAt: string;             // UTC SQLite string convertido a Colombia en UI
  }>;
}
```

#### Reglas de agregación importantes
- **Exclusión de rutas internas históricas:** ignorar filas con `path` empezando por `'/admin'` o `'/api'`.
- **Clics de enlace segmentados:**
  - `linkClicksClean`: filas con `eventType === 'link_click'` (nuevas, filtradas de bots).
  - `linkClicksLegacy`: filas históricas con `eventType === 'pageview'` y `sessionId.startsWith('link_')` (pueden incluir bots de vista previa; nunca se mezclan en `uniqueSessions`, `pageViews`, `devices`, `locations` ni `funnel`).
- **Sesiones únicas reales:** `sessionId` no vacío y sin prefijo `'link_'`, excluyendo `eventType === 'link_click'`.
- **Atribución por sesión para campañas/fuentes/etiquetas/dispositivos/ubicación**: si una sesión tiene `purchase` sin `utmCampaign` en ese evento puntual pero sí lo tuvo en su `pageview`, la atribución se resuelve priorizando el evento y si está vacío heredando el último `utmCampaign`/`utmSource`/`tag`/`deviceType`/`city`/`country` conocido de esa misma `sessionId` en el rango. (Así un pedido no se pierde como "Directo" si el usuario perdió el query param.)
- **Conversion Rate de campañas/fuentes/etiquetas**: `sesiones con compra / sesiones únicas * 100` (acotado entre `0` y `100%`, nunca >100%).
- **Embudo acumulativo monotónico por sesiones únicas:** si una sesión alcanzó una etapa posterior (ej. `purchase`), cuenta también como habiendo pasado por las etapas previas (`initiate_checkout`, `add_to_cart`, `view_content`, `visit`), garantizando `stepRate` y `overallRate` estrictamente en `0–100%` y una detección fiable de `"Mayor caída"`. El campo `events` conserva el conteo bruto real de cada tipo de evento para transparencia.
- **Tasas de conversión de productos (`topProducts`):** *(decisión del implementador)* se calculan siempre por sesiones únicas del producto (`viewSessions`, `cartSessions`, `orderSessions`) acotadas en `0–100%` para evitar valores `>100%` cuando alguien añade varias unidades, mientras los totales visibles siguen mostrando `views`, `cartAdds` (unidades agregadas), `unitsSold` (unidades vendidas), `orders` (pedidos) y `revenue`.
- **Horas pico cuando `range === 'today'`**: `daily` muestra el único día y además el gráfico de `hourly` (24h) toma protagonismo automático (o el gráfico principal permite alternar / mostrar `Por hora` automáticamente cuando el rango es de 1 solo día!).

---

### C. Rediseño UI del Dashboard (Mobile-First, paleta café/dorado existente)

Se mantiene la identidad oscura elegante de Tradicional Coffee (`#170E08`, `#23150D`, `#2B1B12`, `#3D291D`, `#C49C64`, `#E2C38F`, `#F4EDDF`, `#4ADE80`) y tipografías (`Syne`, `Plus Jakarta Sans`, `Cormorant Garamond`).

#### 1. Cabecera y barra de fechas (sticky y limpia en `360px`)
- **`AdminHeader.tsx`**: compacto en móvil (logo + título `Tradicional Admin` + botón refrescar; badge Zero Trust y correo colapsan limpio sin desbordar; tabs `Métricas` / `Links & QR` a ancho completo en móvil con `min-h-[40px]` para toque cómodo).
- **Barra de filtro de fechas** (en `MetricsView.tsx`):
  - Chips táctiles deslizables sin scrollbar: `Hoy`, `7d`, `30d`, `90d`, `Personalizado`.
  - Al elegir `Personalizado`, se despliega panel limpio con dos inputs `<input type="date">` (`Desde` / `Hasta`) y botón `Aplicar`.
  - Subtítulo discreto con el rango exacto y comparación: ej. `16 dic – 22 dic · vs 9 dic – 15 dic (Hora Colombia)`.
  - Si se está recargando otro rango, mostrar indicador sutil sobre los gráficos sin parpadear toda la pantalla a blanco/vacío.

#### 2. Resumen Ejecutivo (KPIs en 2×2 móvil, 4+2 en desktop)
Cuatro tarjetas principales con **valor grande, comparativa porcentual vs período anterior (`+18%` verde / `-6%` coral / `Sin datos previos` gris) y 1 línea clara**:
1. **Ingresos** (COP)
2. **Pedidos WhatsApp**
3. **Tasa de Conversión** (`sesiones que compran`)
4. **Ticket Promedio** (`Ingresos / Pedidos`)

Debajo (fila compacta de 2–3 chips/tarjetas secundarias en móvil):
- **Visitantes únicos** (`pageViews` vistas totales)
- **Vistas de producto** (`view_content`)
- **Abandono de carrito** (`% que agregaron pero no enviaron pedido`)

#### 3. Tendencia Principal (`DailyTrendChart.tsx` — SVG propio)
- Toggle tipo píldora: **Ingresos** | **Pedidos** | **Visitantes**.
- Cuando `range === 'today'`, muestra por defecto la serie **Por hora (00h–23h)** porque un solo punto diario no cuenta una historia; en `7d`/`30d`/`90d`/`custom` (>1 día) muestra la serie diaria con todos los días continuos.
- Área/línea suave + puntos discretos + grilla mínima horizontal.
- Eje X inteligente según ancho (`ResizeObserver` + thinning automático de etiquetas en móvil para que jamás se monten).
- **Interacción táctil mobile-first:** tocar o pasar el dedo/cursor por cualquier día/hora fija una franja resumen clara encima del gráfico (`20 dic · \$145.000 · 8 pedidos · 42 visitantes`). Cero tooltips microscópicos que se salen de la pantalla.

#### 4. Productos más rendidores (`HorizontalBarList.tsx` — HTML/SVG propio)
- Selector de métrica: **Más vendidos** | **Ingresos** | **Agregados** | **Más vistos**.
- Muestra Top 8 (con botón `Ver todos` si hay más).
- Cada fila es limpia y scaneable en `360px`: posición, nombre del producto, barra proporcional dorada/verde, valor principal y subtítulo útil (ej. `14 uds · 9 pedidos · \$252.000` o `38 vistas · 11 carrito → 5 pedidos · 13% conv.` donde las tasas salen de sesiones únicas del producto).
- Al ver la pestaña `Más vistos`, mostrar una nota discreta: *"El primer producto del carrusel recibe vista automática al permanecer ≥0,6 s en `/order`."*
- Estado vacío específico si aún no hay eventos de productos en el período.

#### 5. Embudo de Conversión (`FunnelChart.tsx`)
- 5 etapas acumulativas monotónicas por **sesiones únicas**: `Visitas`, `Vieron producto`, `Agregaron al carrito`, `Abrieron checkout`, `Pedido WhatsApp`.
- Cada barra muestra sesiones únicas + `% que avanzó desde el paso anterior` + pequeña nota destacando automáticamente **la mayor fuga** (ej. `"Mayor caída: de Ver producto a Carrito (-64%)"`).

#### 6. Horas Pico (`HourlyBarChart.tsx` — SVG propio)
- Gráfico compacto de 24 barras (`0h`–`23h`, hora Colombia) con toggle **Visitas** | **Pedidos**.
- Resalta la franja más fuerte con resumen en lenguaje simple arriba (ej. `"Hora pico de pedidos: 16:00 – 17:00"`).
- Al tocar una barra se muestra su detalle exacto en una sola línea debajo.

#### 7. Rendimiento por Campaña, Fuente y Etiqueta
- Tabs internos compactos: **Campañas** | **Fuentes** | **Etiquetas**.
- **En móvil (`< md`):** lista de tarjetas limpias con barra proporcional, visitantes, pedidos, `% conv.`, ingresos y (si hay clics de enlace corto) el desglose **limpios vs históricos (posibles bots)**.
- **En computador (`>= md`):** tabla compacta bien alineada con barra visual inline y ordenamiento claro por ingresos/pedidos/visitas.
- Si `linkClicksLegacy > 0` en el período, mostrar una banda informativa discreta en `Campañas` y/o junto al chip de `Clics enlace`: ej. `12 clics nuevos (filtrados) · 8 históricos (sin filtro de bots)`.

#### 8. Dispositivos y Ubicación
- **`DonutChart.tsx` (SVG propio):** reparto porcentual por **sesiones únicas** entre `Móvil`, `Computador` y `Tablet`, con leyenda clara (`sesiones`, `%` y `pedidos`).
- **Top ciudades / países** (de `cf-ipcity` / `cf-ipcountry`), compacta en lista con barras cortas.

#### 9. Actividad Reciente (plegable o al final)
- Filtros rápidos por tipo: `Todos`, `Pedidos`, `Checkout`, `Carrito`, `Vistas`, `Clics link`.
- Nombres claros en español (`Pedido WhatsApp`, `Abrió checkout`, `Agregó al carrito`, `Vio producto`, `Visita`, `Clic enlace`, `Clic enlace histórico`).
- Muestra resumen legible de producto/monto (`2x Frappé Oreo · \$36.000`), fuente/campaña, dispositivo y **fecha + hora en Colombia** (`22 dic, 4:15 p. m.`).
- Tarjetas compactas en móvil; tabla en computador.

#### 10. Estados explícitos (cero simulación)
- **Cargando:** skeletons sobrios con las dimensiones reales para evitar saltos de layout.
- **Error de DB / red (`503`, `500`, offline):** tarjeta visible de alerta explicando el problema (p. ej. si D1 no está conectado en ese entorno) + botón `Reintentar`.
- **Sin datos en el período:** estado vacío útil con sugerencia de ampliar el rango (`Ver últimos 30 días`).
- **Aviso de `truncated`:** banda discreta si se alcanzó el tope de lectura en un rango muy largo.

---

### D. Estructura de archivos y componentes

- **Backend / API / Redirección:**
  - `app/functions/api/metrics/track.ts` — validación estricta, filtro bots y rutas internas, `503` sin D1, timestamp UTC consistente.
  - `app/functions/api/admin/metrics.ts` — filtro por fechas (`America/Bogota`), comparativa período anterior, exclusión de `/admin`/`/api` históricos, clics segmentados (`linkClicksClean`/`linkClicksLegacy`), embudo monotónico y tasas por sesión única en `topProducts`, `503`/`500` explícito.
  - `app/functions/l/[slug].ts` — reemplaza `pageview` sintético por `link_click` y aplica el filtro de bots/previewers tanto a `clicks_count` como a `link_click`.
  - `app/vite.config.ts` — evitar `200 OK` ficticio en `/api/admin/*` y `/api/metrics/*` en `vite dev` (devolver `503` claro para forzar verdad en D1 o uso de `wrangler pages dev`).
- **Tracking cliente:**
  - `app/src/lib/analytics.ts` — quitar `localStorage` de eventos, añadir deduplicación (`view_content`, `initiate_checkout`, `purchase`), expiración de atribución, exclusión `/admin`.
  - `app/src/App.tsx` — excluir `/admin`, evitar duplicados por `location.search` / StrictMode.
  - `app/src/features/order/components/OrderPage.tsx` — `view_content` a D1 con retardo de `600 ms` + dedupe (incluyendo producto inicial por defecto — Opción B).
  - `app/src/features/menu/components/ProductModal.tsx` — `view_content` a D1.
  - `app/src/features/order/components/ProductDetails.tsx` — enriquecer `metadata` de `add_to_cart` con `category` y `price`.
  - `app/src/features/order/components/DesktopConfigPanel.tsx` — enriquecer `add_to_cart` y emitir `initiate_checkout` solo a D1 en pedido directo.
  - `app/src/features/order/components/OrderBar.tsx` — emitir `initiate_checkout` solo a D1 en botón rápido `PEDIR`.
  - `app/src/features/order/components/DeliveryAddressModal.tsx` — emitir `initiate_checkout` solo a D1 antes de `purchase` (con dedupe compartida si ya se abrió desde `CartDrawer`/`OrderBar`/`DesktopConfigPanel`).
  - `app/src/features/order/components/CartDrawer.tsx` — `items` en `initiate_checkout` y dedupe compartida.
  - `app/src/features/order/utils/whatsapp.ts` — `trackCheckoutStart` (solo D1, dedupe `5 min`), `category` en `purchase.metadata.items` y dedupe corto en `purchase` (`15 s`).
- **Admin UI & Charts (`0 KB` deps):**
  - `app/src/features/admin/types/metrics.ts` — tipos compartidos del contrato `/api/admin/metrics`.
  - `app/src/features/admin/utils/format.ts` — formateadores COP compactos, deltas `%`, fechas en `America/Bogota`, etiquetas de eventos en español.
  - `app/src/features/admin/components/DateRangeFilter.tsx` — selector de presets + rango personalizado.
  - `app/src/features/admin/components/charts/DailyTrendChart.tsx` — SVG área/línea/barras diario con `ResizeObserver` y readout táctil.
  - `app/src/features/admin/components/charts/HourlyBarChart.tsx` — SVG 24 barras con resaltado de hora pico y readout táctil.
  - `app/src/features/admin/components/charts/DonutChart.tsx` — SVG dona de dispositivos con leyenda accesible.
  - `app/src/features/admin/components/charts/FunnelChart.tsx` — embudo de sesiones únicas con alerta de mayor fuga.
  - `app/src/features/admin/components/charts/HorizontalBarList.tsx` — lista/ranking reutilizable con barras proporcionales para productos, campañas, fuentes, etiquetas y ubicaciones.
  - `app/src/features/admin/components/AdminHeader.tsx` — header responsive mejorado para móvil.
  - `app/src/features/admin/components/MetricsView.tsx` — composición limpia mobile-first de todas las secciones anteriores.
  - `app/src/features/admin/pages/AdminDashboard.tsx` — consumo estricto de D1, manejo de `range`/`from`/`to`, estados de error/loading/vacío sin `localStorage`.

---

## 6. Lo que queda a criterio del implementador

- Ajustes finos de espaciado, curvas/radios de los gráficos SVG, ticks del eje Y y animaciones respetando `prefers-reduced-motion`.
- Organización exacta de helpers internos en `app/functions/api/admin/metrics.ts` (se puede mantener en un solo archivo o extraer utilidades puras en `app/functions/api/admin/_metrics-utils.ts` si facilita pruebas locales — prefiriendo extracción pura para poder testear cálculo de zonas horarias, embudo y ranking de productos con Node sin D1!).
- Detalle visual del skeleton de carga y transición suave al cambiar fechas.
- Pruebas automatizadas unitarias de las funciones puras de agregación y verificación visual en navegador móvil (`390×844`) y desktop (`1280×800`).
