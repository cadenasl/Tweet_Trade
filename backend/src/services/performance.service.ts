import type { Signal } from '../types/signal.js';
import type { StockHistory } from '../types/stock.js';

import type {
  SignalPerformance,
  InvestorPerformance,
  ReturnPeriod,
} from '../types/performance.js';

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

function getMarketDate(timestamp: string): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date(timestamp));

  const get = (type: string) =>
    parts.find((part) => part.type === type)?.value;

  return `${get('year')}-${get('month')}-${get('day')}`;
}

export function evaluateSignal(
  signal: Signal,
  history: StockHistory | undefined,
  period: ReturnPeriod = 5,
): SignalPerformance {
  const result: SignalPerformance = {
    signal,
    period,
    status: 'unavailable',
    entryDate: null,
    exitDate: null,
    entryPrice: null,
    exitPrice: null,
    returnPercent: null,
    directionalReturn: null,
    predictionCorrect: null,
  };

  if (signal.sentiment === 'unknown') {
    return { ...result, status: 'unknown' };
  }

  if (
    !history ||
    history.symbol !== signal.ticker ||
    history.prices.length === 0
  ) {
    return result;
  }

  const tweetDate = getMarketDate(signal.createdAt);

  const prices = [...history.prices].sort(
    (a, b) => a.date.localeCompare(b.date),
  );

  if (tweetDate < prices[0].date) {
    return result;
  }

  const entryIndex = prices.findIndex(
    (price) => price.date > tweetDate,
  );

  if (entryIndex === -1) {
    return { ...result, status: 'pending' };
  }

  const entry = prices[entryIndex];

  const exit = prices[entryIndex + period - 1];

  if (!exit) {
    return {
      ...result,
      status: 'pending',
      entryDate: entry.date,
      entryPrice: entry.open,
    };
  }

  const stockReturn =
    ((exit.close - entry.open) / entry.open) * 100;

  const directionalReturn =
    signal.sentiment === 'bullish'
      ? stockReturn
      : -stockReturn;

  return {
    ...result,
    status: 'evaluated',
    entryDate: entry.date,
    exitDate: exit.date,
    entryPrice: entry.open,
    exitPrice: exit.close,
    returnPercent: round(stockReturn),
    directionalReturn: round(directionalReturn),
    predictionCorrect: directionalReturn > 0,
  };
}

export function calculateInvestorPerformance(
  investorId: string,
  performances: SignalPerformance[],
): InvestorPerformance {
  const signals = performances.filter(
    (performance) =>
      performance.signal.investorId === investorId,
  );

  const evaluated = signals.filter(
    (performance) =>
      performance.status === 'evaluated',
  );

  const correct = evaluated.filter(
    (performance) =>
      performance.predictionCorrect === true,
  ).length;

  const incorrect = evaluated.length - correct;

  const totalReturn = evaluated.reduce(
    (sum, performance) =>
      sum + (performance.directionalReturn ?? 0),
    0,
  );

  return {
    investorId,
    totalSignals: signals.length,
    evaluatedSignals: evaluated.length,
    correctPredictions: correct,
    incorrectPredictions: incorrect,

    accuracy:
      evaluated.length > 0
        ? round((correct / evaluated.length) * 100)
        : null,

    averageReturn:
      evaluated.length > 0
        ? round(totalReturn / evaluated.length)
        : null,
  };
}