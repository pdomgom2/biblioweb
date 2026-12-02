// URL base de nuestro servidor Backend

const API_URL = 'http://localhost:3000/api';

// Obtener el token guardado en el navegador

function obtenerToken() {

  return localStorage.getItem('token');

}

// Cerrar sesión y volver al login

function cerrarSesion() {

  localStorage.removeItem('token');
  localStorage.removeItem('usuario');
  window.location.href = 'login.html';
  
}