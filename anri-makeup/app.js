// Рисува секциите от window.ANRI (data.js).
"use strict";

const TBD = "[да се уточни]";

// Цена: число → "85 €"; текст (напр. "[да се уточни]") остава както е, без "€".
function formatPrice(p) {
  return typeof p === "number" ? `${p.toLocaleString("bg-BG")} €` : String(p);
}

// "2026-12-19" → "събота, 19 декември"; друг текст остава както е.
function formatDate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
  if (!m) return String(iso);
  const d = new Date(+m[1], +m[2] - 1, +m[3]);
  return new Intl.DateTimeFormat("bg-BG", { weekday: "long", day: "numeric", month: "long" }).format(d);
}

// Екраниране на текст, който влиза в HTML.
function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// Текстът "[да се уточни]" се отбелязва, за да се вижда лесно.
function val(s) {
  return s === TBD ? `<span class="tbd">${TBD}</span>` : esc(s);
}

// Текст за заглавие: „&“ става <span class="amp"> (курсив, златист)
function title(s) {
  return esc(s).replaceAll("&amp;", '<span class="amp">&amp;</span>');
}

// Като val, но маркира „[да се уточни]“ и вътре в по-дълъг текст.
function valIn(s) {
  return esc(s).replaceAll(TBD, `<span class="tbd">${TBD}</span>`);
}

// Хронология: линия с точки. compact — малката в картите („кога — какво“), иначе като „Денят на една булка“.
function timelineHtml(list, compact = true, photos = false) {
  if (!Array.isArray(list) || !list.length) return "";
  const items = list.map((t, i) => {
    const when = !t.when ? "" : /^\d{1,2}:\d{2}$/.test(t.when)
      ? `<time class="when">${esc(t.when)}</time>` : `<span class="when">${valIn(t.when)}</span>`;
    const sep = when ? (compact ? " — " : " ") : "";
    const pic = !compact && photos && t.photo ? photo(t.photo, 300, 360) : "";
    return `<li${t.apart ? ' class="before"' : ""} style="--i: ${i}">${pic}${when}${sep}${valIn(t.what)}</li>`;
  }).join("");
  return compact
    ? `<p class="tl-title">Как протича <small>(примерно)</small></p><ol class="timeline compact">${items}</ol>`
    : items;
}

function spotsText(left, cap) {
  return typeof left === "number" && typeof cap === "number"
    ? `остават ${left} от ${cap} места`
    : TBD;
}

// Снимка от Unsplash в два размера; мързеливо зареждане (не е в началото на страницата).
function photo(p, w = 400, h = 300) {
  if (!p) return "";
  const u = (width) => `${esc(p.src)}?w=${width}&q=70&auto=format&fit=crop`;
  return `<img src="${u(w * 2)}" srcset="${u(w)} ${w}w, ${u(w * 2)} ${w * 2}w" sizes="(min-width: 768px) 300px, 100vw"
    alt="${esc(p.alt)}" width="${w}" height="${h}" loading="lazy" decoding="async"${p.focus ? ` style="object-position: ${esc(p.focus)}"` : ""}>`;
}

// Когато всички данни в карта още са „[да се уточни]“, вместо няколко жълти реда се показва един тих ред.
const SOON = '<p class="soon">✦ Цена и подробности — скоро</p>';
const allTbd = (...v) => v.every(x => x === TBD);

// Услуга: голяма снимка с име, като страница от списание. Натискането отваря лист с подробности.
function renderServices(list) {
  return list.map(s => `
    <li class="service" id="usluga-${esc(s.id)}">
      <button type="button" class="svc-card" data-service="${esc(s.id)}" aria-haspopup="dialog">
        ${photo(s.photo, 600, 750)}
        <span class="svc-name"><span>${title(s.name)}</span><span class="svc-more">Подробности <span aria-hidden="true">↑</span></span></span>
      </button>
    </li>`).join("");
}

function sheetHtml(s) {
  const soon = allTbd(s.price, s.duration, s.includes);
  return `
    <h3 id="sheet-title">${title(s.name)}</h3>
    ${soon ? SOON : `<dl class="facts">
      <div><dt>Цена</dt><dd>${val(formatPrice(s.price))}</dd></div>
      <div><dt>Продължителност</dt><dd>${val(s.duration)}</dd></div>
      <div><dt>Включва</dt><dd>${val(s.includes)}</dd></div>
    </dl>`}
    ${timelineHtml(s.timeline)}
    <div class="sheet-actions">
      <a class="button primary book" href="tel:+359${esc(ANRI.phone.slice(1))}" data-service="${esc(s.id)}">Запиши час</a>
      <button type="button" class="button secondary" data-close-sheet>Затвори</button>
    </div>`;
}

