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
    ? `<p class="tl-title">Как протича</p><ol class="timeline compact">${items}</ol>`
    : items;
}

// Снимка от images/media/ (пътят е в data.js): WebP в два размера.
// o: cls — клас на <img>, sizes — подсказка за ширината, eager — без мързеливо зареждане.
function photo(p, w = 400, h = 300, o = {}) {
  if (!p) return "";
  const b = esc(p.src), v = p.v || "", sizes = o.sizes || "(min-width: 1024px) 25vw, 100vw";
  // WebP е навсякъде поддържан — няма нужда от JPG резерва.
  return `<img${o.cls ? ` class="${o.cls}"` : ""} src="${b}.webp${v}" srcset="${b}-800.webp${v} 800w, ${b}.webp${v} 1600w" sizes="${sizes}" alt="${esc(p.alt || "")}" width="${w}" height="${h}"${o.eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"${p.focus ? ` style="object-position: ${esc(p.focus)}"` : ""}>`;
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

// Услуга: голяма снимка с име, като страница от списание. Натискането отваря лист с подробности.
function renderServices(list) {
  return list.map(s => `
    <li class="service" id="usluga-${esc(s.id)}">
      <button type="button" class="svc-card" data-service="${esc(s.id)}" aria-haspopup="dialog">
        ${pic(s.photo, 600, 750)}
        <span class="svc-name"><span>${title(s.name)}</span><span class="svc-more">${esc(formatPrice(s.price))} · Подробности <span aria-hidden="true">↑</span></span></span>
      </button>
      ${s.promo ? `<p class="svc-promo">${esc(s.promo)}</p>` : ""}
    </li>`).join("");
}

// Видео в лист: без звук, не тръгва само; пуска се с бутона на плейъра. preload="none" — нищо не се тегли преди пускане.
function videoHtml(v, label) {
  if (!v?.video) return "";
  const pst = esc(v.poster.src);
  return `<figure class="sheet-video"><video src="${esc(v.video)}" poster="${pst}.webp" controls muted playsinline loop preload="none" aria-label="${esc(label)}"></video></figure>`;
}

// Лента със снимки в лист (за прегледа на снимки всяка лента е отделна група).
const strip = (list, label) => list?.length
  ? `<ul class="results" tabindex="0" aria-label="${esc(label)} — плъзни настрани">${list.map(p => `<li>${pic(p, 240, 320, { sizes: "9rem" })}</li>`).join("")}</ul>` : "";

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
  const row = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;
  return `
    <h3 id="sheet-title">${title(s.name)}</h3>
    ${s.about ? `<p class="svc-about">${esc(s.about)}</p>` : ""}
    <dl class="facts">
      ${row("Цена", val(formatPrice(s.price)))}
      ${s.includes && s.includes !== TBD ? row("Включва", esc(s.includes)) : ""}
      ${s.duration ? row("Продължителност", esc(s.duration)) : ""}
      ${s.lasts ? row("Колко издържа?", esc(s.lasts)) : ""}
    </dl>
    ${s.results?.length ? `<h4 class="results-title">Резултати</h4>${strip(s.results, "Резултати")}` : ""}
    ${s.video ? `<h4 class="results-title">На живо</h4>${videoHtml(s.video, `${s.name} — видео`)}` : ""}
    ${anglesHtml(s)}
    ${timelineHtml(s.timeline)}
    <p class="pay-note">${esc(ANRI.payment)}</p>
    <div class="sheet-actions">
      <a class="button primary book" href="tel:+359${esc(ANRI.phone.slice(1))}" data-service="${esc(s.id)}">Запиши час</a>
      <button type="button" class="button secondary" data-close-sheet>Затвори</button>
    </div>`;
}

