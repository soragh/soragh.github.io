(function () {
var canvas = document.getElementById('everest-3d');
if (!canvas) return;
var prefersReducedMotion =
window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (prefersReducedMotion) return;
var gl = canvas.getContext('webgl', { antialias: true, alpha: false }) ||
canvas.getContext('experimental-webgl', { antialias: true, alpha: false });
if (!gl) return;
var vsSource = [
'attribute vec2 aGrid;',
'uniform mat4 uMVP;',
'uniform float uPointSize;',
'varying float vHeight;',
'varying vec3 vWorldPos;',
'',
'float hash(vec2 p) {',
' return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);',
'}',
'',
'float noise(vec2 p) {',
' vec2 i = floor(p);',
' vec2 f = fract(p);',
' f = f * f * (3.0 - 2.0 * f);',
' float a = hash(i);',
' float b = hash(i + vec2(1.0, 0.0));',
' float c = hash(i + vec2(0.0, 1.0));',
' float d = hash(i + vec2(1.0, 1.0));',
' return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);',
'}',
'',
'float ridgedFbm(vec2 p) {',
' float v = 0.0;',
' float amp = 0.56;',
' for (int i = 0; i < 4; i++) {',
' float n = 1.0 - abs(noise(p) * 2.0 - 1.0);',
' v += n * n * amp;',
' p = p * 2.05 + vec2(1.7, 9.2);',
' amp *= 0.48;',
' }',
' return v;',
'}',
'',
'float getHeight(vec2 xz) {',
' float dist = length(xz);',
' float angle = atan(xz.y, xz.x);',
' // Proportional Himalayan massif: wide natural slopes, unclipped summit',
' float ridgeArms = 0.78 + 0.22 * cos(angle * 3.0 + 0.5) + 0.14 * sin(angle * 5.0 - 0.7);',
' float peak = exp(-dist * dist * 0.26) * 2.08 * ridgeArms;',
' float shoulder1 = exp(-length(xz - vec2(2.35, 1.15)) * 0.92) * 1.15;',
' float shoulder2 = exp(-length(xz - vec2(-2.45, -1.0)) * 0.88) * 1.08;',
' float shoulder3 = exp(-length(xz - vec2(0.55, -2.55)) * 0.95) * 0.98;',
' float flankLeft = exp(-length(xz - vec2(-3.8, 1.35)) * 0.82) * 0.82;',
' float flankRight = exp(-length(xz - vec2(3.9, -1.2)) * 0.80) * 0.80;',
' float detail = ridgedFbm(xz * 0.95 + vec2(2.4, -1.1)) * (0.48 + peak * 0.36);',
' float rim = 1.0 - smoothstep(4.6, 6.2, dist);',
' return (peak + shoulder1 + shoulder2 + shoulder3 + flankLeft + flankRight + detail * 0.64) * rim;',
'}',
'',
'void main() {',
' float h = getHeight(aGrid);',
' vec3 pos = vec3(aGrid.x, h - 0.52, aGrid.y);',
' vHeight = h;',
' vWorldPos = pos;',
' gl_Position = uMVP * vec4(pos, 1.0);',
' gl_PointSize = uPointSize * (0.72 + smoothstep(0.45, 1.65, h) * 1.25);',
'}'
].join('\n');
var fsLineSource = [
'precision mediump float;',
'uniform vec3 uCameraPos;',
'varying float vHeight;',
'varying vec3 vWorldPos;',
'',
'void main() {',
' float normH = clamp(vHeight / 2.35, 0.0, 1.0);',
' // Dark Knight ramp: gunmetal slate -> tactical amber gold -> crisp summit white',
' vec3 lowCol = vec3(0.24, 0.28, 0.34);',
' vec3 midCol = vec3(0.94, 0.70, 0.16);',
' vec3 highCol = vec3(0.98, 0.96, 0.90);',
' vec3 col = mix(lowCol, midCol, smoothstep(0.05, 0.48, normH));',
' col = mix(col, highCol, smoothstep(0.48, 0.92, normH));',
'',
' // Subtle topographic elevation contour pulse',
' float contour = smoothstep(0.84, 0.98, abs(sin(vHeight * 16.0)));',
' col += vec3(0.55, 0.42, 0.16) * contour * 0.48;',
'',
' // Wider distance fade so the full range stays crisp edge-to-edge',
' float camDist = length(vWorldPos - uCameraPos);',
' float distFade = 1.0 - smoothstep(6.2, 13.5, camDist);',
' float alpha = clamp((0.32 + normH * 0.68) * distFade, 0.0, 1.0);',
' gl_FragColor = vec4(col, alpha);',
'}'
].join('\n');
var fsPointSource = [
'precision mediump float;',
'uniform vec3 uCameraPos;',
'varying float vHeight;',
'varying vec3 vWorldPos;',
'',
'void main() {',
' vec2 p = gl_PointCoord - vec2(0.5);',
' float d = length(p);',
' if (d > 0.5) discard;',
' float normH = clamp(vHeight / 2.35, 0.0, 1.0);',
' float camDist = length(vWorldPos - uCameraPos);',
' float distFade = 1.0 - smoothstep(6.2, 13.0, camDist);',
' float glow = smoothstep(0.5, 0.0, d);',
' vec3 col = mix(vec3(0.94, 0.70, 0.16), vec3(0.99, 0.97, 0.90), smoothstep(0.45, 0.95, normH));',
' float alpha = glow * smoothstep(0.22, 0.9, normH) * distFade * 0.88;',
' gl_FragColor = vec4(col, alpha);',
'}'
].join('\n');
function compileShader(type, src) {
var s = gl.createShader(type);
gl.shaderSource(s, src);
gl.compileShader(s);
if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
console.error('Everest3D shader error:', gl.getShaderInfoLog(s));
return null;
}
return s;
}
function createProg(vsSrc, fsSrc) {
var vs = compileShader(gl.VERTEX_SHADER, vsSrc);
var fs = compileShader(gl.FRAGMENT_SHADER, fsSrc);
if (!vs || !fs) return null;
var p = gl.createProgram();
gl.attachShader(p, vs);
gl.attachShader(p, fs);
gl.linkProgram(p);
if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
console.error('Everest3D link error:', gl.getProgramInfoLog(p));
return null;
}
return p;
}
var lineProg = createProg(vsSource, fsLineSource);
var pointProg = createProg(vsSource, fsPointSource);
if (!lineProg || !pointProg) return;
var N = 48;
var size = 11.8;
var verts = [];
var lineIndices = [];
for (var z = 0; z <= N; z++) {
for (var x = 0; x <= N; x++) {
verts.push((x / N - 0.5) * size, (z / N - 0.5) * size);
}
}
for (var rz = 0; rz <= N; rz++) {
for (var rx = 0; rx <= N; rx++) {
var i = rz * (N + 1) + rx;
if (rx < N) lineIndices.push(i, i + 1);
if (rz < N) lineIndices.push(i, i + (N + 1));
if (rx < N && rz < N) {
lineIndices.push(i, i + (N + 1) + 1);
}
}
}
var vBuf = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, vBuf);
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
var iBuf = gl.createBuffer();
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, iBuf);
gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(lineIndices), gl.STATIC_DRAW);
var vertexCount = (N + 1) * (N + 1);
function perspective(fovy, aspect, near, far) {
var f = 1.0 / Math.tan(fovy / 2);
var nf = 1 / (near - far);
return new Float32Array([
f / aspect, 0, 0, 0,
0, f, 0, 0,
0, 0, (far + near) * nf, -1,
0, 0, (2 * far * near) * nf, 0
]);
}
function normalize(v) {
var l = Math.hypot(v[0], v[1], v[2]) || 1;
return [v[0] / l, v[1] / l, v[2] / l];
}
function cross(a, b) {
return [
a[1] * b[2] - a[2] * b[1],
a[2] * b[0] - a[0] * b[2],
a[0] * b[1] - a[1] * b[0]
];
}
function dot(a, b) {
return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}
function lookAt(eye, center, up) {
var z = normalize([eye[0] - center[0], eye[1] - center[1], eye[2] - center[2]]);
var x = normalize(cross(up, z));
var y = cross(z, x);
return new Float32Array([
x[0], y[0], z[0], 0,
x[1], y[1], z[1], 0,
x[2], y[2], z[2], 0,
-dot(x, eye), -dot(y, eye), -dot(z, eye), 1
]);
}
function multiply(a, b) {
var out = new Float32Array(16);
for (var col = 0; col < 4; col++) {
for (var row = 0; row < 4; row++) {
out[col * 4 + row] =
a[row] * b[col * 4] +
a[4 + row] * b[col * 4 + 1] +
a[8 + row] * b[col * 4 + 2] +
a[12 + row] * b[col * 4 + 3];
}
}
return out;
}
var lineLocs = {
aGrid: gl.getAttribLocation(lineProg, 'aGrid'),
uMVP: gl.getUniformLocation(lineProg, 'uMVP'),
uCameraPos: gl.getUniformLocation(lineProg, 'uCameraPos'),
uPointSize: gl.getUniformLocation(lineProg, 'uPointSize')
};
var pointLocs = {
aGrid: gl.getAttribLocation(pointProg, 'aGrid'),
uMVP: gl.getUniformLocation(pointProg, 'uMVP'),
uCameraPos: gl.getUniformLocation(pointProg, 'uCameraPos'),
uPointSize: gl.getUniformLocation(pointProg, 'uPointSize')
};
function resize() {
var rect = canvas.getBoundingClientRect();
var dpr = Math.min(window.devicePixelRatio || 1, 2);
var w = Math.max(1, Math.floor((rect.width || window.innerWidth) * dpr));
var h = Math.max(1, Math.floor((rect.height || 590) * dpr));
if (canvas.width !== w || canvas.height !== h) {
canvas.width = w;
canvas.height = h;
gl.viewport(0, 0, w, h);
}
}
var startTime = performance.now();
var rafId = null;
function render(now) {
resize();
var elapsed = (now - startTime) * 0.001;
var angle = elapsed * ((Math.PI * 2) / 26.0);
var radius = 4.15;
var camY = 1.88 + Math.sin(elapsed * 0.14) * 0.14;
var eye = [Math.cos(angle) * radius, camY, Math.sin(angle) * radius];
var center = [0.0, 0.78, 0.0];
var proj = perspective(Math.PI / 3.3, canvas.width / canvas.height, 0.1, 30.0);
var view = lookAt(eye, center, [0, 1, 0]);
var mvp = multiply(proj, view);
gl.clearColor(0.027, 0.031, 0.039, 1.0);
gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_TEST);
gl.enable(gl.BLEND);
gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
gl.disable(gl.DEPTH_TEST);
gl.bindBuffer(gl.ARRAY_BUFFER, vBuf);
gl.useProgram(lineProg);
gl.enableVertexAttribArray(lineLocs.aGrid);
gl.vertexAttribPointer(lineLocs.aGrid, 2, gl.FLOAT, false, 0, 0);
gl.uniformMatrix4fv(lineLocs.uMVP, false, mvp);
gl.uniform3f(lineLocs.uCameraPos, eye[0], eye[1], eye[2]);
gl.uniform1f(lineLocs.uPointSize, 1.0);
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, iBuf);
gl.drawElements(gl.LINES, lineIndices.length, gl.UNSIGNED_SHORT, 0);
gl.useProgram(pointProg);
gl.enableVertexAttribArray(pointLocs.aGrid);
gl.vertexAttribPointer(pointLocs.aGrid, 2, gl.FLOAT, false, 0, 0);
gl.uniformMatrix4fv(pointLocs.uMVP, false, mvp);
gl.uniform3f(pointLocs.uCameraPos, eye[0], eye[1], eye[2]);
var dpr = Math.min(window.devicePixelRatio || 1, 2);
gl.uniform1f(pointLocs.uPointSize, 3.1 * dpr);
gl.drawArrays(gl.POINTS, 0, vertexCount);
rafId = window.requestAnimationFrame(render);
}
canvas.classList.add('is-ready');
rafId = window.requestAnimationFrame(render);
document.addEventListener('visibilitychange', function () {
if (document.hidden && rafId !== null) {
window.cancelAnimationFrame(rafId);
rafId = null;
} else if (!document.hidden && rafId === null) {
rafId = window.requestAnimationFrame(render);
}
});
window.addEventListener('resize', resize);
})();