(function loadGoogleFont() {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  const host = ['fonts', 'googleapis', 'com'].join('.');
  link.href = 'https://' + host + '/css2?family=JetBrains+Mono:wght@400;700;800&display=swap';
  document.head.appendChild(link);
})();

let isWallpaperPaused = false;
let rafId = null;
let clockIntervalId = null;
let activeWorkspace = '1';

function updateClock() {
  const el = document.getElementById('clock-pill');
  if (el) el.textContent = new Date().toLocaleTimeString('ru-RU');
}

function startClock() {
  if (!clockIntervalId) {
    updateClock();
    clockIntervalId = setInterval(updateClock, 1000);
  }
}

function stopClock() {
  if (clockIntervalId) {
    clearInterval(clockIntervalId);
    clockIntervalId = null;
  }
}
startClock();

function switchWorkspace(wsId) {
  if (wsId !== '1' && wsId !== '2') return;
  activeWorkspace = wsId;
  document.querySelectorAll('.workspace').forEach(w => w.classList.remove('active'));
  document.querySelectorAll('.ws-btn').forEach(b => b.classList.remove('active'));

  const target = document.getElementById('ws-' + wsId);
  const btn = document.querySelector(`.ws-btn[data-ws="${wsId}"]`);
  if (target) target.classList.add('active');
  if (btn) btn.classList.add('active');

  if (wsId === '1' && !isWallpaperPaused && rafId === null) {
    rafId = requestAnimationFrame(renderBrand);
  }
}

document.querySelectorAll('.ws-btn').forEach(btn => {
  btn.addEventListener('click', () => switchWorkspace(btn.dataset.ws));
});

document.addEventListener('keydown', (e) => {
  if (e.key === '1' || e.key === '2') switchWorkspace(e.key);
});

function setAccent(hex, glow) {
  document.documentElement.style.setProperty('--accent', hex);
  document.documentElement.style.setProperty('--accent-glow', glow);
  document.documentElement.style.setProperty('--win-border', glow);
}

function applyWallpaper(url) {
  const layer = document.getElementById('wallpaper-layer');
  if (layer) layer.style.backgroundImage = `url('${url}')`;
}

function copyTextSafe(text, buttonEl) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
  } else {
    fallbackCopy(text);
  }
  const old = buttonEl.textContent;
  buttonEl.textContent = 'COPIED!';
  setTimeout(() => { buttonEl.textContent = old; }, 1200);
}

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); } catch (_) {}
  document.body.removeChild(ta);
}

let currentGhHandle = ['github', 'com/EvanWr1ght'].join('.');
let currentTgHandle = 'magistraaaaal.t.me';

document.getElementById('gh-copy').addEventListener('click', function () {
  copyTextSafe(currentGhHandle, this);
});

document.getElementById('tg-copy').addEventListener('click', function () {
  copyTextSafe(currentTgHandle, this);
});

// 3D ASCII-рендер Клейма Жертвы (Brand of Sacrifice, Zero-GC)
const WIDTH = 64;
const HEIGHT = 26;
const TOTAL_CELLS = WIDTH * HEIGHT;
const zBuffer = new Float32Array(TOTAL_CELLS);
const charBuffer = new Uint8Array(TOTAL_CELLS);
const CHARS = ' .,-~:;=!*#$@';
const CHARS_MAX = CHARS.length - 1;
const canvasEl = document.getElementById('ascii-canvas');

let angleY = 0;
let angleX = 0.14;
let isEclipse = false;
let weSpeedMultiplier = 1.0;

let calmLine = 'STRUGGLER // ENDURE THE NIGHT';
let eclipseLine = 'THE ECLIPSE HAS BEGUN // SACRIFICE MARKED';

document.getElementById('brand-stage').addEventListener('click', () => {
  isEclipse = !isEclipse;
  const stage = document.getElementById('brand-stage');
  const quote = document.getElementById('brand-quote');
  const brandPill = document.getElementById('brand-pill');
  stage.classList.toggle('eclipse', isEclipse);
  quote.textContent = isEclipse ? eclipseLine : calmLine;
  if (brandPill) {
    brandPill.textContent = isEclipse ? 'BLEEDING' : 'DORMANT';
    brandPill.style.color = isEclipse ? '#ff1e1e' : '';
  }
});

