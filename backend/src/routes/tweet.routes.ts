import { Router } from 'express';
import { getTweets } from '../services/tweet.service.js';

const router = Router();

router.get('/', (req, res) => {
  const { investorId } = req.query;

  if (
    investorId !== undefined &&
    typeof investorId !== 'string'
  ) {
    res.status(400).json({
      error: 'Invalid investorId',
    });
    return;
  }

  const tweets = getTweets(investorId);

  res.json({
    count: tweets.length,
    data: tweets,
  });
});

export default router;