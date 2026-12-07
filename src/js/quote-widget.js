/**
 * Cotizador Express en 15 segundos para Home (/) y /san-juan/
 * Genera resumen transparente de inversión, plazo y mensaje prearmado de WhatsApp.
 */

const WA_PHONE = '5492645185359';

const PROJECT_OPTIONS = {
  landing: {
    label: 'Landing / Web 1 sección',
    price: '$150.000 ARS',
    priceNote: 'Pago único (50% inicio y 50% al aprobar) · Mantenimiento opcional $20.000/mes (1° mes gratis)',
    timeline: '3 a 5 días hábiles',
    bullets: [
      'Diseño ultrarrápido optimizado para celulares en 4G',
      'Redacción comercial incluida a partir de 3 audios de WhatsApp',
      'Optimización de tu ficha de Google Maps y botones a WhatsApp'
    ]
  },
  catalogo: {
    label: 'Catálogo con Carrito a WhatsApp',
    price: 'Desde $150.000 ARS',
    priceNote: '0% comisión por venta para siempre · Se ajusta según cantidad de productos/categorías',
    timeline: '3 a 7 días hábiles',
    bullets: [
      'Tus clientes arman el pedido y te llega detallado a tu WhatsApp',
      'Cobrás por transferencia, efectivo o link de Mercado Pago sin comisiones de plataforma',
      'Carga instantánea y botones directos por producto o categoría'
    ]
  },
  multipagina: {
    label: 'Sitio Multipágina / Agencia / Empresa',
    price: 'Presupuesto a medida',
    priceNote: 'Para sitios con varias páginas de servicios, catálogos amplios o funciones especiales',
    timeline: '7 a 15 días hábiles',
    bullets: [
      'Arquitectura por servicio o destino diseñada para posicionar en Google',
      'Datos estructurados Schema.org, Google Analytics 4 y Píxel de Meta configurados',
      'Soporte directo con el programador sin intermediarios'
    ]
  },
  seo: {
    label: 'Auditoría SEO y Optimización de Web Actual',
    price: 'Diagnóstico inicial sin cargo',
    priceNote: 'Revisamos tu URL primero y te cotizamos exactamente lo que hace falta arreglar',
    timeline: 'Según alcance de la web',
    bullets: [
      'Auditoría técnica + ejecución real sobre tu código (no solo un PDF)',
      'Mejora de velocidad móvil (Core Web Vitals), Google Search Console y Google Maps',
      'Compatible con WordPress, Tiendanube, Shopify, Wix o código a medida'
    ]
  }
};

export function initQuoteWidget() {
  const root = document.getElementById('ew-quote-widget');
  if (!root) return;

  const typeBtns = root.querySelectorAll('[data-q-type]');
  const domainBtns = root.querySelectorAll('[data-q-domain]');
  const nicheInput = root.querySelector('#ew-q-niche');
  const priceEl = root.querySelector('#ew-q-price');
  const noteEl = root.querySelector('#ew-q-note');
  const timelineEl = root.querySelector('#ew-q-timeline');
  const bulletsEl = root.querySelector('#ew-q-bullets');
  const waBtn = root.querySelector('#ew-q-wa-btn');

  const state = {
    type: 'landing',
    domain: 'no',
    niche: ''
  };

  function setButtonActive(buttons, activeVal, attr) {
    buttons.forEach((btn) => {
      const isSelected = btn.getAttribute(attr) === activeVal;
      btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
      if (isSelected) {
        btn.classList.add('bg-emerald-600', 'text-white', 'border-emerald-600', 'shadow-sm');
        btn.classList.remove('bg-white', 'text-neutral-700', 'border-black/[0.08]', 'hover:border-emerald-400');
      } else {
        btn.classList.remove('bg-emerald-600', 'text-white', 'border-emerald-600', 'shadow-sm');
        btn.classList.add('bg-white', 'text-neutral-700', 'border-black/[0.08]', 'hover:border-emerald-400');
      }
    });
  }

  function render() {
    const cfg = PROJECT_OPTIONS[state.type] || PROJECT_OPTIONS.landing;
    setButtonActive(typeBtns, state.type, 'data-q-type');
    setButtonActive(domainBtns, state.domain, 'data-q-domain');

    if (priceEl) priceEl.textContent = cfg.price;
    if (noteEl) noteEl.textContent = cfg.priceNote;
    if (timelineEl) timelineEl.textContent = cfg.timeline;

    if (bulletsEl) {
      bulletsEl.innerHTML = cfg.bullets
        .map(
          (item) =>
            `<li class="flex items-start gap-2 text-xs text-neutral-300 leading-relaxed"><span class="text-emerald-400 font-bold mt-0.5">+</span><span>${item}</span></li>`
        )
        .join('');
    }

    const domainText =
      state.domain === 'si' ? 'Ya tengo dominio propio.' : 'Todavía no tengo dominio (necesito ayuda para registrarlo).';
    const nicheClean = (state.niche || '').trim();
    const nicheText = nicheClean ? ` Rubro / ciudad: ${nicheClean}.` : '';
    const pageTag = window.location.pathname.includes('san-juan') ? ' desde la página de San Juan' : '';

    const msg = `Hola Erik! Usé el cotizador express${pageTag}. Me interesa: ${cfg.label} (${cfg.price}). ${domainText}${nicheText} ¿Podemos ver cómo avanzar?`;

    if (waBtn) {
      waBtn.setAttribute('href', `https://wa.me/${WA_PHONE}?text=${encodeURIComponent(msg)}`);
    }
  }

  typeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.type = btn.getAttribute('data-q-type') || 'landing';
      render();
    });
  });

  domainBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.domain = btn.getAttribute('data-q-domain') || 'no';
      render();
    });
  });

  if (nicheInput) {
    nicheInput.addEventListener('input', () => {
      state.niche = nicheInput.value;
      render();
    });
  }

  render();
}