// Преди/след: плъзгач с истински <input type="range"> — работи с пръст и клавиатура.
function renderCompare(c) {
  if (!c) return "";
  const img = (cls, alt) => photo({ src: c.src, alt, focus: c.focus }, 800, 600).replace("<img ", `<img class="${cls}" `);
  return `<div class="compare" style="--pos: 50%">
      ${img("after", c.alt)}${img("before", "")}
      <span class="tag tag-before" aria-hidden="true">Преди</span><span class="tag tag-after" aria-hidden="true">След</span>
      <span class="compare-line" aria-hidden="true"></span>
      <input type="range" min="0" max="100" value="50" aria-label="Преди и след: колко от снимката е „преди“">
    </div>
    <p class="photo-note">Примерно: в истинския сайт тук ще са снимки преди и след на Франческа.</p>`;
}

function renderPortfolio(list = []) {
  return list.map(p => `<li>${photo(p, 600, 800)}</li>`).join("");
}

// Брояч на местата: число, което отброява плавно от капацитета до истинското число.
function spotsHtml(left, cap) {
  return typeof left === "number" && typeof cap === "number"
    ? `остават <span class="count" data-from="${cap}">${left}</span> от ${cap} места`
    : val(TBD);
}

function renderCourses(list) {
  return list.map(c => `
    <li class="card course">
      <h3>${title(c.name)}</h3>
      ${allTbd(c.price, c.duration, c.nextDate) && typeof c.spotsLeft !== "number" ? SOON : `<dl class="facts">
        <div><dt>Цена</dt><dd class="price">${val(formatPrice(c.price))}</dd></div>
        <div><dt>Продължителност</dt><dd>${val(c.duration)}</dd></div>
        <div><dt>Следваща дата</dt><dd>${val(formatDate(c.nextDate))}</dd></div>
        <div><dt>Места</dt><dd>${val(spotsText(c.spotsLeft, c.capacity))}</dd></div>
      </dl>`}
      ${timelineHtml(c.timeline)}
      ${signup(eventState({ date: c.nextDate, spotsLeft: c.spotsLeft }), "Попитай за курса", "secondary")}
    </li>`).join("");
}

const KIND = { "makeup-wine": "Грим & вино", "paint-wine": "Рисуване & вино" };

// Състояние на събитие/курс спрямо днешната дата ("YYYY-MM-DD").
// Изминалото е "past"; 0 места → "full"; 1–3 места → "last"; иначе "open".
function eventState(ev, today = isoDay(new Date())) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(ev.date || "") && ev.date < today) return "past";
  if (ev.spotsLeft === 0) return "full";
  if (typeof ev.spotsLeft === "number" && ev.spotsLeft <= 3) return "last";
  return "open";
}

// Бутон за записване според състоянието. При "full" няма бутон за записване, а списък за следващото.
function signup(state, label = "Запиши се", kind = "primary") {
  const tel = `tel:+359${esc(ANRI.phone.slice(1))}`;
  if (state === "full") {
    return `<p class="state state-full">Няма места<span class="visually-hidden"> · </span></p>
      <a class="button secondary" href="${tel}">Запиши се в списъка за следващото</a>`;
  }
  const badge = state === "last" ? `<p class="state state-last">Последни места</p>` : "";
  return `${badge}<a class="button ${kind}" href="${tel}">${label}</a>`;
}

function renderEvents(list, today = isoDay(new Date())) {
  // Изминалите събития не се показват; най-ранното предстоящо е „Следващо събитие“.
  const upcoming = list
    .map(e => ({ e, state: eventState(e, today) }))
    .filter(x => x.state !== "past")
    .sort((a, b) => a.e.date.localeCompare(b.e.date));
  if (!upcoming.length) {
    return `<li class="card event"><p>Скоро ще обявим следващата вечер. Следи <a href="${esc(ANRI.instagram)}">Instagram</a>.</p></li>`;
  }
  return upcoming.map(({ e, state }, i) => `
    <li class="card event${i === 0 ? " next" : ""}" data-kind="${esc(e.kind)}" data-state="${state}">
      ${photo(e.photo)}
      <p class="kind">${i === 0 ? "Следващо събитие · " : ""}${esc(KIND[e.kind] || e.kind)}</p>
      <h3>${title(e.title)}</h3>
      <dl class="facts">
        <div><dt>Кога</dt><dd>${val(formatDate(e.date))}, ${val(e.time)}</dd></div>
        <div><dt>Къде</dt><dd>${val(e.place)}</dd></div>
        <div><dt>Цена</dt><dd class="price">${val(formatPrice(e.price))}</dd></div>
      </dl>
      <p class="spots">${spotsHtml(e.spotsLeft, e.capacity)}</p>
      ${timelineHtml(e.timeline)}
      ${signup(state)}
    </li>`).join("");
}

