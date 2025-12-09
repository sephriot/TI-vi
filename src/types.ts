export interface Kline {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface SARParams {
  afStart: number;
  afMax: number;
  afIncrement: number;
}

export interface ADXData {
  time: number;
  adx: number;
  pdi: number;
  mdi: number;
}

export interface ADXParams {
  period: number;
}

export interface ATRData {
  time: number;
  atr: number;
}

export interface ATRParams {
  period: number;
}

export interface IndicatorToggles {
  showSar: boolean;
  showAdx: boolean;
  showAtr: boolean;
  showEma: boolean;
  showPnl: boolean;
}

export interface EMAParams {
  period: number;
}

export interface EMAData {
  time: number;
  value: number;
}

export interface PNLData {
  time: number;
  value: number;
}

export interface Trade {
  entryTime: number;
  exitTime: number;
  entryPrice: number;
  exitPrice: number;
  type: 'LONG' | 'SHORT';
  pnl: number;
  pnlPercent: number;
}

export interface StrategyStats {
  trades: Trade[];
  pnlHistory: PNLData[];
  totalPnl: number;
  totalPnlPercent: number;
  winRate: number;
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
}
