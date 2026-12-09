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

// API endpoint for login — same accounts as public/js/credentials.js
app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body || {};

    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: 'Email and password are required'
        });
    }

    let users;
    try {
        users = loadDefaultUsers();
    } catch (err) {
        console.error('Failed to load user directory', err);
        return res.status(500).json({
            success: false,
            message: 'Login is unavailable'
        });
    }

    const user = users.find((entry) =>
        entry.email.toLowerCase() === String(email).trim().toLowerCase() &&
        entry.password === password
    );

    if (!user) {
        return res.status(401).json({
            success: false,
            message: 'Invalid email or password'
        });
    }

    const { password: _password, ...safeUser } = user;
    return res.json({
        success: true,
        message: 'Login successful',
        user: safeUser
    });
});

function loadDefaultUsers() {
    const fs = require('fs');
    const vm = require('vm');
    const code = fs.readFileSync(path.join(__dirname, 'public', 'js', 'credentials.js'), 'utf8');
    const sandbox = {
        console,
        window: {},
        localStorage: {
            getItem() { return null; },
            setItem() {},
            removeItem() {}
        },
        sessionStorage: {
            getItem() { return null; }
        }
    };
    vm.createContext(sandbox);
    vm.runInContext(code + '\nthis.__DEFAULT_USERS = DEFAULT_USERS;', sandbox);
    return sandbox.__DEFAULT_USERS;
}

// Field app inbox. The same entry id updates the existing record, so a retry does not add a second delivery.
const fieldInbox = new Map();

function fieldKey(entry) {
    return [entry && entry.name, entry && entry.island, entry && entry.village]
        .map(function (part) { return String(part || '').trim().toLowerCase().replace(/\s+/g, ' '); })
        .join('|');
}

function fieldReviewStatus(entry) {
    if (!entry || !entry.id) return 'needs-review';
    if (entry.type === 'institution' && !entry.approved) return 'needs-review';
    if (entry.weightPending) return 'needs-review';
    if (entry.type === 'farmer') {
        const key = fieldKey(entry);
        const duplicate = Array.from(fieldInbox.values()).some(function (other) {
            return other.id !== entry.id && other.type === 'farmer' && fieldKey(other) === key;
        });
        if (duplicate) return 'needs-review';
    }
    return 'synced';
}

app.post('/api/field/sync', (req, res) => {
    const entries = Array.isArray(req.body && req.body.entries) ? req.body.entries : [];
    const accepted = [];
    entries.forEach(function (entry) {
        if (!entry || !entry.id) return;
        const previous = fieldInbox.get(entry.id) || {};
        const status = fieldReviewStatus(entry);
        const stored = Object.assign({}, previous, entry, {
            status: status,
            syncedAt: new Date().toISOString()
        });
        fieldInbox.set(entry.id, stored);
        accepted.push({ id: entry.id, status: status, syncedAt: stored.syncedAt });
    });
    res.json({
        ok: true,
        accepted: accepted,
        syncedAt: new Date().toISOString()
    });
});

app.get('/api/field/sync', (req, res) => {
    res.json({
        entries: Array.from(fieldInbox.values())
    });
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
