/* ==========================================================================
   School Zero — 3D Raycaster FPS Zombie Game Engine (Pure Canvas, Zero Deps)
   Set inside an abandoned night-time school building (hallways, lockers,
   classrooms, chalkboards, double exit doors).
   ========================================================================== */

(function () {
  var canvas = document.getElementById('game-canvas');
  var ctx = canvas.getContext('2d');
  var minimap = document.getElementById('minimap');
  var mctx = minimap.getContext('2d');

  // UI refs
  var startOverlay = document.getElementById('start-overlay');
  var gameoverOverlay = document.getElementById('gameover-overlay');
  var playBtn = document.getElementById('play-btn');
  var retryBtn = document.getElementById('retry-btn');
  var damageFlash = document.getElementById('damage-flash');
  var waveBanner = document.getElementById('wave-banner');
  var crosshair = document.getElementById('crosshair');

  var hudWave = document.getElementById('hud-wave');
  var hudLeft = document.getElementById('hud-left');
  var hudScore = document.getElementById('hud-score');
  var hudHp = document.getElementById('hud-hp');
  var hpFill = document.getElementById('hp-fill');
  var hudWeapon = document.getElementById('hud-weapon');
  var hudAmmo = document.getElementById('hud-ammo');
  var hudReload = document.getElementById('hud-reload');
  var finalWave = document.getElementById('final-wave');
  var finalKills = document.getElementById('final-kills');
  var finalScore = document.getElementById('final-score');
  var touchControls = document.getElementById('touch-controls');
  var joyZone = document.getElementById('joy-zone');
  var joyKnob = document.getElementById('joy-knob');
  var lookZone = document.getElementById('look-zone');
  var touchFire = document.getElementById('touch-fire');
  var touchReload = document.getElementById('touch-reload');
  var touchSwitch = document.getElementById('touch-switch');

  var fpsShell = document.getElementById('fps-shell');
  var fsBtn = document.getElementById('fullscreen-btn');
  var overlayFsBtn = document.getElementById('overlay-fs-btn');

  var isTouchDevice =
    ('ontouchstart' in window) ||
    (navigator.maxTouchPoints > 0) ||
    (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  var touchMove = { x: 0, y: 0, id: null };
  var lookTouch = { id: null, lastX: 0 };
  var touchFiring = false;

  // Outdoor school campus yard (18 x 14) confined by perimeter chain-link fences
  // 0 = courtyard ground, 1 = school facade w/ lit windows, 2 = school brick wall w/ chalk window,
  // 3 = structural pillar / brick wing, 4 = school double entrance doors, 5 = perimeter chain-link fence
  var MAP = [
    [5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5],
    [5,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,5],
    [5,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,5],
    [5,0,0,3,1,2,1,4,4,1,2,1,3,0,0,0,0,5],
    [5,0,0,1,3,3,3,3,3,3,3,3,1,0,0,0,0,5],
    [5,0,0,2,3,3,3,3,3,3,3,3,2,0,0,0,0,5],
    [5,0,0,1,3,3,3,3,3,3,3,3,1,0,0,0,0,5],
    [5,0,0,3,1,2,1,4,4,1,2,1,3,0,0,0,0,5],
    [5,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,5],
    [5,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,5],
    [5,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,5],
    [5,0,0,3,0,0,0,0,0,0,0,0,3,0,0,0,0,5],
    [5,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,5],
    [5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5]
  ];
  var MAP_H = MAP.length;
  var MAP_W = MAP[0].length;

  var SPAWN_POINTS = [
    { x: 1.6, y: 1.8 }, { x: 16.2, y: 1.8 },
    { x: 1.6, y: 12.2 }, { x: 16.2, y: 12.2 },
    { x: 1.5, y: 6.5 }, { x: 16.5, y: 6.5 },
    { x: 8.5, y: 1.6 }, { x: 9.5, y: 12.4 }
  ];

  // Procedural offscreen school wall textures (64x64)
  function createTexture(drawFn) {
    var c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    var g = c.getContext('2d');
    drawFn(g);
    return c;
  }

  var TEX = {
    1: createTexture(function (g) {
      // School exterior brick facade with glowing/dark windows
      g.fillStyle = '#252124';
      g.fillRect(0, 0, 64, 64);
      for (var row = 0; row < 8; row++) {
        var offset = (row % 2) * 8;
        for (var col = -1; col < 5; col++) {
          g.fillStyle = ((row + col) % 3 === 0) ? '#322a2a' : '#2a2426';
          g.fillRect(col * 16 + offset + 1, row * 8 + 1, 14, 6);
        }
      }
      // Concrete cornice & sill
      g.fillStyle = '#3b424d';
      g.fillRect(0, 0, 64, 7);
      g.fillRect(0, 56, 64, 8);
      // School windows (one faintly lit amber, one dark)
      g.fillStyle = '#18222d';
      g.fillRect(7, 14, 21, 28);
      g.fillStyle = 'rgba(240, 180, 41, 0.34)';
      g.fillRect(36, 14, 21, 28);
      g.strokeStyle = '#475569';
      g.lineWidth = 2;
      g.strokeRect(7, 14, 21, 28);
      g.strokeRect(36, 14, 21, 28);
      g.beginPath();
      g.moveTo(17.5, 14); g.lineTo(17.5, 42);
      g.moveTo(7, 28); g.lineTo(28, 28);
      g.moveTo(46.5, 14); g.lineTo(46.5, 42);
      g.moveTo(36, 28); g.lineTo(57, 28);
      g.stroke();
    }),
    2: createTexture(function (g) {
      // School brick exterior with shuttered side window & drainpipe
      g.fillStyle = '#232024';
      g.fillRect(0, 0, 64, 64);
      for (var r = 0; r < 8; r++) {
        var o = (r % 2) * 8;
        for (var c = -1; c < 5; c++) {
          g.fillStyle = ((r + c) % 2 === 0) ? '#2f292c' : '#282327';
          g.fillRect(c * 16 + o + 1, r * 8 + 1, 14, 6);
        }
      }
      g.fillStyle = '#38404b';
      g.fillRect(0, 56, 64, 8);
      g.fillStyle = '#111820';
      g.fillRect(14, 14, 36, 26);
      g.strokeStyle = '#475569';
      g.lineWidth = 2;
      g.strokeRect(14, 14, 36, 26);
      // Metal drainpipe on left edge
      g.fillStyle = '#475569';
      g.fillRect(2, 0, 4, 64);
    }),
    3: createTexture(function (g) {
      // Concrete structural pillar / courtyard column
      g.fillStyle = '#2b313a';
      g.fillRect(0, 0, 64, 64);
      g.fillStyle = '#363e4a';
      g.fillRect(6, 0, 52, 64);
      g.fillStyle = '#20252d';
      g.fillRect(0, 52, 64, 12);
      g.fillStyle = 'rgba(240, 180, 41, 0.14)';
      g.fillRect(6, 6, 52, 3);
    }),
    4: createTexture(function (g) {
      // School main double entrance doors with glowing amber sign
      g.fillStyle = '#181e26';
      g.fillRect(0, 0, 64, 64);
      g.fillStyle = '#2a3542';
      g.fillRect(6, 16, 24, 48);
      g.fillRect(34, 16, 24, 48);
      g.fillStyle = '#243a44';
      g.fillRect(10, 22, 16, 14);
      g.fillRect(38, 22, 16, 14);
      g.fillStyle = '#9ca3af';
      g.fillRect(9, 44, 18, 3);
      g.fillRect(37, 44, 18, 3);
      g.fillStyle = '#f0b429';
      g.fillRect(16, 4, 32, 9);
      g.fillStyle = '#0a0d11';
      g.font = 'bold 6.5px monospace';
      g.fillText('SCHOOL', 19, 11);
    }),
    5: createTexture(function (g) {
      // Perimeter chain-link fence (transparent alpha shows night sky behind!)
      g.clearRect(0, 0, 64, 64);
      // Concrete curb base
      g.fillStyle = '#2c333c';
      g.fillRect(0, 54, 64, 10);
      g.fillStyle = '#3b4450';
      g.fillRect(0, 54, 64, 2);
      // Top & mid steel rails
      g.fillStyle = '#64748b';
      g.fillRect(0, 10, 64, 3);
      g.fillRect(0, 32, 64, 2);
      // Chain-link diagonal diamond mesh
      g.strokeStyle = 'rgba(148, 163, 184, 0.72)';
      g.lineWidth = 1.1;
      for (var d = -64; d < 128; d += 8) {
        g.beginPath();
        g.moveTo(d, 12);
        g.lineTo(d + 44, 54);
        g.stroke();
        g.beginPath();
        g.moveTo(d + 44, 12);
        g.lineTo(d, 54);
        g.stroke();
      }
      // Vertical steel fence posts
      g.fillStyle = '#738296';
      g.fillRect(0, 6, 4, 50);
      g.fillRect(60, 6, 4, 50);
      // Slight angled security rail tops
      g.fillStyle = '#94a3b8';
      g.fillRect(0, 4, 4, 3);
      g.fillRect(60, 4, 4, 3);
    })
  };

  // Weapons
  var WEAPONS = [
    {
      name: 'Pistol [1]',
      mag: 12,
      damage: 38,
      fireRate: 0.24,
      reloadTime: 1.05,
      spread: 0.025,
      pellets: 1,
      range: 14,
      recoil: 14
    },
    {
      name: 'Shotgun [2]',
      mag: 6,
      damage: 28,
      fireRate: 0.68,
      reloadTime: 1.55,
      spread: 0.14,
      pellets: 5,
      range: 8.5,
      recoil: 26
    }
  ];

  // Minimal procedural Web Audio SFX
  var audioCtx = null;
  function ensureAudio() {
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      try {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      } catch (e) {}
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(function () {});
    }
  }

  function playShot(isShotgun) {
    if (!audioCtx) return;
    var now = audioCtx.currentTime;
    var dur = isShotgun ? 0.3 : 0.14;
    var bufferSize = Math.floor(audioCtx.sampleRate * dur);
    var buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * (isShotgun ? 0.28 : 0.2)));
    }
    var src = audioCtx.createBufferSource();
    src.buffer = buffer;
    var filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(isShotgun ? 1100 : 2100, now);
    filter.frequency.exponentialRampToValueAtTime(110, now + dur);
    var gain = audioCtx.createGain();
    gain.gain.setValueAtTime(isShotgun ? 0.38 : 0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    src.start(now);

    // Low chest thump punch
    var punch = audioCtx.createOscillator();
    var pGain = audioCtx.createGain();
    punch.type = 'sine';
    punch.frequency.setValueAtTime(isShotgun ? 115 : 160, now);
    punch.frequency.exponentialRampToValueAtTime(34, now + (isShotgun ? 0.14 : 0.08));
    pGain.gain.setValueAtTime(isShotgun ? 0.32 : 0.16, now);
    pGain.gain.exponentialRampToValueAtTime(0.001, now + (isShotgun ? 0.16 : 0.09));
    punch.connect(pGain);
    pGain.connect(audioCtx.destination);
    punch.start(now);
    punch.stop(now + (isShotgun ? 0.17 : 0.1));
  }

  function playZombieGroan(intensity) {
    if (!audioCtx) return;
    var now = audioCtx.currentTime;
    var dur = 0.55 + Math.random() * 0.45;
    var baseFreq = 68 + Math.random() * 28;
    var osc1 = audioCtx.createOscillator();
    var osc2 = audioCtx.createOscillator();
    var filter = audioCtx.createBiquadFilter();
    var gain = audioCtx.createGain();

    osc1.type = 'sawtooth';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(baseFreq, now);
    osc1.frequency.linearRampToValueAtTime(baseFreq * 0.72, now + dur);
    osc2.frequency.setValueAtTime(baseFreq * 1.48, now);
    osc2.frequency.linearRampToValueAtTime(baseFreq * 0.92, now + dur);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(280 + Math.random() * 140, now);
    filter.frequency.linearRampToValueAtTime(160, now + dur);
    filter.Q.value = 3.2;

    var vol = Math.min(0.14, 0.05 + (intensity || 0.5) * 0.08);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.09);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + dur + 0.02);
    osc2.stop(now + dur + 0.02);
  }

  function playZombieHitSound() {
    if (!audioCtx) return;
    var now = audioCtx.currentTime;
    var osc = audioCtx.createOscillator();
    var gain = audioCtx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.16);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  function playTone(freq, dur, vol) {
    if (!audioCtx) return;
    var now = audioCtx.currentTime;
    var osc = audioCtx.createOscillator();
    var gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.45, now + dur);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + dur);
  }

  // Game state — player starts outside the main school entrance looking toward the building
  var state = 'start'; // start | playing | gameover
  var player = { x: 8.5, y: 10.6, angle: -Math.PI / 2, hp: 100, bob: 0 };
  var weaponIdx = 0;
  var ammo = [12, 6];
  var reloading = false;
  var reloadTimer = 0;
  var fireCooldown = 0;
  var muzzleTimer = 0;
  var recoilOffset = 0;
  var wave = 1;
  var score = 0;
  var kills = 0;
  var zombies = [];
  var pickups = [];
  var particles = [];
  var spawnQueue = 0;
  var spawnTimer = 0;
  var waveDelay = 0;
  var damageTimer = 0;
  var keys = {};
  var hitCooldown = 0;
  var groanTimer = 1.6;

  var zBuffer = new Float32Array(1280);

  function isWall(x, y) {
    var mx = Math.floor(x);
    var my = Math.floor(y);
    if (mx < 0 || my < 0 || mx >= MAP_W || my >= MAP_H) return true;
    return MAP[my][mx] > 0;
  }

  function resize() {
    if (!fpsShell) return;
    var rect = fpsShell.getBoundingClientRect();
    var w = Math.max(320, Math.min(Math.floor(rect.width || window.innerWidth), 1280));
    var h = Math.max(240, Math.min(Math.floor(rect.height || window.innerHeight), 720));
    canvas.width = w;
    canvas.height = h;
    if (zBuffer.length !== w) zBuffer = new Float32Array(w);
  }

  function isFullscreenActive() {
    return document.fullscreenElement === fpsShell ||
           document.webkitFullscreenElement === fpsShell ||
           (fpsShell && fpsShell.classList.contains('is-fullscreen'));
  }

  function updateFsLabels() {
    var active = isFullscreenActive();
    var label = active ? 'Exit Fullscreen' : 'Fullscreen';
    if (fsBtn) fsBtn.textContent = label;
    if (overlayFsBtn) overlayFsBtn.textContent = label;
  }

  function toggleFullscreen() {
    if (!fpsShell) return;
    if (isFullscreenActive()) {
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(function () {});
      } else if (document.webkitFullscreenElement && document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      }
      fpsShell.classList.remove('is-fullscreen');
    } else {
      if (fpsShell.requestFullscreen) {
        fpsShell.requestFullscreen().catch(function () {
          fpsShell.classList.add('is-fullscreen');
        });
      } else if (fpsShell.webkitRequestFullscreen) {
        fpsShell.webkitRequestFullscreen();
      } else {
        fpsShell.classList.add('is-fullscreen');
      }
    }
    setTimeout(function () {
      updateFsLabels();
      resize();
    }, 80);
  }

  if (fsBtn) fsBtn.addEventListener('click', toggleFullscreen);
  if (overlayFsBtn) overlayFsBtn.addEventListener('click', toggleFullscreen);
  document.addEventListener('fullscreenchange', function () {
    updateFsLabels();
    resize();
  });
  document.addEventListener('webkitfullscreenchange', function () {
    updateFsLabels();
    resize();
  });

  function showWaveBanner(text) {
    waveBanner.textContent = text;
    waveBanner.hidden = false;
    setTimeout(function () {
      waveBanner.hidden = true;
    }, 1800);
  }

  function startWave(num) {
    wave = num;
    spawnQueue = 4 + num * 3;
    spawnTimer = 0.6;
    hudWave.textContent = String(wave);
    showWaveBanner('WAVE ' + wave);
    playTone(320, 0.35, 0.08);
  }

  function spawnZombie() {
    var spot = SPAWN_POINTS[Math.floor(Math.random() * SPAWN_POINTS.length)];
    // Avoid spawning directly on top of player
    if (Math.hypot(spot.x - player.x, spot.y - player.y) < 3.0) {
      spot = SPAWN_POINTS[(SPAWN_POINTS.indexOf(spot) + 3) % SPAWN_POINTS.length];
    }
    var maxHp = 60 + wave * 16;
    zombies.push({
      x: spot.x + (Math.random() - 0.5) * 0.6,
      y: spot.y + (Math.random() - 0.5) * 0.6,
      hp: maxHp,
      maxHp: maxHp,
      speed: 0.55 + Math.min(0.85, wave * 0.08) + Math.random() * 0.14,
      hitFlash: 0,
      phase: Math.random() * Math.PI * 2,
      attackCd: 0,
      variant: Math.random() < 0.5 ? 0 : 1, // 0 = trousers, 1 = pleated skirt
      hairStyle: Math.floor(Math.random() * 2)
    });
  }

  function updateHUD() {
    hudWave.textContent = String(wave);
    hudLeft.textContent = String(zombies.length + spawnQueue);
    hudScore.textContent = String(score);
    var hpClamped = Math.max(0, Math.ceil(player.hp));
    hudHp.textContent = String(hpClamped);
    hpFill.style.width = hpClamped + '%';
    var w = WEAPONS[weaponIdx];
    hudWeapon.textContent = w.name;
    hudAmmo.textContent = ammo[weaponIdx] + ' / ' + w.mag;
    hudReload.hidden = !reloading;
  }

  function startGame() {
    ensureAudio();
    player = { x: 8.5, y: 10.6, angle: -Math.PI / 2, hp: 100, bob: 0 };
    weaponIdx = 0;
    ammo = [WEAPONS[0].mag, WEAPONS[1].mag];
    reloading = false;
    reloadTimer = 0;
    fireCooldown = 0;
    muzzleTimer = 0;
    recoilOffset = 0;
    wave = 1;
    score = 0;
    kills = 0;
    zombies = [];
    pickups = [];
    particles = [];
    waveDelay = 0;
    hitCooldown = 0;
    state = 'playing';
    startOverlay.hidden = true;
    gameoverOverlay.hidden = true;
    if (touchControls && isTouchDevice) touchControls.hidden = false;
    startWave(1);
    updateHUD();
    if (!isTouchDevice && canvas.requestPointerLock) {
      try {
        var pl1 = canvas.requestPointerLock();
        if (pl1 && typeof pl1.catch === 'function') pl1.catch(function () {});
      } catch (e) {}
    }
  }

  function triggerGameOver() {
    state = 'gameover';
    if (document.pointerLockElement === canvas && document.exitPointerLock) {
      document.exitPointerLock();
    }
    finalWave.textContent = String(wave);
    finalKills.textContent = String(kills);
    finalScore.textContent = String(score);
    touchFiring = false;
    if (touchControls) touchControls.hidden = true;
    gameoverOverlay.hidden = false;
  }

  function reloadWeapon() {
    var w = WEAPONS[weaponIdx];
    if (reloading || ammo[weaponIdx] === w.mag) return;
    reloading = true;
    reloadTimer = w.reloadTime;
    playTone(190, 0.14, 0.08);
    updateHUD();
  }

  function fireWeapon() {
    if (state !== 'playing' || reloading || fireCooldown > 0) return;
    var w = WEAPONS[weaponIdx];
    if (ammo[weaponIdx] <= 0) {
      reloadWeapon();
      return;
    }

    ammo[weaponIdx]--;
    fireCooldown = w.fireRate;
    muzzleTimer = 0.07;
    recoilOffset = w.recoil;
    crosshair.classList.add('is-firing');
    setTimeout(function () { crosshair.classList.remove('is-firing'); }, 80);
    playShot(weaponIdx === 1);

    for (var p = 0; p < w.pellets; p++) {
      var rayAngle = player.angle + (Math.random() - 0.5) * w.spread;
      var bestDist = castRayDist(rayAngle, w.range);
      var hitZombie = null;

      for (var zi = 0; zi < zombies.length; zi++) {
        var z = zombies[zi];
        var dx = z.x - player.x;
        var dy = z.y - player.y;
        var dist = Math.hypot(dx, dy);
        if (dist >= bestDist || dist > w.range) continue;
        var angToZ = Math.atan2(dy, dx);
        var diff = Math.atan2(Math.sin(angToZ - rayAngle), Math.cos(angToZ - rayAngle));
        if (Math.abs(diff) < Math.atan2(0.32, dist)) {
          bestDist = dist;
          hitZombie = z;
        }
      }

      if (hitZombie) {
        hitZombie.hp -= w.damage;
        hitZombie.hitFlash = 0.14;
        // Slight knockback
        var push = 0.18;
        var kAngle = Math.atan2(hitZombie.y - player.y, hitZombie.x - player.x);
        var nx = hitZombie.x + Math.cos(kAngle) * push;
        var ny = hitZombie.y + Math.sin(kAngle) * push;
        if (!isWall(nx, hitZombie.y)) hitZombie.x = nx;
        if (!isWall(hitZombie.x, ny)) hitZombie.y = ny;
        playZombieHitSound();

        if (hitZombie.hp <= 0) {
          kills++;
          score += 100 + wave * 10;
          // 28% chance to drop a random medkit pickup
          if (Math.random() < 0.28 && pickups.length < 4) {
            pickups.push({
              x: hitZombie.x,
              y: hitZombie.y,
              phase: Math.random() * Math.PI * 2,
              heal: 25
            });
          }
          var idx = zombies.indexOf(hitZombie);
          if (idx !== -1) zombies.splice(idx, 1);
        }
      }
    }

    if (ammo[weaponIdx] === 0) reloadWeapon();
    updateHUD();
  }

  function hasLineOfSight(x1, y1, x2, y2) {
    var dx = x2 - x1;
    var dy = y2 - y1;
    var dist = Math.hypot(dx, dy);
    var steps = Math.ceil(dist / 0.12);
    for (var s = 1; s < steps; s++) {
      var t = s / steps;
      if (isWall(x1 + dx * t, y1 + dy * t)) return false;
    }
    return true;
  }

  function castRayDist(angle, maxDist) {
    var dx = Math.cos(angle);
    var dy = Math.sin(angle);
    var step = 0.04;
    for (var d = step; d < maxDist; d += step) {
      if (isWall(player.x + dx * d, player.y + dy * d)) return d;
    }
    return maxDist;
  }

  function update(dt) {
    if (state !== 'playing') return;

    if (fireCooldown > 0) fireCooldown = Math.max(0, fireCooldown - dt);
    if (touchFiring) fireWeapon();
    if (muzzleTimer > 0) muzzleTimer = Math.max(0, muzzleTimer - dt);
    if (recoilOffset > 0) recoilOffset = Math.max(0, recoilOffset - dt * 110);
    if (hitCooldown > 0) hitCooldown = Math.max(0, hitCooldown - dt);
    if (damageTimer > 0) {
      damageTimer -= dt;
      if (damageTimer <= 0) damageFlash.classList.remove('is-active');
    }

    if (reloading) {
      reloadTimer -= dt;
      if (reloadTimer <= 0) {
        reloading = false;
        ammo[weaponIdx] = WEAPONS[weaponIdx].mag;
        playTone(460, 0.09, 0.07);
        updateHUD();
      }
    }

    // Keyboard turning fallback (ArrowLeft / ArrowRight)
    var turnSpeed = 2.4;
    if (keys['ArrowLeft']) player.angle -= turnSpeed * dt;
    if (keys['ArrowRight']) player.angle += turnSpeed * dt;

    // Movement with wall sliding (keyboard + virtual touch joystick)
    var joyMag = Math.hypot(touchMove.x, touchMove.y);
    var sprint = keys['ShiftLeft'] || keys['ShiftRight'] || joyMag > 0.85;
    var speed = sprint ? 4.2 : 2.85;
    var fwd = (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) - (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0) - touchMove.y;
    var strafe = (keys['KeyD'] ? 1 : 0) - (keys['KeyA'] ? 1 : 0) + touchMove.x;

    var mx = (Math.cos(player.angle) * fwd - Math.sin(player.angle) * strafe);
    var my = (Math.sin(player.angle) * fwd + Math.cos(player.angle) * strafe);
    var mLen = Math.hypot(mx, my);
    if (mLen > 0) {
      mx = (mx / mLen) * speed * dt;
      my = (my / mLen) * speed * dt;
      var pad = 0.24;
      if (!isWall(player.x + mx + (mx > 0 ? pad : -pad), player.y)) player.x += mx;
      if (!isWall(player.x, player.y + my + (my > 0 ? pad : -pad))) player.y += my;
      player.bob += dt * (speed * 2.8);
    }

    // Spawning
    if (spawnQueue > 0) {
      spawnTimer -= dt;
      if (spawnTimer <= 0 && zombies.length < 14) {
        spawnZombie();
        spawnQueue--;
        spawnTimer = Math.max(0.45, 1.35 - wave * 0.08);
        updateHUD();
      }
    } else if (zombies.length === 0) {
      waveDelay += dt;
      if (waveDelay >= 1.6) {
        waveDelay = 0;
        // Restore +10% of max health at the end of each wave
        player.hp = Math.min(100, player.hp + 10);
        startWave(wave + 1);
        showWaveBanner('WAVE ' + wave + '  •  +10% HP');
        updateHUD();
      }
    }

    // Health pack pickups
    for (var pk = pickups.length - 1; pk >= 0; pk--) {
      var item = pickups[pk];
      item.phase += dt * 3.8;
      if (Math.hypot(item.x - player.x, item.y - player.y) < 0.65 && player.hp < 100) {
        player.hp = Math.min(100, player.hp + item.heal);
        playTone(580, 0.16, 0.09);
        showWaveBanner('MEDKIT +' + item.heal + ' HP');
        pickups.splice(pk, 1);
        updateHUD();
      }
    }

    // Ambient zombie groans when undead are nearby
    groanTimer -= dt;
    if (groanTimer <= 0 && zombies.length > 0) {
      var nearest = 99;
      for (var gi = 0; gi < zombies.length; gi++) {
        var gd = Math.hypot(zombies[gi].x - player.x, zombies[gi].y - player.y);
        if (gd < nearest) nearest = gd;
      }
      var proximity = Math.max(0.15, 1 - nearest / 12);
      playZombieGroan(proximity);
      groanTimer = 2.4 + Math.random() * 2.8;
    }

    // Zombie AI
    for (var i = 0; i < zombies.length; i++) {
      var z = zombies[i];
      z.phase += dt * 4.5;
      if (z.hitFlash > 0) z.hitFlash -= dt;
      if (z.attackCd > 0) z.attackCd -= dt;

      var dx = player.x - z.x;
      var dy = player.y - z.y;
      var dist = Math.hypot(dx, dy) || 0.001;

      if (dist > 0.62) {
        // Slow down noticeably when inside 360° visible line-of-sight range
        var inVisibleRange = dist <= 6.5 && hasLineOfSight(player.x, player.y, z.x, z.y);
        var moveSpeed = inVisibleRange ? z.speed * 0.25 : z.speed;
        var stepX = (dx / dist) * moveSpeed * dt;
        var stepY = (dy / dist) * moveSpeed * dt;
        // Soft separation from sibling zombies
        for (var j = 0; j < zombies.length; j++) {
          if (i === j) continue;
          var oz = zombies[j];
          var sx = z.x - oz.x;
          var sy = z.y - oz.y;
          var sd = Math.hypot(sx, sy);
          if (sd > 0 && sd < 0.55) {
            stepX += (sx / sd) * 0.6 * dt;
            stepY += (sy / sd) * 0.6 * dt;
          }
        }
        if (!isWall(z.x + stepX, z.y)) z.x += stepX;
        if (!isWall(z.x, z.y + stepY)) z.y += stepY;
      } else if (z.attackCd <= 0 && hitCooldown <= 0) {
        player.hp -= 10 + Math.min(8, wave);
        z.attackCd = 0.9;
        hitCooldown = 0.45;
        damageTimer = 0.22;
        damageFlash.classList.add('is-active');
        playTone(90, 0.22, 0.14);
        updateHUD();
        if (player.hp <= 0) {
          player.hp = 0;
          updateHUD();
          triggerGameOver();
          return;
        }
      }
    }
  }

  function render() {
    var W = canvas.width;
    var H = canvas.height;
    var FOV = Math.PI / 3.0;
    var halfH = H / 2;
    var bobY = Math.sin(player.bob) * 5;

    // Outdoor moonlit night sky & asphalt courtyard ground
    var skyGrad = ctx.createLinearGradient(0, 0, 0, halfH + bobY);
    skyGrad.addColorStop(0, '#05080f');
    skyGrad.addColorStop(0.65, '#0f172a');
    skyGrad.addColorStop(1, '#1e293b');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, W, halfH + bobY);

    // Subtle moon & distant stars above the courtyard horizon
    ctx.fillStyle = 'rgba(226, 232, 240, 0.55)';
    for (var s = 0; s < 28; s++) {
      var sx = ((s * 173 - player.angle * 220) % W + W) % W;
      var sy = 14 + ((s * 47) % Math.max(40, Math.floor(halfH * 0.55)));
      ctx.fillRect(sx, sy, (s % 4 === 0) ? 2 : 1.2, (s % 4 === 0) ? 2 : 1.2);
    }
    var moonX = ((W * 0.5 - (player.angle - (-Math.PI / 2)) * 260) % (W * 1.4) + W * 1.4) % (W * 1.4) - W * 0.2;
    ctx.fillStyle = 'rgba(241, 245, 249, 0.85)';
    ctx.beginPath();
    ctx.arc(moonX, halfH * 0.32 + bobY * 0.4, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(241, 245, 249, 0.12)';
    ctx.beginPath();
    ctx.arc(moonX, halfH * 0.32 + bobY * 0.4, 48, 0, Math.PI * 2);
    ctx.fill();

    // Outdoor courtyard concrete / asphalt ground
    var floorGrad = ctx.createLinearGradient(0, halfH + bobY, 0, H);
    floorGrad.addColorStop(0, '#171c22');
    floorGrad.addColorStop(1, '#262d36');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, halfH + bobY, W, H);

    // Raycast walls (columns of 2px for silky 60fps)
    var strip = 2;
    for (var x = 0; x < W; x += strip) {
      var camX = (x / W) * 2 - 1;
      var rayAngle = player.angle + camX * (FOV / 2);
      var rdx = Math.cos(rayAngle);
      var rdy = Math.sin(rayAngle);

      var mapX = Math.floor(player.x);
      var mapY = Math.floor(player.y);
      var deltaDistX = Math.abs(1 / (rdx || 1e-6));
      var deltaDistY = Math.abs(1 / (rdy || 1e-6));
      var stepX, stepY, sideDistX, sideDistY;

      if (rdx < 0) {
        stepX = -1;
        sideDistX = (player.x - mapX) * deltaDistX;
      } else {
        stepX = 1;
        sideDistX = (mapX + 1.0 - player.x) * deltaDistX;
      }
      if (rdy < 0) {
        stepY = -1;
        sideDistY = (player.y - mapY) * deltaDistY;
      } else {
        stepY = 1;
        sideDistY = (mapY + 1.0 - player.y) * deltaDistY;
      }

      var hit = 0, side = 0, tile = 1, steps = 0;
      while (!hit && steps < 48) {
        steps++;
        if (sideDistX < sideDistY) {
          sideDistX += deltaDistX;
          mapX += stepX;
          side = 0;
        } else {
          sideDistY += deltaDistY;
          mapY += stepY;
          side = 1;
        }
        if (mapX < 0 || mapY < 0 || mapX >= MAP_W || mapY >= MAP_H) {
          hit = 1; tile = 3;
        } else if (MAP[mapY][mapX] > 0) {
          hit = 1; tile = MAP[mapY][mapX];
        }
      }

      var perpDist = side === 0 ? (sideDistX - deltaDistX) : (sideDistY - deltaDistY);
      if (perpDist < 0.05) perpDist = 0.05;
      var correctedDist = perpDist * Math.cos(rayAngle - player.angle);
      if (correctedDist < 0.05) correctedDist = 0.05;

      zBuffer[x] = correctedDist;
      if (x + 1 < W) zBuffer[x + 1] = correctedDist;

      var wallH = (H / correctedDist) * 0.92;
      var drawStart = halfH - wallH / 2 + bobY;

      var wallX = side === 0 ? player.y + perpDist * rdy : player.x + perpDist * rdx;
      wallX -= Math.floor(wallX);
      var texX = Math.floor(wallX * 64);

      var texImg = TEX[tile] || TEX[3];
      ctx.drawImage(texImg, texX, 0, 1, 64, x, drawStart, strip, wallH);

      // Depth shading (keep perimeter chain-link fence transparent so night sky shows through)
      var shade = Math.min(0.84, (correctedDist / 13.5) + (side === 1 ? 0.14 : 0));
      if (muzzleTimer > 0) shade = Math.max(0, shade - 0.22);
      if (tile !== 5) {
        ctx.fillStyle = 'rgba(5, 7, 10, ' + shade.toFixed(2) + ')';
        ctx.fillRect(x, drawStart, strip, wallH);
      }
    }

    // Draw floating 3D medkit pickups
    for (var pIdx = 0; pIdx < pickups.length; pIdx++) {
      var mk = pickups[pIdx];
      var mdx = mk.x - player.x;
      var mdy = mk.y - player.y;
      var mDist = Math.hypot(mdx, mdy);
      if (mDist < 0.25) continue;
      var mAng = Math.atan2(mdy, mdx) - player.angle;
      while (mAng > Math.PI) mAng -= Math.PI * 2;
      while (mAng < -Math.PI) mAng += Math.PI * 2;
      if (Math.abs(mAng) > FOV * 0.68) continue;
      var msx = W / 2 + Math.tan(mAng) / Math.tan(FOV / 2) * (W / 2);
      var mCol = Math.max(0, Math.min(W - 1, Math.floor(msx)));
      if (mDist > zBuffer[mCol] + 0.1) continue;
      var mSize = Math.min(H * 0.24, (H / mDist) * 0.22);
      var mBob = Math.sin(mk.phase) * mSize * 0.14;
      var msy = halfH + (H / mDist) * 0.26 + bobY + mBob;
      ctx.save();
      ctx.translate(msx, msy);
      // Soft green glow
      ctx.fillStyle = 'rgba(34, 197, 94, 0.22)';
      ctx.beginPath();
      ctx.arc(0, 0, mSize * 0.85, 0, Math.PI * 2);
      ctx.fill();
      // White medkit box
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-mSize * 0.55, -mSize * 0.42, mSize * 1.1, mSize * 0.84);
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = Math.max(1, mSize * 0.06);
      ctx.strokeRect(-mSize * 0.55, -mSize * 0.42, mSize * 1.1, mSize * 0.84);
      // Green cross
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(-mSize * 0.12, -mSize * 0.28, mSize * 0.24, mSize * 0.56);
      ctx.fillRect(-mSize * 0.28, -mSize * 0.12, mSize * 0.56, mSize * 0.24);
      ctx.restore();
    }

    // Draw zombies sorted back-to-front
    var sorted = zombies.slice().sort(function (a, b) {
      return Math.hypot(b.x - player.x, b.y - player.y) - Math.hypot(a.x - player.x, a.y - player.y);
    });

    for (var i = 0; i < sorted.length; i++) {
      var z = sorted[i];
      var dx = z.x - player.x;
      var dy = z.y - player.y;
      var dist = Math.hypot(dx, dy);
      if (dist < 0.25) continue;

      var ang = Math.atan2(dy, dx) - player.angle;
      while (ang > Math.PI) ang -= Math.PI * 2;
      while (ang < -Math.PI) ang += Math.PI * 2;
      if (Math.abs(ang) > FOV * 0.68) continue;

      var screenX = W / 2 + Math.tan(ang) / Math.tan(FOV / 2) * (W / 2);
      if (screenX < -80 || screenX > W + 80) continue;
      var zCol = Math.max(0, Math.min(W - 1, Math.floor(screenX)));
      if (dist > zBuffer[zCol] + 0.15) continue;

      var sprH = Math.min(H * 1.15, (H / dist) * 0.85);
      var sprW = sprH * 0.52;
      var shamble = Math.sin(z.phase) * sprW * 0.06;
      var sy = halfH - sprH * 0.44 + bobY;

      var flash = z.hitFlash > 0;
      var stride = Math.sin(z.phase) * sprW * 0.08;
      var armLift = Math.cos(z.phase) * sprH * 0.025;
      var skin = flash ? '#ffffff' : '#859684';
      var skinDark = flash ? '#fde68a' : '#5e6f5d';
      var blazer = flash ? '#fef08a' : '#1d2b44';
      var blazerDark = flash ? '#f59e0b' : '#131d30';
      var shirt = flash ? '#ffffff' : '#d8dde3';
      var tie = flash ? '#fb923c' : '#8f2432';
      var pants = flash ? '#fde68a' : '#232833';
      var hair = flash ? '#fef08a' : '#1c1816';

      ctx.save();
      ctx.translate(screenX + shamble, sy);
      ctx.rotate(Math.sin(z.phase * 0.5) * 0.045);

      // Ground contact shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
      ctx.beginPath();
      ctx.ellipse(0, sprH * 0.99, sprW * 0.34, sprH * 0.04, 0, 0, Math.PI * 2);
      ctx.fill();

      // Legs & school shoes (animated stride)
      if (z.variant === 0) {
        // Tailored charcoal trousers
        ctx.fillStyle = pants;
        ctx.fillRect(-sprW * 0.22 + stride * 0.4, sprH * 0.62, sprW * 0.17, sprH * 0.32);
        ctx.fillRect(sprW * 0.05 - stride * 0.4, sprH * 0.62, sprW * 0.17, sprH * 0.32);
      } else {
        // Pleated skirt + bare legs + white school socks
        ctx.fillStyle = skinDark;
        ctx.fillRect(-sprW * 0.20 + stride * 0.4, sprH * 0.72, sprW * 0.14, sprH * 0.15);
        ctx.fillRect(sprW * 0.06 - stride * 0.4, sprH * 0.72, sprW * 0.14, sprH * 0.15);
        ctx.fillStyle = shirt;
        ctx.fillRect(-sprW * 0.20 + stride * 0.4, sprH * 0.86, sprW * 0.14, sprH * 0.08);
        ctx.fillRect(sprW * 0.06 - stride * 0.4, sprH * 0.86, sprW * 0.14, sprH * 0.08);
        ctx.fillStyle = '#182235';
        ctx.beginPath();
        ctx.moveTo(-sprW * 0.27, sprH * 0.60);
        ctx.lineTo(sprW * 0.27, sprH * 0.60);
        ctx.lineTo(sprW * 0.34, sprH * 0.76);
        ctx.lineTo(-sprW * 0.34, sprH * 0.76);
        ctx.closePath();
        ctx.fill();
      }
      // Dark school shoes
      ctx.fillStyle = '#0e1116';
      ctx.fillRect(-sprW * 0.24 + stride * 0.4, sprH * 0.93, sprW * 0.21, sprH * 0.06);
      ctx.fillRect(sprW * 0.04 - stride * 0.4, sprH * 0.93, sprW * 0.21, sprH * 0.06);

      // Shoulders & navy school blazer torso
      ctx.fillStyle = blazer;
      ctx.beginPath();
      ctx.moveTo(-sprW * 0.34, sprH * 0.30);
      ctx.lineTo(sprW * 0.34, sprH * 0.30);
      ctx.lineTo(sprW * 0.28, sprH * 0.63);
      ctx.lineTo(-sprW * 0.28, sprH * 0.63);
      ctx.closePath();
      ctx.fill();

      // Blazer lapels / subtle edge shading
      ctx.fillStyle = blazerDark;
      ctx.fillRect(-sprW * 0.34, sprH * 0.30, sprW * 0.07, sprH * 0.30);
      ctx.fillRect(sprW * 0.27, sprH * 0.30, sprW * 0.07, sprH * 0.30);

      // Crisp white school shirt V-front
      ctx.fillStyle = shirt;
      ctx.beginPath();
      ctx.moveTo(-sprW * 0.13, sprH * 0.29);
      ctx.lineTo(sprW * 0.13, sprH * 0.29);
      ctx.lineTo(0, sprH * 0.50);
      ctx.closePath();
      ctx.fill();

      // Striped school tie (burgundy & gold)
      ctx.fillStyle = tie;
      ctx.beginPath();
      ctx.moveTo(-sprW * 0.032, sprH * 0.31);
      ctx.lineTo(sprW * 0.032, sprH * 0.31);
      ctx.lineTo(sprW * 0.048, sprH * 0.50);
      ctx.lineTo(0, sprH * 0.55);
      ctx.lineTo(-sprW * 0.048, sprH * 0.50);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f0b429';
      ctx.fillRect(-sprW * 0.035, sprH * 0.39, sprW * 0.07, Math.max(1.5, sprH * 0.018));

      // Small gold school crest badge on blazer chest
      ctx.fillStyle = '#f0b429';
      ctx.fillRect(sprW * 0.13, sprH * 0.39, sprW * 0.07, sprH * 0.055);

      // Traditional outstretched zombie arms reaching straight forward toward the player
      var reachL = armLift * 0.9;
      var reachR = -armLift * 0.9;
      // Left upper sleeve extending forward from shoulder
      ctx.fillStyle = blazer;
      ctx.beginPath();
      ctx.moveTo(-sprW * 0.34, sprH * 0.31);
      ctx.lineTo(-sprW * 0.21, sprH * 0.33);
      ctx.lineTo(-sprW * 0.18, sprH * 0.45 + reachL);
      ctx.lineTo(-sprW * 0.33, sprH * 0.46 + reachL);
      ctx.closePath();
      ctx.fill();
      // Right upper sleeve extending forward from shoulder
      ctx.beginPath();
      ctx.moveTo(sprW * 0.34, sprH * 0.31);
      ctx.lineTo(sprW * 0.21, sprH * 0.33);
      ctx.lineTo(sprW * 0.18, sprH * 0.45 + reachR);
      ctx.lineTo(sprW * 0.33, sprH * 0.46 + reachR);
      ctx.closePath();
      ctx.fill();
      // White shirt cuff rims at the front
      ctx.fillStyle = shirt;
      ctx.fillRect(-sprW * 0.32, sprH * 0.44 + reachL, sprW * 0.14, sprH * 0.025);
      ctx.fillRect(sprW * 0.18, sprH * 0.44 + reachR, sprW * 0.14, sprH * 0.025);
      // Foreshortened reaching hands & clawed fingers right in front of the chest
      ctx.fillStyle = skin;
      ctx.beginPath();
      ctx.ellipse(-sprW * 0.25, sprH * 0.48 + reachL, sprW * 0.085, sprH * 0.055, 0, 0, Math.PI * 2);
      ctx.ellipse(sprW * 0.25, sprH * 0.48 + reachR, sprW * 0.085, sprH * 0.055, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = skinDark;
      for (var fi = -1; fi <= 1; fi++) {
        ctx.fillRect(-sprW * 0.25 + fi * sprW * 0.045 - 1, sprH * 0.51 + reachL, Math.max(1.5, sprW * 0.022), sprH * 0.04);
        ctx.fillRect(sprW * 0.25 + fi * sprW * 0.045 - 1, sprH * 0.51 + reachR, Math.max(1.5, sprW * 0.022), sprH * 0.04);
      }

      // Neck
      ctx.fillStyle = skinDark;
      ctx.fillRect(-sprW * 0.08, sprH * 0.24, sprW * 0.16, sprH * 0.08);

      // Human-proportioned head (slightly oval)
      ctx.fillStyle = skin;
      ctx.beginPath();
      ctx.ellipse(0, sprH * 0.16, sprW * 0.19, sprH * 0.115, 0, 0, Math.PI * 2);
      ctx.fill();

      // Ears
      ctx.fillStyle = skinDark;
      ctx.fillRect(-sprW * 0.21, sprH * 0.14, sprW * 0.04, sprH * 0.05);
      ctx.fillRect(sprW * 0.17, sprH * 0.14, sprW * 0.04, sprH * 0.05);

      // Dark messy hair
      ctx.fillStyle = hair;
      ctx.beginPath();
      ctx.ellipse(0, sprH * 0.10, sprW * 0.20, sprH * 0.07, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      if (z.hairStyle === 1) {
        ctx.fillRect(-sprW * 0.20, sprH * 0.10, sprW * 0.06, sprH * 0.12);
        ctx.fillRect(sprW * 0.14, sprH * 0.10, sprW * 0.06, sprH * 0.12);
      }

      // Sunken eye sockets + glowing amber eyes
      ctx.fillStyle = '#1f241f';
      ctx.fillRect(-sprW * 0.115, sprH * 0.135, sprW * 0.085, sprH * 0.04);
      ctx.fillRect(sprW * 0.03, sprH * 0.135, sprW * 0.085, sprH * 0.04);
      ctx.fillStyle = flash ? '#f97316' : '#f0b429';
      ctx.fillRect(-sprW * 0.09, sprH * 0.145, Math.max(2, sprW * 0.04), Math.max(1.8, sprH * 0.022));
      ctx.fillRect(sprW * 0.05, sprH * 0.145, Math.max(2, sprW * 0.04), Math.max(1.8, sprH * 0.022));

      // Subtle nose shadow & parted undead mouth
      ctx.fillStyle = skinDark;
      ctx.fillRect(-sprW * 0.015, sprH * 0.165, sprW * 0.03, sprH * 0.03);
      ctx.fillStyle = '#2a1818';
      ctx.fillRect(-sprW * 0.065, sprH * 0.21, sprW * 0.13, Math.max(2, sprH * 0.028));

      // Gooey glowing green drool dripping from the mouth onto the shirt/tie
      var dripPhase = (z.phase * 0.32) % 1;
      var gooSway = Math.sin(z.phase * 0.9) * sprW * 0.012;
      ctx.fillStyle = '#84cc16';
      // Mouth slime rim
      ctx.fillRect(-sprW * 0.055, sprH * 0.228, sprW * 0.11, Math.max(1.5, sprH * 0.018));
      // Thick center-left goo strand stretching downward
      ctx.beginPath();
      ctx.moveTo(-sprW * 0.032, sprH * 0.235);
      ctx.quadraticCurveTo(-sprW * 0.028 + gooSway, sprH * 0.30, -sprW * 0.018 + gooSway, sprH * 0.35 + dripPhase * sprH * 0.05);
      ctx.lineTo(-sprW * 0.004 + gooSway, sprH * 0.35 + dripPhase * sprH * 0.05);
      ctx.quadraticCurveTo(0 + gooSway, sprH * 0.29, -sprW * 0.005, sprH * 0.235);
      ctx.closePath();
      ctx.fill();
      // Shorter right goo strand
      ctx.fillStyle = '#a3e635';
      ctx.fillRect(sprW * 0.022 + gooSway * 0.5, sprH * 0.235, Math.max(1.5, sprW * 0.022), sprH * (0.075 + Math.sin(z.phase * 0.7) * 0.018));
      // Falling glossy green droplet
      var dropY = sprH * (0.29 + dripPhase * 0.24);
      ctx.beginPath();
      ctx.ellipse(-sprW * 0.012 + gooSway, dropY, Math.max(1.5, sprW * 0.024), Math.max(2, sprH * 0.02), 0, 0, Math.PI * 2);
      ctx.fill();

      // Mini health bar if damaged
      if (z.hp < z.maxHp) {
        var bw = sprW * 0.75;
        ctx.fillStyle = 'rgba(0,0,0,0.65)';
        ctx.fillRect(-bw / 2, -8, bw, 4);
        ctx.fillStyle = '#f0b429';
        ctx.fillRect(-bw / 2, -8, bw * Math.max(0, z.hp / z.maxHp), 4);
      }

      ctx.restore();
    }

    // First-person weapon viewmodel
    var wBobX = Math.cos(player.bob * 0.5) * 8;
    var wBobY = Math.abs(Math.sin(player.bob * 0.5)) * 10 + recoilOffset;
    var wx = W * 0.58 + wBobX;
    var wy = H - (weaponIdx === 1 ? 128 : 112) + wBobY;

    if (muzzleTimer > 0) {
      ctx.fillStyle = 'rgba(253, 230, 138, 0.9)';
      ctx.beginPath();
      ctx.arc(wx + 24, wy - 16, weaponIdx === 1 ? 38 : 24, 0, Math.PI * 2);
      ctx.fill();
    }

    if (weaponIdx === 0) {
      // Tactical Pistol
      ctx.fillStyle = '#1f242d';
      ctx.fillRect(wx + 8, wy, 36, 86);
      ctx.fillStyle = '#333b48';
      ctx.fillRect(wx + 12, wy - 12, 28, 34);
      ctx.fillStyle = '#f0b429';
      ctx.fillRect(wx + 24, wy - 14, 4, 4);
    } else {
      // Pump Shotgun
      ctx.fillStyle = '#1b1f27';
      ctx.fillRect(wx - 4, wy - 18, 56, 118);
      ctx.fillStyle = '#4a3525';
      ctx.fillRect(wx + 4, wy + 26, 40, 32);
      ctx.fillStyle = '#f0b429';
      ctx.fillRect(wx + 22, wy - 20, 4, 5);
    }

    // Minimap radar
    renderMinimap();
  }

  function renderMinimap() {
    var mw = minimap.width;
    var mh = minimap.height;
    var cellW = mw / MAP_W;
    var cellH = mh / MAP_H;
    mctx.fillStyle = 'rgba(6, 8, 12, 0.92)';
    mctx.fillRect(0, 0, mw, mh);

    for (var y = 0; y < MAP_H; y++) {
      for (var x = 0; x < MAP_W; x++) {
        var t = MAP[y][x];
        if (t > 0) {
          if (t === 4) mctx.fillStyle = '#f0b429';
          else if (t === 5) mctx.fillStyle = '#64748b';
          else mctx.fillStyle = '#334155';
          mctx.fillRect(x * cellW, y * cellH, cellW - 0.5, cellH - 0.5);
        }
      }
    }

    // Health pickups on radar
    mctx.fillStyle = '#22c55e';
    for (var mi = 0; mi < pickups.length; mi++) {
      mctx.fillRect(pickups[mi].x * cellW - 2, pickups[mi].y * cellH - 2, 4, 4);
    }

    // Zombies
    mctx.fillStyle = '#f87171';
    for (var i = 0; i < zombies.length; i++) {
      mctx.beginPath();
      mctx.arc(zombies[i].x * cellW, zombies[i].y * cellH, 2.2, 0, Math.PI * 2);
      mctx.fill();
    }

    // Player + facing ray
    var px = player.x * cellW;
    var py = player.y * cellH;
    mctx.strokeStyle = 'rgba(240, 180, 41, 0.7)';
    mctx.lineWidth = 1.5;
    mctx.beginPath();
    mctx.moveTo(px, py);
    mctx.lineTo(px + Math.cos(player.angle) * 14, py + Math.sin(player.angle) * 14);
    mctx.stroke();

    mctx.fillStyle = '#fef08a';
    mctx.beginPath();
    mctx.arc(px, py, 3, 0, Math.PI * 2);
    mctx.fill();
  }

  // Main loop
  var lastTime = performance.now();
  function loop(now) {
    var dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  // Controls
  window.addEventListener('resize', resize);
  window.addEventListener('keydown', function (e) {
    if (state === 'playing' && e.code === 'Space') {
      e.preventDefault();
      fireWeapon();
    } else if (e.code === 'Escape' && fpsShell && fpsShell.classList.contains('is-fullscreen')) {
      fpsShell.classList.remove('is-fullscreen');
      updateFsLabels();
      resize();
    } else if (state === 'playing' && e.code === 'KeyR') {
      reloadWeapon();
    } else if (state === 'playing' && e.code === 'Digit1') {
      weaponIdx = 0; reloading = false; updateHUD();
    } else if (state === 'playing' && e.code === 'Digit2') {
      weaponIdx = 1; reloading = false; updateHUD();
    }
    keys[e.code] = true;
  });
  window.addEventListener('keyup', function (e) {
    keys[e.code] = false;
  });
  window.addEventListener('mousemove', function (e) {
    if (state === 'playing' && document.pointerLockElement === canvas) {
      player.angle += e.movementX * 0.0028;
    }
  });
  canvas.addEventListener('mousedown', function () {
    ensureAudio();
    if (state === 'playing') {
      if (document.pointerLockElement !== canvas && canvas.requestPointerLock) {
        try {
          var pl2 = canvas.requestPointerLock();
          if (pl2 && typeof pl2.catch === 'function') pl2.catch(function () {});
        } catch (e) {}
      }
      fireWeapon();
    }
  });
  window.addEventListener('wheel', function () {
    if (state === 'playing') {
      weaponIdx = weaponIdx === 0 ? 1 : 0;
      reloading = false;
      updateHUD();
    }
  });

  playBtn.addEventListener('click', startGame);
  retryBtn.addEventListener('click', startGame);

  // Mobile touch joystick (movement)
  if (joyZone && joyKnob) {
    var joyMax = 34;
    function updateJoy(touch) {
      var rect = joyZone.getBoundingClientRect();
      var cx = rect.left + rect.width / 2;
      var cy = rect.top + rect.height / 2;
      var dx = touch.clientX - cx;
      var dy = touch.clientY - cy;
      var dist = Math.hypot(dx, dy);
      if (dist > joyMax) {
        dx = (dx / dist) * joyMax;
        dy = (dy / dist) * joyMax;
      }
      touchMove.x = dx / joyMax;
      touchMove.y = dy / joyMax;
      joyKnob.style.transform = 'translate3d(' + dx.toFixed(1) + 'px, ' + dy.toFixed(1) + 'px, 0)';
    }
    function resetJoy() {
      touchMove.x = 0;
      touchMove.y = 0;
      touchMove.id = null;
      joyKnob.style.transform = '';
    }
    joyZone.addEventListener('touchstart', function (e) {
      if (touchMove.id !== null) return;
      var t = e.changedTouches[0];
      touchMove.id = t.identifier;
      updateJoy(t);
      e.preventDefault();
    }, { passive: false });
    joyZone.addEventListener('touchmove', function (e) {
      for (var i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === touchMove.id) {
          updateJoy(e.changedTouches[i]);
          e.preventDefault();
          break;
        }
      }
    }, { passive: false });
    joyZone.addEventListener('touchend', function (e) {
      for (var i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === touchMove.id) {
          resetJoy();
          break;
        }
      }
    });
    joyZone.addEventListener('touchcancel', resetJoy);
  }

  // Mobile touch-drag aiming (right half of screen)
  if (lookZone) {
    lookZone.addEventListener('touchstart', function (e) {
      if (state !== 'playing' || lookTouch.id !== null) return;
      var t = e.changedTouches[0];
      lookTouch.id = t.identifier;
      lookTouch.lastX = t.clientX;
      e.preventDefault();
    }, { passive: false });
    lookZone.addEventListener('touchmove', function (e) {
      if (state !== 'playing') return;
      for (var i = 0; i < e.changedTouches.length; i++) {
        var t = e.changedTouches[i];
        if (t.identifier === lookTouch.id) {
          var dx = t.clientX - lookTouch.lastX;
          lookTouch.lastX = t.clientX;
          player.angle += dx * 0.0055;
          e.preventDefault();
          break;
        }
      }
    }, { passive: false });
    lookZone.addEventListener('touchend', function (e) {
      for (var i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === lookTouch.id) {
          lookTouch.id = null;
          break;
        }
      }
    });
    lookZone.addEventListener('touchcancel', function () { lookTouch.id = null; });
  }

  // Mobile action buttons (Fire hold/tap, Reload, Switch Weapon)
  if (touchFire) {
    touchFire.addEventListener('touchstart', function (e) {
      ensureAudio();
      touchFiring = true;
      touchFire.classList.add('is-pressed');
      fireWeapon();
      e.preventDefault();
    }, { passive: false });
    touchFire.addEventListener('touchend', function () {
      touchFiring = false;
      touchFire.classList.remove('is-pressed');
    });
    touchFire.addEventListener('touchcancel', function () {
      touchFiring = false;
      touchFire.classList.remove('is-pressed');
    });
  }
  if (touchReload) {
    touchReload.addEventListener('touchstart', function (e) {
      ensureAudio();
      reloadWeapon();
      e.preventDefault();
    }, { passive: false });
  }
  if (touchSwitch) {
    touchSwitch.addEventListener('touchstart', function (e) {
      ensureAudio();
      weaponIdx = weaponIdx === 0 ? 1 : 0;
      reloading = false;
      updateHUD();
      e.preventDefault();
    }, { passive: false });
  }

  resize();
  updateHUD();
  requestAnimationFrame(loop);
})();
