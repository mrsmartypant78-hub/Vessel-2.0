
"use strict";

// VESSEL 2.0 — Main homepage controller

const $ = (id) => document.getElementById(id);

function safeStorageGet(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : value;
  } catch {
    return fallback;
  }
}

function safeStorageSet(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (error) {
    console.warn("VESSEL storage unavailable:", error);
  }
}

// Safe arithmetic parser — no eval or Function()
function calculate(expression) {
  const input = expression.replace(/\s+/g, "");
  let position = 0;

  function parseExpression() {
    let value = parseTerm();

    while (input[position] === "+" || input[position] === "-") {
      const operator = input[position++];
      const right = parseTerm();
      value = operator === "+" ? value + right : value - right;
    }

    return value;
  }

  function parseTerm() {
    let value = parseUnary();

    while (
      input[position] === "*" ||
      input[position] === "/" ||
      input[position] === "%"
    ) {
      const operator = input[position++];
      const right = parseUnary();

      if ((operator === "/" || operator === "%") && right === 0) {
        throw new Error("Cannot divide by zero");
      }

      if (operator === "*") value *= right;
      if (operator === "/") value /= right;
      if (operator === "%") value %= right;
    }

    return value;
  }

  function parseUnary() {
    if (input[position] === "+") {
      position++;
      return parseUnary();
    }

    if (input[position] === "-") {
      position++;
      return -parseUnary();
    }

    return parsePrimary();
  }

  function parsePrimary() {
    if (input[position] === "(") {
      position++;
      const value = parseExpression();

      if (input[position] !== ")") {
        throw new Error("Missing closing bracket");
      }

      position++;
      return value;
    }

    const match = input.slice(position).match(/^(?:\d+\.?\d*|\.\d+)/);

    if (!match) throw new Error("Invalid expression");

    position += match[0].length;
    return Number(match[0]);
  }

  if (!input || !/^[\d+\-*/%.()]+$/.test(input)) {
    throw new Error("Invalid expression");
  }

  const result = parseExpression();

  if (position !== input.length || !Number.isFinite(result)) {
    throw new Error("Invalid expression");
  }

  return result;
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function showCalculatorResult(expression, result) {
  $("homePage").style.display = "none";
  $("browserViewer").style.display = "block";

  $("browserFrame").srcdoc = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <style>
        body {
          background: #080808;
          color: white;
          font-family: Arial, sans-serif;
          display: grid;
          place-content: center;
          min-height: 90vh;
          text-align: center;
        }
        .result { font-size: 42px; margin-top: 15px; }
        .expression { color: #999; }
      </style>
    </head>
    <body>
      <div class="expression">${escapeHTML(expression)}</div>
      <div class="result">${escapeHTML(result)}</div>
    </body>
    </html>
  `;
}

function navigate(input) {
  const value = input.trim();
  if (!value) return;

  try {
    const result = calculate(value);

    if (/[\d][+\-*/%()]|[+\-*/%]/.test(value)) {
      showCalculatorResult(value, result);
      return;
    }
  } catch {
    // Not a valid calculation; continue to normal navigation.
  }

  if (window.VesselBrowser) {
    VesselBrowser.open(value);
  }
}

// Search and address forms
$("searchForm")?.addEventListener("submit", event => {
  event.preventDefault();
  navigate($("webSearch").value);
});

$("addressForm")?.addEventListener("submit", event => {
  event.preventDefault();
  navigate($("address").value);
});

// Shortcuts
function getShortcuts() {
  try {
    const saved = JSON.parse(
      safeStorageGet("vesselShortcuts", "[]")
    );

    return Array.isArray(saved) ? saved.slice(0, 24) : [];
  } catch {
    return [];
  }
}

function saveShortcuts(shortcuts) {
  safeStorageSet("vesselShortcuts", JSON.stringify(shortcuts));
}

function normalizeAddress(value) {
  let address = value.trim();

  if (!/^https?:\/\//i.test(address)) {
    address = "https://" + address;
  }

  try {
    const url = new URL(address);

    if (!["http:", "https:"].includes(url.protocol)) {
      return null;
    }

    return url.href;
  } catch {
    return null;
  }
}

function renderShortcuts() {
  const container = $("shortcuts");
  if (!container) return;

  container.querySelectorAll(".shortcut").forEach(button => button.remove());

  getShortcuts().forEach(shortcut => {
    if (!shortcut || typeof shortcut.name !== "string" ||
        typeof shortcut.url !== "string") return;

    const button = document.createElement("button");
    button.className = "shortcut";
    button.type = "button";
    button.textContent = shortcut.name.slice(0, 2);
    button.title = shortcut.name;

    button.addEventListener("click", () => {
      navigate(shortcut.url);
    });

    container.insertBefore(button, $("addShortcut"));
  });
}

$("addShortcut")?.addEventListener("click", () => {
  const name = prompt("Shortcut name:");
  if (!name || !name.trim()) return;

  const address = prompt("Website address:");
  if (!address || !address.trim()) return;

  const url = normalizeAddress(address);

  if (!url) {
    alert("Please enter a valid website address.");
    return;
  }

  const shortcuts = getShortcuts();

  if (shortcuts.length >= 24) {
    alert("Maximum of 24 shortcuts reached.");
    return;
  }

  shortcuts.push({
    name: name.trim().slice(0, 30),
    url
  });

  saveShortcuts(shortcuts);
  renderShortcuts();
});

// Settings
function readSettings() {
  try {
    const settings = JSON.parse(
      safeStorageGet("vesselSettings", "{}")
    );

    return {
      theme: ["dark", "light"].includes(settings.theme)
        ? settings.theme : "dark",
      searchEngine: ["google", "bing", "duckduckgo"].includes(settings.searchEngine)
        ? settings.searchEngine : "google",
      animations: typeof settings.animations === "boolean"
        ? settings.animations : true
    };
  } catch {
    return {
      theme: "dark",
      searchEngine: "google",
      animations: true
    };
  }
}

function applySettings() {
  const settings = readSettings();

  document.body.classList.toggle(
    "light-theme",
    settings.theme === "light"
  );

  document.body.classList.toggle(
    "no-animations",
    !settings.animations
  );

  if ($("themeSelect")) $("themeSelect").value = settings.theme;
  if ($("engineSelect")) $("engineSelect").value = settings.searchEngine;
  if ($("animationToggle")) $("animationToggle").checked = settings.animations;
}

function updateSetting(key, value) {
  const settings = readSettings();
  settings[key] = value;

  safeStorageSet("vesselSettings", JSON.stringify(settings));
  applySettings();
}

$("settingsButton")?.addEventListener("click", () => {
  const panel = $("settingsPanel");
  if (panel) panel.hidden = !panel.hidden;
});

$("closeSettings")?.addEventListener("click", () => {
  if ($("settingsPanel")) $("settingsPanel").hidden = true;
});

$("themeSelect")?.addEventListener("change", event => {
  updateSetting("theme", event.target.value);
});

$("engineSelect")?.addEventListener("change", event => {
  updateSetting("searchEngine", event.target.value);
});

$("animationToggle")?.addEventListener("change", event => {
  updateSetting("animations", event.target.checked);
});

$("resetSettings")?.addEventListener("click", () => {
  safeStorageSet("vesselSettings", JSON.stringify({
    theme: "dark",
    searchEngine: "google",
    animations: true
  }));

  applySettings();
});

renderShortcuts();
applySettings();