// Лист с подробности за курс: само редовете, за които има данни.
function courseSheetHtml(c) {
  const list = (t, a) => a?.length ? `<h4 class="results-title">${esc(t)}</h4><ul class="sheet-list">${a.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : "";
  const p = (t, cls = "") => t ? `<p${cls ? ` class="${cls}"` : ""}>${esc(t)}</p>` : "";
  return `
    <h3 id="sheet-title">${title(c.name)}</h3>
    <dl class="facts">
      <div><dt>Цена</dt><dd class="price">${esc(formatPrice(c.price))}</dd></div>
      ${c.duration ? `<div><dt>Формат</dt><dd>${esc(c.duration)}</dd></div>` : ""}
    </dl>
    ${p(c.lead, "svc-about")}
    ${c.modules?.length ? `<h4 class="results-title">Модули</h4><ol class="modules">${c.modules.map((x, i) => `<li><span class="mod-no" aria-hidden="true">${i + 1}</span><h5>${esc(x.title)}</h5><p>${esc(x.text)}</p></li>`).join("")}</ol>` : ""}
    ${c.benefits?.length ? `<h4 class="results-title">Какво ще получиш</h4><ol class="benefits">${c.benefits.map((x, i) => `<li><span class="ben-no" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span><div><h5>${esc(x.title)}</h5><p>${esc(x.text)}</p></div></li>`).join("")}</ol>` : ""}
    ${list(c.includesTitle || "", c.includes)}
    ${strip(c.gallery, `${c.name} — снимки`)}
    ${p(c.bring)}
    ${list(c.stepsTitle || "", c.steps)}
    ${p(c.exam)}
    ${c.info?.length ? `<h4 class="results-title">Важна информация</h4><ul class="sheet-list">${c.info.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
    ${strip(c.certPhotos, "Курсистки със сертификати")}
    ${c.fitFor?.length ? `<h4 class="results-title">Подходящ е за теб, ако…</h4><ul class="fit-for">${c.fitFor.map(x => `<li><h5>${esc(x.title)}</h5><p>${esc(x.text)}</p></li>`).join("")}</ul>` : ""}
    ${p(c.goal)}
    ${c.highlight ? `<p class="highlight">${esc(c.highlight)}</p>` : ""}
    ${c.freedom ? `<aside class="freedom"><h4>${esc(c.freedom.title)}</h4><p>${esc(c.freedom.text)}</p></aside>` : ""}
    ${(() => { const r = ANRI.reviews.filter(x => x.course === c.id); return r.length ? `<h4 class="results-title">Отзив</h4><ul class="reviews in-sheet">${renderReviews(r)}</ul>` : ""; })()}
    <p class="pay-note">${esc(ANRI.payment)}</p>
    ${bankHtml(`Курс + твоето име`)}
    <div class="sheet-actions">
      ${askCourse(c)}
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

// Отзиви (одобрени от Франческа): до 5; етикет „Грим“/„Art & Wine“ отгоре, източникът под името.
// Етикетът data-kind на списъка (напр. страницата Art & Wine) оставя само отзивите от този вид.
function renderReviews(list = [], kind = "") {
  return list.filter(r => !kind || r.kind === kind).slice(0, 5).map(r => {
    const n = Math.max(1, Math.min(5, Math.round(r.stars ?? 5)));
    const stars = "★".repeat(n) + "☆".repeat(5 - n);
    return `<li class="review">
      <span class="q-mark" aria-hidden="true">“</span>
      <p class="r-kind">${esc(r.kind)}</p>
      <p class="r-text">${esc(r.text)}</p>
      <button type="button" class="r-more" aria-expanded="false" hidden>Още</button>
      <p class="r-by"><span class="stars" role="img" aria-label="${n} от 5 звезди">${stars}</span>
        <span class="r-name">${esc(r.name)}</span> <span class="r-src">${esc(r.source)}</span></p>
    </li>`;
  }).join("");
}

// „Още“: на телефон дългите отзиви са скъсени до 3 реда; бутонът се показва само ако текстът наистина е скъсен.
function initReviewMore() {
  const items = [...document.querySelectorAll(".review")]; if (!items.length) return;
  const mq = matchMedia("(max-width: 767.98px)");
  const check = () => items.forEach(li => {
    const t = li.querySelector(".r-text"), b = li.querySelector(".r-more");
    if (!mq.matches) { b.hidden = true; t.classList.remove("is-open"); return; }
    const open = t.classList.contains("is-open");
    b.hidden = !open && t.scrollHeight <= t.clientHeight + 1 ? true : false;
  });
  document.addEventListener("click", e => {
    const b = e.target.closest(".r-more"); if (!b) return;
    const t = b.closest(".review").querySelector(".r-text"), open = t.classList.toggle("is-open");
    b.setAttribute("aria-expanded", String(open)); b.textContent = open ? "Скрий" : "Още";
  });
  mq.addEventListener("change", check); addEventListener("resize", check, { passive: true });
  check(); document.fonts?.ready.then(check);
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
        ${v.includes ? `<p>${esc(v.includes)}</p>` : ""}
        <p class="gift-value">${val(v.value)}</p>
        <button type="button" class="button primary" data-order-voucher="${i}" aria-haspopup="dialog">Поръчай</button>
        <button type="button" class="gift-close">Затвори</button>
      </div>
    </li>`).join("");
}

