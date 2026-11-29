import { db } from "./firebase.js";
import {
  collection,
  getDocs
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const productDesigns = {
  1: { emoji: "🎧", bg: "#e8edff" },
  2: { emoji: "🎒", bg: "#fff0e6" },
  3: { emoji: "⌚", bg: "#e8f6ef" },
  4: { emoji: "⌨️", bg: "#f1eaff" },
  5: { emoji: "🔊", bg: "#e5f6fb" },
  6: { emoji: "☕", bg: "#fff0e9" },
  7: { emoji: "🖱️", bg: "#eef2f7" },
  8: { emoji: "📱", bg: "#e8edff" },
  9: { emoji: "💡", bg: "#fff6d9" },
  10: { emoji: "🖥️", bg: "#e8f3ff" },
  11: { emoji: "🥤", bg: "#e7f5ee" },
  12: { emoji: "🎮", bg: "#f0eaff" }
};

/* Textos que cambian según el método de ordenamiento elegido */
const algorithms = {
  bubble: {
    name: "Bubble Sort",
    swapsLabel: "Intercambios",
    passLabel: "Pasada",
    hint: "para ver las comparaciones e intercambios.",
    ready: "Presiona “Ordenar con Bubble Sort”. El algoritmo comparará los precios de productos vecinos y los intercambiará cuando estén en el orden incorrecto.",
    starting: "Comenzando Bubble Sort: se compararán productos vecinos según sus precios.",
    explanation: "Bubble Sort recorre una lista y compara elementos que están uno junto al otro. Si dos elementos están en el orden incorrecto, intercambia sus posiciones. Repite el proceso hasta que toda la lista queda ordenada."
  },
  insertion: {
    name: "Insertion Sort",
    swapsLabel: "Desplazamientos",
    passLabel: "Pasada",
    hint: "para ver las comparaciones e inserciones.",
    ready: "Presiona “Ordenar con Insertion Sort”. El algoritmo tomará cada producto y lo insertará en su posición correcta dentro de la parte ya ordenada.",
    starting: "Comenzando Insertion Sort: se insertará cada producto en su posición correcta respecto a los anteriores.",
    explanation: "Insertion Sort construye la lista ordenada elemento por elemento. Toma cada producto y lo compara hacia atrás con los anteriores, desplazándolos hasta encontrar el lugar exacto donde debe insertarse según su precio."
  },
  merge: {
    name: "Merge Sort",
    swapsLabel: "Movimientos",
    passLabel: "Fusiones",
    hint: "para ver las comparaciones y las fusiones de grupos.",
    ready: "Presiona “Ordenar con Merge Sort”. El algoritmo divide la lista en mitades y luego las fusiona comparando precios, formando grupos cada vez más grandes ya ordenados.",
    starting: "Comenzando Merge Sort: la lista se divide en mitades hasta tener grupos de un solo producto.",
    explanation: "Merge Sort divide la lista por la mitad una y otra vez hasta que cada grupo tiene un solo producto. Después fusiona los grupos de dos en dos: compara el primer producto de cada uno y pasa primero el que corresponda según el precio. Es mucho más eficiente que Bubble Sort con listas grandes (O(n log n))."
  }
};

let selectedAlgorithm = "bubble";

let products = [];
let originalProducts = [];

let comparisons = 0;
let swaps = 0;
let currentPass = 0;
let isSorting = false;
let isPaused = false;
let stopRequested = false;
let currentPair = [];
let sortedIds = new Set();
let activeCategory = "Todos";
let searchTerm = "";

const $ = (id) => document.getElementById(id);
const grid = $("productGrid");

function formatPrice(price) {
  return Number(price).toLocaleString("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 0
  });
}

