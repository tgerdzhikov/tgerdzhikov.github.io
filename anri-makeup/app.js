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
function timelineHtml(list, compact = true) {
  if (!Array.isArray(list) || !list.length) return "";
  const items = list.map((t, i) => {
    const when = !t.when ? "" : /^\d{1,2}:\d{2}$/.test(t.when)
      ? `<time class="when">${esc(t.when)}</time>` : `<span class="when">${valIn(t.when)}</span>`;
    const sep = when ? (compact ? " — " : " ") : "";
    const pic = !compact && t.photo ? photo(t.photo, 300, 360) : ""; // снимката се вижда само на компютър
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

// Обръщаща се карта: отпред снимка и име, отзад цена, продължителност и „Запиши час“.
function renderServices(list) {
  return list.map(s => `
    <li class="flip service" id="usluga-${esc(s.id)}">
      <div class="flip-inner">
        <div class="face flip-front">
          ${photo(s.photo)}
          <h3>${title(s.name)}</h3>
          <p class="price price-front">${val(formatPrice(s.price))}</p>
          <button type="button" class="flip-btn" aria-expanded="false" aria-controls="back-${esc(s.id)}">Детайли <span aria-hidden="true">↻</span></button>
        </div>
        <div class="face flip-back" id="back-${esc(s.id)}" inert>
          <h3>${title(s.name)}</h3>
          <dl class="facts">
            <div><dt>Продължителност</dt><dd>${val(s.duration)}</dd></div>
            <div><dt>Включва</dt><dd>${val(s.includes)}</dd></div>
          </dl>
          ${timelineHtml(s.timeline)}
          <a class="button primary book shine" href="tel:+359${esc(ANRI.phone.slice(1))}" data-service="${esc(s.id)}">Запиши час</a>
          <button type="button" class="flip-btn flip-back-btn"><span aria-hidden="true">←</span> Обратно</button>
        </div>
      </div>
    </li>`).join("");
}

function renderPortfolio(list = []) {
  return list.map((p, i) => `<li style="--i: ${i - (list.length - 1) / 2}">${photo(p, 300, 400)}</li>`).join("");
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
      <dl class="facts">
        <div><dt>Цена</dt><dd class="price">${val(formatPrice(c.price))}</dd></div>
        <div><dt>Продължителност</dt><dd>${val(c.duration)}</dd></div>
        <div><dt>Следваща дата</dt><dd>${val(formatDate(c.nextDate))}</dd></div>
        <div><dt>Места</dt><dd>${val(spotsText(c.spotsLeft, c.capacity))}</dd></div>
      </dl>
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
  const fill = (sel, html) => { const el = document.querySelector(sel); if (el) el.innerHTML = html; };
  fill("#services-list", renderServices(data.services));
  fill("#courses-list", renderCourses(data.courses));
  fill("#events-list", renderEvents(data.events));
  fill("#faq-list", renderFaq(data.faq));
  fill("#portfolio-list", renderPortfolio(data.portfolio));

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

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const isPhone = matchMedia("(max-width: 767px)");

// Обръщащи се карти. На телефон е отворена само една карта наведнъж.
function setFlipped(card, on) {
  card.classList.toggle("is-flipped", on);
  card.querySelector(".flip-front").inert = on;
  card.querySelector(".flip-back").inert = !on;
  card.querySelector(".flip-front .flip-btn").setAttribute("aria-expanded", String(on));
}

function initFlipCards() {
  document.getElementById("services-list")?.addEventListener("click", e => {
    const btn = e.target.closest(".flip-btn");
    if (!btn) return;
    const card = btn.closest(".flip");
    const open = !card.classList.contains("is-flipped");
    if (open && isPhone.matches) {
      document.querySelectorAll("#services-list .flip.is-flipped").forEach(c => c !== card && setFlipped(c, false));
    }
    setFlipped(card, open);
    // Фокусът отива на видимата страна.
    card.querySelector(open ? ".flip-back .book" : ".flip-front .flip-btn").focus({ preventScroll: true });
  });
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

// „Двата пътя“: завеса се разделя (около 600 ms), после страницата е на секцията.
function initCurtain() {
  const curtain = document.querySelector(".curtain");
  document.querySelectorAll(".paths a").forEach(link => {
    link.addEventListener("click", e => {
      if (reduceMotion.matches || !curtain?.animate) return; // обикновен преход към котвата
      e.preventDefault();
      const target = document.querySelector(link.hash);
      const [left, right] = curtain.children;
      const opts = { duration: 300, easing: "cubic-bezier(.6,0,.4,1)", fill: "forwards" };
      curtain.classList.add("is-active");
      left.animate([{ transform: "translateX(-100%)" }, { transform: "translateX(0)" }], opts);
      right.animate([{ transform: "translateX(100%)" }, { transform: "translateX(0)" }], opts).finished.then(() => {
        const root = document.documentElement;
        root.style.scrollBehavior = "auto";
        target.scrollIntoView();
        history.pushState(null, "", link.hash);
        target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
        root.style.scrollBehavior = "";
        left.animate([{ transform: "translateX(0)" }, { transform: "translateX(-100%)" }], opts);
        return right.animate([{ transform: "translateX(0)" }, { transform: "translateX(100%)" }], opts).finished;
      }).then(() => curtain.classList.remove("is-active"));
    });
  });
}

// 3D наклон на „Следващо събитие“ след мишката или жироскопа (до 8°).
function initTilt() {
  const card = document.querySelector(".event.next");
  if (!card) return;
  const MAX = 8;
  const set = (x, y) => { // x, y от -1 до 1
    if (reduceMotion.matches) return;
    card.style.setProperty("--rx", `${(-y * MAX).toFixed(2)}deg`);
    card.style.setProperty("--ry", `${(x * MAX).toFixed(2)}deg`);
  };
  if (matchMedia("(pointer: fine)").matches) {
    card.addEventListener("pointermove", e => {
      const r = card.getBoundingClientRect();
      set((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1);
    });
    card.addEventListener("pointerleave", () => set(0, 0));
  } else if ("DeviceOrientationEvent" in window && typeof DeviceOrientationEvent.requestPermission !== "function") {
    // Жироскоп без искане на разрешение (Android). На iPhone картата остава права.
    const clamp = v => Math.max(-1, Math.min(1, v));
    addEventListener("deviceorientation", e => {
      if (e.gamma == null) return;
      set(clamp(e.gamma / 30), clamp((e.beta - 45) / 30));
    });
  }
}

const desk3d = matchMedia("(min-width: 1024px) and (pointer: fine)");

// Картите на услугите (само компютър с мишка): наклон към мишката до 8° и отблясък на мястото ѝ.
function initServiceTilt() {
  const list = document.getElementById("services-list");
  if (!list || reduceMotion.matches || !desk3d.matches) return;
  const MAX = 8;
  let card = null, ev = null, queued = false;
  const draw = () => {
    queued = false;
    if (!card || !ev) return;
    const r = card.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
    card.style.setProperty("--rx", `${((.5 - y) * 2 * MAX).toFixed(2)}deg`);
    card.style.setProperty("--ry", `${((x - .5) * 2 * MAX).toFixed(2)}deg`);
    card.style.setProperty("--gx", `${(x * 100).toFixed(1)}%`);
    card.style.setProperty("--gy", `${(y * 100).toFixed(1)}%`);
  };
  const leave = c => { c.classList.remove("is-tilting"); ["--rx", "--ry"].forEach(p => c.style.removeProperty(p)); };
  list.addEventListener("pointermove", e => {
    const c = e.target.closest(".flip");
    if (c !== card) { card && leave(card); card = c; card?.classList.add("is-tilting"); }
    ev = e;
    if (!queued) { queued = true; requestAnimationFrame(draw); }
  });
  list.addEventListener("pointerleave", () => { card && leave(card); card = null; });
}

// Секциите като слоеве — резервен вариант за браузъри без scroll-driven animations (същото като CSS „recede“).
function initRecedeFallback() {
  if (CSS.supports?.("(animation-timeline: view()) and (animation-range: entry)") || reduceMotion.matches || !desk3d.matches) return;
  const secs = [...document.querySelectorAll("main > .section")];
  let queued = false;
  const update = () => {
    queued = false;
    const vh = innerHeight;
    for (const s of secs) {
      const b = s.getBoundingClientRect().bottom, p = Math.min(1, Math.max(0, (vh - b) / vh)); // 0: долният ръб е долу на екрана, 1: горе
      s.style.transform = p ? `perspective(1000px) translateZ(${(-64 * p).toFixed(1)}px)` : "";
      s.style.filter = p ? `brightness(${(1 - .14 * p).toFixed(3)})` : "";
    }
  };
  update();
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
}

// Въртящата се 3D чаша (само компютър с мишка): 19 кадъра (0–180°) от Blender се сменят, докато началото излиза от екрана.
// На телефон и при намалено движение остава статичният рендер — кадрите изобщо не се свалят.
function initGlassSpin() {
  const img = document.querySelector(".hero-glass img"), hero = document.querySelector(".hero");
  if (!img || !hero || reduceMotion.matches || !desk3d.matches || navigator.connection?.saveData) return;
  const N = 19, urls = Array.from({ length: N }, (_, i) => `images/glass-spin/glass-${String(i).padStart(2, "0")}.webp`);
  const frames = urls.map(u => Object.assign(new Image(), { src: u }));
  Promise.all(frames.map(f => f.decode())).then(() => {
    img.closest("picture")?.querySelector("source")?.remove();
    let cur = -1, queued = false;
    const show = () => {
      queued = false;
      const end = hero.getBoundingClientRect().bottom + scrollY, p = Math.min(1, Math.max(0, scrollY / end));
      const i = Math.round(p * (N - 1));
      if (i !== cur) { cur = i; img.src = urls[i]; }
    };
    show();
    addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(show); } }, { passive: true });
  }).catch(() => {}); // без кадри остава статичната чаша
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

// Златиста следа след курсора — само с мишка и без намалено движение.
function initTrail() {
  if (reduceMotion.matches || !matchMedia("(pointer: fine)").matches) return;
  let last = 0;
  addEventListener("pointermove", e => {
    if (e.timeStamp - last < 40) return;
    last = e.timeStamp;
    const dot = document.createElement("span");
    dot.className = "trail";
    dot.setAttribute("aria-hidden", "true");
    dot.style.translate = `${e.clientX}px ${e.clientY}px`;
    document.body.append(dot);
    dot.animate([{ opacity: .8, scale: 1 }, { opacity: 0, scale: .2 }], { duration: 700, easing: "ease-out" })
      .finished.then(() => dot.remove());
  }, { passive: true });
}

// Чашата-герой: отлита към малката чаша в лентата, докато началото излиза от екрана.
// Движението е в CSS (scroll-timeline); тук само се мери накъде. Без поддръжка — резервен вариант със scroll събитие.
function initHeroGlass() {
  const wrap = document.querySelector(".hero-glass"), hero = document.querySelector(".hero");
  const smallBox = document.querySelector(".wine-glass"), small = smallBox?.querySelector("svg");
  if (!wrap || !hero || !small || reduceMotion.matches) return;
  const big = wrap.querySelector("img"), root = document.documentElement.style;
  const native = CSS.supports?.("(animation-timeline: scroll()) and (animation-range: 0% 100%)");
  let end = 1, fx = 0, fy = 0, fs = 1, fx1 = 0, fy1 = 0, dim = 1, queued = false;

  function measure() {
    const r = wrap.getBoundingClientRect(), t = small.getBoundingClientRect(), h = hero.getBoundingClientRect();
    end = Math.max(1, Math.round(h.bottom + scrollY));
    fx = t.left + t.width / 2 - (r.left + r.width / 2);
    fy = t.top + t.height / 2 - (r.top + scrollY + r.height / 2 - end);
    fs = t.height / r.height;
    // 75%: още вътре в началото — най-ниско до долния му ръб, вече смалена до 35%
    fx1 = fx * .6;
    fy1 = Math.max(0, end - (r.top + scrollY + r.height / 2) - 24 - .35 * r.height / 2);
    root.setProperty("--fly-x1", `${fx1.toFixed(1)}px`);
    root.setProperty("--fly-y1", `${fy1.toFixed(1)}px`);
    dim = isPhone.matches ? .15 : 1; // на телефон чашата минава под текста
    root.setProperty("--fly-dim", String(dim));
    root.setProperty("--fly-end", `${end}px`);
    root.setProperty("--fly-x", `${fx.toFixed(1)}px`);
    root.setProperty("--fly-y", `${fy.toFixed(1)}px`);
    root.setProperty("--fly-s", fs.toFixed(3));
    if (!native) update();
  }
  function update() {
    queued = false;
    const p = Math.min(1, Math.max(0, scrollY / end)), lerp = (a, b, t) => a + (b - a) * t;
    let x, y, sc, rot;
    if (p < .06) { x = 0; y = -18 * p / .06; sc = 1; rot = 12 * p / .4; } // кратък замах нагоре
    else if (p < .75) { const t = (p - .06) / .69; x = fx1 * t; y = lerp(-18, fy1, t); sc = lerp(1, .35, (p) / .75); rot = p < .4 ? 12 * p / .4 : lerp(12, 6, (p - .4) / .35); }
    else { const t = (p - .75) / .25; x = lerp(fx1, fx, t); y = lerp(fy1, fy, t); sc = lerp(.35, fs, t); rot = lerp(6, 0, t); }
    big.style.translate = `${x}px ${y}px`;
    big.style.rotate = `${rot}deg`;
    big.style.scale = String(sc);
    const op = p < .15 ? lerp(1, dim, p / .15) : p < .7 ? dim : p < .82 ? lerp(dim, 1, (p - .7) / .12) : p < .9 ? 1 : 1 - (p - .9) / .1;
    big.style.opacity = String(op);
    smallBox.style.opacity = String(p < .9 ? 0 : (p - .9) / .1);
  }
  measure();
  document.fonts?.ready.then(measure);
  addEventListener("resize", measure, { passive: true });
  if (native) {
    wrap.classList.add("is-ready");
    smallBox.classList.add("is-ready");
  } else {
    addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  }
}

// Голямата чаша: пада на място, полюшва се леко (затихващо махало); при натискане или посочване с мишка — отново.
function initWineSway() {
  const bob = document.querySelector(".hero-glass .glass-bob"), glass = bob?.querySelector("img");
  if (!bob || !glass || !bob.animate || reduceMotion.matches) return;
  let running = null;
  function shake() {
    if (running) return;
    running = bob.animate([0, 3.5, -2.8, 1.8, -1, .4, 0].map(d => ({ rotate: `${d}deg` })), { duration: 2600, easing: "ease-in-out", composite: "add" })
      .finished.catch(() => {}).finally(() => { running = null; });
  }
  // Пада на място с леко сплескване и отскок (обвивката .glass-bob, за да не пречи на полета)
  bob.animate([
    { translate: "0 -70px", scale: "1 1", opacity: 0, easing: "cubic-bezier(.55,0,.9,.45)" },
    { translate: "0 0", scale: "1.03 .96", opacity: 1, offset: .45, easing: "cubic-bezier(.2,.7,.4,1)" },
    { translate: "0 -10px", scale: ".99 1.015", offset: .7, easing: "cubic-bezier(.6,0,.8,.4)" },
    { translate: "0 0", scale: "1.01 .985", offset: .88, easing: "ease-out" },
    { translate: "0 0", scale: "1 1" }
  ], { duration: 1100, fill: "backwards" }).finished.then(shake, () => {});
  glass.addEventListener("pointerdown", shake);
  glass.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") shake(); });

  // Кацане: щом началото излезе нагоре, малката чаша в лентата се люшва (2 затихващи махания)
  const hero = document.querySelector(".hero"), small = document.querySelector(".wine-glass svg");
  if (hero && small && "IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting || e.boundingClientRect.bottom > 0) return;
      small.animate([0, 11, -8, 5, -2, 0].map(d => ({ rotate: `${d}deg` })), { duration: 1100, easing: "ease-in-out" });
    }).observe(hero);
  }
}

// Четките до „Услуги за грим“: долитат веднъж, а после от всяка излита блясък (canvas, ~1.5 s, после спира).
// Първото превъртане: виното в долния край на началото се разлива и капе (веднъж)
function initSpill() {
  const hero = document.querySelector(".hero");
  if (!hero || reduceMotion.matches) return;
  const go = () => { if (scrollY < 30) return; removeEventListener("scroll", go); hero.classList.add("is-spilling"); };
  addEventListener("scroll", go, { passive: true });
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
  initGroupForm();
  initFlipCards();
  initGifts();
  initCurtain();
  initTilt();
  initCounters();
  initTrail();
  initHeroGlass();
  initGlassSpin();
  initServiceTilt();
  initRecedeFallback();
  initWineSway();
  initBrushes();
  initSignature();
  initSpill();
} else {
  console.error("Липсва window.ANRI — data.js не е зареден.");
}
