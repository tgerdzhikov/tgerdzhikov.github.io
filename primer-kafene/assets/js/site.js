'use strict';

const { business, copy, coffee, moments } = kafene;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const compactNav = matchMedia('(max-width: 900px)');
const menu = document.querySelector('#menu');
const navigation = document.querySelector('#navigation');
const dialog = document.querySelector('#details');
const langButtons = document.querySelectorAll('[data-lang]');
let language = 'bg';
let selectedCard;
let opener;

try {
  const savedLanguage = localStorage.getItem('primer-language');
  if (savedLanguage === 'en') language = 'en';
} catch {
  // The language switch also works when storage is disabled.
}

const local = (pair) => pair[language === 'bg' ? 0 : 1];
const t = (key) => local(copy[key]).replace('{year}', business.year);

function setMenu(open) {
  navigation.classList.toggle('is-open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', t(open ? 'menuClose' : 'menuOpen'));
}

menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') === 'false'));
navigation.addEventListener('click', (event) => {
  const link = event.target.closest('a');
  if (link && compactNav.matches) {
    setMenu(false);
    const target = document.querySelector(link.hash);
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  }
});
document.addEventListener('click', (event) => {
  if (!event.target.closest('.masthead')) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true' && !dialog.open) {
    setMenu(false);
    menu.focus();
  }
});
compactNav.addEventListener('change', () => setMenu(false));

const playingControls = [...document.querySelectorAll('.film-toggle')].map((button) => {
  const video = document.getElementById(button.getAttribute('aria-controls'));
  const state = { button, video, inView: false, preference: null };

  function updateButton(paused) {
    button.dataset.paused = String(paused);
    button.querySelector('.sr-only').textContent = t(paused ? 'playHero' : 'pauseHero');
  }

  state.updateButton = () => updateButton(video.paused);
  state.sync = () => {
    const shouldPlay = state.inView && !document.hidden && (state.preference ?? !motion.matches);
    if (!shouldPlay) {
      video.pause();
      state.updateButton();
      return;
    }
    if (!video.hasAttribute('src')) video.src = matchMedia('(max-width: 650px)').matches ? video.dataset.srcMobile : video.dataset.src;
    video.play().catch(() => state.updateButton());
  };

  button.hidden = false;
  updateButton(true);
  button.addEventListener('click', () => {
    state.preference = video.paused;
    state.sync();
  });
  video.addEventListener('playing', () => {
    video.classList.add('is-playing');
    updateButton(false);
  });
  video.addEventListener('pause', () => updateButton(true));
  video.addEventListener('error', () => {
    video.classList.remove('is-playing');
    button.hidden = true;
  });
  return state;
});

const filmObserver = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    const state = playingControls.find(({ video }) => video === entry.target);
    state.inView = entry.isIntersecting;
    state.sync();
  }
}, { threshold: .22 });
for (const state of playingControls) filmObserver.observe(state.video);
document.addEventListener('visibilitychange', () => playingControls.forEach((state) => state.sync()));
motion.addEventListener('change', () => {
  for (const state of playingControls) {
    state.preference = null;
    state.sync();
  }
});

function showDetails(item, type, button) {
  selectedCard = { item, type };
  opener = button;
  renderDetails();
  dialog.showModal();
}

const IMG_W = {"espresso":1800,"filter":1100,"cappuccino":1280,"cups":1100,"pause":1280,"origin":1280,"journey-roast":1280,"pack":1280,"home-brew":1280,"people":1280,"hands":1100,"latte":1100};

function setSrcset(image, file) {
  const name = file.replace('.webp', '');
  if (!IMG_W[name]) return;
  image.srcset = 'assets/images/' + name + '-800.webp 800w, assets/images/' + file + ' ' + IMG_W[name] + 'w';
  image.sizes = '(max-width: 700px) 100vw, ' + IMG_W[name] + 'px';
}

