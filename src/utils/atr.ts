import type { Kline, ATRData } from '../types';

function calculateTrueRange(current: Kline, previous: Kline): number {
  const range1 = current.high - current.low;
  const range2 = Math.abs(current.high - previous.close);
  const range3 = Math.abs(current.low - previous.close);
  return Math.max(range1, range2, range3);
}

export function calculateATR(klines: Kline[], period = 14): ATRData[] {
  if (klines.length < period + 1) {
    return [];
  }

  const trueRanges: number[] = [];
  for (let i = 1; i < klines.length; i++) {
    trueRanges.push(calculateTrueRange(klines[i], klines[i - 1]));
  }

  // Wilder's smoothing
  const atrValues: number[] = new Array(trueRanges.length).fill(0);
  let firstSum = 0;
  for (let i = 0; i < period; i++) {
    firstSum += trueRanges[i];
  }
  atrValues[period - 1] = firstSum / period;

  for (let i = period; i < trueRanges.length; i++) {
    atrValues[i] = (atrValues[i - 1] * (period - 1) + trueRanges[i]) / period;
  }

  const result: ATRData[] = [];
  for (let i = period - 1; i < trueRanges.length; i++) {
    // trueRanges index i corresponds to klines index i+1
    result.push({
      time: klines[i + 1].time,
      atr: atrValues[i],
    });
  }

  return result;
}