// Банков превод: показва се само когато всички данни в data.js (bank) са попълнени.
const bankReady = () => ["name", "recipient", "iban", "bic"].every(k => String(ANRI.bank?.[k] || "").trim());
function bankHtml(reason) {
  if (!bankReady()) return "";
  const b = ANRI.bank;
  return `<dl class="facts bank">
      <div><dt>Банка</dt><dd>${esc(b.name)}</dd></div>
      <div><dt>Получател</dt><dd>${esc(b.recipient)}</dd></div>
      <div><dt>IBAN</dt><dd><code>${esc(b.iban)}</code></dd></div>
      <div><dt>BIC</dt><dd><code>${esc(b.bic)}</code></dd></div>
      <div><dt>Основание</dt><dd>${esc(reason)}</dd></div>
    </dl>
    <button type="button" class="button secondary copy-code" data-code="${esc(b.iban.replace(/\s+/g, ""))}" aria-label="Копирай IBAN">Копирай IBAN</button>`;
}

// Лист „Поръчай ваучер“: стъпки; без банкови данни — само стъпка 1 (Instagram).
function voucherOrderHtml(v) {
  const ig = `<a href="${esc(ANRI.instagram)}">Instagram</a>`;
  const steps = bankReady()
    ? [`Пиши ни в ${ig} кой ваучер искаш.`, "Преведи сумата по сметката отдолу.", "Основание: „Ваучер + твоето име“.", `Изпрати снимка на превода в ${ig}.`]
    : [`Пиши ни в ${ig} кой ваучер искаш.`];
  return `
    <h3 id="sheet-title">${title(v.title)}</h3>
    <p class="svc-about">${esc(v.text)}</p>
    <h4 class="results-title">Как да поръчаш</h4>
    <ol class="order-steps">${steps.map(t => `<li>${t}</li>`).join("")}</ol>
    ${bankHtml("Ваучер + твоето име")}
    <p class="pay-note">${esc(ANRI.giftNote)}</p>
    <p class="pay-note">${esc(ANRI.payment)}</p>
    <div class="sheet-actions">
      <a class="button primary" href="${esc(ANRI.instagram)}">Пиши ни в Instagram</a>
      <button type="button" class="button secondary" data-close-sheet>Затвори</button>
    </div>`;
}

// „Попитай за курса/урока“: имейл с готов текст (а до него — телефон), за да не е мъртъв бутон на компютър.
function askCourse(c) {
  const name = c.name.replace(/[„“]/g, "");
  const what = /^Урок/.test(c.name) ? "урока" : "курса";
  const text = `Здравей, интересувам се от ${what} „${name}“.`;
  const mail = `mailto:${esc(ANRI.email)}?subject=${encodeURIComponent(`Въпрос за ${what}`)}&body=${encodeURIComponent(text)}`;
  return `<a class="button secondary" href="${mail}">Попитай за ${what}</a>
    <p class="or-call">или се обади: <a href="tel:+359${esc(ANRI.phone.slice(1))}">${esc(ANRI.phone)}</a></p>`;
}

function renderCourses(list) {
  return list.map(c => {
    const more = c.lead || c.includes || c.steps || c.modules;
    return `
    <li class="card course">
      ${c.photo ? pic(c.photo, 600, 450, { cls: "course-photo", sizes: "(min-width: 1024px) 30rem, 100vw" }) : ""}
      <h3>${title(c.name)}</h3>
      <p class="soon">${esc(formatPrice(c.price))}${c.duration ? ` · ${esc(c.duration)}` : ""}</p>
      ${c.lead ? `<p class="course-lead">${esc(c.lead)}</p>` : ""}
      ${c.highlight ? `<p class="highlight">${esc(c.highlight)}</p>` : ""}
      <div class="course-actions">
        ${more ? `<button type="button" class="button primary" data-course="${esc(c.id)}" aria-haspopup="dialog">Подробности</button>` : ""}
        ${askCourse(c)}
      </div>
    </li>`;
  }).join("");
}

// Ценоразпис: текст, не картинка. Цената е най-накрая, свързана с името с водеща линия.
function renderPriceList(groups = []) {
  return groups.map(g => `
    <section class="pl-group" aria-label="${esc(g.title)}">
      <h3>${esc(g.title)}</h3>
      <dl>${g.items.map(([n, pr, note]) => `<div><dt>${esc(n)}${note ? ` <small class="pl-note">(${esc(note)})</small>` : ""}</dt><dd>${esc(formatPrice(pr))}</dd></div>`).join("")}</dl>
    </section>`).join("");
}