function renderDetails() {
  const { item, type } = selectedCard;
  const image = document.querySelector('#detail-image');
  image.src = 'assets/images/' + item.image;
  setSrcset(image, item.image);
  image.alt = local(item.alt);
  document.querySelector('#detail-label').textContent = t(type === 'collection' ? 'collectionLabel' : 'momentsLabel');
  document.querySelector('#detail-title').textContent = local(item.title);
  document.querySelector('#detail-text').textContent = local(item.text);
  const facts = document.querySelector('#detail-facts');
  facts.replaceChildren();
  facts.hidden = !item.preparation;
  if (!item.preparation) return;
  for (const [label, value] of [['origin', t('pending')], ['taste', t('pending')], ['preparation', local(item.preparation)]]) {
    const row = document.createElement('div');
    const term = document.createElement('dt');
    const description = document.createElement('dd');
    term.textContent = t(label);
    description.textContent = value;
    row.append(term, description);
    facts.append(row);
  }
}

document.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => opener?.focus());
dialog.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close();
});

const cardTitles = [];

function mountMoments() {
  const container = document.getElementById('moment-cards');
  for (const item of moments) {
    const article = document.createElement('article');
    article.className = 'moment-card reveal';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'image-button';
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-controls', dialog.id);

    const frame = document.createElement('span');
    frame.className = 'image-frame';
    const image = document.createElement('img');
    image.src = 'assets/images/' + item.image;
    setSrcset(image, item.image);
    image.alt = '';
    image.loading = 'lazy';
    image.width = 1100;
    image.height = 1100;
    frame.append(image);

    const label = document.createElement('span');
    label.className = 'card-label';
    const title = document.createElement('span');
    title.className = 'card-title';
    const name = document.createElement('span');
    title.append(name);
    const arrow = document.createElement('span');
    arrow.className = 'card-arrow';
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '↗';
    label.append(title, arrow);
    button.append(frame, label);
    button.addEventListener('click', () => showDetails(item, 'moments', button));
    article.append(button);
    container.append(article);
    cardTitles.push({ title: name, item });
  }
}

// Витрина: плъзгане с scroll-snap, фонът и акцентът следват напитката.
const showcase = document.querySelector('.showcase');
const track = document.querySelector('#coffee-cards');
const markerNav = document.querySelector('.carousel-markers');
const announcer = document.querySelector('.carousel [role="status"]');
const slides = [];
let currentDrink = 0;
let announceTimer;

function mountShowcase() {
  for (const [index, item] of coffee.entries()) {
    const slide = document.createElement('article');
    slide.className = 'slide';
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-roledescription', 'slide');

    const frame = document.createElement('div');
    frame.className = 'image-frame';
    const image = document.createElement('img');
    image.src = 'assets/images/' + item.image;
    setSrcset(image, item.image);
    image.width = 1100;
    image.height = 1100;
    image.loading = index ? 'lazy' : 'eager';
    image.draggable = false;
    frame.append(image);

    const copy = document.createElement('div');
    copy.className = 'slide-copy';
    const count = document.createElement('p');
    count.className = 'slide-count';
    count.setAttribute('aria-hidden', 'true');
    count.textContent = String(index + 1).padStart(2, '0') + ' / ' + String(coffee.length).padStart(2, '0');
    const title = document.createElement('h3');
    title.className = 'slide-title';
    const text = document.createElement('p');
    text.className = 'slide-text';
    const more = document.createElement('button');
    more.type = 'button';
    more.className = 'button slide-more';
    more.setAttribute('aria-haspopup', 'dialog');
    more.setAttribute('aria-controls', dialog.id);
    more.addEventListener('click', () => showDetails(item, 'collection', more));
    copy.append(count, title, text, more);
    slide.append(frame, copy);
    track.append(slide);

    const marker = document.createElement('button');
    marker.type = 'button';
    marker.addEventListener('click', () => goToDrink(index));
    markerNav.append(marker);
    slides.push({ item, slide, image, title, text, more, marker });
  }
}

function renderShowcase() {
  for (const [index, { item, slide, image, title, text, more, marker }] of slides.entries()) {
    slide.setAttribute('aria-label', t('slideOf').replace('{n}', index + 1).replace('{total}', slides.length));
    image.alt = local(item.alt);
    title.textContent = marker.textContent = local(item.title);
    text.textContent = local(item.text);
    more.textContent = t('moreAction');
    marker.setAttribute('aria-current', String(index === currentDrink));
  }
}

function goToDrink(index, instant) {
  const target = (index + slides.length) % slides.length;
  track.scrollTo({ left: target * track.clientWidth, behavior: instant || motion.matches ? 'instant' : 'smooth' });
}

