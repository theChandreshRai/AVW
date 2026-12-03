import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../db/pool.js';
import { auth } from '../middleware/auth.js';
import { ApiError, route } from '../middleware/errors.js';

const router = Router();
const shape = u => ({ id: Number(u.id), name: u.name, email: u.email, role: u.role });
const token = u => jwt.sign({ sub: String(u.id), role: u.role }, process.env.JWT_SECRET,
  { expiresIn: process.env.JWT_EXPIRES_IN || '1d' });

router.post('/register', route(async (req, res) => {
  const { name, email, password } = req.body || {};
  if (typeof name !== 'string' || !name.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email || '') ||
    typeof password !== 'string' || password.length < 8)
    throw new ApiError(400, 'VALIDATION_ERROR', 'Enter a name, valid email and password of at least 8 characters.');
  try {
    const hash = await bcrypt.hash(password, 10);
    const { rows: [u] } = await pool.query(
      'INSERT INTO users(name,email,password_hash) VALUES($1,$2,$3) RETURNING id,name,email,role',
      [name.trim(), email.trim().toLowerCase(), hash]);
    res.status(201).json({ token: token(u), user: shape(u) });
  } catch (e) {
    if (e.code === '23505') throw new ApiError(409, 'EMAIL_EXISTS', 'This email is registered.');
    throw e;
  }
}));
router.post('/login', route(async (req, res) => {
  const { rows: [u] } = await pool.query('SELECT * FROM users WHERE email=$1',
    [String(req.body?.email || '').trim().toLowerCase()]);
  if (!u || !await bcrypt.compare(String(req.body?.password || ''), u.password_hash))
    throw new ApiError(401, 'UNAUTHENTICATED', 'Incorrect email or password.');
  res.json({ token: token(u), user: shape(u) });
}));
router.get('/me', auth, route(async (req, res) => {
  const { rows: [u] } = await pool.query('SELECT id,name,email,role FROM users WHERE id=$1', [req.user.id]);
  if (!u) throw new ApiError(401, 'UNAUTHENTICATED', 'Please log in.');
  res.json({ user: shape(u) });
}));
export default router;
