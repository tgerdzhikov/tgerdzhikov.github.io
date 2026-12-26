"use strict";

const copy = SITE.copy;
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const locale = new URLSearchParams(location.search);
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const narrow = matchMedia("(max-width: 760px)");
let language = locale.get("lang") === "en" ? 1 : 0;
let storeIndex = 0;
let artworkIndex = 0;
let userPaused = false;
let scrollFrame = 0;
const t = (key) => copy[key][language];
const localized = (pair) => pair[language];

function element(tag, attributes = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  node.append(...children);
  return node;
}

function external(label, href, className = "text-link") {
  return element("a", { href, class: className }, label);
}

function button(label, className, action, attrs = {}) {
  const control = element("button", { type: "button", class: className, ...attrs }, label);
  control.addEventListener("click", action);
  return control;
}

function translation() {
  document.documentElement.lang = language ? "en" : "bg";
  $$("[data-copy]").forEach((el) => { el.textContent = t(el.dataset.copy); });
  $$("[data-aria]").forEach((el) => { el.setAttribute("aria-label", t(el.dataset.aria)); });
  $$("[data-link]").forEach((el) => { el.href = SITE.links[el.dataset.link]; });
  const switcher = $("#language");
  switcher.textContent = language ? "BG" : "EN";
  switcher.setAttribute("aria-label", t("langName"));
  switcher.setAttribute("lang", language ? "bg" : "en");
  document.title = language ? "Ink Atelier — example tattoo site by Studio TG" : "Ink Atelier — примерен сайт от Studio TG";
  document.querySelector('meta[name="description"]').content = t("demo");
}

const menuToggle = $(".menu-button");
const nav = $("#primary-nav");
function collapseMenu() {
  menuToggle.setAttribute("aria-expanded", "false");
}
menuToggle.addEventListener("click", () => {
  menuToggle.setAttribute("aria-expanded", String(menuToggle.getAttribute("aria-expanded") !== "true"));
});
nav.addEventListener("click", (event) => {
  if (event.target.closest("a")) collapseMenu();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
    collapseMenu();
    menuToggle.focus();
  }
});

const motionButton = $(".motion-button");
const heroVideo = $(".hero-video");
let heroNearViewport = true;
function applyMotion() {
  const paused = userPaused || reduced.matches;
  document.documentElement.classList.toggle("motion-paused", paused);
  motionButton.hidden = reduced.matches;
  motionButton.setAttribute("aria-pressed", String(paused));
  motionButton.setAttribute("aria-label", t(paused ? "playMotion" : "pauseMotion"));
  motionButton.firstElementChild.textContent = paused ? "▶" : "Ⅱ";

  if (!SITE.heroVideo) return;
  const source = narrow.matches ? SITE.heroVideo.mobile : SITE.heroVideo.desktop;
  if (paused || !source) {
    heroVideo.pause();
    heroVideo.hidden = true;
    return;
  }
  if (!heroNearViewport) {
    heroVideo.pause();
    return;
  }
  if (heroVideo.getAttribute("src") !== source) {
    heroVideo.hidden = true;
    heroVideo.src = source;
  }
  heroVideo.play().then(() => {
    heroVideo.hidden = userPaused || reduced.matches;
  }).catch(() => {
    if (heroVideo.getAttribute("src") === source) heroVideo.hidden = true;
  });
}
heroVideo.addEventListener("error", () => { heroVideo.hidden = true; });
if ("IntersectionObserver" in window) {
  const openingObserver = new IntersectionObserver(([entry]) => {
    if (heroNearViewport !== entry.isIntersecting) {
      heroNearViewport = entry.isIntersecting;
      applyMotion();
    }
  }, { rootMargin: "140px 0px" });
  openingObserver.observe($(".hero"));
}
motionButton.addEventListener("click", () => {
  userPaused = !userPaused;
  applyMotion();
  requestScroll();
});
reduced.addEventListener("change", () => { applyMotion(); requestScroll(); });
narrow.addEventListener("change", () => { collapseMenu(); applyMotion(); requestScroll(); });

