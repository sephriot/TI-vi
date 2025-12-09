import type { Kline } from '../types';
import type { SARResult } from './sar';
import type { StrategyStats, Trade } from '../types';

export const calculateStrategyPNL = (
  klines: Kline[],
  sarData: SARResult[],
  initialBalance: number = 1000
): StrategyStats => {
  const trades: Trade[] = [];
  const pnlHistory: { time: number; value: number }[] = [];
  
  let currentBalance = initialBalance;
  let currentTrade: Partial<Trade> | null = null;
  let wins = 0;
  let losses = 0;

  // Align klines and sarData by time
  const klineMap = new Map(klines.map(k => [k.time, k]));
  
  // Initialize PNL history with initial balance for the first available time
  // But strictly, we should start tracking from where we start simulating.
  // Let's iterate parallel to SAR.
  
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

      // Close existing trade
      if (currentTrade) {
        const exitPrice = price;
        const pnl = currentTrade.type === 'LONG' 
          ? (exitPrice - currentTrade.entryPrice!) / currentTrade.entryPrice! * initialBalance
          : (currentTrade.entryPrice! - exitPrice) / currentTrade.entryPrice! * initialBalance;
        
        const pnlPercent = (pnl / initialBalance) * 100;

        trades.push({
          entryTime: currentTrade.entryTime!,
          exitTime: kline.time,
          entryPrice: currentTrade.entryPrice!,
          exitPrice: exitPrice,
          type: currentTrade.type as 'LONG' | 'SHORT',
          pnl: pnl,
          pnlPercent: pnlPercent
        });

        currentBalance += pnl;
        if (pnl > 0) wins++; else losses++;
      }

      // Open new trade
      currentTrade = {
        entryTime: kline.time,
        entryPrice: price,
        type: currSar.isLong ? 'LONG' : 'SHORT'
      };
    } else if (!currentTrade && i === 0) {
      // First candle, enter market immediately based on initial state
      currentTrade = {
        entryTime: kline.time,
        entryPrice: kline.open,
        type: currSar.isLong ? 'LONG' : 'SHORT'
      };
    }

    // Calculate Floating PNL (Mark-to-Market) at Close of candle
    let floatingPnl = 0;
    if (currentTrade && currentTrade.entryPrice) {
       floatingPnl = currentTrade.type === 'LONG'
        ? (kline.close - currentTrade.entryPrice) / currentTrade.entryPrice * initialBalance
        : (currentTrade.entryPrice - kline.close) / currentTrade.entryPrice * initialBalance;
    }

    pnlHistory.push({
      time: kline.time,
      value: currentBalance + floatingPnl
    });
  }

  // Close open trade at the last available price for final stats (optional, but good for summary)
  let finalBalance = currentBalance;
  if (currentTrade && klines.length > 0) {
    const lastKline = klines[klines.length - 1];
    
    // Only close if we haven't already closed it in the loop (unlikely if we iterate to end)
    // The loop iterates sarData. If sarData goes to end, we just have an open trade.
    
    const exitPrice = lastKline.close;
    // Recalculate PNL for the open trade to add to total stats (realized + unrealized)
     const pnl = currentTrade.type === 'LONG'
        ? (exitPrice - currentTrade.entryPrice!) / currentTrade.entryPrice! * initialBalance
        : (currentTrade.entryPrice! - exitPrice) / currentTrade.entryPrice! * initialBalance;
    
    // We don't push to 'trades' array as it's not technically closed by signal, 
    // but we include it in totalPnl for display.
    finalBalance += pnl;
  }

  const totalPnl = finalBalance - initialBalance;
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
