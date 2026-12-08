import { Router } from 'express';
import { listSignals } from '../controllers/signal.controller.js';

const router = Router();

router.get('/', listSignals);

export default router;