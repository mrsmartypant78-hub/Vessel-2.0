
const Browser = {
  history: [],
  currentIndex: -1,

  open(url) {
    let address = url.trim();

    if (!address) return;

    if (!/^https?:\/\//i.test(address)) {
      address = "https://" + address;
    }

    try {
      new URL(address);
    } catch {
      address = "https://www.google.com/search?q=" +
        encodeURIComponent(url);
    }

    this.history = this.history.slice(0, this.currentIndex + 1);
    this.history.push(address);
    this.currentIndex++;

    this.display(address);
  },

  display(url) {
    const viewer = document.getElementById("browserViewer");
    const frame = document.getElementById("browserFrame");
    const home = document.getElementById("homePage");

    if (!viewer || !frame) {
      console.error("Browser viewer elements are missing.");
      return;
    }

    if (home) home.style.display = "none";
    viewer.style.display = "block";

    frame.src = url;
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
    if (frame) frame.src = frame.src;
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

    if (back) back.disabled = this.currentIndex <= 0;
    if (forward) {
      forward.disabled = this.currentIndex >= this.history.length - 1;
    }
  }
};

window.VesselBrowser = Browser;
