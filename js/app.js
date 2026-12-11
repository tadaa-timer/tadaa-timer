// Countdown timer and settings. Uses effects.js, animations.js and ambient.js.

const timer = document.getElementById("timer");

// ---- Settings (persisted in localStorage) ----

const STORAGE_KEYS = {
  duration: "tadaa-timer.duration",
  kid: "tadaa-timer.kid",
  ambient: "tadaa-timer.ambient",
};
const DEFAULT_DURATION = 60;
const MAX_DURATION = 999;
const DEFAULT_KID = "boy";
const DEFAULT_AMBIENT = "water";

function readSetting(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeSetting(key, value) {
  try {
    localStorage.setItem(key, String(value));
  } catch {
    // Storage unavailable (e.g. private mode): keep the in-memory value.
  }
}

function parseDuration(value) {
  const n = Math.round(Number(value));
  if (!Number.isFinite(n) || n < 1) return null;
  return Math.min(n, MAX_DURATION);
}

let duration =
  parseDuration(readSetting(STORAGE_KEYS.duration)) ?? DEFAULT_DURATION;
let kid = readSetting(STORAGE_KEYS.kid) === "girl" ? "girl" : DEFAULT_KID;
let ambient = readSetting(STORAGE_KEYS.ambient);
if (!Ambient.SCENE_NAMES.includes(ambient)) ambient = DEFAULT_AMBIENT;

function applyKid() {
  document.documentElement.classList.toggle("girl", kid === "girl");
}
applyKid();
Ambient.setScene(ambient);
timer.textContent = duration;

// ---- Countdown ----

let remaining = duration;
let celebrationStarted = false;
let countdown = null;

function tick() {
  if (remaining <= 0) {
    timer.textContent = "0";
    startRandomCelebration();
    return;
  }
  remaining -= 1;
  timer.textContent = remaining;
  timer.classList.remove("tick");
  void timer.offsetWidth;
  timer.classList.add("tick");
  if (remaining === 0) startRandomCelebration();
}

function startCountdown() {
  if (countdown || celebrationStarted) return;
  Ambient.start((duration - remaining) / duration, remaining);
  countdown = setInterval(() => {
    tick();
    if (remaining <= 0) {
      clearInterval(countdown);
      countdown = null;
    }
  }, 1000);
}

function resetCountdown() {
  if (countdown) {
    clearInterval(countdown);
    countdown = null;
  }
  clearEffects();
  remaining = duration;
  celebrationStarted = false;
  timer.textContent = duration;
  timer.style.opacity = "1";
  Ambient.setProgress(0);
  Ambient.setVisible(true);
}

function celebrate(celebration) {
  celebrationStarted = true;
  timer.style.opacity = "0.18";
  Ambient.setVisible(false);
  playCelebration(celebration);
}

function startRandomCelebration() {
  if (celebrationStarted) return;
  celebrate(pick(kid === "girl" ? GIRL_ANIMATIONS : BOY_ANIMATIONS));
}

document.getElementById("startBtn").addEventListener("click", startCountdown);
document.getElementById("resetBtn").addEventListener("click", resetCountdown);

// ---- Settings menu ----

const settingsBtn = document.getElementById("settingsBtn");
const settingsPanel = document.getElementById("settingsPanel");
const durationInput = document.getElementById("durationInput");
const kidInputs = settingsPanel.querySelectorAll('input[name="kid"]');
const ambientSelect = document.getElementById("ambientSelect");

function openSettings() {
  durationInput.value = duration;
  kidInputs.forEach((input) => (input.checked = input.value === kid));
  ambientSelect.value = ambient;
  settingsPanel.hidden = false;
  settingsBtn.setAttribute("aria-expanded", "true");
  // Focus the first setting, the selected Boy/Girl option. (Not the
  // seconds field: on phones that would pop up the keyboard.)
  settingsPanel.querySelector('input[name="kid"]:checked').focus();
}

function closeSettings() {
  settingsPanel.hidden = true;
  settingsBtn.setAttribute("aria-expanded", "false");
}

settingsBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  if (settingsPanel.hidden) openSettings();
  else closeSettings();
});

document.addEventListener("click", (e) => {
  if (!settingsPanel.hidden && !settingsPanel.contains(e.target)) {
    closeSettings();
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !settingsPanel.hidden) {
    closeSettings();
    settingsBtn.focus();
  }
});

durationInput.addEventListener("change", () => {
  const value = parseDuration(durationInput.value);
  if (value === null) {
    durationInput.value = duration;
    return;
  }
  durationInput.value = value;
  duration = value;
  writeSetting(STORAGE_KEYS.duration, duration);
  // Apply right away unless a countdown is running; otherwise the new
  // duration is used on the next Reset.
  if (!countdown) resetCountdown();
});

kidInputs.forEach((input) =>
  input.addEventListener("change", () => {
    if (!input.checked) return;
    kid = input.value;
    writeSetting(STORAGE_KEYS.kid, kid);
    applyKid();
  }),
);

ambientSelect.addEventListener("change", () => {
  ambient = ambientSelect.value;
  writeSetting(STORAGE_KEYS.ambient, ambient);
  Ambient.setScene(ambient);
});

// ---- Preview: index.html?play=<celebration id> plays one right away ----

const previewId = new URLSearchParams(location.search).get("play");
if (previewId) {
  const found = [...BOY_ANIMATIONS, ...GIRL_ANIMATIONS].find(
    (c) => c.id === previewId,
  );
  if (found) celebrate(found);
  else console.warn(`No celebration with id "${previewId}"`);
}