const BRAND_SEGMENTS = [
  [0.0,  1.45,  0.0, -1.45],
  [0.0,  1.45, -0.78, 0.72],
  [0.0,  1.45,  0.78, 0.72],
  [-0.78, 0.72, 0.68, -0.58],
  [0.78,  0.72, -0.68, -0.58],
  [-0.68, -0.58, 0.0, 0.05],
  [0.68,  -0.58, 0.0, 0.05],
  [0.0, -1.45, -0.42, -1.05],
  [0.0, -1.45,  0.42, -1.05]
];
function renderBrand() {
  if (isWallpaperPaused || activeWorkspace !== '1') {
    rafId = null;
    return;
  }

  zBuffer.fill(0);
  charBuffer.fill(0);

  const cosY = Math.cos(angleY);
  const sinY = Math.sin(angleY);
  const cosX = Math.cos(angleX);
  const sinX = Math.sin(angleX);

  const halfW = WIDTH * 0.5;
  const halfH = HEIGHT * 0.5;
  const thickness = 0.085;
  const depth = 0.14;

  for (let s = 0; s < BRAND_SEGMENTS.length; s++) {
    const x1 = BRAND_SEGMENTS[s][0];
    const y1 = BRAND_SEGMENTS[s][1];
    const x2 = BRAND_SEGMENTS[s][2];
    const y2 = BRAND_SEGMENTS[s][3];

    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1.0;
    const px = (-dy / len) * thickness;
    const py = (dx / len) * thickness;

    const steps = Math.ceil(len / 0.032);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const bx = x1 + dx * t;
      const by = y1 + dy * t;

      for (let w = -1.0; w <= 1.0; w += 0.34) {
        const edgeZ = (1.0 - Math.abs(w) * 0.45) * depth;
        for (let z = -edgeZ; z <= edgeZ; z += 0.055) {
          const vx = bx + px * w;
          const vy = by + py * w;
          const vz = z;

          const rx1 = vx * cosY + vz * sinY;
          const rz1 = -vx * sinY + vz * cosY;

          const ry2 = vy * cosX - rz1 * sinX;
          const rz2 = vy * sinX + rz1 * cosX + 4.2;

          if (rz2 <= 0.1) continue;
          const ooz = 1 / rz2;
          const xp = (halfW + 52.0 * ooz * rx1) | 0;
          const yp = (halfH - 26.0 * ooz * ry2) | 0;

          if (xp >= 0 && xp < WIDTH && yp >= 0 && yp < HEIGHT) {
            const idx = xp + yp * WIDTH;
            if (ooz > zBuffer[idx]) {
              zBuffer[idx] = ooz;
              const normalSign = w >= 0 ? 0.35 : -0.35;
              const lum = Math.max(0.22, 0.72 + normalSign * cosY + (edgeZ - Math.abs(z)) * 1.4);
              charBuffer[idx] = Math.max(1, Math.min(CHARS_MAX, (lum * CHARS_MAX) | 0));
            }
          }
        }
      }
    }
  }

  let frame = '';
  for (let row = 0; row < HEIGHT; row++) {
    const offset = row * WIDTH;
    let line = '';
    for (let col = 0; col < WIDTH; col++) {
      line += CHARS.charAt(charBuffer[offset + col]);
    }
    frame += line + '\n';
  }
  canvasEl.textContent = frame;

  const speed = (isEclipse ? 0.068 : 0.022) * weSpeedMultiplier;
  angleY += speed;
  angleX = Math.sin(angleY * 0.5) * 0.18;

  rafId = requestAnimationFrame(renderBrand);
}

rafId = requestAnimationFrame(renderBrand);

// Системный аудиовизуализатор CAVA
const BANDS = 36;
const eqContainer = document.getElementById('cava-eq');
const barElements = Array.from({ length: BANDS }, () => {
  const bar = document.createElement('i');
  eqContainer.appendChild(bar);
  return bar;
});
const smoothedValues = new Float32Array(BANDS).fill(0.06);
let audioGain = 1.8;

const statusEl = document.getElementById('cava-status');
const peakEl = document.getElementById('cava-peak');

function handleSystemAudio(audioArray) {
  if (isWallpaperPaused || activeWorkspace !== '2' || !Array.isArray(audioArray) || audioArray.length < 128) return;

  let maxVal = 0;
  for (let i = 0; i < BANDS; i++) {
    const idx = ((i / BANDS) * 64) | 0;
    const left = Number.isFinite(audioArray[idx]) ? audioArray[idx] : 0;
    const right = Number.isFinite(audioArray[idx + 64]) ? audioArray[idx + 64] : 0;
    const raw = ((left + right) * 0.5) * audioGain;
    const target = Math.min(1.0, Math.max(0.06, raw));

    if (target > smoothedValues[i]) {
      smoothedValues[i] = target;
    } else {
      smoothedValues[i] = Math.max(0.06, smoothedValues[i] * 0.82);
    }

    barElements[i].style.transform = `scaleY(${smoothedValues[i].toFixed(3)})`;
    if (smoothedValues[i] > maxVal) maxVal = smoothedValues[i];
  }

  if (maxVal > 0.1) {
    statusEl.textContent = 'STREAM: ACTIVE';
    peakEl.textContent = `PEAK: ${Math.round(maxVal * 100)}%`;
  } else {
    statusEl.textContent = 'IDLE // SILENCE';
    peakEl.textContent = 'PEAK: 0%';
  }
}

