(function () {
var prefersReducedMotion =
window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (prefersReducedMotion) return;
function detectSeason() {
var params = new URLSearchParams(window.location.search);
var override = (params.get('season') || '').toLowerCase();
if (override === 'winter' || override === 'fall' || override === 'autumn' || override === 'off') {
return override === 'autumn' ? 'fall' : override;
}
var month = new Date().getMonth();
if (month === 11 || month === 0 || month === 1) return 'winter';
if (month >= 8 && month <= 10) return 'fall';
return 'off';
}
var season = detectSeason();
if (season === 'off') return;
var leafColors = ['#f0b429', '#d97706', '#b45309', '#9a3412', '#c2410c'];
var maxPerCard = season === 'winter' ? 18 : 10;
var initialMin = season === 'winter' ? 3 : 2;
var initialMax = season === 'winter' ? 6 : 3;
var storageKey = 'season_pile_' + season + '_' + (window.location.pathname || '/');
function rand(min, max) {
return min + Math.random() * (max - min);
}
function makeLeafSVG() {
return (
'<svg viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">' +
'<path d="M19.5 3.5C12 4.2 6.8 8.4 5 15.2c-.3 1.1-.4 2.1-.3 3l-2 2.1a.9.9 0 0 0 1.2 1.3l2.1-2c1 .1 2 0 3.1-.3C15.9 17.5 20.1 12.2 20.7 4.7a1.1 1.1 0 0 0-1.2-1.2Z"/>' +
'</svg>'
);
}
function loadPileState() {
try {
var raw = localStorage.getItem(storageKey);
if (!raw) return {};
var parsed = JSON.parse(raw);
return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
} catch (e) {
return {};
}
}
function savePileState() {
var state = {};
cards.forEach(function (card, idx) {
var ledge = card.querySelector('.season-ledge');
state[idx] = ledge ? ledge.querySelectorAll('[data-falling="0"]').length : 0;
});
try {
localStorage.setItem(storageKey, JSON.stringify(state));
} catch (e) {}
}
var layer = document.createElement('div');
layer.className = 'season-layer season-layer--' + season;
layer.setAttribute('aria-hidden', 'true');
document.body.insertBefore(layer, document.body.firstChild);
var ambientCount = season === 'winter' ? 42 : 13;
for (var i = 0; i < ambientCount; i++) {
var el = document.createElement('span');
if (season === 'winter') {
var depth = i % 3;
el.className = 'season-flake season-flake--d' + depth;
var size = depth === 0 ? rand(2.5, 4.0) : depth === 1 ? rand(4.5, 7.0) : rand(7.5, 11.5);
var dur = depth === 0 ? rand(18, 28) : depth === 1 ? rand(12, 18) : rand(8.5, 13);
var op = depth === 0 ? rand(0.45, 0.68) : depth === 1 ? rand(0.65, 0.90) : rand(0.55, 0.80);
el.style.left = rand(0, 100).toFixed(2) + 'vw';
el.style.width = size.toFixed(1) + 'px';
el.style.height = size.toFixed(1) + 'px';
el.style.opacity = op.toFixed(2);
el.style.setProperty('--fall-dur', dur.toFixed(2) + 's');
el.style.setProperty('--fall-delay', (-rand(0, dur)).toFixed(2) + 's');
el.style.setProperty('--drift-a', rand(-28, 28).toFixed(0) + 'px');
el.style.setProperty('--drift-b', rand(-55, 55).toFixed(0) + 'px');
el.style.setProperty('--drift-c', rand(-35, 65).toFixed(0) + 'px');
if (depth >= 1 && i % 4 === 0) {
var cSize = rand(12, 18);
el.style.width = cSize.toFixed(1) + 'px';
el.style.height = cSize.toFixed(1) + 'px';
el.className += ' season-flake--crystal';
el.innerHTML =
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">' +
'<path d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9L4.9 19.1"/>' +
'<path d="M9.5 5L12 7.5 14.5 5M9.5 19L12 16.5 14.5 19M5 9.5L7.5 12 5 14.5M19 9.5L16.5 12 19 14.5"/>' +
'</svg>';
}
} else {
el.className = 'season-leaf';
el.style.left = rand(0, 100).toFixed(2) + 'vw';
el.style.setProperty('--fall-dur', rand(14, 26).toFixed(2) + 's');
el.style.setProperty('--fall-delay', (-rand(0, 24)).toFixed(2) + 's');
el.style.setProperty('--drift-x', rand(-60, 60).toFixed(0) + 'px');
el.style.width = rand(18, 28).toFixed(1) + 'px';
el.style.opacity = rand(0.52, 0.82).toFixed(2);
el.style.color = leafColors[i % leafColors.length];
el.style.setProperty('--spin-end', rand(180, 540).toFixed(0) + 'deg');
el.innerHTML = makeLeafSVG();
}
layer.appendChild(el);
}
var cardContainerSelector = '.hero-panel, .card, .skills-box, .post-item, .contact-card, .contact-form-wrap';
var cards = Array.prototype.filter.call(
document.querySelectorAll(cardContainerSelector + ', .btn'),
function (el) {
if (el.classList.contains('btn')) {
return !el.closest(cardContainerSelector);
}
return true;
}
);
var settledPool = [];
var savedState = loadPileState();
function isButtonEl(el) {
return el.classList && el.classList.contains('btn');
}
function getMaxFor(el) {
if (isButtonEl(el)) return season === 'winter' ? 6 : 4;
return maxPerCard;
}
function getLedge(card) {
var ledge = card.querySelector('.season-ledge');
if (!ledge) {
ledge = document.createElement('div');
ledge.className = 'season-ledge';
ledge.setAttribute('aria-hidden', 'true');
card.appendChild(ledge);
}
return ledge;
}
function addLedgePiece(card, stackDepth) {
var ledge = getLedge(card);
var cap = getMaxFor(card);
if (ledge.querySelectorAll('[data-falling="0"]').length >= cap) return;
var isBtn = isButtonEl(card);
var piece = document.createElement('span');
piece.className = season === 'winter' ? 'ledge-snow' : 'ledge-leaf';
piece.style.left = (isBtn ? rand(10, 82) : rand(4, 92)).toFixed(1) + '%';
if (season === 'winter') {
var growth = Math.min(1, stackDepth / cap);
var w = isBtn ? (rand(12, 22) + growth * 8) : (rand(22, 54) + growth * 22);
var h = isBtn ? (rand(4, 7) + growth * 3.5) : (rand(6, 11) + growth * 6);
piece.style.width = w.toFixed(0) + 'px';
piece.style.height = h.toFixed(1) + 'px';
piece.style.top = (-h * 0.52 - growth * (isBtn ? 2 : 3.5)).toFixed(1) + 'px';
piece.style.borderRadius =
rand(42, 62).toFixed(0) + '% ' + rand(42, 62).toFixed(0) + '% ' +
rand(26, 40).toFixed(0) + '% ' + rand(26, 40).toFixed(0) + '% / ' +
'76% 76% 24% 24%';
} else {
var lw = isBtn ? rand(14, 19) : rand(18, 28);
piece.style.width = lw.toFixed(0) + 'px';
var lift = Math.min(isBtn ? 3 : 6, stackDepth * 0.7);
piece.style.top = (-lw * 0.45 - lift).toFixed(1) + 'px';
piece.style.color = leafColors[Math.floor(Math.random() * leafColors.length)];
piece.style.transform = 'rotate(' + rand(-42, 42).toFixed(0) + 'deg)';
piece.innerHTML = makeLeafSVG();
}
piece.dataset.falling = '0';
ledge.appendChild(piece);
settledPool.push({ el: piece, card: card });
}
cards.forEach(function (card, idx) {
var cap = getMaxFor(card);
var isBtn = isButtonEl(card);
var savedCount = typeof savedState[idx] === 'number' ? savedState[idx] : null;
var defaultSeed = isBtn ? Math.floor(rand(1, 3)) : Math.floor(rand(initialMin, initialMax + 1));
var count = savedCount !== null ? Math.min(cap, Math.max(0, savedCount)) : defaultSeed;
for (var j = 0; j < count; j++) {
addLedgePiece(card, j);
}
});
savePileState();
var lastScrollTime = Date.now();
setInterval(function () {
if (document.hidden) return;
if (Date.now() - lastScrollTime < 2200) return;
var vh = window.innerHeight || 800;
var changed = false;
cards.forEach(function (card) {
var rect = card.getBoundingClientRect();
var isVisible = rect.bottom > -120 && rect.top < vh + 120;
if (isVisible || Math.random() < 0.3) {
var ledge = getLedge(card);
var activeCount = ledge.querySelectorAll('[data-falling="0"]').length;
if (activeCount < getMaxFor(card)) {
addLedgePiece(card, activeCount);
changed = true;
}
}
});
if (changed) savePileState();
}, season === 'winter' ? 3600 : 4800);
var lastY = window.scrollY || 0;
function dropItem(entry) {
var el = entry.el;
if (el.dataset.falling === '1') return;
el.dataset.falling = '1';
var driftX = rand(-28, 28).toFixed(0);
var cardH = entry.card.offsetHeight || 180;
var maxDrop = Math.max(36, Math.min(96, cardH * 0.45));
var dropY = rand(28, maxDrop).toFixed(0);
var spin = rand(-80, 80).toFixed(0);
var dur = rand(0.75, 1.25).toFixed(2);
el.style.transition = 'transform ' + dur + 's cubic-bezier(0.25, 0.46, 0.45, 0.94), opacity ' + dur + 's ease-in';
el.style.transform = 'translate3d(' + driftX + 'px, ' + dropY + 'px, 0) rotate(' + spin + 'deg)';
el.style.opacity = '0';
setTimeout(function () {
if (el.parentNode) el.parentNode.removeChild(el);
}, parseFloat(dur) * 1000 + 60);
}
function onScroll() {
lastScrollTime = Date.now();
var y = window.scrollY || 0;
var delta = y - lastY;
lastY = y;
var speed = Math.abs(delta);
if (speed < 2) return;
var vh = window.innerHeight || 800;
var chance = Math.min(0.6, 0.08 + speed / 140);
var remaining = [];
var dropped = false;
for (var i = 0; i < settledPool.length; i++) {
var entry = settledPool[i];
if (!entry.el.isConnected || entry.el.dataset.falling === '1') continue;
var rect = entry.card.getBoundingClientRect();
var nearViewport = rect.bottom > -80 && rect.top < vh + 80;
if (nearViewport && Math.random() < chance) {
dropItem(entry);
dropped = true;
} else {
remaining.push(entry);
}
}
settledPool = remaining;
if (dropped) savePileState();
}
var ticking = false;
window.addEventListener('scroll', function () {
if (!ticking) {
ticking = true;
window.requestAnimationFrame(function () {
onScroll();
ticking = false;
});
}
}, { passive: true });
})();