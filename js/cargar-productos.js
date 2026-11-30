import { auth, db } from "./firebase.js";

import {
  signInWithEmailAndPassword,
  signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
  doc,
  getDoc,
  setDoc,
  collection,
  getDocs,
  updateDoc
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const catalog = {
  "Tecnología": [
    ["Laptop de 15 pulgadas", 12999],
    ["Smartphone de 128 GB", 5499],
    ["Tablet de 11 pulgadas", 3499],
    ["Monitor de 27 pulgadas", 3499],
    ["Smartwatch con GPS", 1299],
    ["Cámara web HD", 699],
    ["Proyector portátil", 2499],
    ["Consola de videojuegos", 7999],
    ["Mini PC de escritorio", 5999],
    ["Lector de libros electrónicos", 2199],
    ["Impresora multifuncional", 2799],
    ["Router WiFi 6", 1499],
    ["Disco SSD de 1 TB", 1299],
    ["Memoria RAM de 16 GB", 899],
    ["Cámara digital", 4299],
    ["Televisión inteligente de 43 pulgadas", 6499],
    ["Drone con cámara", 3899],
    ["Cargador inalámbrico", 499],
    ["Estación de carga múltiple", 799],
    ["Batería externa de 20000 mAh", 649]
  ],

  "Accesorios": [
    ["Mochila para laptop de 15 pulgadas", 649],
    ["Mouse gamer RGB", 549],
    ["Teclado inalámbrico", 599],
    ["Hub USB-C de 7 puertos", 799],
    ["Base ajustable para laptop", 499],
    ["Funda protectora para tablet", 349],
    ["Tapete gamer XL", 399],
    ["Cable USB-C reforzado", 199],
    ["Adaptador HDMI a USB-C", 449],
    ["Soporte para celular", 249],
    ["Organizador de cables", 179],
    ["Funda para laptop de 14 pulgadas", 399],
    ["Mouse ergonómico", 649],
    ["Teclado numérico USB", 349],
    ["Extensión USB de 2 metros", 159],
    ["Adaptador Bluetooth USB", 299],
    ["Soporte para monitor", 599],
    ["Bolsa protectora para cables", 229],
    ["Base refrigerante para laptop", 699],
    ["Kit de limpieza para pantallas", 199]
  ],

  "Audio": [
    ["Audífonos Bluetooth con micrófono", 599],
    ["Bocina portátil resistente al agua", 799],
    ["Audífonos de estudio", 1499],
    ["Micrófono USB para streaming", 1199],
    ["Barra de sonido para televisión", 1899],
    ["Audífonos deportivos inalámbricos", 699],
    ["Bocina inteligente", 1399],
    ["Audífonos alámbricos", 299],
    ["Micrófono de condensador", 1599],
    ["Bocina Bluetooth mini", 349],
    ["Audífonos con cancelación de ruido", 2499],
    ["Sistema de sonido 2.1", 1999],
    ["Micrófono de solapa", 499],
    ["Bocina de fiesta", 3299],
    ["Audífonos para gaming", 899],
    ["Interfaz de audio USB", 1799],
    ["Soporte para micrófono", 399],
    ["Receptor Bluetooth para auto", 449],
    ["Audífonos tipo diadema", 749],
    ["Bocina portátil recargable", 999]
  ],

  "Hogar": [
    ["Cafetera programable", 899],
    ["Licuadora de vidrio", 799],
    ["Tostador de pan", 649],
    ["Ventilador de pedestal", 899],
    ["Freidora de aire de 4 litros", 1799],
    ["Hervidor eléctrico", 599],
    ["Lámpara LED de escritorio", 349],
    ["Plancha de vapor", 749],
    ["Aspiradora compacta", 1599],
    ["Arrocera eléctrica", 699],
    ["Reloj despertador digital", 299],
    ["Juego de utensilios de cocina", 499],
    ["Contenedor hermético de cocina", 249],
    ["Juego de sartenes antiadherentes", 1299],
    ["Sandwichera eléctrica", 649],
    ["Organizador de cocina", 379],
    ["Basurero de acero inoxidable", 699],
    ["Juego de vasos de vidrio", 349],
    ["Cortinas para habitación", 599],
    ["Espejo decorativo de pared", 899]
  ]
};

const products = [];
let nextId = 101;

for (const [category, items] of Object.entries(catalog)) {
  for (const [name, price] of items) {
    products.push({
      id: nextId++,
      name,
      category,
      price
    });
  }
}

const form = document.getElementById("loginForm");
const status = document.getElementById("status");

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  const button = form.querySelector("button");

  button.disabled = true;

  try {
    status.textContent = "Iniciando sesión...";

    const credential = await signInWithEmailAndPassword(
      auth,
      email,
      password
    );

    if (
      credential.user.uid !== "ZHttQaLELRQ7lHU7rdhok0v4YtS2"
    ) {
      throw new Error("Cuenta sin autorización.");
    }

    let added = 0;
    let skipped = 0;

    for (const product of products) {
      const productRef = doc(
        db,
        "productos",
        `producto-${product.id}`
      );

      const existing = await getDoc(productRef);

      if (existing.exists()) {
        skipped++;
      } else {
        await setDoc(productRef, product);
        added++;
      }

      status.textContent =
        `Procesados: ${added + skipped} de ${products.length}`;
    }

    status.textContent = "Asignando fotografías a los productos...";

const snapshot = await getDocs(collection(db, "productos"));

let imagesUpdated = 0;

for (const productDoc of snapshot.docs) {
  const data = productDoc.data();

  const image = `https://loremflickr.com/600/600/${encodeURIComponent(
    data.name + "," + data.category
  )}?lock=${data.id || productDoc.id}`;

  await updateDoc(productDoc.ref, {
    image: image
  });

  imagesUpdated++;

  status.textContent =
    `Fotografías asignadas: ${imagesUpdated} de ${snapshot.size}`;
}

status.textContent =
  `Proceso terminado. Agregados: ${added}. ` +
  `Ya existentes: ${skipped}. ` +
  `Fotografías asignadas: ${imagesUpdated}.`;

  } catch (error) {
    status.textContent = "Error: " + error.message;
    console.error(error);
  } finally {
    if (auth.currentUser) {
      await signOut(auth);
    }

    button.disabled = false;
  }
});