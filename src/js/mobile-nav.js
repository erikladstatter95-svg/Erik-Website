/**
 * Menú móvil accesible (< 768px) para todo erikwebsite.com (Money Pages, /demos/, /blog/ y 202 artículos)
 * Lee automáticamente los enlaces del <nav> de escritorio en #main-nav y despliega un cajón táctil limpio.
 */

export function initMobileNav() {
  const header = document.getElementById('main-nav');
  if (!header || header.dataset.ewMobileNavInit === '1') return;

  const desktopNav = header.querySelector('nav');
  if (!desktopNav) return;

  const navLinks = Array.from(desktopNav.querySelectorAll('a[href]')).map((a) => ({
    href: a.getAttribute('href') || '/',
    label: (a.textContent || '').replace(/\s+/g, ' ').trim(),
    isActive: a.className.includes('border-b-2') || a.getAttribute('aria-current') === 'page'
  })).filter((l) => l.label.length > 0);

  if (navLinks.length === 0) return;

  header.dataset.ewMobileNavInit = '1';

  const isEn =
    (document.documentElement.lang || '').toLowerCase().startsWith('en') ||
    (window.location.pathname || '').toLowerCase().startsWith('/en');

  // Asegurar estilos autocontenidos (sin depender de purge de Tailwind en las 202 páginas del blog)
  if (!document.getElementById('ew-mobile-nav-style')) {
    const style = document.createElement('style');
    style.id = 'ew-mobile-nav-style';
    style.textContent = `
      .ew-mnav-btn{display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:12px;border:1px solid rgba(15,23,42,.12);background:#fff;color:#0f172a;cursor:pointer;flex-shrink:0;transition:background .15s,border-color .15s}
      .ew-mnav-btn:hover{background:#f8fafc;border-color:rgba(16,185,129,.45)}
      .ew-mnav-drawer{display:none;position:absolute;top:100%;left:0;right:0;background:rgba(255,255,255,.98);backdrop-filter:blur(16px);border-bottom:1px solid rgba(15,23,42,.08);box-shadow:0 18px 36px -12px rgba(15,23,42,.16);padding:12px 16px 18px;z-index:60}
      .ew-mnav-drawer.ew-open{display:block}
      .ew-mnav-list{display:flex;flex-direction:column;gap:4px;margin:0;padding:0;list-style:none}
      .ew-mnav-link{display:flex;align-items:center;justify-content:space-between;min-height:44px;padding:10px 14px;border-radius:12px;font-size:14px;font-weight:600;color:#1e293b;text-decoration:none;transition:background .15s,color .15s}
      .ew-mnav-link:hover,.ew-mnav-link:focus-visible{background:#ecfdf5;color:#047857}
      .ew-mnav-link.ew-active{background:#ecfdf5;color:#047857}
      .ew-mnav-foot{margin-top:10px;padding-top:10px;border-top:1px solid rgba(15,23,42,.07);display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;align-items:center;font-size:12px;color:#64748b}
      .ew-mnav-foot a{color:#047857;font-weight:600;text-decoration:none}
      @media(min-width:768px){.ew-mnav-btn,.ew-mnav-drawer{display:none !important}}
    `;
    document.head.appendChild(style);
  }

  // Botón hamburguesa limpio en el extremo derecho del contenedor del header
  const container = header.firstElementChild;
  if (!container) return;

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'ew-mnav-btn';
  btn.setAttribute('aria-label', isEn ? 'Open navigation menu' : 'Abrir menú de navegación');
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-controls', 'ew-mobile-nav-drawer');

  const iconOpen = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>`;
  const iconClose = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6l-12 12"/></svg>`;
  btn.innerHTML = iconOpen;

  // Insertar junto al bloque derecho o al final de la barra superior
  const rightActions = container.lastElementChild;
  if (rightActions && rightActions.tagName === 'DIV') {
    rightActions.appendChild(btn);
  } else {
    const wrap = document.createElement('div');
    wrap.style.cssText = 'display:flex;align-items:center;gap:8px;flex-shrink:0;';
    if (rightActions && rightActions !== desktopNav) {
      container.replaceChild(wrap, rightActions);
      wrap.appendChild(rightActions);
      wrap.appendChild(btn);
    } else {
      container.appendChild(btn);
    }
  }

  // Construir cajón desplegable con enlaces + accesos útiles en móvil
  const hasDemos = navLinks.some((l) => l.href === '/demos/' || l.href.includes('#demos'));
  const extraLinks = [];
  if (!isEn && !hasDemos) {
    extraLinks.push({ href: '/demos/', label: 'Ver 15 Demos en Vivo', isActive: window.location.pathname.startsWith('/demos') });
  }
  const allLinks = [...navLinks, ...extraLinks];

  const drawer = document.createElement('div');
  drawer.id = 'ew-mobile-nav-drawer';
  drawer.className = 'ew-mnav-drawer';
  drawer.setAttribute('role', 'region');
  drawer.setAttribute('aria-label', isEn ? 'Mobile navigation' : 'Navegación móvil');

  const itemsHtml = allLinks
    .map(
      (item) =>
        `<li><a href="${item.href}" class="ew-mnav-link${item.isActive ? ' ew-active' : ''}"><span>${item.label}</span><span aria-hidden="true" style="color:#94a3b8;font-size:12px;">→</span></a></li>`
    )
    .join('');

  drawer.innerHTML = `
    <ul class="ew-mnav-list">${itemsHtml}</ul>
    <div class="ew-mnav-foot">
      <a href="mailto:erik@erikwebsite.com">erik@erikwebsite.com</a>
      <a href="tel:+5492645185359">+54 9 264 518-5359</a>
    </div>
  `;

  header.appendChild(drawer);

  const closeMenu = () => {
    drawer.classList.remove('ew-open');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', isEn ? 'Open navigation menu' : 'Abrir menú de navegación');
    btn.innerHTML = iconOpen;
  };

  const toggleMenu = () => {
    const isOpen = drawer.classList.contains('ew-open');
    if (isOpen) {
      closeMenu();
    } else {
      drawer.classList.add('ew-open');
      btn.setAttribute('aria-expanded', 'true');
      btn.setAttribute('aria-label', isEn ? 'Close navigation menu' : 'Cerrar menú de navegación');
      btn.innerHTML = iconClose;
    }
  };

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleMenu();
  });

  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => closeMenu());
  });

  document.addEventListener('click', (e) => {
    if (drawer.classList.contains('ew-open') && !header.contains(e.target)) {
      closeMenu();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('ew-open')) {
      closeMenu();
      btn.focus();
    }
  });
}
