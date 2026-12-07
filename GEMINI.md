# GEMINI.md — Contexto Automático del Proyecto (`erikwebsite.com`)

Este archivo se carga automáticamente en **Antigravity (plan gratuito o pago)** dentro de `c:\Users\erikl\Downloads\WebErik` para mantener todas las reglas sin gastar tokens explicando el contexto.

## 1. Proyecto e Identidad
- **Sitio:** `https://erikwebsite.com` — Diseño Web de Alto Impacto y Consultoría SEO Técnica (AEO/GEO).
- **Dueño y autor único:** `Erik Ladstatter` (sin diéresis). Ubicación: San Juan, Argentina.
- **WhatsApp único oficial:** `5492645185359` (`https://wa.me/5492645185359`).
- **Memoria histórica y plan vigente:** Leer siempre `MEMORY.md` y `PLAN_SEMANAL_SEO.md` antes de cambios grandes.
- **Stack:** HTML estático multipágina + **Vite 6** + **Tailwind CSS v3** (`postcss.config.js`, `tailwind.config.js`, `src/styles/main.css`) + **Cloudflare Pages** (`public/_headers`, `public/_redirects`).

## 2. Oferta y Precios Reales Vigentes
- **Landing / Web de 1 sección (Argentina):** `$150.000 ARS` pago único (50% inicio / 50% al aprobar). Entrega en 3 a 5 días hábiles, hasta 2 rondas de revisiones. Mantenimiento opcional desde el mes 2: `$20.000 ARS/mes` (1° mes gratis, hosting veloz, SSL, hasta 3 cambios/mes). Buyout de código fuente: `$200.000 ARS` (10 mensualidades). Multipágina o funciones a medida se cotizan aparte.
- **Plataforma Multipágina para Agencias de Viajes (`/demos/agencia-viajes/`):** `$1.500.000 ARS` (hasta 30 salidas) + `$100.000 ARS/mes` (hasta 15 actualizaciones mensuales).
- **Auditoría SEO Técnica (`/auditoria-seo/`):** Servicio Done-For-You sobre código real (ARS a medida).
- **Internacional USD (`/en/`):** Landing `$199 USD` (+ `$20 USD/mes`, 1° mes gratis) | Technical SEO Audit `$150 USD` one-time | Done-For-You Technical Fix desde `$250 USD`.

## 3. Reglas Obligatorias (NO Romper Nunca)
- **Tono:** Español rioplatense con voseo natural (`vos, tenés, podés, hacé, revisá`) en español; inglés natural en `/en/`.
- **Anti-Slop:** Cero emojis, cero guiones largos (`—`) en prosa, cero `no solo... sino también`, cero tuteo neutro (`tú/debes/puedes`).
- **Regla #31 (Honestidad SEO):** JAMÁS prometer "aparecer primero en Google" ni "garantizar el puesto #1". Usar "posicionar lo más alto posible" o "competir por los primeros resultados".
- **Enlaces a clientes en portfolio (`index.html` y `en/index.html`):** Mantener `rel="noopener noreferrer nofollow"` en `3dmon.shop`, `winkstudioar.com` y `uaqtours.com.ar`.
- **Propuestas privadas (`propuestas/<cliente>/`):** Siempre `<meta name="robots" content="noindex, nofollow">`, excluidas de `sitemap.xml` y registradas en `vite.config.js`.
- **Artículos de `/blog/`:**
  - 100% tema claro editorial (`bg-[#fafafa] text-slate-900`), `h1` con `font-extrabold font-display` (Plus Jakarta Sans).
  - `<title>` `<= 60c`, `<h1>` `<= 78c`, `<meta name="description">` `<= 160c` (sincronizado con OG, Twitter y JSON-LD).
  - Bloque BLUF en primeras 50 palabras + 6 FAQs `<details name="faq-accordion">` con paridad 1:1 exacta contra Schema `FAQPage`.
  - `"author": {"@type": "Person", "name": "Erik Ladstatter"}`.
  - Conservar `<script id="ew-internal-filter">` y no disparar `fbq('track', 'Contact')` al cargar (solo `PageView`).
  - Formato compacto de tarjeta en `blog/index.html` (`.blog-card` con `.bc-img-link`, `.bc-body`, `.bc-meta`, `.bc-tag`, `.bc-time`, `.bc-h3`, `.bc-p`, `.bc-foot`, `.bc-cta`).
- **Dual-Sync obligatorio:** Mantener sincronizados `sitemap.xml` == `public/sitemap.xml`, `llms.txt` == `public/llms.txt`, e `images/*.png` == `public/images/*.png` (`< 450 KB`).

## 4. Verificación Antes de Commit/Push (PowerShell 5.1: usar `;`, nunca `&&`)
1. `python scratch/panel_erik.py --health` (debe dar 0 FAIL y 0 enlaces rotos).
2. `npm run build` (debe terminar sin errores).
3. `git push origin main` y luego `python scratch/panel_erik.py --notify <URLs>` para indexar en Google, IndexNow y Bing.
