
import { Router } from 'express';
import { pool } from '../db/pool.js';
import { CABINS } from '../config/aircraft.js';
import { quote } from '../services/pricing.js';
import { ApiError, route } from '../middleware/errors.js';

const router=Router();

async function activeFlight(id) {
  const {rows:[f]}=await pool.query('SELECT * FROM flights WHERE id=$1',[id]);
  if (!f) throw new ApiError(404,'NOT_FOUND','Flight not found.');
  if (f.status!=='ACTIVE') throw new ApiError(409,'FLIGHT_CANCELLED','Flight is cancelled.');
  return f;
}

router.get('/:id/seats',route(async(req,res)=>{
  const f=await activeFlight(req.params.id);
  const {rows}=await pool.query("SELECT seat_no FROM booking_seats WHERE flight_id=$1 AND status='CONFIRMED'",[f.id]);
  const booked=new Set(rows.map(s=>s.seat_no));
  const cabins=Object.entries(CABINS).map(([cabin,c])=>({cabin,layout:c.layout,columns:c.columns,
    rows:Array.from({length:c.last-c.first+1},(_,i)=>{const row=c.first+i;return {row,
      seats:c.columns.map(col=>{const seatNo=`${row}${col}`;return {seatNo,status:booked.has(seatNo)?'BOOKED':'AVAILABLE'};})};}),
    fare:cabin==='BUSINESS'?f.business_fare:f.economy_fare}));
  res.json({flightId:Number(f.id),cabins});
}));

router.get('/:id/quote',route(async(req,res)=>res.json(quote(await activeFlight(req.params.id),
  String(req.query.cabin||'').toUpperCase(),Number(req.query.passengers)))));

export default router;
