// Закачен бутон „Обади се“: появява се, щом първият бутон излезе от екрана.
const lenta = document.getElementById('lenta');
const parvi = document.getElementById('parvi-buton');
const kraen = document.querySelector('.kray .buton');
const porachay = document.getElementById('porachay');
const visible = new Map();
const io = new IntersectionObserver(entries => {
  entries.forEach(e => visible.set(e.target, e.isIntersecting));
  lenta.hidden = visible.get(kraen) || visible.get(parvi) || visible.get(porachay) || parvi.getBoundingClientRect().top > 0;
});
io.observe(parvi);
io.observe(kraen);
io.observe(porachay);

// Голямата сцена: при сглобяване бургерът подскача и пуска пара; с мишка се накланя към нея.
const kula = document.getElementById('kula');
new IntersectionObserver(([e]) => kula.classList.toggle('gotov', e.isIntersecting)).observe(document.getElementById('znak'));
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const scena = document.querySelector('.scena');
  const nakloni = (x, y) => { kula.style.setProperty('--mx', x); kula.style.setProperty('--my', y); };
  scena.addEventListener('pointermove', e => nakloni(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1));
  scena.addEventListener('pointerleave', () => nakloni(0, 0));
}

// „Отворено сега“ по българско време. Часовете са от Google и чакат потвърждение.
const HOURS = { Tue: [11, 20], Wed: [11, 20], Thu: [11, 20], Fri: [11, 20], Sat: [11, 20], Sun: [8, 17] };
const FIXED = ['1-1', '1-2', '3-3', '5-1', '5-6', '5-24', '9-6', '9-22', '12-24', '12-25', '12-26', '12-29', '12-30', '12-31'];

// Православен Великден (алгоритъм на Meeus), дни от 1 януари по григорианския календар
function easter(y) {
  const d = (19 * (y % 19) + 15) % 30;
  const e = (2 * (y % 4) + 4 * (y % 7) - d + 34) % 7;
  const month = Math.floor((d + e + 114) / 31);
  return Date.UTC(y, month - 1, ((d + e + 114) % 31) + 1 + 13);
}

function openStatus(now) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
    timeZone: 'Europe/Sofia', weekday: 'short', year: 'numeric', month: 'numeric', day: 'numeric',
    hour: 'numeric', minute: 'numeric', hourCycle: 'h23',
  }).formatToParts(now).map(x => [x.type, x.value]));
  const fromEaster = (Date.UTC(+p.year, p.month - 1, +p.day) - easter(+p.year)) / 864e5;
  if (FIXED.includes(`${p.month}-${p.day}`) || (fromEaster >= -2 && fromEaster <= 1)) {
    return 'Празнични дни: обадете се да проверите.';
  }
  const h = HOURS[p.weekday];
  const t = +p.hour + p.minute / 60;
  if (h && t >= h[0] && t < h[1]) return `Отворено до ${h[1]}:00`;
  if (h && t < h[0]) return `Затворено, отваряме в ${h[0]}:00`;
  // След края на деня и в понеделник: следващото отваряне не е днес, затова казваме и деня.
  return `Затворено, отваряме ${{ Sat: 'утре в 8:00', Sun: 'във вторник в 11:00' }[p.weekday] ?? 'утре в 11:00'}`;
}

const statuses = document.querySelectorAll('.status');
function showStatus() {
  const text = openStatus(new Date());
  statuses.forEach(el => { el.textContent = text; el.hidden = false; });
}
showStatus();
setInterval(showStatus, 30_000); // значката остава вярна, докато страницата е отворена
