const path = require('path');
const express = require('express');
const session = require('express-session');
const db = require('./server/database/db');
const { uploadDir } = require('./server/storage');

const app = express();
const PORT = process.env.PORT || 3000;

if (process.env.ADMIN_PASSWORD !== undefined && process.env.ADMIN_PASSWORD.length < 12) {
    throw new Error('ADMIN_PASSWORD must contain at least 12 characters');
}

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(session({
    secret: process.env.SESSION_SECRET || 'engineering-league-development-secret',
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: 'lax', maxAge: 1000 * 60 * 60 * 8 }
}));

app.use('/uploads', express.static(uploadDir));
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/auth', require('./server/routes/auth'));
app.use('/api/public', require('./server/routes/public'));
app.use('/api/admin', require('./server/routes/admin'));

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.use((err, req, res, next) => {
    console.error(err);
    res.status(err.status || 500).json({ error: err.message || 'Server error' });
});

const seed = require('./server/database/seed');

seed().catch((error) => {
    console.error('Startup seed failed:', error);
}).finally(() => {
    app.listen(PORT, () => {
        console.log(`Engineering League running at http://localhost:${PORT}`);
    });
});
