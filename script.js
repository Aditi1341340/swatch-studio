const colorPicker = document.getElementById("base-color");
const hexInput = document.getElementById("hex-input");
const grid = document.getElementById("palette-grid");
const toastEl = document.getElementById("toast");
const shuffleBtn = document.getElementById("shuffle-btn");

// SVG Outfit Parts
const svgJacket = document.getElementById("svg-jacket");
const svgInner = document.getElementById("svg-inner");
const svgCuffL = document.getElementById("svg-cuff-l");
const svgCuffR = document.getElementById("svg-cuff-r");
const svgSkirt = document.getElementById("svg-skirt");
const svgWaist = document.getElementById("svg-waist");
const svgTie = document.getElementById("svg-tie");

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toastEl.classList.remove("show"), 1800);
}

function hexToHsl(hex) {
  let r = parseInt(hex.slice(1, 3), 16) / 255;
  let g = parseInt(hex.slice(3, 5), 16) / 255;
  let b = parseInt(hex.slice(5, 7), 16) / 255;

  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  return { h: h * 360, s: s * 100, l: l * 100 };
}

function hslToHex(h, s, l) {
  h = ((h % 360) + 360) % 360;
  s = Math.max(0, Math.min(100, s)) / 100;
  l = Math.max(0, Math.min(100, l)) / 100;

  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) =>
    l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));

  const toHex = (x) =>
    Math.round(x * 255).toString(16).padStart(2, "0").toUpperCase();

  return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`;
}

function renderPalette(hex) {
  const { h, s, l } = hexToHsl(hex);

  const baseHex = hex.toUpperCase();
  const tintHex = hslToHex(h, Math.max(s - 10, 8), Math.min(l + 28, 92));
  const analogLeft = hslToHex(h - 32, s, l);
  const analogRight = hslToHex(h + 32, s, l);
  const compHex = hslToHex(h + 180, s, l);

  // Recolor the live SVG Hanbok outfit
  svgJacket.setAttribute("fill", baseHex);
  svgInner.setAttribute("fill", tintHex);
  svgCuffL.setAttribute("fill", tintHex);
  svgCuffR.setAttribute("fill", tintHex);
  svgSkirt.setAttribute("fill", analogLeft);
  svgWaist.setAttribute("fill", analogRight);
  svgTie.setAttribute("fill", compHex);

  const pairings = [
    { role: "Base (Jacket)", hex: baseHex, tip: "Jeogori main body" },
    { role: "Tonal Tint", hex: tintHex, tip: "Inner collar & cuffs" },
    { role: "Analogous Left", hex: analogLeft, tip: "Pleated chima skirt" },
    { role: "Analogous Right", hex: analogRight, tip: "Waistband accent" },
    { role: "Complementary", hex: compHex, tip: "Goreum ribbon tie" }
  ];

  grid.innerHTML = pairings
    .map(
      (p) => `
      <article class="swatch-card" data-hex="${p.hex}">
        <div class="swatch-color" style="background:${p.hex}"></div>
        <div class="swatch-info">
          <span class="swatch-role">${p.role}</span>
          <span class="swatch-hex">${p.hex}</span>
          <span class="swatch-tip">${p.tip}</span>
        </div>
      </article>`
    )
    .join("");
}

colorPicker.addEventListener("input", (e) => {
  const hex = e.target.value.toUpperCase();
  hexInput.value = hex;
  renderPalette(hex);
});

hexInput.addEventListener("input", (e) => {
  const val = e.target.value.trim();
  if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
    colorPicker.value = val;
    renderPalette(val);
  }
});

document.querySelectorAll(".preset-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const hex = btn.dataset.hex;
    colorPicker.value = hex;
    hexInput.value = hex;
    renderPalette(hex);
  });
});

shuffleBtn.addEventListener("click", () => {
  const randomHex = hslToHex(Math.random() * 360, 28 + Math.random() * 35, 32 + Math.random() * 32);
  colorPicker.value = randomHex;
  hexInput.value = randomHex;
  renderPalette(randomHex);
});

grid.addEventListener("click", (e) => {
  const card = e.target.closest(".swatch-card");
  if (!card) return;
  const hex = card.dataset.hex;
  navigator.clipboard.writeText(hex).then(() => {
    showToast(`Copied ${hex} to clipboard`);
  });
});

renderPalette(colorPicker.value);