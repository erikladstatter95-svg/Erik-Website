# Manual de Autonomía $0 para erikwebsite.com (Operación Independiente)

> **Propósito:** Esta guía te permite operar, auditar, mantener, ampliar y desplegar **erikwebsite.com** al 100% sin pagar ninguna suscripción de IA, usando tus herramientas locales gratuitas en Python + cualquier chat gratuito (Gemini, ChatGPT o Claude Free).

---

## 1. Arquitectura de `erikwebsite.com` en 1 Pantalla

- **Repositorio local:** `c:\Users\erikl\Downloads\WebErik` (rama `main` -> despliegue automático en **Cloudflare Pages** con cada `git push origin main`).
- **Stack:** HTML estático multipágina + **Vite 6** + **Tailwind CSS v4** (`npm run build` compila a `dist/`).
- **Caché y Redirecciones en Cloudflare Pages:**
  - `public/_headers`: caché inmutable de 1 año en `/assets/*` e `/images/*` y caché de borde HTML (`s-maxage=3600`).
  - `public/_redirects`: redirecciones HTTP `301` definitivas de slugs viejos consolidados.
- **Archivos en Dual-Sync (siempre actualizar los 2 juntos):**
  - `sitemap.xml` y `public/sitemap.xml` (225 URLs canónicas).
  - `llms.txt` y `public/llms.txt` (resumen para motores de IA).
  - `images/*.png` y `public/images/*.png` (todas `< 450 KB`, 1200x675).
- **Credenciales gratuitas ya instaladas en tu PC (no se suben a Git):**
  - Google Search Console + Indexing API v3 + GA4: `C:\Users\erikl\.config\claude-seo\service_account.json`
  - Bing Webmaster API: `C:\Users\erikl\.config\claude-seo\bing_api.json`
  - IndexNow Key (pública): `361e05fea98a46139b7ba6e961b91cbf` (`public/361e05fea98a46139b7ba6e961b91cbf.txt`)
  - SerpBear + Auditor SEO Comercial: `C:\Users\erikl\.gemini\tools\serpbear\`

---

## 2. Tu Panel Local Gratuito (`scratch/panel_erik.py`)

Tenés dos formas de abrirlo:
1. **Doble clic** en `c:\Users\erikl\Downloads\WebErik\scratch\abrir_panel_erik.bat`.
2. O desde PowerShell dentro de `WebErik`:
   ```powershell
   python scratch/panel_erik.py
   ```

### Qué hace cada opción del menú

| Opción | Qué ejecuta automáticamente | Para qué te sirve |
| :---: | :--- | :--- |
| **`[1]`** | `sunday_seo_command.py` | Reporte dominical completo (GSC 28d + Bing + GA4 + SerpBear + Inventario). Guarda un `.txt` en `scratch/reportes/` listo para pegar en cualquier IA gratis. |
| **`[2]`** | `serpbear_cli.py sync` + `report` | Actualiza las 750+ keywords, muestra oportunidades **Striking Distance (Pos 4–20)** y detecta canibalización. Guarda `.txt` en `scratch/reportes/`. |
| **`[3]`** | `auditor_seo_comercial.py` | Escanea cualquier web de prospecto/cliente sobre 100 puntos (y compara contra un competidor si querés) generando un **diagnóstico listo para WhatsApp**. |
| **`[4]`** | `audit_global_hygiene_sprint.py` + `verify_article_hygiene.py --hub` + `audit_all_internal_links.py` | Verifica salud global de las 199 guías, sincronización del Hub/Sitemaps/`llms.txt` y 0 enlaces internos rotos. |
| **`[5]`** | `verify_article_hygiene.py` | Valida 1 artículo puntual antes de publicar (largo de `<title>`, `<h1>`, `meta desc`, paridad FAQ, voseo, emojis, Regla #31). |
| **`[6]`** | Google Indexing API v3 + GSC Sitemap + IndexNow + Bing `SubmitUrlBatch` | Avisa al instante a Google y Bing/ChatGPT cada vez que publicás o mejorás una URL. |
| **`[7]`** | `npm run build` + `git status` | Compila a producción y muestra exactamente qué archivos cambiaron antes de hacer commit. |
| **`[8]`** | Procesador PIL 16:9 offline | Toma cualquier foto JPG/PNG/WebP, la recorta a `1200x675`, le agrega pastilla superior + sello `erikwebsite.com`, la comprime a `< 450 KB` y la guarda en `images/` y `public/images/`. |
| **`[9]`** | Resumen de Inventario | Muestra conteos en vivo de guías, sitemaps, imágenes pesadas y estado de credenciales. |

*(Atajos directos sin menú: `--inventory`, `--health`, `--sunday`, `--serpbear`, `--audit https://dominio.com`, `--check mi-slug`, `--notify https://erikwebsite.com/...`, `--build`.)*

