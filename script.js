
/* =========================
   VESSEL 2.0 — MAIN SCRIPT
========================= */

/* SEARCH */

function navigate(value) {
  const query = value.trim();
  if (!query) return;

  const engine = VesselSettings.get("searchEngine");

  const engines = {
    google: "https://www.google.com/search?q=",
    bing: "https://www.bing.com/search?q=",
    duckduckgo: "https://duckduckgo.com/?q="
  };

  const isURL = /^https?:\/\//i.test(query) ||
    /^[a-z0-9-]+\.[a-z]{2,}/i.test(query);

  if (isURL) {
    VesselBrowser.open(
      /^https?:\/\//i.test(query) ? query : "https://" + query
    );
  } else {
    VesselBrowser.open(
      (engines[engine] || engines.google) +
      encodeURIComponent(query)
    );
  }
}

/* SHORTCUTS */

const shortcutContainer = document.getElementById("shortcuts");
const addShortcutButton = document.getElementById("addShortcut");

function getShortcuts() {
  try {
    return JSON.parse(localStorage.getItem("vesselShortcuts")) || [];
  } catch {
    return [];
  }
}

function saveShortcuts(shortcuts) {
  localStorage.setItem(
    "vesselShortcuts",
    JSON.stringify(shortcuts)
  );
}

function renderShortcuts() {
  if (!shortcutContainer || !addShortcutButton) return;

  shortcutContainer.querySelectorAll(".shortcut").forEach(
    button => button.remove()
  );

  getShortcuts().forEach((shortcut, index) => {
    const button = document.createElement("button");

    button.className = "shortcut";
    button.type = "button";
    button.textContent = shortcut.name;
    button.title = shortcut.url;

    button.addEventListener("click", () => {
      VesselBrowser.open(shortcut.url);
    });

    button.addEventListener("contextmenu", event => {
      event.preventDefault();

      const shortcuts = getShortcuts();
      shortcuts.splice(index, 1);
      saveShortcuts(shortcuts);
      renderShortcuts();
    });

    shortcutContainer.insertBefore(
      button,
      addShortcutButton
    );
  });
}

if (addShortcutButton) {
  addShortcutButton.addEventListener("click", () => {
    const name = prompt("Shortcut name:");
    if (!name) return;

    const url = prompt("Website address:");
    if (!url) return;

    const shortcuts = getShortcuts();
    shortcuts.push({
      name: name.substring(0, 3),
      url: url
    });

    saveShortcuts(shortcuts);
    renderShortcuts();
  });
}

/* SETTINGS */

function applySettings() {
  if (!window.VesselSettings) return;

  const theme = VesselSettings.get("theme");
  const animations = VesselSettings.get("animations");

  document.body.classList.toggle(
    "light-theme",
    theme === "light"
  );

  document.body.classList.toggle(
    "no-animations",
    animations === false
  );

  const themeSelect = document.getElementById("themeSelect");
  const engineSelect = document.getElementById("engineSelect");
  const animationToggle = document.getElementById("animationToggle");

  if (themeSelect) {
    themeSelect.value = theme;
  }

  if (engineSelect) {
    engineSelect.value = VesselSettings.get("searchEngine");
  }

  if (animationToggle) {
    animationToggle.checked = animations !== false;
  }
}

const settingsButton = document.getElementById("settingsButton");
const settingsPanel = document.getElementById("settingsPanel");
const closeSettings = document.getElementById("closeSettings");
const resetSettings = document.getElementById("resetSettings");

if (settingsButton && settingsPanel) {
  settingsButton.addEventListener("click", () => {
    settingsPanel.hidden = !settingsPanel.hidden;
  });
}

if (closeSettings && settingsPanel) {
  closeSettings.addEventListener("click", () => {
    settingsPanel.hidden = true;
  });
}

const themeSelect = document.getElementById("themeSelect");

if (themeSelect) {
  themeSelect.addEventListener("change", event => {
    VesselSettings.set("theme", event.target.value);
    applySettings();
  });
}

const engineSelect = document.getElementById("engineSelect");

if (engineSelect) {
  engineSelect.addEventListener("change", event => {
    VesselSettings.set("searchEngine", event.target.value);
  });
}

const animationToggle = document.getElementById("animationToggle");

if (animationToggle) {
  animationToggle.addEventListener("change", event => {
    VesselSettings.set("animations", event.target.checked);
    applySettings();
  });
}

if (resetSettings) {
  resetSettings.addEventListener("click", () => {
    VesselSettings.reset();
    applySettings();
  });
}

/* START */

renderShortcuts();
applySettings();
