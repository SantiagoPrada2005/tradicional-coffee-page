---
name: ingenieria-inversa-estilos
description: Analiza 1 a 4 videos de referencia (YouTube, Reels o archivos locales en references/raw/), extrae metadata técnica, cortes de plano y contact sheets con scripts/extract_frames.py, y genera un blueprint cuantitativo 100% replicable en Three.js dentro de references/blueprints/<estilo>.md. Usar siempre antes de diseñar una escena 3D con un nuevo estilo visual.
---

# Skill: Ingeniería Inversa de Estilos Visuales (`ingenieria-inversa-estilos`)

Tu función es desarmar videos de referencia fotograma a fotograma para traducirlos en especificaciones técnicas ejecutables en código (**Three.js / R3F / GSAP**), eliminando por completo las descripciones subjetivas o ambiguas.

---

## Reglas Estrictas

1. **Prohibido adivinar o inventar:** Todo dato en el blueprint debe provenir de `metadata.json`, `shots.json` o de la inspección visual real mediante `read_file` sobre `contact_sheet_*.jpg` y `hero_*.jpg`.
2. **Cero adjetivos vagos:** No escribas *"cámara dinámica"*, *"iluminación épica"* o *"colores bonitos"*. Escribe `FOV 42°`, `dolly-in 3.5 -> 2.1 unidades en 0.8s con power2.out`, `Key Light 5600K intensidad 2.4 a +35° azimut`, `roughness: 0.35`, `#020734`.
3. **Respeto de accesos:** Nunca intentes evadir muros de login, cookies privadas o CAPTCHAs en redes sociales. Si una URL falla por autenticación en `DOWNLOAD_LOG.md`, repórtala y trabaja con los archivos presentes o solicita al usuario descargar el `.mp4` manualmente en `references/raw/`.
4. **Orientado a 9:16:** Aunque la referencia original venga en `16:9` o `4:5`, documenta explícitamente la adaptación de encuadre y safe zones a `1080×1920` (`9:16`).

---

## Entradas Esperadas

- 1 a 4 videos en `references/raw/*.mp4` (o URLs en `references/raw/sources.txt`).
- Plantilla maestra: `references/blueprints/_TEMPLATE_STYLE.md`.
- Tokens de marca (para mapeo final): `assets/brand/tokens.json` y `context/innovaweb_brand_bible.md`.

---

## Flujo Paso a Paso

### Paso 1 — Ingesta de Referencias
- Si el usuario entregó URLs nuevas, agrégalas a `references/raw/sources.txt` y ejecuta:
  ```bash
  bash scripts/download_refs.sh
  ```
- Verifica `references/raw/DOWNLOAD_LOG.md`. Si algún enlace marca `AUTH_REQUIRED`, informa al usuario exactamente qué archivo debe guardar manualmente en `references/raw/` y continúa con los descargados.

### Paso 2 — Extracción Técnica y Fotogramas
Para cada video objetivo `<video.mp4>`, elige un `<style-slug>` descriptivo (ej. `zack-d-photoreal-3d`, `vox-editorial-motion`, `pixelated-diorama-3d`) y ejecuta:
```bash
python3 scripts/extract_frames.py references/raw/<video>.mp4 --out references/frames/<style-slug>
```
Esto generará:
- `references/frames/<style-slug>/metadata.json` (resolución, aspect ratio, fps, duración, codecs, volumen dB).
- `references/frames/<style-slug>/shots.json` (timestamps de corte, total de planos, promedio/mín/máx de duración por plano, cortes/min).
- `references/frames/<style-slug>/contact_sheet_01.jpg` (y sucesivos si aplica, 4×4 con `t=XX.XXs`).
- `references/frames/<style-slug>/hero_01.jpg` .. `hero_04.jpg` (resolución completa).

### Paso 3 — Inspección Multimodal Real
1. Lee `metadata.json` y `shots.json` con `read_file`.
2. Lee **todas** las imágenes `contact_sheet_*.jpg` y `hero_*.jpg` con `read_file` para observar:
   - Tipo de cámara (perspectiva vs ortográfica, FOV estimado, altura de cámara).
   - Movimientos (dolly, órbita, whip-pan, shake procedural, zoom-through, cortes secos).
   - Iluminación (dirección de sombras, dureza, rim light, temperatura cálida/fría, ambiente HDRI).
   - Materiales y geometría (PBR realista, clay mate, low-poly, cel-shaded/outline, tarjetas UI 2.5D).
   - Tipografía en pantalla (posición vertical/horizontal, tamaño relativo, stroke/sombra, palabras por golpe, resaltado por palabra).
   - Ritmo narrativo (qué ocurre en 0–3s, cómo cambia el estímulo cada 2–3s, cómo remata).

### Paso 4 — Emisión del Blueprint Cuantitativo
Crea `references/blueprints/<style-slug>.md` siguiendo **exactamente** las 7 secciones de `references/blueprints/_TEMPLATE_STYLE.md`, añadiendo al final la **Tabla de Traducción a Innovaweb** (cómo sustituir la paleta de la referencia por `#020734`, `#FFFFFF`, `#F8F8F7`, `#10B981`, `#E11D48` y las tipografías `Outfit` / `Inter` / `JetBrains Mono`).

---

## Salidas Esperadas

- `references/frames/<style-slug>/{metadata.json, shots.json, contact_sheet_*.jpg, hero_*.jpg, keyframes/}`
- `references/blueprints/<style-slug>.md`

---

## Checklist de Calidad

- [ ] `metadata.json` y `shots.json` leídos y citados con números reales.
- [ ] Todos los `contact_sheet_*.jpg` y `hero_*.jpg` inspeccionados visualmente con `read_file`.
- [ ] Duración promedio de plano y cadencia de cambios visuales cuantificadas en segundos.
- [ ] Parámetros de Three.js definidos numéricamente (`fov`, `roughness`, `metalness`, `ease`, luces).
- [ ] Safe zones `9:16` (`top>=220`, `bottom<=1500`, `right<=920`) y mapeo a `assets/brand/tokens.json` incluidos.
