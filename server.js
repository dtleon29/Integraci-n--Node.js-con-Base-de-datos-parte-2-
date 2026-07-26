const express = require('express');
const session = require('express-session');
const pool = require('./db');

const app = express();
const PORT = 3000;

// Middleware para entender los datos que vienen de los formularios
app.use(express.urlencoded({ extended: true }));

// Configuración de las variables de sesión
app.use(session({
    secret: 'mi_clave_secreta_super_segura',
    resave: false,
    saveUninitialized: false
}));

// 1. PÁGINA DE INICIO (Formulario de Login)
app.get('/', (req, res) => {
    if (req.session.usuarioId) {
        return res.redirect('/dashboard');
    }
    res.send(`
        <h2>Iniciar Sesión</h2>
        <form action="/login" method="POST">
            <input type="email" name="email" placeholder="Ingresa tu Mail de la BD" required><br><br>
            <input type="password" name="password" placeholder="Tu edad (como contraseña)" required><br><br>
            <button type="submit">Ingresar</button>
        </form>
    `);
});

// 2. PROCESO DE AUTENTICACIÓN (Manejo de Credenciales)
app.post('/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        // Buscamos al empleado en la base de datos por su mail
        // Usamos la edad como "contraseña" simulada para validar contra tu BD existente
        const [rows] = await pool.query('SELECT * FROM empleados WHERE mail = ? AND edad = ?', [email, password]);

        if (rows.length > 0) {
            const empleado = rows[0];
            
            // Guardamos datos esenciales en la variable de sesión
            req.session.usuarioId = empleado.id_emp;
            req.session.nombreUsuario = `${empleado.nombre} ${empleado.apellido}`;
            
            res.redirect('/dashboard');
        } else {
            res.send('<h3>❌ Credenciales incorrectas. Intenta de nuevo.</h3><a href="/">Volver</a>');
        }
    } catch (error) {
        res.status(500).send('Error en el servidor: ' + error.message);
    }
});

// 3. PÁGINA PRIVADA (Dashboard protegido por sesión)
app.get('/dashboard', (req, res) => {
    if (!req.session.usuarioId) {
        return res.status(401).send('<h3>⛔ Acceso denegado. Por favor inicia sesión.</h3><a href="/">Ir al login</a>');
    }

    res.send(`
        <h2>¡Bienvenido al Sistema, ${req.session.nombreUsuario}!</h2>
        <p>Tu ID de sesión está validado correctamente.</p>
        <br>
        <a href="/logout"><button>Cerrar Sesión (Logout)</button></a>
    `);
});

// 4. PROCESO DE LOGOUT (Destrucción de sesión)
app.get('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.send('Error al cerrar sesión');
        }
        res.redirect('/');
    });
});

// Iniciar el servidor
app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});