import type { Kline, ADXData } from '../types';

function calculateTR(high: number, low: number, prevClose: number): number {
  const h_minus_l = high - low;
  const h_minus_pc = Math.abs(high - prevClose);
  const l_minus_pc = Math.abs(low - prevClose);
  return Math.max(h_minus_l, h_minus_pc, l_minus_pc);
}

function calculateDirectionalMovement(
  current: Kline,
  previous: Kline
): { plusDM: number; minusDM: number } {
  const upMove = current.high - previous.high;
  const downMove = previous.low - current.low;

  const plusDM = upMove > downMove && upMove > 0 ? upMove : 0;
  const minusDM = downMove > upMove && downMove > 0 ? downMove : 0;

  return { plusDM, minusDM };
}

function wildersSmoothing(data: number[], period: number): number[] {
  const smoothed = new Array(data.length).fill(0);
  if (data.length < period) {
    return smoothed;
  }

  let sum = 0;
  for (let i = 0; i < period; i++) {
    sum += data[i];
  }
  smoothed[period - 1] = sum;

  for (let i = period; i < data.length; i++) {
    smoothed[i] = smoothed[i - 1] - smoothed[i - 1] / period + data[i];
  }
  return smoothed;
}

export function calculateADX(klines: Kline[], period = 14): ADXData[] {
  if (klines.length < period * 2) {
    return [];
  }

  const trValues: number[] = [0];
  const plusDMValues: number[] = [0];
  const minusDMValues: number[] = [0];

  for (let i = 1; i < klines.length; i++) {
    trValues.push(
      calculateTR(klines[i].high, klines[i].low, klines[i - 1].close)
    );
    const { plusDM, minusDM } = calculateDirectionalMovement(
      klines[i],
      klines[i - 1]
    );
    plusDMValues.push(plusDM);
    minusDMValues.push(minusDM);
  }

  const smoothedTR = wildersSmoothing(trValues, period);
  const smoothedPlusDM = wildersSmoothing(plusDMValues, period);
  const smoothedMinusDM = wildersSmoothing(minusDMValues, period);

  const plusDI: number[] = [];
  const minusDI: number[] = [];

  for (let i = 0; i < klines.length; i++) {
    const tr = smoothedTR[i];
    const plusDM = smoothedPlusDM[i];
    const minusDM = smoothedMinusDM[i];
    plusDI.push(tr > 0 ? (plusDM / tr) * 100 : 0);
    minusDI.push(tr > 0 ? (minusDM / tr) * 100 : 0);
  }

  const dxValues: number[] = [];
  for (let i = 0; i < klines.length; i++) {
    const sum = plusDI[i] + minusDI[i];
    const diff = Math.abs(plusDI[i] - minusDI[i]);
    dxValues.push(sum > 0 ? (diff / sum) * 100 : 0);
  }

  const adxValues = wildersSmoothing(dxValues, period);

  const result: ADXData[] = [];
  for (let i = period * 2 - 1; i < klines.length; i++) {
    result.push({
      time: klines[i].time,
      adx: adxValues[i-period] / period,
      pdi: plusDI[i],
      mdi: minusDI[i],
    });
  }

  return result;
}
