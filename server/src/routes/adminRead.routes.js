import { Router } from 'express';
import { pool } from '../db/pool.js';
import { auth, admin } from '../middleware/auth.js';
import { ApiError, route } from '../middleware/errors.js';
import { bookingById } from '../services/bookingEngine.js';

const router = Router();
router.use(auth, admin);
function paging(req) {
  const page=Number(req.query.page ?? 1), limit=Number(req.query.limit ?? 20);
  if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 100)
    throw new ApiError(400,'VALIDATION_ERROR','Invalid page or limit.');
  return {page,limit};
}
router.get('/flights',route(async(req,res)=>{
  const {page,limit}=paging(req);
  const {rows}=await pool.query(`SELECT f.id,f.flight_no AS "flightNo",f.departure_time AS "departureTime",
    f.arrival_time AS "arrivalTime",f.status,f.economy_fare AS "economyFare",f.business_fare AS "businessFare",
    trim(o.code) AS origin,trim(d.code) AS destination,a.name AS airline
    FROM flights f JOIN routes r ON r.id=f.route_id JOIN airports o ON o.id=r.origin_id
    JOIN airports d ON d.id=r.destination_id JOIN airlines a ON a.id=f.airline_id
    ORDER BY f.departure_time,f.id LIMIT $1 OFFSET $2`,[limit,(page-1)*limit]);
  const {rows:[count]}=await pool.query('SELECT count(*)::int AS total FROM flights');
  res.json({flights:rows,page,limit,total:count.total});
}));
router.get('/bookings',route(async(req,res)=>{
  const {page,limit}=paging(req);
  const {rows}=await pool.query('SELECT b.id,u.name,u.email FROM bookings b JOIN users u ON u.id=b.user_id ORDER BY b.booked_at DESC,b.id DESC LIMIT $1 OFFSET $2',[limit,(page-1)*limit]);
  const bookings=await Promise.all(rows.map(async b=>({...await bookingById(b.id),user:{name:b.name,email:b.email}})));
  const {rows:[count]}=await pool.query('SELECT count(*)::int AS total FROM bookings');
  res.json({bookings,page,limit,total:count.total});
}));
export default router;
