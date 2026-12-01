const jwt = require('jsonwebtoken');

// 1. Verifica que el usuario envíe un token válido

const verificarToken = (req, res, next) => {

    // El token suele venir en la cabecera como: "Bearer eyJhbGciOiJIUzI1..."

    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {

        return res.status(401).json({ error: 'Acceso denegado. Token no proporcionado.' });
    
    }

    try {

        // Verificamos la firma del token usando nuestra clave secreta del .env

        const decodificado = jwt.verify(token, process.env.JWT_SECRET);
        
        // Guardamos los datos del usuario (id y rol) dentro de req para usarlos en el controlador
        
        req.usuario = decodificado;
        
        // Todo correcto: dejamos pasar la petición al siguiente paso

        next();

    } catch (error) {

        return res.status(403).json({ error: 'Token inválido o expirado.' });

    }

};

// 2. Verifica que el usuario autenticado tenga rol de administrador

const esAdmin = (req, res, next) => {

    if (!req.usuario || req.usuario.rol !== 'admin') {
        
        return res.status(403).json({ error: 'Acceso denegado. Se requieren permisos de administrador.' });
    }

    next();

};

module.exports = { verificarToken, esAdmin };