const shortcuts = document.getElementById("shortcuts");
const addButton = document.getElementById("addShortcut");

let saved = JSON.parse(
  localStorage.getItem("vesselShortcuts") || "[]"
);

function navigate(value) {
  value = value.trim();
  if (!value) return;

  let url;

  try {
    url = new URL(
      /^https?:\/\//i.test(value) ? value : "https://" + value
    );

    if (!["http:", "https:"].includes(url.protocol)) {
      throw new Error();
    }

    if (!value.includes(".") && !/^https?:\/\//i.test(value)) {
      throw new Error();
    }

    location.href = url.href;
  } catch {
    location.href =
      "https://www.google.com/search?q=" +
      encodeURIComponent(value);
  }
}

document.getElementById("addressForm").onsubmit = e => {
  e.preventDefault();
  navigate(document.getElementById("address").value);
};

document.getElementById("searchForm").onsubmit = e => {
  e.preventDefault();
  navigate(document.getElementById("webSearch").value);
};

function saveShortcuts() {
  localStorage.setItem(
    "vesselShortcuts",
    JSON.stringify(saved)
  );
}

function renderShortcuts() {
  shortcuts.innerHTML = "";

  saved.forEach((item, index) => {
    const button = document.createElement("button");

    button.className = "shortcut";
    button.textContent = item.name;
    button.title = item.url;

    button.onclick = () => navigate(item.url);

    button.oncontextmenu = e => {
      e.preventDefault();

      if (confirm("Remove this shortcut?")) {
        saved.splice(index, 1);
        saveShortcuts();
        renderShortcuts();
      }
    };

    shortcuts.appendChild(button);
  });

  shortcuts.appendChild(addButton);
}

addButton.onclick = () => {
  const name = prompt("Enter shortcut name:");
  if (!name) return;

  const url = prompt("Enter website address:");
  if (!url) return;

  saved.push({
    name: name.slice(0, 2).toUpperCase(),
    url: url.trim()
  });

  saveShortcuts();
  renderShortcuts();
};

renderShortcuts();
