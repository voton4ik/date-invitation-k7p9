'use strict';
const yes = document.querySelector('#yes');
const no = document.querySelector('#no');
const question = document.querySelector('#question');
const answer = document.querySelector('#answer');
const hint = document.querySelector('#hint');
const garden = document.querySelector('#garden');
const confetti = document.querySelector('#confetti');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let accepted = false;
let escapes = 0;
let lastEscape = 0;
let lastPointer = null;
const hints = ['Кажется, «нет» сегодня не в настроении :)', 'Ой, опять убежала…', 'А «да» всё ещё ждёт тебя ♡'];
const overlap = (a, b, gap = 18) => a.x < b.right + gap && a.x + a.w > b.left - gap && a.y < b.bottom + gap && a.y + a.h > b.top - gap;

function escapeButton(event, force = false) {
  if (event && event.cancelable && event.type !== 'pointermove') event.preventDefault();
  if (accepted || (!force && performance.now() - lastEscape < 75)) return;
  lastEscape = performance.now();
  const viewport = window.visualViewport;
  const width = viewport ? viewport.width : innerWidth;
  const height = viewport ? viewport.height : innerHeight;
  const offsetX = viewport ? viewport.offsetLeft : 0;
  const offsetY = viewport ? viewport.offsetTop : 0;
  const rect = no.getBoundingClientRect();
  const w = Math.min(rect.width, width - 24), h = rect.height;
  const px = event && Number.isFinite(event.clientX) && event.type !== 'keydown' ? event.clientX : rect.left + w / 2;
  const py = event && Number.isFinite(event.clientY) && event.type !== 'keydown' ? event.clientY : rect.top + h / 2;
  const protectedRects = [yes.getBoundingClientRect(), question.querySelector('h1').getBoundingClientRect()];
  let best = null;
  for (let i = 0; i < 65; i++) {
    const point = {x: offsetX + 12 + Math.random() * Math.max(0, width - w - 24), y: offsetY + 12 + Math.random() * Math.max(0, height - h - 24), w, h};
    if (protectedRects.some(r => overlap(point, r))) continue;
    const distance = Math.hypot(point.x + w / 2 - px, point.y + h / 2 - py);
    if (!best || distance > best.distance) best = {...point, distance};
  }
  if (!best) best = {x: offsetX + 12, y: offsetY + 12};
  no.classList.add('escaping');
  no.style.left = `${best.x}px`;
  no.style.top = `${best.y}px`;
  no.style.width = `${w}px`;
  hint.textContent = hints[Math.min(escapes++, hints.length - 1)];
}

document.addEventListener('pointermove', event => {
  lastPointer = {clientX: event.clientX, clientY: event.clientY};
  if (accepted || event.pointerType === 'touch') return;
  const r = no.getBoundingClientRect();
  const dx = Math.max(r.left - event.clientX, 0, event.clientX - r.right);
  const dy = Math.max(r.top - event.clientY, 0, event.clientY - r.bottom);
  if (Math.hypot(dx, dy) < 48) escapeButton(event);
});
no.addEventListener('pointerenter', event => escapeButton(event, true));
no.addEventListener('pointerdown', event => escapeButton(event, true));
no.addEventListener('click', event => escapeButton(event, true));
no.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') escapeButton(event, true); });
window.addEventListener('resize', () => { if (no.classList.contains('escaping') && !accepted) escapeButton(lastPointer, true); });

function flowerSvg() {
  return `<svg viewBox="0 0 270 460" fill="none" xmlns="http://www.w3.org/2000/svg"><g stroke="#5c805e" stroke-width="4" stroke-linecap="round"><path d="M100 465Q140 270 87 126M110 465Q190 286 202 196M100 465Q76 325 38 276M113 465Q155 370 236 309"/></g><g fill="#6d9470"><path d="M122 325Q65 311 72 266Q121 275 122 325ZM119 363Q162 315 180 332Q170 374 119 385ZM89 390Q41 370 39 332Q78 337 89 390ZM171 285Q183 243 218 247Q212 281 171 285ZM141 415Q187 365 210 383Q195 420 141 415Z"/></g><g fill="#df6c8e"><ellipse cx="86" cy="112" rx="22" ry="40" transform="rotate(-14 86 112)"/><ellipse cx="63" cy="131" rx="22" ry="37" transform="rotate(-65 63 131)"/><ellipse cx="103" cy="139" rx="22" ry="38" transform="rotate(45 103 139)"/><ellipse cx="82" cy="154" rx="23" ry="35"/><circle cx="84" cy="133" r="17" fill="#f4c16c"/></g><g fill="#f8f0e3"><ellipse cx="201" cy="167" rx="16" ry="29"/><ellipse cx="177" cy="187" rx="16" ry="29" transform="rotate(-70 177 187)"/><ellipse cx="218" cy="190" rx="16" ry="29" transform="rotate(65 218 190)"/><ellipse cx="197" cy="208" rx="16" ry="28" transform="rotate(12 197 208)"/><circle cx="198" cy="189" r="13" fill="#d8a048"/></g><g fill="#bf3c67"><ellipse cx="36" cy="253" rx="13" ry="25"/><ellipse cx="20" cy="273" rx="14" ry="23" transform="rotate(-65 20 273)"/><ellipse cx="53" cy="273" rx="14" ry="23" transform="rotate(65 53 273)"/><ellipse cx="36" cy="287" rx="14" ry="23"/><circle cx="36" cy="272" r="10" fill="#f2c171"/></g><g fill="#ee9eb4"><ellipse cx="237" cy="289" rx="12" ry="22"/><ellipse cx="222" cy="307" rx="12" ry="22" transform="rotate(-65 222 307)"/><ellipse cx="252" cy="307" rx="12" ry="22" transform="rotate(65 252 307)"/><ellipse cx="237" cy="321" rx="12" ry="22"/><circle cx="237" cy="306" r="9" fill="#b87b32"/></g></svg>`;
}

