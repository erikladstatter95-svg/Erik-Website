/**
 * Barra contextual discreta de conversión para los 201 artículos del /blog/
 * - 0 CLS (fixed bottom, aparece tras superar 32% de lectura o 550px)
 * - Detecta automáticamente el tema del artículo y prearma el mensaje de WhatsApp
 * - Botón de cierre recordado en sessionStorage
 */

const WA_PHONE = '5492645185359';

function getArticleContext() {
  const path = (window.location.pathname || '').toLowerCase();
  const h1 = document.querySelector('h1');
  const rawTitle = (h1 ? h1.textContent : document.title || 'una guía del blog')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 72);

  if (
    path.includes('seo') ||
    path.includes('google-search-console') ||
    path.includes('velocidad') ||
    path.includes('core-web-vitals') ||
    path.includes('indexar') ||
    path.includes('canibalizacion') ||
    path.includes('crawl-budget') ||
    path.includes('schema-markup') ||
    path.includes('robots-txt') ||
    path.includes('canonica') ||
    path.includes('llms-txt') ||
    path.includes('bing-webmaster') ||
    path.includes('analytics') ||
    path.includes('tag-manager') ||
    path.includes('utm') ||
    path.includes('eeat') ||
    path.includes('ctr') ||
    path.includes('hackeado')
  ) {
    return {
      badge: 'Auditoría SEO Técnica',
      copy: '¿Querés que revisemos tu web y te digamos qué te frena en Google?',
      ctaText: 'Revisar mi web',
      secondaryHref: '/auditoria-seo/',
      secondaryText: 'Ver auditoría',
      waMsg: `Hola Erik! Estaba leyendo "${rawTitle}" y quiero consultar para revisar y optimizar mi sitio web.`
    };
  }

  if (
    path.includes('dominio') ||
    path.includes('nic-argentina') ||
    path.includes('correo-corporativo') ||
    path.includes('outlook') ||
    path.includes('ssl') ||
    path.includes('hosting') ||
    path.includes('dns')
  ) {
    return {
      badge: 'Ya tenés el primer paso',
      copy: '¿Te falta tu página web profesional? Lista en 3 a 5 días ($150.000 pago único).',
      ctaText: 'Consultar por WhatsApp',
      secondaryHref: '/#demos',
      secondaryText: 'Ver 15 demos',
      waMsg: `Hola Erik! Estaba leyendo "${rawTitle}" y quiero consultar para armar mi página web profesional.`
    };
  }

  if (
    path.includes('google-maps') ||
    path.includes('resenas') ||
    path.includes('diseno-web-')
  ) {
    return {
      badge: 'Web + Google Maps',
      copy: 'Web rápida + ficha de Google Maps optimizada en 5 días ($150.000 pago único).',
      ctaText: 'Consultar por WhatsApp',
      secondaryHref: '/#demos',
      secondaryText: 'Ver demos',
      waMsg: `Hola Erik! Estaba leyendo "${rawTitle}" y quiero consultar por una web optimizada para Google Maps y WhatsApp.`
    };
  }

  return {
    badge: 'Web Propia · 0% Comisión',
    copy: 'Landing o catálogo a WhatsApp listo en 3 a 5 días ($150.000 ARS pago único).',
    ctaText: 'Consultar por WhatsApp',
    secondaryHref: '/#demos',
    secondaryText: 'Ver demos',
    waMsg: `Hola Erik! Estaba leyendo "${rawTitle}" y quiero consultar para hacer la web de mi negocio.`
  };
}

