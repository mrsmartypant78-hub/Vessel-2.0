/* VESSEL 2.0 — SEARCH RESULTS BROWSER */

const VesselBrowser = {
  history: [],
  currentIndex: -1,

  open(input) {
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
      this.search(value);
    }
  },

  search(query) {
    const engine =
      VesselSettings.get("searchEngine") || "google";

    const engines = {
      google: "https://www.google.com/search?q=",
      bing: "https://www.bing.com/search?q=",
      duckduckgo: "https://duckduckgo.com/?q="
    };

    const url =
      engines[engine] + encodeURIComponent(query);

    this.navigate(url);
  },

  navigate(url) {
    this.history =
      this.history.slice(0, this.currentIndex + 1);

    this.history.push(url);
    this.currentIndex++;

    document.getElementById("homePage").style.display = "none";
    document.getElementById("browserViewer").style.display = "block";

    document.getElementById("browserAddress").value = url;
    document.getElementById("browserFrame").src = url;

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
    document.getElementById("browserFrame").contentWindow.location.reload();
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

document.getElementById("browserAddressForm")
  .addEventListener("submit", function(event) {
    event.preventDefault();
    VesselBrowser.open(
      document.getElementById("browserAddress").value
    );
  });

window.VesselBrowser = VesselBrowser;
