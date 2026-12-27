const VesselSettings = {
  defaults: {
    theme: "dark",
    searchEngine: "google",
    animations: true
  },

  get(key) {
    const settings = JSON.parse(
      localStorage.getItem("vesselSettings") || "{}"
    );

    return settings[key] ?? this.defaults[key];
  },

  set(key, value) {
    const settings = JSON.parse(
      localStorage.getItem("vesselSettings") || "{}"
    );

    settings[key] = value;

    localStorage.setItem(
      "vesselSettings",
      JSON.stringify(settings)
    );
  },

  reset() {
    localStorage.removeItem("vesselSettings");
  }
};

window.VesselSettings = VesselSettings;
