import { Router } from 'express';
import { listTweets } from '../controllers/tweet.controller.js';

const router = Router();

router.get('/', listTweets);

export default router;