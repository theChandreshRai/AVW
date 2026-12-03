import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { pool } from './pool.js';

const path=fileURLToPath(new URL('./schema.sql',import.meta.url));
try { await pool.query(await readFile(path,'utf8')); console.log('Schema ready'); }
finally { await pool.end(); }
