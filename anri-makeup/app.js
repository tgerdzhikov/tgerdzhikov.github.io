// Рисува секциите от window.ANRI (data.js).
"use strict";

// Винаги започва от началото; при нарочна котва (#grim …) отива там. Браузърът иначе помни позицията на превъртане.
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
if (!location.hash) {
  window.scrollTo({ top: 0, behavior: "instant" });
  addEventListener("load", () => { if (!location.hash) window.scrollTo({ top: 0, behavior: "instant" }); }, { once: true });
}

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
function timelineHtml(list, compact = true) {
  if (!Array.isArray(list) || !list.length) return "";
  const items = list.map((t, i) => {
    const when = !t.when ? "" : /^\d{1,2}:\d{2}$/.test(t.when)
      ? `<time class="when">${esc(t.when)}</time>` : `<span class="when">${valIn(t.when)}</span>`;
    const sep = when ? (compact ? " — " : " ") : "";
    return `<li${t.apart ? ' class="before"' : ""} style="--i: ${i}">${when}${sep}${valIn(t.what)}</li>`;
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

// Снимка от images/media/ (пътят е в data.js): WebP в два размера.
// o: cls — клас на <img>, sizes — подсказка за ширината, eager — без мързеливо зареждане.
function photo(p, w = 400, h = 300, o = {}) {
  if (!p) return "";
  const b = esc(p.src), sizes = o.sizes || "(min-width: 1024px) 25vw, 100vw";
  // WebP е навсякъде поддържан — няма нужда от JPG резерва.
  return `<img${o.cls ? ` class="${o.cls}"` : ""} src="${b}.webp" srcset="${b}-800.webp 800w, ${b}.webp 1600w" sizes="${sizes}" alt="${esc(p.alt || "")}" width="${w}" height="${h}"${o.eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"${p.focus ? ` style="object-position: ${esc(p.focus)}"` : ""}>`;
}
// Всичко е във <picture>: снимките се вмъкват там, където има data-photo (напр. data-photo="franceska").
const pic = (p, w, h, o) => `<picture>${photo(p, w, h, o)}</picture>`;
function fillPhotos(data) {
  document.querySelectorAll("[data-photo]").forEach(el => {
    const p = el.dataset.photo.split(".").reduce((x, k) => x?.[k], data.media);
    const { w, h, class: cls, sizes, eager } = el.dataset;
    el.innerHTML = photo(p, +w || 400, +h || 300, { cls, sizes, eager });
  });
}

// Когато всички данни в карта още са „[да се уточни]“, вместо няколко жълти реда се показва един тих ред.
const SOON = '<p class="soon">✦ Цена и подробности — скоро</p>';
const allTbd = (...v) => v.every(x => x === TBD);

// Услуга: голяма снимка с име, като страница от списание. Натискането отваря лист с подробности.
function renderServices(list) {
  return list.map(s => `
    <li class="service" id="usluga-${esc(s.id)}">
      <button type="button" class="svc-card" data-service="${esc(s.id)}" aria-haspopup="dialog">
        ${pic(s.photo, 600, 750)}
        <span class="svc-name"><span>${title(s.name)}</span><span class="svc-more">Подробности <span aria-hidden="true">↑</span></span></span>
      </button>
    </li>`).join("");
}

// „От всички ъгли“: една визия, снимана от няколко страни — плъзгане със снап, стрелки и точки.
function anglesHtml(s) {
  const a = s.angles; if (!a?.length) return "";
  return `<section class="angles" aria-roledescription="карусел" aria-label="${esc(s.name)} — от всички ъгли">
    <h4 class="results-title">От всички ъгли</h4>
    <div class="angles-view">
      <ul class="angles-track" tabindex="0" aria-label="Плъзни настрани, за да видиш всички ъгли">${a.map((p, i) => `<li role="group" aria-roledescription="слайд" aria-label="${i + 1} от ${a.length}">${pic(p, 600, 800, { sizes: "(min-width: 768px) 22rem, 80vw" })}</li>`).join("")}</ul>
      <button type="button" class="angles-btn" data-dir="-1" aria-label="Предишен ъгъл">‹</button>
      <button type="button" class="angles-btn" data-dir="1" aria-label="Следващ ъгъл">›</button>
    </div>
    <p class="angles-count" role="status" aria-live="polite">Ъгъл 1 от ${a.length}</p>
  </section>`;
}

function sheetHtml(s) {
  const soon = allTbd(s.price, s.duration, s.includes);
  return `
    <h3 id="sheet-title">${title(s.name)}</h3>
    ${s.about ? `<p class="svc-about">${esc(s.about)}</p>` : ""}
    ${soon ? SOON : `<dl class="facts">
      <div><dt>Цена</dt><dd>${val(formatPrice(s.price))}</dd></div>
      <div><dt>Продължителност</dt><dd>${val(s.duration)}</dd></div>
      <div><dt>Включва</dt><dd>${val(s.includes)}</dd></div>
    </dl>`}
    ${s.results?.length ? `<h4 class="results-title">Резултати</h4>
    <ul class="results" tabindex="0" aria-label="Резултати — плъзни настрани">${s.results.map(p => `<li>${pic(p, 240, 320, { sizes: "9rem" })}</li>`).join("")}</ul>` : ""}
    ${anglesHtml(s)}
    ${timelineHtml(s.timeline)}
    <div class="sheet-actions">
      <a class="button primary book" href="tel:+359${esc(ANRI.phone.slice(1))}" data-service="${esc(s.id)}">Запиши час</a>
      <button type="button" class="button secondary" data-close-sheet>Затвори</button>
    </div>`;
}

function renderPortfolio(list = []) {
  return list.map(p => `<li>${pic(p, 600, 800, { sizes: "(min-width: 768px) 24rem, 78vw" })}</li>`).join("");
}

// „Как протича“: три стъпки с голям номер, снимка и едно изречение.
function renderSteps(list = []) {
  return list.map((s, i) => `
    <li class="step">
      <span class="step-no" aria-hidden="true">${i + 1}</span>
      ${pic(s.photo, 600, 450, { sizes: "(min-width: 1024px) 24rem, 100vw" })}
      <h3>${esc(s.title)}</h3>
      <p>${esc(s.text)}</p>
    </li>`).join("");
}

// Отзиви: до три карти. Без отзиви в data.js (reviews: []) се показват три празни рамки.
function renderReviews(list = []) {
  const items = list.length ? list.slice(0, 3) : Array.from({ length: 3 }, () => null);
  return items.map(r => {
    const n = r ? Math.max(1, Math.min(5, Math.round(r.stars ?? 5))) : 5;
    const stars = "★".repeat(n) + "☆".repeat(5 - n);
    return `<li class="review${r ? "" : " is-empty"}">
      <span class="q-mark" aria-hidden="true">“</span>
      <p class="r-text">${r ? esc(r.text) : "Тук ще е отзив от клиентка."}</p>
      <p class="r-by">${r ? `<span class="stars" role="img" aria-label="${n} от 5 звезди">${stars}</span>` : `<span class="stars" aria-hidden="true">${stars}</span>`}
        <span class="r-name">${r ? esc(r.name) : "Име на клиентка"}</span></p>
    </li>`;
  }).join("");
}

// Ваучери: от data.js; „[да се уточни]“ се събира във въпросите към Франческа.
function renderVouchers(list = []) {
  return list.map((v, i) => `
    <li class="gift">
      <button type="button" class="gift-cover" aria-expanded="false" aria-controls="gift-${i + 1}">
        <span class="gift-ribbon" aria-hidden="true"></span><span>${esc(v.title)}</span>
      </button>
      <div class="gift-inside" id="gift-${i + 1}" inert>
        <h3 class="gift-title">${esc(v.title)}</h3>
        <p>${esc(v.text)}</p>
        <p>Стойност и срок: ${val(v.value)}</p>
        <a class="button primary" href="tel:+359${esc(ANRI.phone.slice(1))}">Поръчай</a>
        <button type="button" class="gift-close">Затвори</button>
      </div>
    </li>`).join("");
}

// Брояч на местата: число, което отброява плавно от капацитета до истинското число.
function spotsHtml(left, cap) {
  return typeof left === "number" && typeof cap === "number"
    ? `остават <span class="count" data-from="${cap}">${left}</span> от ${cap} места`
    : val(TBD);
}

// „Попитай за курса“: имейл с готов текст (а до него — телефон), за да не е мъртъв бутон на компютър.
function askCourse(c) {
  const name = c.name.replace(" (пример)", "").replace(/[„“]/g, "");
  const text = `Здравей, интересувам се от курса „${name}“.`;
  const mail = `mailto:${esc(ANRI.email)}?subject=${encodeURIComponent("Въпрос за курс")}&body=${encodeURIComponent(text)}`;
  return `<a class="button secondary" href="${mail}">Попитай за курса</a>
    <p class="or-call">или се обади: <a href="tel:+359${esc(ANRI.phone.slice(1))}">${esc(ANRI.phone)}</a></p>`;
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
      ${askCourse(c)}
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
      ${pic(e.photo, 400, 300)}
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
  const aboutEl = document.getElementById("about-text");
  if (aboutEl) aboutEl.innerHTML = String(data.about).split(/\n\n/).map((t, i) => `<p${i ? "" : ' class="lead"'}>${esc(t)}</p>`).join("");
  setText("address", data.address); setText("hours", data.hours); setText("brands-text", data.brands);
  const fill = (sel, html) => { const el = document.querySelector(sel); if (el) el.innerHTML = html; };
  fill("#services-list", renderServices(data.services));
  fill("#courses-list", renderCourses(data.courses));
  fill("#events-list", renderEvents(data.events));
  fill("#faq-list", renderFaq(data.faq));
  fill("#portfolio-list", renderPortfolio(data.portfolio));
  fill("#gifts-list", renderVouchers(data.vouchers));
  fill(".course-collage", (data.collage || []).map(p => pic(p, 320, 400, { sizes: "20rem" })).join(""));
  fill("#steps-list", renderSteps(data.steps));
  fill("#reviews-list", renderReviews(data.reviews));
  fill("#ig-grid", (data.igPhotos || []).slice(0, 6).map(p => pic(p, 300, 300, { sizes: "(min-width: 1024px) 13rem, 33vw" })).join(""));
  document.querySelectorAll("#reviews-link, #ig-grid, .ig-handle a").forEach(a => { a.href = data.instagram; });
  fillPhotos(data);
  const glass = document.querySelector("[data-glass]"); if (glass) glass.src = data.media.glass;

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

// Затваряне на диалозите без command/closedby (те не работят навсякъде, напр. Safari на iPhone):
// бутон „×“ / „Затвори“, Esc и натискане върху фона. Натискането и пускането трябва да са извън прозореца, за да не се затваря при влачене.
function initDialogs() {
  for (const dialog of document.querySelectorAll("dialog")) {
    const outside = e => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    dialog.addEventListener("pointerdown", e => { pressedOutside = outside(e); });
    dialog.addEventListener("pointerup", e => { if (pressedOutside && outside(e)) dialog.close(); pressedOutside = false; });
    dialog.addEventListener("click", e => { if (e.target.closest(".close")) dialog.close(); });
    dialog.addEventListener("keydown", e => { if (e.key === "Escape") dialog.close(); });
  }
}

function initBooking() {
  document.addEventListener("click", e => {
    if (e.target.closest("[data-open-booking]")) { e.preventDefault(); return openBooking(); }
    const btn = e.target.closest("a.book[data-service]");
    if (!btn) return;
    e.preventDefault();
    openBooking(btn.dataset.service);
  });
}

/* ---------- Анимации и подписни моменти ---------- */

// Видео в началото: само ако в data.js има heroVideo, без намалено движение и без Save-Data.
// Снимката (плакатът) е винаги отдолу; видеото се показва чак когато започне да върви и спира, щом началото излезе от екрана.
// Долната лента „Запиши час / Обади се“ се показва чак след като началото излезе от екрана.
function initStickyBar() {
  const bar = document.querySelector(".sticky-bar"), hero = document.querySelector(".hero");
  if (!bar) return;
  // В HTML лентата е скрита от самото начало (клас is-hidden), за да не „примигва“ при първото зареждане.
  if (!hero || !("IntersectionObserver" in window)) { bar.classList.remove("is-hidden"); return; }
  new IntersectionObserver(([e]) => bar.classList.toggle("is-hidden", e.isIntersecting)).observe(hero);
}

// Менюто в хедъра подчертава секцията, която е на екрана.
function initNavSpy() {
  if (!("IntersectionObserver" in window)) return;
  const links = new Map();
  document.querySelectorAll('.site-header nav a[href^="#"]').forEach(a => links.set(a.getAttribute("href").slice(1), a));
  if (!links.size) return;
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    const a = links.get(e.target.id);
    if (!a) return;
    if (e.isIntersecting) { links.forEach(l => l.removeAttribute("aria-current")); a.setAttribute("aria-current", "true"); }
    else if (a.getAttribute("aria-current")) a.removeAttribute("aria-current");
  }), { rootMargin: "-45% 0px -50% 0px" });
  links.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
}

// Закрепеният хедър (≥1024px) се смалява, щом страницата се превърти.
function initHeaderShrink() {
  const header = document.querySelector(".site-header");
  if (!header) return;
  const update = () => header.classList.toggle("is-scrolled", window.scrollY > 40);
  addEventListener("scroll", update, { passive: true });
  update();
}

// „От всички ъгли“: стрелките местят по един кадър (след последния — обратно към първия).
function initAngles() {
  const stepOf = t => (t.children[1]?.offsetLeft - t.children[0].offsetLeft) || t.clientWidth;
  document.addEventListener("click", e => {
    const b = e.target.closest(".angles-btn"); if (!b) return;
    const t = b.closest(".angles").querySelector(".angles-track"), step = stepOf(t);
    const i = Math.round(t.scrollLeft / step) + +b.dataset.dir, n = t.children.length;
    t.scrollTo({ left: ((i + n) % n) * step, behavior: reduceMotion.matches ? "auto" : "smooth" });
  });
  let raf = 0;
  document.addEventListener("scroll", e => {
    const t = e.target; if (!t.classList?.contains("angles-track")) return;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const i = Math.min(t.children.length - 1, Math.round(t.scrollLeft / stepOf(t)));
      t.closest(".angles").querySelector(".angles-count").textContent = `Ъгъл ${i + 1} от ${t.children.length}`;
    });
  }, true);
}

// Видеото в Art & Wine: върти се само докато се вижда; при намалено движение не тръгва само (остават контролите).
function initArtVideo() {
  const v = document.querySelector(".aw-video video"); if (!v) return;
  if (reduceMotion.matches || navigator.connection?.saveData || !("IntersectionObserver" in window)) return;
  v.preload = "metadata"; v.controls = false;
  new IntersectionObserver(([e]) => { e.isIntersecting ? v.play().catch(() => { v.controls = true; }) : v.pause(); }, { threshold: .4 }).observe(v);
}

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

// Лист с подробности за услуга.
function initSheet() {
  const sheet = document.getElementById("sheet"), body = document.getElementById("sheet-body");
  if (!sheet) return; // страницата „Вечери“ няма лист с подробности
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
  initDialogs();
  initStickyBar();
  initNavSpy();
  initHeaderShrink();
  initGroupForm();
  initSheet();
  initGifts();
  initAngles();
  initArtVideo();
  initCounters();
  initSignature();
} else {
  console.error("Липсва window.ANRI — data.js не е зареден.");
}