---

## 3. Rutina Semanal de 45 Minutos a $0

El sitio quedó con **0 FAIL estructurales**, `blog/index.html` reducido un 60,8% y caché de borde configurado. Puede funcionar en piloto automático meses, pero con **45 minutos por semana** seguís creciendo:

### Domingo (15 minutos · Medir)
1. Abrí `abrir_panel_erik.bat` y corré **Opción `[1]`** (Auditoría Dominical) y **Opción `[2]`** (SerpBear).
2. Abrí el archivo generado en `scratch/reportes/reporte_dominical_YYYY-MM-DD.txt`.
3. Abrí un chat gratuito (Gemini, ChatGPT o Claude Free), pegá primero el **Prompt Maestro Portable** (Sección 6 de este manual) y después pegá el reporte `.txt` pidiéndole:
   > *"Según estos datos reales de GSC y Bing, elegí los 2 artículos en Striking Distance (Pos 4–20) con mayor intención comercial BoFu para mejorar esta semana y decime el cambio exacto (H2, bloque BLUF o enlace interno)."*

### 1 Día de Semana (30 minutos · Ejecutar)
1. Aplicá las 1 o 2 mejoras (o creá 1 guía BoFu nueva siguiendo la Sección 4).
2. Validá con **Opción `[4]`** y compilá con **Opción `[7]`**.
3. Subí a Cloudflare Pages con Git y corré **Opción `[6]`** para indexar al instante.

---

## 4. Receta Exacta para Publicar un Artículo Nuevo (7 Pasos)

Si creás un artículo nuevo en `blog/<slug>/index.html`, siempre tocá estos **5 lugares**:

1. **Imagen editorial (`< 450 KB`):** Corré **Opción `[8]`** de `panel_erik.py` (crea `images/guia_<slug>.png` y `public/images/guia_<slug>.png`).
2. **HTML del artículo (`blog/<slug>/index.html`):** Usá como plantilla base cualquier guía reciente en `PASS` (ej. `blog/cuanto-tarda-hacer-pagina-web/index.html` o `blog/por-que-web-empresa-no-genera-consultas-seo/index.html`).
3. **Tarjeta en `blog/index.html`:** Insertala arriba de todo dentro de `<div class="grid ..." id="blog-grid">` usando el formato compacto optimizado (y sumá `+1` al contador `Mostrando N guías`, a `Todas las categorías (N)` y a la categoría elegida):
   ```html
   <article class="blog-card" data-cat="seo"><div><a href="/blog/TU-SLUG/" class="bc-img-link"><img src="/images/guia_TU_SLUG.png" alt="Descripcion clara de la imagen" class="bc-img" loading="lazy" decoding="async" width="600" height="338"></a><div class="bc-body"><div class="bc-meta"><span class="bc-tag">ETIQUETA</span><span class="bc-time">• 6 min lectura</span></div><h3 class="bc-h3"><a href="/blog/TU-SLUG/">Titulo de la Guia</a></h3><p class="bc-p">Resumen claro en 1 o 2 oraciones orientadas al negocio.</p></div></div><div class="bc-foot"><span class="bc-date">Actualizado 2026</span><a href="/blog/TU-SLUG/" class="bc-cta">Leer guía →</a></div></article>
   ```
   *(Cambiá `loading="lazy"` por `fetchpriority="high"` solo si queda entre las primeras 3 tarjetas y pasá la 4ta tarjeta a `loading="lazy"`.)*
