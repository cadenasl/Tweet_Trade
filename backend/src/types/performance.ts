import type { Signal } from './signal.js';

export type PerformanceStatus =
  | 'evaluated'
  | 'pending'
  | 'unavailable'
  | 'unknown';

export type ReturnPeriod = 1 | 5 | 10;

export interface SignalPerformance {
  signal: Signal;
  status: PerformanceStatus;
  period: ReturnPeriod;
  entryDate: string | null;
  exitDate: string | null;
  entryPrice: number | null;
  exitPrice: number | null;
  returnPercent: number | null;
  directionalReturn: number | null;
  predictionCorrect: boolean | null;
}

export interface InvestorPerformance {
  investorId: string;
  totalSignals: number;
  evaluatedSignals: number;
  correctPredictions: number;
  incorrectPredictions: number;
  accuracy: number | null;
  averageReturn: number | null;
}