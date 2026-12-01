const express = require('express');
const router = express.Router();
const { verificarToken } = require('../middlewares/authMiddleware');
const { crearReserva } = require('../controllers/reservasController');

router.post('/', verificarToken, crearReserva);

module.exports = router;