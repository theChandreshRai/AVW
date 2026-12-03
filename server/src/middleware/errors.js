export class ApiError extends Error {
  constructor(status, code, message, details = {}) {
    super(message);
    Object.assign(this, { status, code, details });
  }
}

export const route = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export function errorHandler(err, _req, res, next) {
  if (res.headersSent) return next(err);
  if (err.code === '23505') return res.status(409).json({ code: 'CONFLICT', error: 'A unique value already exists.' });
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ code: status >= 500 ? 'INTERNAL_ERROR' : err.code,
    error: status >= 500 ? 'Internal server error.' : err.message, ...(err.details || {}) });
}
