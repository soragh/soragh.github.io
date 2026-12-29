(function () {
var prefersReducedMotion =
window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (prefersReducedMotion) return;
var layer = document.createElement('div');
layer.className = 'bat-layer';
layer.setAttribute('aria-hidden', 'true');
document.body.appendChild(layer);
function batSVG() {
return [
'<svg viewBox="0 0 120 60" fill="none" xmlns="http://www.w3.org/2000/svg">',
' <g stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round">',
' <!-- Skull & Ears -->',
' <path d="M56 22 L54 14 L58 19 M64 22 L66 14 L62 19"/>',
' <ellipse cx="60" cy="23" rx="4.2" ry="4.6" fill="currentColor" fill-opacity="0.14"/>',
' <circle cx="58.4" cy="22.8" r="0.9" fill="#060e11" stroke="none"/>',
' <circle cx="61.6" cy="22.8" r="0.9" fill="#060e11" stroke="none"/>',
' <!-- Spine & Ribcage -->',
' <path d="M60 28 L60 44"/>',
' <path d="M55.5 31 Q60 33.5 64.5 31 M55 34.5 Q60 37 65 34.5 M56.5 38 Q60 40 63.5 38"/>',
' <!-- Left Skeletal Wing -->',
' <g class="bat-wing bat-wing--left">',
' <path d="M55 29 L41 21 L24 14 L6 24"/>',
' <path d="M41 21 L35 34 M24 14 L24 34 M24 14 L15 30"/>',
' <path d="M55 35 Q45 31 35 34 Q29 31 24 34 Q19 29 15 30 Q10 25 6 24" stroke-opacity="0.55" stroke-width="1"/>',
' </g>',
' <!-- Right Skeletal Wing -->',
' <g class="bat-wing bat-wing--right">',
' <path d="M65 29 L79 21 L96 14 L114 24"/>',
' <path d="M79 21 L85 34 M96 14 L96 34 M96 14 L105 30"/>',
' <path d="M65 35 Q75 31 85 34 Q91 31 96 34 Q101 29 105 30 Q110 25 114 24" stroke-opacity="0.55" stroke-width="1"/>',
' </g>',
' </g>',
'</svg>'
].join('');
}
var configs = [
{ top: 14, size: 64, duration: 34, delay: -4, opacity: 0.56, dir: 'ltr', flap: 1.45 },
{ top: 32, size: 48, duration: 42, delay: -22, opacity: 0.46, dir: 'rtl', flap: 1.7 },
{ top: 52, size: 72, duration: 38, delay: -12, opacity: 0.40, dir: 'ltr', flap: 1.6 },
{ top: 68, size: 42, duration: 48, delay: -31, opacity: 0.48, dir: 'rtl', flap: 1.35 },
{ top: 24, size: 36, duration: 54, delay: -45, opacity: 0.44, dir: 'ltr', flap: 1.2 },
{ top: 82, size: 56, duration: 44, delay: -18, opacity: 0.42, dir: 'rtl', flap: 1.65 }
];
configs.forEach(function (cfg) {
var bat = document.createElement('div');
bat.className = 'skeletal-bat skeletal-bat--' + cfg.dir;
bat.style.top = cfg.top + 'vh';
bat.style.width = cfg.size + 'px';
bat.style.opacity = cfg.opacity;
bat.style.setProperty('--bat-duration', cfg.duration + 's');
bat.style.setProperty('--bat-delay', cfg.delay + 's');
bat.style.setProperty('--bat-flap', cfg.flap + 's');
bat.innerHTML = batSVG();
layer.appendChild(bat);
});
})();