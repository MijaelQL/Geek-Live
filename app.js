// app.js — Sistema de eventos con autenticación y POO avanzada

// --- VERIFICACIÓN DE SESIÓN ---
const currentUser = JSON.parse(sessionStorage.getItem('loggedUser') || 'null'); 
// Se obtiene el usuario logueado desde sessionStorage (si no hay, devuelve null)

if (!currentUser) {
  window.location.href = 'login.html'; 
  // Si no hay usuario logueado, redirige al login
}

// --- BOTÓN DE CIERRE DE SESIÓN ---
document.getElementById('logoutBtn').addEventListener('click', () => {
  sessionStorage.removeItem('loggedUser'); // Elimina los datos del usuario activo
  window.location.href = 'login.html'; // Redirige al login
});

// --- PERSONALIZACIÓN DEL PERFIL ---
document.getElementById('username').value = currentUser.name; // Muestra el nombre del usuario actual
document.getElementById('welcomeUser').textContent = `Hola, ${currentUser.name}!`; // Saludo dinámico

// --- DEFINICIÓN DE CLASES PRINCIPALES ---

// Clase base "Event"
class Event {
  #inscritos = new Set(); // Conjunto privado para almacenar IDs de usuarios inscritos

  constructor(id, nombre, fecha, ubicacion, categoria) {
    // Propiedades públicas del evento
    this.id = id;
    this.nombre = nombre;
    this.fecha = fecha;
    this.ubicacion = ubicacion;
    this.categoria = categoria;
  }

