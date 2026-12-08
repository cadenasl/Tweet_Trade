import { tweets } from '../data/tweets.js';
import { investors } from '../data/investors.js';
import type { Tweet } from '../types/tweet.js';
import type { Investor } from '../types/investor.js';

export function getInvestors(): Investor[] {
  return investors;
}

export function getTweets(investorId?: string): Tweet[] {
  if (!investorId) {
    return tweets;
  }

  return tweets.filter(
    (tweet) => tweet.investorId === investorId,
  );
}