export function initBlogFloatingCTA() {
  const path = (window.location.pathname || '').toLowerCase();
  if (!path.startsWith('/blog/') || path === '/blog/' || path === '/blog/index.html') {
    return;
  }

  try {
    if (sessionStorage.getItem('ew_blog_cta_closed') === '1') return;
  } catch (e) {
    // Ignorar en modo privado estricto
  }

  if (document.getElementById('ew-blog-sticky-cta')) return;

  const ctx = getArticleContext();
  const waUrl = `https://wa.me/${WA_PHONE}?text=${encodeURIComponent(ctx.waMsg)}`;

  if (!document.getElementById('ew-blog-cta-style')) {
    const style = document.createElement('style');
    style.id = 'ew-blog-cta-style';
    style.textContent = `
      #ew-blog-sticky-cta{position:fixed;left:12px;right:12px;bottom:14px;z-index:48;max-width:760px;margin:0 auto;background:rgba(15,23,42,.96);color:#f8fafc;border:1px solid rgba(16,185,129,.35);border-radius:18px;box-shadow:0 16px 40px -10px rgba(0,0,0,.45);backdrop-filter:blur(12px);padding:11px 14px;display:flex;align-items:center;justify-content:space-between;gap:12px;transform:translateY(120%);opacity:0;pointer-events:none;transition:transform .32s cubic-bezier(.22,1,.36,1),opacity .26s ease;font-family:'Inter',system-ui,sans-serif}
      #ew-blog-sticky-cta.ew-visible{transform:translateY(0);opacity:1;pointer-events:auto}
      #ew-blog-sticky-cta .ew-cta-info{min-width:0;flex:1}
      #ew-blog-sticky-cta .ew-cta-badge{display:inline-block;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:#34d399;margin-bottom:2px}
      #ew-blog-sticky-cta .ew-cta-copy{font-size:12px;line-height:1.35;color:#e2e8f0;margin:0}
      #ew-blog-sticky-cta .ew-cta-actions{display:flex;align-items:center;gap:8px;flex-shrink:0}
      #ew-blog-sticky-cta .ew-cta-sec{display:none;font-size:12px;font-weight:600;color:#cbd5e1;text-decoration:none;padding:8px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.15);transition:background .15s,color .15s;white-space:nowrap}
      #ew-blog-sticky-cta .ew-cta-sec:hover{background:rgba(255,255,255,.1);color:#fff}
      #ew-blog-sticky-cta .ew-cta-wa{display:inline-flex;align-items:center;gap:6px;background:#10b981;color:#022c22;font-size:12px;font-weight:700;text-decoration:none;padding:9px 14px;border-radius:999px;white-space:nowrap;transition:background .15s,transform .15s}
      #ew-blog-sticky-cta .ew-cta-wa:hover{background:#34d399}
      #ew-blog-sticky-cta .ew-cta-wa:active{transform:scale(.97)}
      #ew-blog-sticky-cta .ew-cta-close{background:transparent;border:none;color:#94a3b8;width:28px;height:28px;border-radius:999px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;font-size:16px;line-height:1;padding:0;flex-shrink:0}
      #ew-blog-sticky-cta .ew-cta-close:hover{background:rgba(255,255,255,.1);color:#fff}
      @media(min-width:640px){#ew-blog-sticky-cta{padding:12px 18px;bottom:18px}#ew-blog-sticky-cta .ew-cta-copy{font-size:13px}#ew-blog-sticky-cta .ew-cta-sec{display:inline-flex}}
    `;
    document.head.appendChild(style);
  }

  const bar = document.createElement('aside');
  bar.id = 'ew-blog-sticky-cta';
  bar.setAttribute('aria-label', 'Consulta rápida por WhatsApp');
  bar.innerHTML = `
    <div class="ew-cta-info">
      <span class="ew-cta-badge">${ctx.badge}</span>
      <p class="ew-cta-copy">${ctx.copy}</p>
    </div>
    <div class="ew-cta-actions">
      <a href="${ctx.secondaryHref}" class="ew-cta-sec">${ctx.secondaryText}</a>
      <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="ew-cta-wa">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981z"/></svg>
        <span>${ctx.ctaText}</span>
      </a>
      <button type="button" class="ew-cta-close" aria-label="Cerrar barra de consulta">&times;</button>
    </div>
  `;

  document.body.appendChild(bar);

  const closeBtn = bar.querySelector('.ew-cta-close');
  let dismissed = false;
  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      dismissed = true;
      bar.classList.remove('ew-visible');
      try {
        sessionStorage.setItem('ew_blog_cta_closed', '1');
      } catch (e) {}
    });
  }

  let ticking = false;
  const checkScroll = () => {
    if (dismissed) return;
    const scrollY = window.scrollY || document.documentElement.scrollTop;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = scrollY / maxScroll;
    if (scrollY >= 520 || pct >= 0.32) {
      bar.classList.add('ew-visible');
    } else {
      bar.classList.remove('ew-visible');
    }
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        checkScroll();
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}