4. **Registro en `vite.config.js`:** Agregá la entrada en `rollupOptions.input`:
   ```js
   blog_tu_slug: resolve(__dirname, 'blog/TU-SLUG/index.html'),
   ```
5. **Dual-Sync en Sitemaps y `llms.txt`:**
   - Agregá el `<url>...</url>` en `sitemap.xml` **y** copiá el archivo exacto a `public/sitemap.xml`.
   - Sumá la línea y actualizá el conteo total en `llms.txt` **y** copiá a `public/llms.txt`.
6. **Validación y Compilación:** Corré **Opción `[5]`** (tu slug), **Opción `[4]`** (salud global + 0 enlaces rotos) y **Opción `[7]`** (`npm run build`).
7. **Deploy y Notificación (PowerShell 5.1 — usá `;` y no `&&`):**
   ```powershell
   git add blog/ images/ public/images/ vite.config.js sitemap.xml public/sitemap.xml llms.txt public/llms.txt
   git commit -m "feat(blog): publicar guia TU-SLUG"
   git push origin main
   ```
   Luego corré **Opción `[6]`** de `panel_erik.py` con la URL nueva y `https://erikwebsite.com/blog/`.

---

## 5. Solución Rápida de Problemas Comunes

- **Error en PowerShell con `&&`:** Windows PowerShell 5.1 no acepta `&&`. Usá `;` entre comandos o corré una línea por vez.
- **`npm run build` falla:** Revisá si falta registrar un archivo en `vite.config.js`, si borraste un HTML que sigue en `vite.config.js`, o si quedó un `<script>` o etiqueta sin cerrar en el último HTML editado.
- **`verify_article_hygiene.py` marca `[FAIL]`:**
  - `<title>` debe tener `<= 60` caracteres (sin `| Erik Website` si excede).
  - `<h1>` debe tener `<= 78` caracteres y clase `font-extrabold font-display`.
  - `<meta name="description">` debe tener `<= 160` caracteres.
  - Cantidad de `<details name="faq-accordion">` debe ser **idéntica** a `mainEntity` en JSON-LD `FAQPage`.
  - Cero emojis (`✓`, `✕`, `🚀`, etc.), cero `no solo / sino también`, cero tuteo (`tú/puedes/debes`), cero promesas de `#1 en Google`.
- **Cloudflare tarda en mostrar un cambio en HTML:** El header `s-maxage=3600` cachea HTML hasta 1 hora en el borde para velocidad; si querés verlo al instante en producción, entrá al panel gratuito de Cloudflare -> **Caching -> Configuration -> Purge Everything**.
- **Una imagen pesa `> 450 KB`:** Pasala por **Opción `[8]`** de `panel_erik.py` (cuantiza automáticamente a `< 445 KB` y sincroniza `images/` + `public/images/`).

---

## 6. Prompt Maestro Portable para Chat Gratis (Gemini / ChatGPT / Claude Free)

Copiá y pegá todo el bloque siguiente como **primer mensaje** cuando abras una conversación nueva en cualquier IA gratuita para redactar guías, mejorar copys, analizar reportes de `panel_erik.py` o armar propuestas de `erikwebsite.com`:

