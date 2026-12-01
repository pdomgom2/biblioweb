// controllers/prestamosController.js

const db = require('../config/db');

// POST /api/prestamos

const crearPrestamo = async (req, res) => {

  // req.usuario.id como lo define el authMiddleware

  const usuario_id = req.usuario.id;
  const { libro_id } = req.body;

  if (!libro_id) {

    return res.status(400).json({ mensaje: 'Debes indicar el libro_id' });

  }

  const connection = await db.getConnection();

  try {

    await connection.beginTransaction();

    // 1. Comprobar stock bloqueando la fila para evitar simultaneidad de acciones

    const [libros] = await connection.query(

      'SELECT id, titulo, stock_disponible FROM libros WHERE id = ? FOR UPDATE',
      [libro_id]

    );

    if (libros.length === 0) {

      await connection.rollback();
      return res.status(404).json({ mensaje: 'El libro solicitado no existe.' });

    }

    const libro = libros[0];

    // 2. Validar si hay stock disponible

    if (libro.stock_disponible <= 0) {

      await connection.rollback();
      return res.status(400).json({
        mensaje: 'No hay ejemplares disponibles para préstamo. Puedes solicitar una reserva.',
        disponible: false

      });

    }

    // 3. Restar 1 unidad del stock

    await connection.query(

      'UPDATE libros SET stock_disponible = stock_disponible - 1 WHERE id = ?',
      [libro_id]

    );

    // 4. Insertar el préstamo con plazo de 14 días

    const [resultado] = await connection.query(

      `INSERT INTO prestamos (usuario_id, libro_id, fecha_prestamo, fecha_devolucion_prevista)
       VALUES (?, ?, CURDATE(), DATE_ADD(CURDATE(), INTERVAL 14 DAY))`,
      [usuario_id, libro_id]

    );

    await connection.commit();

    res.status(201).json({

      mensaje: 'Préstamo registrado con éxito',
      prestamo_id: resultado.insertId,
      libro: libro.titulo,
      plazo_dias: 14

    });

  } catch (error) {

    await connection.rollback();
    console.error('Error al crear préstamo:', error);
    res.status(500).json({ mensaje: 'Error interno al procesar el préstamo' });

  } finally {

    connection.release();

  }
  
};

module.exports = { crearPrestamo };