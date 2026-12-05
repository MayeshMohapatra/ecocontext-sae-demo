"use strict";
const $ = (id) => document.getElementById(id);
const data = window.PROJECT_DATA;
const photos = window.PHOTO_DATA;
const colors = { ink: "#162f2a", line: "#bfd0c4", kept: "#3e7658", zeroed: "#8c9890", special: "#71469a", cutoff: "#96501d" };
const format = (v, decimals = 2) => Number(v).toFixed(decimals);
const signed = (v, n = 2) => (v < 0 ? "−" : "+") + Math.abs(v).toFixed(n);
const asset = (file) => "assets/" + file;

const cases = [
  { id: "shrike", bird: "Great Gray Shrike", title: "What if we hide the snow?", kind: "Snow" },
  { id: "woodpecker", bird: "Gray-headed Woodpecker", title: "Snowy vs. snow-free", kind: "Matched pair" },
  { id: "snipe", bird: "Wilson’s Snipe", title: "Fires at 0% estimated snow", kind: "Counterexample" },
  { id: "starling", bird: "European Starling", title: "Blur the grass", kind: "Vegetation" },
  { id: "tit", bird: "Azure Tit", title: "A lower-NDVI scene", kind: "Vegetation" }
];
function make(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}
function creditLink(view) {
  const credit = Object.assign(document.createElement("a"), { href: view.source, textContent: view.credit });
  const cc0 = view.license === "CC0";
  const license = Object.assign(document.createElement("a"), {
    href: cc0 ? "https://creativecommons.org/publicdomain/zero/1.0/" : "https://creativecommons.org/licenses/by/4.0/",
    textContent: cc0 ? "CC0" : "CC BY"
  });
  return [credit, " · ", license, view.edited ? " · cropped and edited" : " · cropped"];
}
for (const item of cases) {
  const card = make("button", "scenario-card");
  card.type = "button";
  card.dataset.scene = item.id;
  const thumb = Object.assign(make("img"), {src: asset(photos[item.id][0].photo), alt: "", loading: "lazy"});
  card.append(thumb, make("span", "scenario-kind", item.kind), make("strong", "", item.title),
    make("span", "scenario-bird", item.bird));
  card.onclick = () => { $("scene").value = item.id; renderScene(); };
  $("scenario-grid").append(card);
}
const featured = cases.filter(({id}) => ["shrike", "snipe", "starling"].includes(id));
for (const item of featured) {
  const view = photos[item.id][0];
  const button = make("button", "", item.bird.replace("Great Gray ", "").replace("Wilson’s ", "").replace("European ", ""));
  button.type = "button";
  button.setAttribute("aria-pressed", String(item.id === "shrike"));
  button.onclick = () => {
    [...$("hero-picker").children].forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
    $("hero-image").src = asset(view.photo);
    $("hero-image").alt = view.alt;
    $("hero-bird").textContent = item.bird;
    $("hero-credit").textContent = "Photo: " + view.credit + " · " + view.license.replace("-", " ");
    $("scene").value = item.id;
    renderScene();
  };
  $("hero-picker").append(button);
}
function renderScene() {
  const scene = photos[$("scene").value];
  for (const button of $("scenario-grid").children) {
    button.setAttribute("aria-pressed", String(button.dataset.scene === $("scene").value));
  }
  const setView = (view, active) => {
    [...$("views").children].forEach((button) => button.setAttribute("aria-pressed", String(button === active)));
    $("base-photo").src = asset(view.photo);
    $("base-photo").alt = view.alt;
    $("overlay-photo").hidden = !view.map;
    if (view.map) $("overlay-photo").src = asset(view.map);
    $("overlay-control").hidden = !view.map;
    $("blur-window").hidden = !view.window;
    if (view.window) {
      const {u0, v0, side} = view.window;
      Object.assign($("blur-window").style, {
        left: u0 * 100 + "%", top: v0 * 100 + "%", width: side * 100 + "%", height: side * 100 + "%"
      });
    }
    $("photo-badge").textContent = view.label;
    $("photo-stats").replaceChildren(...view.stats.map((score) => Object.assign(document.createElement("span"), { textContent: score })));
    $("photo-explanation").textContent = view.description;
    $("photo-credit").replaceChildren(...creditLink(view));
  };
  $("views").replaceChildren(...scene.map((view, i) => {
    const button = Object.assign(document.createElement("button"), { type: "button", textContent: view.label });
    button.setAttribute("aria-pressed", String(i === 0));
    button.addEventListener("click", () => setView(view, button));
    return button;
  }));
  setView(scene[0], $("views").firstElementChild);
}
$("scene").addEventListener("change", renderScene);
$("opacity").addEventListener("input", () => {
  $("overlay-photo").style.opacity = $("opacity").value / 100;
  $("opacity-value").value = $("opacity").value + "%";
});

