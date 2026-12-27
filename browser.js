
/* =================================
   VESSEL 2.0 — INTERNAL BROWSER
================================= */

const VesselBrowser = {
  history: [],
  currentIndex: -1,

  normalizeAddress(input) {
    let address = input.trim();

    if (!address) return null;

    // Automatically add HTTPS
    if (!/^https?:\/\//i.test(address)) {
      address = "https://" + address;
    }

    try {
      const parsed = new URL(address);

      if (!parsed.hostname.includes(".")) {
        throw new Error("Not a website");
      }

      return parsed.href;
    } catch {
      return "https://www.google.com/search?q=" +
        encodeURIComponent(input.trim());
    }
  },

  open(input) {
    const address = this.normalizeAddress(input);

    if (!address) return;

    this.history = this.history.slice(
      0,
      this.currentIndex + 1
    );

    this.history.push(address);
    this.currentIndex++;

    this.display(address);
  },

  display(address) {
    const home = document.getElementById("homePage");
    const viewer = document.getElementById("browserViewer");
    const frame = document.getElementById("browserFrame");
    const addressBar = document.getElementById("browserAddress");

    if (!viewer || !frame) {
      console.error("VESSEL browser elements are missing.");
      return;
    }

    if (home) home.style.display = "none";

    viewer.style.display = "block";

    if (addressBar) {
      addressBar.value = address;
    }

    frame.src = address;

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
    const frame = document.getElementById("browserFrame");

    if (frame) {
      frame.src = this.history[this.currentIndex];
    }
  },

  goHome() {
    const viewer = document.getElementById("browserViewer");
    const home = document.getElementById("homePage");

    if (viewer) viewer.style.display = "none";
    if (home) home.style.display = "block";
  },

  updateButtons() {
    const back = document.getElementById("browserBack");
    const forward = document.getElementById("browserForward");

    if (back) {
      back.disabled = this.currentIndex <= 0;
    }

    if (forward) {
      forward.disabled =
        this.currentIndex >= this.history.length - 1;
    }
  }
};

// Make available to the rest of VESSEL
window.VesselBrowser = VesselBrowser;
