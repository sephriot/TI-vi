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
}

export interface EMAParams {
  period: number;
}

export interface EMAData {
  time: number;
  value: number;
}
