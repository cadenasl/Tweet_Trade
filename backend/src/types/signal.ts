export type Sentiment = 'bullish' | 'bearish' | 'unknown';

export type TradingIntent = 'buy' | 'sell' | 'hold' | 'unknown';

export interface Signal {
  tweetId: string;
  investorId: string;
  ticker: string;
  sentiment: Sentiment;
  intent: TradingIntent;
  createdAt: string;
}