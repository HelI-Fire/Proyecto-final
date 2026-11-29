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