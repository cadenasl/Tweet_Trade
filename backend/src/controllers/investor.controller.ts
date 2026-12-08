import type { RequestHandler } from 'express';
import { getInvestors } from '../services/tweet.service.js';

export const listInvestors: RequestHandler = (_req, res) => {
  const investors = getInvestors();

  res.json({
    count: investors.length,
    data: investors,
  });
};