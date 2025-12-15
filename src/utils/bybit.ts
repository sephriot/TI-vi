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

export const fetchKlines = async (symbol: string, interval: string = 'D'): Promise<Kline[]> => {
  try {
    const MAX_LIMIT_PER_REQ = 1000;
    const ONE_YEAR_MS = 365 * 24 * 60 * 60 * 1000;
    const cutoffTime = Date.now() - ONE_YEAR_MS;

    const allKlines: Kline[] = [];
    let endTs: number | undefined;

    // Loop until we have data older than the cutoff time
    while (true) {
      const url = new URL(BYBIT_API_URL);
      url.searchParams.append('category', 'linear');
      url.searchParams.append('symbol', symbol);
      url.searchParams.append('interval', interval);
      url.searchParams.append('limit', MAX_LIMIT_PER_REQ.toString());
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
      allKlines.push(...batchKlines);

      // Prepare for next batch
      const oldestItem = list[list.length - 1];
      const oldestTs = parseInt(oldestItem[0]);
      endTs = oldestTs - 1; // Decrease by 1ms to avoid overlap

      // Check if we reached past the cutoff time
      // The oldest item in this batch is 'oldestTs' (ms)
      if (oldestTs < cutoffTime) {
        break;
      }
      
      // Safety break if we aren't getting full batches (end of history)
      if (list.length < MAX_LIMIT_PER_REQ) {
        break;
      }
    }

    // Filter out any candles strictly older than the cutoff time if desired,
    // or keep them. Usually nice to have a bit more context.
    // Let's filter to be precise to "Last Year" to avoid infinite loading if loop logic was loose.
    // However, "Last Year" usually implies "at least last year". 
    // Let's just sort and return all fetched.
    const filtered = allKlines.filter(k => k.time * 1000 >= cutoffTime);

    // Sort by time ascending (Oldest -> Newest)
    return filtered.sort((a, b) => a.time - b.time);

  } catch (error) {
    console.error('Error fetching klines:', error);
    throw error;
  }
};
