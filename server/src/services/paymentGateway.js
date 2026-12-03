import { randomUUID,createHmac,timingSafeEqual } from 'node:crypto';
import Razorpay from 'razorpay';
import { ApiError } from '../middleware/errors.js';

const mode=()=>process.env.PAYMENT_MODE || 'fake';
const client=()=>new Razorpay({key_id:process.env.RAZORPAY_KEY_ID,key_secret:process.env.RAZORPAY_KEY_SECRET});

export async function createOrder(amountPaise) {
  if(mode()==='fake') return {orderId:`order_fake_${randomUUID().replaceAll('-','')}`,keyId:'fake',paymentMode:'fake'};
  if(mode()!=='razorpay' || !process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET)
    throw new ApiError(503,'PAYMENT_UNAVAILABLE','Payment gateway is not configured.');
  const order=await client().orders.create({amount:amountPaise,currency:'INR',receipt:`skybook_${randomUUID().slice(0,20)}`});
  return {orderId:order.id,keyId:process.env.RAZORPAY_KEY_ID,paymentMode:'razorpay'};
}

export async function verifyPayment({orderId,paymentId,signature,amountPaise}) {
  if(mode()==='fake') {
    if(paymentId!==`pay_fake_${orderId}` || !orderId.startsWith('order_fake_'))
      throw new ApiError(400,'PAYMENT_VERIFICATION_FAILED','Invalid fake payment.');
    return;
  }
  const expected=createHmac('sha256',process.env.RAZORPAY_KEY_SECRET).update(`${orderId}|${paymentId}`).digest('hex');
  const received=String(signature||'');
  if(received.length!==expected.length || !timingSafeEqual(Buffer.from(received),Buffer.from(expected)))
    throw new ApiError(400,'PAYMENT_VERIFICATION_FAILED','Invalid payment signature.');
  const payment=await client().payments.fetch(paymentId);
  if(payment.order_id!==orderId || payment.status!=='captured' || Number(payment.amount)!==amountPaise)
    throw new ApiError(400,'PAYMENT_VERIFICATION_FAILED','Payment was not captured for this order.');
}
