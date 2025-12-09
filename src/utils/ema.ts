import type { Kline } from '../types';

export interface EMAData {
  time: number;
  value: number;
}

export const calculateEMA = (klines: Kline[], period: number): EMAData[] => {
  if (klines.length < period) {
    return [];
  }

  const emaData: EMAData[] = [];
  const multiplier = 2 / (period + 1);

  // Calculate initial SMA
  let initialSum = 0;
  for (let i = 0; i < period; i++) {
    initialSum += klines[i].close;
  }
  let prevEma = initialSum / period;

  // EMA data starts from the period-th candle (index period-1)
  // For charting consistency, we usually align it with the time of the candle
  
  // Actually, standard practice:
  // First EMA value is the SMA of the first 'period' closing prices.
  // It corresponds to the time of the 'period'-th candle.
  
  emaData.push({
    time: klines[period - 1].time,
    value: prevEma
  });

  for (let i = period; i < klines.length; i++) {
    const close = klines[i].close;
    const currentEma = (close - prevEma) * multiplier + prevEma;
    
    emaData.push({
      time: klines[i].time,
      value: currentEma
    });

    prevEma = currentEma;
  }

  return emaData;
};
