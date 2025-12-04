import type { Kline, SARParams } from '../types';

export interface SARResult {
  time: number;
  value: number;
  isLong: boolean;
}

export const calculateSAR = (klines: Kline[], params: SARParams): SARResult[] => {
  if (klines.length < 2) return [];

  const { afStart, afMax, afIncrement } = params;
  const results: SARResult[] = [];

  // Initial trend determination
  // Simple heuristic: if close > open, assume long, else short
  // Or better: compare first two candles
  let isLong = klines[0].close > klines[0].open;
  let af = afStart;
  let ep = isLong ? klines[0].high : klines[0].low;
  let sar = isLong ? klines[0].low : klines[0].high;

  // Push first point
  results.push({ time: klines[0].time, value: sar, isLong });

  for (let i = 1; i < klines.length; i++) {
    const prev = klines[i - 1];
    const curr = klines[i];

    // Calculate tentative SAR
    let nextSar = sar + af * (ep - sar);

    // Rule: SAR cannot be within the range of the current or previous bar
    if (isLong) {
      if (i >= 1) nextSar = Math.min(nextSar, prev.low);
      if (i >= 2) nextSar = Math.min(nextSar, klines[i - 2].low);
      // Actually standard rule is: SAR(n+1) never above Low(n) or Low(n-1)
      // So we cap it
      nextSar = Math.min(nextSar, prev.low);
      // Also check current low? No, current low is not known at start of period usually, 
      // but for visualization we have completed candles. 
      // Standard SAR calculation usually uses previous two candles' lows to cap the NEW SAR.
      // Let's stick to standard: min(nextSar, prev.low, prevPrev.low)
      if (i >= 2) nextSar = Math.min(nextSar, klines[i - 2].low);
    } else {
      if (i >= 1) nextSar = Math.max(nextSar, prev.high);
      if (i >= 2) nextSar = Math.max(nextSar, klines[i - 2].high);
    }

    // Check for reversal
    let trendChanged = false;
    if (isLong) {
      if (curr.low < nextSar) {
        // Switch to Short
        isLong = false;
        sar = ep; // New SAR is old EP
        ep = curr.low; // New EP is current low
        af = afStart;
        trendChanged = true;
      }
    } else {
      if (curr.high > nextSar) {
        // Switch to Long
        isLong = true;
        sar = ep; // New SAR is old EP
        ep = curr.high; // New EP is current high
        af = afStart;
        trendChanged = true;
      }
    }

    if (!trendChanged) {
      sar = nextSar;
      // Update EP and AF
      if (isLong) {
        if (curr.high > ep) {
          ep = curr.high;
          af = Math.min(af + afIncrement, afMax);
        }
      } else {
        if (curr.low < ep) {
          ep = curr.low;
          af = Math.min(af + afIncrement, afMax);
        }
      }
    }

    results.push({ time: curr.time, value: sar, isLong });
  }

  return results;
};
