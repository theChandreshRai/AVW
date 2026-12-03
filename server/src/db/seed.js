import bcrypt from 'bcryptjs';
import { pool } from './pool.js';

// Recreates demo data. Run only against the hackathon database.
const db=await pool.connect();
try {
  await db.query('BEGIN');
  await db.query('TRUNCATE payments,booking_seats,bookings,flights,routes,airlines,airports,users RESTART IDENTITY CASCADE');
  const airportData=[['DEL','Indira Gandhi International','Delhi'],['BOM','Chhatrapati Shivaji Maharaj International','Mumbai'],
    ['BLR','Kempegowda International','Bengaluru'],['HYD','Rajiv Gandhi International','Hyderabad'],
    ['MAA','Chennai International','Chennai'],['CCU','Netaji Subhas Chandra Bose International','Kolkata']];
  const airports={};
  for(const [code,name,city] of airportData) {
    const {rows:[r]}=await db.query('INSERT INTO airports(code,name,city) VALUES($1,$2,$3) RETURNING id',[code,name,city]);
    airports[code]=r.id;
  }
  const airlineData=[['SKA','SkyAir'],['BLU','BlueJet'],['CLW','CloudWings']];
  const airlines={};
  for(const [code,name] of airlineData) {
    const {rows:[r]}=await db.query('INSERT INTO airlines(code,name) VALUES($1,$2) RETURNING id',[code,name]);
    airlines[code]=r.id;
  }
  const pairs=[['DEL','BLR'],['DEL','BOM'],['BOM','BLR'],['BLR','HYD'],['MAA','CCU'],['DEL','CCU']];
  const routes=[];
  for(const [a,b] of pairs) for(const [from,to] of [[a,b],[b,a]]) {
    const {rows:[r]}=await db.query('INSERT INTO routes(origin_id,destination_id) VALUES($1,$2) RETURNING id',[airports[from],airports[to]]);
    routes.push({id:r.id,from,to});
  }
  const adminHash=await bcrypt.hash('Admin@123',10),demoHash=await bcrypt.hash('Demo@123',10);
  await db.query("INSERT INTO users(name,email,password_hash,role) VALUES('SkyBook Admin','admin@skybook.test',$1,'ADMIN'),('Demo Passenger','demo@skybook.test',$2,'PASSENGER')",[adminHash,demoHash]);
  // Start from tomorrow in IST, with four flights per route for 31 days: 1488 flights.
  const today=new Date();
  const istDay=new Date(today.getTime()+330*60000).toISOString().slice(0,10);
  const start=new Date(`${istDay}T00:00:00+05:30`);
  let count=0;
  for(let day=1;day<=31;day++) for(let ri=0;ri<routes.length;ri++) for(let slot=0;slot<4;slot++) {
    const r=routes[ri], airline=airlineData[(ri+slot)%3][0];
    const hour=[6,10,15,20][slot];
    const departure=new Date(start.getTime()+day*86400000+(hour*60+15)*60000);
    const stops=slot===3?1:0,via=stops?'HYD':null;
    const duration=stops?250:145+(ri%3)*20;
    const arrival=new Date(departure.getTime()+duration*60000);
    const economy=3000+(ri%4)*450+slot*380+(31-day<7?1200:0)+(stops?-500:0);
    const business=Math.round(economy*2.7);
    await db.query(`INSERT INTO flights(route_id,airline_id,flight_no,departure_time,arrival_time,stops,via,economy_fare,business_fare)
      VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)`,[r.id,airlines[airline],`${airline}-${100+ri*4+slot}`,departure,arrival,stops,via,economy,business]);
    count++;
  }
  await db.query('COMMIT');
  console.log(`Seeded 6 airports, 12 routes, 3 airlines, ${count} flights. Demo accounts ready.`);
} catch(e) {await db.query('ROLLBACK');throw e;}
finally {db.release();await pool.end();}
