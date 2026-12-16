'use strict';

const journey = document.querySelector('#journey');
const desktopJourney = matchMedia('(min-width: 1000px) and (min-height: 610px)');
const portraitJourney = matchMedia('(max-width: 999px) and (orientation: portrait) and (min-height: 550px)');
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
const verticalBlends = [...sceneBlends, ...stageBlends];
const previousTones = new WeakMap();
const photos = [...document.querySelectorAll('.editorial-main .image-frame, .people .image-frame, .moments .image-frame')];
let scheduled = false;

const revealObserver = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    target.classList.remove('is-waiting');
    revealObserver.unobserve(target);
  }
}, { rootMargin: '0px 0px -9% 0px' });

const reveals = [...document.querySelectorAll('.reveal')].filter(element =>
  element.getBoundingClientRect().top >= innerHeight * .91
);
for (const element of reveals) {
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

function goToStep(route, index, behavior) {
  const bounds = route.run.getBoundingClientRect();
  const travel = bounds.height - route.stage.offsetHeight;
  window.scrollTo({ top: scrollY + bounds.top + travel * index / (route.panels.length - 1), behavior });
}

for (const route of journeys) {
  const { run, stage, panels, steps } = route;
  imageObserver.observe(run);
  route.buttons = steps.map((step, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = step.textContent;
    const heading = panels[index].querySelector('h3');
    heading.id = heading.dataset.i + '-heading';
    button.setAttribute('aria-labelledby', heading.id);
    button.addEventListener('click', () => goToStep(route, index, 'smooth'));
    return button;
  });
  stage.addEventListener('focusin', ({ target }) => {
    if (!route.cinematic || !target.matches(':focus-visible')) return;
    const index = panels.indexOf(target.closest('.journey-panel'));
    if (index < 0) return;
    const bounds = target.getBoundingClientRect();
    const viewport = stage.getBoundingClientRect();
    if (bounds.left >= viewport.left && bounds.right <= viewport.right) return;
    goToStep(route, index, 'instant');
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
  const blends = journeys[0].cinematic ? sceneBlends : verticalBlends;
  const tones = blends.map(element => {
    const rect = element.getBoundingClientRect();
    const position = clamp((height * .89 - (rect.top + rect.height / 2)) / (height * .8));
    return smooth(position);
  });
  const imageMotion = photos.map(element => {
    const rect = element.getBoundingClientRect();
    if (rect.bottom <= 0 || rect.top >= height) return null;
    const distance = portraitJourney.matches ? Math.min(24, rect.height * .09) : 9;
    return { amount: clamp((height - rect.top) / (height + rect.height)), distance };
  });
  const routes = journeys.map(route => route.cinematic ? route.run.getBoundingClientRect() : null);

  for (const [index, blend] of blends.entries()) {
    if (previousTones.get(blend) === tones[index]) continue;
    previousTones.set(blend, tones[index]);
    const advance = tones[index] * 44;
    blend.style.setProperty('--blend-start', (54 - advance) + '%');
    blend.style.setProperty('--blend-end', (90 - advance) + '%');
  }
  for (const [index, photo] of photos.entries()) {
    if (!imageMotion[index]) continue;
    const { amount, distance } = imageMotion[index];
    photo.style.setProperty('--photo-y', ((amount - .5) * distance) + 'px');
    photo.style.setProperty('--photo-zoom', (1.055 + Math.sin(amount * Math.PI) * .035).toFixed(4));
  }
  for (const [index, bounds] of routes.entries()) {
    if (!bounds) continue;
    const route = journeys[index];
    const travel = Math.max(1, bounds.height - route.stageHeight);
    let position = clamp(-bounds.top / travel) * (route.panels.length - 1);
    if (portraitJourney.matches) {
      // Give each caption a stable reading interval between swipes.
      const step = Math.floor(position);
      position = step + smooth(clamp((position - step - .12) / .76));
    }
    updateJourney(route, position);
  }
}

function schedulePaint() {
  if (reduceMotion.matches && journeys.some(route => route.cinematic)) {
    updateMode();
    return;
  }
  if (scheduled || reduceMotion.matches) return;
  scheduled = true;
  requestAnimationFrame(paint);
}

function updateMode() {
  const mobile = portraitJourney.matches;
  const enabled = (desktopJourney.matches || mobile) && !reduceMotion.matches;
  for (const route of journeys) {
    const { root, progress, stage, panels } = route;
    root.classList.toggle('journey-cinema', enabled);
    route.stageHeight = stage.offsetHeight;
    // Large text and short viewports must never leave content clipped.
    const fits = !mobile || panels.every(panel => panel.firstElementChild.scrollHeight <= route.stageHeight + 1);
    route.cinematic = enabled && fits;
    root.classList.toggle('journey-cinema', route.cinematic);
    progress.hidden = !route.cinematic;
    route.steps.forEach((step, index) => {
      const button = route.buttons[index];
      if (mobile && !button.isConnected) step.replaceChildren(button);
      if (!mobile && button.isConnected) step.textContent = button.textContent;
    });
  }
  if (reduceMotion.matches) {
    for (const blend of [...sceneBlends, ...stageBlends]) {
      blend.style.removeProperty('--blend-start');
      blend.style.removeProperty('--blend-end');
      previousTones.delete(blend);
    }
  }
  schedulePaint();
}

window.addEventListener('scroll', schedulePaint, { passive: true });
window.addEventListener('resize', updateMode);
window.addEventListener('load', schedulePaint);
document.fonts.ready.then(updateMode);
new MutationObserver(updateMode).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
portraitJourney.addEventListener('change', updateMode);
desktopJourney.addEventListener('change', updateMode);
reduceMotion.addEventListener('change', updateMode);
updateMode();
