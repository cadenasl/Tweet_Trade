import { describe, it, expect } from 'vitest';

import {
  extractTickers,
  detectSentiment,
  detectIntent,
  analyzeTweet,
} from '../src/services/analyzer.service.js';

describe('Tweet Analyzer', () => {
  it('extracts stock tickers', () => {
    expect(
      extractTickers('Bullish on $NVDA and $AAPL')
    ).toEqual(['NVDA', 'AAPL']);
  });

  it('removes duplicate tickers', () => {
    expect(
      extractTickers('$NVDA $AAPL $NVDA')
    ).toEqual(['NVDA', 'AAPL']);
  });

  it('returns no tickers for general commentary', () => {
    expect(
      extractTickers('The market looks interesting')
    ).toEqual([]);
  });

  it('detects bullish sentiment', () => {
    expect(
      detectSentiment('Bullish on $NVDA')
    ).toBe('bullish');
  });

  it('detects bearish sentiment', () => {
    expect(
      detectSentiment('Bearish on $TSLA')
    ).toBe('bearish');
  });

  it('detects buying intent', () => {
    expect(
      detectIntent('Buying more $MSFT')
    ).toBe('buy');
  });

  it('handles negation conservatively', () => {
    expect(
      detectIntent('Not buying $NVDA')
    ).toBe('unknown');
  });

  it('handles mixed sentiment across tickers', () => {
    const signals = analyzeTweet({
      id: 'test-001',
      investorId: 'investor-001',
      text: 'Bullish on $AAPL but bearish on $TSLA.',
      createdAt: '2026-11-11T16:00:00Z',
    });

    expect(signals).toHaveLength(2);

    expect(signals[0]).toMatchObject({
      ticker: 'AAPL',
      sentiment: 'bullish',
    });

    expect(signals[1]).toMatchObject({
      ticker: 'TSLA',
      sentiment: 'bearish',
    });
  });
});