// Форма „Организирай за твоята компания“: демо, нищо не се изпраща.
function initGroupForm() {
  const form = document.getElementById("group-form");
  if (!form) return;
  form.querySelector("[name=date]").min = isoDay(new Date());
  form.addEventListener("submit", e => {
    e.preventDefault();
    form.querySelector(".form-status").textContent =
      "Това е пример. В истинския сайт запитването ще стигне до Франческа. Нищо не е изпратено.";
  });
}

function renderFaq(list) {
  return list.map(f => `
    <details name="faq">
      <summary>${esc(f.q)}</summary>
      <p>${val(f.a)}</p>
    </details>`).join("");
}

function render(data) {
  const brideDay = document.getElementById("bride-day-list");
  if (brideDay) brideDay.innerHTML = timelineHtml(data.services.find(s => s.id === "bridal")?.timeline, false);
  const setText = (id, v) => { const el = document.getElementById(id); if (!el) return; el.textContent = v; el.classList.toggle("tbd", String(v).includes(TBD)); };
  setText("about-text", data.about); setText("address", data.address); setText("hours", data.hours);
  const fill = (sel, html) => { const el = document.querySelector(sel); if (el) el.innerHTML = html; };
  fill("#services-list", renderServices(data.services));
  fill("#courses-list", renderCourses(data.courses));
  fill("#events-list", renderEvents(data.events));
  fill("#faq-list", renderFaq(data.faq));
  fill("#portfolio-list", renderPortfolio(data.portfolio));
  fill("#compare", renderCompare(data.compare));

  // Секции, които Франческа може да изключи.
  if (!data.showVouchers) document.getElementById("vaucheri")?.remove();
  if (!data.showBrands) document.getElementById("za-brandove")?.remove();
}

/* ---------- Записване за грим (демо) ---------- */

const SLOTS = ["09:00", "11:00", "13:00", "15:00", "17:00"]; // примерни свободни часове

function isoDay(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// Следващите 30 дни (от утре); неделите са затворени.
function nextDays(from = new Date(), count = 30) {
  const fmtW = new Intl.DateTimeFormat("bg-BG", { weekday: "short" });
  const fmtD = new Intl.DateTimeFormat("bg-BG", { day: "numeric", month: "short" });
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + i + 1);
    return { iso: isoDay(d), weekday: fmtW.format(d), label: fmtD.format(d), closed: d.getDay() === 0 };
  });
}

function bookingForm(serviceId) {
  const days = nextDays();
  return `
    <form id="booking-form" class="booking-form">
      <fieldset>
        <legend>1. Услуга</legend>
        <div class="choices">
          ${ANRI.services.map(s => `
            <label class="choice"><input type="radio" name="service" value="${esc(s.id)}" required
              ${s.id === serviceId ? "checked" : ""}><span>${esc(s.name)}</span></label>`).join("")}
        </div>
      </fieldset>
      <fieldset>
        <legend>2. Ден</legend>
        <p class="hint">Неделя е почивен ден.</p>
        <div class="choices days">
          ${days.map(d => `
            <label class="choice day${d.closed ? " closed" : ""}"><input type="radio" name="day" value="${d.iso}" required
              ${d.closed ? "disabled" : ""}><span><small>${esc(d.weekday)}</small> ${esc(d.label)}</span></label>`).join("")}
        </div>
      </fieldset>
      <fieldset>
        <legend>3. Час</legend>
        <p class="hint">Примерни свободни часове.</p>
        <div class="choices">
          ${SLOTS.map(t => `
            <label class="choice"><input type="radio" name="time" value="${t}" required><span>${t}</span></label>`).join("")}
        </div>
      </fieldset>
      <section class="summary" aria-live="polite" aria-labelledby="summary-title">
        <h2 id="summary-title">4. Обобщение</h2>
        <p id="booking-summary">Избери услуга, ден и час.</p>
        ${ANRI.bookingUrl
          ? `<a class="button primary" id="booking-confirm" href="${esc(ANRI.bookingUrl)}" target="_blank" rel="noopener">Потвърди</a>`
          : `<button class="button primary" id="booking-confirm" type="submit">Потвърди</button>`}
      </section>
    </form>`;
}

