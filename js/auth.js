import { auth } from "./firebase.js";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

const authArea = document.getElementById("authArea");
const userArea = document.getElementById("userArea");
const userName = document.getElementById("userName");

const authModal = document.getElementById("authModal");
const authTitle = document.getElementById("authTitle");
const authDescription = document.getElementById("authDescription");
const authMessage = document.getElementById("authMessage");

const loginButton = document.getElementById("loginButton");
const registerButton = document.getElementById("registerButton");
const logoutButton = document.getElementById("logoutButton");
const closeAuthModal = document.getElementById("closeAuthModal");
const switchAuth = document.getElementById("switchAuth");

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const authSwitch = document.getElementById("authSwitch");

function showMessage(message, error = false) {
  authMessage.textContent = message;
  authMessage.style.color = error ? "#dc2626" : "#15803d";
}

function openAuthModal(mode) {
  authModal.hidden = false;
  authMessage.textContent = "";

  if (mode === "register") {
    authTitle.textContent = "Crear cuenta";
    authDescription.textContent = "Regístrate para comenzar a utilizar PRICES.";
    loginForm.hidden = true;
    registerForm.hidden = false;
    authSwitch.innerHTML = '¿Ya tienes cuenta? <button id="switchAuth" type="button">Inicia sesión</button>';
  } else {
    authTitle.textContent = "Iniciar sesión";
    authDescription.textContent = "Ingresa a tu cuenta de PRICES.";
    loginForm.hidden = false;
    registerForm.hidden = true;
    authSwitch.innerHTML = '¿No tienes cuenta? <button id="switchAuth" type="button">Regístrate</button>';
  }
  
  document.getElementById("switchAuth").addEventListener("click", () => {
    openAuthModal(mode === "login" ? "register" : "login");
  });
}

function closeModal() {
  authModal.hidden = true;
  authMessage.textContent = "";
  loginForm.reset();
  registerForm.reset();
}

function getErrorMessage(error) {
  switch (error.code) {
    case "auth/email-already-in-use":
      return "Este correo ya tiene una cuenta registrada.";
    case "auth/invalid-email":
      return "El correo electrónico no es válido.";
    case "auth/weak-password":
      return "La contraseña debe tener al menos 6 caracteres.";
    case "auth/invalid-credential":
      return "Correo o contraseña incorrectos.";
    case "auth/network-request-failed":
      return "No se pudo conectar. Revisa tu conexión a internet.";
    case "auth/too-many-requests":
      return "Demasiados intentos. Inténtalo más tarde.";
    default:
      return "Ocurrió un error. Inténtalo nuevamente.";
  }
}

loginButton.addEventListener("click", () => {
  openAuthModal("login");
});

registerButton.addEventListener("click", () => {
  openAuthModal("register");
});

closeAuthModal.addEventListener("click", closeModal);

authModal.addEventListener("click", (event) => {
  if (event.target === authModal) {
    closeModal();
  }
});

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;

  try {
    await signInWithEmailAndPassword(auth, email, password);
    closeModal();
  } catch (error) {
    showMessage(getErrorMessage(error), true);
  }
});

registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const name = document.getElementById("registerName").value.trim();
  const email = document.getElementById("registerEmail").value.trim();
  const password = document.getElementById("registerPassword").value;

  if (!name) {
    showMessage("Escribe tu nombre completo.", true);
    return;
  }

  try {
    const credential = await createUserWithEmailAndPassword(auth, email, password);

    await updateProfile(credential.user, {
      displayName: name
    });

    closeModal();
  } catch (error) {
    showMessage(getErrorMessage(error), true);
  }
});

logoutButton.addEventListener("click", async () => {
  try {
    await signOut(auth);
  } catch (error) {
    alert("No se pudo cerrar la sesión. Inténtalo nuevamente.");
  }
});

onAuthStateChanged(auth, (user) => {
  if (user) {
    authArea.hidden = true;
    userArea.hidden = false;
    userName.textContent = user.displayName || user.email;
  } else {
    authArea.hidden = false;
    userArea.hidden = true;
    userName.textContent = "Usuario";
  }
});
