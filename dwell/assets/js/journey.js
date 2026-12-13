'use strict';

const journey = document.querySelector('#journey');
const desktopJourney = matchMedia('(min-width: 1000px) and (min-height: 610px)');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (value) => Math.min(1, Math.max(0, value));
const smooth = (value) => value * value * (3 - 2 * value);

function insertBlends(scenes, insideJourney = false) {
  const separators = [];
  for (const [index, next] of scenes.slice(1).entries()) {
    const previous = scenes[index];
    const from = previous.dataset.endTone ?? previous.dataset.tone;
    const to = next.dataset.tone;
    if (from === to) continue;

    const blend = document.createElement('div');
    blend.className = 'scene-blend';
    blend.setAttribute('aria-hidden', 'true');
    blend.style.setProperty('--blend-from', 'var(--' + from + ')');
    blend.style.setProperty('--blend-to', 'var(--' + to + ')');
    next.before(blend);
    if (!insideJourney) {
      previous.classList.add('has-blend-after');
      next.classList.add('has-blend-before');
    }
    separators.push(blend);
  }
  return separators;
}

const scenes = [...document.querySelectorAll('main > [data-tone], footer[data-tone]')];
const sceneBlends = insertBlends(scenes);
const journeys = [journey, ...document.querySelectorAll('[data-scroll-journey]')].map(root => {
  const run = root.querySelector('.journey-run');
  const stage = run.querySelector('.journey-stage');
  const progress = stage.querySelector('.journey-progress');
  const panels = [...stage.querySelectorAll('.journey-panel')];
  const steps = [...progress.querySelectorAll('li')];
  const blends = root === journey ? insertBlends(panels, true) : [];
  run.style.setProperty('--journey-intervals', panels.length - 1);
  return { root, run, stage, progress, panels, steps, blends, currentStep: 0, position: null };
});
const stageBlends = journeys.flatMap(route => route.blends);
const photos = [...document.querySelectorAll('.editorial-main .image-frame, .people .image-frame, .moments .image-frame')];
let scheduled = false;
let cinematic = false;

const revealObserver = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    target.classList.remove('is-waiting');
    revealObserver.unobserve(target);
  }
}, { rootMargin: '0px 0px -9% 0px' });

for (const element of document.querySelectorAll('.reveal')) {
  if (element.getBoundingClientRect().top < innerHeight * .91) continue;
  element.classList.add('is-waiting');
  revealObserver.observe(element);
}

const imageObserver = new IntersectionObserver((entries, observer) => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    for (const image of target.querySelectorAll('img')) image.loading = 'eager';
    observer.unobserve(target);
  }
}, { rootMargin: '650px 0px' });

for (const { run, stage, panels } of journeys) {
  imageObserver.observe(run);
  stage.addEventListener('focusin', ({ target }) => {
    if (!cinematic || !target.matches(':focus-visible')) return;
    const index = panels.indexOf(target.closest('.journey-panel'));
    if (index < 0) return;
    const bounds = target.getBoundingClientRect();
    const viewport = stage.getBoundingClientRect();
    if (bounds.left >= viewport.left && bounds.right <= viewport.right) return;
    const route = run.getBoundingClientRect();
    const travel = route.height - innerHeight;
    window.scrollTo({ top: scrollY + route.top + travel * index / (panels.length - 1), behavior: 'instant' });
  });
}

function updateJourney(route, position) {
  if (route.position === position) return;
  route.position = position;
  const { stage, panels, steps, currentStep } = route;
  const first = Math.min(panels.length - 2, Math.floor(position));
  const fraction = smooth(position - first);
  const nearest = Math.round(position);
  stage.style.setProperty('--journey-x', (-100 * position) + '%');
  stage.style.setProperty('--journey-from', 'var(--' + panels[first].dataset.tone + ')');
  stage.style.setProperty('--journey-to', 'var(--' + panels[first + 1].dataset.tone + ')');
  stage.style.setProperty('--journey-mix', (fraction * 100) + '%');
  stage.style.setProperty('--bean-x', ((position - 1.5) * 55) + 'px');
  stage.style.setProperty('--bean-y', (Math.sin(position * 1.9) * 17) + 'px');

  for (const [index, panel] of panels.entries()) {
    const distance = Math.max(-1, Math.min(1, index - position));
    const amount = Math.abs(distance);
    panel.style.setProperty('--stage-inset', (smooth(amount) * 19) + '%');
    panel.style.setProperty('--stage-copy-y', (amount * 24) + 'px');
    panel.style.setProperty('--stage-parallax', (distance * 15) + 'px');
  }
  if (nearest !== currentStep) {
    steps[currentStep].removeAttribute('aria-current');
    steps[nearest].setAttribute('aria-current', 'step');
    route.currentStep = nearest;
  }
}

function paint() {
  scheduled = false;
  if (reduceMotion.matches) return;
  const height = innerHeight;
  const blends = cinematic ? sceneBlends : [...sceneBlends, ...stageBlends];
  const tones = blends.map(element => {
    const rect = element.getBoundingClientRect();
    const position = clamp((height * .89 - (rect.top + rect.height / 2)) / (height * .8));
    return smooth(position);
  });
  const imageMotion = photos.map(element => {
    const rect = element.getBoundingClientRect();
    return rect.bottom > 0 && rect.top < height ? clamp((height - rect.top) / (height + rect.height)) : null;
  });
  const routes = cinematic ? journeys.map(({ run }) => run.getBoundingClientRect()) : [];

  for (const [index, blend] of blends.entries()) {
    const advance = tones[index] * 44;
    blend.style.setProperty('--blend-start', (54 - advance) + '%');
    blend.style.setProperty('--blend-end', (90 - advance) + '%');
  }
  for (const [index, photo] of photos.entries()) {
    const amount = imageMotion[index];
    if (amount === null) continue;
    photo.style.setProperty('--photo-y', ((amount - .5) * 9) + 'px');
    photo.style.setProperty('--photo-zoom', (1.055 + Math.sin(amount * Math.PI) * .035).toFixed(4));
  }
  for (const [index, bounds] of routes.entries()) {
    const route = journeys[index];
    const travel = Math.max(1, bounds.height - height);
    updateJourney(route, clamp(-bounds.top / travel) * (route.panels.length - 1));
  }
}

function schedulePaint() {
  if (scheduled || reduceMotion.matches) return;
  scheduled = true;
  requestAnimationFrame(paint);
}

function updateMode() {
  cinematic = desktopJourney.matches && !reduceMotion.matches;
  for (const { root, progress } of journeys) {
    root.classList.toggle('journey-cinema', cinematic);
    progress.hidden = !cinematic;
  }
  if (reduceMotion.matches) {
    for (const blend of [...sceneBlends, ...stageBlends]) {
      blend.style.removeProperty('--blend-start');
      blend.style.removeProperty('--blend-end');
    }
  }
  schedulePaint();
}

window.addEventListener('scroll', schedulePaint, { passive: true });
window.addEventListener('resize', schedulePaint);
window.addEventListener('load', schedulePaint);
document.fonts.ready.then(schedulePaint);
desktopJourney.addEventListener('change', updateMode);
reduceMotion.addEventListener('change', updateMode);
updateMode();
