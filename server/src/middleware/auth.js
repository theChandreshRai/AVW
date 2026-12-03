import jwt from 'jsonwebtoken';
import { ApiError } from './errors.js';

export function auth(req, _res, next) {
  try {
    const token = /^Bearer (.+)$/i.exec(req.headers.authorization || '')?.[1];
    if (!token) throw new Error('No bearer token');
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: Number(payload.sub), role: payload.role };
    if (!Number.isSafeInteger(req.user.id)) throw new Error('Invalid subject');
    next();
  } catch { next(new ApiError(401, 'UNAUTHENTICATED', 'Please log in.')); }
}

export function admin(req, _res, next) {
  if (req.user?.role !== 'ADMIN') return next(new ApiError(403, 'FORBIDDEN', 'Admin access required.'));
  next();
}
