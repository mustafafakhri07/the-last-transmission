(() => {
'use strict';
const $ = s => document.querySelector(s);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TARGET = 404, MIN = 390, MAX = 420;
const MESSAGE = `IF YOU CAN HEAR THIS, THEN SOME PART OF THE STATION IS STILL ALIVE.\n\nWE LOST THE MAP.\nWE LOST THE SIGNAL.\nWE LOST THE ADDRESS.\n\nBUT WE NEVER LOST THE WAY HOME.\n\nLOOK UNDER THE RED SWITCH.`;
const tune = $('#tune'), state = { found: false, strength: 0, typing: 0 };

$('#lost').textContent = decodeURIComponent(location.pathname) + (location.search ? '' : '');
$('#back').onclick = () => { if (history.length > 1 && document.referrer) history.back(); else location.href = '/'; };

// Scale ticks and signal bars
const scale = $('#scale');
for (let v = MIN; v <= MAX; v += 10) { const b = document.createElement('b'); b.textContent = v / 10; b.style.left = (v - MIN) / (MAX - MIN) * 100 + '%'; scale.appendChild(b); }
const bars = $('#bars'); for (let i = 0; i < 10; i++) bars.appendChild(document.createElement('i'));

function strengthAt(v) { if (v === TARGET) return 1; const d = Math.abs(v - TARGET) / 10; return Math.min(.8, Math.max(0, 1 - d / 1.2) ** 2); }

function update() {
  const v = +tune.value, s = strengthAt(v); state.strength = s;
  $('#freq').textContent = (v / 10).toFixed(1);
  $('#ptr').style.left = (v - MIN) / (MAX - MIN) * 100 + '%';
  $('#knob').style.transform = `rotate(${(v - MIN) / (MAX - MIN) * 270 - 135}deg)`;
  [...bars.children].forEach((b, i) => b.classList.toggle('on', i < Math.round(s * 10)));
  $('#needle').style.transform = `rotate(${-50 + s * 95}deg)`;
  const locked = v === TARGET;
  $('#led').classList.toggle('on', locked); $('#dot').classList.toggle('on', locked);
  $('#sig-label').textContent = locked ? 'SIGNAL LOCKED' : s > .3 ? 'SIGNAL STRENGTHENING' : 'SIGNAL DETECTED';
  document.querySelector('.noise').style.opacity = .07 + .12 * (1 - s);
  tune.setAttribute('aria-valuetext', `${(v / 10).toFixed(1)} megahertz, signal ${Math.round(s * 100)} percent`);
  $('#msg').textContent = locked ? '' : s > .5 ? 'The static is thinning. Something is close.' : s > .2 ? 'A faint carrier tone drifts through the noise.' : '';
  audioLevel();
  if (locked && !state.found) discover();
}
tune.addEventListener('input', update);
const nudge = d => { tune.value = Math.min(MAX, Math.max(MIN, +tune.value + d)); update(); };
$('#up').onclick = () => nudge(1); $('#dn').onclick = () => nudge(-1);

// Knob drag
let kx = null, acc = 0;
const knob = $('#knob');
knob.addEventListener('pointerdown', e => { kx = e.clientX; acc = 0; knob.setPointerCapture(e.pointerId); });
knob.addEventListener('pointermove', e => { if (kx === null) return; acc += e.clientX - kx; kx = e.clientX; const st = Math.trunc(acc / 10); if (st) { nudge(st); acc -= st * 10; } });
['pointerup', 'pointercancel'].forEach(t => knob.addEventListener(t, () => kx = null));

// Discovery
function discover() {
  state.found = true;
  const d = $('.display'); d.classList.add('flick');
  const tx = $('#tx'); tx.hidden = false;
  setTimeout(() => { tx.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' }); typeText(); }, RM ? 0 : 700);
  $('#msg').textContent = ''; $('#msg').style.color = 'var(--green)';
}
function typeText() {
  const el = $('#text'); clearInterval(state.typing); el.textContent = '';
  if (RM) { el.textContent = MESSAGE; return; }
  let i = 0; state.typing = setInterval(() => { el.textContent = MESSAGE.slice(0, ++i); if (i >= MESSAGE.length) clearInterval(state.typing); }, 28);
}
$('#replay').onclick = typeText;

// Waveform
const cv = $('#wave'), cx = cv.getContext('2d');
function wave(t) {
  cx.clearRect(0, 0, cv.width, cv.height); cx.strokeStyle = '#9dff7a'; cx.lineWidth = 2; cx.beginPath();
  for (let x = 0; x < cv.width; x += 3) { const a = Math.sin(x / 22 + t / 300) * 14 * Math.sin(x / 90 + t / 900) + (Math.random() - .5) * 6; cx.lineTo(x, 30 + a); }
  cx.stroke(); if (!RM && !$('#tx').hidden) requestAnimationFrame(wave);
}
new MutationObserver(() => { if (!$('#tx').hidden) requestAnimationFrame(wave); }).observe($('#tx'), { attributes: true, attributeFilter: ['hidden'] });

// Red switch and compartment
$('#redsw').onclick = () => {
  if (!state.found) { $('#msg').style.color = 'var(--red)'; $('#msg').textContent = 'The switch is dead. Find the signal first.'; return; }
  const c = $('#comp'), open = c.hidden; c.hidden = !open; $('#redsw').setAttribute('aria-expanded', open);
  if (open) c.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' });
};
$('#copy').onclick = async () => {
  const t = $('#code').textContent; let ok = false;
  try { await navigator.clipboard.writeText(t); ok = true; } catch { const r = document.createRange(); r.selectNodeContents($('#code')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); try { ok = document.execCommand('copy'); } catch {} }
  $('#copied').textContent = ok ? 'COPIED ✓' : 'Press Ctrl+C to copy';
};

// Konami
const K = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a']; let ki = 0;
addEventListener('keydown', e => {
  if (e.target.matches('input:not([type=range]),textarea')) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; ki = k === K[ki] ? ki + 1 : (k === K[0] ? 1 : 0);
  if (ki === K.length) { ki = 0; $('#konami').hidden = false; $('#konami').scrollIntoView({ block: 'center' }); }
});

// Guestbook (localStorage, validated, rendered with textContent)
const KEY = 'lt-guestbook-v1', SEED = ['Found this at 3am. Felt less lost.', 'Whoever reads this: the door is just behind you.'];
const load = () => { try { const a = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(a) ? a.filter(x => typeof x === 'string').slice(-20) : []; } catch { return []; } };
function render() { const l = $('#gblist'); l.textContent = ''; [...SEED, ...load()].reverse().forEach(m => { const li = document.createElement('li'); li.textContent = '“' + m + '”'; l.appendChild(li); }); }
$('#gb').addEventListener('submit', e => {
  e.preventDefault(); const v = $('#gbm').value.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().replace(/\s+/g, ' ');
  if (v.length < 3 || v.length > 140) { $('#gberr').textContent = 'Messages must be 3–140 characters.'; return; }
  $('#gberr').textContent = '';
  try { localStorage.setItem(KEY, JSON.stringify([...load(), v].slice(-20))); } catch { $('#gberr').textContent = 'Storage unavailable; message not saved.'; return; }
  $('#gbm').value = ''; render();
});

// Optional ambient audio (opt-in, off by default)
let ac, noiseG, toneG;
function audioLevel() { if (!ac) return; const s = state.strength; noiseG.gain.value = .06 * (1 - s); toneG.gain.value = .03 * s * s; }
$('#audio').onclick = () => {
  const b = $('#audio'), on = b.getAttribute('aria-pressed') !== 'true';
  if (on && !ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    const buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const n = ac.createBufferSource(); n.buffer = buf; n.loop = true; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800;
    noiseG = ac.createGain(); n.connect(f).connect(noiseG).connect(ac.destination); n.start();
    const o = ac.createOscillator(); o.frequency.value = 404; toneG = ac.createGain(); o.connect(toneG).connect(ac.destination); o.start();
  }
  if (ac) on ? ac.resume() : ac.suspend();
  b.setAttribute('aria-pressed', on); b.textContent = 'AUDIO: ' + (on ? 'ON' : 'OFF'); audioLevel();
};

render(); update();
})();
