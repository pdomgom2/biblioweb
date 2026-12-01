// controllers/librosController.js
const db = require('../config/db'); // Conexión a la BDD

// 1. Listar libros con filtros dinámicos (GET /api/libros)

const obtenerLibros = async (req, res) => {

  try {

    // Extraer posibles filtros de la URL

    const { q, genero, disponibilidad } = req.query;

    // Base de la consulta SQL

    let sql = 'SELECT * FROM libros WHERE 1=1';
    const params = [];

    // Filtrar por búsqueda de texto (título o autor)

    if (q) {

      sql += ' AND (titulo LIKE ? OR autor LIKE ?)';
      const termino = `%${q}%`;
      params.push(termino, termino);

    }

    // Filtrar por género exacto

    if (genero) {

      sql += ' AND genero = ?';
      params.push(genero);

    }

    // Filtrar por disponibilidad (stock > 0)

    if (disponibilidad === 'true') {

      sql += ' AND stock_disponible > 0';

    } else if (disponibilidad === 'false') {

      sql += ' AND stock_disponible = 0';

    }

    // Ejecutar la consulta

    const [libros] = await db.query(sql, params);

    res.status(200).json({

      total: libros.length,
      data: libros

    });

  } catch (error) {
    
    console.error('Error al obtener libros:', error);
    res.status(500).json({ mensaje: 'Error interno al consultar el catálogo' });
  }

};

// Obtener detalles de un libro por ID (GET /api/libros/:id)

const obtenerLibroPorId = async (req, res) => {

  try {

    const { id } = req.params;

    const [rows] = await db.query('SELECT * FROM libros WHERE id = ?', [id]);

    // En caso de no existir ningún libro con ese ID

    if (rows.length === 0) {

      return res.status(404).json({ mensaje: 'Libro no encontrado' });

    }

    res.status(200).json(rows[0]);

  } catch (error) {

    console.error('Error al obtener el detalle del libro:', error);
    res.status(500).json({ mensaje: 'Error interno al buscar el libro' });

  }

};

module.exports = {

  obtenerLibros,
  obtenerLibroPorId
  
};