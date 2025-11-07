// auth.js — Registro e inicio de sesión con localStorage + sessionStorage

// --- CAPTURA DE ELEMENTOS DEL DOM ---
const loginForm = document.getElementById('loginForm');       // Formulario de inicio de sesión
const registerForm = document.getElementById('registerForm'); // Formulario de registro
const tabLogin = document.getElementById('tab-login');        // Pestaña "Iniciar sesión"
const tabRegister = document.getElementById('tab-register');  // Pestaña "Registrarse"

// --- FUNCIONES AUXILIARES PARA MANEJO DE USUARIOS ---

// Obtiene la lista de usuarios almacenados en localStorage
function getUsers() {
  return JSON.parse(localStorage.getItem('users') || '[]'); // Devuelve un arreglo vacío si no existen
}

// Guarda el arreglo de usuarios actualizado en localStorage
function saveUsers(users) {
  localStorage.setItem('users', JSON.stringify(users)); // Convierte a JSON antes de guardar
}

// --- CAMBIO ENTRE PESTAÑAS DE LOGIN Y REGISTRO ---

// Cuando el usuario hace clic en la pestaña de login
tabLogin.addEventListener('click', () => {
  tabLogin.classList.add('active');        // Marca visualmente esta pestaña como activa
  tabRegister.classList.remove('active');  // Quita el estado activo de la otra
  loginForm.classList.add('active');       // Muestra el formulario de inicio de sesión
  registerForm.classList.remove('active'); // Oculta el formulario de registro
});

// Cuando el usuario hace clic en la pestaña de registro
tabRegister.addEventListener('click', () => {
  tabRegister.classList.add('active');     // Marca esta pestaña como activa
  tabLogin.classList.remove('active');     // Quita el estado activo de la otra
  registerForm.classList.add('active');    // Muestra el formulario de registro
  loginForm.classList.remove('active');    // Oculta el formulario de inicio
});

// --- PROCESO DE REGISTRO DE NUEVOS USUARIOS ---
registerForm.addEventListener('submit', (e) => {
  e.preventDefault(); // Previene el comportamiento por defecto del formulario

  // Obtiene los valores de los campos
  const name = document.getElementById('regName').value.trim();
  const email = document.getElementById('regEmail').value.trim().toLowerCase();
  const pass = document.getElementById('regPass').value.trim();

  const users = getUsers(); // Recupera la lista actual de usuarios

  // Verifica si ya existe un usuario con el mismo correo
  if (users.find(u => u.email === email)) {
    alert('Ya existe una cuenta con este correo.');
    return; // Evita el registro duplicado
  }

  // Crea un nuevo objeto de usuario con un ID único aleatorio
  const newUser = { 
    id: 'u-' + Math.random().toString(36).slice(2,9), // Genera un ID corto único
    name, 
    email, 
    pass 
  };

  users.push(newUser);   // Añade el nuevo usuario al array
  saveUsers(users);      // Guarda la lista actualizada en localStorage

  alert('Cuenta creada con éxito. Ahora puedes iniciar sesión.');
  registerForm.reset();  // Limpia los campos del formulario
  tabLogin.click();      // Cambia automáticamente a la pestaña de login
});

// --- PROCESO DE INICIO DE SESIÓN ---
loginForm.addEventListener('submit', (e) => {
  e.preventDefault(); // Evita recargar la página

  // Toma los valores del formulario
  const email = document.getElementById('loginEmail').value.trim().toLowerCase();
  const pass = document.getElementById('loginPass').value.trim();

  const users = getUsers(); // Recupera los usuarios registrados
  const user = users.find(u => u.email === email && u.pass === pass); 
  // Busca un usuario cuyo correo y contraseña coincidan

  // Si no se encuentra el usuario, muestra mensaje de error
  if (!user) {
    alert('Usuario no existe. Verifique datos o registrese.');
    return;
  }

  // Guarda el usuario logueado en sessionStorage (solo mientras dure la sesión)
  sessionStorage.setItem('loggedUser', JSON.stringify(user));

  // Redirige a la página principal del sistema
  window.location.href = 'index.html';
});

// --- SI YA EXISTE UNA SESIÓN ACTIVA, SALTAR DIRECTO AL INDEX ---
if (sessionStorage.getItem('loggedUser')) {
  window.location.href = 'index.html'; 
  // Evita que un usuario logueado vuelva a ver la pantalla de login
}

