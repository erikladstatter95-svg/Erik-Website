/**
 * Validador / Desarmador de Presupuestos Web en Argentina (2026)
 * Analiza monto, tecnología, abono mensual y 8 ítems contractuales para detectar letra chica y sobrecostos.
 */

const WA_PHONE = '5492645185359';
const ERIK_SETUP = 150000;
const ERIK_MONTHLY = 20000;
const ERIK_YEAR1 = ERIK_SETUP + ERIK_MONTHLY * 11; // 1° mes gratis = $370.000 ARS año 1

const LIMITS = {
  ARS: { maxAmount: 50000000, step: 10000, defaultAmount: 550000, hint: 'Máx. $50.000.000 ARS' },
  USD: { maxAmount: 50000, step: 50, defaultAmount: 400, hint: 'Máx. US$50.000' },
  minUsdRate: 800,
  maxUsdRate: 10000,
  defaultUsdRate: 1450,
  maxMonthly: 5000000
};

function clamp(val, min, max) {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

function blockNonNumericKeys(evt) {
  if (['e', 'E', '+', '-'].includes(evt.key)) {
    evt.preventDefault();
  }
}

const CHECK_RULES = [
  {
    id: 'domain_owner',
    pts: 18,
    severity: 'alto',
    flag: 'Riesgo de secuestro de dominio: si no aclaran que el .com.ar o .com queda a TU nombre con tu CUIT/mail, pueden retenerte la marca si te vas.',
    question: '¿El dominio queda registrado 100% a mi nombre en NIC Argentina o mi registrador, con acceso directo para mí?'
  },
  {
    id: 'no_lockin',
    pts: 15,
    severity: 'alto',
    flag: 'Posible atadura o permanencia obligatoria: muchas agencias atan el sitio a contratos de 6 o 12 meses o borran la web si dejás de pagar.',
    question: '¿El mantenimiento mensual es opcional y sin permanencia? ¿Qué pasa si en el futuro quiero autogestionar mi web?'
  },
  {
    id: 'code_ownership',
    pts: 14,
    severity: 'alto',
    flag: 'Sin claridad sobre propiedad o compra del código fuente: conviene saber antes de señar cuánto sale quedarte con el código completo si algún día migrás.',
    question: '¿Qué condiciones o valor tiene quedarme con el código fuente y los archivos completos de mi sitio si cambio de proveedor?'
  },
  {
    id: 'mobile_speed',
    pts: 13,
    severity: 'medio',
    flag: 'Sin compromiso de velocidad móvil: las plantillas pesadas suelen tardar 4 a 6 segundos en 4G y expulsan a la mitad de los visitantes.',
    question: '¿Pueden mostrarme 2 sitios en producción hechos por ustedes para probar su velocidad real en celular y PageSpeed?'
  },
  {
    id: 'analytics_pixel',
    pts: 12,
    severity: 'medio',
    flag: 'Falta medición de conversiones (GA4 + Píxel de Meta): sin eventos de clics a WhatsApp nunca vas a saber qué campaña o búsqueda te trae clientes.',
    question: '¿Incluye Google Analytics 4 midiendo clics a WhatsApp y el Píxel de Meta sin cobrarme aparte?'
  },
  {
    id: 'deadline',
    pts: 10,
    severity: 'medio',
    flag: 'Plazo de entrega indefinido: la queja número uno en Argentina es pagar el anticipo y esperar 60 días sin fecha cierta de publicación.',
    question: '¿Cuál es el plazo exacto en días hábiles desde que entrego el material y cuántas rondas de cambios incluye?'
  },
  {
    id: 'google_maps',
    pts: 10,
    severity: 'medio',
    flag: 'No contempla optimización de Google Maps ni SEO local básico: una web aislada sin ficha de Maps optimizada pierde búsquedas en tu ciudad.',
    question: '¿El presupuesto incluye títulos SEO, mapa del sitio (sitemap.xml) y vinculación correcta con mi ficha de Google Maps?'
  },
  {
    id: 'zero_commission',
    pts: 8,
    severity: 'medio',
    flag: 'Posibles comisiones ocultas por venta o recargos por usar pasarelas externas como Mercado Pago o transferencia.',
    question: '¿La plataforma que proponen cobra algún porcentaje por venta o abono en dólares aparte de este presupuesto?'
  }
];

function fmtARS(val) {
  return '$' + Math.round(val).toLocaleString('es-AR');
}

document.addEventListener('DOMContentLoaded', () => {
  const root = document.getElementById('bv-app');
  if (!root) return;

  const amountEl = document.getElementById('bv-amount');
  const amountLimitEl = document.getElementById('bv-amount-limit');
  const currencyEl = document.getElementById('bv-currency');
  const usdRateWrap = document.getElementById('bv-usd-wrap');
  const usdRateEl = document.getElementById('bv-usd-rate');
  const projectEl = document.getElementById('bv-project');
  const techEl = document.getElementById('bv-tech');
  const monthlyEl = document.getElementById('bv-monthly');
  const checkEls = root.querySelectorAll('[data-bv-check]');

  const verdictBadgeEl = document.getElementById('bv-verdict-badge');
  const scoreEl = document.getElementById('bv-score');
  const year1TotalEl = document.getElementById('bv-year1-total');
  const diffBoxEl = document.getElementById('bv-diff-box');
  const flagsListEl = document.getElementById('bv-flags-list');
  const questionsBoxEl = document.getElementById('bv-questions-text');
  const copyBtn = document.getElementById('bv-copy-questions');
  const waBtn = document.getElementById('bv-wa-cta');

  let userEditedAmount = false;

  function capInputLive(el, max) {
    if (!el || el.value === '') return;
    const n = Number(el.value);
    if (!Number.isFinite(n) || n > max) {
      el.value = String(max);
    } else if (n < 0) {
      el.value = '0';
    }
  }

  function syncCurrencyLimits(fromUserChange) {
    const currency = currencyEl && currencyEl.value === 'USD' ? 'USD' : 'ARS';
    const cfg = LIMITS[currency];
    if (amountEl) {
      amountEl.max = String(cfg.maxAmount);
      amountEl.step = String(cfg.step);
      if (fromUserChange) {
        if (!userEditedAmount) {
          amountEl.value = String(cfg.defaultAmount);
        } else {
          capInputLive(amountEl, cfg.maxAmount);
        }
      }
    }
    if (amountLimitEl) {
      amountLimitEl.textContent = cfg.hint;
    }
  }

  function evaluate() {
    const currency = currencyEl && currencyEl.value === 'USD' ? 'USD' : 'ARS';
    const cfg = LIMITS[currency];

    capInputLive(amountEl, cfg.maxAmount);
    capInputLive(usdRateEl, LIMITS.maxUsdRate);
    capInputLive(monthlyEl, LIMITS.maxMonthly);

    const rawAmount = clamp(Number(amountEl.value) || 0, 0, cfg.maxAmount);
    const usdRate = clamp(Number(usdRateEl.value) || LIMITS.defaultUsdRate, LIMITS.minUsdRate, LIMITS.maxUsdRate);
    const setupARS = currency === 'USD' ? rawAmount * usdRate : rawAmount;
    const monthlyARS = clamp(Number(monthlyEl.value) || 0, 0, LIMITS.maxMonthly);
    const project = projectEl.value || 'landing';
    const tech = techEl.value || 'wordpress';

    if (usdRateWrap) {
      usdRateWrap.classList.toggle('hidden', currency !== 'USD');
    }

    const year1ARS = setupARS + monthlyARS * 12;

    // Calcular puntaje de transparencia y red flags
    let score = 0;
    const flags = [];
    const questions = [];

    checkEls.forEach((chk) => {
      const id = chk.getAttribute('data-bv-check');
      const rule = CHECK_RULES.find((r) => r.id === id);
      if (!rule) return;
      if (chk.checked) {
        score += rule.pts;
      } else {
        flags.push({ severity: rule.severity, text: rule.flag });
        questions.push(rule.question);
      }
    });

    // Alertas específicas por plataforma y precio
    if (tech === 'unknown') {
      score = Math.max(0, score - 12);
      flags.unshift({
        severity: 'alto',
        text: 'No te aclararon con qué tecnología van a construir tu web. Pedí siempre saber si es plantilla WordPress/Wix o código limpio.'
      });
      questions.unshift('¿Con qué plataforma o tecnología exacta van a desarrollar mi sitio y qué licencias pagas necesita?');
    } else if (tech === 'wix') {
      score = Math.max(0, score - 10);
      flags.unshift({
        severity: 'alto',
        text: 'Plataforma cerrada en dólares (Wix / Squarespace / Canva): no podés exportar tu código y quedás atado a suscripciones en moneda extranjera.'
      });
    } else if (tech === 'wordpress' && project === 'landing' && setupARS > 350000) {
      score = Math.max(0, score - 8);
      flags.unshift({
        severity: 'medio',
        text: 'Sobrecosto habitual en agencias WordPress: te cobran caro por armar una plantilla pesada con Elementor que después exige mantenimiento constante.'
      });
    }

    if (monthlyARS > 45000 && project === 'landing') {
      score = Math.max(0, score - 8);
      flags.push({
        severity: 'medio',
        text: `Abono mensual elevado (${fmtARS(monthlyARS)}/mes) para una web de 1 sección. En 12 meses son ${fmtARS(monthlyARS * 12)} solo en mantenimiento.`
      });
    }

    // Semáforo final
    let badgeText = 'Alerta: Riesgo Alto o Letra Chica';
    let badgeCls = 'bg-rose-500/20 text-rose-300 border-rose-500/40';
    if (score >= 78 && flags.filter((f) => f.severity === 'alto').length === 0) {
      badgeText = 'Presupuesto Sano y Transparente';
      badgeCls = 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
    } else if (score >= 48) {
      badgeText = 'Con Letra Chica · Negociá Antes de Señar';
      badgeCls = 'bg-amber-500/20 text-amber-300 border-amber-500/40';
    }

    if (verdictBadgeEl) {
      verdictBadgeEl.className = `inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border ${badgeCls}`;
      verdictBadgeEl.textContent = badgeText;
    }

    if (scoreEl) {
      scoreEl.textContent = `${score} / 100`;
    }

    if (year1TotalEl) {
      year1TotalEl.textContent = `${fmtARS(year1ARS)} ARS`;
    }

    // Comparativa transparente con Erik Website ($150.000 pago único + $20.000/mes opcional desde mes 2, 1° mes gratis)
    if (diffBoxEl) {
      if (project === 'landing') {
        const diff = year1ARS - ERIK_YEAR1;
        if (diff > 20000) {
          diffBoxEl.innerHTML = `<strong class="text-emerald-300">Referencia Erik Website (Landing 1 sección):</strong> $150.000 pago único + mantenimiento opcional $20.000/mes desde el 2° mes (1° mes gratis) = <strong>${fmtARS(ERIK_YEAR1)}/año</strong>. Ahorrarías aprox. <strong class="text-emerald-300">${fmtARS(diff)} ARS en el primer año</strong>.`;
        } else {
          diffBoxEl.innerHTML = `<strong class="text-emerald-300">Referencia Erik Website (Landing 1 sección):</strong> $150.000 pago único + mantenimiento opcional $20.000/mes desde el 2° mes (1° mes gratis) = <strong>${fmtARS(ERIK_YEAR1)}/año</strong> en código limpio ultrarrápido.`;
        }
      } else {
        diffBoxEl.innerHTML = `<strong class="text-emerald-300">Nota transparente:</strong> Los sitios multipágina o tiendas con muchos productos se cotizan a medida (no entran en el plan Landing de $150.000 + $20.000/mes). Igual usá las preguntas de abajo para evitar ataduras y sobrecostos antes de señar.`;
      }
    }

    // Lista de alertas
    if (flagsListEl) {
      if (flags.length === 0) {
        flagsListEl.innerHTML =
          '<li class="p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/30 text-xs text-emerald-200">No detectamos alertas críticas: el presupuesto cubre los puntos esenciales de propiedad, medición y plazo.</li>';
      } else {
        flagsListEl.innerHTML = flags
          .map((f) => {
            const tagCls =
              f.severity === 'alto'
                ? 'text-rose-300 bg-rose-500/15 border-rose-500/30'
                : 'text-amber-300 bg-amber-500/15 border-amber-500/30';
            const tagTxt = f.severity === 'alto' ? 'Riesgo Alto' : 'Revisar';
            return `<li class="p-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-xs text-slate-200 leading-relaxed flex items-start gap-2.5"><span class="px-2 py-0.5 rounded-md border text-[10px] font-bold uppercase whitespace-nowrap mt-0.5 ${tagCls}">${tagTxt}</span><span>${f.text}</span></li>`;
          })
          .join('');
      }
    }

    // Preguntas listas para mandar por WhatsApp a la agencia/freelancer
    const topQs = questions.slice(0, 4);
    const tpl =
      topQs.length > 0
        ? `Hola! Antes de avanzar con la seña del presupuesto, ¿me podrías confirmar por escrito estos puntos?\n${topQs
            .map((q, i) => `${i + 1}) ${q}`)
            .join('\n')}\n¡Muchas gracias!`
        : 'Hola! Estuve revisando el presupuesto y está muy completo. ¿Me confirmás la fecha estimada de inicio y entrega para avanzar?';

    if (questionsBoxEl) {
      questionsBoxEl.value = tpl;
    }

    // Enlace WhatsApp hacia Erik para segunda opinión gratis
    if (waBtn) {
      const projLabel = projectEl.options[projectEl.selectedIndex]?.text || project;
      const techLabel = techEl.options[techEl.selectedIndex]?.text || tech;
      const waMsg = `Hola Erik! Usé tu validador de presupuestos web. Me pasaron ${fmtARS(setupARS)} ARS + ${fmtARS(monthlyARS)}/mes (${projLabel} en ${techLabel}) y dio ${score}/100 con ${flags.length} alertas. ¿Me das una segunda opinión sin cargo?`;
      waBtn.setAttribute('href', `https://wa.me/${WA_PHONE}?text=${encodeURIComponent(waMsg)}`);
    }
  }

  [amountEl, usdRateEl, monthlyEl].forEach((el) => {
    if (el) el.addEventListener('keydown', blockNonNumericKeys);
  });

  if (amountEl) {
    amountEl.addEventListener('input', () => {
      userEditedAmount = true;
      evaluate();
    });
    amountEl.addEventListener('blur', () => {
      const cfg = LIMITS[currencyEl && currencyEl.value === 'USD' ? 'USD' : 'ARS'];
      const v = clamp(Math.round(Number(amountEl.value) || 0), 0, cfg.maxAmount);
      amountEl.value = String(v);
      evaluate();
    });
  }

  if (currencyEl) {
    currencyEl.addEventListener('change', () => {
      syncCurrencyLimits(true);
      evaluate();
    });
  }

  if (usdRateEl) {
    usdRateEl.addEventListener('blur', () => {
      const v = clamp(
        Math.round(Number(usdRateEl.value) || LIMITS.defaultUsdRate),
        LIMITS.minUsdRate,
        LIMITS.maxUsdRate
      );
      usdRateEl.value = String(v);
      evaluate();
    });
  }

  if (monthlyEl) {
    monthlyEl.addEventListener('blur', () => {
      const v = clamp(Math.round(Number(monthlyEl.value) || 0), 0, LIMITS.maxMonthly);
      monthlyEl.value = String(v);
      evaluate();
    });
  }

  [usdRateEl, projectEl, techEl, monthlyEl].forEach((el) => {
    if (!el) return;
    el.addEventListener('input', evaluate);
    el.addEventListener('change', evaluate);
  });

  checkEls.forEach((chk) => chk.addEventListener('change', evaluate));

  if (copyBtn && questionsBoxEl) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(questionsBoxEl.value);
        const old = copyBtn.textContent;
        copyBtn.textContent = 'Preguntas copiadas';
        setTimeout(() => {
          copyBtn.textContent = old;
        }, 2000);
      } catch (e) {
        questionsBoxEl.select();
        document.execCommand('copy');
      }
    });
  }

  syncCurrencyLimits(false);
  evaluate();
});
