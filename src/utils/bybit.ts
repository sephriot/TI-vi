import type { Kline } from '../types';

const BYBIT_API_URL = 'https://api.bybit.com/v5/market/kline';

interface BybitKlineResponse {
  retCode: number;
  retMsg: string;
  result: {
    symbol: string;
    category: string;
    list: string[][];
  };
}

export const fetchKlines = async (symbol: string, interval: string = 'D', limit: number = 1000): Promise<Kline[]> => {
  try {
    const url = new URL(BYBIT_API_URL);
    url.searchParams.append('category', 'linear');
    url.searchParams.append('symbol', symbol);
    url.searchParams.append('interval', interval);
    url.searchParams.append('limit', limit.toString());

    const response = await fetch(url.toString());
    const data: BybitKlineResponse = await response.json();

    if (data.retCode !== 0) {
      throw new Error(data.retMsg);
    }

    // Bybit returns data in reverse chronological order (newest first)
    // We need to reverse it to chronological order (oldest first)
    // List format: [startTime, open, high, low, close, volume, turnover]
    const klines: Kline[] = data.result.list.map((item) => ({
      time: parseInt(item[0]) / 1000, // Lightweight charts expects seconds
      open: parseFloat(item[1]),
      high: parseFloat(item[2]),
      low: parseFloat(item[3]),
      close: parseFloat(item[4]),
      volume: parseFloat(item[5]),
    })).reverse();

    return klines;
  } catch (error) {
    console.error('Error fetching klines:', error);
    throw error;
  }
};