const comparison = { encoder: "BioCLIP 2", mode: "map" };
function renderComparison() {
  for (const button of $("encoder-choices").children) {
    button.setAttribute("aria-pressed", String(button.textContent === comparison.encoder));
  }
  for (const button of $("comparison-views").children) {
    button.setAttribute("aria-pressed", String(button.dataset.mode === comparison.mode));
  }
  $("comparison-grid").replaceChildren(...window.ENCODER_COMPARISON[comparison.encoder].map((view) => {
    const figure = make("figure", "comparison-card");
    const showingMap = comparison.mode === "map";
    const caption = make("figcaption", "comparison-caption");
    const rank = "Rank " + view.rank.toLocaleString("en-US");
    caption.append(make("h3", "", view.condition + " · " + format(view.snow, 1) + "% estimated snow"),
      make("p", "comparison-metrics", "Latent " + view.latent + " · " + rank + " · score " + format(view.score)),
      make("span", view.retained ? "status-kept" : "status-zeroed", view.retained ? "Retained in Top-32" : "Outside Top-32"));
    const credit = make("p", "note comparison-credit");
    credit.append(...creditLink({source:view.source, credit:"joy4birds", license:"CC0", edited:showingMap}));
    caption.append(credit);
    const image = Object.assign(make("img"), {src:asset(showingMap ? view.map : view.photo), loading:"lazy",
      alt:view.condition + " Black-capped Chickadee" + (showingMap ? " with signed blur sensitivity overlay" : "")});
    figure.append(image, caption);
    return figure;
  }));
}
for (const encoder of Object.keys(window.ENCODER_COMPARISON)) {
  const button = make("button", "", encoder);
  button.type = "button";
  button.onclick = () => { comparison.encoder = encoder; renderComparison(); };
  $("encoder-choices").append(button);
}
for (const button of $("comparison-views").children) {
  button.onclick = () => { comparison.mode = button.dataset.mode; renderComparison(); };
}
renderComparison();

function drawBars(canvas, count, k) {
  const {width, height} = canvas.getBoundingClientRect();
  const ratio = Math.min(window.devicePixelRatio || 1, 3);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const ctx = canvas.getContext("2d");
  ctx.scale(ratio, ratio);
  const margin = {left: 36, right: 13, top: 14, bottom: 25};
  const w = width - margin.left - margin.right, h = height - margin.top - margin.bottom;
  const min = count === data.scores.length ? -12 : 0;
  const y = (value) => margin.top + (12 - value) / (12 - min) * h;
  ctx.fillStyle = colors.ink;
  ctx.font = "12px system-ui";
  for (const tick of min < 0 ? [-10, 0, 10] : [0, 5, 10]) {
    ctx.strokeStyle = colors.line;
    ctx.beginPath(); ctx.moveTo(margin.left, y(tick)); ctx.lineTo(width - margin.right, y(tick)); ctx.stroke();
    ctx.fillText(String(tick), 3, y(tick) + 4);
  }
  const spacing = w / count;
  data.scores.slice(0, count).forEach(([latent, score], i) => {
    ctx.fillStyle = i >= k ? colors.zeroed : latent === 5541 ? colors.special : colors.kept;
    ctx.fillRect(margin.left + i * spacing, Math.min(y(score), y(0)), count > 100 ? spacing + .08 : spacing * .85, Math.abs(y(score) - y(0)));
  });
  ctx.fillStyle = colors.ink;
  const ranks = min < 0 ? [1, 2048, 4096, 6144, 8192] : [1, 16, 32, 48, 64, 72];
  ranks.forEach((rank, i) => {
    const label = rank.toLocaleString("en-US");
    const left = Math.max(margin.left, Math.min(margin.left + (rank - .5) * spacing - ctx.measureText(label).width / 2, width - 31));
    if (i < ranks.length - 1 || min < 0 || width > 370) ctx.fillText(label, left, height - 6);
  });
  if (count < 100) {
    const x = margin.left + k * spacing;
    ctx.strokeStyle = colors.cutoff; ctx.setLineDash([4, 3]);
    ctx.beginPath(); ctx.moveTo(x, margin.top); ctx.lineTo(x, y(0)); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = colors.cutoff;
    ctx.fillText("Top " + k, Math.min(x + 5, width - 53), 14);
  }
}
function renderRanking() {
  const k = Number($("k").value);
  $("k-value").value = k;
  drawBars($("rank-all"), data.scores.length, k);
  drawBars($("rank-zoom"), 72, k);
  $("cutoff").textContent = `Rank ${k}: ${format(data.scores[k - 1][1])} retained. Rank ${k + 1}: ${format(data.scores[k][1])} set to zero.`;
}
$("k").addEventListener("input", renderRanking);
$("reset-k").addEventListener("click", () => { $("k").value = 32; renderRanking(); });
window.addEventListener("resize", renderRanking);

