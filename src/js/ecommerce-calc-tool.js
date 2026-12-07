document.addEventListener('DOMContentLoaded', () => {
  const revInput = document.getElementById('ec-monthly-rev');
  const revRange = document.getElementById('ec-monthly-rev-range');
  const ordersInput = document.getElementById('ec-monthly-orders');
  const dollarInput = document.getElementById('ec-dollar-rate');
  const tnPlanSelect = document.getElementById('ec-tn-plan');
  const shPlanSelect = document.getElementById('ec-sh-plan');
  const shAppsCheck = document.getElementById('ec-sh-apps');
  const includeMpCheck = document.getElementById('ec-include-mp');
  const presetBtns = document.querySelectorAll('[data-ec-rev]');

  const outTicket = document.getElementById('ec-avg-ticket');
  const outShMonth = document.getElementById('ec-sh-month');
  const outShYear = document.getElementById('ec-sh-year');
  const outShDetail = document.getElementById('ec-sh-detail');

  const outTnMonth = document.getElementById('ec-tn-month');
  const outTnYear = document.getElementById('ec-tn-year');
  const outTnDetail = document.getElementById('ec-tn-detail');

  const outOwnYear1 = document.getElementById('ec-own-year1');
  const outOwnYear2 = document.getElementById('ec-own-year2');
  const outOwnMonthEq = document.getElementById('ec-own-month-eq');

  const outSaveSh = document.getElementById('ec-save-sh');
  const outSaveTn = document.getElementById('ec-save-tn');
  const outRoiText = document.getElementById('ec-roi-text');
  const waCtaBtn = document.getElementById('ec-wa-cta');

  if (!revInput || !dollarInput || !tnPlanSelect || !shPlanSelect) return;

  // Planes orientativos Argentina 2026
  const TN_PLANS = {
    esencial: { label: 'Plan Esencial', feeArs: 29999, pct: 0.02 },
    impulso: { label: 'Plan Impulso', feeArs: 89999, pct: 0.01 },
    escala: { label: 'Plan Escala', feeArs: 269999, pct: 0.005 },
  };

  const SH_PLANS = {
    basic_anual: { label: 'Basic Anual ($19 USD)', feeUsd: 19, pct: 0.02 },
    basic_mensual: { label: 'Basic Mensual ($25 USD)', feeUsd: 25, pct: 0.02 },
    grow: { label: 'Grow ($69 USD)', feeUsd: 69, pct: 0.01 },
  };

  const MP_RATE = 0.0629 * 1.21; // ~7.61% costo financiero aprox con IVA
  const OWN_SETUP = 150000;
  const OWN_MAINT_MO = 20000;
  const OWN_YEAR1 = OWN_SETUP + OWN_MAINT_MO * 11; // 1° mes gratis = $370.000 ARS año 1
  const OWN_YEAR2 = OWN_MAINT_MO * 12; // $240.000 ARS año 2+

  const LIMITS = {
    minRev: 100000,
    maxRev: 100000000,
    minOrders: 1,
    maxOrders: 50000,
    minDollar: 800,
    maxDollar: 10000,
    defaultDollar: 1450,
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

  function capInputLive(el, max) {
    if (!el || el.value === '') return;
    const n = Number(el.value);
    if (!Number.isFinite(n) || n > max) {
      el.value = String(max);
    } else if (n < 0) {
      el.value = '0';
    }
  }

  function fmtArs(n) {
    return '$' + Math.round(n).toLocaleString('es-AR');
  }

  function recalc() {
    capInputLive(revInput, LIMITS.maxRev);
    capInputLive(ordersInput, LIMITS.maxOrders);
    capInputLive(dollarInput, LIMITS.maxDollar);

    const rev = clamp(Number(revInput.value) || LIMITS.minRev, LIMITS.minRev, LIMITS.maxRev);
    const orders = clamp(
      Math.round(Number(ordersInput ? ordersInput.value : 70) || LIMITS.minOrders),
      LIMITS.minOrders,
      LIMITS.maxOrders
    );
    const dollar = clamp(Number(dollarInput.value) || LIMITS.defaultDollar, LIMITS.minDollar, LIMITS.maxDollar);
    const tn = TN_PLANS[tnPlanSelect.value] || TN_PLANS.esencial;
    const sh = SH_PLANS[shPlanSelect.value] || SH_PLANS.basic_mensual;
    const appsUsd = shAppsCheck && shAppsCheck.checked ? 15 : 0;
    const addMp = includeMpCheck && includeMpCheck.checked;

    const mpMonthly = addMp ? rev * MP_RATE : 0;

    // Shopify
    const shFixedArs = (sh.feeUsd + appsUsd) * dollar;
    const shCommArs = rev * sh.pct;
    const shMonthly = shFixedArs + shCommArs + mpMonthly;
    const shYearly = shMonthly * 12;

    // Tiendanube
    const tnFixedArs = tn.feeArs;
    const tnCommArs = rev * tn.pct;
    const tnMonthly = tnFixedArs + tnCommArs + mpMonthly;
    const tnYearly = tnMonthly * 12;

    // Web propia / Catálogo WhatsApp (transferencia 0% comisión plataforma)
    const ownMonthEq = OWN_YEAR1 / 12;

    const saveVsSh = Math.max(0, shYearly - OWN_YEAR1);
    const saveVsTn = Math.max(0, tnYearly - OWN_YEAR1);

    if (outTicket) outTicket.textContent = fmtArs(rev / orders);

    if (outShMonth) outShMonth.textContent = `${fmtArs(shMonthly)} /mes`;
    if (outShYear) outShYear.textContent = `${fmtArs(shYearly)} /año`;
    if (outShDetail) {
      outShDetail.textContent = `Abono + apps: ${fmtArs(shFixedArs)} · Comisión ${(sh.pct * 100).toFixed(1)}%: ${fmtArs(shCommArs)}${addMp ? ` · Pasarela: ${fmtArs(mpMonthly)}` : ''}`;
    }

    if (outTnMonth) outTnMonth.textContent = `${fmtArs(tnMonthly)} /mes`;
    if (outTnYear) outTnYear.textContent = `${fmtArs(tnYearly)} /año`;
    if (outTnDetail) {
      outTnDetail.textContent = `Abono: ${fmtArs(tnFixedArs)} · Comisión ${(tn.pct * 100).toFixed(1)}%: ${fmtArs(tnCommArs)}${addMp ? ` · Pasarela: ${fmtArs(mpMonthly)}` : ''}`;
    }

    if (outOwnYear1) outOwnYear1.textContent = `${fmtArs(OWN_YEAR1)} Año 1`;
    if (outOwnYear2) outOwnYear2.textContent = `${fmtArs(OWN_YEAR2)} /año desde Año 2`;
    if (outOwnMonthEq) outOwnMonthEq.textContent = `${fmtArs(ownMonthEq)} /mes prom.`;

    if (outSaveSh) outSaveSh.textContent = `${fmtArs(saveVsSh)} ARS`;
    if (outSaveTn) outSaveTn.textContent = `${fmtArs(saveVsTn)} ARS`;

    if (outRoiText) {
      const refMonthlyDiff = Math.max(shMonthly - OWN_MAINT_MO, tnMonthly - OWN_MAINT_MO);
      if (refMonthlyDiff > 0) {
        const monthsToRoi = OWN_SETUP / refMonthlyDiff;
        if (monthsToRoi < 1) {
          outRoiText.textContent = `Recuperás el pago único de $150.000 ARS en menos de 1 mes (${Math.max(1, Math.round(monthsToRoi * 4))} semanas) solo con lo que dejás de pagar en abonos y comisiones.`;
        } else {
          outRoiText.textContent = `Recuperás el pago único de $150.000 ARS en aproximadamente ${monthsToRoi.toFixed(1)} meses de ahorro en comisiones y abonos fijos.`;
        }
      } else {
        outRoiText.textContent = 'Con un volumen chico, la ventaja principal es ser dueño del 100% de tu dominio y no quedar atado a subas mensuales en dólares.';
      }
    }

    if (waCtaBtn) {
      const msg = `Hola Erik! Usé la calculadora de comisiones con facturación de ${fmtArs(rev)}/mes y vi que puedo ahorrar hasta ${fmtArs(Math.max(saveVsSh, saveVsTn))} ARS en el primer año con una web propia sin comisiones. Quiero consultar por mi proyecto.`;
      waCtaBtn.href = `https://wa.me/5492645185359?text=${encodeURIComponent(msg)}`;
    }
  }

  [revInput, ordersInput, dollarInput].forEach((el) => {
    if (el) el.addEventListener('keydown', blockNonNumericKeys);
  });

  if (revRange) {
    revRange.addEventListener('input', () => {
      revInput.value = revRange.value;
      recalc();
    });
  }

  revInput.addEventListener('input', () => {
    capInputLive(revInput, LIMITS.maxRev);
    if (revRange) {
      const v = clamp(Number(revInput.value) || 300000, 300000, 20000000);
      revRange.value = String(v);
    }
    recalc();
  });

  revInput.addEventListener('blur', () => {
    const v = clamp(Number(revInput.value) || LIMITS.minRev, LIMITS.minRev, LIMITS.maxRev);
    revInput.value = String(Math.round(v));
    if (revRange) {
      revRange.value = String(clamp(v, 300000, 20000000));
    }
    recalc();
  });

  if (ordersInput) {
    ordersInput.addEventListener('blur', () => {
      const v = clamp(Math.round(Number(ordersInput.value) || LIMITS.minOrders), LIMITS.minOrders, LIMITS.maxOrders);
      ordersInput.value = String(v);
      recalc();
    });
  }

  dollarInput.addEventListener('blur', () => {
    const v = clamp(Math.round(Number(dollarInput.value) || LIMITS.defaultDollar), LIMITS.minDollar, LIMITS.maxDollar);
    dollarInput.value = String(v);
    recalc();
  });

  [ordersInput, dollarInput, tnPlanSelect, shPlanSelect, shAppsCheck, includeMpCheck].forEach((el) => {
    if (el) {
      el.addEventListener('input', recalc);
      el.addEventListener('change', recalc);
    }
  });

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.getAttribute('data-ec-rev');
      if (val) {
        revInput.value = val;
        if (revRange) revRange.value = val;
        recalc();
      }
    });
  });

  recalc();
});