function bookingChoice(form) {
  const f = new FormData(form);
  const service = ANRI.services.find(s => s.id === f.get("service"));
  return { service, day: f.get("day"), time: f.get("time") };
}

function updateSummary(form) {
  const { service, day, time } = bookingChoice(form);
  const out = form.querySelector("#booking-summary");
  out.textContent = service && day && time
    ? `${service.name} · ${formatDate(day)} · ${time} · Цена: ${formatPrice(service.price)}`
    : "Избери услуга, ден и час.";
}

function openBooking(serviceId) {
  const dialog = document.getElementById("booking");
  const body = document.getElementById("booking-body");
  body.innerHTML = bookingForm(serviceId);
  const form = body.querySelector("#booking-form");
  form.addEventListener("change", () => updateSummary(form));
  form.addEventListener("submit", e => {
    e.preventDefault(); // демо: нищо не се изпраща
    const { service, day, time } = bookingChoice(form);
    body.innerHTML = `
      <div class="confirmation" tabindex="-1">
        <h2>Готово — това е пример</h2>
        <p><strong>${esc(service.name)}</strong>, ${esc(formatDate(day))}, ${esc(time)}.</p>
        <p>Това е пример. В истинския сайт часът ще се запази в календара на Франческа.</p>
        <p>Нищо не е изпратено. За истински час: <a href="tel:+359${esc(ANRI.phone.slice(1))}">${esc(ANRI.phone)}</a>.</p>
        <form method="dialog"><button class="button secondary">Затвори</button></form>
      </div>`;
    body.querySelector(".confirmation").focus();
  });
  updateSummary(form);
  dialog.showModal();
  // Фокус: избраната услуга или първото поле.
  (form.querySelector("input:checked") || form.querySelector("input"))?.focus();
}

function initBooking() {
  document.addEventListener("click", e => {
    if (e.target.closest("[data-open-booking]")) return openBooking();
    const btn = e.target.closest("a.book[data-service]");
    if (!btn) return;
    e.preventDefault();
    openBooking(btn.dataset.service);
  });
  // Затваряне при клик върху фона и там, където няма closedby (Safari):
  // натискането и пускането трябва да са извън прозореца, за да не се затваря при влачене.
  if (!("closedBy" in HTMLDialogElement.prototype)) {
    const dialog = document.getElementById("booking");
    const outside = e => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    dialog.addEventListener("pointerdown", e => { pressedOutside = outside(e); });
    dialog.addEventListener("pointerup", e => { if (pressedOutside && outside(e)) dialog.close(); pressedOutside = false; });
  }
  // Резервен вариант за браузъри без command/commandfor.
  if (!("commandForElement" in HTMLButtonElement.prototype)) {
    document.querySelector("#booking .close")?.addEventListener("click", () => document.getElementById("booking").close());
  }
}

/* ---------- Анимации и подписни моменти ---------- */

// Видео в началото: само ако в data.js има heroVideo, без намалено движение и без Save-Data.
// Снимката (плакатът) е винаги отдолу; видеото се показва чак когато започне да върви и спира, щом началото излезе от екрана.
// Долната лента „Запиши час / Обади се“ се показва чак след като началото излезе от екрана.
function initStickyBar() {
  const bar = document.querySelector(".sticky-bar"), hero = document.querySelector(".hero");
  if (!bar || !hero || !("IntersectionObserver" in window)) return;
  bar.classList.add("is-hidden");
  new IntersectionObserver(([e]) => bar.classList.toggle("is-hidden", e.isIntersecting)).observe(hero);
}

function initHeroVideo() {
  const hero = document.querySelector(".hero"), poster = hero?.querySelector(".hero-media");
  if (!poster || !ANRI.heroVideo || reduceMotion.matches || navigator.connection?.saveData) return;
  const video = Object.assign(document.createElement("video"), { className: "hero-video", src: ANRI.heroVideo, poster: poster.currentSrc || poster.src,
    muted: true, loop: true, playsInline: true, autoplay: true, preload: "metadata" });
  video.setAttribute("aria-hidden", "true");
  video.addEventListener("playing", () => video.classList.add("is-playing"), { once: true });
  video.addEventListener("error", () => video.remove(), { once: true });
  poster.after(video);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => { e.isIntersecting ? video.play().catch(() => {}) : video.pause(); }).observe(hero);
  }
}

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

