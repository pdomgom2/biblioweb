const db = require('../config/db');

async function obtenerMisDatos(req, res) {

    try {
        
        const usuarioId = req.usuario.id;

        const [prestamos] = await db.query(

            `SELECT p.id,
                    l.titulo,
                    p.fecha_devolucion_prevista AS fechaDevolucion,
                    p.estado
             FROM prestamos p
             INNER JOIN libros l ON p.libro_id = l.id
             WHERE p.usuario_id = ?
             ORDER BY p.id DESC`,
            [usuarioId]

        );

        const [reservas] = await db.query(
            `SELECT r.id,
                    l.titulo,
                    r.fecha_reserva AS fechaReserva,
                    r.estado
             FROM reservas r
             INNER JOIN libros l ON r.libro_id = l.id
             WHERE r.usuario_id = ?
             ORDER BY r.id DESC`,
            [usuarioId]

        );

        return res.status(200).json({

            prestamos,
            reservas

        });

    } catch (error) {

        console.error('Error en obtenerMisDatos:', error);
        return res.status(500).json({

            mensaje: 'Error al obtener los datos de la cuenta',
            error: error.message

        });

    }

}

module.exports = {

    obtenerMisDatos

};