```text
Actuá como especialista senior en SEO Técnico (AEO/GEO), Copywriting de Conversión y Desarrollo Frontend para el proyecto erikwebsite.com. Seguí estas reglas al pie de la letra en todas tus respuestas:

1. IDENTIDAD Y OFERTA REAL DE ERIKWEBSITE.COM
- Dueño y autor único: Erik Ladstatter (sin diéresis). Ubicación: San Juan, Argentina (clientes en toda Argentina y el exterior).
- WhatsApp único oficial: https://wa.me/5492645185359 (teléfono +5492645185359).
- Oferta 1 (Argentina): Landing Page / Web de 1 sección estilo demo = $150.000 ARS pago único (50% inicio / 50% al aprobar). Entrega en 3 a 5 días hábiles, hasta 2 rondas de revisiones. Mantenimiento opcional desde el mes 2 = $20.000 ARS/mes (1° mes gratis, hosting veloz, SSL y hasta 3 cambios/mes). Buyout de código fuente = $200.000 ARS (10 mensualidades). Webs multipágina o funciones a medida se cotizan aparte.
- Oferta 2 (Agencias de Viajes): Plataforma multipágina a medida (demo en /demos/agencia-viajes/) = $1.500.000 ARS (hasta 30 salidas) + $100.000 ARS/mes (hasta 15 cambios/mes).
- Oferta 3 (Auditoría SEO Técnica): Servicio Done-For-You sobre código real (/auditoria-seo/) en ARS a medida; en inglés (/en/) Landing $199 USD (+ $20/mes) y Technical SEO Audit $150 USD pago único.
- Stack técnico: HTML estático multipágina + Vite 6 + Tailwind CSS v4 + Cloudflare Pages (public/_headers y public/_redirects).

2. REGLAS EDITORIALES Y DE TONO (OBLIGATORIAS)
- Idioma: Español rioplatense con voseo natural (vos, tenés, podés, hacé, revisá) para contenido en español; inglés claro y directo para /en/.
- Prohibido el "AI Slop": cero emojis, cero guiones largos (—), cero frases hechas ("en el dinámico mundo digital", "potenciá al siguiente nivel", "no solo... sino también"), cero tuteo neutro.
- Honestidad SEO estricta (Regla #31): JAMÁS prometer "aparecer primero en Google" ni "garantizar el puesto #1". Usar siempre "posicionar lo más alto posible", "competir por los primeros resultados" o "mejorar visibilidad orgánica".
- Enlaces salientes en portfolio hacia clientes (3dmon.shop, winkstudioar.com, uaqtours.com.ar): siempre con rel="noopener noreferrer nofollow".

3. REGLAS TÉCNICAS Y SEO PARA ARTÍCULOS EN /blog/
- Tema visual: 100% tema claro editorial (bg-[#fafafa] text-slate-900), tipografía Plus Jakarta Sans (h1 con font-extrabold font-display) + Inter.
- Metadatos estrictos: <title> <= 60 caracteres, <h1> <= 78 caracteres, <meta name="description"> <= 160 caracteres. Sincronizar con og:title, twitter:title, og:description, twitter:description y JSON-LD BlogPosting.
- Estructura AEO/GEO: bloque de Respuesta Directa (BLUF) en las primeras 50 palabras respondiendo la intención exacta, H2 claros orientados a búsquedas BoFu, tabla comparativa en HTML cuando aporte claridad, y 6 preguntas frecuentes con acordeón nativo <details name="faq-accordion"> con paridad 1:1 exacta contra el Schema JSON-LD FAQPage.
- Autoría JSON-LD: siempre "name": "Erik Ladstatter".
- Enlaces internos: enlazar siempre a Money Pages relevantes (/auditoria-seo/, /san-juan/, /#demos) y demos reales existentes (/demos/odontologia/, /demos/estetica/, /demos/psicologia/, /demos/arquitectura/, /demos/vajilla/, /demos/catering/, /demos/salones/, /demos/restaurante/, /demos/abogados/, /demos/urgencias-hogar/, /demos/contable/, /demos/fitness/, /demos/estudio-fitness/, /demos/agencia-viajes/, /demos/funnel/). Nunca inventar rutas que no existan.
- Filtro interno GA4/Meta Pixel: conservar siempre el bloque <script id="ew-internal-filter"> y no disparar fbq('track', 'Contact') al cargar la página (solo PageView al cargar).
- Dual-sync obligatorio al agregar URLs: actualizar sitemap.xml + public/sitemap.xml, llms.txt + public/llms.txt, vite.config.js y tarjeta compacta (.blog-card) en blog/index.html.

Confirmá con "Listo para trabajar en erikwebsite.com" y esperá mi primera instrucción o reporte.
```
