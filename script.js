// VESSEL SEARCH
function navigate(value) {
  value = value.trim();
  if (!value) return;
  if (/^https?:\/\//i.test(value)) {
    location.href = value;
    return;
  }
  if (/^[\w-]+\.[a-z]{2,}([/:?#]|$)/i.test(value)) {
    location.href = "https://" + value;
    return;
  }
  const engine = VesselSettings.get("searchEngine");
  const engines = {
    google: "https://www.google.com/search?q=",
    bing: "https://www.bing.com/search?q=",
    duckduckgo: "https://duckduckgo.com/?q="
  };
  location.href =
    engines[engine] + encodeURIComponent(value);
}
// SEARCH BARS
document.getElementById("addressForm").onsubmit = e => {
  e.preventDefault();
  navigate(document.getElementById("address").value);
};
document.getElementById("searchForm").onsubmit = e => {
  e.preventDefault();
  navigate(document.getElementById("webSearch").value);
};
// SHORTCUTS
const shortcuts = document.getElementById("shortcuts");
const addButton = document.getElementById("addShortcut");
let saved = JSON.parse(
  localStorage.getItem("vesselShortcuts") || "[]"
);
function saveShortcuts() {
  localStorage.setItem(
    "vesselShortcuts",
    JSON.stringify(saved)
  );
}
function renderShortcuts() {
  shortcuts.innerHTML = "";
  saved.forEach((item, index) => {
    const button = document.createElement("button");
    button.className = "shortcut";
    button.textContent = item.name;
    button.title = item.url;
    button.onclick = () => navigate(item.url);
    button.oncontextmenu = e => {
      e.preventDefault();
      if (confirm("Remove this shortcut?")) {
        saved.splice(index, 1);
        saveShortcuts();
        renderShortcuts();
      }
    };
    shortcuts.appendChild(button);
  });
  shortcuts.appendChild(addButton);
}
addButton.onclick = () => {
  const name = prompt("Shortcut name?");
  if (!name) return;
  const url = prompt("Website address?");
  if (!url) return;
  saved.push({
    name: name.slice(0, 2).toUpperCase(),
    url: url.trim()
  });
  saveShortcuts();
  renderShortcuts();
};
renderShortcuts();
// SETTINGS MENU
const settingsButton =
  document.getElementById("settingsButton");
const settingsPanel =
  document.getElementById("settingsPanel");
const closeSettings =
  document.getElementById("closeSettings");
const themeSelect =
  document.getElementById("themeSelect");
const engineSelect =
  document.getElementById("engineSelect");
const animationToggle =
  document.getElementById("animationToggle");
const resetSettings =
  document.getElementById("resetSettings");
// OPEN AND CLOSE
settingsButton.onclick = () => {
  settingsPanel.hidden = false;
};
closeSettings.onclick = () => {
  settingsPanel.hidden = true;
};
// APPLY SETTINGS
function applySettings() {
  const theme = VesselSettings.get("theme");
  const engine = VesselSettings.get("searchEngine");
  const animations = VesselSettings.get("animations");
  document.body.classList.toggle(
    "light-theme",
    theme === "light"
  );
  document.body.classList.toggle(
    "no-animations",
    !animations
  );
  themeSelect.value = theme;
  engineSelect.value = engine;
  animationToggle.checked = animations;
}
// THEME
themeSelect.onchange = () => {
  VesselSettings.set("theme", themeSelect.value);
  applySettings();
};
// SEARCH ENGINE
engineSelect.onchange = () => {
  VesselSettings.set(
    "searchEngine",
    engineSelect.value
  );
};
// ANIMATIONS
animationToggle.onchange = () => {
  VesselSettings.set(
    "animations",
    animationToggle.checked
  );
  applySettings();
};
// RESET
resetSettings.onclick = () => {
  if (confirm("Reset all VESSEL settings?")) {
    VesselSettings.reset();
    applySettings();
  }
};
applySettings();
