const express = require('express');
const router = express.Router();
const { verificarToken } = require('../middlewares/authMiddleware');
const { obtenerMisDatos } = require('../controllers/cuentaController');

router.get('/mis-datos', verificarToken, obtenerMisDatos);

module.exports = router;