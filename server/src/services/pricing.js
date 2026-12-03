
import { ApiError } from '../middleware/errors.js';

export function quote(flight,cabin,passengers) {
  if (!['ECONOMY','BUSINESS'].includes(cabin) || !Number.isInteger(passengers) || passengers<1 || passengers>9)
    throw new ApiError(400,'VALIDATION_ERROR','Invalid cabin or passenger count.');
  const fare=cabin==='BUSINESS' ? flight.business_fare : flight.economy_fare;
  const baseFare=fare*passengers,taxes=Math.round(baseFare*0.12);
  return {flightId:Number(flight.id),cabin,passengers,baseFare,taxes,total:baseFare+taxes,currency:'INR'};
}