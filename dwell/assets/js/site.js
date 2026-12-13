'use strict';

const { business, copy, coffee, moments } = dwell;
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
  const savedLanguage = localStorage.getItem('dwell-language');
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
  const hero = video.id === 'hero-film';
  const state = { button, video, hero, inView: false, preference: null };

  function updateButton(paused) {
    button.dataset.paused = String(paused);
    const key = hero ? (paused ? 'playHero' : 'pauseHero') : (paused ? 'playRoast' : 'pauseRoast');
    button.querySelector('.sr-only').textContent = t(key);
  }

  state.updateButton = () => updateButton(video.paused);
  state.sync = () => {
    const shouldPlay = state.inView && !document.hidden && (state.preference ?? !motion.matches);
    if (!shouldPlay) {
      video.pause();
      state.updateButton();
      return;
    }
    if (!video.hasAttribute('src')) video.src = video.dataset.src;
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

function renderDetails() {
  const { item, type } = selectedCard;
  const image = document.querySelector('#detail-image');
  image.src = 'assets/images/' + item.image;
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

function mountCards(containerId, items, type) {
  const container = document.getElementById(containerId);
  for (const [index, item] of items.entries()) {
    const article = document.createElement('article');
    article.className = (type === 'collection' ? 'collection-card' : 'moment-card') + ' reveal';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'image-button';
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-controls', dialog.id);

    const frame = document.createElement('span');
    frame.className = 'image-frame';
    const image = document.createElement('img');
    image.src = 'assets/images/' + item.image;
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
    if (type === 'collection') {
      const number = document.createElement('span');
      number.className = 'card-index';
      number.setAttribute('aria-hidden', 'true');
      number.textContent = String(index + 1).padStart(2, '0');
      title.append(number);
    }
    title.append(name);
    const arrow = document.createElement('span');
    arrow.className = 'card-arrow';
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '↗';
    label.append(title, arrow);
    button.append(frame, label);
    button.addEventListener('click', () => showDetails(item, type, button));
    article.append(button);
    container.append(article);
    cardTitles.push({ title: name, item });
  }
}

const cardTitles = [];
mountCards('coffee-cards', coffee, 'collection');
mountCards('moment-cards', moments, 'moments');

const urls = { ...business.urls, phone: 'tel:' + business.phone.replaceAll(' ', ''), author: 'mailto:' + business.author };
for (const element of document.querySelectorAll('[data-url]')) element.href = urls[element.dataset.url];
for (const element of document.querySelectorAll('[data-business]')) element.textContent = business[element.dataset.business];

function renderLanguage() {
  document.documentElement.lang = language;
  document.title = language === 'bg' ? 'DWELL. — Specialty кафе, Пловдив' : 'DWELL. — Specialty Coffee, Plovdiv';
  for (const node of document.querySelectorAll('[data-i]')) node.textContent = node.dataset.i === 'address' ? business.address[language] : t(node.dataset.i);
  for (const node of document.querySelectorAll('[data-label]')) node.setAttribute('aria-label', t(node.dataset.label));
  for (const node of document.querySelectorAll('[data-alt]')) node.alt = t(node.dataset.alt);
  for (const button of langButtons) button.setAttribute('aria-pressed', String(button.dataset.lang === language));
  for (const { title, item } of cardTitles) title.textContent = local(item.title);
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
      localStorage.setItem('dwell-language', language);
    } catch {
      // Continue with the in-memory language selection.
    }
    renderLanguage();
  });
}
renderLanguage();
