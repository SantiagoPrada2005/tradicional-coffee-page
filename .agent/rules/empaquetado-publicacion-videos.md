---
trigger: always_on
description: Regla obligatoria post-render que organiza cada video terminado de Tradicional Coffee en marketing/publicaciones/ con video final, versión solo SFX, portada 1080x1920 (segura para grid 4:5 y 1:1) y copy completo por plataforma.
---

# Regla: Empaquetado de Publicación — Tradicional Coffee

## 1. Alcance y Disparador Obligatorio

Aplica **automáticamente después de aprobar cualquier video final** producido en `marketing/video-studio/`. Ningún video se considera terminado hasta que su paquete limpio listo para publicar exista y esté verificado en `marketing/publicaciones/`.

- `marketing/video-studio/` es el directorio de **producción, referencias y trabajo** (`work/`, `scripts/`, `references/`).
- `marketing/publicaciones/` es la única carpeta de **entrega limpia lista para subir a redes**.

---

## 2. Estructura Obligatoria de `marketing/publicaciones/`

```text
marketing/publicaciones/
├── INDEX.md                                 # Catálogo maestro (Fecha | Slug | Título | Formato | Duración | Estado | Carpeta)
└── <YYYY-MM-DD>_<slug>/
    ├── video.mp4                            # MP4 final aprobado (1080x1920, H.264 yuv420p, AAC, faststart, audio principal)
    ├── video_solo_sfx.mp4                   # Opcional: versión limpia solo SFX para enlazar audio nativo en TikTok/Reels
    ├── portada.png                          # Portada 1080x1920 diseñada sin subtítulos cortados, segura para grid 4:5 y 1:1
    ├── COPY.md                              # Copys listos para copiar y pegar por plataforma + 1er comentario + checklist
    └── metadata.json                        # Ficha estructurada del paquete
```

### Esquema mínimo de `metadata.json`
```json
{
  "slug": "<slug>",
  "fecha": "<YYYY-MM-DD>",
  "titulo": "<Título corto de portada>",
  "formato": "<ej. Stop-Reveal Producto / Reel Editorial / Showcase>",
  "duracion_sec": 0,
  "resolucion": "1080x1920",
  "fps": 30,
  "estado": "LISTO_PARA_SUBIR",
  "archivos": {
    "video": "video.mp4",
    "video_solo_sfx": "video_solo_sfx.mp4",
    "portada": "portada.png",
    "copy": "COPY.md"
  }
}
```

---

## 3. Estándar Obligatorio de Portada (`portada.png`)

- **Resolución:** `1080 × 1920` px (`9:16`, PNG).
- **Prohibido:** usar un fotograma crudo con subtítulos a mitad de oración o texto cortado por el feed.
- **Grid Safe Zone obligatoria:** todo titular principal, logo y sujeto clave debe quedar dentro del recorte central `4:5` / `1:1` del perfil de Instagram (`y: 440–1460 px`, `x: 90–990 px`).
- **Identidad visual Tradicional Coffee:**
  - Tipografía: `Plus Jakarta Sans` (display/sans) + `Cormorant Garamond` italic (editorial/subtítulo) desde `app/public/fonts/*.woff2`.
  - Paleta: crema `#F6EDDA` / `#FBF7EE`, dorado champagne `#D6BF90` / `#E8D4A8`, espresso `#503225`, oscuro `#1A1512` / `#0A0A0A`.
  - Sello de marca: `app/public/images/logo.webp`.
  - Scrim oscuro sutil superior/inferior para proteger la legibilidad sin tapar al sujeto central ni el producto.
- **Generación:** usar `node marketing/video-studio/scripts/render_cover.mjs`.
- **Inspección visual obligatoria:** revisar `portada.png` con `read_file` antes de aprobar el paquete.

---

## 4. Estándar Obligatorio de Copy (`COPY.md`)

Redactado en español colombiano natural alineado a **Tradicional Coffee** (`Cra. 7 #7-40, Parque Central Elías Guerrero, Roldanillo, Valle del Cauca` · `@tradicional_coffee_roldanillo` · `@tradicionalcoffeerol` · `tradicional-coffee.shop` · WhatsApp `+57 314 777 4388`). Debe incluir:

1. **Instagram Reels:** gancho en la primera línea (visible antes de *"más"*), desarrollo breve de experiencia en el Parque Central, CTA claro (visita o pedido en línea / WhatsApp) y `5` hashtags nicho/Roldanillo.
2. **TikTok:** versión directa y conversacional, pregunta corta de interacción y `4–5` hashtags.
3. **YouTube Shorts:** Título `<= 70` caracteres + Descripción SEO corta con ubicación y `tradicional-coffee.shop`.
4. **Primer Comentario Fijado:** refuerzo con ubicación exacta, horario (`Todos los días 8:00 a. m. – 10:00 p. m.`) y `tradicional-coffee.shop`.
5. **Checklist pre-subida:** verificación rápida antes de publicar (portada centrada en grid `4:5`, audio nativo si se usa `video_solo_sfx.mp4`, comentario fijado, ubicación Parque Central Roldanillo).

---

## 5. Entrega Obligatoria al Usuario en Chat

Cada vez que se termine un video, la respuesta final al usuario debe incluir obligatoriamente:
1. Enlaces clicables (`file://`) a `video.mp4`, `video_solo_sfx.mp4` (si aplica), `portada.png`, `COPY.md` e `INDEX.md`.
2. Los **copys principales listos para copiar y pegar** directamente en el mensaje.
