'use strict';

// „Изпичането“: едно зърно сменя цвета си от зелено към златисто и тъмнокафяво, докато се скролва.
// Без GSAP, при намалено движение или при много ниско устройство остават трите статични етапа.
const roastSection = document.querySelector('#roastery');
const roastRun = roastSection.querySelector('.roast-run');
const roastBean = roastRun.querySelector('.roast-bean-svg');
const roastSteps = [...roastRun.querySelectorAll('.roast-step')];
const roastMarks = [...roastRun.querySelectorAll('.roast-progress li')];
const roastCalm = matchMedia('(prefers-reduced-motion: reduce)');
const roastTall = matchMedia('(min-height: 520px)');
let roastTimeline;

function showRoastStep(index) {
  roastSteps.forEach((step, position) => step.classList.toggle('is-active', position === index));
  roastMarks.forEach((mark, position) => {
    if (position === index) mark.setAttribute('aria-current', 'step');
    else mark.removeAttribute('aria-current');
  });
}

function startRoast() {
  roastSection.classList.add('roast-live');
  showRoastStep(0);
  roastTimeline = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: roastRun,
      start: 'top top',
      end: 'bottom bottom',
      scrub: .5,
      onUpdate: ({ progress }) => showRoastStep(Math.min(2, Math.floor(progress * 3)))
    }
  })
    .fromTo(roastRun, { '--bean': 'rgb(127,154,74)', '--crease': 'rgb(77,98,50)', '--roast-bg': 'rgb(25,29,21)' },
      { '--bean': 'rgb(201,154,61)', '--crease': 'rgb(122,90,30)', '--roast-bg': 'rgb(40,31,18)', duration: 1 })
    .to(roastRun, { '--bean': 'rgb(59,34,23)', '--crease': 'rgb(21,10,5)', '--roast-bg': 'rgb(31,18,11)', duration: 1 })
    .fromTo(roastBean, { rotation: -16, scale: .94 }, { rotation: 14, scale: 1.06, duration: 2 }, 0);
}

function stopRoast() {
  roastTimeline?.scrollTrigger.kill();
  roastTimeline?.kill();
  roastTimeline = null;
  gsap.set([roastRun, roastBean], { clearProps: 'all' });
  roastSection.classList.remove('roast-live');
  roastSteps.forEach((step) => step.classList.remove('is-active'));
  ScrollTrigger.refresh();
}

function syncRoast() {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const live = !roastCalm.matches && roastTall.matches;
  if (live && !roastTimeline) startRoast();
  else if (!live && roastTimeline) stopRoast();
}

roastCalm.addEventListener('change', syncRoast);
roastTall.addEventListener('change', syncRoast);
syncRoast();
