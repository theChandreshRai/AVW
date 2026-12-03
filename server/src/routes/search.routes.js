import { Router } from 'express';
import { pool } from '../db/pool.js';
import { ApiError, route } from '../middleware/errors.js';

const router = Router();
const csv = v => String(v || '').split(',').map(x => x.trim().toUpperCase()).filter(Boolean);
const slotHours = { MORNING: [5,12], AFTERNOON: [12,17], EVENING: [17,21], NIGHT: [21,5] };
const sortSql = { cheapest: 'fare ASC, departure_time ASC', fastest: 'duration_minutes ASC, fare ASC', earliest: 'departure_time ASC' };

router.get('/search', route(async (req, res) => {
  const { from, to, date } = req.query;
  const passengers = Number(req.query.passengers ?? 1);
  const cabin = String(req.query.class || 'ECONOMY').toUpperCase();
  const sort = String(req.query.sort || 'cheapest');
  const airlines = csv(req.query.airline), stops = csv(req.query.stops).map(Number), slots = csv(req.query.timeSlot);
  const min = req.query.minPrice === undefined ? 0 : Number(req.query.minPrice);
  const max = req.query.maxPrice === undefined ? 1000000 : Number(req.query.maxPrice);
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(date || '') &&
    !Number.isNaN(Date.parse(`${date}T00:00:00Z`)) &&
    new Date(`${date}T00:00:00Z`).toISOString().slice(0,10)===date;
  if (!/^[A-Z]{3}$/.test(from || '') || !/^[A-Z]{3}$/.test(to || '') || from === to ||
    !validDate || !Number.isInteger(passengers) || passengers < 1 || passengers > 9 ||
    !['ECONOMY','BUSINESS'].includes(cabin) || !sortSql[sort] ||
    stops.some(x => ![0,1].includes(x)) || slots.some(x => !slotHours[x]) ||
    !Number.isFinite(min) || !Number.isFinite(max) || min < 0 || max < min)
    throw new ApiError(400, 'VALIDATION_ERROR', 'Invalid flight search.');
  const hours = slots.flatMap(s => { const [a,b] = slotHours[s];
    return a < b ? Array.from({length:b-a},(_,i)=>a+i) : [...Array.from({length:24-a},(_,i)=>a+i),...Array.from({length:b},(_,i)=>i)]; });
  const fareCol = cabin === 'BUSINESS' ? 'business_fare' : 'economy_fare';
  const capacity = cabin === 'BUSINESS' ? 12 : 102;
  const regex = cabin === 'BUSINESS' ? '^[1-3][A-D]$' : '^([4-9]|1[0-9]|20)[A-F]$';
  const { rows } = await pool.query(`WITH candidates AS (
    SELECT f.id,f.route_id,f.flight_no,f.departure_time,f.arrival_time,f.stops,f.via,f.status,
      a.code AS airline_code,a.name AS airline_name,o.code AS origin_code,o.city AS origin_city,
      d.code AS destination_code,d.city AS destination_city,
      EXTRACT(EPOCH FROM (f.arrival_time-f.departure_time))/60 AS duration_minutes,
      f.${fareCol} AS fare,
      (SELECT count(*) FROM booking_seats bs WHERE bs.flight_id=f.id AND bs.status='CONFIRMED' AND bs.seat_no ~ $1) AS occupied
    FROM flights f JOIN routes r ON r.id=f.route_id
    JOIN airports o ON o.id=r.origin_id JOIN airports d ON d.id=r.destination_id
    JOIN airlines a ON a.id=f.airline_id
    WHERE o.code=$2 AND d.code=$3 AND (f.departure_time AT TIME ZONE 'Asia/Kolkata')::date=$4::date
      AND f.status='ACTIVE' AND (cardinality($5::text[])=0 OR a.code=ANY($5::text[]))
      AND (cardinality($6::int[])=0 OR f.stops=ANY($6::int[]))
      AND (cardinality($7::int[])=0 OR EXTRACT(HOUR FROM f.departure_time AT TIME ZONE 'Asia/Kolkata')=ANY($7::int[]))
  ) SELECT c.*,(SELECT avg(f2.${fareCol}) FROM flights f2 WHERE f2.route_id=c.route_id) AS avg_fare
    FROM candidates c WHERE fare BETWEEN $8 AND $9 AND ($10::int-occupied)>=$11
    ORDER BY ${sortSql[sort]}`,
    [regex,from,to,date,airlines,stops,hours,min,max,capacity,passengers]);
  const flights = rows.map(r => ({ id:Number(r.id),flightNo:r.flight_no,
    airline:{code:r.airline_code.trim(),name:r.airline_name},
    origin:{code:r.origin_code.trim(),city:r.origin_city},
    destination:{code:r.destination_code.trim(),city:r.destination_city},
    departureTime:r.departure_time,arrivalTime:r.arrival_time,durationMinutes:Number(r.duration_minutes),
    stops:r.stops,via:r.via?.trim() || null,fare:r.fare,
    priceTag:r.fare < Number(r.avg_fare)*0.9 ? 'GOOD_DEAL' : r.fare > Number(r.avg_fare)*1.1 ? 'PRICEY' : 'TYPICAL',
    cabin,seatsAvailable:capacity-Number(r.occupied),status:r.status }));
  res.json({ count:flights.length, flights });
}));
export default router;
