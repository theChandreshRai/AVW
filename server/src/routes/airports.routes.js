import { Router } from 'express';
import { pool } from '../db/pool.js';
import { route } from '../middleware/errors.js';

const router = Router();
router.get('/', route(async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (!q) return res.json({ airports: [] });
  const { rows } = await pool.query(`SELECT trim(code) AS code,name,city FROM airports
    WHERE code ILIKE $1 OR city ILIKE $1 OR name ILIKE $1 ORDER BY code LIMIT 8`, [`%${q}%`]);
  res.json({ airports: rows });
}));
export default router;
