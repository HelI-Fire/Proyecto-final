const ALGORITHMS = [
  { key: "bubble",    name: "Bubble Sort",    color: "var(--orange)" },
  { key: "insertion", name: "Insertion Sort", color: "var(--blue)" },
  { key: "merge",     name: "Merge Sort",     color: "var(--green)" }
];

const METRICS = {
  comparisons: { word: "comparaciones" },
  moves:       { word: "movimientos" }
};

const $ = (id) => document.getElementById(id);

let data = [];
let metric = "comparisons";
let scenario = "current";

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

function scenarioPrices(asc) {
  const prices = data.map(product => product.price);
  if (scenario === "current") return prices;

  const sorted = [...prices].sort((x, y) => (asc ? x - y : y - x));
  return scenario === "sorted" ? sorted : sorted.reverse();
}

function buildRows() {
  const box = $("compareBars");
  box.innerHTML = "";

  ALGORITHMS.forEach(algo => {
    const row = document.createElement("div");
    row.className = "compare-row";
    row.dataset.algo = algo.key;

    const name = document.createElement("span");
    name.className = "compare-name";
    name.textContent = algo.name;

    const track = document.createElement("div");
    track.className = "compare-track";

    const bar = document.createElement("div");
    bar.className = "compare-bar";
    bar.style.background = algo.color;
    track.appendChild(bar);

    const value = document.createElement("strong");
    value.className = "compare-value";
    value.textContent = "0";

    row.append(name, track, value);
    box.appendChild(row);
  });
}

function renderComparison() {
  if (!$("compareBars")) return;

  const asc = $("orderSelect").value === "asc";
  const prices = scenarioPrices(asc);
  const selected = $("algorithmSelect").value;

  const results = ALGORITHMS.map(algo => ({
    ...algo,
    value: counters[algo.key](prices, asc)[metric]
  }));

  const max = Math.max(...results.map(r => r.value), 1);

  results.forEach(result => {
    const row = $("compareBars").querySelector(`[data-algo="${result.key}"]`);
    row.classList.toggle("is-selected", result.key === selected);
    row.querySelector(".compare-bar").style.width =
      `${Math.max((result.value / max) * 100, result.value > 0 ? 2 : 0)}%`;
    row.querySelector(".compare-value").textContent =
      result.value.toLocaleString("es-MX");
  });

  $("compareCount").textContent =
    `n = ${prices.length} ${prices.length === 1 ? "producto" : "productos"}`;

  const word = METRICS[metric].word;
  const best = results.reduce((a, b) => (b.value < a.value ? b : a));
  const worst = results.reduce((a, b) => (b.value > a.value ? b : a));

  $("compareInsight").textContent = best.value === worst.value
    ? `Con estos datos los tres métodos necesitan lo mismo (${best.value.toLocaleString("es-MX")} ${word}).`
    : `${best.name} es el que menos ${word} necesita (${best.value.toLocaleString("es-MX")}); ${worst.name} es el que más (${worst.value.toLocaleString("es-MX")}).`;
}

export function setComparisonData(products) {
  data = products.map(product => ({ id: product.id, price: product.price }));
  renderComparison();
}

function init() {
  const toggle = $("compareToggle");
  if (!toggle) return;

  buildRows();

  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!open));
    toggle.textContent = open ? "📊 Ver comparación" : "Ocultar comparación";
    $("compareBody").hidden = open;
    if (!open) renderComparison();
  });

  document.querySelectorAll("[data-metric]").forEach(button => {
    button.addEventListener("click", () => {
      metric = button.dataset.metric;
      document.querySelectorAll("[data-metric]").forEach(b =>
        b.classList.toggle("active", b === button));
      renderComparison();
    });
  });

  $("compareScenario").addEventListener("change", event => {
    scenario = event.target.value;
    renderComparison();
  });

  $("orderSelect").addEventListener("change", renderComparison);
  $("algorithmSelect").addEventListener("change", renderComparison);
}

init();