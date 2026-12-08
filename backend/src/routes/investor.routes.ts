import { Router } from 'express';
import { getInvestors } from '../services/tweet.service.js';

const router = Router();

router.get('/', (_req, res) => {
  const investors = getInvestors();

  res.json({
    count: investors.length,
    data: investors,
  });
});

export default router;