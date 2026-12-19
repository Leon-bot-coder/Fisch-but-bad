let audioCtx = null;
const VOLUME = 0.2;

async function playSound(type) {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audioCtx = new AC();
  }

  if (audioCtx.state === 'suspended') {
    await audioCtx.resume();
  }

  function tone(start, end, delay, duration) {
    const oscillator = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const now = audioCtx.currentTime + delay;

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(start, now);
    oscillator.frequency.exponentialRampToValueAtTime(end, now + duration);

    gain.gain.setValueAtTime(VOLUME, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    oscillator.connect(gain);
    gain.connect(audioCtx.destination);

    oscillator.start(now);
    oscillator.stop(now + duration);
  }

  if (type === 'cast') {
    tone(650, 120, 0, 0.25);
  }

    if (type === 'catch') {
    tone(660, 660, 0, 0.15);
    tone(990, 990, 0.12, 0.3);
  }
  
  if (type === 'click') {
    tone(1500, 350, 0, 0.035);
  }
  }
const fishBtn = document.getElementById('fishBtn');
const statusText = document.getElementById('status');
const caughtText = document.getElementById('caught');
const lake = document.getElementById('lake');
const minigame = document.getElementById('minigame');
const controlBar = document.getElementById('controlBar');
const fishMarker = document.getElementById('fishMarker');
const catchProgress = document.getElementById('catchProgress');

let caught = 0;
const RODS = [
  {name: 'Wooden', width: 30},
  {name: 'Fiberglass', width: 35},
  {name: 'Carbon Fiber', width: 40},
  {name: 'Titanium', width: 45}
];

let rodLevel = 0;
let phase = 'idle';
let escapeTimer;

// Minigame variables
let holding = false;
let barPosition = 50;
let fishPosition = 50;
let progress = 40;
let elapsed = 0;
let fishSpeed = 1.2;
let fishMovement = 1;
let fishChangeTimer = 0;
let lastFrame = 0;

// Return to the starting state.
function resetFishing(message) {
  phase = 'idle';
  holding = false;
  minigame.hidden = true;
  lake.className = 'lake';
  statusText.textContent = message;
  fishBtn.textContent = 'Cast Rod';
  fishBtn.disabled = false;
}

// Cast and wait for a bite.
function castRod() {
  playSound('cast');
  phase = 'waiting';
  lake.className = 'lake waiting';
  statusText.textContent = 'Waiting for a bite...';
  fishBtn.textContent = 'Waiting...';
  fishBtn.disabled = true;

  const wait = 2000 + Math.random() * 3000;

  setTimeout(() => {
    phase = 'bite';
    lake.className = 'lake bite';
    statusText.textContent = '🐟 A bite! Reel it in!';
    fishBtn.textContent = 'Reel In';
    fishBtn.disabled = false;

    escapeTimer = setTimeout(() => {
      resetFishing('The fish got away!');
    }, 3000);
  }, wait);
}

// Begin the hold-and-release challenge.
function startMinigame() {
  clearTimeout(escapeTimer);
  phase = 'reeling';
  holding = false;
  barPosition = 50;
  fishPosition = 50;
  progress = 40;
  elapsed = 0;
  fishMovement = 1;
  fishChangeTimer = 0;
  fishSpeed = 1.6 + Math.random() * 0.8;
  lastFrame = performance.now();

  minigame.hidden = false;
  catchProgress.value = progress;
  controlBar.style.left = '50%';
  controlBar.style.width = RODS[rodLevel].width + '%';
  fishMarker.style.left = '50%';
  statusText.textContent = 'Keep the fish inside your bar!';
  fishBtn.textContent = 'Hold to Reel';

  requestAnimationFrame(updateMinigame);
}

// Run one animation frame.
function updateMinigame(now) {
  if (phase !== 'reeling') return;

  const dt = Math.min((now - lastFrame) / 1000, 0.05);
  lastFrame = now;
  fishChangeTimer -= dt;

if (fishChangeTimer <= 0) {
  const chance = Math.random();

  if (chance < 0.2) {
    fishMovement = 0;
  } else if (chance < 0.5) {
    fishMovement = 0.4;
  } else {
    fishMovement = 1;
  }

  fishChangeTimer = 0.5 + Math.random() * 1.2;
}

elapsed += dt * fishMovement;

  // Hold = move right. Release = move left.
  barPosition += (holding ? 65 : -60) * dt;
  const halfWidth = RODS[rodLevel].width / 2;

barPosition = Math.max(
  halfWidth,
  Math.min(100 - halfWidth, barPosition)
);

  // Move the fish back and forth.
  fishPosition = 50 + Math.sin(elapsed * fishSpeed) * 40;

  // The control bar is 30% wide.
  const inside = Math.abs(fishPosition - barPosition) <= halfWidth;

  progress += (inside ? 25 : -18) * dt;
  progress = Math.max(0, Math.min(100, progress));

  controlBar.style.left = barPosition + '%';
  fishMarker.style.left = fishPosition + '%';
  catchProgress.value = progress;

  if (progress >= 100) {
    playSound('catch');
    caught++;
    caughtText.textContent = caught; if (progress >= 100) {
  playSound('catch');

  caughtText.textContent = caught;

  const nextRod = Math.min(
    Math.floor(caught / 10),
    RODS.length - 1
  );

  const upgraded = nextRod > rodLevel;

  rodLevel = nextRod;

  document.getElementById('rodName').textContent =
    RODS[rodLevel].name;

  resetFishing(upgraded
    ? '🎣 New rod unlocked: ' + RODS[rodLevel].name
    : '🎉 You caught a fish!'
  );

  return;
}
    resetFishing('🎉 You caught a fish!');
    return;
  }

  if (progress <= 0) {
    resetFishing('The fish escaped!');
    return;
  }

  requestAnimationFrame(updateMinigame);
}

// Tap to cast or begin reeling.
fishBtn.onclick = () => {
  if (phase === 'idle') {
    castRod();
  } else if (phase === 'bite') {
    startMinigame();
  }
};

// Touch and mouse controls.
fishBtn.addEventListener('pointerdown', event => {
  if (phase === 'reeling') {
    playSound('click');
    holding = true;
    fishBtn.setPointerCapture(event.pointerId);
  }
});

function release() {
  holding = false;
}

fishBtn.addEventListener('pointerup', release);
fishBtn.addEventListener('pointercancel', release);
fishBtn.addEventListener('lostpointercapture', release);
window.addEventListener('blur', release);

// Keyboard controls.
fishBtn.addEventListener('keydown', event => {
  if (phase === 'reeling' && (event.key === ' ' || event.key === 'Enter')) {
    event.preventDefault();
    holding = true;
  }
});

fishBtn.addEventListener('keyup', event => {
  if (phase === 'reeling' && (event.key === ' ' || event.key === 'Enter')) {
    event.preventDefault();
    release();
  }
});

// END OF MAIN.JS
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js')
    .catch(error => console.warn(error));
}