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
    alt="${esc(p.alt)}" width="${w}" height="${h}" loading="lazy" decoding="async">`;
}

// Обръщаща се карта: отпред снимка и име, отзад цена, продължителност и „Запиши час“.
function renderServices(list) {
  return list.map(s => `
    <li class="flip service" id="usluga-${esc(s.id)}">
      <div class="flip-inner">
        <div class="face flip-front">
          ${photo(s.photo)}
          <h3>${esc(s.name)}</h3>
          <p class="price price-front">${val(formatPrice(s.price))}</p>
          <button type="button" class="flip-btn" aria-expanded="false" aria-controls="back-${esc(s.id)}">Детайли <span aria-hidden="true">↻</span></button>
        </div>
        <div class="face flip-back" id="back-${esc(s.id)}" inert>
          <h3>${esc(s.name)}</h3>
          <dl class="facts">
            <div><dt>Продължителност</dt><dd>${val(s.duration)}</dd></div>
            <div><dt>Включва</dt><dd>${val(s.includes)}</dd></div>
          </dl>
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
      <h3>${esc(c.name)}</h3>
      <dl class="facts">
        <div><dt>Цена</dt><dd class="price">${val(formatPrice(c.price))}</dd></div>
        <div><dt>Продължителност</dt><dd>${val(c.duration)}</dd></div>
        <div><dt>Следваща дата</dt><dd>${val(formatDate(c.nextDate))}</dd></div>
        <div><dt>Места</dt><dd>${val(spotsText(c.spotsLeft, c.capacity))}</dd></div>
      </dl>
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
      <h3>${esc(e.title)}</h3>
      <dl class="facts">
        <div><dt>Кога</dt><dd>${val(formatDate(e.date))}, ${val(e.time)}</dd></div>
        <div><dt>Къде</dt><dd>${val(e.place)}</dd></div>
        <div><dt>Цена</dt><dd class="price">${val(formatPrice(e.price))}</dd></div>
      </dl>
      <p class="spots">${spotsHtml(e.spotsLeft, e.capacity)}</p>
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
    gift.querySelector(".gift-cover").addEventListener("click", () => setOpen(gift, true));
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

if (window.ANRI) {
  render(window.ANRI);
  initBooking();
  initGroupForm();
  initFlipCards();
  initGifts();
  initCurtain();
  initTilt();
  initCounters();
  initTrail();
} else {
  console.error("Липсва window.ANRI — data.js не е зареден.");
}
