// Control de acceso 

const token = localStorage.getItem('token');

if (!token) {

    // Si no hay token en localStorage, se redirigirá a login.html

    window.location.href = 'login.html';
}

// Cambiar a URL del servidor

const URL_API = 'http://localhost:3000/api';

const cuerpoPrestamos = document.getElementById('cuerpo-prestamos');
const cuerpoReservas = document.getElementById('cuerpo-reservas');
const btnCerrarSesion = document.getElementById('btn-cerrar-sesion');

// Botón para borrar el token y salir

if (btnCerrarSesion) {

    btnCerrarSesion.addEventListener('click', () => {

        localStorage.removeItem('token');
        window.location.href = 'login.html';

    });

}

// 2. Peticiones autenticadas

async function obtenerDatosUsuario() {

    try {

        // Pedir préstamos y reservas enviando el token a Authorization

        const respuesta = await fetch(`${URL_API}/mis-datos`, {

            method: 'GET',
            headers: {

                'Authorization': `Bearer ${token}`

            }

        });

        if (respuesta.status === 401) {

            // Si el Token es inválido o está caducado, de nuevo a login.html

            localStorage.removeItem('token');
            window.location.href = 'login.html';
            return;
        }

        if (!respuesta.ok) {

            throw new Error('Error al obtener los datos del usuario');

        }

        const datos = await respuesta.json();

        // Visualizar présramos y reservas

        mostrarPrestamos(datos.prestamos);
        mostrarReservas(datos.reservas);

    } catch (error) {

        console.error(error);
        cuerpoPrestamos.innerHTML = '<tr><td colspan="3">No se pudieron cargar los préstamos.</td></tr>';
        cuerpoReservas.innerHTML = '<tr><td colspan="2">No se pudieron cargar las reservas.</td></tr>';
    
    }

}

// 3. Cálculo de fechas

function calcularEstadoFecha(fechaDevolucionTexto) {

    const hoy = new Date();
    const fechaDevolucion = new Date(fechaDevolucionTexto);
    const msPorDia = 1000 * 60 * 60 * 24;

    // Restamos la fecha de devolución al día actual. Luego, se divide entre ms de un día y se redondea hacia arriba con la función Math.ceil()

    const diferenciaDias = Math.ceil((fechaDevolucion - hoy) / msPorDia);

    if (diferenciaDias < 0) {

        // Si la fecha ya pasó (rojo)

        return {

            clase: 'rojo',
            texto: `Retrasado (${Math.abs(diferenciaDias)} día(s))`
        };

    } else if (diferenciaDias <= 3) {

        // A pocos días del final de la reserva (amarillo)

        return {

            clase: 'amarillo',
            texto: `Quedan ${diferenciaDias} día(s)`

        };

    } else {

        // Con mucha antelación (verde)

        return {

            clase: 'verde',
            texto: `A tiempo (${diferenciaDias} días)`

        };

    }
}

function mostrarPrestamos(prestamos = []) {
    cuerpoPrestamos.innerHTML = '';

    if (prestamos.length === 0) {

        cuerpoPrestamos.innerHTML = '<tr><td colspan="3">No tienes préstamos.</td></tr>';
        return;

    }

    prestamos.forEach((prestamo) => {

        const estado = calcularEstadoFecha(prestamo.fechaDevolucion);

        const fila = document.createElement('tr');
        fila.innerHTML = `
            <td>${prestamo.titulo}</td>
            <td>${new Date(prestamo.fechaDevolucion).toLocaleDateString('es-ES')}</td>
            <td><span class="${estado.clase}">${estado.texto}</span></td>
        `;
        cuerpoPrestamos.appendChild(fila);

    });

}

function mostrarReservas(reservas = []) {

    cuerpoReservas.innerHTML = '';

    if (reservas.length === 0) {

        cuerpoReservas.innerHTML = '<tr><td colspan="2">No tienes reservas.</td></tr>';
        return;

    }

    reservas.forEach((reserva) => {

        const fila = document.createElement('tr');
        fila.innerHTML = `
            <td>${reserva.titulo}</td>
            <td>${new Date(reserva.fechaReserva).toLocaleDateString('es-ES')}</td>
        `;
        cuerpoReservas.appendChild(fila);

    });

}

// Llamar a la API si existe token al entrar al sitio web

if (token) {

    obtenerDatosUsuario();
    
}