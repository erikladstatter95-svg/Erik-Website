// ==========================================================================
// ANDES & MUNDO VIAJES — Interactividad Modular (Filtros, Menú, Galería,
// Cotizador Sticky por Pasajeros y Asistente de Viaje a Medida -> WhatsApp)
// ==========================================================================

(function () {
  var WA_PHONE_AGENCY = '5492645185359'; // Teléfono de demostración (Erik Website)

  // 1. MENÚ MÓVIL LIMPIO Y ACCESIBLE
  var menuBtn = document.getElementById('am-mobile-menu-btn');
  var mobileMenu = document.getElementById('am-mobile-menu');
  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', function () {
      var expanded = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', String(!expanded));
      mobileMenu.classList.toggle('hidden');
    });
    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        menuBtn.setAttribute('aria-expanded', 'false');
        mobileMenu.classList.add('hidden');
      });
    });
  }

  // 2. BUSCADOR / FILTRO INTELIGENTE DE EXPERIENCIAS SIN RECARGAR (HOMEPAGE)
  var searchForm = document.getElementById('am-trip-filter-form');
  var regionSelect = document.getElementById('am-filter-region');
  var styleSelect = document.getElementById('am-filter-style');
  var queryInput = document.getElementById('am-filter-query');
  var tripCards = Array.prototype.slice.call(document.querySelectorAll('[data-trip-card]'));
  var filterChips = Array.prototype.slice.call(document.querySelectorAll('[data-filter-chip]'));
  var resultsCount = document.getElementById('am-results-count');
  var emptyState = document.getElementById('am-empty-state');
  var resetBtn = document.getElementById('am-reset-filters');

  function applyTripFilters(scrollToGrid) {
    if (!tripCards.length) return;
    var region = regionSelect ? regionSelect.value : 'todos';
    var style = styleSelect ? styleSelect.value : 'todos';
    var q = queryInput ? queryInput.value.trim().toLowerCase() : '';
    var visible = 0;

    tripCards.forEach(function (card) {
      var cRegion = (card.getAttribute('data-region') || '').toLowerCase();
      var cStyle = (card.getAttribute('data-style') || '').toLowerCase();
      var cText = (card.getAttribute('data-keywords') || card.textContent || '').toLowerCase();

      var matchRegion = region === 'todos' || cRegion === region;
      var matchStyle = style === 'todos' || cStyle.indexOf(style) !== -1;
      var matchQuery = !q || cText.indexOf(q) !== -1;

      if (matchRegion && matchStyle && matchQuery) {
        card.classList.remove('hidden');
        visible++;
      } else {
        card.classList.add('hidden');
      }
    });

    if (resultsCount) {
      resultsCount.textContent =
        visible === 1
          ? 'Mostrando 1 experiencia disponible'
          : 'Mostrando ' + visible + ' experiencias disponibles';
    }
    if (emptyState) {
      emptyState.classList.toggle('hidden', visible > 0);
    }

    // Sincronizar pastillas rápidas
    filterChips.forEach(function (chip) {
      var val = chip.getAttribute('data-filter-chip');
      var active = val === region;
      chip.setAttribute('aria-pressed', String(active));
      if (active) {
        chip.className =
          'px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer bg-[#1C1917] text-white shadow-sm';
      } else {
        chip.className =
          'px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer bg-white text-[#57534E] border border-[#E6DDD0] hover:border-[#1C1917] hover:text-[#1C1917]';
      }
    });

    if (scrollToGrid) {
      var gridSection = document.getElementById('catalogo-destacado');
      if (gridSection) {
        gridSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }

  if (searchForm) {
    searchForm.addEventListener('submit', function (e) {
      e.preventDefault();
      applyTripFilters(true);
    });
  }
  if (regionSelect) regionSelect.addEventListener('change', function () { applyTripFilters(false); });
  if (styleSelect) styleSelect.addEventListener('change', function () { applyTripFilters(false); });
  if (queryInput) queryInput.addEventListener('input', function () { applyTripFilters(false); });

  filterChips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      if (regionSelect) regionSelect.value = chip.getAttribute('data-filter-chip');
      applyTripFilters(false);
    });
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      if (regionSelect) regionSelect.value = 'todos';
      if (styleSelect) styleSelect.value = 'todos';
      if (queryInput) queryInput.value = '';
      applyTripFilters(false);
    });
  }

  // 3. ASISTENTE DE VIAJE A MEDIDA -> WHATSAPP (HOMEPAGE)
  var customForm = document.getElementById('am-custom-trip-form');
  if (customForm) {
    var selectedDest = 'Excursiones en San Juan (Receptivo)';
    var selectedGroup = 'En pareja (2 personas)';
    var selectedSeason = 'Próximo fin de semana largo / Escapada';

    function bindRadioGroup(selector, onPick) {
      var buttons = Array.prototype.slice.call(customForm.querySelectorAll(selector));
      buttons.forEach(function (btn) {
        btn.addEventListener('click', function () {
          buttons.forEach(function (b) {
            b.className =
              b.getAttribute('data-base-class') +
              ' bg-white text-[#1C1917] border-[#E6DDD0] hover:border-[#C4532E]';
          });
          btn.className =
            btn.getAttribute('data-base-class') +
            ' bg-[#1C1917] text-white border-[#1C1917] shadow-sm';
          onPick(btn.getAttribute('data-val'));
          updateCustomPreview();
        });
      });
    }

    var previewEl = document.getElementById('am-custom-wa-preview');
    var nameInput = document.getElementById('am-custom-name');
    var notesInput = document.getElementById('am-custom-notes');

    function buildCustomMessage() {
      var nombre = nameInput && nameInput.value.trim() ? 'Soy ' + nameInput.value.trim() + '. ' : '';
      var notas = notesInput && notesInput.value.trim() ? ' Comentario adicional: ' + notesInput.value.trim() : '';
      return (
        'Hola Andes & Mundo Viajes! ' +
        nombre +
        'Quiero armar una propuesta de viaje:\n' +
        '• Destino de interés: ' + selectedDest + '\n' +
        '• Quiénes viajamos: ' + selectedGroup + '\n' +
        '• Época estimada: ' + selectedSeason +
        notas
      );
    }

    function updateCustomPreview() {
      if (previewEl) {
        previewEl.textContent = buildCustomMessage();
      }
    }

    bindRadioGroup('[data-step-dest]', function (v) { selectedDest = v; });
    bindRadioGroup('[data-step-group]', function (v) { selectedGroup = v; });
    bindRadioGroup('[data-step-season]', function (v) { selectedSeason = v; });
    if (nameInput) nameInput.addEventListener('input', updateCustomPreview);
    if (notesInput) notesInput.addEventListener('input', updateCustomPreview);
    updateCustomPreview();

    customForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var url = 'https://wa.me/' + WA_PHONE_AGENCY + '?text=' + encodeURIComponent(buildCustomMessage());
      window.open(url, '_blank', 'noopener,noreferrer');
    });
  }

  // 4. FICHA DE VIAJE: GALERÍA DE FOTOS + BARRA STICKY CON SELECTOR DE PASAJEROS
  var galleryMain = document.getElementById('am-gallery-main');
  var galleryCaption = document.getElementById('am-gallery-caption');
  var galleryThumbs = Array.prototype.slice.call(document.querySelectorAll('[data-gallery-thumb]'));

  if (galleryMain && galleryThumbs.length) {
    galleryThumbs.forEach(function (thumb) {
      thumb.addEventListener('click', function () {
        var src = thumb.getAttribute('data-src');
        var alt = thumb.getAttribute('data-alt') || '';
        galleryMain.src = src;
        galleryMain.alt = alt;
        if (galleryCaption) galleryCaption.textContent = alt;
        galleryThumbs.forEach(function (t) {
          t.classList.remove('ring-2', 'ring-[#C4532E]', 'opacity-100');
          t.classList.add('opacity-70');
        });
        thumb.classList.add('ring-2', 'ring-[#C4532E]', 'opacity-100');
        thumb.classList.remove('opacity-70');
      });
    });
  }

  var bookingWidget = document.getElementById('am-booking-widget');
  if (bookingWidget) {
    var tripName = bookingWidget.getAttribute('data-trip-name') || 'Paquete Turístico';
    var unitPrice = parseFloat(bookingWidget.getAttribute('data-unit-price') || '0');
    var currency = bookingWidget.getAttribute('data-currency') || 'ARS';
    var paxMinus = document.getElementById('am-pax-minus');
    var paxPlus = document.getElementById('am-pax-plus');
    var paxCountEl = document.getElementById('am-pax-count');
    var totalEl = document.getElementById('am-booking-total');
    var departureSelect = document.getElementById('am-departure-select');
    var waBtns = Array.prototype.slice.call(document.querySelectorAll('[data-booking-wa]'));
    var pax = 2;

    function formatMoney(val) {
      if (currency === 'USD') {
        return 'USD ' + Math.round(val).toLocaleString('es-AR');
      }
      return '$' + Math.round(val).toLocaleString('es-AR') + ' ARS';
    }

    function refreshBooking() {
      if (paxCountEl) paxCountEl.textContent = String(pax);
      var total = unitPrice * pax;
      if (totalEl) totalEl.textContent = formatMoney(total);
      var dep = departureSelect ? departureSelect.value : 'A coordinar';
      var msg =
        'Hola Andes & Mundo Viajes! Quiero consultar disponibilidad y reservar:\n' +
        '• Experiencia: ' + tripName + '\n' +
        '• Salida / Temporada: ' + dep + '\n' +
        '• Pasajeros: ' + pax + ' personas\n' +
        '• Referencia estimada: ' + formatMoney(total);
      var waHref = 'https://wa.me/' + WA_PHONE_AGENCY + '?text=' + encodeURIComponent(msg);
      waBtns.forEach(function (a) {
        a.setAttribute('href', waHref);
      });
    }

    if (paxMinus) {
      paxMinus.addEventListener('click', function () {
        if (pax > 1) {
          pax--;
          refreshBooking();
        }
      });
    }
    if (paxPlus) {
      paxPlus.addEventListener('click', function () {
        if (pax < 12) {
          pax++;
          refreshBooking();
        }
      });
    }
    if (departureSelect) {
      departureSelect.addEventListener('change', refreshBooking);
    }
    refreshBooking();
  }

  // 5. FILTRO DE SUBCATEGORÍAS EN HUB INTERNACIONAL (BRASIL / CARIBE / EUROPA)
  var intlTabs = Array.prototype.slice.call(document.querySelectorAll('[data-intl-tab]'));
  var intlSections = Array.prototype.slice.call(document.querySelectorAll('[data-intl-group]'));
  if (intlTabs.length && intlSections.length) {
    intlTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var target = tab.getAttribute('data-intl-tab');
        intlTabs.forEach(function (t) {
          var isSel = t === tab;
          t.setAttribute('aria-pressed', String(isSel));
          t.className = isSel
            ? 'px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold bg-[#1C1917] text-white cursor-pointer transition-all'
            : 'px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold bg-white text-[#57534E] border border-[#E6DDD0] hover:border-[#1C1917] hover:text-[#1C1917] cursor-pointer transition-all';
        });
        intlSections.forEach(function (sec) {
          var g = sec.getAttribute('data-intl-group');
          sec.classList.toggle('hidden', target !== 'todos' && g !== target);
        });
      });
    });
  }
})();