function setDrink(index) {
  if (index === currentDrink) return;
  currentDrink = index;
  showcase.dataset.drink = index;
  for (const [position, { marker }] of slides.entries()) marker.setAttribute('aria-current', String(position === index));
  clearTimeout(announceTimer);
  announceTimer = setTimeout(() => { announcer.textContent = local(slides[index].item.title); }, 250);
}

track.addEventListener('scroll', () => setDrink(Math.round(track.scrollLeft / track.clientWidth)), { passive: true });
for (const button of document.querySelectorAll('.carousel-controls button')) {
  button.addEventListener('click', () => goToDrink(currentDrink + Number(button.dataset.direction)));
}

// Мишката също плъзга (докосването и тракпадът скролват нативно).
let drag;
track.addEventListener('pointerdown', (event) => {
  if (event.pointerType !== 'mouse' || event.button !== 0 || event.target.closest('button')) return;
  drag = { x: event.clientX, left: track.scrollLeft };
  track.setPointerCapture(event.pointerId);
  track.classList.add('is-dragging');
});
track.addEventListener('pointermove', (event) => {
  if (drag) track.scrollLeft = drag.left - (event.clientX - drag.x);
});
function endDrag() {
  if (!drag) return;
  drag = null;
  track.classList.remove('is-dragging');
  goToDrink(Math.round(track.scrollLeft / track.clientWidth));
}
track.addEventListener('pointerup', endDrag);
track.addEventListener('pointercancel', endDrag);

mountShowcase();
mountMoments();

const urls = { ...business.urls, phone: '#', author: 'https://instagram.com/studiotg.bg' };
for (const element of document.querySelectorAll('[data-url]')) element.href = urls[element.dataset.url];
for (const element of document.querySelectorAll('[data-business]')) element.textContent = business[element.dataset.business];

function renderLanguage() {
  document.documentElement.lang = language;
  document.title = language === 'bg' ? 'Зрънце. — примерен сайт от Studio TG' : 'Zrantse. — example site by Studio TG';
  for (const node of document.querySelectorAll('[data-i]')) node.textContent = node.dataset.i === 'address' ? business.address[language] : t(node.dataset.i);
  for (const node of document.querySelectorAll('[data-label]')) node.setAttribute('aria-label', t(node.dataset.label));
  for (const node of document.querySelectorAll('[data-alt]')) node.alt = t(node.dataset.alt);
  for (const button of langButtons) button.setAttribute('aria-pressed', String(button.dataset.lang === language));
  for (const { title, item } of cardTitles) title.textContent = local(item.title);
  renderShowcase();
  for (const state of playingControls) state.updateButton();

  const rows = business.hours.map((entry) => {
    const row = document.createElement('li');
    const day = document.createElement('span');
    const hours = document.createElement('span');
    day.textContent = entry[language];
    hours.textContent = entry.time ?? t('pending');
    row.append(day, hours);
    return row;
  });
  document.querySelector('#hours').replaceChildren(...rows);
  setMenu(menu.getAttribute('aria-expanded') === 'true');
  if (dialog.open) renderDetails();
}

for (const button of langButtons) {
  button.addEventListener('click', () => {
    language = button.dataset.lang;
    try {
      localStorage.setItem('primer-language', language);
    } catch {
      // Continue with the in-memory language selection.
    }
    renderLanguage();
  });
}
renderLanguage();

// Известие за бисквитки (помни се само, че е затворено) и политика за поверителност
{
  const note = document.querySelector('.cookie-note');
  const policy = document.querySelector('#policy');
  let seen = null;
  try { seen = localStorage.getItem('primer-kafene-cookie-note'); } catch { /* забранена памет: известието просто се показва пак */ }
  note.hidden = seen === '1';
  note.querySelector('[data-note-ok]').addEventListener('click', () => {
    note.hidden = true;
    try { localStorage.setItem('primer-kafene-cookie-note', '1'); } catch { /* виж горе */ }
  });
  for (const button of document.querySelectorAll('[data-open-policy]')) button.addEventListener('click', () => policy.showModal());
  policy.addEventListener('click', (event) => { if (event.target === policy) policy.close(); });
}
