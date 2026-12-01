const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

// 1. REGISTRO DE USUARIO

const registrarUsuario = async (req, res) => {
    const { nombre, email, password } = req.body;

    // Validación básica de entrada

    if (!nombre || !email || !password) {

        return res.status(400).json({ error: 'Todos los campos (nombre, email, password) son obligatorios.' });
    
    }

    try {

        // Comprobamos si el correo ya está registrado

        const [usuariosExistentes] = await db.query('SELECT id FROM usuarios WHERE email = ?', [email]);
        
        if (usuariosExistentes.length > 0) {

            return res.status(409).json({ error: 'Ese correo electrónico ya está registrado.' });
        
        }

        // Encriptamos (hasheamos) la contraseña con 10 rondas de sal

        const saltRounds = 10;
        const passwordHash = await bcrypt.hash(password, saltRounds);

        // Guardamos el usuario en MySQL (rol 'lector' por defecto)

        const [resultado] = await db.query(
            'INSERT INTO usuarios (nombre, email, password_hash, rol) VALUES (?, ?, ?, ?)',
            [nombre, email, passwordHash, 'lector']
        );

        res.status(201).json({

            mensaje: 'Usuario registrado correctamente.',
            usuario: {
                id: resultado.insertId,
                nombre,
                email,
                rol: 'lector'
            }

        });

    } catch (error) {

        res.status(500).json({ error: 'Error interno al registrar el usuario.', detalle: error.message });
    
    }
};

module.exports = { registrarUsuario };

// 2. INICIO DE SESIÓN (LOGIN)

const loginUsuario = async (req, res) => {
    const { email, password } = req.body;

    // Validación básica

    if (!email || !password) {

        return res.status(400).json({ error: 'Debes proporcionar email y contraseña.' });
    
    }

    try {

        // 1. Buscamos al usuario por su correo

        const [usuarios] = await db.query('SELECT * FROM usuarios WHERE email = ?', [email]);
        
        if (usuarios.length === 0) {

            return res.status(401).json({ error: 'Credenciales inválidas.' });
        
        }

        const usuario = usuarios[0];

        // 2. Comparamos la contraseña enviada con el hash de MySQL

        const passwordValida = await bcrypt.compare(password, usuario.password_hash);
        
        if (!passwordValida) {

            return res.status(401).json({ error: 'Credenciales inválidas.' });
        
        }

        // 3. Generamos el Token JWT (expira en 24 horas)

        const token = jwt.sign(

            { id: usuario.id, rol: usuario.rol },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        
        );

        // 4. Devolvemos el token y los datos del usuario (sin el password_hash)

        res.status(200).json({

            mensaje: 'Inicio de sesión exitoso.',
            token,
            usuario: {
                id: usuario.id,
                nombre: usuario.nombre,
                email: usuario.email,
                rol: usuario.rol
            }
        
        });

    } catch (error) {
        res.status(500).json({ error: 'Error interno al iniciar sesión.', detalle: error.message });
    }
};

// Exportamos AMBAS funciones
module.exports = { registrarUsuario, loginUsuario };



/*

En los signos de interrogación ? dentro de db.query('... WHERE email = ?', [email]),
nunca concatenamos variables directamente en un string SQL (... WHERE email = '${email}') 
porque abriríamos la puerta a ataques de Inyección SQL. Los signos ? le dicen a mysql2 
que trate el dato estrictamente como texto inofensivo.

*/