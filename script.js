function navigate(value) {
  value = value.trim();
  if (!value) return;

  if (/^https?:\/\//i.test(value)) {
    location.href = value;
  } else if (/^[\w-]+\.[a-z]{2,}/i.test(value)) {
    location.href = "https://" + value;
  } else {
    location.href = "https://www.google.com/search?q=" +
      encodeURIComponent(value);
  }
}

document.getElementById("addressForm").addEventListener("submit", e => {
  e.preventDefault();
  navigate(document.getElementById("address").value);
});

document.getElementById("searchForm").addEventListener("submit", e => {
  e.preventDefault();
  navigate(document.getElementById("webSearch").value);
});

const shortcuts = document.getElementById("shortcuts");
const addButton = document.getElementById("addShortcut");

let saved = JSON.parse(localStorage.getItem("vesselShortcuts") || "[]");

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
      saved.splice(index, 1);
      localStorage.setItem("vesselShortcuts", JSON.stringify(saved));
      renderShortcuts();
    };

    shortcuts.appendChild(button);
  });

  shortcuts.appendChild(addButton);
}

addButton.onclick = () => {
  const name = prompt("Shortcut name?");
  if (!name) return;

  const url = prompt("Website address?");
  if (!url) return;

  saved.push({
    name: name.slice(0, 2).toUpperCase(),
    url
  });

  localStorage.setItem("vesselShortcuts", JSON.stringify(saved));
  renderShortcuts();
};

renderShortcuts();
