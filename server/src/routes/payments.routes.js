import { Router } from 'express';
import { pool } from '../db/pool.js';
import { auth } from '../middleware/auth.js';
import { ApiError,route } from '../middleware/errors.js';
import { seatCabin } from '../config/aircraft.js';
import { quote } from '../services/pricing.js';
import { bookingById,confirmBooking } from '../services/bookingEngine.js';
import { createOrder,verifyPayment } from '../services/paymentGateway.js';

const router=Router();
router.use(auth);
function validateDraft(body) {
  const {flightId,cabin,contact,passengers}=body || {};
  if(!Number.isSafeInteger(Number(flightId)) || !['ECONOMY','BUSINESS'].includes(cabin) ||
    !Array.isArray(passengers) || passengers.length<1 || passengers.length>9 ||
    !contact || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(contact.email || '') ||
    !/^\d{10}$/.test(contact.phone || ''))
    throw new ApiError(400,'VALIDATION_ERROR','Invalid booking details.');
  const seats=new Set();
  for(const p of passengers) {
    const normalizedSeat=String(p.seatNo || '').toUpperCase();
    if(typeof p.firstName!=='string' || !p.firstName.trim() || typeof p.lastName!=='string' || !p.lastName.trim() ||
      !Number.isInteger(p.age) || p.age<0 || p.age>120 || !['M','F','OTHER'].includes(p.gender) ||
      seatCabin(normalizedSeat)!==cabin || seats.has(normalizedSeat))
      throw new ApiError(400,'VALIDATION_ERROR','Invalid passenger or seat.');
    p.seatNo=normalizedSeat;
    seats.add(normalizedSeat);
  }
  return {flightId:Number(flightId),cabin,contact,passengers};
}
router.post('/order',route(async(req,res)=>{
  const draft=validateDraft(req.body);
  const {rows:[flight]}=await pool.query('SELECT * FROM flights WHERE id=$1',[draft.flightId]);
  if(!flight) throw new ApiError(404,'NOT_FOUND','Flight not found.');
  if(flight.status!=='ACTIVE') throw new ApiError(409,'FLIGHT_CANCELLED','Flight is cancelled.');
  const totals=quote(flight,draft.cabin,draft.passengers.length);
  const gateway=await createOrder(totals.total*100);
  await pool.query('INSERT INTO payments(user_id,order_id,draft,amount_paise) VALUES($1,$2,$3,$4)',
    [req.user.id,gateway.orderId,{...draft,totals},totals.total*100]);
  res.json({razorpayOrderId:gateway.orderId,keyId:gateway.keyId,amountPaise:totals.total*100,
    currency:'INR',totals:{baseFare:totals.baseFare,taxes:totals.taxes,total:totals.total},paymentMode:gateway.paymentMode});
}));
router.post('/verify',route(async(req,res)=>{
  const {razorpayOrderId:orderId,razorpayPaymentId:paymentId,razorpaySignature:signature}=req.body || {};
  if(typeof orderId!=='string' || typeof paymentId!=='string')
    throw new ApiError(400,'VALIDATION_ERROR','Payment IDs are required.');
  const {rows:[payment]}=await pool.query('SELECT * FROM payments WHERE order_id=$1',[orderId]);
  if(!payment) throw new ApiError(404,'NOT_FOUND','Order not found.');
  if(Number(payment.user_id)!==req.user.id) throw new ApiError(403,'FORBIDDEN','Order belongs to another user.');
  if(payment.booking_id) {
    if(payment.payment_id!==paymentId) throw new ApiError(400,'PAYMENT_VERIFICATION_FAILED','Payment ID differs from confirmed order.');
    return res.json({booking:await bookingById(payment.booking_id)});
  }
  await verifyPayment({orderId,paymentId,signature,amountPaise:payment.amount_paise});
  try {
    const booking=await confirmBooking({userId:req.user.id,paymentRowId:payment.id,paymentId,draft:payment.draft});
    res.json({booking});
  } catch(e) {
    if(['SEAT_TAKEN','FLIGHT_CANCELLED'].includes(e.code)) await pool.query("UPDATE payments SET status='REFUND_PENDING',refund_status='PENDING' WHERE id=$1 AND booking_id IS NULL",[payment.id]);
    throw e;
  }
}));
export default router;
