import type { Tweet } from '../types/tweet.js';

import type {
  Signal,
  Sentiment,
  TradingIntent,
} from '../types/signal.js';

export function extractTickers(text: string): string[] {
  const matches = text.matchAll(/\$([A-Z]{1,5})\b/g);

  return [...new Set(
    Array.from(matches, (match) => match[1])
  )];
}
export function detectSentiment(text: string): Sentiment {
  const normalized = text.toLowerCase();

  const ambiguous = /\b(not|never|might|maybe|wouldn't)\b/;

  if (ambiguous.test(normalized)) {
    return 'unknown';
  }

  const bullish = /\b(bullish|buy|bought|buying)\b/;
  const bearish = /\b(bearish|sell|sold|selling)\b/;

  const isBullish = bullish.test(normalized);
  const isBearish = bearish.test(normalized);

  if (isBullish === isBearish) {
    return 'unknown';
  }

  return isBullish ? 'bullish' : 'bearish';
}

export function detectIntent(text: string): TradingIntent {
  const normalized = text.toLowerCase();

  if (/\b(not|never|might|maybe|wouldn't)\b/.test(normalized)) {
    return 'unknown';
  }

  const matches: TradingIntent[] = [];

  if (/\b(buy|bought|buying)\b/.test(normalized)) {
    matches.push('buy');
  }

  if (/\b(sell|sold|selling)\b/.test(normalized)) {
    matches.push('sell');
  }

  if (/\b(hold|holding)\b/.test(normalized)) {
    matches.push('hold');
  }

  return matches.length === 1 ? matches[0] : 'unknown';
}

export function analyzeTweet(tweet: Tweet): Signal[] {
  const clauses = tweet.text.split(
    /[.!?;]+|\bbut\b|\band\b/i
  );

  const signals: Signal[] = [];

  for (const clause of clauses) {
    const tickers = extractTickers(clause);

    for (const ticker of tickers) {
      signals.push({
        tweetId: tweet.id,
        investorId: tweet.investorId,
        ticker,
        sentiment: detectSentiment(clause),
        intent: detectIntent(clause),
        createdAt: tweet.createdAt,
      });
    }
  }

  return signals;
}

export function analyzeTweets(tweets: Tweet[]): Signal[] {
  return tweets.flatMap(analyzeTweet);
}

export function getUniqueTickers(signals: Signal[]): string[] {
  return [...new Set(
    signals.map((signal) => signal.ticker)
  )];
}