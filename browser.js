
/* VESSEL 2.0 — INTERNAL SEARCH BROWSER */

const VesselBrowser = {
  history: [],
  currentIndex: -1,

  async open(input) {
    const value = input.trim();
    if (!value) return;

    const isWebsite =
      /^(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}([/:?#].*)?$/i.test(value);

    if (isWebsite) {
      const address = /^https?:\/\//i.test(value)
        ? value
        : "https://" + value;

      this.navigate(address);
    } else {
      await this.search(value);
    }
  },

  async search(query) {
    const home = document.getElementById("homePage");
    const viewer = document.getElementById("browserViewer");
    const frame = document.getElementById("browserFrame");

    home.style.display = "none";
    viewer.style.display = "block";

    frame.removeAttribute("src");
    frame.srcdoc = `
      <body style="background:#080808;color:white;font-family:Arial;padding:25px">
        <h2>VESSEL</h2>
        <p>Searching for ${this.escapeHTML(query)}...</p>
      </body>
    `;

    try {
      const response = await fetch(
        "https://vesselsearch.mrsmartypant78.workers.dev/search?q=" +
        encodeURIComponent(query)
      );

      const data = await response.json();

      if (!response.ok || !Array.isArray(data.results)) {
        throw new Error(data.error || "Search failed");
      }

      this.showResults(query, data.results);

    } catch (error) {
      frame.srcdoc = `
        <body style="background:#080808;color:white;font-family:Arial;padding:25px">
          <h2>VESSEL</h2>
          <h3>Search unavailable</h3>
          <p>${this.escapeHTML(error.message)}</p>
          <button onclick="parent.VesselBrowser.goHome()">Back</button>
        </body>
      `;
    }
  },

  showResults(query, results) {
    const frame = document.getElementById("browserFrame");

    const cards = results.map(result => `
      <article style="margin:25px 0">
        <a href="${this.escapeHTML(result.url)}"
           target="_blank"
           rel="noopener noreferrer"
           style="color:#8ab4f8;font-size:20px;text-decoration:none">
          ${this.escapeHTML(result.title)}
        </a>
        <p style="color:#aaa;font-size:13px;overflow-wrap:anywhere">
          ${this.escapeHTML(result.url)}
        </p>
        <p style="color:#ddd;line-height:1.5">
          ${this.escapeHTML(result.description)}
        </p>
      </article>
    `).join("");

    frame.srcdoc = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <style>
          body {
            background:#080808;
            color:white;
            font-family:Arial,sans-serif;
            padding:25px;
            max-width:850px;
            margin:auto;
          }
          h1 { letter-spacing:5px; }
          input {
            width:100%;
            box-sizing:border-box;
            padding:14px;
            border-radius:25px;
            border:1px solid #555;
            background:#171717;
            color:white;
          }
          article { border-bottom:1px solid #222;padding-bottom:15px; }
        </style>
      </head>
      <body>
        <h1>VESSEL</h1>
        <form id="searchForm">
          <input id="searchBox" value="${this.escapeHTML(query)}">
        </form>
        <p style="color:#999">${results.length} results</p>
        ${cards || "<p>No results found.</p>"}
        <script>
          document.getElementById("searchForm").addEventListener("submit", e => {
            e.preventDefault();
            parent.VesselBrowser.search(
              document.getElementById("searchBox").value
            );
          });
        <\/script>
      </body>
      </html>
    `;
  },

  navigate(url) {
    const address = /^https?:\/\//i.test(url)
      ? url
      : "https://" + url;

    this.history = this.history.slice(0, this.currentIndex + 1);
    this.history.push(address);
    this.currentIndex++;

    document.getElementById("homePage").style.display = "none";
    document.getElementById("browserViewer").style.display = "block";
    document.getElementById("browserAddress").value = address;
    document.getElementById("browserFrame").src = address;

    this.updateButtons();
  },

  back() {
    if (this.currentIndex > 0) {
      this.currentIndex--;
      this.load();
    }
  },

  forward() {
    if (this.currentIndex < this.history.length - 1) {
      this.currentIndex++;
      this.load();
    }
  },

  load() {
    const url = this.history[this.currentIndex];
    document.getElementById("browserAddress").value = url;
    document.getElementById("browserFrame").src = url;
    this.updateButtons();
  },

  refresh() {
    const frame = document.getElementById("browserFrame");
    if (frame.srcdoc) {
      this.search(" ");
    } else {
      frame.src = frame.src;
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
  },

  escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  }
};

document.getElementById("browserAddressForm")
  .addEventListener("submit", event => {
    event.preventDefault();
    VesselBrowser.open(
      document.getElementById("browserAddress").value
    );
  });

window.VesselBrowser = VesselBrowser;
