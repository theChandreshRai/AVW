import { Router } from 'express';
import { pool } from '../db/pool.js';
import { ApiError, route } from '../middleware/errors.js';

const router = Router();
router.get('/:pnr/status', route(async (req, res) => {
  const { rows: [b] } = await pool.query(`SELECT b.id,b.pnr,b.status,b.refund_status,f.flight_no,
    o.code AS origin,d.code AS destination,f.departure_time,f.status AS flight_status
    FROM bookings b JOIN booking_seats s ON s.booking_id=b.id JOIN flights f ON f.id=b.flight_id
    JOIN routes r ON r.id=f.route_id JOIN airports o ON o.id=r.origin_id JOIN airports d ON d.id=r.destination_id
    WHERE b.pnr=$1 AND lower(s.last_name)=lower($2) LIMIT 1`,
    [req.params.pnr.toUpperCase(),String(req.query.lastName || '').trim()]);
  if (!b) throw new ApiError(404,'NOT_FOUND','Booking not found.');
  const seats = await pool.query('SELECT seat_no FROM booking_seats WHERE booking_id=$1 ORDER BY id',[b.id]);
  res.json({pnr:b.pnr.trim(),status:b.status,refundStatus:b.refund_status,
    flight:{flightNo:b.flight_no,origin:b.origin.trim(),destination:b.destination.trim(),
      departureTime:b.departure_time,status:b.flight_status},seats:seats.rows.map(s=>s.seat_no)});
}));
export default router;
