// Default settings and the one-click comfort preset.
const DEFAULTS = {
  comfortMode: false,
  reduceMotion: false,
  saturation: 100,
  brightness: 100,
  fontSize: 100,
  reduceClutter: false
};

const PRESET = {
  comfortMode: true,
  reduceMotion: true,
  saturation: 80,
  brightness: 90,
  fontSize: 120,
  reduceClutter: true
};

const controls = {
  reduceMotion: "motion",
  saturation: "saturation",
  brightness: "brightness",
  fontSize: "fontSize",
  reduceClutter: "clutter"
};

const get = (id) => document.getElementById(id);
let current = { ...DEFAULTS };

// Update the slider fill, value, and 100% reference line.
function updateSlider(id) {
  const slider = get(id);
  const min = Number(slider.min);
  const max = Number(slider.max);
  const value = Number(slider.value);

  slider.style.setProperty("--fill", `${(value - min) / (max - min) * 100}%`);
  slider.parentElement.style.setProperty("--mark", `${(100 - min) / (max - min) * 100}%`);
  get(`${id}Value`).textContent = `${value}%`;
}

// Show the saved settings in the popup.
function render() {
  for (const [key, id] of Object.entries(controls)) {
    const input = get(id);
    if (input.type === "checkbox") {
      input.checked = current[key];
    } else {
      input.value = current[key];
      updateSlider(id);
    }
  }

  get("comfortButton").setAttribute("aria-pressed", String(current.comfortMode));
  get("comfortLabel").innerHTML = current.comfortMode
    ? "Disable<br>Comfort Mode"
    : "Enable<br>Comfort Mode";
}

function save(changes) {
  current = { ...current, ...changes };
  chrome.storage.local.set(current);
  render();
}

// Restore settings when the popup opens.
chrome.storage.local.get(DEFAULTS, (settings) => {
  current = { ...DEFAULTS, ...settings };
  render();
});

get("comfortButton").addEventListener("click", () => {
  save(current.comfortMode ? DEFAULTS : PRESET);
});

// Changing one control exits Comfort Mode without resetting other values.
for (const [key, id] of Object.entries(controls)) {
  const input = get(id);
  const eventName = input.type === "checkbox" ? "change" : "input";

  input.addEventListener(eventName, () => {
    const value = input.type === "checkbox" ? input.checked : Number(input.value);
    save({ [key]: value, comfortMode: false });
  });
}

get("reset").addEventListener("click", () => save(DEFAULTS));
