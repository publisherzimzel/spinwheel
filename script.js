// Utility: random helpers
const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const randomChoice = (arr) => arr[Math.floor(Math.random() * arr.length)];

// Confetti implementation (lightweight, no libs)
function launchConfetti(durationMs = 1500, particleCount = 140) {
  const container = document.createElement('div');
  container.className = 'confetti-container';
  document.body.appendChild(container);

  const colors = ['#ff6b6b', '#ffd166', '#06d6a0', '#118ab2', '#9b5de5', '#f15bb5'];
  const start = performance.now();

  for (let i = 0; i < particleCount; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    const size = Math.random() * 8 + 6;
    piece.style.width = `${size}px`;
    piece.style.height = `${size * 1.2}px`;
    piece.style.background = randomChoice(colors);
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.top = `-20px`;
    piece.style.transform = `rotate(${Math.random() * 360}deg)`;
    container.appendChild(piece);

    const endX = (Math.random() - 0.5) * 200;
    const fall = 40 + Math.random() * 60;
    const rotateDir = Math.random() > 0.5 ? 1 : -1;

    const anim = (t0) => {
      const t = Math.min(1, (t0 - start) / durationMs) * (0.8 + Math.random() * 0.4);
      const y = t * (window.innerHeight + 100);
      const x = endX * t + Math.sin(t * fall) * 10;
      const rot = t * 720 * rotateDir;
      piece.style.transform = `translate(${x}px, ${y}px) rotate(${rot}deg)`;
      piece.style.opacity = String(1 - t);
      if (t0 - start < durationMs) requestAnimationFrame(anim);
      else piece.remove();
    };
    requestAnimationFrame(anim);
  }

  setTimeout(() => container.remove(), durationMs + 500);
}

// Sound effects using WebAudio for tiny footprint
let audioCtx;
function playDing() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = 'triangle';
    o.frequency.value = 880;
    g.gain.setValueAtTime(0.0001, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.3, audioCtx.currentTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.25);
    o.connect(g).connect(audioCtx.destination);
    o.start();
    o.stop(audioCtx.currentTime + 0.26);
  } catch {}
}
function playTick() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = 'square';
    o.frequency.value = 1200;
    g.gain.setValueAtTime(0.0001, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.12, audioCtx.currentTime + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.06);
    o.connect(g).connect(audioCtx.destination);
    o.start();
    o.stop(audioCtx.currentTime + 0.07);
  } catch {}
}

// Wheel implementation
const canvas = document.getElementById('wheelCanvas');
const ctx = canvas.getContext('2d');
const resultEl = document.getElementById('result');
const spinBtn = document.getElementById('spinButton');
const labelsInput = document.getElementById('labelsInput');
const applyLabelsBtn = document.getElementById('applyLabels');
const resetLabelsBtn = document.getElementById('resetLabels');

const defaultLabels = [
  '🎁 Prize', '⭐ Bonus', '😂 Joke', '☕ Coffee', '🕺 Dance',
  '🍫 Chocolate', '🎵 Sing', '💡 Fun fact', '🎉 Free spin'
];

let labels = defaultLabels.slice();
let angle = 0; // current rotation in radians
let spinning = false;

function drawWheel() {
  const radius = canvas.width / 2;
  const centerX = radius;
  const centerY = radius;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const slice = (Math.PI * 2) / labels.length;
  const colors = ['#ff6b6b', '#ffd166', '#06d6a0', '#118ab2', '#9b5de5', '#f15bb5'];

  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.rotate(angle);

  for (let i = 0; i < labels.length; i++) {
    const start = i * slice;
    const end = start + slice;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, radius, start, end);
    ctx.closePath();
    ctx.fillStyle = colors[i % colors.length];
    ctx.fill();

    // label
    ctx.save();
    ctx.rotate(start + slice / 2);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#0f1020';
    ctx.font = '600 14px Poppins, sans-serif';
    ctx.fillText(labels[i], radius - 10, 6);
    ctx.restore();
  }

  ctx.restore();

  // pointer
  ctx.beginPath();
  ctx.moveTo(centerX, centerY - radius - 2);
  ctx.lineTo(centerX - 12, centerY - radius + 18);
  ctx.lineTo(centerX + 12, centerY - radius + 18);
  ctx.closePath();
  ctx.fillStyle = '#ffffff';
  ctx.fill();
}

function getIndexAtPointer() {
  const normalized = (Math.PI * 2 - (angle % (Math.PI * 2))) % (Math.PI * 2);
  const slice = (Math.PI * 2) / labels.length;
  const idx = Math.floor(normalized / slice);
  return idx;
}

function spinWheel() {
  if (spinning || labels.length === 0) return;
  spinning = true;
  resultEl.textContent = '';
  spinBtn.disabled = true;

  const spinTo = angle + Math.PI * 8 + Math.random() * Math.PI * 4; // 4-6 turns
  const duration = 3500;
  const startTime = performance.now();
  let lastTickIndex = -1;

  const animate = (now) => {
    const t = Math.min(1, (now - startTime) / duration);
    // ease-out quint
    const eased = 1 - Math.pow(1 - t, 5);
    angle = angle + (spinTo - angle) * eased - (angle - angle * eased);

    // tick when crossing segment
    const idx = getIndexAtPointer();
    if (idx !== lastTickIndex) { lastTickIndex = idx; playTick(); }

    drawWheel();
    if (t < 1) requestAnimationFrame(animate);
    else finishSpin();
  };
  requestAnimationFrame(animate);
}

function finishSpin() {
  const idx = getIndexAtPointer();
  const selected = labels[idx];
  resultEl.textContent = `Result: ${selected}`;
  playDing();
  launchConfetti();
  spinning = false;
  spinBtn.disabled = false;
}

// Labels controls
applyLabelsBtn.addEventListener('click', () => {
  const lines = labelsInput.value.split('\n').map(s => s.trim()).filter(Boolean);
  if (lines.length >= 2) {
    labels = lines.slice(0, 24); // sensible cap
  } else {
    alert('Please provide at least 2 labels.');
  }
  drawWheel();
});
resetLabelsBtn.addEventListener('click', () => {
  labels = defaultLabels.slice();
  labelsInput.value = defaultLabels.join('\n');
  drawWheel();
});
spinBtn.addEventListener('click', spinWheel);

// Mini tools
document.getElementById('flipCoin').addEventListener('click', () => {
  const res = Math.random() < 0.5 ? 'Heads' : 'Tails';
  document.getElementById('coinResult').textContent = res;
  playDing();
});

document.getElementById('rollDice').addEventListener('click', () => {
  const res = randomInt(1, 6);
  document.getElementById('diceResult').textContent = `You rolled: ${res}`;
  playTick();
});

document.getElementById('genRng').addEventListener('click', () => {
  const min = parseInt(document.getElementById('rngMin').value, 10);
  const max = parseInt(document.getElementById('rngMax').value, 10);
  if (!Number.isFinite(min) || !Number.isFinite(max) || max < min) {
    document.getElementById('rngResult').textContent = 'Enter valid min and max';
    return;
    }
  const res = randomInt(min, max);
  document.getElementById('rngResult').textContent = `Random: ${res}`;
  playDing();
});

// Footer year
document.getElementById('year').textContent = new Date().getFullYear();

// Initialize
labelsInput.value = defaultLabels.join('\n');
drawWheel();


