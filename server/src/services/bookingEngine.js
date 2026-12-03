
import { randomInt } from 'node:crypto';
import { pool } from '../db/pool.js';
import { ApiError } from '../middleware/errors.js';

const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newPnr=()=>Array.from({length:6},()=>alphabet[randomInt(alphabet.length)]).join('');

export async function bookingById(id,db=pool) {
  const {rows:[b]}=await db.query(`SELECT b.*,f.flight_no,f.departure_time,f.arrival_time,f.status AS flight_status,
    a.code AS airline_code,a.name AS airline_name,o.code AS origin_code,o.city AS origin_city,
    d.code AS destination_code,d.city AS destination_city
    FROM bookings b JOIN flights f ON f.id=b.flight_id JOIN airlines a ON a.id=f.airline_id
    JOIN routes r ON r.id=f.route_id JOIN airports o ON o.id=r.origin_id JOIN airports d ON d.id=r.destination_id
    WHERE b.id=$1`,[id]);
  if (!b) throw new ApiError(404,'NOT_FOUND','Booking not found.');
  const {rows:seats}=await db.query('SELECT first_name,last_name,age,gender,seat_no FROM booking_seats WHERE booking_id=$1 ORDER BY id',[id]);
  return {pnr:b.pnr.trim(),status:b.status,refundStatus:b.refund_status,bookedAt:b.booked_at,
    cabin:b.cabin,baseFare:b.base_fare,taxes:b.taxes,total:b.total,
    flight:{id:Number(b.flight_id),flightNo:b.flight_no,airline:{code:b.airline_code.trim(),name:b.airline_name},
      origin:{code:b.origin_code.trim(),city:b.origin_city},destination:{code:b.destination_code.trim(),city:b.destination_city},
      departureTime:b.departure_time,arrivalTime:b.arrival_time,status:b.flight_status},
    passengers:seats.map(s=>({firstName:s.first_name,lastName:s.last_name,age:s.age,gender:s.gender,seatNo:s.seat_no}))};
}

export async function confirmBooking({userId,paymentRowId,paymentId,draft}) {
  const db=await pool.connect();
  try {
    await db.query('BEGIN');
    const {rows:[f]}=await db.query('SELECT id,status FROM flights WHERE id=$1 FOR UPDATE',[draft.flightId]);
    if (!f || f.status!=='ACTIVE') throw new ApiError(409,'FLIGHT_CANCELLED','Flight is cancelled.');
    const {rows:[pay]}=await db.query('SELECT * FROM payments WHERE id=$1 FOR UPDATE',[paymentRowId]);
    if (!pay || Number(pay.user_id)!==Number(userId)) throw new ApiError(403,'FORBIDDEN','Payment belongs to another user.');
    if (pay.booking_id) {
      if (pay.payment_id!==paymentId) throw new ApiError(400,'PAYMENT_VERIFICATION_FAILED','Payment ID differs from confirmed order.');
      const existing=await bookingById(pay.booking_id,db);
      await db.query('COMMIT'); return existing;
    }
    const selected=draft.passengers.map(p=>p.seatNo);
    const {rows:taken}=await db.query("SELECT seat_no FROM booking_seats WHERE flight_id=$1 AND status='CONFIRMED' AND seat_no=ANY($2::text[])",[draft.flightId,selected]);
    if (taken.length) throw new ApiError(409,'SEAT_TAKEN','Selected seats are no longer available.',{takenSeats:taken.map(s=>s.seat_no)});
    let booking;
    for(let i=0;i<5 && !booking;i++) {
      const {rows:[created]}=await db.query(`INSERT INTO bookings(pnr,user_id,flight_id,cabin,base_fare,taxes,total,contact)
        VALUES($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT (pnr) DO NOTHING RETURNING id`,
        [newPnr(),userId,draft.flightId,draft.cabin,draft.totals.baseFare,draft.totals.taxes,draft.totals.total,draft.contact]);
      booking=created;
    }
    if (!booking) throw new Error('Could not allocate a PNR');
    for(const p of draft.passengers) await db.query(`INSERT INTO booking_seats
      (booking_id,flight_id,seat_no,first_name,last_name,age,gender) VALUES($1,$2,$3,$4,$5,$6,$7)`,
      [booking.id,draft.flightId,p.seatNo,p.firstName,p.lastName,p.age,p.gender]);
    await db.query("UPDATE payments SET booking_id=$1,payment_id=$2,status='VERIFIED' WHERE id=$3",[booking.id,paymentId,paymentRowId]);
    const result=await bookingById(booking.id,db);
    await db.query('COMMIT'); return result;
  } catch(e) {
    await db.query('ROLLBACK');
    if(e.code==='23505' && e.constraint==='uniq_confirmed_seat') throw new ApiError(409,'SEAT_TAKEN','Selected seats are no longer available.',
      {takenSeats:draft.passengers.map(p=>p.seatNo)});
    throw e;
  } finally {db.release();}
}

export async function cancelBooking({userId,pnr}) {
  const db=await pool.connect();
  try {
    await db.query('BEGIN');
    const {rows:[lookup]}=await db.query('SELECT id,flight_id,user_id FROM bookings WHERE pnr=$1',[pnr.toUpperCase()]);
    if(!lookup) throw new ApiError(404,'NOT_FOUND','Booking not found.');
    if(Number(lookup.user_id)!==Number(userId)) throw new ApiError(403,'FORBIDDEN','Booking belongs to another user.');
    await db.query('SELECT id FROM flights WHERE id=$1 FOR UPDATE',[lookup.flight_id]);
    const {rows:[b]}=await db.query('SELECT id,status FROM bookings WHERE id=$1 FOR UPDATE',[lookup.id]);
    if(b.status!=='CONFIRMED') throw new ApiError(409,'ALREADY_CANCELLED','Booking already cancelled.');
    await db.query("UPDATE bookings SET status='CANCELLED_BY_PASSENGER',refund_status='PENDING' WHERE id=$1",[b.id]);
    await db.query("UPDATE booking_seats SET status='CANCELLED' WHERE booking_id=$1",[b.id]);
    const result=await bookingById(b.id,db);
    await db.query('COMMIT'); return result;
  } catch(e) {await db.query('ROLLBACK');throw e;} finally {db.release();}
}

export async function cancelFlight({flightId}) {
  const db=await pool.connect();
  try {
    await db.query('BEGIN');
    const {rows:[f]}=await db.query('SELECT * FROM flights WHERE id=$1 FOR UPDATE',[flightId]);
    if(!f) throw new ApiError(404,'NOT_FOUND','Flight not found.');
    if(f.status==='CANCELLED') throw new ApiError(409,'FLIGHT_CANCELLED','Flight already cancelled.');
    await db.query("UPDATE flights SET status='CANCELLED' WHERE id=$1",[flightId]);
    const {rowCount}=await db.query("UPDATE bookings SET status='CANCELLED_BY_AIRLINE',refund_status='PENDING' WHERE flight_id=$1 AND status='CONFIRMED'",[flightId]);
    await db.query("UPDATE booking_seats SET status='CANCELLED' WHERE flight_id=$1 AND status='CONFIRMED'",[flightId]);
    await db.query('COMMIT');
    return {flight:{id:Number(f.id),flightNo:f.flight_no,status:'CANCELLED'},bookingsCancelled:rowCount};
  } catch(e) {await db.query('ROLLBACK');throw e;} finally {db.release();}
}