async function loadProducts() {
  try {
    setStatus(
      "Conectando...",
      "Consultando los productos registrados en Firebase."
    );

    $("sortButton").disabled = true;
    $("resetButton").disabled = true;

    const snapshot = await getDocs(collection(db, "productos"));

    products = snapshot.docs
      .map(document => {
        const data = document.data();

        const id = Number(data.id);
        const name = String(data.name ?? "").trim();
        const category = String(data.category ?? "").trim();
        const price = Number(data.price);

        if (
          !Number.isFinite(id) ||
          !name ||
          !category ||
          !Number.isFinite(price)
        ) {
          console.warn(
            "Producto omitido por datos incompletos:",
            document.id,
            data
          );

          return null;
        }

        const design = productDesigns[id] || {
          emoji: "🛍️",
          bg: "#e8edff"
        };

        return {
          id,
          name,
          category,
          price,
          emoji: design.emoji,
          bg: design.bg
        };
      })
      .filter(product => product !== null);

    products.sort((a, b) => a.id - b.id);

    originalProducts = products.map(product => ({ ...product }));

    renderProducts();
    updateMetrics();

    $("sortButton").disabled = products.length === 0;
    $("resetButton").disabled = products.length === 0;

    setStatus(
      "Productos cargados",
      `Se cargaron ${products.length} productos correctamente desde Firebase.`
    );

    console.log("Productos cargados desde Firestore:", products);

  } catch (error) {
    console.error("Error al cargar productos:", error);

    setStatus(
      "Error de conexión",
      "No fue posible cargar los productos desde Firebase. Revisa la consola."
    );

    $("productCount").textContent = "Error al cargar";
  }
}

function visibleProducts() {
  return products.filter(product => {
    const matchesCategory =
      activeCategory === "Todos" ||
      product.category === activeCategory;

    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm);

    return matchesCategory && matchesSearch;
  });
}

function renderProducts() {
  const list = visibleProducts();

  $("productCount").textContent =
    `${list.length} ${list.length === 1 ? "producto" : "productos"}`;

  $("emptyMessage").hidden = list.length !== 0;
  grid.innerHTML = "";

  list.forEach(product => {
    const card = document.createElement("article");
    card.className = "product-card";
    card.dataset.productId = product.id;

    if (currentPair.includes(product.id)) {
      card.classList.add("comparing");
    }

    if (sortedIds.has(product.id)) {
      card.classList.add("sorted");
    }

    const visual = document.createElement("div");
    visual.className = "product-visual";
    visual.style.setProperty("--product-bg", product.bg);

    const category = document.createElement("span");
    category.className = "product-category";
    category.textContent = product.category;

    const emoji = document.createElement("span");
    emoji.className = "product-emoji";
    emoji.setAttribute("aria-hidden", "true");
    emoji.textContent = product.emoji;

    visual.appendChild(category);
    visual.appendChild(emoji);

    if (sortedIds.has(product.id)) {
      const position = document.createElement("span");
      position.className = "position-tag";
      position.textContent = "Ordenado";
      visual.appendChild(position);
    }

    const info = document.createElement("div");
    info.className = "product-info";

    const name = document.createElement("h3");
    name.textContent = product.name;

    const price = document.createElement("strong");
    price.className = "product-price";
    price.textContent = formatPrice(product.price);

    const installments = document.createElement("span");
    installments.className = "product-installments";
    installments.textContent = "Precio de ejemplo · IVA incluido";

    info.appendChild(name);
    info.appendChild(price);
    info.appendChild(installments);

    const addButton = document.createElement("button");
    addButton.className = "add-cart-button";
    addButton.type = "button";
    addButton.textContent = "🛒 Agregar al carrito";
    addButton.dataset.addToCart = product.id;

    info.appendChild(addButton);

    card.appendChild(visual);
    card.appendChild(info);

    grid.appendChild(card);
  });
}

function updateMetrics() {
  $("comparisons").textContent = comparisons;
  $("swaps").textContent = swaps;
  $("passNumber").textContent = currentPass;
}

function setStatus(status, description) {
  $("algorithmStatus").textContent = status;
  $("stepDescription").textContent = description;
}

/* Actualiza botón, título, métricas y explicación según el método elegido */
function applyAlgorithmUI() {
  const algo = algorithms[selectedAlgorithm];

  $("sortButton").textContent = `▶ Ordenar con ${algo.name}`;
  $("algorithmTitle").textContent = `Visualización de ${algo.name}`;
  $("swapsLabel").textContent = algo.swapsLabel;
  $("passLabel").textContent = algo.passLabel;
  $("catalogHint").textContent = `Selecciona “Ordenar con ${algo.name}” ${algo.hint}`;
  $("explanationTitle").textContent = `¿Cómo funciona ${algo.name}?`;
  $("explanationText").textContent = algo.explanation;
}