// Лист с подробности за услуга.
function initSheet() {
  const sheet = document.getElementById("sheet"), body = document.getElementById("sheet-body");
  document.getElementById("services-list")?.addEventListener("click", e => {
    const s = ANRI.services.find(x => x.id === e.target.closest(".svc-card")?.dataset.service);
    if (!s) return;
    body.innerHTML = sheetHtml(s);
    sheet.style.translate = "";
    sheet.showModal();
  });
  // Затваряне с бутона; „Запиши час“ затваря листа, а записването се отваря от initBooking.
  sheet.addEventListener("click", e => { if (e.target.closest("[data-close-sheet], a.book")) sheet.close(); });
  // Плъзгане надолу по горната част затваря листа.
  let y0 = null;
  const head = e => e.target.closest(".sheet-grip, #sheet-title");
  sheet.addEventListener("pointerdown", e => { if (head(e)) { y0 = e.clientY; sheet.setPointerCapture(e.pointerId); } });
  sheet.addEventListener("pointermove", e => { if (y0 !== null) sheet.style.translate = `0 ${Math.max(0, e.clientY - y0)}px`; });
  const end = e => {
    if (y0 === null) return;
    const dy = e.clientY - y0; y0 = null;
    if (dy > 90) sheet.close(); else sheet.style.translate = "";
  };
  sheet.addEventListener("pointerup", end);
  sheet.addEventListener("pointercancel", end);
}

// Преди/след: стойността на плъзгача става CSS променлива.
function initCompare() {
  const c = document.querySelector(".compare"), r = c?.querySelector("input");
  r?.addEventListener("input", () => c.style.setProperty("--pos", r.value + "%"));
}

// Подаръчни картички (ваучери), които се отварят при натискане.
function initGifts() {
  const setOpen = (gift, open) => {
    const cover = gift.querySelector(".gift-cover");
    gift.classList.toggle("is-open", open);
    cover.setAttribute("aria-expanded", String(open));
    gift.querySelector(".gift-inside").inert = !open;
    (open ? gift.querySelector(".gift-inside .button") : cover).focus({ preventScroll: true });
  };
  document.querySelectorAll(".gift").forEach(gift => {
    // Кликът където и да е по затворената картичка я отваря — и по ваучера, показан под повдигнатия капак.
    gift.addEventListener("click", e => {
      if (!gift.classList.contains("is-open") && !e.target.closest(".gift-close")) setOpen(gift, true);
    });
    gift.querySelector(".gift-close").addEventListener("click", () => setOpen(gift, false));
  });
}

