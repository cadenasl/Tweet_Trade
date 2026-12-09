import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import tweetRoutes from './routes/tweet.routes.js';
import investorRoutes from './routes/investor.routes.js';
import signalRoutes from './routes/signal.routes.js';
import stockRoutes from './routes/stock.routes.js';
import analysisRoutes from './routes/analysis.routes.js';

const app = express();

app.use(
  cors({
    origin: env.FRONTEND_URL,
  }),
);

app.use(express.json());
app.use('/api/tweets', tweetRoutes);
app.use('/api/investors', investorRoutes);
app.use('/api/signals', signalRoutes);
app.use('/api/stocks', stockRoutes);
app.use('/api/analysis', analysisRoutes);
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'tweet-trade-api',
    timestamp: new Date().toISOString(),
  });
});

export default app;