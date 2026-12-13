require('dotenv').config();

const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const pool = require('./database');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const app = express();

app.use(cors({
    origin: 'http://localhost:8080',
    credentials: true
}));

app.use(express.json());
app.use(cookieParser());

app.get('/', (req, res) => {
    res.send('Homework 4 backend is running!');
});

async function startServer() {

    // Create a JWT and store it in a cookie
function createToken(res, userId) {
    const token = jwt.sign(
        { id: userId },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    res.cookie('jwt', token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: false,
        maxAge: 24 * 60 * 60 * 1000
    });
}

// Check whether the user is authenticated
function requireAuth(req, res, next) {
    const token = req.cookies.jwt;

    if (!token) {
        return res.status(401).json({
            message: 'Not authenticated'
        });
    }

    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch (error) {
        return res.status(401).json({
            message: 'Invalid or expired token'
        });
    }
}

// Register a new user
app.post('/signup', async (req, res) => {
    const { email, password } = req.body;

    if (
        typeof email !== 'string' ||
        typeof password !== 'string' ||
        !email.trim() ||
        !password ||
        Buffer.byteLength(password, 'utf8') > 72
    ) {
        return res.status(400).json({
            message: 'Invalid email or password'
        });
    }

    try {
        // Check if the user already exists
        const existingUser = await pool.query(
            'SELECT * FROM users WHERE email = $1',
            [email]
        );

        if (existingUser.rows.length > 0) {
            return res.status(400).json({
                message: 'User already exists'
            });
        }

        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insert the user into the database
        const result = await pool.query(
            'INSERT INTO users (email, password) VALUES ($1, $2) RETURNING id',
            [email, hashedPassword]
        );

        // Create the JWT
        createToken(res, result.rows[0].id);

        res.status(201).json({
            message: 'User registered successfully'
        });

    } catch (error) {
        if (error.code === '23505') {
            return res.status(400).json({
                message: 'User already exists'
            });
        }

        console.error(error);
        res.status(500).json({
            message: 'Signup failed'
        });
    }
});

// Log in an existing user
app.post('/login', async (req, res) => {
    const { email, password } = req.body;

    if (
        typeof email !== 'string' ||
        typeof password !== 'string' ||
        Buffer.byteLength(password, 'utf8') > 72
    ) {
        return res.status(400).json({
            message: 'Invalid email or password'
        });
    }

    try {
        // Find the user in the database
        const result = await pool.query(
            'SELECT * FROM users WHERE email = $1',
            [email]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                message: 'Incorrect email or password'
            });
        }

        const user = result.rows[0];

        // Compare passwords
        const validPassword = await bcrypt.compare(
            password,
            user.password
        );

        if (!validPassword) {
            return res.status(401).json({
                message: 'Incorrect email or password'
            });
        }

        // Create the JWT
        createToken(res, user.id);

        res.json({
            message: 'Login successful'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Login failed'
        });
    }
});


// Log out the user
app.post('/logout', (req, res) => {
    res.clearCookie('jwt');

    res.json({
        message: 'Logged out successfully'
    });
});

// Check if the user is logged in
app.get('/auth', requireAuth, async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT email FROM users WHERE id = $1',
            [req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                authenticated: false
            });
        }

        res.set('Cache-Control', 'no-store');

        res.json({
            authenticated: true,
            email: result.rows[0].email
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Authentication failed'
        });
    }
});

    try {
        await pool.query('SELECT 1');

        console.log('Database connected successfully!');

        // Create users table
        await pool.query(`
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                email VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL
            )
        `);

        // Create posts table
        await pool.query(`
            CREATE TABLE IF NOT EXISTS posts (
                id SERIAL PRIMARY KEY,
                body TEXT NOT NULL,
                date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        console.log('Database tables created successfully!');

        app.listen(process.env.PORT, () => {
            console.log('Server running on port 3000');
        });

    } catch (error) {
        console.error('Database setup failed:', error);
    }
}

startServer();