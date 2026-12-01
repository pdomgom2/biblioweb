const express = require('express');
const router = express.Router();
const { obtenerLibros, obtenerLibroPorId } = require('../controllers/librosController');

// GET /api/libros

router.get('/', obtenerLibros);

// GET /api/libros/:id

router.get('/:id', obtenerLibroPorId);

module.exports = router;