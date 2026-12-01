const express = require('express');
const router = express.Router();
const { verificarToken } = require('../middlewares/authMiddleware');
const { crearPrestamo } = require('../controllers/prestamosController');

router.post('/', verificarToken, crearPrestamo);

module.exports = router;