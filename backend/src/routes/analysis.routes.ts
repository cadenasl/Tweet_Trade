import { Router } from 'express';
import { listAnalysis } from '../controllers/analysis.controller.js';

const router = Router();

router.get('/', listAnalysis);

export default router;