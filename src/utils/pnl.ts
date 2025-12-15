import type { Kline } from '../types';
import type { SARResult } from './sar';
import type { StrategyStats, Trade } from '../types';

type OpenTrade = {
  entryTime: number;
  entryPrice: number;
  type: 'LONG' | 'SHORT';
  size: number; // fixed quantity sized off initial balance (no compounding)
};

const calculatePnl = (price: number, trade: OpenTrade): number => {
  const direction = trade.type === 'LONG' ? 1 : -1;
  return (price - trade.entryPrice) * trade.size * direction;
};

export const calculateStrategyPNL = (
  klines: Kline[],
  sarData: SARResult[],
  initialBalance: number = 1000
): StrategyStats => {
  const trades: Trade[] = [];
  const pnlHistory: { time: number; value: number }[] = [];
  
  let equity = initialBalance; // realized equity (closed trades only)
  let currentTrade: OpenTrade | null = null;
  let wins = 0;
  let losses = 0;
  const baseNotional = initialBalance; // do not reinvest profits; size stays constant

  // Align klines and sarData by time
  const klineMap = new Map(klines.map(k => [k.time, k]));
  
  const openTrade = (price: number, time: number, isLong: boolean) => {
    if (price <= 0) return;
    const positionSize = baseNotional / price; // fixed sizing from initial balance only
    currentTrade = {
      entryTime: time,
      entryPrice: price,
      type: isLong ? 'LONG' : 'SHORT',
      size: positionSize,
    };
  };

  const closeTrade = (price: number, time: number) => {
    if (!currentTrade) return;

    const pnl = calculatePnl(price, currentTrade);
    const notional = currentTrade.entryPrice * currentTrade.size;
    const pnlPercent = notional !== 0 ? (pnl / notional) * 100 : 0;

    trades.push({
      entryTime: currentTrade.entryTime,
      exitTime: time,
      entryPrice: currentTrade.entryPrice,
      exitPrice: price,
      type: currentTrade.type,
      pnl,
      pnlPercent,
    });

    equity += pnl;
    if (pnl > 0) {
      wins++;
    } else {
      losses++;
    }

    currentTrade = null;
  };
  
  for (let i = 0; i < sarData.length; i++) {
    const currSar = sarData[i];
    const kline = klineMap.get(currSar.time);

    if (!kline) continue;
    
    // Previous state to check for reversal
    const prevSar = i > 0 ? sarData[i - 1] : null;

    // Check for reversal/signal
    // Signal triggers at the START of the candle (using Open price), based on PREVIOUS candle close vs SAR
    // OR simplication: Use current SAR signal directly. 
    // Logic from SAR: "If close > open, assume long".
    // SAR implementation calculates 'isLong' for the CURRENT index.
    
    // We'll execute trade logic first, then calculate floating PNL for this candle closing.

    if (prevSar && prevSar.isLong !== currSar.isLong) {
      // Reversal happened. Close current, Open new at OPEN price.
      const price = kline.open;

      // Close existing trade at reversal open price
      if (currentTrade) {
        closeTrade(price, kline.time);
      }

      // Open new trade using updated equity
      openTrade(price, kline.time, currSar.isLong);
    } else if (!currentTrade && i === 0) {
      // First candle, enter market immediately based on initial state
      openTrade(kline.open, kline.time, currSar.isLong);
    }

    // Calculate Floating PNL (Mark-to-Market) at Close of candle
    const floatingPnl = currentTrade ? calculatePnl(kline.close, currentTrade) : 0;

    pnlHistory.push({
      time: kline.time,
      value: equity + floatingPnl
    });
  }

  // Close open trade at the last available price for final stats (optional, but good for summary)
  const lastKline = klines[klines.length - 1];
  const unrealizedPnl = currentTrade && lastKline ? calculatePnl(lastKline.close, currentTrade) : 0;
  const finalEquity = equity + unrealizedPnl;

  const totalPnl = finalEquity - initialBalance;
  const totalTrades = wins + losses; // Only closed trades count for winrate
  const winRate = totalTrades > 0 ? (wins / totalTrades) * 100 : 0;
  const totalPnlPercent = (totalPnl / initialBalance) * 100;

  return {
    trades,
    pnlHistory,
    totalPnl,
    totalPnlPercent,
    winRate,
    totalTrades,
    winningTrades: wins,
    losingTrades: losses
  };
};
