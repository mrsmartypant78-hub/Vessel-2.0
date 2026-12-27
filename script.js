/* =================================
   VESSEL 2.0 — MAIN SCRIPT
================================= */

function navigate(input) {
  const value = input.trim();

  if (!value) return;

  // Handle simple arithmetic
  if (/^[0-9+\-*/().%\s]+$/.test(value)) {
    try {
      const result = Function('"use strict"; return (' + value + ')')();

      if (typeof result === "number" && Number.isFinite(result)) {
        showCalculatorResult(value, result);
        return;
      }
    } catch (error) {}
  }

  // Detect website addresses
  if (
    /^(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}([/:?#].*)?$/i.test(value)
  ) {
    VesselBrowser.open(value);
    return;
  }

  // Normal web search
  const engine = VesselSettings.get("searchEngine") || "google";

  const engines = {
    google: "https://www.google.com/search?q=",
    bing: "https://www.bing.com/search?q=",
    duckduckgo: "https://duckduckgo.com/?q="
  };

  const url = engines[engine] + encodeURIComponent(value);

  VesselBrowser.showSearch(value, url);
}

function showCalculatorResult(expression, result) {
  const home = document.getElementById("homePage");
  const viewer = document.getElementById("browserViewer");

  home.style.display = "none";
  viewer.style.display = "block";

  viewer.innerHTML = `
    <div style="
      background:#080808;
      color:white;
      min-height:100vh;
      padding:30px;
      font-family:Arial;
      text-align:center;
    ">
      <h2>VESSEL Calculator</h2>
      <p style="color:#aaa">${expression}</p>
      <h1 style="font-size:48px">${result}</h1>
      <button onclick="VesselBrowser.goHome()">
        Back to VESSEL
      </button>
    </div>
  `;
}

/* SEARCH FORM */

document.getElementById("searchForm").addEventListener("submit", function(e) {
  e.preventDefault();
  navigate(document.getElementById("webSearch").value);
});

/* ADDRESS BAR */

document.getElementById("addressForm").addEventListener("submit", function(e) {
  e.preventDefault();
  navigate(document.getElementById("address").value);
});

/* SHORTCUTS */

const shortcutContainer = document.getElementById("shortcuts");

function renderShortcuts() {
  const saved = JSON.parse(localStorage.getItem("vesselShortcuts") || "[]");

  shortcutContainer.querySelectorAll(".shortcut:not(#addShortcut)")
    .forEach(item => item.remove());

  saved.forEach((item, index) => {
    const button = document.createElement("button");
    button.className = "shortcut";
    button.textContent = item.name;
    button.title = item.url;

    button.onclick = () => VesselBrowser.open(item.url);

    button.oncontextmenu = event => {
      event.preventDefault();
      saved.splice(index, 1);
      localStorage.setItem("vesselShortcuts", JSON.stringify(saved));
      renderShortcuts();
    };

    shortcutContainer.insertBefore(
      button,
      document.getElementById("addShortcut")
    );
  });
}

document.getElementById("addShortcut").addEventListener("click", function() {
  const name = prompt("Shortcut name:");
  if (!name) return;

  const url = prompt("Website address:");
  if (!url) return;

  const saved = JSON.parse(localStorage.getItem("vesselShortcuts") || "[]");

  saved.push({
    name: name.substring(0, 3).toUpperCase(),
    url: url
  });

  localStorage.setItem("vesselShortcuts", JSON.stringify(saved));
  renderShortcuts();
});

/* SETTINGS */

const settingsButton = document.getElementById("settingsButton");
const settingsPanel = document.getElementById("settingsPanel");

settingsButton.addEventListener("click", () => {
  settingsPanel.style.display = "block";
});

document.getElementById("closeSettings").addEventListener("click", () => {
  settingsPanel.style.display = "none";
});

function applySettings() {
  const theme = VesselSettings.get("theme");
  const animations = VesselSettings.get("animations");

  document.body.classList.toggle("light-theme", theme === "light");
  document.body.classList.toggle("no-animations", !animations);

  document.getElementById("themeSelect").value = theme;
  document.getElementById("engineSelect").value =
    VesselSettings.get("searchEngine");
  document.getElementById("animationToggle").checked = animations;
}

document.getElementById("themeSelect").addEventListener("change", e => {
  VesselSettings.set("theme", e.target.value);
  applySettings();
});

document.getElementById("engineSelect").addEventListener("change", e => {
  VesselSettings.set("searchEngine", e.target.value);
});

document.getElementById("animationToggle").addEventListener("change", e => {
  VesselSettings.set("animations", e.target.checked);
  applySettings();
});

document.getElementById("resetSettings").addEventListener("click", () => {
  VesselSettings.reset();
  applySettings();
});

renderShortcuts();
applySettings();
