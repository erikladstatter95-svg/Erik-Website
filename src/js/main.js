import { initWhatsAppButtons } from './whatsapp.js';
import { initAccordion } from './accordion.js';
import { initScrollTop } from './scroll-top.js';
import { initCookieBanner } from './cookies.js';
import { initMobileNav } from './mobile-nav.js';

document.addEventListener('DOMContentLoaded', () => {
  // 0. Inicializar menú móvil accesible en #main-nav
  try {
    initMobileNav();
  } catch (err) {
    console.warn('Error al inicializar menú móvil:', err);
  }

  // 1. Inicializar botones de WhatsApp (Prioridad máxima de negocio)
  try {
    initWhatsAppButtons('5492645185359');
  } catch (err) {
    console.error('Error al inicializar botones de WhatsApp:', err);
  }

  // 2. Inicializar banner de Cookies y Privacidad
  try {
    initCookieBanner();
  } catch (err) {
    console.warn('Error al inicializar cookie banner:', err);
  }

  // 3. Inicializar acordeón de FAQs
  try {
    initAccordion('[data-accordion]');
  } catch (err) {
    console.error('Error al inicializar acordeón FAQ:', err);
  }

  // 4. Inicializar botón volver arriba (mobile & desktop)
  try {
    initScrollTop('btn-scroll-top');
  } catch (err) {
    console.error('Error al inicializar scroll-top:', err);
  }

  // 5. Header scroll shadow effect con rAF pasivo (evita reflows forzados en móvil)
  try {
    const navbar = document.getElementById('main-nav');
    if (navbar) {
      let ticking = false;
      window.addEventListener('scroll', () => {
        if (!ticking) {
          window.requestAnimationFrame(() => {
            if (window.scrollY > 20) {
              navbar.classList.add('shadow-md', 'bg-white/95', 'backdrop-blur-md');
              navbar.classList.remove('bg-transparent');
            } else {
              navbar.classList.remove('shadow-md', 'bg-white/95', 'backdrop-blur-md');
              navbar.classList.add('bg-transparent');
            }
            ticking = false;
          });
          ticking = true;
        }
      }, { passive: true });
    }
  } catch (err) {
    console.warn('Aviso: navbar scroll listener no asignado:', err);
  }

  // 6. Carga condicional de GSAP (evita descargar 124 KB de JS muerto en los 201 artículos del blog)
  const needsAnimations = Boolean(
    document.querySelector(
      '.reveal-on-scroll, .reveal-fade-left, .reveal-fade-right, .reveal-zoom, .mobile-action-dock, [data-before-after], #catering-calculator, #psico-selector-container, #fitness-pricing-toggle, #legal-assistant-container, #emergency-selector'
    )
  );

  if (needsAnimations) {
    const loadDynamicWidgets = () => {
      import('./animations.js')
        .then((mod) => {
          if (mod && mod.initAllDynamicWidgets) {
            mod.initAllDynamicWidgets();
          }
        })
        .catch((err) => console.warn('Carga diferida de animaciones:', err));
    };

    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(loadDynamicWidgets, { timeout: 2500 });
    } else {
      setTimeout(loadDynamicWidgets, 1200);
    }
  }

  // 7. Barra contextual discreta en artículos del /blog/* (conversión móvil y desktop)
  const path = (window.location.pathname || '').toLowerCase();
  if (path.startsWith('/blog/') && path !== '/blog/' && path !== '/blog/index.html') {
    const loadBlogCta = () => {
      import('./blog-cta.js')
        .then((mod) => {
          if (mod && mod.initBlogFloatingCTA) mod.initBlogFloatingCTA();
        })
        .catch((err) => console.warn('Carga de barra contextual del blog:', err));
    };
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(loadBlogCta, { timeout: 1800 });
    } else {
      setTimeout(loadBlogCta, 700);
    }
  }

  // 8. Cotizador Express Interactivo (Home y /san-juan/)
  if (document.getElementById('ew-quote-widget')) {
    import('./quote-widget.js')
      .then((mod) => {
        if (mod && mod.initQuoteWidget) mod.initQuoteWidget();
      })
      .catch((err) => console.warn('Carga de cotizador express:', err));
  }

  // 9. Autodiagnóstico SEO Interactivo (/auditoria-seo/)
  if (document.getElementById('ew-seo-diagnostico')) {
    import('./seo-diagnostic.js')
      .then((mod) => {
        if (mod && mod.initSeoDiagnostic) mod.initSeoDiagnostic();
      })
      .catch((err) => console.warn('Carga de autodiagnóstico SEO:', err));
  }
});
