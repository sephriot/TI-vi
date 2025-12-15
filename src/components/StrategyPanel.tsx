import React from 'react';
import type { StrategyStats } from '../types';

interface StrategyPanelProps {
  stats: StrategyStats;
}

const ALGORITHM_TEXT = `// PSAR Strategy
// This logic is currently hardcoded in the PNL estimation.

if (Trend == UP && Price < SAR) {
  // Reversal: Close Long, Open Short
  Signal = REVERSAL_SHORT
}
else if (Trend == DOWN && Price > SAR) {
  // Reversal: Close Short, Open Long
  Signal = REVERSAL_LONG
}`;

const formatDate = (ts: number) =>
  new Date(ts * 1000).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: '2-digit',
  });

const formatProfit = (pnl: number) => `${pnl >= 0 ? '+' : ''}${pnl.toFixed(2)} USDT`;
const formatPercent = (pct: number) => `${pct >= 0 ? '+' : ''}${pct.toFixed(2)}%`;
const formatPrice = (price: number) => price.toFixed(2);

export const StrategyPanel: React.FC<StrategyPanelProps> = ({ stats }) => {
  return (
    <div className="glass-panel strategy-panel">
      <h2 className="text-xl font-bold mb-4 text-white">Trading Algorithm</h2>
      
      <div className="mb-4 flex-1">
        <pre className="stat-card h-full font-mono text-xs text-green-400 p-3 overflow-y-auto whitespace-pre-wrap leading-5" style={{ margin: 0 }}>
{ALGORITHM_TEXT}
        </pre>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="stat-card">
          <div className="text-secondary text-xs uppercase tracking-wider mb-1">Total PNL</div>
          <div className={`text-xl font-bold font-mono ${stats.totalPnl >= 0 ? 'text-green-500' : 'text-red-500'}`}>
            {stats.totalPnl >= 0 ? '+' : ''}{stats.totalPnl.toFixed(2)} USDT
          </div>
          <div className={`text-xs ${stats.totalPnlPercent >= 0 ? 'text-green-500' : 'text-red-500'}`}>
            ({stats.totalPnlPercent >= 0 ? '+' : ''}{stats.totalPnlPercent.toFixed(2)}%)
          </div>
        </div>

        <div className="stat-card">
          <div className="text-secondary text-xs uppercase tracking-wider mb-1">Win Rate</div>
          <div className="text-xl font-bold font-mono text-white">
            {stats.winRate.toFixed(1)}%
          </div>
          <div className="text-xs text-secondary">
            {stats.winningTrades}W / {stats.losingTrades}L
          </div>
        </div>

        <div className="stat-card">
          <div className="text-secondary text-xs uppercase tracking-wider mb-1">Total Trades</div>
          <div className="text-xl font-bold font-mono text-white">
            {stats.totalTrades}
          </div>
        </div>
      </div>

      <div className="stat-card trades-card">
        <div className="text-secondary text-xs uppercase tracking-wider mb-2">Trades</div>
        {stats.trades.length === 0 ? (
          <div className="text-secondary text-xs">No closed trades yet.</div>
        ) : (
          <div className="trades-list">
            {stats.trades.map((trade, idx) => (
              <div key={`${trade.entryTime}-${trade.exitTime}-${idx}`} className="trade-row">
                <div className="trade-row__left">
                  <div className={`trade-type ${trade.type === 'LONG' ? 'text-green-400' : 'text-red-400'}`}>
                    {trade.type}
                  </div>
                  <div className="text-secondary text-xs">
                    {formatDate(trade.entryTime)} → {formatDate(trade.exitTime)}
                  </div>
                  <div className="text-secondary text-xs font-mono">
                    Entry {formatPrice(trade.entryPrice)} · Exit {formatPrice(trade.exitPrice)}
                  </div>
                </div>
                <div className="trade-row__right">
                  <div className={`font-mono text-sm ${trade.pnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {formatProfit(trade.pnl)}
                  </div>
                  <div className="text-secondary text-xs text-right">
                    {formatPercent(trade.pnlPercent)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
