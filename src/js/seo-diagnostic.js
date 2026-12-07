/**
 * Autodiagnóstico SEO Express en 30 segundos para /auditoria-seo/
 * Evalúa síntomas reales del sitio del visitante y prearma un mensaje técnico a WhatsApp con su URL.
 */

const WA_PHONE = '5492645185359';

const SYMPTOMS = [
  { id: 'slow', weight: 25, label: 'Carga lenta en celular (más de 3 segundos)', action: 'Optimización Core Web Vitals (LCP/INP) y compresión de recursos.' },
  { id: 'invisible', weight: 25, label: 'No aparece en Google al buscar mi rubro o ciudad', action: 'Reestructuración de títulos, H1/H2, metadatos y Google Search Console.' },
  { id: 'noleads', weight: 20, label: 'Tiene visitas o anuncios, pero casi nadie escribe al WhatsApp', action: 'Cirugía de conversión móvil y botones directos de WhatsApp arriba del pliegue.' },
  { id: 'notracking', weight: 15, label: 'Sin medición de clics a WhatsApp en GA4 ni Píxel de Meta', action: 'Instalación limpia de Google Analytics 4 (generate_lead) y Píxel de Meta.' },
  { id: 'abandoned', weight: 15, label: 'Web desactualizada, sin SSL o sin soporte técnico', action: 'Saneamiento HTTPS/SSL, copias de seguridad y plan de mantenimiento directo.' }
];

export function initSeoDiagnostic() {
  const root = document.getElementById('ew-seo-diagnostico');
  if (!root) return;

  const domainInput = root.querySelector('#sd-domain');
  const cmsButtons = root.querySelectorAll('[data-sd-cms]');
  const checks = root.querySelectorAll('[data-sd-symptom]');
  const badgeEl = root.querySelector('#sd-level-badge');
  const scoreEl = root.querySelector('#sd-score-text');
  const summaryEl = root.querySelector('#sd-summary');
  const planEl = root.querySelector('#sd-plan-list');
  const waBtn = root.querySelector('#sd-wa-btn');

  const state = {
    domain: '',
    cms: 'WordPress / Elementor',
    selected: new Set(['slow', 'invisible'])
  };

  function render() {
    cmsButtons.forEach((btn) => {
      const isSelected = btn.getAttribute('data-sd-cms') === state.cms;
      btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
      if (isSelected) {
        btn.classList.add('bg-emerald-600', 'text-white', 'border-emerald-600');
        btn.classList.remove('bg-white', 'text-neutral-700', 'border-black/[0.08]');
      } else {
        btn.classList.remove('bg-emerald-600', 'text-white', 'border-emerald-600');
        btn.classList.add('bg-white', 'text-neutral-700', 'border-black/[0.08]');
      }
    });

    let risk = 0;
    const activeItems = [];
    SYMPTOMS.forEach((s) => {
      if (state.selected.has(s.id)) {
        risk += s.weight;
        activeItems.push(s);
      }
    });

    let levelLabel = 'Prioridad Baja (Preventivo)';
    let levelClasses = 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
    let summaryText =
      'Conviene hacer un chequeo técnico puntual para confirmar que Google Search Console, velocidad y Schema estén al 100%.';

    if (risk >= 60) {
      levelLabel = 'Fuga Crítica de Clientes';
      levelClasses = 'bg-rose-500/20 text-rose-300 border-rose-500/40';
      summaryText =
        'Tu sitio acumula varios frenos simultáneos que hoy le están regalando consultas a competidores más rápidos o mejor estructurados.';
    } else if (risk >= 30) {
      levelLabel = 'Fuga Alta Detectada';
      levelClasses = 'bg-amber-500/20 text-amber-300 border-amber-500/40';
      summaryText =
        'Hay problemas claros que frenan tu posicionamiento y conversión móvil. Arreglarlos sobre el código suele dar mejoras medibles en pocas semanas.';
    }

    if (badgeEl) {
      badgeEl.className = `inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border ${levelClasses}`;
      badgeEl.textContent = levelLabel;
    }

    if (scoreEl) {
      scoreEl.textContent = `${activeItems.length} de 5 alertas activas`;
    }

    if (summaryEl) {
      summaryEl.textContent = summaryText;
    }

    if (planEl) {
      if (activeItems.length === 0) {
        planEl.innerHTML =
          '<li class="text-xs text-neutral-400">Marcá al menos un síntoma a la izquierda o pegá tu web para pedir una revisión preventiva sin cargo.</li>';
      } else {
        planEl.innerHTML = activeItems
          .map(
            (item) =>
              `<li class="flex items-start gap-2 text-xs text-neutral-200 leading-relaxed"><span class="text-emerald-400 font-bold mt-0.5">+</span><span>${item.action}</span></li>`
          )
          .join('');
      }
    }

    const cleanDomain = (state.domain || '').trim();
    const domainPart = cleanDomain ? `Mi sitio web es: ${cleanDomain}.` : 'Todavía no pegué el link acá, te lo paso a continuación.';
    const symptomsPart =
      activeItems.length > 0
        ? ` Síntomas que marqué (${activeItems.length}/5): ${activeItems.map((i) => i.label).join(' | ')}.`
        : '';
    const msg = `Hola Erik! Hice el autodiagnóstico en erikwebsite.com/auditoria-seo/. ${domainPart} Plataforma: ${state.cms}.${symptomsPart} ¿Podés revisarla y decirme qué conviene arreglar?`;

    if (waBtn) {
      waBtn.setAttribute('href', `https://wa.me/${WA_PHONE}?text=${encodeURIComponent(msg)}`);
    }
  }

  cmsButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.cms = btn.getAttribute('data-sd-cms') || 'WordPress / Elementor';
      render();
    });
  });

  checks.forEach((chk) => {
    const id = chk.getAttribute('data-sd-symptom');
    if (id && state.selected.has(id)) {
      chk.checked = true;
    }
    chk.addEventListener('change', () => {
      if (!id) return;
      if (chk.checked) {
        state.selected.add(id);
      } else {
        state.selected.delete(id);
      }
      render();
    });
  });

  if (domainInput) {
    domainInput.addEventListener('input', () => {
      state.domain = domainInput.value;
      render();
    });
  }

  render();
}
