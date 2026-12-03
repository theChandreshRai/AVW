
import { Router } from 'express';
import { pool } from '../db/pool.js';
import { auth } from '../middleware/auth.js';
import { ApiError, route } from '../middleware/errors.js';
import { bookingById,cancelBooking } from '../services/bookingEngine.js';

const router=Router();

router.use(auth);

router.get('/me',route(async(req,res)=>{
  const {rows}=await pool.query(
    'SELECT id FROM bookings WHERE user_id=$1 ORDER BY booked_at DESC,id DESC',
    [req.user.id]
  );
  res.json({bookings:await Promise.all(rows.map(r=>bookingById(r.id)))});
}));

router.get('/:pnr',route(async(req,res)=>{
  const {rows:[b]}=await pool.query(
    'SELECT id,user_id FROM bookings WHERE pnr=$1',
    [req.params.pnr.toUpperCase()]
  );
  if(!b) throw new ApiError(404,'NOT_FOUND','Booking not found.');
  if(Number(b.user_id)!==req.user.id && req.user.role!=='ADMIN')
    throw new ApiError(403,'FORBIDDEN','Booking belongs to another user.');
  res.json(await bookingById(b.id));
}));

router.post('/:pnr/cancel',route(async(req,res)=>
  res.json({
    booking:await cancelBooking({
      userId:req.user.id,
      pnr:req.params.pnr
    })
  })
));

export default router;
