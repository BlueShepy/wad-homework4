
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const pool = require('./database');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const app = express();

app.use(cors({
    origin: ['http://localhost:8080', 'http://localhost:8081'],
    credentials: true
}));

app.use(express.json({ limit: '3mb' }));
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
            const existingUser = await pool.query(
                'SELECT * FROM users WHERE email = $1',
                [email]
            );

            if (existingUser.rows.length > 0) {
                return res.status(400).json({
                    message: 'User already exists'
                });
            }

            const hashedPassword = await bcrypt.hash(password, 10);

            const result = await pool.query(
                'INSERT INTO users (email, password) VALUES ($1, $2) RETURNING id',
                [email, hashedPassword]
            );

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

            const validPassword = await bcrypt.compare(
                password,
                user.password
            );

            if (!validPassword) {
                return res.status(401).json({
                    message: 'Incorrect email or password'
                });
            }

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

    // Validate optional Base64 image
    function validImage(image) {
        return image === null || (
            typeof image === 'string' &&
            image.length <= 2800000 &&
            /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/]+={0,2}$/.test(image)
        );
    }

    // Get all posts (newest first)
    app.get('/posts', requireAuth, async (req, res) => {
        try {
            const result = await pool.query(
                'SELECT * FROM posts ORDER BY date DESC'
            );

            res.json(result.rows);

        } catch (error) {
            console.error(error);

            res.status(500).json({
                message: 'Could not get posts'
            });
        }
    });

    // Get one post
    app.get('/posts/:id', requireAuth, async (req, res) => {
        try {
            const result = await pool.query(
                'SELECT * FROM posts WHERE id = $1',
                [req.params.id]
            );

            if (result.rows.length === 0) {
                return res.status(404).json({
                    message: 'Post not found'
                });
            }

            res.json(result.rows[0]);

        } catch (error) {
            console.error(error);

            res.status(500).json({
                message: 'Could not get post'
            });
        }
    });

    // Add a new post
    app.post('/posts', requireAuth, async (req, res) => {
        const { body, image = null } = req.body;

        if (!validImage(image)) {
            return res.status(400).json({
                message: 'Invalid image'
            });
        }

        if (typeof body !== 'string' || !body.trim()) {
            return res.status(400).json({
                message: 'Post body is required'
            });
        }

        try {
            const result = await pool.query(
                'INSERT INTO posts (body, image) VALUES ($1, $2) RETURNING *',
                [body, image]
            );

            res.status(201).json(result.rows[0]);

        } catch (error) {
            console.error(error);

            res.status(500).json({
                message: 'Could not add post'
            });
        }
    });

    // Update a post
    app.put('/posts/:id', requireAuth, async (req, res) => {
        const { body, image = null } = req.body;

        if (!validImage(image)) {
            return res.status(400).json({
                message: 'Invalid image'
            });
        }

        if (typeof body !== 'string' || !body.trim()) {
            return res.status(400).json({
                message: 'Post body is required'
            });
        }

        try {
            const result = await pool.query(
                'UPDATE posts SET body = $1, image = $3 WHERE id = $2 RETURNING *',
                [body, req.params.id, image]
            );

            if (result.rows.length === 0) {
                return res.status(404).json({
                    message: 'Post not found'
                });
            }

            res.json(result.rows[0]);

        } catch (error) {
            console.error(error);

            res.status(500).json({
                message: 'Could not update post'
            });
        }
    });

    // Delete all posts
    app.delete('/posts', requireAuth, async (req, res) => {
        try {
            await pool.query('DELETE FROM posts');

            res.json({
                message: 'All posts deleted'
            });

        } catch (error) {
            console.error(error);

            res.status(500).json({
                message: 'Could not delete posts'
            });
        }
    });

    // Delete one post
    app.delete('/posts/:id', requireAuth, async (req, res) => {
        try {
            const result = await pool.query(
                'DELETE FROM posts WHERE id = $1 RETURNING id',
                [req.params.id]
            );

            if (result.rows.length === 0) {
                return res.status(404).json({
                    message: 'Post not found'
                });
            }

            res.json({
                message: 'Post deleted'
            });

        } catch (error) {
            console.error(error);

            res.status(500).json({
                message: 'Could not delete post'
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

        // Add image column to the posts table
        await pool.query(
            'ALTER TABLE posts ADD COLUMN IF NOT EXISTS image TEXT'
        );

        console.log('Database tables created successfully!');

        app.listen(process.env.PORT, () => {
            console.log('Server running on port 3000');
        });

    } catch (error) {
        console.error('Database setup failed:', error);
    }
}

startServer();
