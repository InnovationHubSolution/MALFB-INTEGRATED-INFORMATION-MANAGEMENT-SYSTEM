/**
 * MALFB - Integrated Information Management System
 * Express Server
 */

const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
// Behind nginx: use 127.0.0.1. For direct LAN access: BIND_HOST=0.0.0.0
const BIND_HOST = process.env.BIND_HOST !== undefined ? process.env.BIND_HOST : '127.0.0.1';

app.set('trust proxy', 1);

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Trade IMS — explicit route (matches production URL path; case-sensitive on Linux)
app.get('/MALFB_Trade_IMS.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'MALFB_Trade_IMS.html'));
});

app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/login.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.get('/departments.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'departments.html'));
});

// API endpoint for login (placeholder)
app.post('/api/auth/login', (req, res) => {
    const { email, password, remember } = req.body;

    // TODO: Implement actual authentication logic
    // For now, just return a success response
    if (email && password) {
        res.json({
            success: true,
            message: 'Login successful',
            user: {
                email: email,
                id: Date.now()
            },
            token: 'sample-jwt-token'
        });
    } else {
        res.status(400).json({
            success: false,
            message: 'Invalid credentials'
        });
    }
});

// API endpoint for module list
app.get('/api/modules', (req, res) => {
    const modules = [
        { id: 1, name: 'NFI Inventory', icon: '📦', description: 'Manage and track inventory items' },
        { id: 2, name: 'Procurement', icon: '🛒', description: 'Handle procurement requests and orders' },
        { id: 3, name: 'Project Management', icon: '📊', description: 'Track projects and milestones' },
        { id: 4, name: 'Executive Tasks', icon: '⚡', description: 'Manage executive-level tasks' },
        { id: 5, name: 'Annual Business Plan Tracker', icon: '📈', description: 'Track business plan progress' },
        { id: 6, name: 'FSI', icon: '💼', description: 'Financial Strategic Intelligence' }
    ];

    res.json(modules);
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        success: false,
        message: 'An error occurred',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});

// Start server
app.listen(PORT, BIND_HOST, () => {
    const urlHost = BIND_HOST === '0.0.0.0' ? 'localhost' : BIND_HOST;
    console.log(`✅ MALFB Server listening at http://${urlHost}:${PORT} (bind ${BIND_HOST}:${PORT})`);
    console.log(`📱 Use HTTPS via nginx, or open the URL above when BIND_HOST=0.0.0.0`);
    console.log(`🛑 Press Ctrl+C to stop the server`);
});
