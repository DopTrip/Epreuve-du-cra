
const targetsDiv = document.getElementById("targets");
const messageDiv = document.getElementById("message");
const replayBtn = document.createElement("button");
replayBtn.textContent = "🔄 Rejouer";
replayBtn.style.display = "none";
replayBtn.addEventListener("click", resetGame);
document.body.appendChild(replayBtn);

// Charger état sauvegardé depuis localStorage
let state = JSON.parse(localStorage.getItem("archerGameState")) || {
  bonneCible: Math.floor(Math.random() * 6) + 1,
  lockedUntil: null,
  gameOver: false
};

let { bonneCible, lockedUntil, gameOver } = state;

// Génère une couleur aléatoire pour le pixel
function randomColor() {
  const letters = "0123456789ABCDEF";
  let color = "#";
  for (let i = 0; i < 6; i++) {
    color += letters[Math.floor(Math.random() * 16)];
  }
  return color;
}

// SVG de base de la cible
function makeTarget(withPixel) {
  let pixel = "";
  if (withPixel) {
    const x = 120 + Math.floor(Math.random() * 80 - 40);
    const y = 120 + Math.floor(Math.random() * 80 - 40);
    pixel = `<circle cx='${x}' cy='${y}' r='3' fill='${randomColor()}' />`;
  }

  return `
  <svg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 240 240'>
    <circle cx='120' cy='120' r='110' fill='white' stroke='black' stroke-width='2'/>
    <circle cx='120' cy='120' r='88' fill='black'/>
    <circle cx='120' cy='120' r='66' fill='blue'/>
    <circle cx='120' cy='120' r='44' fill='red'/>
    <circle cx='120' cy='120' r='22' fill='yellow'/>
    ${pixel}
  </svg>`;
}

// Crée les 6 cibles
for (let i = 1; i <= 6; i++) {
  const img = document.createElement("img");
  const svg = makeTarget(i === bonneCible);
  img.src = "data:image/svg+xml;utf8," + encodeURIComponent(svg);
  img.alt = `Cible ${i}`;
  img.dataset.num = i;
  img.addEventListener("click", () => shoot(i));
  targetsDiv.appendChild(img);
}

// Fonction de tir
function shoot(num) {
  const now = Date.now();
  if (lockedUntil && now < lockedUntil) {
    const secLeft = Math.ceil((lockedUntil - now) / 1000);
    messageDiv.textContent = `⏳ Patience ! Attends encore ${secLeft} secondes...`;
    return;
  }

  if (gameOver) return;

  if (num === bonneCible) {
    messageDiv.textContent = "💥 Bravo ! Tu as trouvé la bonne cible, envoie le screen à DopTrip 🎉";
    gameOver = true;
    replayBtn.style.display = "inline-block";
    disableAll();
  } else {
    messageDiv.textContent = "❌ Raté ! Tu dois attendre 2 minutes avant de réessayer.";
    lockedUntil = now + 120000;
  }

  saveState();
}

// Sauvegarder l’état de la partie
function saveState() {
  localStorage.setItem(
    "archerGameState",
    JSON.stringify({ bonneCible, lockedUntil, gameOver })
  );
}

// Désactiver toutes les cibles
function disableAll() {
  const imgs = document.querySelectorAll(".targets img");
  imgs.forEach(img => {
    img.classList.add("disabled");
    img.style.pointerEvents = "none";
  });
}

// Réinitialiser la partie (uniquement après victoire)
function resetGame() {
  bonneCible = Math.floor(Math.random() * 6) + 1;
  lockedUntil = null;
  gameOver = false;
  localStorage.removeItem("archerGameState");
  window.location.reload();
}
