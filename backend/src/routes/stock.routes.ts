import { Router } from 'express';
import { getStock } from '../controllers/stock.controller.js';

const router = Router();

router.get('/:symbol', getStock);

export default router;