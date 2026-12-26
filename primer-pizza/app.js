(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const eur = n => n.toFixed(2).replace('.', ',') + '\u00a0€';

  /* ---------- Данни ---------- */
  const ADDONS = [
    { id: 'cheese', name: 'Екстра сирене', p: [1.5, 2.5] },
    { id: 'mush', name: 'Гъби', p: [1, 1.5] },
    { id: 'olive', name: 'Маслини', p: [1, 1.5] },
    { id: 'pep', name: 'Пеперони', p: [2, 3] }
  ];
  const FREE_OVER = 25, DELIVERY = 2.5;
  let size = 30;
  const cart = []; // { key, id, name, size, base, qty, adds:Set }

  /* ---------- Размер и цени ---------- */
  const setSize = v => {
    size = +v;
    $$('[data-p30]').forEach(c => {
      $('[data-price]', c).textContent = eur(+c.dataset['p' + size]);
    });
  };
  $$('input[name="size"]').forEach(r => r.addEventListener('change', () => setSize(r.value)));

  /* ---------- Количка ---------- */
  const cartDlg = $('#cart'), policyDlg = $('#policy'), toast = $('.toast');
  const lineTotal = l => (l.base + [...l.adds].reduce((s, a) => s + ADDONS.find(x => x.id === a).p[l.size === 30 ? 0 : 1], 0)) * l.qty;
  const subtotal = () => cart.reduce((s, l) => s + lineTotal(l), 0);
  const delivery = () => (subtotal() >= FREE_OVER || !cart.length ? 0 : DELIVERY);
  const count = () => cart.reduce((s, l) => s + l.qty, 0);

  let toastT;
  const say = msg => {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => toast.classList.remove('show'), 1800);
  };

  const message = () => {
    const rows = cart.map(l => {
      const ad = [...l.adds].map(a => ADDONS.find(x => x.id === a).name.toLowerCase());
      return `${l.qty}× ${l.name} ${l.size} см${ad.length ? ' (+ ' + ad.join(', ') + ')' : ''} — ${eur(lineTotal(l))}`;
    });
    const name = $('[name=name]').value.trim(), addr = $('[name=addr]').value.trim();
    return ['ПРИМЕРНА поръчка — Пицарела (демо)', ...rows,
      `Доставка: ${eur(delivery())}`, `Общо: ${eur(subtotal() + delivery())}`,
      name && `Име: ${name}`, addr && `Адрес: ${addr}`].filter(Boolean).join('\n');
  };

  const render = () => {
    const n = count();
    $$('[data-count]').forEach(e => (e.textContent = n));
    $$('[data-total]').forEach(e => (e.textContent = eur(subtotal() + delivery())));
    $('[data-empty]').hidden = n > 0;
    $('[data-sums]').hidden = n === 0;
    $('[data-lines]').innerHTML = cart.map((l, i) => `
      <li class="line" data-i="${i}">
        <div class="line-top"><h3>${l.name} · ${l.size} см</h3><span class="lp">${eur(lineTotal(l))}</span></div>
        <div class="adds" role="group" aria-label="Добавки за ${l.name}">
          ${ADDONS.map(a => `<label><input type="checkbox" value="${a.id}" ${l.adds.has(a.id) ? 'checked' : ''}><span>${a.name} +${eur(a.p[l.size === 30 ? 0 : 1])}</span></label>`).join('')}
        </div>
        <div class="qty">
          <button type="button" data-dec aria-label="По-малко: ${l.name}">−</button>
          <b aria-live="polite">${l.qty}</b>
          <button type="button" data-inc aria-label="Повече: ${l.name}">+</button>
          <button type="button" class="rm" data-rm>Махни</button>
        </div>
      </li>`).join('');
    const sub = subtotal(), del = delivery();
    $('[data-sub]').textContent = eur(sub);
    $('[data-del]').textContent = del ? eur(del) : 'безплатна';
    $('[data-grand]').textContent = eur(sub + del);
    $('[data-free]').textContent = n && del ? `Още ${eur(FREE_OVER - sub)} до безплатна доставка.` : '';
    $('[data-viber]').href = 'viber://forward?text=' + encodeURIComponent(message());
  };

  $$('[data-p30] .btn-add').forEach(b => b.addEventListener('click', () => {
    const c = b.closest('[data-p30]');
    const key = c.dataset.id + size;
    const hit = cart.find(l => l.key === key && !l.adds.size);
    if (hit) hit.qty++;
    else cart.push({ key, id: c.dataset.id, name: c.dataset.name, size, base: +c.dataset['p' + size], qty: 1, adds: new Set() });
    render();
    say(`Добавено: ${c.dataset.name} ${size} см`);
    const cb = $('.cart-btn');
    cb.classList.remove('bump'); void cb.offsetWidth; cb.classList.add('bump');
  }));

  const lines = $('[data-lines]');
  lines.addEventListener('click', e => {
    const li = e.target.closest('.line'); if (!li) return;
    const l = cart[+li.dataset.i];
    if (e.target.closest('[data-inc]')) l.qty++;
    else if (e.target.closest('[data-dec]')) l.qty = Math.max(1, l.qty - 1);
    else if (e.target.closest('[data-rm]')) cart.splice(+li.dataset.i, 1);
    else return;
    render();
  });
  lines.addEventListener('change', e => {
    const li = e.target.closest('.line'); if (!li || e.target.type !== 'checkbox') return;
    const l = cart[+li.dataset.i];
    e.target.checked ? l.adds.add(e.target.value) : l.adds.delete(e.target.value);
    render();
    const again = $(`.line[data-i="${li.dataset.i}"] input[value="${e.target.value}"]`);
    if (again) again.focus();
  });
  $$('.sums input').forEach(i => i.addEventListener('input', render));

  $('[data-copy]').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(message()); say('Поръчката е копирана'); }
    catch { say('Копирането не се поддържа'); }
  });

  // Телефонът е примерен: без tel:, само съобщение
  let msgT;
  $$('[data-demo-call]').forEach(b => b.addEventListener('click', () => {
    const d = b.closest('dialog'), m = d && $('[data-dmsg]', d);
    if (m) { m.hidden = false; clearTimeout(msgT); msgT = setTimeout(() => (m.hidden = true), 2500); }
    else say('Това е примерен сайт');
  }));

  $$('[data-open-cart]').forEach(b => b.addEventListener('click', () => { render(); cartDlg.showModal(); }));
  $$('[data-open-policy]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); policyDlg.showModal(); }));
  // Известие за бисквитки: помни се само, че е затворено
  const note = $('.cookie-note'), noteKey = 'primer-pizza-cookie-note';
  let seen = null;
  try { seen = localStorage.getItem(noteKey); } catch { /* забранена памет: известието просто се показва пак */ }
  note.hidden = seen === '1';
  $('[data-note-ok]').addEventListener('click', () => {
    note.hidden = true;
    try { localStorage.setItem(noteKey, '1'); } catch { /* виж горе */ }
  });
  $$('dialog').forEach(d => {
    $('[data-close]', d).addEventListener('click', () => d.close());
    d.addEventListener('click', e => { if (e.target === d) d.close(); }); // клик извън панела
  });
  render();

  // Плавно отиване до секциите (без CSS scroll-behavior — пречи на ScrollTrigger)
  const calmNav = matchMedia('(prefers-reduced-motion: reduce)').matches;
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const t = a.getAttribute('href').length > 1 && document.querySelector(a.getAttribute('href'));
    if (!t) return;
    e.preventDefault();
    window.scrollTo({ top: t.getBoundingClientRect().top + scrollY - ($('.site-header').offsetHeight - 4), behavior: calmNav ? 'auto' : 'smooth' });
  }));

  /* ---------- Анимации (GSAP) ---------- */
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calm || !window.gsap || !window.ScrollTrigger) { document.documentElement.classList.remove('js'); return; }
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  // Заглавието излиза отдолу
  gsap.from('.word span', { yPercent: 100, duration: 1, ease: 'power4.out' });
  gsap.from('.hero-pizza img', { scale: .6, duration: 1.1, ease: 'back.out(1.5)', delay: .15 });

  // Летящи съставки — паралакс при скрол
  $$('.fly').forEach((el, i) => {
    const sp = +el.dataset.speed;
    gsap.to(el, {
      y: sp * 160, x: (i % 2 ? -1 : 1) * 30, rotate: sp * 140, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: .6 }
    });
  });
  // Пицата се върти с превъртането
  gsap.to('.hero-pizza img', {
    rotate: 40, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: .6 }
  });

  // Наклонените ленти се движат с превъртането (без безкраен цикъл)
  [['.t-yellow .track', -30, 0], ['.t-green .track', 0, -30]].forEach(([sel, from, to]) =>
    gsap.fromTo(sel, { xPercent: from }, { xPercent: to, ease: 'none', scrollTrigger: { trigger: '.tapes', start: 'top bottom', end: 'bottom top', scrub: .5 } }));

  // Картите долитат
  ScrollTrigger.batch('.card', {
    start: 'top 92%', once: true,
    onEnter: els => gsap.from(els, { y: 70, rotate: (i) => (i % 2 ? 2 : -2), duration: .7, stagger: .12, ease: 'power3.out', clearProps: 'transform' })
  });

  // История: снимките се разкриват една след друга (кръгова маска)
  const steps = $$('.step'), dots = $$('.progress i'), figs = $$('.shots figure');
  const mark = p => {
    const k = Math.min(3, Math.floor(p * 4));
    steps.forEach((s, i) => s.classList.toggle('on', i === k));
    dots.forEach((d, i) => d.classList.toggle('on', i <= k));
  };
  mark(0);
  figs.forEach((f, i) => { f.style.zIndex = i; });
  const tl = gsap.timeline({
    defaults: { ease: 'power2.inOut' },
    scrollTrigger: { trigger: '.story-grid', start: 'top 60%', end: 'bottom 85%', scrub: .7, onUpdate: self => mark(self.progress) }
  });
  figs.forEach((f, i) => {
    if (!i) return;
    tl.fromTo(f, { clipPath: 'circle(0% at 50% 55%)' }, { clipPath: 'circle(75% at 50% 55%)', duration: .8, immediateRender: true }, i - .1)
      .fromTo($('img', f), { scale: 1.35 }, { scale: 1, duration: .9, immediateRender: true }, i - .1);
  });
  tl.to({}, { duration: 4 - tl.duration() > 0 ? 4 - tl.duration() : .001 }, tl.duration());

  // Шоукейс: пиците се въртят една след друга, фонът сменя цвят
  const slides = $$('.slide'), stage = $('.show-stage');
  if (slides.length) {
    const N = slides.length;
    const cols = slides.map(s => getComputedStyle(s).getPropertyValue('--c').trim());
    stage.style.backgroundColor = cols[0];
    const hdr = () => $('.site-header').offsetHeight;
    const st = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: '.show-track', start: () => 'top top+=' + hdr(), end: 'bottom bottom', scrub: .6, invalidateOnRefresh: true }
    });
    slides.forEach((s, i) => {
      const pizza = $('.sc-pizza', s), info = $('.sc-info', s), ings = $$('.sc-ing', s);
      const last = i === N - 1, first = i === 0;
      const tone = s.dataset.t;
      s.style.color = tone === 'dark' ? '#2A1410' : '#FBF3E2';
      if (!first) {
        st.fromTo(s, { autoAlpha: 0 }, { autoAlpha: 1, duration: .1, immediateRender: true }, i - .22)
          .fromTo(pizza, { rotation: -240, scale: .3, xPercent: 70 }, { rotation: 0, scale: 1, xPercent: 0, duration: .42, ease: 'power3.out', immediateRender: true }, i - .22)
          .fromTo(info, { yPercent: 14, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: .28, ease: 'power2.out', immediateRender: true }, i - .02);
        ings.forEach((g, k) => {
          const [dx, dy] = g.dataset.d.split(',').map(Number), r = +g.dataset.r;
          st.fromTo(g, { x: dx * 1.6, y: dy * 1.6, rotation: r * 2, scale: .4 }, { x: 0, y: 0, rotation: 0, scale: 1, duration: .5, ease: 'power3.out', immediateRender: true }, i - .22 + k * .03);
        });
      }
      // кратко „дишане“ докато пицата е на място
      st.fromTo(pizza, { rotation: 0 }, { rotation: first ? 18 : 22, duration: .55, immediateRender: false }, i + .35 - (first ? .3 : 0));
      ings.forEach((g, k) => {
        const [dx, dy] = g.dataset.d.split(',').map(Number);
        st.fromTo(g, { x: 0, y: 0, rotation: 0 }, { x: -dx * .08, y: -dy * .08, rotation: (k % 2 ? 1 : -1) * 14, duration: .55, immediateRender: false }, i + .35);
      });
      if (!last) {
        st.fromTo(pizza, { rotation: 22, scale: 1, xPercent: 0 }, { rotation: 220, scale: .3, xPercent: -70, duration: .36, ease: 'power2.in', immediateRender: false }, i + .66)
          .fromTo(info, { autoAlpha: 1 }, { autoAlpha: 0, duration: .16, immediateRender: false }, i + .66)
          .fromTo(stage, { backgroundColor: cols[i] }, { backgroundColor: cols[i + 1], duration: .4, immediateRender: false }, i + .62);
        ings.forEach((g) => {
          const [dx, dy] = g.dataset.d.split(',').map(Number), r = +g.dataset.r;
          st.fromTo(g, { x: -dx * .08, y: -dy * .08, rotation: 14, scale: 1 }, { x: -dx * 1.6, y: -dy * 1.6, rotation: -r * 2, scale: .4, duration: .36, ease: 'power2.in', immediateRender: false }, i + .66);
        });
        st.fromTo(s, { autoAlpha: 1 }, { autoAlpha: 0, duration: .02, immediateRender: false }, i + 1.02);
      }
    });
    st.to({}, { duration: .001 }, N);
  }
})();
