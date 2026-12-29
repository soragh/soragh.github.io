(function () {
var loader = document.getElementById('site-loader');
if (!loader) return;
var done = false;
var conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
var isSlowConn = conn && (conn.effectiveType === 'slow-2g' || conn.effectiveType === '2g' || conn.effectiveType === '3g');
var delayMs = isSlowConn ? 0 : 450;
function hide() {
if (done) return;
done = true;
clearTimeout(showTimer);
if (!loader.hidden) {
loader.classList.add('is-hiding');
setTimeout(function () {
loader.hidden = true;
loader.classList.remove('is-hiding');
}, 320);
}
}
var showTimer = setTimeout(function () {
if (!done && document.readyState !== 'complete') {
loader.hidden = false;
}
}, delayMs);
if (document.readyState === 'complete') {
hide();
} else {
window.addEventListener('load', hide, { once: true });
}
setTimeout(hide, 8000);
})();