import { z } from 'zod';

import { env } from '../config/env.js';

import type {
  StockHistory,
  StockPrice,
} from '../types/stock.js';

export class MarketDataError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number = 502,
  ) {
    super(message);
    this.name = 'MarketDataError';
  }
}
const BASE_URL = 'https://www.alphavantage.co/query';

const dailyPriceSchema = z.object({
  '1. open': z.coerce.number().positive(),
  '2. high': z.coerce.number().positive(),
  '3. low': z.coerce.number().positive(),
  '4. close': z.coerce.number().positive(),
  '5. volume': z.coerce.number().nonnegative(),
});

const responseSchema = z.object({
  'Time Series (Daily)': z.record(
    z.string(),
    dailyPriceSchema,
  ),
});

export async function fetchStockHistory(
  symbol: string,
): Promise<StockHistory> {
  const ticker = symbol.trim().toUpperCase();

  const params = new URLSearchParams({
    function: 'TIME_SERIES_DAILY',
    symbol: ticker,
    outputsize: 'compact',
    apikey: env.ALPHA_VANTAGE_API_KEY,
  });

  const response = await fetch(
    `${BASE_URL}?${params.toString()}`,
    {
      signal: AbortSignal.timeout(10000),
    },
  );

  if (!response.ok) {
    throw new Error(
      `Alpha Vantage returned HTTP ${response.status}`,
    );
  }

  const raw = await response.json();
  console.log(raw)
  const errorSchema = z.object({
  'Error Message': z.string().optional(),
  Note: z.string().optional(),
  Information: z.string().optional(),
});

const providerError = errorSchema.safeParse(raw);

if (providerError.success) {
  const {
    'Error Message': errorMessage,
    Note,
    Information,
  } = providerError.data;

  if (errorMessage) {
    throw new MarketDataError(
      `Market data unavailable for ${ticker}`,
    );
  }

  if (Note || Information) {
    const message = Note ?? Information ?? '';

    const rateLimited =
      /rate limit|call frequency|requests per day/i.test(
        message,
      );

    throw new MarketDataError(
      rateLimited
        ? 'Alpha Vantage API rate limit reached'
        : 'Alpha Vantage data access unavailable',
      rateLimited ? 429 : 502,
    );
  }
}
  const result = responseSchema.safeParse(raw);
  console.log(result)
 

  if (!result.success) {
    throw new Error(
      `Invalid or unavailable market data for ${ticker}`,
    );
  }

  const prices: StockPrice[] = Object.entries(
    result.data['Time Series (Daily)'],
  ).map(([date, price]) => ({
    date,
    open: price['1. open'],
    high: price['2. high'],
    low: price['3. low'],
    close: price['4. close'],
    volume: price['5. volume'],
  }));

  if (prices.length === 0) {
    throw new Error(`No market data found for ${ticker}`);
  }

  prices.sort((a, b) => a.date.localeCompare(b.date));

  return {
    symbol: ticker,
    prices,
    fetchedAt: new Date().toISOString(),
  };
}

const CACHE_TTL_MS = 24 * 60 * 60 * 1000;

interface CacheEntry {
  data: StockHistory;
  expiresAt: number;
}

const cache = new Map<string, CacheEntry>();

const pendingRequests = new Map<
  string,
  Promise<StockHistory>
>();

export async function getStockHistory(
  symbol: string,
): Promise<StockHistory> {
  const ticker = symbol.trim().toUpperCase();

  const cached = cache.get(ticker);

  if (cached && cached.expiresAt > Date.now()) {
    console.log(`[CACHE HIT] ${ticker}`);
    return cached.data;
  }

  const pending = pendingRequests.get(ticker);

  if (pending) {
    return pending;
  }

  console.log(`[CACHE MISS] ${ticker}`);

  const request = fetchStockHistory(ticker)
    .then((data) => {
      cache.set(ticker, {
        data,
        expiresAt: Date.now() + CACHE_TTL_MS,
      });

      return data;
    })
    .finally(() => {
      pendingRequests.delete(ticker);
    });

  pendingRequests.set(ticker, request);

  return request;
}