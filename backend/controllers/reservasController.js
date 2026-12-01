// controllers/reservasController.js

const db = require('../config/db');

// POST /api/reservas

const crearReserva = async (req, res) => {

  const usuario_id = req.usuario.id;
  const { libro_id } = req.body;

  if (!libro_id) {

    return res.status(400).json({ mensaje: 'Debes indicar el libro_id' });

  }

  try {

    // 1. Comprobar existencia y stock del libro

    const [libros] = await db.query(

      'SELECT id, titulo, stock_disponible FROM libros WHERE id = ?',
      [libro_id]

    );

    if (libros.length === 0) {

      return res.status(404).json({ mensaje: 'El libro solicitado no existe.' });

    }

    const libro = libros[0];

    // 2. Reservar solo si el stock es = 0

    if (libro.stock_disponible > 0) {

      return res.status(400).json({
        mensaje: 'Este libro tiene ejemplares disponibles. Puedes pedir un préstamo directamente en /api/prestamos.'

      });
      
    }

    // 3. Evitar duplicar reservas pendientes del mismo usuario para el mismo libro

    const [reservasExistentes] = await db.query(

      'SELECT id FROM reservas WHERE usuario_id = ? AND libro_id = ? AND estado = "pendiente"',
      [usuario_id, libro_id]

    );

    if (reservasExistentes.length > 0) {

      return res.status(400).json({
        mensaje: 'Ya tienes una reserva pendiente para este libro.'

      });

    }

    // 4. Crear la reserva en lista de espera

    const [resultado] = await db.query(

      'INSERT INTO reservas (usuario_id, libro_id) VALUES (?, ?)',
      [usuario_id, libro_id]

    );

    res.status(201).json({

      mensaje: 'Reserva añadida a la lista de espera correctamente',
      reserva_id: resultado.insertId,
      libro: libro.titulo,
      estado: 'pendiente'

    });

  } catch (error) {

    console.error('Error al crear reserva:', error);
    res.status(500).json({ mensaje: 'Error interno al procesar la reserva' });

  }
  
};

module.exports = { crearReserva };