function delayTime() {
  const speeds = {
    1: 1100,
    2: 750,
    3: 450,
    4: 220,
    5: 80
  };

  return speeds[Number($("speedRange").value)];
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function waitIfPaused() {
  while (isPaused && !stopRequested) {
    await sleep(100);
  }
}

/* ------------------------------------------------------------------ */
/* BUBBLE SORT                                                         */
/* ------------------------------------------------------------------ */

async function bubbleSort(direction) {
  const shouldSwap = (a, b) =>
    direction === "asc"
      ? a.price > b.price
      : a.price < b.price;

  let n = products.length;
  let finished = false;

  while (n > 1 && !finished && !stopRequested) {
    currentPass++;
    finished = true;

    for (let j = 0; j < n - 1; j++) {
      await waitIfPaused();

      if (stopRequested) break;

      const left = products[j];
      const right = products[j + 1];

      currentPair = [left.id, right.id];
      comparisons++;

      setStatus(
        "Comparando",
        `Pasada ${currentPass}: ${formatPrice(left.price)} (${left.name}) se compara con ${formatPrice(right.price)} (${right.name}).`
      );

      updateMetrics();
      renderProducts();

      await sleep(delayTime());
      await waitIfPaused();

      if (stopRequested) break;

      if (shouldSwap(left, right)) {
        setStatus(
          "Intercambiando",
          `${formatPrice(left.price)} es ${direction === "asc" ? "mayor" : "menor"} que ${formatPrice(right.price)}. Se intercambian sus posiciones.`
        );

        const leftCard = grid.querySelector(
          `[data-product-id="${left.id}"]`
        );

        const rightCard = grid.querySelector(
          `[data-product-id="${right.id}"]`
        );

        if (leftCard) leftCard.classList.add("swapping");
        if (rightCard) rightCard.classList.add("swapping");

        await sleep(Math.max(180, delayTime() / 2));

        [products[j], products[j + 1]] =
          [products[j + 1], products[j]];

        swaps++;
        finished = false;

        updateMetrics();
        renderProducts();

      } else {
        setStatus(
          "Sin intercambio",
          `${formatPrice(left.price)} ya está en el orden correcto respecto a ${formatPrice(right.price)}. No es necesario intercambiarlos.`
        );

        await sleep(Math.max(140, delayTime() / 2));
      }
    }

    if (!stopRequested) {
      sortedIds.add(products[n - 1].id);
      n--;
      currentPair = [];
      renderProducts();
    }
  }
}

/* Metodo Insertion Sort */
async function insertionSort(direction) {
  const shouldShift = (a, b) =>
    direction === "asc"
      ? a.price > b.price
      : a.price < b.price;

  if (products.length > 0 && !stopRequested) {
    sortedIds.add(products[0].id);
    renderProducts();
  }

  for (let i = 1; i < products.length && !stopRequested; i++) {
    await waitIfPaused();
    if (stopRequested) break;

    currentPass++;
    const key = products[i];
    let j = i - 1;

    setStatus(
      "Seleccionando",
      `Pasada ${currentPass}: se toma ${key.name} (${formatPrice(key.price)}) para insertarlo en su posición correcta.`
    );

    currentPair = [key.id];
    updateMetrics();
    renderProducts();

    await sleep(Math.max(140, delayTime() / 2));

    while (j >= 0 && !stopRequested) {
      await waitIfPaused();
      if (stopRequested) break;

      const current = products[j];
      currentPair = [current.id, key.id];
      comparisons++;

      setStatus(
        "Comparando",
        `Pasada ${currentPass}: ${formatPrice(key.price)} (${key.name}) se compara con ${formatPrice(current.price)} (${current.name}).`
      );

      updateMetrics();
      renderProducts();

      await sleep(delayTime());
      await waitIfPaused();
      if (stopRequested) break;

      if (shouldShift(current, key)) {
        setStatus(
          "Desplazando",
          `${formatPrice(current.price)} es ${direction === "asc" ? "mayor" : "menor"} que ${formatPrice(key.price)}. Se desplaza a la derecha.`
        );

        const currentCard = grid.querySelector(`[data-product-id="${current.id}"]`);
        const keyCard = grid.querySelector(`[data-product-id="${key.id}"]`);

        if (currentCard) currentCard.classList.add("swapping");
        if (keyCard) keyCard.classList.add("swapping");

        await sleep(Math.max(180, delayTime() / 2));

        products[j + 1] = current;
        products[j] = key;
        swaps++;
        j--;

        updateMetrics();
        renderProducts();
      } else {
        setStatus(
          "Posición encontrada",
          `${formatPrice(key.price)} queda después de ${formatPrice(current.price)}.`
        );

        await sleep(Math.max(140, delayTime() / 2));
        break;
      }
    }

    if (!stopRequested) {
      for (let k = 0; k <= i; k++) {
        sortedIds.add(products[k].id);
      }
      currentPair = [];
      renderProducts();
    }
  }
}

/* ------------------------------------------------------------------ */
/* MERGE SORT                                                          */
/* ------------------------------------------------------------------ */

async function mergeSort(direction) {
  // Con precios iguales se toma el de la izquierda (así el método es estable)
  const goesFirst = (a, b) =>
    direction === "asc"
      ? a.price <= b.price
      : a.price >= b.price;

  // Ordena products[start .. end-1]
  async function sortRange(start, end) {
    if (end - start < 2 || stopRequested) return;

    const mid = Math.floor((start + end) / 2);

    await sortRange(start, mid);
    await sortRange(mid, end);

    if (stopRequested) return;

    await mergeRange(start, mid, end);
  }

  // Fusiona los grupos products[start..mid-1] y products[mid..end-1]
  async function mergeRange(start, mid, end) {
    currentPass++;

    const leftGroup = products.slice(start, mid);
    const rightGroup = products.slice(mid, end);
    const merged = [];

    let i = 0;
    let k = 0;

    setStatus(
      "Fusionando",
      `Fusión ${currentPass}: se combinan los productos de las posiciones ${start + 1}–${mid} con los de las posiciones ${mid + 1}–${end}.`
    );

    updateMetrics();
    await sleep(Math.max(140, delayTime() / 2));

    while (i < leftGroup.length && k < rightGroup.length) {
      await waitIfPaused();

      if (stopRequested) return;

      const a = leftGroup[i];
      const b = rightGroup[k];

      currentPair = [a.id, b.id];
      comparisons++;

      setStatus(
        "Comparando",
        `Fusión ${currentPass}: ${formatPrice(a.price)} (${a.name}) se compara con ${formatPrice(b.price)} (${b.name}).`
      );

      updateMetrics();
      renderProducts();

      await sleep(delayTime());
      await waitIfPaused();

      if (stopRequested) return;

      if (goesFirst(a, b)) {
        merged.push(a);
        i++;

        setStatus(
          "Seleccionando",
          `${formatPrice(a.price)} ${direction === "asc" ? "es menor o igual que" : "es mayor o igual que"} ${formatPrice(b.price)}, así que pasa primero al grupo fusionado.`
        );
      } else {
        merged.push(b);
        k++;

        setStatus(
          "Seleccionando",
          `${formatPrice(b.price)} ${direction === "asc" ? "es menor que" : "es mayor que"} ${formatPrice(a.price)}, así que pasa primero al grupo fusionado.`
        );
      }

      await sleep(Math.max(140, delayTime() / 2));
    }

    // Lo que sobre de un grupo ya está ordenado, se agrega tal cual
    while (i < leftGroup.length) merged.push(leftGroup[i++]);
    while (k < rightGroup.length) merged.push(rightGroup[k++]);

    if (stopRequested) return;

    // Se escribe el grupo fusionado de regreso en la lista
    for (let t = 0; t < merged.length; t++) {
      products[start + t] = merged[t];
    }

    swaps += merged.length;
    currentPair = [];

    updateMetrics();
    renderProducts();

    const mergedIds = new Set(merged.map(product => product.id));

    grid.querySelectorAll("[data-product-id]").forEach(card => {
      if (mergedIds.has(Number(card.dataset.productId))) {
        card.classList.add("swapping");
      }
    });

    setStatus(
      "Grupo fusionado",
      `Los productos de las posiciones ${start + 1}–${end} quedaron ordenados entre sí.`
    );

    await sleep(Math.max(180, delayTime() / 2));
  }

  setStatus(
    "Dividiendo",
    "La lista se divide en mitades hasta que cada grupo tiene un solo producto. Después se fusionan de dos en dos."
  );

  await sleep(Math.max(400, delayTime()));

  await sortRange(0, products.length);
}

/* ------------------------------------------------------------------ */
/* CONTROL GENERAL DEL ORDENAMIENTO                                    */
/* ------------------------------------------------------------------ */

async function startSort() {
  if (isSorting || products.length === 0) return;

  isSorting = true;
  isPaused = false;
  stopRequested = false;

  comparisons = 0;
  swaps = 0;
  currentPass = 0;
  sortedIds = new Set();
  currentPair = [];

  $("sortButton").disabled = true;
  $("resetButton").disabled = true;
  $("algorithmSelect").disabled = true;
  $("pauseButton").disabled = false;
  $("pauseButton").textContent = "Pausar";

  updateMetrics();

  const direction = $("orderSelect").value;
  const algo = algorithms[selectedAlgorithm];

  setStatus("En ejecución", algo.starting);

  await sleep(350);

  if (selectedAlgorithm === "merge") {
    await mergeSort(direction);
  } else if (selectedAlgorithm === "insertion") {
    await insertionSort(direction);
  } else {
    await bubbleSort(direction);
  }

  if (!stopRequested) {
    products.forEach(product => sortedIds.add(product.id));
    currentPair = [];

    renderProducts();

    const order = direction === "asc" ? "de menor a mayor" : "de mayor a menor";
    const details = selectedAlgorithm === "merge"
      ? `Se realizaron ${comparisons} comparaciones, ${swaps} movimientos y ${currentPass} fusiones.`
      : selectedAlgorithm === "insertion"
        ? `Se realizaron ${comparisons} comparaciones y ${swaps} desplazamientos.`
        : `Se realizaron ${comparisons} comparaciones y ${swaps} intercambios.`;

    setStatus(
      "¡Ordenamiento terminado!",
      `La lista quedó ordenada ${order} precio con ${algo.name}. ${details}`
    );

  } else {
    currentPair = [];

    setStatus(
      "Proceso detenido",
      "El ordenamiento se detuvo. Puedes restablecer la lista para comenzar de nuevo."
    );

    renderProducts();
  }

  isSorting = false;
  isPaused = false;

  $("sortButton").disabled = false;
  $("resetButton").disabled = false;
  $("algorithmSelect").disabled = false;
  $("pauseButton").disabled = true;
  $("pauseButton").textContent = "Pausar";
}

function resetAll() {
  if (isSorting) {
    stopRequested = true;
    isPaused = false;
  }

  products = originalProducts.map(product => ({ ...product }));

  comparisons = 0;
  swaps = 0;
  currentPass = 0;
  currentPair = [];
  sortedIds = new Set();

  $("orderSelect").value = "asc";

  applyAlgorithmUI();
  updateMetrics();
  renderProducts();

  setStatus(
    "Listo para comenzar",
    algorithms[selectedAlgorithm].ready
  );
}

$("sortButton").addEventListener("click", startSort);
$("resetButton").addEventListener("click", resetAll);

$("algorithmSelect").addEventListener("change", event => {
  if (isSorting) {
    event.target.value = selectedAlgorithm;
    return;
  }

  selectedAlgorithm = event.target.value;

  // Se restaura la lista original para que el nuevo método ordene desde cero
  resetAll();
});

$("pauseButton").addEventListener("click", () => {
  if (!isSorting) return;

  isPaused = !isPaused;

  $("pauseButton").textContent =
    isPaused ? "Continuar" : "Pausar";

  if (isPaused) {
    setStatus(
      "En pausa",
      "El algoritmo está pausado. Presiona “Continuar” para seguir con las comparaciones."
    );
  } else {
    setStatus(
      "En ejecución",
      "El algoritmo continúa con el ordenamiento."
    );
  }
});

$("speedRange").addEventListener("input", event => {
  const labels = {
    1: "Muy lenta",
    2: "Lenta",
    3: "Normal",
    4: "Rápida",
    5: "Muy rápida"
  };

  $("speedText").textContent = labels[event.target.value];
});

function applySearch() {
  searchTerm = $("searchInput").value.trim().toLowerCase();
  renderProducts();
}

$("searchButton").addEventListener("click", applySearch);
$("searchInput").addEventListener("input", applySearch);

document.querySelectorAll("[data-category]").forEach(link => {
  link.addEventListener("click", () => {
    activeCategory = link.dataset.category;
    renderProducts();
  });
});

document
  .querySelector('.categories a[href="#catalogo"]:not([data-category])')
  .addEventListener("click", () => {
    activeCategory = "Todos";
    renderProducts();
  });

applyAlgorithmUI();
updateMetrics();
loadProducts();