function renderDepth() {
  const measure = $("measure").value, target = $("target").value, region = $("region").value;
  const rows = data[measure].filter((r) => r.target === target && r.region === region);
  const lookup = new Map(rows.map((r) => [r.encoder + r.block, r]));
  const encoders = ["BioCLIP 2", "DINOv3", "SigLIP 2", "MAE"];
  const blocks = [4, 8, 12, 16, 20, 24];
  const effect = measure === "effects";
  const grid = $("depth-grid");
  grid.innerHTML = `<thead><tr><th scope="col">Encoder / block</th>${blocks.map((b) => `<th scope="col">${b}</th>`).join("")}</tr></thead><tbody></tbody>`;
  let first;
  const prefer = {snow:"DINOv324", ndvi_snowfree:"DINOv38"};
  for (const encoder of encoders) {
    const tr = grid.tBodies[0].insertRow();
    const label = Object.assign(document.createElement("th"), { scope: "row", textContent: encoder });
    tr.append(label);
    for (const block of blocks) {
      const row = lookup.get(encoder + block);
      const value = row?.[effect ? "effect" : "gain"];
      const button = Object.assign(document.createElement("button"), {type:"button", textContent: value == null ? "—" : signed(effect ? value : value * 100) + (effect ? "" : " pp")});
      button.setAttribute("aria-label", `${encoder}, block ${block}: ${button.textContent}`);
      button.setAttribute("aria-pressed", "false");
      button.disabled = value == null;
      const intensity = Math.min(.75, Math.abs(value || 0) * (effect ? .75 : 24) + .10);
      button.style.backgroundColor = value >= 0 ? `rgba(53,129,84,${intensity})` : `rgba(119,73,160,${intensity})`;
      if (intensity > .57) button.style.color = "#10251c";
      button.onclick = () => {
        grid.querySelector('[aria-pressed="true"]')?.setAttribute("aria-pressed", "false");
        button.setAttribute("aria-pressed", "true");
        const interval = row.interval ? ` · 95% interval [${row.interval.map((v) => format(v)).join(", ")}]` : "";
        $("depth-detail").textContent = effect
          ? `${encoder} · block ${block} · latent ${row.latent} · d = ${signed(value)}${interval} · ${row.records.toLocaleString()} test photos`
          : `${encoder} · block ${block} · AUROC ${format(row.auroc, 3)} · ${signed(value * 100)} percentage points versus species + month`;
      };
      if (!button.disabled && (!first || encoder + block === prefer[target])) first = button;
      tr.insertCell().append(button);
    }
  }
  if (first) first.click();
  else $("depth-detail").textContent = "This target and region combination has no exported result.";
  $("depth-note").textContent = effect
    ? "Darker cells show larger standardized activation differences. Positive: higher on snowy, higher-NDVI, or water-like observations. Each cell may select a different latent. A dash means no qualifying feature or no reported result."
    : "Dense probe gain is the change in held-out AUROC after adding the full embedding to a species-and-month baseline. Values are percentage points.";
}
for (const id of ["target", "region", "measure"]) $(id).addEventListener("change", renderDepth);
renderScene(); renderRanking(); renderDepth();
