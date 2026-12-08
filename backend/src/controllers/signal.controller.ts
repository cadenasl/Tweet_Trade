import type { RequestHandler } from 'express';
import { getTweets } from '../services/tweet.service.js';
import {
  analyzeTweets,
  getUniqueTickers,
} from '../services/analyzer.service.js';

export const listSignals: RequestHandler = (req, res) => {
  const { investorId } = req.query;

  if (investorId !== undefined && typeof investorId !== 'string') {
    res.status(400).json({
      error: 'Invalid investorId',
    });
    return;
  }

  const tweets = getTweets(investorId);
  const signals = analyzeTweets(tweets);
  const tickers = getUniqueTickers(signals);

  res.json({
    tweetsAnalyzed: tweets.length,
    signalCount: signals.length,
    uniqueTickers: tickers,
    data: signals,
  });
};