const observer = "IntersectionObserver" in window
  ? new IntersectionObserver((entries, instance) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          instance.unobserve(entry.target);
        }
      });
    }, { threshold: .12 })
  : null;
if (observer) document.documentElement.classList.add("reveal-ready");
function watchReveals() {
  $$(".reveal:not(.is-visible)").forEach((item) => observer?.observe(item));
}

const readLine = () => innerHeight * (narrow.matches ? .63 : .48);
const stepPosition = (node) => {
  const { top, height } = node.getBoundingClientRect();
  return top + height * .43;
};

function goToStep(step) {
  scrollTo({ top: scrollY + stepPosition(step) - readLine(), behavior: reduced.matches || userPaused ? "instant" : "smooth" });
}

const studyFrame = $("#dragon-frame");
const stageControls = $("#stage-controls");
let stageSteps = [];
let activeStage = -1;
function renderStages() {
  stageSteps = SITE.stages.map((stage, index) => element("article", {
    id: "stage-" + (index + 1), class: "stage-step"
  }, element("small", { "aria-hidden": "true" }, "0" + (index + 1) + " / 04"),
  element("h3", {}, localized(stage.title)), element("p", {}, localized(stage.text))));
  $("#stage-steps").replaceChildren(...stageSteps);
  stageControls.replaceChildren(...SITE.stages.map((stage, index) =>
    button(localized(stage.title), "stage-choice", () => goToStep(stageSteps[index]),
      { "aria-controls": stageSteps[index].id, "aria-pressed": "false" })
  ));
  activeStage = -1;
}

const clamp01 = (value) => Math.min(1, Math.max(0, value));

function stageProgress(progress) {
  const stage = Math.round(progress);
  const motion = !reduced.matches && !userPaused;
  const position = motion ? progress : stage;
  ["contour", "depth", "colour"].forEach((plate, index) => {
    const blend = clamp01((position - index - .08) / .84);
    studyFrame.style.setProperty("--" + plate, blend * blend * (3 - 2 * blend));
  });
  studyFrame.style.setProperty("--study-scale", motion ? 1 + .035 * progress / 3 : 1);
  $("#dragon-track").style.setProperty("--progress", position / 3);
  if (activeStage !== stage) {
    activeStage = stage;
    studyFrame.setAttribute("aria-label", localized(SITE.stages[stage].alt));
    [...stageControls.children].forEach((control, index) => {
      control.setAttribute("aria-pressed", String(index === stage));
    });
  }
}

function trackScroll() {
  scrollFrame = 0;
  const positions = stageSteps.map(stepPosition);
  const point = readLine();
  const switchIndex = positions.findIndex((position) => point < position);
  if (switchIndex <= 0) {
    stageProgress(switchIndex === 0 ? 0 : positions.length - 1);
    return;
  }
  const start = positions[switchIndex - 1];
  const end = positions[switchIndex];
  stageProgress(switchIndex - 1 + clamp01((point - start) / Math.max(1, end - start)));
}

function requestScroll() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(trackScroll);
}
window.addEventListener("scroll", requestScroll, { passive: true });
window.addEventListener("resize", requestScroll, { passive: true });

function renderArtists() {
  $("#artist-grid").replaceChildren(...SITE.artists.map((artist) => {
    const url = element("a", { href: artist.profile, "aria-label": localized(artist.name) + " — Instagram" }, "↗");
    return element("article", { class: "artist" },
      element("small", {}, localized(artist.role)),
      element("h3", {}, localized(artist.name)),
      element("p", {}, localized(artist.style)),
      url);
  }));
}

const dialog = $("#lightbox");
function showArtwork(index) {
  artworkIndex = (index + SITE.gallery.length) % SITE.gallery.length;
  const item = SITE.gallery[artworkIndex];
  const image = $("#lightbox-image");
  image.src = item.image;
  image.alt = localized(item.title);
  $("#lightbox-title").textContent = localized(item.title);
  $(".lightbox-footer p").textContent = localized(item.description);
  $(".lightbox-credit").textContent = t("externalReference") + " · " + item.credit;
}
function openArtwork(index) {
  showArtwork(index);
  dialog.showModal();
  $(".lightbox-close").focus();
}
$(".lightbox-close").addEventListener("click", () => dialog.close());
$(".lightbox-prev").addEventListener("click", () => showArtwork(artworkIndex - 1));
$(".lightbox-next").addEventListener("click", () => showArtwork(artworkIndex + 1));
dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
dialog.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") showArtwork(artworkIndex - 1);
  if (event.key === "ArrowRight") showArtwork(artworkIndex + 1);
});