// Партньори: код с бутон „Копирай“.
function renderPartners(list = []) {
  return list.map(x => `
    <li class="partner${x.photo ? " has-photo" : ""}">
      ${x.photo ? pic(x.photo, 240, 320, { cls: "partner-photo", sizes: "6rem" }) : ""}
      <h3>${esc(x.name)}</h3>
      <p class="p-discount">${esc(x.discount)} отстъпка</p>
      <p class="p-code">Код: <code>${esc(x.code)}</code>
        <button type="button" class="button secondary copy-code" data-code="${esc(x.code)}" aria-label="Копирай кода ${esc(x.code)} за ${esc(x.name)}">Копирай</button></p>
    </li>`).join("");
}

function initCopy() {
  document.addEventListener("click", async e => {
    const b = e.target.closest(".copy-code"); if (!b) return;
    const code = b.dataset.code;
    try { await navigator.clipboard.writeText(code); }
    catch {
      const t = Object.assign(document.createElement("textarea"), { value: code });
      t.style.cssText = "position:fixed;opacity:0"; document.body.append(t); t.select();
      try { document.execCommand("copy"); } catch {} t.remove();
    }
    const old = b.dataset.label ||= b.textContent;
    b.textContent = "Копирано ✓";
    document.getElementById("copy-status").textContent = `Кодът ${code} е копиран.`;
    clearTimeout(b._t);
    b._t = setTimeout(() => { b.textContent = old; document.getElementById("copy-status").textContent = ""; }, 2000);
  });
}

const KIND = { "makeup-wine": "Грим & вино", "paint-wine": "Рисуване & вино" };