function celebrate() {
  ['left', 'right'].forEach(side => {
    const bouquet = document.createElement('div');
    bouquet.className = `bouquet ${side}`;
    bouquet.innerHTML = flowerSvg();
    garden.append(bouquet);
  });
  if (reducedMotion.matches) return;
  const colors = ['#c62250', '#df6c8e', '#c38954', '#ee9eb4', '#bf3c67'];
  for (let i = 0; i < 28; i++) {
    const particle = document.createElement('span');
    particle.className = 'burst';
    particle.textContent = i % 3 === 0 ? '✿' : '♥';
    const angle = Math.random() * Math.PI * 2;
    const distance = 100 + Math.random() * 340;
    particle.style.cssText = `--dx:${Math.cos(angle) * distance}px;--dy:${Math.sin(angle) * distance}px;--spin:${Math.random() * 160 - 80}deg;--size:${14 + Math.random() * 19}px;--color:${colors[i % colors.length]}`;
    confetti.append(particle);
    particle.addEventListener('animationend', () => particle.remove(), {once:true});
  }
  for (let i = 0; i < 65; i++) {
    const particle = document.createElement('span');
    particle.className = 'particle';
    particle.textContent = ['♥', '♡', '✿', '❀', '✧'][i % 5];
    particle.style.cssText = `--x:${Math.random() * 100}%;--drift:${Math.random() * 150 - 75}px;--spin:${Math.random() * 500 - 250}deg;--size:${14 + Math.random() * 22}px;--duration:${5 + Math.random() * 4}s;--delay:${Math.random() * 3}s;--color:${colors[i % colors.length]}`;
    confetti.append(particle);
    particle.addEventListener('animationend', () => particle.remove(), {once:true});
  }
}

yes.addEventListener('click', () => {
  if (accepted) return;
  accepted = true;
  no.hidden = true;
  question.hidden = true;
  answer.hidden = false;
  document.body.classList.add('accepted');
  document.querySelector('#dog').setAttribute('aria-label', 'Твоя собачка радуется и подпрыгивает');
  document.title = 'Значит, это свидание ♡';
  answer.focus({preventScroll: true});
  window.invitationResponses.record('accepted');
  celebrate();
});

const restaurants = {
  iskra: {name: '«Искра»', time: '21:30', address: 'Молодогвардейская улица, 209'},
  nebo: {name: '«Небо»', time: '20:00', address: 'Самарская улица, 110'}
};
const choices = document.querySelector('#restaurant-choices');
const reservation = document.querySelector('#reservation');
const changeRestaurant = document.querySelector('#change-restaurant');
let selectedRestaurant = null;

document.querySelectorAll('[data-restaurant]').forEach(button => {
  button.addEventListener('click', () => {
    const restaurant = restaurants[button.dataset.restaurant];
    if (!restaurant) return;
    selectedRestaurant = button;
    document.querySelector('#restaurant-name').textContent = restaurant.name;
    document.querySelector('#restaurant-time').textContent = restaurant.time;
    document.querySelector('#restaurant-address').textContent = restaurant.address;
    document.querySelector('#answer-title').innerHTML = 'Тогда <em>увидимся!</em>';
    document.querySelector('#answer-intro').textContent = 'Уже жду нашей встречи ♡';
    document.querySelector('#answer-intro').hidden = false;
    choices.hidden = true;
    reservation.hidden = false;
    changeRestaurant.hidden = false;
    document.querySelector('#closing').hidden = false;
    window.invitationResponses.record('selected', button.dataset.restaurant);
    answer.focus({preventScroll: true});
  });
});

changeRestaurant.addEventListener('click', () => {
  document.querySelector('#answer-title').innerHTML = 'Выбирай, <em>где встретимся</em>';
  document.querySelector('#answer-intro').textContent = '';
  document.querySelector('#answer-intro').hidden = true;
  choices.hidden = false;
  reservation.hidden = true;
  changeRestaurant.hidden = true;
  document.querySelector('#closing').hidden = true;
  selectedRestaurant?.focus({preventScroll: true});
});
