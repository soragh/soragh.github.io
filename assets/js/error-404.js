(function () {
var card = document.getElementById('error-card');
if (!card) return;
var path = window.location.pathname || '/unknown';
var missingEl = document.getElementById('missing-path');
var termPathEl = document.getElementById('term-path');
if (missingEl) missingEl.textContent = path;
if (termPathEl) termPathEl.textContent = path;
var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reduced) {
card.addEventListener('pointermove', function (e) {
var r = card.getBoundingClientRect();
var x = ((e.clientX - r.left) / r.width - 0.5) * 6;
var y = ((e.clientY - r.top) / r.height - 0.5) * -6;
card.style.transform = 'perspective(900px) rotateX(' + y.toFixed(2) + 'deg) rotateY(' + x.toFixed(2) + 'deg)';
});
card.addEventListener('pointerleave', function () {
card.style.transform = '';
});
}
var base = card.getAttribute('data-baseurl') || '';
var routes = new Map([
['home', base + '/'],
['services', base + '/#services'],
['work', base + '/#work'],
['capabilities', base + '/#capabilities'],
['writing', base + '/writing/'],
['contact', base + '/#contact'],
['terms', base + '/terms/']
]);
var form = document.getElementById('terminal-form');
var input = document.getElementById('terminal-cmd');
var log = document.getElementById('terminal-log');
function appendLine(text, cls) {
var p = document.createElement('p');
if (cls) p.className = cls;
p.textContent = text;
log.appendChild(p);
log.scrollTop = log.scrollHeight;
}
if (form && input && log) {
form.addEventListener('submit', function (e) {
e.preventDefault();
var raw = input.value.trim().slice(0, 64);
var cmd = raw.toLowerCase();
input.value = '';
if (!cmd) return;
appendLine('$ ' + raw, 'term-muted');
if (cmd === 'help' || cmd === 'ls') {
appendLine('commands: home, services, work, capabilities, writing, contact, terms, clear', 'term-ok');
} else if (cmd === 'clear') {
while (log.firstChild) log.removeChild(log.firstChild);
} else if (cmd === 'whoami') {
appendLine('Soragh Rimal — Backend Developer & Data Engineering Leader (London, UK)', 'term-ok');
} else if (routes.has(cmd)) {
appendLine('→ navigating to ' + cmd + '...', 'term-ok');
var dest = routes.get(cmd);
setTimeout(function () {
window.location.assign(dest);
}, 320);
} else {
appendLine('command not found: "' + cmd + '" — try "help"', 'term-warn');
}
});
}
})();