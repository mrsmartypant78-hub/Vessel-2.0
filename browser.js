/* =================================
   VESSEL 2.0 — INTERNAL BROWSER
================================= */

const VesselBrowser = {
  history: [],
  currentIndex: -1,

  normalizeAddress(input) {
    let address = input.trim();

    if (!address) return null;

    if (!/^https?:\/\//i.test(address)) {
      address = "https://" + address;
    }

    try {
      const parsed = new URL(address);

      if (!parsed.hostname.includes(".")) {
        throw new Error("Invalid address");
      }

      return parsed.href;
    } catch {
      return null;
    }
  },

  open(input) {
    const address = this.normalizeAddress(input);

    if (!address) return;

    this.history = this.history.slice(0, this.currentIndex + 1);
    this.history.push(address);
    this.currentIndex++;

    this.display(address);
  },

  showSearch(query, url) {
    this.history = this.history.slice(0, this.currentIndex + 1);
    this.history.push(url);
    this.currentIndex++;

    const home = document.getElementById("homePage");
    const viewer = document.getElementById("browserViewer");

    home.style.display = "none";
    viewer.style.display = "block";

    viewer.innerHTML = `
      <div style="
        background:#080808;
        color:white;
        min-height:100vh;
        padding:25px;
        font-family:Arial,sans-serif;
      ">
        <button onclick="VesselBrowser.goHome()">← Home</button>

        <h1 style="text-align:center;margin-top:40px">
          VESSEL Search
        </h1>

        <p style="text-align:center;color:#aaa">
          Search results for: ${this.escapeHTML(query)}
        </p>

        <div style="max-width:650px;margin:30px auto;text-align:center">
          <p>Search results are provided by your selected search engine.</p>
          <a
            href="${url}"
            target="_blank"
            rel="noopener"
            style="color:#9ac7ff"
          >
            Open results in a new tab
          </a>
        </div>
      </div>
    `;

    this.updateButtons();
  },

  escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[character]);
  },

  display(address) {
    const home = document.getElementById("homePage");
    const viewer = document.getElementById("browserViewer");

    viewer.innerHTML = `
      <div id="browserToolbar">
        <button onclick="VesselBrowser.goHome()">⌂</button>
        <button onclick="VesselBrowser.back()">←</button>
        <button onclick="VesselBrowser.forward()">→</button>
        <button onclick="VesselBrowser.refresh()">↻</button>

        <input
          id="browserAddress"
          value="${this.escapeHTML(address)}"
          style="flex:1"
        >

        <button onclick="
          VesselBrowser.open(document.getElementById('browserAddress').value)
        ">Go</button>
      </div>

      <iframe
        id="browserFrame"
        src="${this.escapeHTML(address)}"
        style="width:100%;height:calc(100vh - 55px);border:0"
        allowfullscreen
      ></iframe>
    `;

    home.style.display = "none";
    viewer.style.display = "block";

    this.updateButtons();
  },

  back() {
    if (this.currentIndex > 0) {
      this.currentIndex--;
      this.display(this.history[this.currentIndex]);
    }
  },

  forward() {
    if (this.currentIndex < this.history.length - 1) {
      this.currentIndex++;
      this.display(this.history[this.currentIndex]);
    }
  },

  refresh() {
    if (this.currentIndex >= 0) {
      this.display(this.history[this.currentIndex]);
    }
  },

  goHome() {
    document.getElementById("browserViewer").style.display = "none";
    document.getElementById("homePage").style.display = "block";
  },

  updateButtons() {}
};

window.VesselBrowser = VesselBrowser;
