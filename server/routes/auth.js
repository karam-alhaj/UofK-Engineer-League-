const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../database/db');
const requireAdmin = require('../middleware/auth');
const router = express.Router();

router.post('/login', async (req, res, next) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) return res.status(400).json({ error: 'Username and password are required' });
        const admin = await db.get('SELECT * FROM admins WHERE username = ?', [username.trim().toLowerCase()]);
        console.log(admin);
        if (!admin || !(await bcrypt.compare(password, admin.password_hash))) return res.status(401).json({ error: 'Invalid username or password' });
        req.session.adminId = admin.id;
        req.session.username = admin.username;
        res.json({ name: admin.name, username: admin.username });
    } catch (e) { next(e); }
});
router.post('/logout', (req, res) => req.session.destroy(() => res.json({ ok: true })));
router.get('/me', requireAdmin, (req, res) => res.json({ id: req.session.adminId, username: req.session.username }));

module.exports = router;