function renderGallery() {
  $("#gallery-grid").replaceChildren(...SITE.gallery.map((item, index) => {
    const open = button("", "gallery-image", () => openArtwork(index), {
      "aria-label": t("enlarge") + " — " + localized(item.title)
    });
    open.append(element("img", { src: item.image, loading: "lazy", alt: "" }),
      element("span", { class: "gallery-expand", "aria-hidden": "true" }, "+"));
    const caption = element("figcaption", {},
      element("strong", {}, localized(item.title)),
      element("small", { class: "gallery-credit" }, t("externalReference") + " · " + item.credit));
    return element("figure", { class: "gallery-item reveal" }, open, caption);
  }));
}

function renderProcess() {
  $("#process-tools").replaceChildren(...SITE.process.map((item) => {
    const image = element("img", { src: item.image, loading: "lazy", decoding: "async", alt: localized(item.alt) });
    const frame = element("div", { class: "process-image" }, image);
    const caption = element("figcaption", {}, element("strong", {}, localized(item.title)),
      element("small", {}, t("externalReference") + " · " + item.credit));
    return element("figure", { class: "process-photo process-" + item.id + " reveal" }, frame, caption);
  }));
}

function updateStudio(index) {
  storeIndex = index;
  const store = SITE.stores[index];
  $$(".studio-choice").forEach((node, id) => node.setAttribute("aria-pressed", String(id === index)));
  const entries = [
    external(t("directions") + " ↗", store.maps, "button button-quiet"),
    external(t("call"), SITE.links.telephone, "button button-quiet")
  ];
  if (store.booking) entries.unshift(external(t("openBooking") + " ↗", SITE.links.booking, "button button-red"));
  $("#studio-details").replaceChildren(
    element("div", {}, element("h3", {}, localized(store.name)), element("address", {}, localized(store.address)),
      external(SITE.phone, SITE.links.telephone, "studio-telephone")),
    element("div", { class: "studio-actions" }, ...entries)
  );
}

function renderStudios() {
  $("#studio-options").replaceChildren(...SITE.stores.map((store, index) => {
    const control = button("", "studio-choice", () => updateStudio(index), {
      "aria-controls": "studio-details", "aria-pressed": "false"
    });
    control.append(element("strong", {}, localized(store.name)), element("small", {}, store.coordinates),
      element("span", { "aria-hidden": "true" }, "↓"));
    return control;
  }));
  updateStudio(storeIndex);
}

function render() {
  translation();
  renderStages();
  renderArtists();
  renderGallery();
  renderProcess();
  renderStudios();
  watchReveals();
  applyMotion();
  trackScroll();
}
$("#language").addEventListener("click", () => {
  language = 1 - language;
  const url = new URL(location.href);
  if (language) url.searchParams.set("lang", "en");
  else url.searchParams.delete("lang");
  if (location.protocol !== "file:") history.replaceState(null, "", url);
  render();
});
render();

// Известие за бисквитки (помни се само, че е затворено) и политика за поверителност
{
  const note = document.querySelector(".cookie-note");
  const policy = document.querySelector("#policy");
  let seen = null;
  try { seen = localStorage.getItem("primer-tattoo-cookie-note"); } catch { /* забранена памет: известието просто се показва пак */ }
  note.hidden = seen === "1";
  note.querySelector("[data-note-ok]").addEventListener("click", () => {
    note.hidden = true;
    try { localStorage.setItem("primer-tattoo-cookie-note", "1"); } catch { /* виж горе */ }
  });
  for (const button of document.querySelectorAll("[data-open-policy]")) button.addEventListener("click", () => policy.showModal());
  policy.addEventListener("click", (event) => { if (event.target === policy) policy.close(); });
}
