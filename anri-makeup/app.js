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
      <a class="button secondary" href="tel:+359${esc(ANRI.phone.slice(1))}">Попитай за курса</a>
    </li>`).join("");
}

const KIND = { "makeup-wine": "Грим & вино", "paint-wine": "Рисуване & вино" };

function renderEvents(list) {
  return list.map(e => `
    <li class="card event" data-kind="${esc(e.kind)}">
      <p class="kind">${esc(KIND[e.kind] || e.kind)}</p>
      <h3>${esc(e.title)}</h3>
      <dl class="facts">
        <div><dt>Кога</dt><dd>${val(formatDate(e.date))}, ${val(e.time)}</dd></div>
        <div><dt>Къде</dt><dd>${val(e.place)}</dd></div>
        <div><dt>Цена</dt><dd class="price">${val(formatPrice(e.price))}</dd></div>
      </dl>
      <p class="spots">${val(spotsText(e.spotsLeft, e.capacity))}</p>
      <a class="button primary" href="tel:+359${esc(ANRI.phone.slice(1))}">Запиши се</a>
    </li>`).join("");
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

if (window.ANRI) {
  render(window.ANRI);
} else {
  console.error("Липсва window.ANRI — data.js не е зареден.");
}
