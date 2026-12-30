(function () {
var mainScript = document.currentScript || document.querySelector('script[src*="main.js"]');
var baseUrl = (mainScript && mainScript.getAttribute('data-baseurl')) || '';
var gtmId = ((mainScript && mainScript.getAttribute('data-gtm-id')) || '').trim();
var gtmLoaded = false;
var visitorKeys = ['sr_visitor_id', 'sr_visit_count', 'sr_first_seen'];
function generateVisitorId() {
if (window.crypto && typeof window.crypto.randomUUID === 'function') {
return window.crypto.randomUUID();
}
if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
var bytes = new Uint8Array(16);
window.crypto.getRandomValues(bytes);
bytes[6] = (bytes[6] & 15) | 64;
bytes[8] = (bytes[8] & 63) | 128;
var hex = Array.prototype.map.call(bytes, function (b) {
return ('0' + b.toString(16)).slice(-2);
}).join('');
return hex.slice(0, 8) + '-' + hex.slice(8, 12) + '-' + hex.slice(12, 16) + '-' + hex.slice(16, 20) + '-' + hex.slice(20);
}
return 'v-' + Date.now().toString(36);
}
function ensureDataLayer() {
window.dataLayer = window.dataLayer || [];
if (typeof window.gtag !== 'function') {
window.gtag = function () {
window.dataLayer.push(arguments);
};
}
return window.dataLayer;
}
function pushEvent(payload) {
if (getCookieChoice() !== 'accepted') return;
ensureDataLayer().push(payload);
}
function clearVisitorState() {
visitorKeys.forEach(function (k) {
try { localStorage.removeItem(k); } catch (e) {}
});
try { sessionStorage.removeItem('sr_session_active'); } catch (e) {}
}
function logVisitorState() {
var visitorId = null;
var firstSeen = null;
var visitCount = 1;
var isNew = true;
var sessionActive = false;
try {
visitorId = localStorage.getItem('sr_visitor_id');
firstSeen = localStorage.getItem('sr_first_seen');
var storedCount = parseInt(localStorage.getItem('sr_visit_count'), 10);
sessionActive = sessionStorage.getItem('sr_session_active') === '1';
if (visitorId && !isNaN(storedCount) && storedCount >= 1) {
if (sessionActive) {
visitCount = storedCount;
isNew = storedCount === 1;
} else {
visitCount = storedCount + 1;
isNew = false;
localStorage.setItem('sr_visit_count', String(visitCount));
}
} else {
visitorId = generateVisitorId();
firstSeen = new Date().toISOString();
visitCount = 1;
isNew = true;
localStorage.setItem('sr_visitor_id', visitorId);
localStorage.setItem('sr_first_seen', firstSeen);
localStorage.setItem('sr_visit_count', '1');
}
sessionStorage.setItem('sr_session_active', '1');
} catch (e) {
return;
}
pushEvent({
event: 'visitor_logged',
visitor_type: isNew ? 'new' : 'returning',
visitor_id: visitorId,
visit_count: visitCount,
first_seen: firstSeen,
page_path: window.location.pathname,
page_title: document.title,
referrer: document.referrer || '(direct)'
});
}
function loadGtm() {
if (gtmLoaded || !/^GTM-[A-Z0-9]+$/.test(gtmId)) return;
gtmLoaded = true;
var dl = ensureDataLayer();
dl.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
window.gtag('js', new Date());
var s = document.createElement('script');
s.async = true;
s.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(gtmId);
document.head.appendChild(s);
logVisitorState();
}
var brandLink = document.querySelector('.brand');
var isHome = window.location.pathname === (baseUrl + '/') || window.location.pathname === (baseUrl + '/index.html') || window.location.pathname === '/';
if (brandLink && isHome) {
var eggClicks = 0;
var eggResetTimer = null;
var toastTimer = null;
var toastEl = null;
function showEggToast(msg) {
if (!toastEl) {
toastEl = document.createElement('div');
toastEl.className = 'egg-toast';
toastEl.setAttribute('role', 'status');
toastEl.setAttribute('aria-live', 'polite');
document.body.appendChild(toastEl);
}
toastEl.textContent = msg;
toastEl.classList.add('is-visible');
clearTimeout(toastTimer);
toastTimer = setTimeout(function () {
toastEl.classList.remove('is-visible');
}, 1600);
}
brandLink.addEventListener('click', function (e) {
e.preventDefault();
eggClicks++;
clearTimeout(eggResetTimer);
eggResetTimer = setTimeout(function () {
eggClicks = 0;
}, 1800);
if (eggClicks >= 7) {
eggClicks = 0;
clearTimeout(eggResetTimer);
showEggToast('Opening Mi-Zynyx...');
setTimeout(function () {
window.location.assign(baseUrl + '/minigames/');
}, 280);
} else if (eggClicks >= 3) {
var remaining = 7 - eggClicks;
showEggToast(remaining === 1 ? '1 tap away from a secret...' : remaining + ' taps away from a secret...');
}
});
}
function loadAmbientScript(src) {
var s = document.createElement('script');
s.src = src;
s.defer = true;
document.body.appendChild(s);
}
function loadAmbient() {
loadAmbientScript(baseUrl + '/assets/js/everest-3d.js');
loadAmbientScript(baseUrl + '/assets/js/bats.js');
loadAmbientScript(baseUrl + '/assets/js/seasons.js');
}
if ('requestIdleCallback' in window) {
window.requestIdleCallback(loadAmbient, { timeout: 1200 });
} else {
setTimeout(loadAmbient, 200);
}
document.querySelectorAll('img:not([loading])').forEach(function (img) {
img.setAttribute('loading', 'lazy');
img.setAttribute('decoding', 'async');
});
document.querySelectorAll('iframe:not([loading])').forEach(function (frame) {
frame.setAttribute('loading', 'lazy');
});
var revealTargets = document.querySelectorAll(
'.section .section-header, .section .card, .section .skills-box, .section .post-item, .section .contact-card, .section .contact-form-wrap'
);
var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (revealTargets.length > 0 && 'IntersectionObserver' in window && !prefersReduced) {
var observer = new IntersectionObserver(
function (entries, obs) {
entries.forEach(function (entry) {
if (entry.isIntersecting) {
entry.target.classList.add('is-visible');
obs.unobserve(entry.target);
}
});
},
{ rootMargin: '120px 0px', threshold: 0.05 }
);
revealTargets.forEach(function (el) {
el.classList.add('reveal-item');
observer.observe(el);
});
}
var cookieBanner = document.getElementById('cookie-banner');
var acceptCookiesBtn = document.getElementById('cookie-accept');
var declineCookiesBtn = document.getElementById('cookie-decline');
var cookieSettingsBtn = document.getElementById('cookie-settings');
var cookieKey = 'cookie_consent';
function getCookieChoice() {
try {
return localStorage.getItem(cookieKey);
} catch (e) {
return null;
}
}
function setCookieChoice(value) {
try {
localStorage.setItem(cookieKey, value);
} catch (e) {}
if (cookieBanner) {
cookieBanner.hidden = true;
}
syncPwaWithConsent(value);
}
function syncPwaWithConsent(choice) {
if (choice === 'accepted') {
loadGtm();
if ('serviceWorker' in navigator) {
navigator.serviceWorker.register(baseUrl + '/sw.js', { scope: baseUrl + '/' }).catch(function () {});
}
} else if (choice === 'declined') {
clearVisitorState();
if ('serviceWorker' in navigator) {
navigator.serviceWorker.getRegistrations().then(function (regs) {
regs.forEach(function (reg) { reg.unregister(); });
}).catch(function () {});
}
if ('caches' in window) {
caches.keys().then(function (keys) {
keys.forEach(function (k) {
if (k.indexOf('soragh-pwa-') === 0) caches.delete(k);
});
}).catch(function () {});
}
}
}
var initialCookieChoice = getCookieChoice();
if (cookieBanner && !initialCookieChoice) {
cookieBanner.hidden = false;
} else if (initialCookieChoice === 'accepted') {
syncPwaWithConsent('accepted');
}
if (acceptCookiesBtn) {
acceptCookiesBtn.addEventListener('click', function () {
setCookieChoice('accepted');
});
}
if (declineCookiesBtn) {
declineCookiesBtn.addEventListener('click', function () {
setCookieChoice('declined');
});
}
if (cookieSettingsBtn && cookieBanner) {
cookieSettingsBtn.addEventListener('click', function () {
cookieBanner.hidden = false;
});
}
var navToggle = document.getElementById('nav-toggle');
var nav = document.getElementById('primary-nav');
if (navToggle && nav) {
navToggle.addEventListener('click', function () {
var isOpen = nav.classList.toggle('is-open');
navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
});
nav.querySelectorAll('a').forEach(function (link) {
link.addEventListener('click', function () {
nav.classList.remove('is-open');
navToggle.setAttribute('aria-expanded', 'false');
});
});
}
document.querySelectorAll('[data-carousel]').forEach(function (carousel) {
var slides = carousel.querySelectorAll('.carousel-slide');
var dots = carousel.querySelectorAll('[data-carousel-dot]');
var prevBtn = carousel.querySelector('[data-carousel-prev]');
var nextBtn = carousel.querySelector('[data-carousel-next]');
var intervalMs = parseInt(carousel.getAttribute('data-interval'), 10) || 6500;
var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var index = 0;
var timer = null;
if (slides.length <= 1) return;
function goTo(nextIndex) {
index = (nextIndex + slides.length) % slides.length;
slides.forEach(function (slide, i) {
var active = i === index;
slide.classList.toggle('is-active', active);
slide.setAttribute('aria-hidden', active ? 'false' : 'true');
});
dots.forEach(function (dot, i) {
var active = i === index;
dot.classList.toggle('is-active', active);
dot.setAttribute('aria-selected', active ? 'true' : 'false');
});
}
function stopAuto() {
if (timer) {
clearInterval(timer);
timer = null;
}
}
function startAuto() {
if (reducedMotion) return;
stopAuto();
timer = setInterval(function () {
goTo(index + 1);
}, intervalMs);
}
if (prevBtn) {
prevBtn.addEventListener('click', function () {
goTo(index - 1);
startAuto();
});
}
if (nextBtn) {
nextBtn.addEventListener('click', function () {
goTo(index + 1);
startAuto();
});
}
dots.forEach(function (dot) {
dot.addEventListener('click', function () {
var target = parseInt(dot.getAttribute('data-carousel-dot'), 10);
if (!isNaN(target)) {
goTo(target);
startAuto();
}
});
});
carousel.addEventListener('mouseenter', stopAuto);
carousel.addEventListener('mouseleave', startAuto);
carousel.addEventListener('focusin', stopAuto);
carousel.addEventListener('focusout', startAuto);
startAuto();
});
var inquirySelect = document.getElementById('inquiry_type');
document.querySelectorAll('a[href*="cal.com/"]').forEach(function (el) {
el.addEventListener('click', function () {
pushEvent({ event: 'lead_booking_click', link_url: el.getAttribute('href') });
});
});
document.querySelectorAll('[data-inquiry]').forEach(function (el) {
el.addEventListener('click', function () {
if (inquirySelect) {
var value = el.getAttribute('data-inquiry');
for (var i = 0; i < inquirySelect.options.length; i++) {
if (inquirySelect.options[i].value === value) {
inquirySelect.selectedIndex = i;
break;
}
}
}
});
});
var messageInput = document.getElementById('message');
var charCounter = document.getElementById('char-counter');
var maxMessageLength = 8000;
function updateMessageField() {
if (!messageInput) return;
if (messageInput.value.length > maxMessageLength) {
messageInput.value = messageInput.value.slice(0, maxMessageLength);
}
messageInput.style.height = 'auto';
messageInput.style.height = messageInput.scrollHeight + 'px';
if (charCounter) {
var len = messageInput.value.length;
charCounter.textContent = len.toLocaleString() + ' / ' + maxMessageLength.toLocaleString();
charCounter.classList.toggle('is-near-limit', len >= maxMessageLength * 0.9 && len < maxMessageLength);
charCounter.classList.toggle('is-at-limit', len >= maxMessageLength);
}
}
if (messageInput) {
messageInput.addEventListener('input', updateMessageField);
updateMessageField();
}
var form = document.getElementById('contact-form');
var status = document.getElementById('form-status');
if (form && status) {
form.addEventListener('reset', function () {
setTimeout(updateMessageField, 0);
});
form.addEventListener('submit', function (event) {
var endpoint = (form.getAttribute('action') || '').trim();
if (endpoint.indexOf('https://formspree.io/') !== 0) {
event.preventDefault();
status.className = 'form-status is-error';
status.textContent = 'Form endpoint is temporarily unavailable. Please use the email or booking links.';
return;
}
event.preventDefault();
var submitBtn = form.querySelector('button[type="submit"]');
if (submitBtn) submitBtn.disabled = true;
status.className = 'form-status';
status.textContent = 'Sending message...';
fetch(endpoint, {
method: 'POST',
body: new FormData(form),
headers: { Accept: 'application/json' }
})
.then(function (response) {
if (response.ok) {
var selectedInquiry = inquirySelect ? inquirySelect.value : 'unknown';
form.reset();
pushEvent({ event: 'lead_form_submit', inquiry_type: selectedInquiry });
status.className = 'form-status is-success';
status.textContent = 'Thanks for reaching out! I will get back to you within 1–2 business days.';
} else {
status.className = 'form-status is-error';
status.textContent = 'Something went wrong sending your message. Please try emailing me directly.';
}
})
.catch(function () {
status.className = 'form-status is-error';
status.textContent = 'Network error. Please try emailing me directly.';
})
.finally(function () {
if (submitBtn) submitBtn.disabled = false;
});
});
}
})();