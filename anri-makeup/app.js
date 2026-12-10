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

function renderServices(list) {
  return list.map(s => `
    <li class="card service" id="usluga-${esc(s.id)}">
      <h3>${esc(s.name)}</h3>
      <dl class="facts">
        <div><dt>Цена</dt><dd class="price">${val(formatPrice(s.price))}</dd></div>
        <div><dt>Продължителност</dt><dd>${val(s.duration)}</dd></div>
        <div><dt>Включва</dt><dd>${val(s.includes)}</dd></div>
      </dl>
      <a class="button primary book" href="tel:+359${esc(ANRI.phone.slice(1))}" data-service="${esc(s.id)}">Запиши час</a>
    </li>`).join("");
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
      <p class="kind">${i === 0 ? "Следващо събитие · " : ""}${esc(KIND[e.kind] || e.kind)}</p>
      <h3>${esc(e.title)}</h3>
      <dl class="facts">
        <div><dt>Кога</dt><dd>${val(formatDate(e.date))}, ${val(e.time)}</dd></div>
        <div><dt>Къде</dt><dd>${val(e.place)}</dd></div>
        <div><dt>Цена</dt><dd class="price">${val(formatPrice(e.price))}</dd></div>
      </dl>
      <p class="spots">${val(spotsText(e.spotsLeft, e.capacity))}</p>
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
  // Резервен вариант за браузъри без command/commandfor.
  if (!("commandForElement" in HTMLButtonElement.prototype)) {
    document.querySelector("#booking .close")?.addEventListener("click", () => document.getElementById("booking").close());
  }
}

if (window.ANRI) {
  render(window.ANRI);
  initBooking();
  initGroupForm();
} else {
  console.error("Липсва window.ANRI — data.js не е зареден.");
}
