const targetsDiv = document.getElementById('targets');
const messageDiv = document.getElementById('message');
const overlay = document.getElementById('overlay');
const copyBtn = document.getElementById('copyBtn');
const closeBtn = document.getElementById('closeBtn');
const overlayText = document.getElementById('overlayTitle');

let bonneCible = null;
let pixelColor = null;
let lockedUntil = 0;
let hasWon = false;
let lockTimer = null;

const SEND_MSG = "Victoire ! Envoie le screen à DopTrip";

function loadState() {
  bonneCible = parseInt(localStorage.getItem("bonneCible"));
  pixelColor = localStorage.getItem("pixelColor");
  lockedUntil = parseInt(localStorage.getItem("lockedUntil")) || 0;
  hasWon = localStorage.getItem("hasWon") === "true";

  if (!bonneCible) {
    bonneCible = Math.floor(Math.random() * 6) + 1;
    const colors = ["#ffd700", "#ff3b3b", "#00ff66"];
    pixelColor = colors[Math.floor(Math.random() * colors.length)];
    localStorage.setItem("bonneCible", bonneCible);
    localStorage.setItem("pixelColor", pixelColor);
  }
}

function saveState() {
  localStorage.setItem("bonneCible", bonneCible);
  localStorage.setItem("pixelColor", pixelColor);
  localStorage.setItem("lockedUntil", lockedUntil);
  localStorage.setItem("hasWon", hasWon);
}

function renderTargets() {
  targetsDiv.innerHTML = '';
  for (let i = 1; i <= 6; i++) {
    const card = document.createElement('div');
    card.className = 'target-card';
    card.dataset.num = i;

    const img = document.createElement('img');
    img.src = 'images/target.png';
    img.alt = `Cible ${i}`;
    card.appendChild(img);

    // Pixel coloré subtil sur la bonne cible
    if (i === bonneCible) {
      const pixel = document.createElement('div');
      pixel.className = 'golden-pixel';
      pixel.style.background = pixelColor;
      card.appendChild(pixel);
    }

    card.addEventListener('click', () => tryShoot(i));
    targetsDiv.appendChild(card);
  }

  if (hasWon) {
    disableAll();
    showOverlay();
    messageDiv.textContent = "🎉 Partie terminée ! Tu as déjà gagné.";
  } else if (lockedUntil && Date.now() < lockedUntil) {
    setLockedState(true);
    startCountdown();
  } else {
    messageDiv.textContent = "⚔️ Vise la bonne cible !";
  }
}

function tryShoot(num) {
  const now = Date.now();
  if (lockedUntil && now < lockedUntil) {
    const sec = Math.ceil((lockedUntil - now) / 1000);
    messageDiv.textContent = `⏳ Attends encore ${sec} secondes...`;
    return;
  }

  if (num === bonneCible) {
    messageDiv.textContent = "💥 Bravo ! Tu as gagné 🎯";
    hasWon = true;
    saveState();
    disableAll();
    showOverlay();
  } else {
    messageDiv.textContent = "❌ Raté ! Attends 2 minutes avant de réessayer.";
    lockedUntil = now + 120000;
    saveState();
    setLockedState(true);
    startCountdown();
  }
}

function startCountdown() {
  clearInterval(lockTimer);
  lockTimer = setInterval(() => {
    const left = lockedUntil - Date.now();
    if (left <= 0) {
      clearInterval(lockTimer);
      lockedUntil = 0;
      saveState();
      setLockedState(false);
      messageDiv.textContent = "🔓 Tu peux réessayer.";
      return;
    }
    const sec = Math.ceil(left / 1000);
    messageDiv.textContent = `⏳ Attends ${sec} secondes...`;
  }, 500);
}

function setLockedState(state) {
  const cards = document.querySelectorAll('.target-card');
  cards.forEach(c => {
    if (state) c.classList.add('disabled');
    else c.classList.remove('disabled');
  });
}

function disableAll() {
  document.querySelectorAll('.target-card').forEach(c => c.classList.add('disabled'));
}

function showOverlay() {
  overlayText.textContent = "🏆 " + SEND_MSG;
  overlay.classList.remove('hidden');
  overlay.setAttribute('aria-hidden', 'false');
}

function hideOverlay() {
  overlay.classList.add('hidden');
  overlay.setAttribute('aria-hidden', 'true');
}

copyBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(SEND_MSG);
    copyBtn.textContent = "✅ Copié";
    setTimeout(()=> copyBtn.textContent = "📋 Copier le message", 2000);
  } catch (e) {
    copyBtn.textContent = "⚠️ Impossible";
    setTimeout(()=> copyBtn.textContent = "📋 Copier le message", 2000);
  }
});

closeBtn.addEventListener('click', () => {
  hideOverlay();
});

// Initialisation
loadState();
renderTargets();

const newGameBtn = document.getElementById('newGameBtn');
newGameBtn.addEventListener('click', () => {
  localStorage.removeItem("bonneCible");
  localStorage.removeItem("pixelColor");
  localStorage.removeItem("lockedUntil");
  localStorage.removeItem("hasWon");
  location.reload();
});
