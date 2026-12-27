
"use strict";

const VesselBrowser = (() => {
  const history = [];
  let historyIndex = -1;
  let currentRequest = 0;

  const $ = id => document.getElementById(id);

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  }

  function showViewer() {
    $("homePage").style.display = "none";
    $("browserViewer").style.display = "block";
  }

  function goHome() {
    currentRequest++;
    $("browserViewer").style.display = "none";
    $("homePage").style.display = "block";
    updateButtons();
  }

  function validURL(input) {
    let address = input.trim();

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

  function addHistory(type, value) {
    history.splice(historyIndex + 1);
    history.push({ type, value });
    historyIndex = history.length - 1;
    updateButtons();
  }

  function open(input, save = true) {
    const value = input.trim();
    if (!value) return;

    const address = validURL(value);

    if (address && (
      /^https?:\/\//i.test(value) ||
      /^[^\s]+\.[a-z]{2,}(\/.*)?$/i.test(value)
    )) {
      navigate(address, save);
    } else {
      search(value, save);
    }
  }

  async function search(query, save = true) {
    query = query.trim();
    if (!query) return;

    const requestID = ++currentRequest;

    if (save) addHistory("search", query);

    showViewer();

    $("browserAddress").value = query;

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
            padding: 25px;
          }
          .loading {
            text-align: center;
            margin-top: 100px;
            color: #aaa;
          }
        </style>
      </head>
      <body>
        <div class="loading">Searching the web...</div>
      </body>
      </html>
    `;

    try {
      const response = await fetch(
        "https://vesselsearch.mrsmartypant78.workers.dev/search?q=" +
        encodeURIComponent(query)
      );

      if (!response.ok) {
        throw new Error("Search service returned an error.");
      }

      const data = await response.json();

      if (requestID !== currentRequest) return;

      if (data.error) throw new Error(data.error);

      showResults(query, data.results || []);

    } catch (error) {
      if (requestID !== currentRequest) return;

      showMessage(
        "Search unavailable",
        error.message || "Could not load search results."
      );
    }
  }

  function showMessage(title, message) {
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
            padding: 30px;
            text-align: center;
          }
          h2 { margin-top: 100px; }
          p { color: #aaa; }
        </style>
      </head>
      <body>
        <h2>${escapeHTML(title)}</h2>
        <p>${escapeHTML(message)}</p>
      </body>
      </html>
    `;
  }

  function showResults(query, results) {
    const cards = results.map(item => {
      const url = validURL(item.url || "");
      if (!url) return "";

      return `
        <article class="result">
          <a href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">
            ${escapeHTML(item.title || "Untitled")}
          </a>
          <div class="url">${escapeHTML(url)}</div>
          <p>${escapeHTML(item.description || "")}</p>
        </article>
      `;
    }).join("");

    const content = cards || "<p>No results found.</p>";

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
            padding: 22px;
            max-width: 850px;
            margin: auto;
          }
          h1 { font-size: 26px; }
          .result {
            padding: 18px 0;
            border-bottom: 1px solid #292929;
          }
          a {
            color: #8ab4f8;
            font-size: 19px;
            text-decoration: none;
          }
          a:hover { text-decoration: underline; }
          .url {
            color: #83b58b;
            font-size: 12px;
            margin-top: 6px;
            overflow-wrap: anywhere;
          }
          p {
            color: #bbb;
            line-height: 1.5;
          }
        </style>
      </head>
      <body>
        <h1>Results for ${escapeHTML(query)}</h1>
        ${content}
      </body>
      </html>
    `;
  }

  function navigate(address, save = true) {
    const url = validURL(address);
    if (!url) {
      showMessage("Invalid address", "Please enter a valid website address.");
      return;
    }

    currentRequest++;

    if (save) addHistory("url", url);

    showViewer();
    $("browserAddress").value = url;
    $("browserFrame").src = url;
  }

  function load(entry) {
    if (!entry) return;

    if (entry.type === "search") {
      search(entry.value, false);
    } else {
      navigate(entry.value, false);
    }

    updateButtons();
  }

  function back() {
    if (historyIndex <= 0) return;

    historyIndex--;
    load(history[historyIndex]);
  }

  function forward() {
    if (historyIndex >= history.length - 1) return;

    historyIndex++;
    load(history[historyIndex]);
  }

  function refresh() {
    const entry = history[historyIndex];
    if (!entry) return;

    load(entry);
  }

  function openExternal() {
    const address = $("browserAddress").value.trim();
    const url = validURL(address);

    if (!url) return;

    window.open(url, "_blank", "noopener,noreferrer");
  }

  function updateButtons() {
    if ($("browserBack")) {
      $("browserBack").disabled = historyIndex <= 0;
    }

    if ($("browserForward")) {
      $("browserForward").disabled =
        historyIndex >= history.length - 1;
    }
  }

  $("browserAddressForm")?.addEventListener("submit", event => {
    event.preventDefault();
    open($("browserAddress").value);
  });

  return {
    open,
    search,
    navigate,
    goHome,
    back,
    forward,
    refresh,
    openExternal,
    updateButtons
  };
})();

window.VesselBrowser = VesselBrowser;
