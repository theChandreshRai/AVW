
import { Router } from 'express';
import { auth,admin } from '../middleware/auth.js';
import { route } from '../middleware/errors.js';
import { cancelFlight } from '../services/bookingEngine.js';

const router=Router();

router.use(auth,admin);

router.post('/flights/:id/cancel',route(async(req,res)=>
  res.json(await cancelFlight({flightId:req.params.id}))
));

export default router;