if (window.wallpaperRegisterAudioListener) {
  window.wallpaperRegisterAudioListener(handleSystemAudio);
}

// Настройки Wallpaper Engine
window.wallpaperPropertyListener = {
  applyUserProperties: function (p) {
    if (!p) return;
    if (p.schemecolor && p.schemecolor.value) {
      const rgb = p.schemecolor.value.split(' ').map(c => Math.min(255, Math.max(0, Math.ceil(parseFloat(c) * 255))));
      if (rgb.length === 3 && rgb.every(Number.isFinite)) {
        const hex = '#' + rgb.map(x => x.toString(16).padStart(2, '0')).join('');
        setAccent(hex, `${hex}73`);
      }
    }
    if (p.startworkspace && p.startworkspace.value) {
      switchWorkspace(p.startworkspace.value);
    }
    if (p.customwallpaper !== undefined) {
      const val = (p.customwallpaper.value || '').trim();
      const layer = document.getElementById('wallpaper-layer');
      if (layer) {
        if (!val) {
          layer.style.backgroundImage = '';
        } else {
          const clean = val.replace(/\/g, '/').replace(/^file:\/\/\/+/i, '');
          layer.style.backgroundImage = `url('file:///${encodeURI(clean)}')`;
        }
      }
    }
    if (p.bgbrightness && Number.isFinite(p.bgbrightness.value)) {
      const b = Math.min(1.0, Math.max(0.05, p.bgbrightness.value / 100));
      document.documentElement.style.setProperty('--bg-brightness', b.toFixed(2));
    }
    if (p.winopacity && Number.isFinite(p.winopacity.value)) {
      const a = Math.min(1.0, Math.max(0.15, p.winopacity.value / 100));
      document.documentElement.style.setProperty('--win-alpha', a.toFixed(2));
    }
    if (p.rotationspeed && Number.isFinite(p.rotationspeed.value)) {
      weSpeedMultiplier = Math.min(5.0, Math.max(0.1, p.rotationspeed.value));
    }
    if (p.audiogain && Number.isFinite(p.audiogain.value)) {
      audioGain = Math.min(6.0, Math.max(0.1, p.audiogain.value));
    }
    if (p.ws1calm && typeof p.ws1calm.value === 'string') {
      calmLine = p.ws1calm.value;
      if (!isEclipse) document.getElementById('brand-quote').textContent = calmLine;
    }
    if (p.ws1rage && typeof p.ws1rage.value === 'string') {
      eclipseLine = p.ws1rage.value;
      if (isEclipse) document.getElementById('brand-quote').textContent = eclipseLine;
    }
    if (p.fetchhost && typeof p.fetchhost.value === 'string') {
      const parts = p.fetchhost.value.split('@');
      document.getElementById('host-user').textContent = parts[0] || '';
      document.getElementById('host-machine').textContent = parts.slice(1).join('@') || '';
    }
    if (p.fetchos && typeof p.fetchos.value === 'string') {
      document.getElementById('fetch-os-val').textContent = p.fetchos.value;
    }
    if (p.fetchwm && typeof p.fetchwm.value === 'string') {
      document.getElementById('fetch-wm-val').textContent = p.fetchwm.value;
    }
    if (p.fetchstack && typeof p.fetchstack.value === 'string') {
      document.getElementById('fetch-stack-val').textContent = p.fetchstack.value;
    }
    if (p.socialgh && typeof p.socialgh.value === 'string') {
      currentGhHandle = p.socialgh.value;
      document.getElementById('gh-handle-val').textContent = currentGhHandle;
    }
    if (p.socialtg && typeof p.socialtg.value === 'string') {
      currentTgHandle = p.socialtg.value;
      document.getElementById('tg-handle-val').textContent = currentTgHandle;
    }
  },
  setPaused: function (isPaused) {
    isWallpaperPaused = Boolean(isPaused);
    if (isWallpaperPaused) {
      stopClock();
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    } else {
      startClock();
      if (activeWorkspace === '1' && rafId === null) {
        rafId = requestAnimationFrame(renderBrand);
      }
    }
  }
};
