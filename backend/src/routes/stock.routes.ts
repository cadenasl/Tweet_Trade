import { Router } from 'express';

import {
  getStockHistory,
  MarketDataError,
} from '../services/alpha-vantage.service.js';

const router = Router();

router.get('/:symbol', async (req, res) => {
  const symbol = req.params.symbol.toUpperCase();

  if (!/^[A-Z]{1,5}$/.test(symbol)) {
    res.status(400).json({
      error: 'Invalid stock symbol',
    });

    return;
  }

  try {
    const history = await getStockHistory(symbol);

    res.json({
      symbol: history.symbol,
      count: history.prices.length,
      fetchedAt: history.fetchedAt,
      data: history.prices,
    });
  } catch (error) {
    if (error instanceof MarketDataError) {
      res.status(error.statusCode).json({
        error: error.message,
      });

      return;
    }

    console.error(`Market data request failed: ${symbol}`);

    res.status(502).json({
      error: 'Unable to retrieve market data',
    });
  }
});

export default router;