  // Método para registrar un usuario
  registrar(uid) {
    if (this.#inscritos.has(uid)) return { ok:false, reason:'Ya inscrito' }; 
    // Evita inscribir dos veces al mismo usuario
    this.#inscritos.add(uid); 
    return { ok:true }; // Devuelve éxito
  }

  // Método para cancelar una inscripción
  cancelar(uid) {
    if (!this.#inscritos.has(uid)) return { ok:false, reason:'No inscrito' };
    this.#inscritos.delete(uid);
    return { ok:true };
  }

  // Verifica si un usuario está inscrito en el evento
  estado(uid) { return this.#inscritos.has(uid); }

  // Devuelve la información del evento (polimorfismo con las subclases)
  info() { return `${this.nombre} — ${this.fecha} · ${this.ubicacion}`; }

  // Convierte el evento a un objeto JSON (útil para guardar o depurar)
  toJSON() {
    return {
      id: this.id, 
      nombre:this.nombre, 
      fecha:this.fecha,
      ubicacion:this.ubicacion, 
      categoria:this.categoria,
      inscritos:[...this.#inscritos] // Convierte el Set en array
    };
  }
}

// Subclase para eventos en línea (usa polimorfismo en info())
class OnlineEvent extends Event {
  info() { return `${this.nombre} — ${this.fecha} · Online`; }
}

// Subclase para eventos con límite de capacidad
class TicketedEvent extends Event {
  constructor(id, nombre, fecha, ubicacion, categoria, capacity=50) {
    super(id,nombre,fecha,ubicacion,categoria);
    this.capacity = capacity; // Número máximo de participantes
  }

  // Sobrescribe el método registrar para validar el cupo
  registrar(uid) {
    if (this.getCount() >= this.capacity) return {ok:false, reason:'Cupo lleno'};
    return super.registrar(uid);
  }

  // Cuenta cuántos inscritos hay
  getCount() { return this.toJSON().inscritos.length; }

  // Devuelve información con detalle de cupos
  info() { 
    return `${this.nombre} — ${this.fecha} · ${this.ubicacion} (${this.getCount()}/${this.capacity})`; 
  }
}

// Clase para gestionar la lista de eventos y el usuario
class EventManager {
  constructor(user) {
    this.events = []; // Lista general de eventos
    this.user = user; // Usuario actual logueado
    this.nextId = 1;  // Control del ID incremental
  }

  // Agrega un evento manualmente
  addEvent(ev) {
    this.events.push(ev);
    this.nextId++;
  }

  // Crea un evento según su tipo (regular, online o con cupos)
  createEvent(nombre, fecha, ubicacion, categoria, type='regular') {
    let ev;
    if (type === 'online') ev = new OnlineEvent(this.nextId++, nombre, fecha, ubicacion, categoria);
    else if (type === 'ticket') ev = new TicketedEvent(this.nextId++, nombre, fecha, ubicacion, categoria);
    else ev = new Event(this.nextId++, nombre, fecha, ubicacion, categoria);
    this.events.push(ev);
  }

  // Devuelve solo los eventos donde el usuario está inscrito
  myEvents() { return this.events.filter(e => e.estado(this.user.id)); }
}

// --- INICIALIZACIÓN DEL SISTEMA ---
const manager = new EventManager(currentUser);

// --- CREACIÓN DE EVENTOS DE DEMOSTRACIÓN ---
manager.createEvent('Feria Tecnológica 2025', '2025-11-20', 'Lima', 'Tecnología');
manager.createEvent('Concierto de Rock (Linkin Park)', '2025-12-12', 'Lima', 'Música');
manager.createEvent('Taller de Innovación IDAT', '2025-12-05', 'Online', 'Educación', 'online');
manager.createEvent('Feria Wilson "Tu PC a bajo precio"', '2025-11-10', 'Lima', 'Tecnología', 'ticket');
manager.createEvent('Maratón de Largo alcance', '2025-12-04', 'Lima', 'Deporte');
manager.createEvent('Concierto KPop Demon Hunters', '2025-12-20', 'Lima', 'Música', 'ticket');
manager.createEvent('Taller "Para Principiantes""', '2025-10-30', 'Online', 'Educación', 'online');
manager.createEvent('Sorteo del chino Phillip', '2025-11-18', 'Lima', 'Tecnología');

// --- ELEMENTOS DEL DOM (interfaz) ---
const eventList = document.getElementById('eventList');
const myEventsList = document.getElementById('myEvents');
const addForm = document.getElementById('addEventForm');
const toast = document.getElementById('toast');

// --- FUNCIÓN PARA MENSAJES TEMPORALES ---
function showToast(msg, time=2500) {
  toast.hidden = false;
  toast.textContent = msg;
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(()=>{ toast.hidden = true; }, time);
}

// --- RENDERIZADO DE TODOS LOS EVENTOS ---
function renderList() {
  eventList.innerHTML = ''; // Limpia la lista
  manager.events.forEach(ev => { // Recorre todos los eventos creados
    const tpl = document.getElementById('cardTpl'); // Usa la plantilla HTML
    const node = tpl.content.cloneNode(true); // Clona la estructura
    node.querySelector('.ev-name').textContent = ev.nombre;
    node.querySelector('.ev-date').textContent = new Date(ev.fecha).toLocaleDateString();
    node.querySelector('.ev-loc').textContent = ev.ubicacion;
    node.querySelector('.ev-cat').textContent = ev.categoria;
    
    const btn = node.querySelector('.toggle');
    // Si el usuario está inscrito, muestra "Cancelar", si no, "Inscribirme"
    btn.textContent = ev.estado(manager.user.id) ? 'Cancelar' : 'Inscribirme';
    btn.addEventListener('click', () => {
      // Alterna entre inscribir o cancelar según el estado actual
      const res = ev.estado(manager.user.id) ? ev.cancelar(manager.user.id) : ev.registrar(manager.user.id);
      if (res.ok) showToast('Acción completada');
      else showToast(res.reason);
      refresh(); // Actualiza la vista
    });

    // Botón "Detalles" muestra la información del evento
    node.querySelector('.detail').addEventListener('click', ()=> showToast(ev.info(),3500));
    eventList.appendChild(node); // Añade el evento al DOM
  });
}

// --- RENDERIZADO DE EVENTOS INSCRITOS ---
function renderMyEvents() {
  const mine = manager.myEvents(); // Obtiene eventos del usuario actual
  const container = document.getElementById('myEvents');
  const emptyMine = document.getElementById('emptyMine');

  container.innerHTML = ''; // Limpia la lista anterior

  if (mine.length === 0) {
    emptyMine.hidden = false; // Muestra mensaje si no hay eventos
    return;
  }

  emptyMine.hidden = true;

  mine.forEach(ev => { // Crea tarjeta para cada evento inscrito
    const tpl = document.getElementById('cardTpl');
    const node = tpl.content.cloneNode(true);
    node.querySelector('.ev-name').textContent = ev.nombre;
    node.querySelector('.ev-date').textContent = new Date(ev.fecha).toLocaleDateString();
    node.querySelector('.ev-loc').textContent = ev.ubicacion;
    node.querySelector('.ev-cat').textContent = ev.categoria;
    node.querySelector('.toggle').textContent = 'Cancelar';
    node.querySelector('.toggle').addEventListener('click', () => {
      ev.cancelar(manager.user.id);
      showToast('Has cancelado tu inscripción.');
      refresh();
    });
    container.appendChild(node);
  });
}

// --- FUNCIÓN PARA ACTUALIZAR LA INTERFAZ COMPLETA ---
function refresh() {
  renderList(); // Renderiza todos los eventos
  renderMyEvents(); // Renderiza los eventos del usuario
}

// --- CREACIÓN DE NUEVOS EVENTOS DESDE EL FORMULARIO ---
addForm.addEventListener('submit', (ev)=>{
  ev.preventDefault(); // Previene el envío por defecto
  const n = document.getElementById('eName').value.trim();
  const d = document.getElementById('eDate').value;
  const l = document.getElementById('eLoc').value.trim();
  const c = document.getElementById('eCat').value.trim();

  // Validación básica de campos
  if(!n || !d || !l) { 
    showToast('Completa los campos'); 
    return; 
  }

  // Crea el evento nuevo
  manager.createEvent(n,d,l,c || 'General');
  addForm.reset(); // Limpia el formulario
  showToast('Evento creado');
  refresh();
});

// --- CONTROL DE PESTAÑAS ENTRE "TODOS" Y "MIS EVENTOS" ---
const tabAll = document.getElementById('tab-all');
const tabMine = document.getElementById('tab-mine');
const panelAll = document.getElementById('panel-all');
const panelMine = document.getElementById('panel-mine');

// Pestaña de todos los eventos
tabAll.addEventListener('click', () => {
  tabAll.classList.add('active');
  tabMine.classList.remove('active');
  panelAll.classList.add('active');
  panelMine.classList.remove('active');
});

// Pestaña de mis eventos
tabMine.addEventListener('click', () => {
  tabMine.classList.add('active');
  tabAll.classList.remove('active');
  panelMine.classList.add('active');
  panelAll.classList.remove('active');
});

// --- INICIALIZACIÓN INICIAL ---
refresh(); // Carga inicial de todos los datos y vistas
