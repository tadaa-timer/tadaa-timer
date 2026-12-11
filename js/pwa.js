// Installable app (PWA).
//
// In the browser: registers the service worker and shows a banner explaining
// how to install the app.
// - iPhone/iPad: Safari has no install button, so explain the menu steps.
// - Android (and desktop Chrome/Edge): the browser fires
//   `beforeinstallprompt`, so show an Install button that opens its dialog.
// - Never shown inside the installed app, or once the banner was dismissed.
//
// In the installed app: keeps the screen on, and adds a "Refresh app"
// button to the settings menu.

(() => {
  if ("serviceWorker" in navigator) {
    addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch((err) => {
        console.warn("Service worker registration failed:", err);
      });
    });
  }

  const DISMISSED_KEY = "tadaa-timer.installBannerDismissed";

  const isInstalledApp =
    matchMedia("(display-mode: standalone)").matches ||
    matchMedia("(display-mode: fullscreen)").matches ||
    matchMedia("(display-mode: minimal-ui)").matches ||
    navigator.standalone === true; // iOS home screen app

  function wasDismissed() {
    try {
      return localStorage.getItem(DISMISSED_KEY) === "true";
    } catch {
      return false;
    }
  }

  if (isInstalledApp) {
    keepScreenOn();
    setUpRefreshButton();
    return;
  }

  if (wasDismissed()) {
    // Also keep Chrome's own install mini-infobar away.
    addEventListener("beforeinstallprompt", (event) => event.preventDefault());
    return;
  }

  const banner = document.getElementById("installBanner");
  const message = document.getElementById("installMessage");
  const installBtn = document.getElementById("installBtn");
  const closeBtn = document.getElementById("installClose");

  // iPadOS reports itself as a Mac, but Macs have no touch screen.
  const isIos =
    /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  const SHARE_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-label="Share">' +
    '<path d="M12 3v12M8 7l4-4 4 4"/>' +
    '<path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/>' +
    "</svg>";

  let deferredPrompt = null;

  function hideBanner() {
    banner.hidden = true;
  }

  closeBtn.addEventListener("click", () => {
    hideBanner();
    try {
      localStorage.setItem(DISMISSED_KEY, "true");
    } catch {
      // Storage unavailable: the banner comes back on the next visit.
    }
  });

  if (isIos) {
    message.innerHTML =
      `Tap the Share button ${SHARE_ICON} (on newer iPhones it's in the ` +
      "<b>•••</b> menu), then choose <b>Add to Home Screen</b>.";
    installBtn.hidden = true;
    banner.hidden = false;
  }

  addEventListener("beforeinstallprompt", (event) => {
    // Keep the browser's own mini-infobar away; we show our banner instead.
    event.preventDefault();
    deferredPrompt = event;
    message.textContent =
      "Add it to your home screen to use it like an app, also offline.";
    installBtn.hidden = false;
    banner.hidden = false;
  });

  installBtn.addEventListener("click", async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    // The prompt can only be used once; the browser offers a new one later
    // if the user cancelled.
    deferredPrompt = null;
    hideBanner();
  });

  addEventListener("appinstalled", hideBanner);

  // ---- Keep the screen on (installed app only) ----
  // Uses the Screen Wake Lock API, so the screen doesn't dim or lock during
  // a countdown. The browser drops the lock whenever the app is hidden, so
  // it is requested again when the app comes back. Browsers without the API
  // simply keep their normal screen timeout.

  function keepScreenOn() {
    if (!("wakeLock" in navigator)) return;
    let lock = null;
    let requesting = false;

    async function requestLock() {
      if (lock || requesting || document.visibilityState !== "visible") return;
      requesting = true;
      try {
        lock = await navigator.wakeLock.request("screen");
        lock.addEventListener("release", () => {
          lock = null;
        });
      } catch {
        // Refused, e.g. in low power mode or before the first tap; the next
        // tap or return to the app tries again.
      } finally {
        requesting = false;
      }
    }

    requestLock();
    document.addEventListener("visibilitychange", requestLock);
    // Some browsers only grant the lock after the user has tapped the page.
    document.addEventListener("pointerdown", requestLock);
  }

  // ---- Refresh button (installed app only) ----
  // An installed app has no reload button, so the settings menu gets one.
  // It looks for a new version of the service worker, waits for it to take
  // over, and reloads; the service worker then fetches the newest files.

  function setUpRefreshButton() {
    const section = document.getElementById("refreshSection");
    const button = document.getElementById("refreshBtn");
    const note = document.getElementById("refreshNote");
    section.hidden = false;

    button.addEventListener("click", async () => {
      if (!navigator.onLine) {
        note.textContent = "You're offline. Connect to the internet and try again.";
        return;
      }
      button.disabled = true;
      button.textContent = "Refreshing…";
      try {
        const registration = await navigator.serviceWorker?.getRegistration();
        if (registration) {
          await registration.update();
          await waitUntilActive(registration.installing || registration.waiting);
        }
      } catch (err) {
        console.warn("Checking for an update failed:", err);
      }
      location.reload();
    });
  }

  // Resolve once a newly found service worker is active (or after 5 s).
  function waitUntilActive(worker) {
    if (!worker) return Promise.resolve();
    return new Promise((resolve) => {
      const timeout = setTimeout(resolve, 5000);
      worker.addEventListener("statechange", () => {
        if (worker.state === "activated" || worker.state === "redundant") {
          clearTimeout(timeout);
          resolve();
        }
      });
    });
  }
})();
