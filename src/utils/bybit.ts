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
    const MAX_LIMIT_PER_REQ = 1000;
    let allKlines: Kline[] = [];
    let endTs: number | undefined;

    while (allKlines.length < limit) {
      const remaining = limit - allKlines.length;
      const batchLimit = Math.min(remaining, MAX_LIMIT_PER_REQ);

      const url = new URL(BYBIT_API_URL);
      url.searchParams.append('category', 'linear');
      url.searchParams.append('symbol', symbol);
      url.searchParams.append('interval', interval);
      url.searchParams.append('limit', batchLimit.toString());
      if (endTs) {
        url.searchParams.append('end', endTs.toString());
      }

      const response = await fetch(url.toString());
      const data: BybitKlineResponse = await response.json();

      if (data.retCode !== 0) {
        throw new Error(data.retMsg);
      }

      const list = data.result.list;
      if (!list || list.length === 0) {
        break;
      }

      // Bybit returns [startTime, open, high, low, close, volume, turnover]
      // List is ordered Newest -> Oldest
      
      const batchKlines: Kline[] = list.map((item) => ({
        time: parseInt(item[0]) / 1000, // Seconds for lightweight-charts
        open: parseFloat(item[1]),
        high: parseFloat(item[2]),
        low: parseFloat(item[3]),
        close: parseFloat(item[4]),
        volume: parseFloat(item[5]),
      }));

      // Append to our collection. 
      // Since we fetch backwards in time (using 'end'), later batches are older.
      // We will sort everything at the very end.
      allKlines.push(...batchKlines);

      // Prepare for next batch
      // The last item in 'list' is the oldest in this batch.
      // Next batch should end before this oldest item.
      const oldestItem = list[list.length - 1];
      const oldestTs = parseInt(oldestItem[0]);
      endTs = oldestTs - 1; // Decrease by 1ms to avoid overlap/inclusive boundary
      
      // Safety break if we aren't getting full batches (end of history)
      if (list.length < batchLimit) {
        break;
      }
    }

    // Sort by time ascending (Oldest -> Newest)
    return allKlines.sort((a, b) => a.time - b.time);

  } catch (error) {
    console.error('Error fetching klines:', error);
    throw error;
  }
};
