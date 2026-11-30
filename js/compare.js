// Panel lateral de comparación: aparece al presionar el botón de ordenar.
// Calcula de antemano cuánto trabajo haría cada método con los datos actuales
// y va llenando en vivo la barra del método que se está ejecutando.

const ALGORITHMS = [
  { key: "bubble",    name: "Bubble" },
  { key: "insertion", name: "Insertion" },
  { key: "merge",     name: "Merge" }
];

const METRICS = [
  { key: "comparisons", container: "barsComparisons" },
  { key: "moves",       container: "barsMoves" }
];

const $ = (id) => document.getElementById(id);

let totals = null;
let selectedKey = null;

function countBubble(prices, asc) {
  const a = [...prices];
  let comparisons = 0, moves = 0, n = a.length, finished = false;

  while (n > 1 && !finished) {
    finished = true;
    for (let j = 0; j < n - 1; j++) {
      comparisons++;
      if (asc ? a[j] > a[j + 1] : a[j] < a[j + 1]) {
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
        moves++;
        finished = false;
      }
    }
    n--;
  }
  return { comparisons, moves };
}

function countInsertion(prices, asc) {
  const a = [...prices];
  let comparisons = 0, moves = 0;

  for (let i = 1; i < a.length; i++) {
    const key = a[i];
    let j = i - 1;
    while (j >= 0) {
      comparisons++;
      if (asc ? a[j] > key : a[j] < key) {
        a[j + 1] = a[j];
        a[j] = key;
        moves++;
        j--;
      } else break;
    }
  }
  return { comparisons, moves };
}

function countMerge(prices, asc) {
  const a = [...prices];
  let comparisons = 0, moves = 0;

  const goesFirst = (x, y) => (asc ? x <= y : x >= y);

  function sort(start, end) {
    if (end - start < 2) return;
    const mid = Math.floor((start + end) / 2);
    sort(start, mid);
    sort(mid, end);

    const left = a.slice(start, mid);
    const right = a.slice(mid, end);
    const merged = [];
    let i = 0, k = 0;

    while (i < left.length && k < right.length) {
      comparisons++;
      if (goesFirst(left[i], right[k])) merged.push(left[i++]);
      else merged.push(right[k++]);
    }
    while (i < left.length) merged.push(left[i++]);
    while (k < right.length) merged.push(right[k++]);

    merged.forEach((value, t) => { a[start + t] = value; });
    moves += merged.length;
  }

  sort(0, a.length);
  return { comparisons, moves };
}

const counters = { bubble: countBubble, insertion: countInsertion, merge: countMerge };

function buildBars() {
  METRICS.forEach(metric => {
    const box = $(metric.container);
    box.innerHTML = "";

    ALGORITHMS.forEach(algo => {
      const col = document.createElement("div");
      col.className = "cp-col";
      col.dataset.algo = algo.key;

      const value = document.createElement("span");
      value.className = "cp-val";
      value.textContent = "0";

      const plot = document.createElement("div");
      plot.className = "cp-plot";

      const bar = document.createElement("div");
      bar.className = "cp-bar";

      const fill = document.createElement("i");
      fill.className = "cp-fill";

      const name = document.createElement("span");
      name.className = "cp-name";
      name.textContent = algo.name;

      bar.appendChild(fill);
      plot.appendChild(bar);
      col.append(value, plot, name);
      box.appendChild(col);
    });
  });
}

function column(metricKey, algoKey) {
  const metric = METRICS.find(m => m.key === metricKey);
  return $(metric.container).querySelector(`[data-algo="${algoKey}"]`);
}

export function openComparison(prices, asc, selected) {
  const panel = $("comparePanel");
  if (!panel) return;

  totals = {};
  ALGORITHMS.forEach(algo => {
    totals[algo.key] = counters[algo.key](prices, asc);
  });
  selectedKey = selected;

  buildBars();

  $("compareCount").textContent =
    `n = ${prices.length} ${prices.length === 1 ? "producto" : "productos"}`;

  panel.hidden = false;
  $("catalogBody").classList.add("has-panel");
  panel.offsetHeight; // fuerza el reflow para que las barras se animen al crecer

  METRICS.forEach(metric => {
    const max = Math.max(...ALGORITHMS.map(a => totals[a.key][metric.key]), 1);

    ALGORITHMS.forEach(algo => {
      const col = column(metric.key, algo.key);
      const value = totals[algo.key][metric.key];
      const live = algo.key === selected;

      col.classList.toggle("is-live", live);
      col.querySelector(".cp-val").textContent =
        live ? "0" : value.toLocaleString("es-MX");
      col.querySelector(".cp-bar").style.height =
        value > 0 ? `${Math.max((value / max) * 100, 4)}%` : "0%";
    });
  });
}

export function updateComparison(key, comparisons, moves) {
  const panel = $("comparePanel");
  if (!totals || !panel || panel.hidden || key !== selectedKey) return;

  const current = { comparisons, moves };

  METRICS.forEach(metric => {
    const col = column(metric.key, key);
    const total = totals[key][metric.key];
    const value = current[metric.key];
    const percent = total > 0 ? Math.min((value / total) * 100, 100) : 0;

    col.querySelector(".cp-fill").style.height = `${percent}%`;
    col.querySelector(".cp-val").textContent = value.toLocaleString("es-MX");
  });
}

export function closeComparison() {
  const panel = $("comparePanel");
  if (!panel) return;

  panel.hidden = true;
  $("catalogBody").classList.remove("has-panel");
  totals = null;
  selectedKey = null;
}

const closeButton = $("compareClose");
if (closeButton) closeButton.addEventListener("click", closeComparison);