// Броячът на местата отброява плавно до истинското число, когато картата се покаже.
function initCounters() {
  if (reduceMotion.matches || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(entries => {
    entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      io.unobserve(target);
      const to = Number(target.textContent), from = Number(target.dataset.from);
      const start = performance.now(), dur = 900;
      const step = now => {
        const t = Math.min(1, (now - start) / dur);
        target.textContent = Math.round(from + (to - from) * (1 - (1 - t) ** 3));
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }, { threshold: 0.6 });
  document.querySelectorAll(".count[data-from]").forEach(el => io.observe(el));
}

// Подписът в „За Франческа“ се изписва веднъж, щом секцията влезе в екрана
function initSignature() {
  const sig = document.querySelector(".signature");
  if (!sig || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  sig.classList.add("is-waiting");
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    sig.classList.replace("is-waiting", "is-signing");
  }, { threshold: .6 });
  io.observe(sig);
}

function initBrushes() {
  const head = document.querySelector(".grim-head"), box = head?.querySelector(".brushes");
  const canvas = head?.querySelector(".sparkle");
  if (!head || !box || !canvas || reduceMotion.matches || !("IntersectionObserver" in window) || !box.animate) return;
  const brushes = [...box.querySelectorAll(".brush")];
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const COLORS = ["#C9A24B", "#C9A24B", "#e5a1ae", "#f2d4d7"], LIFE = 1.5, GRAVITY = 520;
  let parts = [], pending = brushes.length, raf = 0, last = 0;
  box.classList.add("is-waiting");
  canvas.dataset.state = "idle";

  function burst(brush) {
    const c = canvas.getBoundingClientRect(), b = brush.getBoundingClientRect();
    const x = b.left + b.width / 2 - c.left, y = b.top + b.height * .15 - c.top;
    for (let i = 0; i < 40; i++) {
      const a = -Math.PI / 2 + (Math.random() - .5) * 2.2, v = 90 + Math.random() * 170;
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, r: 1 + Math.random() * 2.2,
        c: COLORS[i % COLORS.length], star: i % 7 === 0 });
    }
    pending--;
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000);
    last = now;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    parts = parts.filter(p => (p.t += dt) < LIFE);
    for (const p of parts) {
      p.vy += GRAVITY * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      ctx.globalAlpha = 1 - p.t / LIFE;
      ctx.fillStyle = p.c;
      if (p.star) {
        ctx.fillRect(p.x - p.r * 2, p.y - .6, p.r * 4, 1.2);
        ctx.fillRect(p.x - .6, p.y - p.r * 2, 1.2, p.r * 4);
      } else {
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (parts.length || pending > 0) {
      canvas.dataset.state = "running";
      raf = requestAnimationFrame(frame);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      raf = 0;
      canvas.dataset.state = pending > 0 ? "waiting" : "done"; // спира да рисува
    }
  }
  function fly() {
    const dpr = Math.min(2, devicePixelRatio || 1), c = canvas.getBoundingClientRect();
    canvas.width = Math.round(c.width * dpr); canvas.height = Math.round(c.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    box.classList.remove("is-waiting");
    const k = matchMedia("(min-width: 1024px)").matches ? 2 : 1; // на компютър — по-широк полет
    const from = head.getBoundingClientRect().right - box.getBoundingClientRect().left + 40 * k;
    brushes.forEach((brush, i) => {
      // долита → замах назад (-20°) → въртене → спира; в момента на спирането — блясък и затихващо махало
      brush.style.transformOrigin = "";
      brush.animate([
        { translate: `${from}px -10px`, rotate: "0deg", easing: "cubic-bezier(.2,.7,.3,1)" },
        { translate: `${60 * k}px 0`, rotate: "0deg", offset: .3, easing: "ease-in-out" },
        { translate: `${68 * k}px 2px`, rotate: "-20deg", offset: .42, easing: "cubic-bezier(.2,.75,.25,1)" },
        { translate: "0 0", rotate: "360deg" }
      ], { duration: 1500, delay: i * 160, easing: "linear", fill: "backwards" }).finished.then(() => {
        burst(brush);
        brush.style.transformOrigin = "50% 100%"; // махало около дръжката
        brush.animate([0, 14, -10, 6, -3, 1, 0].map(d => ({ rotate: `${d}deg` })), { duration: 1700, easing: "ease-in-out" })
          .finished.finally(() => { brush.style.transformOrigin = ""; });
      }, () => { pending--; });
    });
  }
  const io = new IntersectionObserver(entries => {
    if (!entries.some(e => e.isIntersecting)) return;
    io.disconnect();
    fly();
  }, { rootMargin: "0px 0px -30% 0px" });
  io.observe(head.querySelector("h2"));
}

// Ширина на лентата за превъртане → --sbw, за да са полетата на компютър точно равни (CSS: --edge)
function initScrollbarWidth() {
  const set = () => document.documentElement.style.setProperty("--sbw", `${innerWidth - document.documentElement.clientWidth}px`);
  set();
  addEventListener("resize", set, { passive: true });
}

// Компютър с мишка: леки златни частици и капки вино по празните полета; движат се с различна скорост (CSS view()).
function initEdgeDecor() {
  if (reduceMotion.matches || !matchMedia("(pointer: fine) and (min-width: 1024px)").matches) return;
  const box = document.createElement("div");
  box.className = "edge-decor";
  box.setAttribute("aria-hidden", "true");
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; // едно и също разпределение при всяко зареждане
  for (let i = 0; i < 40; i++) {
    const s = document.createElement("span");
    s.className = i % 4 === 3 ? "deco-drop" : "deco-spark";
    s.dataset.side = i % 2 ? "r" : "l";
    s.style.cssText = `--x:${(.15 + rnd() * .7).toFixed(2)};--y:${(1 + i * 2.45 + rnd() * 1.5).toFixed(1)}%;`
      + `--d:${Math.round(30 + rnd() * 110)}px;--s:${(4 + rnd() * 4).toFixed(1)}px`;
    box.append(s);
  }
  document.body.append(box);
}

if (window.ANRI) {
  render(window.ANRI);
  initScrollbarWidth();
  initEdgeDecor();
  initBooking();
  initHeroVideo();
  initStickyBar();
  initGroupForm();
  initSheet();
  initCompare();
  initGifts();
  initCounters();
  initBrushes();
  initSignature();
} else {
  console.error("Липсва window.ANRI — data.js не е зареден.");
}
