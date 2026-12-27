
/* =================================
   VESSEL 2.0 — MAIN SCRIPT
================================= */

function navigate(input) {
  const value = input.trim();
  if (!value) return;

  // Safe basic arithmetic parser
  if (/^[0-9+\-*/().%\s]+$/.test(value) &&
      /\d/.test(value)) {
    try {
      const result = Function('"use strict"; return (' + value + ')')();

      if (typeof result === "number" && Number.isFinite(result)) {
        showCalculatorResult(value, result);
        return;
      }
    } catch (error) {}
  }

  VesselBrowser.open(value);
}

function showCalculatorResult(expression, result) {
  const home = document.getElementById("homePage");
  const viewer = document.getElementById("browserViewer");
  const frame = document.getElementById("browserFrame");

  home.style.display = "none";
  viewer.style.display = "block";

  frame.removeAttribute("src");

  frame.srcdoc = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1">
    </head>
    <body style="background:#080808;color:white;font-family:Arial;text-align:center;padding:35px">
      <h2>VESSEL Calculator</h2>
      <p style="color:#aaa">${escapeHTML(expression)}</p>
      <h1 style="font-size:48px">${result}</h1>
      <button onclick="parent.VesselBrowser.goHome()">Back to VESSEL</button>
    </body>
    </html>
  `;
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

/* SEARCH FORM */

document.getElementById("searchForm")
  .addEventListener("submit", function(event) {
    event.preventDefault();
    navigate(document.getElementById("webSearch").value);
  });

/* HOMEPAGE ADDRESS BAR */

document.getElementById("addressForm")
  .addEventListener("submit", function(event) {
    event.preventDefault();
    navigate(document.getElementById("address").value);
  });

/* SHORTCUTS */

const shortcutContainer = document.getElementById("shortcuts");

function renderShortcuts() {
  const saved = JSON.parse(
    localStorage.getItem("vesselShortcuts") || "[]"
  );

  shortcutContainer
    .querySelectorAll(".shortcut:not(#addShortcut)")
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

      localStorage.setItem(
        "vesselShortcuts",
        JSON.stringify(saved)
      );

      renderShortcuts();
    };

    shortcutContainer.insertBefore(
      button,
      document.getElementById("addShortcut")
    );
  });
}

document.getElementById("addShortcut")
  .addEventListener("click", function() {
    const name = prompt("Shortcut name:");
    if (!name) return;

    const url = prompt("Website address:");
    if (!url) return;

    const saved = JSON.parse(
      localStorage.getItem("vesselShortcuts") || "[]"
    );

    saved.push({
      name: name.substring(0, 3).toUpperCase(),
      url: url
    });

    localStorage.setItem(
      "vesselShortcuts",
      JSON.stringify(saved)
    );

    renderShortcuts();
  });

/* SETTINGS */

const settingsButton =
  document.getElementById("settingsButton");

const settingsPanel =
  document.getElementById("settingsPanel");

settingsButton.addEventListener("click", () => {
  settingsPanel.hidden = false;
  settingsPanel.style.display = "block";
});

document.getElementById("closeSettings")
  .addEventListener("click", () => {
    settingsPanel.style.display = "none";
    settingsPanel.hidden = true;
  });

function applySettings() {
  const theme = VesselSettings.get("theme");
  const animations = VesselSettings.get("animations");

  document.body.classList.toggle(
    "light-theme",
    theme === "light"
  );

  document.body.classList.toggle(
    "no-animations",
    !animations
  );

  document.getElementById("themeSelect").value = theme;

  document.getElementById("engineSelect").value =
    VesselSettings.get("searchEngine");

  document.getElementById("animationToggle").checked =
    animations;
}

document.getElementById("themeSelect")
  .addEventListener("change", event => {
    VesselSettings.set("theme", event.target.value);
    applySettings();
  });

document.getElementById("engineSelect")
  .addEventListener("change", event => {
    VesselSettings.set("searchEngine", event.target.value);
  });

document.getElementById("animationToggle")
  .addEventListener("change", event => {
    VesselSettings.set("animations", event.target.checked);
    applySettings();
  });

document.getElementById("resetSettings")
  .addEventListener("click", () => {
    VesselSettings.reset();
    applySettings();
  });

/* INITIALIZE */

renderShortcuts();
applySettings();
