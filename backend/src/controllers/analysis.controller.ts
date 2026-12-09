import type { RequestHandler } from 'express';
import { z } from 'zod';
import { getAnalysis } from '../services/analysis.service.js';

const periodSchema = z
  .enum(['1', '5', '10'])
  .default('5')
  .transform((value) => Number(value) as 1 | 5 | 10);

export const listAnalysis: RequestHandler = async (req, res) => {
  const period = periodSchema.safeParse(req.query.period);

  if (!period.success) {
    res.status(400).json({
      error: 'Period must be 1, 5 or 10',
    });
    return;
  }

  try {
    const analysis = await getAnalysis(period.data);
    res.json(analysis);
  } catch {
    console.error('Analysis request failed');
    res.status(500).json({
      error: 'Unable to generate analysis',
    });
  }
};