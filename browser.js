/* =================================
   VESSEL 2.0 — INTERNAL BROWSER
================================= */

const VesselBrowser = {
  history: [],
  currentIndex: -1,

  normalizeAddress(input) {
    const value = input.trim();
    if (!value) return null;

    if (!/^https?:\/\//i.test(value)) {
      return "https://" + value;
    }

    return value;
  },

  open(input) {
    const value = input.trim();
    if (!value) return;

    // Website address
    if (/^https?:\/\//i.test(value) ||
        /^([a-z0-9-]+\.)+[a-z]{2,}([/:?#].*)?$/i.test(value)) {
      const address = this.normalizeAddress(value);

      this.history = this.history.slice(0, this.currentIndex + 1);
      this.history.push(address);
      this.currentIndex++;

      this.display(address);
      return;
    }

    // Otherwise, treat it as a search
    const engine = VesselSettings.get("searchEngine") || "google";

    const engines = {
      google: "https://www.google.com/search?q=",
      bing: "https://www.bing.com/search?q=",
      duckduckgo: "https://duckduckgo.com/?q="
    };

    const url = engines[engine] + encodeURIComponent(value);
    this.showSearch(value, url);
  },

  display(address) {
    const home = document.getElementById("homePage");
    const viewer = document.getElementById("browserViewer");
    const frame = document.getElementById("browserFrame");
    const addressBar = document.getElementById("browserAddress");

    home.style.display = "none";
    viewer.style.display = "block";

    if (addressBar) addressBar.value = address;

    frame.src = address;
    this.updateButtons();
  },

  showSearch(query, url) {
    const home = document.getElementById("homePage");
    const viewer = document.getElementById("browserViewer");
    const frame = document.getElementById("browserFrame");
    const addressBar = document.getElementById("browserAddress");

    this.history = this.history.slice(0, this.currentIndex + 1);
    this.history.push(url);
    this.currentIndex++;

    home.style.display = "none";
    viewer.style.display = "block";

    if (addressBar) addressBar.value = query;

    frame.srcdoc = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <style>
          body {
            background: #080808;
            color: white;
            font-family: Arial, sans-serif;
            text-align: center;
            padding: 35px 15px;
          }
          h1 { letter-spacing: 5px; }
          .result {
            font-size: 42px;
            margin-top: 35px;
          }
          a { color: #9ac7ff; }
          input {
            width: 80%;
            padding: 12px;
            border-radius: 20px;
            border: 1px solid #555;
            background: #171717;
            color: white;
          }
        </style>
      </head>
      <body>
        <h1>VESSEL</h1>
        <p>Search results for: ${this.escapeHTML(query)}</p>
        <form action="${url}" method="GET">
          <input value="${this.escapeHTML(query)}" readonly>
        </form>
        <p>Search results can't always be embedded by external search engines.</p>
        <a href="${url}" target="_blank" rel="noopener">Open search results</a>
      </body>
      </html>
    `;

    this.updateButtons();
  },

  escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  },

  back() {
    if (this.currentIndex > 0) {
      this.currentIndex--;
      this.loadHistory();
    }
  },

  forward() {
    if (this.currentIndex < this.history.length - 1) {
      this.currentIndex++;
      this.loadHistory();
    }
  },

  loadHistory() {
    const url = this.history[this.currentIndex];

    if (url.includes("/search?") || url.includes("duckduckgo.com/?q=")) {
      this.showSearchFromHistory(url);
    } else {
      this.display(url);
    }
  },

  showSearchFromHistory(url) {
    const frame = document.getElementById("browserFrame");
    frame.src = url;
    this.updateButtons();
  },

  refresh() {
    const frame = document.getElementById("browserFrame");
    if (frame) {
      if (frame.srcdoc) {
        frame.srcdoc = frame.srcdoc;
      } else {
        frame.src = frame.src;
      }
    }
  },

  goHome() {
    document.getElementById("browserViewer").style.display = "none";
    document.getElementById("homePage").style.display = "block";
  },

  updateButtons() {
    document.getElementById("browserBack").disabled =
      this.currentIndex <= 0;

    document.getElementById("browserForward").disabled =
      this.currentIndex >= this.history.length - 1;
  }
};

window.VesselBrowser = VesselBrowser;
