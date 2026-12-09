import {
  getInvestors,
  getTweets,
} from './tweet.service.js';

import {
  analyzeTweets,
  getUniqueTickers,
} from './analyzer.service.js';

import {
  getStockHistory,
} from './alpha-vantage.service.js';

import {
  evaluateSignal,
  calculateInvestorPerformance,
} from './performance.service.js';

import type { StockHistory } from '../types/stock.js';
import type { ReturnPeriod } from '../types/performance.js';

export async function getAnalysis(
  period: ReturnPeriod = 5,
) {
  const investors = getInvestors();
  const tweets = getTweets();

  const signals = analyzeTweets(tweets);
  const tickers = getUniqueTickers(signals);

  const histories = new Map<string, StockHistory>();
  const unavailableTickers: string[] = [];

  const results = await Promise.all(
    tickers.map(async (ticker) => {
      try {
        return await getStockHistory(ticker);
      } catch {
        console.error(`Market data unavailable for ${ticker}`);
        return undefined;
      }
    }),
  );

  tickers.forEach((ticker, index) => {
    const history = results[index];
    if (history) {
      histories.set(ticker, history);
    } else {
      unavailableTickers.push(ticker);
    }
  });

  const performances = signals.map((signal) =>
    evaluateSignal(
      signal,
      histories.get(signal.ticker),
      period,
    ),
  );

  const investorPerformance = investors.map(
    (investor) => ({
      ...investor,

      performance: calculateInvestorPerformance(
        investor.id,
        performances,
      ),
    }),
  );

  return {
    period,

    summary: {
      investorCount: investors.length,
      tweetCount: tweets.length,
      signalCount: signals.length,
      uniqueTickers: tickers,

      evaluatedSignals: performances.filter(
        (p) => p.status === 'evaluated',
      ).length,

      unavailableTickers,
    },

    investors: investorPerformance,
    tweets,
    performances,
    marketData: Array.from(histories.values()),
    generatedAt: new Date().toISOString(),
  };
}