function renderEvents(list) {
  const place = `ул. „Стефан Стамболов“ 4, ${esc(ANRI.city)}`;
  return list.map(e => `
    <li class="card event" data-kind="${esc(e.kind)}">
      ${pic(e.photo, 400, 300)}
      <p class="kind">${esc(KIND[e.kind] || e.kind)}</p>
      <h3>${title(e.title)}</h3>
      <dl class="facts">
        <div><dt>Цена</dt><dd class="price">${val(formatPrice(e.price))}</dd></div>
        <div><dt>Къде</dt><dd>${place}</dd></div>
      </dl>
      ${timelineHtml(e.timeline)}
      <a class="button primary" href="${esc(ANRI.instagram)}">Следващата дата – в Instagram</a>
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
  const setText = (id, v) => { const el = document.getElementById(id); if (!el) return; el.textContent = v; el.classList.toggle("tbd", String(v).includes(TBD)); };
  const aboutEl = document.getElementById("about-text");
  if (aboutEl) aboutEl.innerHTML = String(data.about).split(/\n\n/).map((t, i) => `<p${i ? "" : ' class="lead"'}>${esc(t)}</p>`).join("");
  setText("address", data.address); setText("hours", data.hours); setText("brands-text", data.brands);
  const fill = (sel, html) => { const el = document.querySelector(sel); if (el) el.innerHTML = html; };
  fill("#services-list", renderServices(data.services));
  fill("#courses-list", renderCourses(data.courses));
  fill("#price-list", renderPriceList(data.priceList));
  fill("#partners-list", renderPartners(data.partners));
  setText("gift-note", data.giftNote); setText("pay-vouchers", data.payment);
  fill("#events-list", renderEvents(data.events));
  fill("#faq-list", renderFaq(data.faq));
  fill("#portfolio-list", renderPortfolio(data.portfolio));
  fill("#gifts-list", renderVouchers(data.vouchers));
  fill(".course-collage", (data.collage || []).map(p => pic(p, 320, 400, { sizes: "20rem" })).join(""));
  fill("#steps-list", renderSteps(data.steps));
  fill("#reviews-list", renderReviews(data.reviews, document.getElementById("reviews-list")?.dataset.kind));
  fill("#ig-grid", (data.igPhotos || []).slice(0, 6).map(p => pic(p, 300, 300, { sizes: "(min-width: 1024px) 13rem, 33vw" })).join(""));
  document.querySelectorAll("#reviews-link, #ig-grid, .ig-handle a").forEach(a => { a.href = data.instagram; });
  fillPhotos(data);
  const glass = document.querySelector("[data-glass]"); if (glass) glass.src = data.media.glass;

  // Секции, които Франческа може да изключи.
  if (!data.showVouchers) document.getElementById("vaucheri")?.remove();
  if (!data.showBrands) document.getElementById("za-brandove")?.remove();
  // Без истински отзиви и без отговори на въпроси секциите са скрити (и връзките към тях).
  if (!document.querySelector("#reviews-list .review")) document.getElementById("otzivi")?.remove();
  document.querySelectorAll("#google-link").forEach(a => { a.href = data.googleReviews; });
  if (!data.faq?.length) {
    document.getElementById("chzv")?.remove();
    document.querySelectorAll('a[href$="#chzv"]').forEach(a => a.closest("li")?.remove());
  }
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
        <p class="hint">${esc(ANRI.payment)}</p>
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
  dialog.showModal(); backClosable(dialog);
  // Фокус: избраната услуга или първото поле.
  (form.querySelector("input:checked") || form.querySelector("input"))?.focus();
}

// Затваряне на диалозите без command/closedby (те не работят навсякъде, напр. Safari на iPhone):
// бутон „×“ / „Затвори“, Esc и натискане върху фона. Натискането и пускането трябва да са извън прозореца, за да не се затваря при влачене.
// Бутонът „Назад“ на телефона затваря най-горния отворен прозорец, вместо да излиза от сайта.
// При отваряне се добавя запис в историята; „Назад“ (popstate) затваря прозореца; затваряне по друг начин маха записа (history.back).
const backStack = [];
let backSkip = 0, backPending = 0;
function backClosable(d) {
  backStack.push(d);
  d.addEventListener("close", () => {
    const i = backStack.lastIndexOf(d); if (i < 0) return; // вече е затворен от „Назад“
    backStack.splice(i, 1); backSkip++; history.back();
  }, { once: true });
  if (backSkip) backPending++; else history.pushState({ dialog: true }, "");
}
addEventListener("popstate", () => {
  if (backSkip) { // това е нашето history.back() след затваряне с ✕/Esc/отвън
    if (--backSkip === 0) for (; backPending; backPending--) history.pushState({ dialog: true }, "");
    return;
  }
  const d = backStack.pop(); if (d?.open) d.close();
});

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
  v.controls = false; // preload="none" остава: видеото се тегли чак при пускане, когато е на екрана
  new IntersectionObserver(([e]) => { e.isIntersecting ? v.play().catch(() => { v.controls = true; }) : v.pause(); }, { threshold: .4 }).observe(v);
}

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

// Видео над ваучерите: без звук, в цикъл, само докато се вижда. При намалено движение или Save-Data — само плакатът (видеото не се тегли).
function initVoucherVideo() {
  const v = document.querySelector(".voucher-stage video"); if (!v) return;
  if (reduceMotion.matches || navigator.connection?.saveData || !("IntersectionObserver" in window)) return;
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause();
  }, { threshold: .25 }).observe(v);
}

// Лист с подробности за услуга.
function initSheet() {
  const sheet = document.getElementById("sheet"), body = document.getElementById("sheet-body");
  if (!sheet) return; // страницата „Вечери“ няма лист с подробности
  const open = html => { body.innerHTML = html; sheet.style.translate = ""; if (!sheet.open) { sheet.showModal(); backClosable(sheet); } const t = document.getElementById("sheet-title"); t.tabIndex = -1; t.focus({ preventScroll: true }); sheet.scrollTop = 0; };
  document.getElementById("services-list")?.addEventListener("click", e => {
    const s = ANRI.services.find(x => x.id === e.target.closest(".svc-card")?.dataset.service);
    if (s) open(sheetHtml(s));
  });
  document.getElementById("gifts-list")?.addEventListener("click", e => {
    const b = e.target.closest("[data-order-voucher]"); if (!b) return;
    open(voucherOrderHtml(ANRI.vouchers[+b.dataset.orderVoucher]));
  });
  sheet.addEventListener("close", () => sheet.querySelectorAll("video").forEach(v => v.pause()));
  document.getElementById("courses-list")?.addEventListener("click", e => {
    const c = ANRI.courses.find(x => x.id === e.target.closest("[data-course]")?.dataset.course);
    if (c) open(courseSheetHtml(c));
  });
  // Затваряне с бутона; „Запиши час“ затваря листа, а записването се отваря от initBooking.
  sheet.addEventListener("click", e => { if (e.target.closest("[data-close-sheet], .sheet-x, a.book")) sheet.close(); });
  // Плъзгане надолу по горната част затваря листа.
  // Натискане (без плъзгане) върху чертичката горе също затваря.
  let y0 = null, onGrip = false;
  const head = e => e.target.closest(".sheet-top, #sheet-title");
  sheet.addEventListener("pointerdown", e => {
    if (e.target.closest(".sheet-x") || !head(e)) return;
    y0 = e.clientY; onGrip = !!e.target.closest(".sheet-top"); try { sheet.setPointerCapture(e.pointerId); } catch {}
  });
  sheet.addEventListener("pointermove", e => { if (y0 !== null) sheet.style.translate = `0 ${Math.max(0, e.clientY - y0)}px`; });
  const end = e => {
    if (y0 === null) return;
    const dy = e.clientY - y0; y0 = null;
    if (dy > 90 || (e.type === "pointerup" && onGrip && Math.abs(dy) < 8)) sheet.close(); else sheet.style.translate = "";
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


/* ---------- Преглед на снимки (lightbox): без библиотеки, върху <dialog> ---------- */
// Групи: снимките в един контейнер се разглеждат заедно. Снимките в листа се създават наново, затова всичко е чрез делегиране.
const LB_GROUPS = ".results, .angles-track, .gallery, .course-collage";
function initLightbox() {
  const dlg = document.getElementById("lightbox"); if (!dlg) return;
  const img = dlg.querySelector("img"), cap = dlg.querySelector("figcaption"), count = dlg.querySelector(".lb-count");
  let imgs = [], i = 0, opener = null;
  const show = n => {
    i = (n + imgs.length) % imgs.length;
    img.src = imgs[i].currentSrc || imgs[i].src; img.alt = imgs[i].alt;
    cap.textContent = imgs[i].alt; count.textContent = imgs.length > 1 ? `${i + 1} / ${imgs.length}` : "";
  };
  const open = t => {
    const g = t.closest(LB_GROUPS); if (!g) return;
    imgs = [...g.querySelectorAll("img")]; opener = t; show(imgs.indexOf(t));
    dlg.classList.toggle("single", imgs.length < 2);
    if (!dlg.open) { dlg.showModal(); backClosable(dlg); }
  };
  // Снимките в групите се правят достъпни с клавиатура
  const arm = root => root.querySelectorAll(LB_GROUPS).forEach(g => g.querySelectorAll("img").forEach(im => {
    im.tabIndex = 0; im.setAttribute("role", "button"); im.setAttribute("aria-haspopup", "dialog"); im.classList.add("zoomable");
  }));
  arm(document);
  new MutationObserver(m => m.forEach(r => r.addedNodes.forEach(n => n.nodeType === 1 && arm(n.parentNode || n)))).observe(document.body, { childList: true, subtree: true });
  document.addEventListener("click", e => { const t = e.target.closest("img.zoomable"); if (t) open(t); });
  document.addEventListener("keydown", e => {
    const t = e.target.closest?.("img.zoomable");
    if (t && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); open(t); }
  });
  dlg.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft") show(i - 1); else if (e.key === "ArrowRight") show(i + 1);
  });
  dlg.querySelector(".lb-prev").addEventListener("click", () => show(i - 1));
  dlg.querySelector(".lb-next").addEventListener("click", () => show(i + 1));
  // Затваряне: ✕, Esc (родно), клик извън снимката, плъзгане надолу; плъзгане настрани сменя снимката
  dlg.addEventListener("click", e => { if (moved) { moved = false; return; } if (e.target === dlg || e.target.closest(".lb-close") || e.target.matches("figure, .lb-stage")) dlg.close(); });
  let x0 = null, y0 = null, moved = false;
  const stage = dlg.querySelector(".lb-stage");
  stage.addEventListener("pointerdown", e => { x0 = e.clientX; y0 = e.clientY; moved = false; });
  stage.addEventListener("pointerup", e => {
    if (x0 === null) return;
    const dx = e.clientX - x0, dy = e.clientY - y0; x0 = y0 = null;
    moved = Math.abs(dx) > 10 || Math.abs(dy) > 10;
    if (dy > 80 && dy > Math.abs(dx)) dlg.close();
    else if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(i + (dx < 0 ? 1 : -1));
  });
  stage.addEventListener("pointercancel", () => { x0 = y0 = null; });
  dlg.addEventListener("close", () => { img.removeAttribute("src"); const o = opener; setTimeout(() => o?.focus({ preventScroll: true }), 0); }); // след родното връщане на фокуса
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
  initCopy();
  initReviewMore();
  initLightbox();
  initAngles();
  initArtVideo();
  initVoucherVideo();
  initSignature();
} else {
  console.error("Липсва window.ANRI — data.js не е зареден.");
}
