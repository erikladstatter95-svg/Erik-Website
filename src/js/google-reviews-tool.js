import QRCode from 'qrcode';

document.addEventListener('DOMContentLoaded', () => {
  const bizNameInput = document.getElementById('gr-biz-name');
  const rawInput = document.getElementById('gr-source-input');
  const headlineInput = document.getElementById('gr-card-headline');
  const themeSelect = document.getElementById('gr-card-theme');
  const statusHint = document.getElementById('gr-source-hint');
  const resultUrlInput = document.getElementById('gr-result-url');
  const copyUrlBtn = document.getElementById('gr-copy-url');
  const testUrlBtn = document.getElementById('gr-test-url');
  const waMsgOutput = document.getElementById('gr-wa-template-output');
  const copyWaMsgBtn = document.getElementById('gr-copy-wa-msg');
  const previewTitle = document.getElementById('gr-preview-biz');
  const previewHeadline = document.getElementById('gr-preview-headline');
  const qrCanvas = document.getElementById('gr-qr-canvas');
  const downloadQrBtn = document.getElementById('gr-download-qr');
  const downloadCardBtn = document.getElementById('gr-download-card');
  const presetBtns = document.querySelectorAll('[data-gr-preset]');

  if (!rawInput || !resultUrlInput || !qrCanvas) return;

  const DEFAULT_DEMO_URL = 'https://search.google.com/local/writereview?placeid=ChIJN1t_tDeuEmsRUsoyG83frY4';

  function parseReviewSource(raw) {
    const val = (raw || '').trim();
    if (!val) {
      return {
        url: DEFAULT_DEMO_URL,
        mode: 'demo',
        hint: 'Pegá tu link de "Pedir reseñas" (g.page/r/.../review), tu Place ID (ChIJ...) o tu enlace de Google Maps.',
        hintClass: 'text-[11px] text-slate-500 mt-1.5',
      };
    }

    // 1. Place ID puro (empieza con ChIJ o GhIJ o Ei...)
    if (/^(ChIJ|GhIJ)[A-Za-z0-9_-]{10,}$/.test(val)) {
      return {
        url: `https://search.google.com/local/writereview?placeid=${encodeURIComponent(val)}`,
        mode: 'placeid',
        hint: 'Place ID detectado: enlace directo al formulario de 5 estrellas de Google generado.',
        hintClass: 'text-[11px] text-emerald-700 font-semibold mt-1.5',
      };
    }

    // 2. Ya contiene placeid=...
    const pidMatch = val.match(/[?&]placeid=([A-Za-z0-9_-]+)/i);
    if (pidMatch) {
      return {
        url: `https://search.google.com/local/writereview?placeid=${encodeURIComponent(pidMatch[1])}`,
        mode: 'placeid',
        hint: 'Enlace oficial de reseñas con Place ID listo y sin vencimiento.',
        hintClass: 'text-[11px] text-emerald-700 font-semibold mt-1.5',
      };
    }

    // 3. Link oficial g.page/r/.../review
    if (/g\.page\/r\//i.test(val)) {
      let cleanUrl = val.startsWith('http') ? val : `https://${val}`;
      if (!cleanUrl.toLowerCase().endsWith('/review')) {
        cleanUrl = cleanUrl.replace(/\/+$/, '') + '/review';
      }
      return {
        url: cleanUrl,
        mode: 'gpage',
        hint: 'Link oficial de Google Business Profile detectado: abre directo el cuadro de reseñas.',
        hintClass: 'text-[11px] text-emerald-700 font-semibold mt-1.5',
      };
    }

    // 4. Enlace general de Google Maps (maps.app.goo.gl o google.com/maps)
    if (/^(https?:\/\/)?(maps\.app\.goo\.gl|goo\.gl\/maps|www\.google\.[a-z.]+\/maps|google\.[a-z.]+\/maps|search\.google\.com\/local)/i.test(val)) {
      const cleanUrl = val.startsWith('http') ? val : `https://${val}`;
      return {
        url: cleanUrl,
        mode: 'maps',
        hint: 'Enlace de Google Maps válido (QR directo permanente). Consejo: para abrir directo las 5 estrellas usá el link de "Pedir reseñas" de tu perfil.',
        hintClass: 'text-[11px] text-amber-700 font-medium mt-1.5',
      };
    }

    // 5. Cualquier URL HTTPS valida
    if (/^https?:\/\/.+\..+/.test(val)) {
      return {
        url: val,
        mode: 'custom',
        hint: 'URL personalizada detectada: tu código QR apunta directo a este enlace sin intermediarios.',
        hintClass: 'text-[11px] text-slate-600 font-medium mt-1.5',
      };
    }

    return {
      url: DEFAULT_DEMO_URL,
      mode: 'invalid',
      hint: 'Ingresá un enlace completo (https://g.page/r/.../review o https://maps.app.goo.gl/...) o un Place ID (ChIJ...).',
      hintClass: 'text-[11px] text-rose-700 font-medium mt-1.5',
    };
  }

  function buildReviewAssets() {
    const bizName = (bizNameInput ? bizNameInput.value.trim() : '') || 'Tu Negocio';
    const headline = (headlineInput ? headlineInput.value.trim() : '') || '¿Te gustó nuestra atención? Dejanos tu reseña en Google';
    const parsed = parseReviewSource(rawInput.value);

    if (statusHint) {
      statusHint.textContent = parsed.hint;
      statusHint.className = parsed.hintClass;
    }

    resultUrlInput.value = parsed.url;
    if (testUrlBtn) {
      testUrlBtn.href = parsed.url;
    }

    if (previewTitle) {
      previewTitle.textContent = bizName;
    }
    if (previewHeadline) {
      previewHeadline.textContent = headline;
    }

    if (waMsgOutput) {
      waMsgOutput.value = `Hola! Muchas gracias por elegir ${bizName}. Si te gustó nuestra atención, nos ayudás un montón dejándonos una reseña cortita en Google (son 20 segundos): ${parsed.url}`;
    }

    QRCode.toCanvas(qrCanvas, parsed.url, {
      width: 220,
      margin: 2,
      color: { dark: '#0f172a', light: '#ffffff' },
      errorCorrectionLevel: 'H',
    }).catch(() => {});

    return { bizName, headline, url: parsed.url };
  }

  [bizNameInput, rawInput, headlineInput, themeSelect].forEach((el) => {
    if (el) {
      el.addEventListener('input', buildReviewAssets);
      el.addEventListener('change', buildReviewAssets);
    }
  });

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const txt = btn.getAttribute('data-gr-preset');
      if (txt && headlineInput) {
        headlineInput.value = txt;
        buildReviewAssets();
      }
    });
  });

  function copyWithFeedback(button, textToCopy, doneLabel) {
    if (!button) return;
    button.addEventListener('click', async () => {
      const val = typeof textToCopy === 'function' ? textToCopy() : textToCopy;
      try {
        await navigator.clipboard.writeText(val);
      } catch {
        const tmp = document.createElement('textarea');
        tmp.value = val;
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand('copy');
        tmp.remove();
      }
      const orig = button.textContent;
      button.textContent = doneLabel;
      setTimeout(() => {
        button.textContent = orig;
      }, 2200);
    });
  }

  copyWithFeedback(copyUrlBtn, () => buildReviewAssets().url, 'Link copiado');
  copyWithFeedback(copyWaMsgBtn, () => (waMsgOutput ? waMsgOutput.value : ''), 'Mensaje copiado');

  if (downloadQrBtn) {
    downloadQrBtn.addEventListener('click', async () => {
      const { bizName, url } = buildReviewAssets();
      const hiRes = document.createElement('canvas');
      await QRCode.toCanvas(hiRes, url, {
        width: 1024,
        margin: 3,
        color: { dark: '#0f172a', light: '#ffffff' },
        errorCorrectionLevel: 'H',
      });
      const slug = bizName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'negocio';
      const a = document.createElement('a');
      a.download = `qr-resenas-google-${slug}.png`;
      a.href = hiRes.toDataURL('image/png');
      a.click();
    });
  }

  function drawStar(ctx, cx, cy, spikes, outerR, innerR, color) {
    let rot = (Math.PI / 2) * 3;
    let x = cx;
    let y = cy;
    const step = Math.PI / spikes;
    ctx.beginPath();
    ctx.moveTo(cx, cy - outerR);
    for (let i = 0; i < spikes; i++) {
      x = cx + Math.cos(rot) * outerR;
      y = cy + Math.sin(rot) * outerR;
      ctx.lineTo(x, y);
      rot += step;
      x = cx + Math.cos(rot) * innerR;
      y = cy + Math.sin(rot) * innerR;
      ctx.lineTo(x, y);
      rot += step;
    }
    ctx.lineTo(cx, cy - outerR);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
    const words = text.split(/\s+/);
    let line = '';
    const lines = [];
    for (let i = 0; i < words.length; i++) {
      const test = line ? `${line} ${words[i]}` : words[i];
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = words[i];
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    const sliced = lines.slice(0, maxLines);
    sliced.forEach((ln, idx) => {
      ctx.fillText(ln, x, y + idx * lineHeight);
    });
    return sliced.length;
  }

  if (downloadCardBtn) {
    downloadCardBtn.addEventListener('click', async () => {
      const { bizName, headline, url } = buildReviewAssets();
      const theme = themeSelect ? themeSelect.value : 'dark';
      const themes = {
        dark: {
          bg: '#0f172a',
          card: '#ffffff',
          pillBg: '#ecfdf5',
          pillText: '#047857',
          title: '#0f172a',
          sub: '#475569',
          border: '#e2e8f0',
          foot: '#94a3b8',
        },
        light: {
          bg: '#f1f5f9',
          card: '#ffffff',
          pillBg: '#fef3c7',
          pillText: '#92400e',
          title: '#0f172a',
          sub: '#475569',
          border: '#cbd5e1',
          foot: '#64748b',
        },
        emerald: {
          bg: '#064e3b',
          card: '#ffffff',
          pillBg: '#ecfdf5',
          pillText: '#065f46',
          title: '#0f172a',
          sub: '#475569',
          border: '#a7f3d0',
          foot: '#a7f3d0',
        },
      };
      const pal = themes[theme] || themes.dark;

      const cardCanvas = document.createElement('canvas');
      cardCanvas.width = 1080;
      cardCanvas.height = 1350;
      const ctx = cardCanvas.getContext('2d');

      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, 1080, 1350);

      ctx.fillStyle = pal.card;
      ctx.beginPath();
      ctx.roundRect(84, 96, 912, 1152, 44);
      ctx.fill();

      // Pastilla superior
      ctx.fillStyle = pal.pillBg;
      ctx.beginPath();
      ctx.roundRect(270, 154, 540, 62, 31);
      ctx.fill();
      ctx.fillStyle = pal.pillText;
      ctx.font = 'bold 25px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('TU OPINIÓN EN GOOGLE MAPS', 540, 194);

      // 5 estrellas doradas
      const starStartX = 540 - 2 * 64;
      for (let i = 0; i < 5; i++) {
        drawStar(ctx, starStartX + i * 64, 272, 5, 25, 11, '#f59e0b');
      }

      // Nombre del negocio
      ctx.fillStyle = pal.title;
      ctx.font = 'bold 50px sans-serif';
      wrapCanvasText(ctx, bizName, 540, 358, 800, 58, 1);

      // Frase de mostrador
      ctx.fillStyle = pal.sub;
      ctx.font = '30px sans-serif';
      wrapCanvasText(ctx, headline, 540, 416, 780, 40, 2);

      // QR 580x580
      const qrTemp = document.createElement('canvas');
      await QRCode.toCanvas(qrTemp, url, {
        width: 580,
        margin: 2,
        color: { dark: '#0f172a', light: '#ffffff' },
        errorCorrectionLevel: 'H',
      });

      ctx.strokeStyle = pal.border;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(236, 496, 608, 608, 32);
      ctx.stroke();
      ctx.drawImage(qrTemp, 250, 510, 580, 580);

      // Instrucción inferior en tarjeta
      ctx.fillStyle = pal.title;
      ctx.font = 'bold 30px sans-serif';
      ctx.fillText('Escaneá con la cámara de tu celular', 540, 1170);
      ctx.fillStyle = pal.sub;
      ctx.font = '24px sans-serif';
      ctx.fillText('Toma solo 20 segundos y nos ayuda a crecer', 540, 1210);

      // Sello discreto inferior fuera de la tarjeta blanca
      ctx.fillStyle = pal.foot;
      ctx.font = '22px sans-serif';
      ctx.fillText('Tarjeta generada gratis sin vencimiento • erikwebsite.com', 540, 1304);

      const slug = bizName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'negocio';
      const a = document.createElement('a');
      a.download = `tarjeta-resenas-google-${slug}.png`;
      a.href = cardCanvas.toDataURL('image/png');
      a.click();
    });
  }

  buildReviewAssets();
});
